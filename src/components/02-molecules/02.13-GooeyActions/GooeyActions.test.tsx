import { normalizeCss } from '../../../test/normalizeCss';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { setMediaMatch } from '../../../test/setup';
import { REDUCE_QUERY } from '../../../motion/register';
import { axe } from '../../../test/axe';
import { GooeyActions } from './GooeyActions';

const actions = [
  { id: 'file', label: 'Nuevo archivo', icon: 'plus' as const },
  { id: 'folder', label: 'Nueva carpeta', icon: 'folder' as const },
];

describe('GooeyActions', () => {
  it('opens from the main button, moves focus to the first action, Escape closes and returns focus', async () => {
    const user = userEvent.setup();
    render(<GooeyActions label="Crear" actions={actions} />);
    const main = screen.getByRole('button', { name: 'Crear' });
    expect(main).toHaveAttribute('aria-expanded', 'false');
    await user.click(main);
    expect(main).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Nuevo archivo' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(main).toHaveAttribute('aria-expanded', 'false');
    expect(main).toHaveFocus();
  });

  it('choosing an action runs it and closes; blobs are decorative and separated from controls', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(<GooeyActions label="Crear" actions={[{ ...actions[0], onSelect }, actions[1]]} />);
    await user.click(screen.getByRole('button', { name: 'Crear' }));
    await user.click(screen.getByRole('button', { name: 'Nuevo archivo' }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Crear' })).toHaveAttribute('aria-expanded', 'false');
    const layer = container.querySelector('.m-gooey-layer')!;
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(layer.querySelector('svg, button')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reduced motion: no goo filter on the shape layer', () => {
    setMediaMatch(REDUCE_QUERY, true);
    const { container } = render(<GooeyActions label="Crear" actions={actions} />);
    const layer = container.querySelector('.m-goo-layer')!;
    expect(layer).not.toBeNull();
    expect(layer.getAttribute('data-goo')).toBeNull();
    expect(layer.querySelector('svg, button, input')).toBeNull();
  });

  it('clicking the main button while open collapses the actions (toggle) and keeps focus on it', async () => {
    const user = userEvent.setup();
    render(<GooeyActions label="Crear" actions={actions} />);
    const main = screen.getByRole('button', { name: 'Crear' });
    await user.click(main);
    expect(main).toHaveAttribute('aria-expanded', 'true');
    await user.click(main);
    expect(main).toHaveAttribute('aria-expanded', 'false');
    expect(main).toHaveFocus();
    await user.click(main);
    expect(main).toHaveAttribute('aria-expanded', 'true');
  });

  it('nothing sits over the main button: the list layer ignores the pointer, only open actions take it', () => {
    const css = (
      import.meta.glob('./GooeyActions.css', { query: '?raw', import: 'default', eager: true }) as Record<
        string,
        string
      >
    )['./GooeyActions.css'];
    const normCss = normalizeCss(css);
    expect(normCss).toMatch(/\.m-gooey-list \{ pointer-events: none; \}/);
    expect(normCss).toMatch(/\.m-gooey-actions\[data-open\] \.m-gooey-action \{ pointer-events: auto; \}/);
    expect(normCss).toMatch(/\.m-gooey-main \{ z-index: 2; \}/);
  });
});
