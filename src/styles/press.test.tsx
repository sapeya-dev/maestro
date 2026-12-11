import { describe, expect, it } from 'vitest';

// Every stylesheet of the library, raw (jsdom has no layout, so the press contract is checked on the CSS).
const sheets = import.meta.glob('../components/**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const rules = Object.entries(sheets).flatMap(([file, css]) =>
  [...strip(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ file, sel: m[1].trim(), body: m[2].trim() })),
);

// Controls whose press is a deliberate squash of an inner part (not a button face), and big link surfaces.
const notButtonLike = /\.m-radio|\.m-check\b|\.m-card/;

describe('press (:active) on buttons', () => {
  const pressed = rules.filter((r) => /:active/.test(r.sel) && /\bscale\s*:/.test(r.body) && !notButtonLike.test(r.sel) && !/\.m-switch/.test(r.sel));

  it('finds the button-like press rules', () => {
    expect(pressed.length).toBeGreaterThanOrEqual(10);
  });

  it('presses on the X axis only: no Y scaling, so the label never changes pixel row (hold buttons do not scale at all)', () => {
    for (const r of pressed) {
      const value = /\bscale\s*:\s*([^;]+)/.exec(r.body)![1].trim();
      expect(['var(--press-scale) 1', '1'], `${r.sel} → scale: ${value}`).toContain(value);
    }
  });

  it('the press only changes the button itself: background and scale, never padding, line-height, margin, transform or translate', () => {
    for (const r of pressed) {
      const props = r.body.split(';').map((d) => d.split(':')[0].trim()).filter(Boolean);
      expect(props.filter((p) => !['background-color', 'background', 'scale', 'color', 'border-color'].includes(p)), r.sel).toEqual([]);
    }
  });

  it('no rule moves the label or icon on :active, and the label has no transition on its position', () => {
    const inner = rules.filter((r) => /\.m-btn-(label|content|icon)|\.m-iconbtn-(stack|glyph)/.test(r.sel));
    expect(inner.filter((r) => /:active/.test(r.sel))).toEqual([]);
    for (const r of inner) {
      const t = /\btransition\s*:\s*([^;]+)/.exec(r.body)?.[1] ?? '';
      if (/\.m-btn-icon-end/.test(r.sel)) continue; // the trailing arrow nudges on hover along X only (checked below)
      expect(t, r.sel).not.toMatch(/\b(transform|translate|margin|padding|top|inset|line-height)\b/);
    }
  });

  it('the only icon motion on hover is an X nudge (translate: <x> 0), never Y', () => {
    const nudges = rules.filter((r) => /\.m-btn.*:hover/.test(r.sel) && /\btranslate\s*:/.test(r.body));
    expect(nudges.length).toBeGreaterThan(0);
    for (const r of nudges) expect(/\btranslate\s*:\s*([^;]+)/.exec(r.body)![1].trim(), r.sel).toMatch(/\s0$/);
  });

  it('optical centring (--btn-py, text-box trim) is layout-only: it is never redefined inside a state rule', () => {
    const states = rules.filter((r) => /^\.m-btn[^ ]*(:active|:hover|\[data-busy\]|\[data-hold)/.test(r.sel));
    for (const r of states) expect(r.body, r.sel).not.toMatch(/--btn-py|padding-block|text-box|line-height|--btn-lh/);
  });
});
