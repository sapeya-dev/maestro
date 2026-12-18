import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Select } from '../../01-atoms/01.04-Select/Select';
import { SegmentedControl } from '../../02-molecules/02.03-SegmentedControl/SegmentedControl';
import { axe } from '../../../test/axe';
import rawCss from './Toolbar.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Toolbar, ToolbarSeparator } from './Toolbar';

describe('Toolbar', () => {
  it('keeps one tab stop and moves with arrows, Home and End, axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Toolbar label="Formato">
        <Button>Negrita</Button>
        <ToolbarSeparator />
        <Button>Cursiva</Button>
        <IconButton icon="plus" label="Añadir" />
      </Toolbar>,
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'Negrita' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Cursiva' })).toHaveAttribute('tabindex', '-1');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Cursiva' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Añadir' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'Negrita' })).toHaveFocus();
    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('mirrors the arrows when the direction is rtl', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Toolbar label="Formato">
          <Button>Negrita</Button>
          <Button>Cursiva</Button>
        </Toolbar>
      </div>,
    );
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Cursiva' })).toHaveFocus();
  });

  it('accepts a select and a segmented control as tools', () => {
    render(
      <Toolbar label="Vista">
        <Select label="Orden" options={[{ value: 'name', label: 'Nombre' }]} />
        <SegmentedControl
          label="Modo"
          options={[
            { value: 'list', label: 'Lista' },
            { value: 'grid', label: 'Reja' },
          ]}
        />
      </Toolbar>,
    );
    expect(screen.getByRole('combobox', { name: 'Orden' })).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Modo' })).toBeInTheDocument();
  });

  it('collapses what does not fit into a Más menu', async () => {
    const user = userEvent.setup();
    const dos = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.getAttribute('role') === 'toolbar' ? 200 : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-toolbar-slot') ? 80 : 0;
    });
    render(
      <Toolbar label="Formato">
        <Button>Uno</Button>
        <Button onClick={dos}>Dos</Button>
        <Button>Tres</Button>
      </Toolbar>,
    );
    expect(screen.queryByRole('button', { name: 'Dos' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'More' }));
    await user.click(screen.getByRole('menuitem', { name: 'Dos' }));
    expect(dos).toHaveBeenCalledOnce();
  });

  it('uses logical props and drops motion when reduced', () => {
    expect(css).toMatch(/margin-block|padding-block|gap/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
