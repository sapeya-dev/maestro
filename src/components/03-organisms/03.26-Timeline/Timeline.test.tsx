import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { normalizeCss } from '../../../test/normalizeCss';
import { Timeline, type TimelineItem } from './Timeline';
import rawCss from './Timeline.css?raw';

const ITEMS: TimelineItem[] = [
  {
    id: '1',
    title: 'Factura emitida',
    description: 'F2026-000022 · Clínica Arce S.L.P.',
    time: '24/12/2026 10:32',
    dateTime: '2026-12-24T10:32:00',
    tone: 'success',
  },
  {
    id: '2',
    title: 'Enviada a AEAT',
    time: '24/12/2026 10:33',
    dateTime: '2026-12-24T10:33:00',
    tone: 'info',
    state: 'current',
  },
  { id: '3', title: 'Cobro registrado', tone: 'neutral', state: 'pending' },
];

describe('Timeline (#105)', () => {
  it('renders an ordered list with time elements and passes axe', async () => {
    const { container } = render(<Timeline label="Historial" items={ITEMS} />);
    const list = screen.getByRole('list', { name: 'Historial' });
    expect(list.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const times = container.querySelectorAll('time');
    expect(times).toHaveLength(2);
    expect(times[0]).toHaveAttribute('datetime', '2026-12-24T10:32:00');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('never signals marker tone by colour only and marks current and pending states', () => {
    const { container } = render(<Timeline label="Historial" items={ITEMS} />);
    const markers = container.querySelectorAll('.m-timeline-marker');
    expect(markers).toHaveLength(3);
    for (const m of markers) {
      expect(m).toHaveAttribute('aria-hidden', 'true');
      expect(m.querySelector('svg') ?? m.textContent).toBeTruthy();
    }
    expect(screen.getByText('Success')).toHaveClass('m-sr-only');
    const current = screen.getByText('Enviada a AEAT').closest('li');
    expect(current).toHaveAttribute('aria-current', 'step');
    expect(current).toHaveAttribute('data-state', 'current');
    expect(screen.getByText('Cobro registrado').closest('li')).toHaveAttribute('data-state', 'pending');
    // Connector between markers, not after the last one.
    expect(container.querySelectorAll('.m-timeline-connector')).toHaveLength(2);
  });

  it('supports text markers and custom status labels', () => {
    const { container } = render(
      <Timeline label="Pasos" items={[{ id: 'a', title: 'Alta', marker: '1', statusLabel: 'Completado' }]} />,
    );
    expect(container.querySelector('.m-timeline-marker')).toHaveTextContent('1');
    expect(screen.getByText('Completado')).toBeInTheDocument();
  });

  it('shows the empty state', () => {
    render(<Timeline label="Historial" items={[]} empty="Sin actividad" />);
    expect(screen.getByText('Sin actividad')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('forwards ref, density and renders on the server', () => {
    const ref = createRef<HTMLOListElement>();
    render(<Timeline ref={ref} label="Historial" items={ITEMS} density="compact" />);
    expect(ref.current).toBeInstanceOf(HTMLOListElement);
    expect(ref.current).toHaveAttribute('data-density', 'compact');
    const html = renderToString(<Timeline label="SSR" items={ITEMS} />);
    expect(html).toContain('<ol');
    expect(html).toContain('dateTime="2026-12-24T10:32:00"');
  });

  it('CSS contract: connector uses logical properties', () => {
    const css = normalizeCss(rawCss);
    expect(css).toContain('inset-inline-start:');
    expect(css).not.toMatch(/(^|[\s;{])(left|right)\s*:/);
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)/);
  });
});
