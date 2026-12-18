import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Topbar, type TopbarProps } from './Topbar';

const items = [
  { id: 'work', label: 'Trabajo', href: '#work' },
  { id: 'about', label: 'Sobre mí', href: '#about' },
  { id: 'play', label: 'Playground', href: '#play' },
  { id: 'old', label: 'Archivo', href: '#old', disabled: true },
];

function Bar(p: Partial<TopbarProps>) {
  return (
    <Topbar
      label="Principal"
      brand={{ label: 'Maestro, inicio', href: '#' }}
      items={items}
      current="work"
      actions={
        <Button size="sm" shape="pill" iconStart="plus">
          Crear
        </Button>
      }
      {...p}
    />
  );
}

describe('Topbar', () => {
  it('folder: banner + labelled nav of links, current page marked, final group after a divider, axe', async () => {
    const { container, baseElement } = render(<Bar endItems={[{ id: 'res', label: 'Recursos', href: '#res' }]} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(['Trabajo', 'Sobre mí', 'Playground', 'Recursos']);
    expect(within(nav).getByRole('link', { name: 'Trabajo' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).queryByRole('tab')).toBeNull();
    expect(container.querySelector('.m-topbar-divider')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.m-topbar-current')).toHaveClass('m-folder-shape');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('keyboard: links are in tab order (disabled skipped), onNavigate gets the id', async () => {
    const nav = vi.fn((_id: string, e?: { preventDefault(): void }) => e?.preventDefault());
    render(<Bar onNavigate={nav} />);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Maestro, inicio' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Sobre mí' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(nav).toHaveBeenCalledWith('about', expect.anything());
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Playground' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Crear' })).toHaveFocus();
  });

  it('pill: hover indicator follows pointer/focus, CTA is named, axe', async () => {
    const { container, baseElement } = render(
      <Bar variant="pill" cta={{ label: 'hola@morse.es', href: 'mailto:hola@morse.es', icon: 'mail' }} />,
    );
    expect(screen.getByRole('link', { name: 'hola@morse.es' })).toHaveAttribute('href', 'mailto:hola@morse.es');
    const track = container.querySelector('.m-topbar-track')!;
    await userEvent.hover(screen.getByRole('link', { name: 'Playground' }));
    expect(track).toHaveAttribute('data-hovering');
    expect(screen.getByRole('link', { name: 'Playground' })).toHaveAttribute('data-hovered');
    await userEvent.unhover(track);
    await waitFor(() => expect(track).not.toHaveAttribute('data-hovering'));
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('no links: brand and actions stay, no compact menu and no empty list, axe', async () => {
    const { container, baseElement } = render(<Bar items={[]} endItems={[]} />);
    expect(screen.getByRole('link', { name: 'Maestro, inicio' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Crear' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Principal' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Navigation', hidden: true })).toBeNull();
    expect(container.querySelector('.m-topbar-links')).toBeNull();
    expect(container.querySelector('.m-topbar-compact')).toBeNull();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('narrow fallback: the menu button lists the same links with the current one marked', async () => {
    const nav = vi.fn();
    render(<Bar onNavigate={nav} />);
    // Wide by default (container query): the fallback exists but is display:none until narrow.
    const btn = screen.getByRole('button', { name: 'Navigation', hidden: true });
    expect(screen.queryByRole('button', { name: 'Navigation' })).toBeNull();
    await userEvent.click(btn);
    expect(await screen.findByRole('menuitem', { name: 'Trabajo' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('menuitem', { name: 'Playground' }));
    expect(nav).toHaveBeenCalledWith('play');
  });

  it('RTL renders the same structure (logical layout)', () => {
    render(
      <div dir="rtl">
        <Bar />
      </div>,
    );
    expect(screen.getByRole('link', { name: 'Trabajo' })).toHaveAttribute('aria-current', 'page');
  });
});
