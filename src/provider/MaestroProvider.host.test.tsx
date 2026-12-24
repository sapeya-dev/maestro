import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MaestroProvider, useMaestro, type ThemePreference } from './index';

function ThemeProbe() {
  const { theme, resolvedTheme, setTheme } = useMaestro();
  return (
    <div>
      <span data-testid="theme">{theme + '|' + resolvedTheme}</span>
      <button type="button" onClick={() => setTheme('dark')}>
        Dark
      </button>
    </div>
  );
}

describe('MaestroProvider and a host-managed theme (#102)', () => {
  afterEach(() => {
    window.localStorage.clear();
    const root = document.documentElement;
    for (const name of ['data-theme', 'data-density', 'data-motion', 'data-reduced-motion', 'dir'])
      root.removeAttribute(name);
  });

  it('target="none" renders no wrapper and never writes to documentElement', async () => {
    const user = userEvent.setup();
    const root = document.documentElement;
    // A host such as Araxos: "system" means no data-theme attribute.
    root.dataset.density = 'compact';
    const { container } = render(
      <MaestroProvider target="none" theme="dark" density="spacious" motion="none" dir="rtl" reducedMotion>
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(container.firstElementChild).toBe(screen.getByTestId('theme').parentElement);
    expect(root.dataset.theme).toBeUndefined();
    expect(root.dataset.density).toBe('compact');
    expect(root.dataset.motion).toBeUndefined();
    expect(root.hasAttribute('dir')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(root.dataset.theme).toBeUndefined();
  });

  it('follows later changes of the theme prop', () => {
    const { rerender } = render(
      <MaestroProvider target="wrapper" theme="light">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light|light');
    rerender(
      <MaestroProvider target="wrapper" theme="dark">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('dark|dark');
    expect(screen.getByTestId('theme').parentElement?.parentElement).toHaveAttribute('data-theme', 'dark');
    rerender(
      <MaestroProvider target="wrapper" theme="light">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(screen.getByTestId('theme')).toHaveTextContent('light|light');
  });

  it('reports user changes through onThemeChange and keeps uncontrolled use working', async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();
    function Host() {
      const [theme, setTheme] = useState<ThemePreference>('light');
      return (
        <MaestroProvider theme={theme} onThemeChange={setTheme}>
          <ThemeProbe />
          <output data-testid="host">{theme}</output>
        </MaestroProvider>
      );
    }
    const { unmount } = render(<Host />);
    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(screen.getByTestId('host')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    unmount();

    render(
      <MaestroProvider theme="light" onThemeChange={onThemeChange}>
        <ThemeProbe />
      </MaestroProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Dark' }));
    expect(onThemeChange).toHaveBeenCalledWith('dark');
    // Uncontrolled: the user change sticks while the prop stays the same.
    expect(screen.getByTestId('theme')).toHaveTextContent('dark|dark');
  });

  it('restores the attributes the host had on documentElement when it unmounts', () => {
    const root = document.documentElement;
    root.dataset.theme = 'dark';
    root.dir = 'rtl';
    const { unmount } = render(
      <MaestroProvider theme="light" density="spacious">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(root.dataset.theme).toBe('light');
    expect(root.dataset.density).toBe('spacious');
    unmount();
    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.density).toBeUndefined();
    expect(root.dir).toBe('rtl');
  });

  it('restores host attributes when switching from document to none', () => {
    const root = document.documentElement;
    const { rerender } = render(
      <MaestroProvider theme="dark">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(root.dataset.theme).toBe('dark');
    rerender(
      <MaestroProvider theme="dark" target="none">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(root.dataset.theme).toBeUndefined();
  });

  it('renders target="none" on the server', () => {
    const html = renderToString(
      <MaestroProvider target="none" theme="dark">
        <ThemeProbe />
      </MaestroProvider>,
    );
    expect(html).toContain('dark|dark');
    expect(html).not.toContain('data-theme');
  });
});
