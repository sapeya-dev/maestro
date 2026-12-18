import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Link } from '../../01-atoms/01.21-Link/Link';
import { axe } from '../../../test/axe';
import rawCss from './Breadcrumbs.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

const trail: Crumb[] = [
  { id: 'home', label: 'Inicio', href: '#home' },
  { id: 'work', label: 'Proyectos', href: '#work' },
  { id: 'one', label: 'Fenix', href: '#fenix' },
  { id: 'here', label: 'Facturas' },
];

const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  sel: m[1].trim(),
  body: m[2],
}));

describe('Breadcrumbs', () => {
  it('is a named nav of links and the last item is the current page, axe', async () => {
    const { container } = render(<Breadcrumbs label="Ruta" items={trail} />);
    const nav = screen.getByRole('navigation', { name: 'Ruta' });
    expect(nav.querySelector('ol')).not.toBeNull();
    expect(screen.getAllByRole('link').map((l) => l.textContent)).toEqual(['Inicio', 'Proyectos', 'Fenix']);
    const current = screen.getByText('Facturas');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current.tagName).not.toBe('A');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does not offer a collapse menu when there is no middle', () => {
    render(
      <Breadcrumbs
        items={[
          { id: 'a', label: 'Inicio', href: '#' },
          { id: 'b', label: 'Aquí' },
        ]}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Intermediate steps', hidden: true })).toBeNull();
    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
  });

  it('puts the middle in a menu that the container query shows only when narrow', async () => {
    render(<Breadcrumbs items={trail} />);
    expect(screen.queryByRole('button', { name: 'Intermediate steps' })).toBeNull();
    const btn = screen.getByRole('button', { name: 'Intermediate steps', hidden: true });
    await userEvent.click(btn);
    expect(await screen.findByRole('menuitem', { name: 'Proyectos' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Fenix' })).toBeInTheDocument();
    expect(css).toContain('@container crumbs (max-width: 32rem)');
    const collapsed = rules.filter((r) => r.sel === '.m-breadcrumbs-collapsed');
    expect(rules.find((r) => r.sel === '.m-breadcrumbs-middle')?.body).toMatch(/display:\s*none/);
    expect(collapsed.some((r) => /display:\s*none/.test(r.body))).toBe(true);
    expect(collapsed.some((r) => /display:\s*flex/.test(r.body))).toBe(true);
  });

  it('mirrors the separator in RTL and keeps the current page', () => {
    render(
      <div dir="rtl">
        <Breadcrumbs items={trail} />
      </div>,
    );
    expect(screen.getByText('Facturas')).toHaveAttribute('aria-current', 'page');
    const sep = rules.find((r) => r.sel === '[dir="rtl"] .m-breadcrumbs-sep');
    expect(sep?.body).toMatch(/scale:\s*-1 1/);
  });

  it('renders a crumb through Link asChild', () => {
    render(
      <Breadcrumbs
        items={trail}
        renderLink={(item, props) => (
          <Link asChild>
            <a {...props} href={item.href} data-router="1">
              {item.label}
            </a>
          </Link>
        )}
      />,
    );
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('data-router', '1');
    expect(screen.getByRole('link', { name: 'Inicio' })).toHaveClass('m-link');
  });

  it('renders nothing when there are no crumbs', () => {
    const { container } = render(<Breadcrumbs items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
