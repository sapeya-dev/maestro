import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from '../../01-atoms/01.01-Button/Button';
import rawCss from './Sheet.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Sheet } from './Sheet';
import { releaseVelocity, resisted, settle } from './release';

describe('sheet release', () => {
  it('flings shut past the threshold and resists a pull past open', () => {
    expect(settle(200, 0, 400, [0])).toBeNull();
    expect(settle(10, 1, 400, [0])).toBeNull();
    expect(settle(20, 0, 400, [0, 100])).toBe(0);
    expect(settle(80, 0, 400, [0, 100])).toBe(100);
    expect(resisted(-40)).toBeCloseTo(-14);
    expect(resisted(40)).toBe(40);
    expect(
      releaseVelocity([
        { at: 0, t: 0 },
        { at: 20, t: 50 },
        { at: 80, t: 100 },
      ]),
    ).toBeCloseTo(1.2);
  });
});

describe('Sheet', () => {
  it('opens a named dialog, traps focus, and closes from the button or Escape, axe', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <Sheet trigger={<Button>Filtros</Button>} title="Filtros" side="bottom">
        <p>Solo abiertas</p>
      </Sheet>,
    );
    await user.click(screen.getByRole('button', { name: 'Filtros' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filtros' });
    expect(dialog).toHaveAttribute('data-side', 'bottom');
    expect(await axe(baseElement)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Filtros' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('a short drag stays open and a fling down closes', async () => {
    const user = userEvent.setup();
    render(
      <Sheet trigger={<Button>Filtros</Button>} title="Filtros" side="bottom">
        <p>Solo abiertas</p>
      </Sheet>,
    );
    await user.click(screen.getByRole('button', { name: 'Filtros' }));
    const handle = await screen.findByRole('button', { name: 'Drag to close' });
    drag(handle, 0, 16);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    drag(handle, 0, 220);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('slides on the logical edge and stays still when motion is reduced', () => {
    expect(css).toMatch(/inset-inline-end/);
    expect(css).toMatch(/inset-block-end/);
    expect(css).toMatch(/\[dir=['"]rtl['"]\]/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});

function drag(handle: HTMLElement, x: number, y: number) {
  fireEvent.pointerDown(handle, { clientX: 0, clientY: 0, pointerId: 1, button: 0 });
  fireEvent.pointerMove(handle, { clientX: x, clientY: y, pointerId: 1 });
  fireEvent.pointerUp(handle, { clientX: x, clientY: y, pointerId: 1 });
}

describe('Sheet drag follows the inline side in RTL (#142)', () => {
  async function drag(dir: 'ltr' | 'rtl', side: 'end' | 'start', from: number, to: number) {
    const changes: boolean[] = [];
    document.documentElement.dir = dir;
    const { unmount } = render(
      <div>
        <Sheet open title="S" side={side} onOpenChange={(o) => changes.push(o)}>
          <p>x</p>
        </Sheet>
      </div>,
    );
    const handle = document.querySelector('.m-sheet-handle')!;
    const panel = document.querySelector('.m-sheet') as HTMLElement;
    fireEvent.pointerDown(handle, { clientX: from, button: 0, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: (from + to) / 2, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: to, pointerId: 1 });
    const mid = panel.style.translate;
    fireEvent.pointerUp(handle, { clientX: to, pointerId: 1 });
    await new Promise((r) => setTimeout(r, 10));
    unmount();
    document.documentElement.dir = '';
    return { mid, closed: changes.includes(false) };
  }

  it('closes an RTL end sheet dragged to the left and an RTL start sheet dragged to the right', async () => {
    expect(await drag('ltr', 'end', 100, 500)).toEqual({ mid: '400px', closed: true });
    expect(await drag('rtl', 'end', 500, 100)).toEqual({ mid: '-400px', closed: true });
    expect((await drag('rtl', 'end', 100, 500)).closed).toBe(false);
    expect(await drag('ltr', 'start', 500, 100)).toEqual({ mid: '-400px', closed: true });
    expect(await drag('rtl', 'start', 100, 500)).toEqual({ mid: '400px', closed: true });
    expect((await drag('rtl', 'start', 500, 100)).closed).toBe(false);
  });
});
