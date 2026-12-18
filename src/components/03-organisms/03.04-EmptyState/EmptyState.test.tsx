import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Link } from '../../01-atoms/01.21-Link/Link';
import { axe } from '../../../test/axe';
import rawCss from './EmptyState.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('invites one action, names the region, and passes axe', async () => {
    const { container } = render(
      <EmptyState
        title="Aún no hay proyectos"
        description="Un proyecto agrupa facturas y equipo."
        action={<Button>Crear proyecto</Button>}
        secondary={<Link href="#ejemplo">Ver un ejemplo</Link>}
      />,
    );
    expect(screen.getByRole('region', { name: 'Aún no hay proyectos' })).toHaveAttribute('data-variant', 'empty');
    expect(screen.getByRole('heading', { name: 'Aún no hay proyectos' })).toBeInTheDocument();
    expect(screen.getByText('Un proyecto agrupa facturas y equipo.')).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Ver un ejemplo' })).toBeInTheDocument();
    expect(container.querySelector('[data-icon="inbox"]')).not.toBeNull();
    expect(container.querySelector('.m-empty')).toHaveAttribute('data-motion', 'subtle');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('no-results offers one clear-filters action', async () => {
    const onClear = vi.fn();
    render(<EmptyState variant="no-results" title="Ningún proyecto coincide" onClear={onClear} />);
    const clear = screen.getByRole('button', { name: 'Clear filters' });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(document.querySelector('[data-icon="search"]')).not.toBeNull();
    await userEvent.tab();
    expect(clear).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('keeps a single primary when an action is already passed', () => {
    const onClear = vi.fn();
    render(
      <EmptyState
        variant="no-results"
        title="Sin coincidencias"
        onClear={onClear}
        action={<Button>Buscar de nuevo</Button>}
      />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Buscar de nuevo' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
  });

  it('error, offline and no-permission use a different icon and a tone, not colour alone', () => {
    const { rerender } = render(<EmptyState variant="error" title="No se pudieron cargar" />);
    const root = document.querySelector('.m-empty')!;
    expect(root).toHaveAttribute('data-tone', 'danger');
    expect(root.querySelector('[data-icon="warning"]')).not.toBeNull();
    rerender(<EmptyState variant="offline" title="Estás sin conexión" />);
    expect(document.querySelector('.m-empty')).toHaveAttribute('data-tone', 'warning');
    expect(document.querySelector('[data-icon="ban"]')).not.toBeNull();
    rerender(<EmptyState variant="no-permission" title="No tienes acceso" />);
    expect(document.querySelector('.m-empty')).toHaveAttribute('data-tone', 'neutral');
    expect(document.querySelector('[data-icon="lock"]')).not.toBeNull();
  });

  it('replaces the default glyph and accepts density, size and a heading level', () => {
    render(<EmptyState title="Vacío" level={3} density="compact" size="sm" icon={<span data-slot="art" />} />);
    const root = document.querySelector('.m-empty')!;
    expect(root.querySelector('[data-icon]')).toBeNull();
    expect(root.querySelector('[data-slot="art"]')).not.toBeNull();
    expect(root).toHaveAttribute('data-density', 'compact');
    expect(root).toHaveAttribute('data-size', 'sm');
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('stays readable in RTL and drops the entrance when motion is reduced', () => {
    render(
      <div dir="rtl">
        <EmptyState title="فارغ" action={<Button>إنشاء</Button>} />
      </div>,
    );
    expect(screen.getByRole('heading', { name: 'فارغ' })).toBeInTheDocument();
    expect(css).toMatch(/padding-inline|margin-inline/);
    expect(css).not.toMatch(/margin-left|padding-left|margin-right|padding-right/);
    expect(css).toContain('[data-reduced-motion="true"] .m-empty');
    expect(css).toContain('animation: none');
  });
});
