import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { normalizeCss } from '../../../test/normalizeCss';
import { PageHeader } from './PageHeader';
import rawCss from './PageHeader.css?raw';

describe('PageHeader (#109)', () => {
  it('renders an h1 title, description, actions and passes axe', async () => {
    const { container } = render(
      <PageHeader
        eyebrow={<nav aria-label="Migas">Facturas</nav>}
        title="Facturas"
        description="Emite y consulta las facturas de la empresa."
        actions={<button type="button">Nueva factura</button>}
      >
        <div>Filtros</div>
      </PageHeader>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Facturas' })).toBeInTheDocument();
    expect(screen.getByText('Emite y consulta las facturas de la empresa.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nueva factura' })).toBeInTheDocument();
    expect(screen.getByText('Filtros')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports other heading levels and a heading id', () => {
    render(<PageHeader title="Ajustes" headingLevel={2} headingId="settings-title" />);
    const h = screen.getByRole('heading', { level: 2, name: 'Ajustes' });
    expect(h).toHaveAttribute('id', 'settings-title');
  });

  it('forwards ref, density and renders on the server', () => {
    const ref = createRef<HTMLElement>();
    render(<PageHeader ref={ref} title="Pedidos" density="compact" />);
    expect(ref.current?.tagName).toBe('HEADER');
    expect(ref.current).toHaveAttribute('data-density', 'compact');
    const html = renderToString(<PageHeader title="SSR" description="Servidor" />);
    expect(html).toContain('<h1');
    expect(html).toContain('Servidor');
  });

  it('CSS contract: container query and logical properties', () => {
    const css = normalizeCss(rawCss);
    expect(css).toContain('@container m-page-header');
    expect(css).toContain('flex-wrap: wrap');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)/);
    expect(css).not.toMatch(/(^|[\s;{])(left|right)\s*:/);
  });
});
