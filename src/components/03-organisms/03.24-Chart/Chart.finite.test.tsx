import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Chart, type ChartKind } from './Chart';

const bad = [
  {
    id: 'a',
    name: 'A',
    data: [
      { label: 'x', value: NaN },
      { label: 'y', value: 3 },
      { label: 'z', value: Infinity },
    ],
  },
];

describe('Chart non-finite values (#172)', () => {
  it.each<ChartKind>(['bar', 'line', 'area', 'donut'])('renders no NaN attributes for %s', (kind) => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<Chart kind={kind} title="t" defaultShowTable series={bad} />);
    expect(container.querySelector('svg')!.outerHTML).not.toMatch(/NaN|Infinity/);
    expect(container.querySelector('table')!.textContent).not.toMatch(/NaN|Infinity/);
    expect(spy.mock.calls.flat().join(' ')).not.toMatch(/NaN/);
    spy.mockRestore();
  });

  it('keeps donut percentages based on the finite values', () => {
    render(
      <Chart
        kind="donut"
        title="t"
        series={[
          {
            id: 'a',
            name: 'A',
            data: [
              { label: 'x', value: NaN },
              { label: 'y', value: 3 },
              { label: 'z', value: 1 },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'y: 3 (75%)' })).toBeInTheDocument();
  });

  it('scales the axis from the finite values only', () => {
    const { container } = render(<Chart kind="bar" title="t" series={bad} />);
    const ticks = [...container.querySelectorAll('text.m-chart-axis-label')].map((n) => n.textContent);
    expect(ticks.slice(0, 5)).toEqual(['0', '0.75', '1.5', '2.25', '3']);
    expect(container.querySelectorAll('rect.m-chart-bar')).toHaveLength(1);
  });
});
