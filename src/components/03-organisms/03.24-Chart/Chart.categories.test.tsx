import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Chart } from './Chart';

const series = [
  {
    id: 'a',
    name: 'A',
    data: [
      { label: 'Jan', value: 10 },
      { label: 'Feb', value: 20 },
    ],
  },
  {
    id: 'b',
    name: 'B',
    data: [
      { label: 'Feb', value: 5 },
      { label: 'Mar', value: 7 },
    ],
  },
];

const xOf = (container: HTMLElement, label: string, attr: string) =>
  Number(container.querySelector('[aria-label="' + label + '"]')!.getAttribute(attr));

describe('Chart categories across series (#171)', () => {
  it('places bars under their own category and lists every category in the table', () => {
    const { container } = render(<Chart kind="bar" title="t" defaultShowTable series={series} />);
    const labels = [...container.querySelectorAll('text.m-chart-axis-label')].map((n) => n.textContent);
    expect(labels.slice(-3)).toEqual(['Jan', 'Feb', 'Mar']);
    expect(xOf(container, 'B, Feb: 5', 'x')).toBeGreaterThan(xOf(container, 'A, Jan: 10', 'x'));
    expect(xOf(container, 'B, Feb: 5', 'x')).toBeLessThan(xOf(container, 'B, Mar: 7', 'x'));
    expect(xOf(container, 'A, Feb: 20', 'x')).toBeLessThan(xOf(container, 'B, Feb: 5', 'x'));
    const rows = screen.getAllByRole('row').map((r) => [...r.children].map((c) => c.textContent));
    expect(rows).toEqual([
      ['Category', 'A', 'B'],
      ['Jan', '10', '—'],
      ['Feb', '20', '5'],
      ['Mar', '—', '7'],
    ]);
  });

  it('places line points by category label', () => {
    const { container } = render(<Chart kind="line" title="t" series={series} />);
    expect(xOf(container, 'B, Feb: 5', 'cx')).toBe(xOf(container, 'A, Feb: 20', 'cx'));
    expect(xOf(container, 'B, Mar: 7', 'cx')).toBeGreaterThan(xOf(container, 'B, Feb: 5', 'cx'));
  });

  it('keeps aligned series unchanged', () => {
    const aligned = [
      series[0]!,
      {
        id: 'b',
        name: 'B',
        data: [
          { label: 'Jan', value: 1 },
          { label: 'Feb', value: 2 },
        ],
      },
    ];
    const { container } = render(<Chart kind="bar" title="t" defaultShowTable series={aligned} />);
    expect(container.querySelectorAll('rect.m-chart-bar')).toHaveLength(4);
    const rows = screen.getAllByRole('row').map((r) => [...r.children].map((c) => c.textContent));
    expect(rows).toEqual([
      ['Category', 'A', 'B'],
      ['Jan', '10', '1'],
      ['Feb', '20', '2'],
    ]);
  });
});
