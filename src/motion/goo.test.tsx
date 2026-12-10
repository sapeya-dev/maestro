import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { setMediaMatch } from '../test/setup';
import { SegmentedControl } from '../components/02-molecules/02.03-SegmentedControl/SegmentedControl';
import { Switch } from '../components/01-atoms/01.07-Switch/Switch';
import { gooEnabled, gooFilter, gooIntensity, gooTrail } from './goo';
import { REDUCE_QUERY } from './register';

describe('goo', () => {
  it('builds one blur → alpha threshold → atop filter per blur size (idempotent)', () => {
    const id = gooFilter(6);
    expect(gooFilter(6)).toBe(id);
    const f = document.getElementById(id)!;
    expect([...f.children].map((c) => c.tagName)).toEqual(['feGaussianBlur', 'feColorMatrix', 'feComposite']);
    expect(f.querySelector('feColorMatrix')!.getAttribute('values')).toMatch(/18 -7$/);
    expect(f.querySelector('feComposite')!.getAttribute('operator')).toBe('atop');
    expect(document.querySelectorAll('#m-goo-defs')).toHaveLength(1);
  });

  it('is off under reduced motion, data-motion="none" and data-goo="off"', () => {
    const { container } = render(
      <div>
        <div data-motion="none"><span id="a" /></div>
        <div data-goo="off"><span id="b" /></div>
        <span id="c" />
      </div>,
    );
    expect(gooEnabled(container.querySelector('#a'))).toBe(false);
    expect(gooEnabled(container.querySelector('#b'))).toBe(false);
    expect(gooEnabled(container.querySelector('#c'))).toBe(true);
    setMediaMatch(REDUCE_QUERY, true);
    expect(gooEnabled(container.querySelector('#c'))).toBe(false);
  });

  it('subtle (default) is half intensity, expressive is full', () => {
    const { container } = render(
      <div>
        <div data-motion="subtle"><span id="s" /></div>
        <div data-motion="expressive"><span id="e" /></div>
      </div>,
    );
    expect(gooIntensity(container.querySelector('#s')!)).toBe(0.5);
    expect(gooIntensity(container.querySelector('#e')!)).toBe(1);
  });

  it('a trail leaves a ghost and filters the layer only while it runs; none when reduced', () => {
    const { container } = render(<span className="m-goo-layer"><span className="blob" /></span>);
    const layer = container.querySelector<HTMLElement>('.m-goo-layer')!;
    gooTrail(layer, { blob: layer.querySelector('.blob')!, from: { x: 0, y: 0, w: 10, h: 10 } });
    expect(layer.dataset.goo).toBe('on');
    expect(layer.querySelectorAll('.m-goo-ghost')).toHaveLength(1);
    layer.querySelector('.m-goo-ghost')!.remove();
    delete layer.dataset.goo;
    setMediaMatch(REDUCE_QUERY, true);
    gooTrail(layer, { blob: layer.querySelector('.blob')!, from: { x: 0, y: 0, w: 10, h: 10 } });
    expect(layer.dataset.goo).toBeUndefined();
  });

  it('keeps text and icons outside the goo layers (SegmentedControl, Switch)', () => {
    const { container } = render(
      <>
        <SegmentedControl label="Vista" options={[{ value: 'a', label: 'Lista', icon: 'menu' }, { value: 'b', label: 'Tabla' }]} />
        <Switch label="Wifi" />
      </>,
    );
    const layers = container.querySelectorAll('.m-goo-layer');
    expect(layers).toHaveLength(2);
    for (const layer of layers) {
      expect(layer.textContent).toBe('');
      expect(layer.querySelector('svg, .m-seg-text, .m-switch-glyph')).toBeNull();
      expect(layer.getAttribute('aria-hidden')).toBe('true');
    }
  });
});
