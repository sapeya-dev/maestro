import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { normalizeCss } from '../../../test/normalizeCss';
import { DescriptionItem, DescriptionList } from './DescriptionList';
import rawCss from './DescriptionList.css?raw';

const ITEMS = [
  { id: 'client', term: 'Cliente', description: 'Clínica Arce S.L.P.' },
  { id: 'number', term: 'Número', description: 'F2026-000022', numeric: true },
  { id: 'total', term: 'Total', description: '1.210,00 €', numeric: true },
  { id: 'notes', term: 'Notas', description: '' },
];

describe('DescriptionList (#104)', () => {
  it('renders semantic dl / dt / dd pairs and passes axe', async () => {
    const { container } = render(<DescriptionList items={ITEMS} aria-label="Factura" />);
    const dl = container.querySelector('dl');
    expect(dl).not.toBeNull();
    expect(dl).toHaveAttribute('data-layout', 'rows');
    expect(container.querySelectorAll('dt')).toHaveLength(4);
    expect(container.querySelectorAll('dd')).toHaveLength(4);
    expect(screen.getByText('Clínica Arce S.L.P.').tagName).toBe('DD');
    expect(screen.getByText('Cliente').tagName).toBe('DT');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports DescriptionItem children, layouts, dividers and numeric alignment', () => {
    const { container, rerender } = render(
      <DescriptionList layout="stacked" dividers>
        <DescriptionItem term="Base" description="1.000,00 €" numeric />
        <DescriptionItem term="IVA" description="210,00 €" numeric align="end" />
      </DescriptionList>,
    );
    const dl = container.querySelector('dl')!;
    expect(dl).toHaveAttribute('data-layout', 'stacked');
    expect(dl).toHaveAttribute('data-dividers', 'true');
    const items = container.querySelectorAll('.m-dl-item');
    expect(items[0]).toHaveAttribute('data-numeric', 'true');
    expect(items[1]).toHaveAttribute('data-align', 'end');

    rerender(<DescriptionList layout="inline" items={ITEMS} density="compact" />);
    expect(container.querySelector('dl')).toHaveAttribute('data-layout', 'inline');
    expect(container.querySelector('dl')).toHaveAttribute('data-density', 'compact');
  });

  it('shows the empty placeholder for missing values', () => {
    const { container } = render(
      <DescriptionList items={[{ term: 'Notas' }, { term: 'Ref', description: null }]} emptyPlaceholder="Sin datos" />,
    );
    const empties = container.querySelectorAll('.m-dl-desc[data-empty]');
    expect(empties).toHaveLength(2);
    expect(empties[0]).toHaveTextContent('Sin datos');
  });

  it('forwards ref and native dl attributes', () => {
    const ref = createRef<HTMLDListElement>();
    render(<DescriptionList ref={ref} items={ITEMS} id="invoice-details" />);
    expect(ref.current).toBeInstanceOf(HTMLDListElement);
    expect(ref.current).toHaveAttribute('id', 'invoice-details');
  });

  it('renders on the server', () => {
    const html = renderToString(<DescriptionList items={ITEMS} />);
    expect(html).toContain('<dl');
    expect(html).toContain('F2026-000022');
  });

  it('CSS contract: container query stacks narrow layouts, tabular figures, logical properties', () => {
    const css = normalizeCss(rawCss);
    expect(css).toContain('container: m-dl / inline-size;');
    expect(css).toMatch(/@container m-dl \(max-width: 28rem\)/);
    expect(css).toContain('font-variant-numeric: tabular-nums;');
    expect(css).toContain('text-align: end;');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)/);
  });
});
