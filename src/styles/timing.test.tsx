import { describe, expect, it } from 'vitest';
import tokens from './tokens.css?raw';
import overlay from './overlay.css?raw';
import accordion from '../components/02-molecules/02.08-Accordion/Accordion.css?raw';
import select from '../components/01-atoms/01.04-Select/Select.css?raw';
import dialog from '../components/03-organisms/03.01-Dialog/Dialog.css?raw';
import toast from '../components/02-molecules/02.04-Toast/Toast.css?raw';
import sidebar from '../components/03-organisms/03.03-Sidebar/Sidebar.css?raw';
import search from '../components/02-molecules/02.10-SearchField/SearchField.tsx?raw';
import actions from '../components/02-molecules/02.13-GooeyActions/GooeyActions.tsx?raw';
import morph from '../components/02-molecules/02.14-GooeyMorph/GooeyMorph.tsx?raw';
import gooSearch from '../components/02-molecules/02.15-GooeySearch/GooeySearch.tsx?raw';
import notch from '../components/02-molecules/02.11-NotchPanel/NotchPanel.tsx?raw';
import register from '../motion/register.ts?raw';
import { cssPx } from '../test/cssCalc';

const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const decl = (css: string, name: string) => new RegExp(`${name}\\s*:\\s*([^;]+);`).exec(strip(css))?.[1].trim();

describe('expand / collapse timing (Sidebar is the reference)', () => {
  it('semantic tokens equal the Sidebar values: 360ms, ease-in-out, same both ways', () => {
    expect(decl(tokens, '--dur-slow')).toBe('360ms');
    expect(decl(tokens, '--dur-expand')).toBe('var(--dur-slow)');
    expect(decl(tokens, '--dur-collapse')).toBe('var(--dur-slow)');
    expect(decl(tokens, '--ease-expand')).toBe('var(--ease-in-out)');
    expect(decl(tokens, '--ease-collapse')).toBe('var(--ease-in-out)');
    expect(sidebar).toMatch(/inline-size var\(--dur-expand\) var\(--ease-expand\)/);
  });

  it('fluid pair (gooey, notch) is ~1.2x the reference with a soft cubic-bezier, no overshoot', () => {
    const ref = cssPx('var(--dur-slow)');
    const fluid = parseFloat(decl(tokens, '--dur-expand-fluid')!);
    expect(fluid / ref).toBeGreaterThanOrEqual(1.15);
    expect(fluid / ref).toBeLessThanOrEqual(1.25);
    expect(decl(tokens, '--dur-collapse-fluid')).toBe(decl(tokens, '--dur-expand-fluid'));
    expect(decl(tokens, '--ease-fluid')).toMatch(/^cubic-bezier\(/);
    expect(register).toContain("CustomEase.create('m-fluid', '0.45,0,0.25,1')");
    expect(register).toContain("CustomEase.create('m-expand', '0.65,0,0.35,1')");
  });

  it('reduced motion drops the fluid durations too', () => {
    const blocks = strip(tokens).match(/--dur-expand-fluid: 1ms/g) ?? [];
    expect(blocks.length).toBe(2);
  });

  it('standard expand/collapse components read the expand/collapse tokens', () => {
    for (const css of [overlay, accordion, select, dialog, toast]) {
      expect(css).toMatch(/var\(--dur-expand\)/);
      expect(css).toMatch(/var\(--dur-collapse\)/);
      expect(css).not.toMatch(/--dur-reveal/);
    }
    expect(search).toContain("'--dur-expand'");
    expect(search).toContain("'--dur-collapse'");
    expect(search).toContain("'m-expand'");
  });

  it('gooey and notch read the fluid tokens and the soft ease', () => {
    for (const src of [actions, morph, gooSearch, notch]) {
      expect(src).toMatch(/--dur-(expand|collapse)-fluid/);
      expect(src).toContain("'m-fluid'");
      expect(src).not.toMatch(/'m-hero'|'m-in'|'m-in-out'/);
    }
  });
});
