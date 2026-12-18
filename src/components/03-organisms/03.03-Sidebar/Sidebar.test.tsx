import { normalizeCss } from '../../../test/normalizeCss';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { setMediaMatch } from '../../../test/setup';
import { Sidebar, type SidebarProps } from './Sidebar';

const sections: SidebarProps['sections'] = [
  {
    id: 'main',
    items: [
      { id: 'home', label: 'Inicio', href: '#home', icon: 'home' },
      { id: 'inbox', label: 'Bandeja', href: '#inbox', icon: 'inbox', end: '4' },
    ],
  },
  {
    id: 'proj',
    label: 'Proyectos',
    collapsible: true,
    items: [
      { id: 'fenix', label: 'Fenix', href: '#fenix', icon: 'folder' },
      { id: 'mecha', label: 'Mecha', href: '#mecha', icon: 'folder', disabled: true },
    ],
  },
];

afterEach(() => localStorage.clear());

describe('Sidebar', () => {
  it('labelled nav, current page marked, collapsible section via details, axe (bar + folder)', async () => {
    const { baseElement, rerender, container } = render(
      <Sidebar label="Secciones" sections={sections} current="inbox" />,
    );
    const nav = screen.getByRole('navigation', { name: 'Secciones' });
    expect(within(nav).getByRole('link', { name: /Bandeja/ })).toHaveAttribute('aria-current', 'page');
    expect(container.querySelector('details')).toHaveAttribute('open');
    expect(within(nav).getByRole('heading', { name: 'Proyectos' })).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
    rerender(<Sidebar label="Secciones" sections={sections} current="fenix" variant="folder" />);
    expect(container.querySelector('.m-sidebar-current')).toHaveClass('m-folder-shape');
    expect(screen.getByRole('link', { name: 'Fenix' })).toHaveAttribute('aria-current', 'page');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('collapses to a rail: toggle state is exposed, remembered in localStorage, links keep their names + tooltips', async () => {
    const { unmount } = render(<Sidebar label="Secciones" sections={sections} current="home" storageKey="t.sb" />);
    const toggle = screen.getByRole('button', { name: 'Contraer barra lateral' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(toggle);
    expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed');
    expect(localStorage.getItem('t.sb')).toBe('collapsed');
    const btn = screen.getByRole('button', { name: 'Expandir barra lateral' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    // Names survive (visually hidden text), the label shows as a tooltip on focus.
    const home = screen.getByRole('link', { name: 'Inicio' });
    home.focus();
    await waitFor(() => expect(screen.getAllByRole('tooltip').map((t) => t.textContent)).toContain('Inicio'));
    expect(await axe(document.body)).toHaveNoViolations();
    unmount();
    render(<Sidebar label="Secciones" sections={sections} current="home" storageKey="t.sb" />);
    expect(screen.getByRole('navigation')).toHaveAttribute('data-collapsed');
  });

  it('keyboard: Tab walks toggle → links (disabled skipped) → section summary; Enter on summary folds it', async () => {
    const { container } = render(<Sidebar label="Secciones" sections={sections} current="home" storageKey={null} />);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Contraer barra lateral' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    expect(container.querySelector('summary')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Fenix' })).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
    await userEvent.click(container.querySelector('summary')!);
    await waitFor(() => expect(container.querySelector('details')).not.toHaveAttribute('open'));
  });

  it('footer slot and RTL', () => {
    render(
      <div dir="rtl">
        <Sidebar label="Secciones" sections={sections} footer={<p>pie</p>} storageKey={null} />
      </div>,
    );
    expect(screen.getByText('pie')).toBeInTheDocument();
  });

  it('auto-collapses to the rail on narrow screens; expanding there is momentary (not stored)', async () => {
    setMediaMatch('(max-width: 48rem)', true);
    render(<Sidebar label="Secciones" sections={sections} current="home" storageKey="t.narrow" />);
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveAttribute('data-collapsed');
    await userEvent.click(screen.getByRole('button', { name: 'Expandir barra lateral' }));
    expect(nav).not.toHaveAttribute('data-collapsed');
    expect(localStorage.getItem('t.narrow')).toBeNull();
  });

  it('rail keeps the same tree: labels stay as names, rows carry their stagger order, icon column token', async () => {
    const { container } = render(<Sidebar label="Secciones" sections={sections} current="home" storageKey={null} />);
    const links = [...container.querySelectorAll<HTMLElement>('.m-sidebar-link')];
    expect(links.map((l) => l.style.getPropertyValue('--i'))).toEqual(['0', '1', '3', '4']);
    const home = screen.getByRole('link', { name: 'Inicio' });
    await userEvent.click(screen.getByRole('button', { name: 'Contraer barra lateral' }));
    expect(screen.getByRole('link', { name: 'Inicio' })).toBe(home);
    expect(within(screen.getByRole('navigation')).getByRole('heading', { name: 'Proyectos' })).toBeInTheDocument();
  });
});

describe('Sidebar rail geometry (CSS contract; pixel checks run in the browser)', () => {
  it('the toggle wrapper (its Tooltip anchor) is ordered first, into the icon column', async () => {
    const css = normalizeCss((await import('./Sidebar.css?raw')).default);
    expect(css).toMatch(/\.m-sidebar-head > \.m-tooltip-anchor \{ order: -1;/);
  });
  it('rows and sections use minmax(0, 1fr) so the nowrap label cannot widen them past the rail', async () => {
    const css = normalizeCss((await import('./Sidebar.css?raw')).default);
    expect(css).toMatch(/\.m-sidebar-section \{ display: grid; grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/\.m-sidebar-list \{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
    expect(css).toMatch(/li > \.m-tooltip-anchor \{ display: grid; grid-template-columns: minmax\(0, 1fr\); \}/);
  });
});
