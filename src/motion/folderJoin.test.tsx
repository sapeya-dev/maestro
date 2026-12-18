import { describe, expect, it } from 'vitest';
import { joinFolder } from './folderJoin';

function box(el: HTMLElement, left: number, top: number, width: number, height: number) {
  el.getBoundingClientRect = () =>
    ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
      x: left,
      y: top,
      toJSON: () => ({}),
    }) as DOMRect;
}
function setup(orient?: 'vertical') {
  const shape = document.createElement('div');
  const panel = document.createElement('div');
  shape.style.setProperty('--folder-fillet', '8px');
  panel.style.setProperty('--folder-panel-radius', '16px');
  if (orient) shape.dataset.orient = orient;
  document.body.append(shape, panel);
  return { shape, panel };
}
const v = (el: HTMLElement, name: string) => parseFloat(el.style.getPropertyValue(name));

describe('joinFolder', () => {
  it('flush with the panel start: fillet and corner both 0 (the tab continues the edge)', () => {
    const { shape, panel } = setup();
    box(panel, 100, 40, 600, 400);
    box(shape, 100, 0, 80, 40);
    joinFolder(shape, panel, false);
    expect(v(shape, '--fillet-l')).toBe(0);
    expect(v(panel, '--join-tl-x')).toBe(0);
    expect(v(shape, '--fillet-r')).toBe(8);
    expect(v(panel, '--join-tr-x')).toBe(16);
  });

  it('near a corner the budget is shared proportionally; far away both are full', () => {
    const { shape, panel } = setup();
    box(panel, 100, 40, 600, 400);
    box(shape, 112, 0, 80, 40); // 12px of the 24px budget
    joinFolder(shape, panel, false);
    expect(v(shape, '--fillet-l')).toBeCloseTo(4);
    expect(v(panel, '--join-tl-x')).toBeCloseTo(8);
    box(shape, 300, 0, 80, 40);
    joinFolder(shape, panel, false);
    expect(v(shape, '--fillet-l')).toBe(8);
    expect(v(panel, '--join-tl-x')).toBe(16);
  });

  it('RTL (flush with the panel end) and vertical (sidebar) joins use physical sides', () => {
    const a = setup();
    box(a.panel, 0, 40, 600, 400);
    box(a.shape, 520, 0, 80, 40);
    joinFolder(a.shape, a.panel, false);
    expect(v(a.shape, '--fillet-r')).toBe(0);
    expect(v(a.panel, '--join-tr-x')).toBe(0);

    const b = setup('vertical');
    box(b.panel, 200, 40, 600, 400);
    box(b.shape, 0, 40, 200, 40); // first item, level with the panel top, panel on its right
    joinFolder(b.shape, b.panel, false);
    expect(v(b.shape, '--fillet-t')).toBe(0);
    expect(v(b.panel, '--join-tl-y')).toBe(0);
    expect(v(b.panel, '--join-bl-y')).toBe(16);
  });
});
