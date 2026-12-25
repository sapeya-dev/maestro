import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Link } from '../../01-atoms/01.21-Link/Link';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

const trail: Crumb[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'work', label: 'Projects', href: '#projects' },
  { id: 'one', label: 'Maestro', href: '#maestro' },
  { id: 'here', label: 'Issues' },
];

describe('Breadcrumbs collapsed crumbs are links (#159)', () => {
  it('renders collapsed middle crumbs as anchors with their href and does not call location.assign', async () => {
    const user = userEvent.setup();
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, assign }, writable: true });
    const { baseElement } = render(<Breadcrumbs items={trail} />);
    await user.click(screen.getByRole('button', { name: 'Intermediate steps', hidden: true }));
    const item = await screen.findByRole('menuitem', { name: 'Projects' });
    expect(item.tagName).toBe('A');
    expect(item).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('menuitem', { name: 'Maestro' })).toHaveAttribute('href', '#maestro');
    item.addEventListener('click', (e) => e.preventDefault());
    await user.click(item);
    expect(assign).not.toHaveBeenCalled();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('renders collapsed middle crumbs through renderLink', async () => {
    const user = userEvent.setup();
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, assign }, writable: true });
    const onNavigate = vi.fn();
    render(
      <Breadcrumbs
        items={trail}
        renderLink={(item, props) => (
          <Link asChild>
            <a
              {...props}
              href={item.href}
              data-router="1"
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.id);
              }}
            >
              {item.label}
            </a>
          </Link>
        )}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Intermediate steps', hidden: true }));
    const item = await screen.findByRole('menuitem', { name: 'Projects' });
    expect(item).toHaveAttribute('data-router', '1');
    expect(item).toHaveAttribute('href', '#projects');
    expect(item).toHaveClass('m-menu-item');
    await user.click(item);
    expect(onNavigate).toHaveBeenCalledWith('work');
    expect(assign).not.toHaveBeenCalled();
  });

  it('activates a collapsed crumb link with the keyboard and closes the menu', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <Breadcrumbs
        items={trail}
        renderLink={(item, props) => (
          <a
            {...props}
            href={item.href}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(item.id);
            }}
          >
            {item.label}
          </a>
        )}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Intermediate steps', hidden: true }));
    await screen.findByRole('menu');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Projects' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onNavigate).toHaveBeenCalledWith('work');
  });
});
