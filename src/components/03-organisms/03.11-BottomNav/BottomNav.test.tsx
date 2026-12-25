import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './BottomNav.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { BottomNav, type BottomNavItem } from './BottomNav';

const items: BottomNavItem[] = [
  { id: 'home', label: 'Inicio', icon: 'inbox', href: '#inicio' },
  { id: 'search', label: 'Buscar', icon: 'search', href: '#buscar', badge: 3 },
  { id: 'bell', label: 'Avisos', icon: 'bell', href: '#avisos' },
  { id: 'user', label: 'Cuenta', icon: 'user', href: '#cuenta' },
];

describe('BottomNav', () => {
  it('marks the current item, shows the badge as a number, and passes axe', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<BottomNav label="Principal" items={items} defaultValue="home" />);
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Buscar/ })).toHaveTextContent('3');
    await user.tab();
    await user.tab();
    expect(screen.getByRole('link', { name: /Buscar/ })).toHaveFocus();
    await user.click(screen.getByRole('link', { name: /Avisos/ }));
    expect(screen.getByRole('link', { name: /Avisos/ })).toHaveAttribute('aria-current', 'page');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('warns and keeps five when there are more, and hides while scrolling down', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const extra = [
      ...items,
      { id: 'a', label: 'A', icon: 'plus' as const, href: '#a' },
      { id: 'b', label: 'B', icon: 'plus' as const, href: '#b' },
    ];
    render(<BottomNav label="Principal" items={extra} hideOnScroll />);
    expect(screen.getAllByRole('link')).toHaveLength(5);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
    act(() => {
      setScroll(0);
      window.dispatchEvent(new Event('scroll'));
    });
    act(() => {
      setScroll(80);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('navigation')).toHaveAttribute('data-hidden', 'true');
  });

  it('comes back into view when a link of the hidden bar receives focus (#176)', () => {
    render(
      <>
        <button type="button">Before</button>
        <BottomNav label="Principal" items={items} hideOnScroll />
      </>,
    );
    const nav = screen.getByRole('navigation');
    const hide = () => {
      act(() => {
        setScroll(0);
        window.dispatchEvent(new Event('scroll'));
      });
      act(() => {
        setScroll(80);
        window.dispatchEvent(new Event('scroll'));
      });
    };
    hide();
    expect(nav).toHaveAttribute('data-hidden', 'true');
    act(() => screen.getByRole('link', { name: 'Inicio' }).focus());
    expect(nav).not.toHaveAttribute('data-hidden');
    // Scrolling down while focus stays inside keeps the bar visible.
    act(() => {
      setScroll(160);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(nav).not.toHaveAttribute('data-hidden');
    // Once focus leaves, scrolling down hides it again.
    act(() => screen.getByRole('button', { name: 'Before' }).focus());
    act(() => {
      setScroll(240);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(nav).toHaveAttribute('data-hidden', 'true');
  });

  it('pads for the safe area with logical insets and no motion when reduced', () => {
    expect(css).toMatch(/safe-area-inset-bottom/);
    expect(css).toMatch(/padding-inline/);
    expect(css).toMatch(/inset-inline/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});

function setScroll(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
}
