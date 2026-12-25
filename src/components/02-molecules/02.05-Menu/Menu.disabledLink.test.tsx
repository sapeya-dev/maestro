import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../01-atoms';
import { Menu } from './Menu';

/** Records whether each link activation was cancelled, and cancels it so jsdom does not navigate. */
function trackLinkClicks() {
  const seen: { href: string | null; prevented: boolean }[] = [];
  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a');
    if (a) seen.push({ href: a.getAttribute('href'), prevented: e.defaultPrevented });
    e.preventDefault();
  };
  document.addEventListener('click', onClick);
  return { seen, stop: () => document.removeEventListener('click', onClick) };
}

describe('Menu disabled link items (#162)', () => {
  it('does not navigate from a disabled href or renderLink item, by click or Enter', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Menu
        trigger={<Button>Actions</Button>}
        items={[
          { id: 'export', label: 'Export', href: '/export', disabled: true, onSelect },
          {
            id: 'custom',
            label: 'Custom',
            disabled: true,
            renderLink: (props, children) => (
              <a {...(props as object)} href="/custom">
                {children}
              </a>
            ),
          },
          { id: 'docs', label: 'Docs', href: '/docs', onSelect },
        ]}
      />,
    );
    const tracker = trackLinkClicks();
    const open = async () => {
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await screen.findByRole('menu');
    };
    try {
      await open();
      await user.click(screen.getByRole('menuitem', { name: 'Export' }));
      await open();
      await user.click(screen.getByRole('menuitem', { name: 'Custom' }));
      await open();
      screen.getByRole('menuitem', { name: 'Export' }).focus();
      await user.keyboard('{Enter}');
      expect(tracker.seen.filter((s) => s.href !== null).every((s) => s.prevented)).toBe(true);
      expect(tracker.seen.length).toBeGreaterThanOrEqual(3);
      expect(onSelect).not.toHaveBeenCalled();

      await open();
      await user.click(screen.getByRole('menuitem', { name: 'Docs' }));
      expect(tracker.seen.at(-1)).toEqual({ href: '/docs', prevented: false });
      expect(onSelect).toHaveBeenCalledTimes(1);
    } finally {
      tracker.stop();
    }
  });
});
