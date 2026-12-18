import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { useLocale } from '../i18n';
import { MaestroProvider, useMaestro } from './index';

function Probe() {
  const { theme, resolvedTheme, setTheme, density, setDensity, motion, dir } = useMaestro();
  const { t } = useLocale();
  return (
    <div>
      <span data-testid="state">{`${theme}|${resolvedTheme}|${density}|${motion}|${dir}|${t('common.close')}`}</span>
      <button type="button" onClick={() => setTheme('dark')}>
        Go dark
      </button>
      <button type="button" onClick={() => setDensity('compact')}>
        Compact
      </button>
    </div>
  );
}

describe('MaestroProvider', () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.density;
    delete document.documentElement.dataset.motion;
    document.documentElement.dir = '';
  });

  it('syncs document attributes, persists theme override and wires LocaleProvider', async () => {
    const user = userEvent.setup();
    render(
      <MaestroProvider theme="light" storageKey="maestro-test-theme" locale="es" dir="rtl">
        <Probe />
      </MaestroProvider>,
    );

    expect(screen.getByTestId('state')).toHaveTextContent('light|light|comfortable|subtle|rtl|Cerrar');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.dir).toBe('rtl');

    await user.click(screen.getByRole('button', { name: 'Go dark' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem('maestro-test-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Compact' }));
    expect(document.documentElement.dataset.density).toBe('compact');
  });

  it('supports wrapper target mode for isolated subtrees without mutating documentElement', () => {
    const { container } = render(
      <MaestroProvider target="wrapper" theme="dark" density="spacious" motion="none" dir="rtl">
        <Probe />
      </MaestroProvider>,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper).toHaveAttribute('data-theme', 'dark');
    expect(wrapper).toHaveAttribute('data-density', 'spacious');
    expect(wrapper).toHaveAttribute('data-motion', 'none');
    expect(wrapper).toHaveAttribute('dir', 'rtl');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <MaestroProvider target="wrapper" theme="system" locale="en">
        <Probe />
      </MaestroProvider>,
    );
    expect(html).toContain('system|light|comfortable|subtle|ltr|Close');
  });
});
