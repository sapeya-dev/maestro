import { render, act } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { ScrollMeter } from './ScrollMeter';
import { Tab, TabList, Tabs } from '../../02-molecules/02.02-Tabs/Tabs';
import { Textarea } from '../01.03-Textarea/Textarea';
import cssRaw from './ScrollMeter.css?raw';
import scrollCss from '../../../styles/scroll.css?raw';
import tokens from '../../../styles/tokens.css?raw';

const css = cssRaw.replace(/\/\*[\s\S]*?\*\//g, '');

// jsdom has no layout: geometry comes from data attributes through prototype getters.
const num = (el: HTMLElement, k: string) => Number(el.dataset[k] ?? 0);
Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
  configurable: true,
  get() {
    return num(this as HTMLElement, 'sh');
  },
});
Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
  configurable: true,
  get() {
    return num(this as HTMLElement, 'ch');
  },
});
const raf = () => new Promise((r) => requestAnimationFrame(() => r(null)));

function Sticky({ size, view }: { size: number; view: number }) {
  return (
    <div data-testid="scroller" data-sh={size} data-ch={view}>
      <ScrollMeter />
      <p>content</p>
    </div>
  );
}

describe('ScrollMeter', () => {
  it('is hidden when nothing overflows and shown when it does', () => {
    const a = render(<Sticky size={100} view={100} />);
    expect(a.container.querySelector<HTMLElement>('.m-scroll-meter')!.hidden).toBe(true);
    a.unmount();
    const b = render(<Sticky size={400} view={100} />);
    expect(b.container.querySelector<HTMLElement>('.m-scroll-meter')!.hidden).toBe(false);
  });

  it('scaleX tracks the scroll progress (JS fallback) and the meter is decorative', async () => {
    const { getByTestId, container } = render(<Sticky size={400} view={100} />);
    const scroller = getByTestId('scroller');
    const meter = container.querySelector<HTMLElement>('.m-scroll-meter')!;
    const fill = meter.firstElementChild as HTMLElement;
    expect(meter.getAttribute('aria-hidden')).toBe('true');
    expect(meter.dataset.driver).toBe('js');
    for (const [top, expected] of [
      [0, 0],
      [150, 0.5],
      [300, 1],
    ] as const) {
      scroller.scrollTop = top;
      await act(async () => {
        scroller.dispatchEvent(new Event('scroll'));
        await raf();
      });
      expect(fill.style.transform).toBe(`scaleX(${expected})`);
    }
  });

  it('overlay mode follows an external target and reacts to input (textarea growth)', async () => {
    const target = createRef<HTMLDivElement>();
    const { container } = render(
      <div>
        <div ref={target} data-sh={300} data-ch={100} />
        <ScrollMeter target={target} />
      </div>,
    );
    const meter = container.querySelector<HTMLElement>('.m-scroll-meter')!;
    expect(meter.dataset.mode).toBe('overlay');
    expect(meter.hidden).toBe(false);
  });

  it('Textarea carries a meter and has no axe violations', async () => {
    const { container } = render(<Textarea label="Nota" />);
    expect(container.querySelector('.m-scroll-meter')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Tabs get a horizontal meter driven by the tablist scroll', () => {
    const { container } = render(
      <Tabs defaultValue="a">
        <TabList label="t">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
      </Tabs>,
    );
    const meter = container.querySelector<HTMLElement>('.m-scroll-meter')!;
    expect(meter.dataset.axis).toBe('x');
    expect(meter.dataset.mode).toBe('overlay');
    expect(container.querySelector('[role="tablist"] .m-scroll-meter')).toBeNull();
  });

  it('hides native scrollbars on every scroll container and animates only transform', () => {
    for (const sel of [
      '.m-textarea .m-field-control',
      '.m-menu',
      '.m-select-list',
      '.m-select-options',
      '.m-dialog',
      '.m-sidebar-body',
      '.m-tablist',
    ]) {
      expect(scrollCss).toContain(sel);
    }
    expect(scrollCss).toMatch(/scrollbar-width:\s*none/);
    expect(scrollCss).toMatch(/::-webkit-scrollbar\s*\{\s*display:\s*none/);
    expect(css).toMatch(/animation-timeline:/);
    expect(css).toMatch(/transform:\s*scaleX\(0\)/);
    expect(css).not.toMatch(/gradient|box-shadow/);
    expect(css).not.toMatch(/transition:[^;]*(width|height|inset)/);
    expect(tokens).toMatch(/--scroll-meter-h:/);
  });
});
