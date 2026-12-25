import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Chart, type ChartSeries } from './Chart';
import { LocaleProvider } from '../../../i18n';

const sampleSeries: ChartSeries[] = [
  {
    id: 'rev',
    name: 'Revenue',
    data: [
      { label: 'Q1', value: 1200 },
      { label: 'Q2', value: 1850 },
      { label: 'Q3', value: 2400 },
    ],
  },
  {
    id: 'cost',
    name: 'Cost',
    data: [
      { label: 'Q1', value: 800 },
      { label: 'Q2', value: 1100 },
      { label: 'Q3', value: 1300 },
    ],
  },
];

describe('Chart (#45)', () => {
  it('renders bar chart starting at zero, announces focused point, toggles data table and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Chart
        kind="bar"
        title="Quarterly revenue"
        summary="Revenue grew from 1,200 in Q1 to 2,400 in Q3."
        series={sampleSeries}
      />,
    );

    const firstBar = screen.getByRole('button', { name: /Revenue, Q1: 1,200/ });
    fireEvent.focus(firstBar);
    expect(screen.getByRole('status')).toHaveTextContent('Revenue, Q1: 1,200');

    await user.click(screen.getByRole('button', { name: 'View data table' }));
    expect(screen.getByRole('table', { name: 'Quarterly revenue data table' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports line, area and donut kinds and caps at 8 series', async () => {
    const tenSeries: ChartSeries[] = Array.from({ length: 10 }, (_, i) => ({
      id: `s${i}`,
      name: `Series ${i + 1}`,
      data: [
        { label: 'A', value: (i + 1) * 10 },
        { label: 'B', value: (i + 1) * 20 },
      ],
    }));

    const { container: lineContainer } = render(<Chart kind="line" title="Trend" series={tenSeries} />);
    expect(lineContainer.querySelectorAll('.m-chart-line')).toHaveLength(8);
    expect(await axe(lineContainer)).toHaveNoViolations();

    const { container: areaContainer } = render(<Chart kind="area" title="Area" series={sampleSeries} />);
    expect(areaContainer.querySelectorAll('.m-chart-area')).toHaveLength(2);
    expect(await axe(areaContainer)).toHaveNoViolations();

    const { container: donutContainer } = render(<Chart kind="donut" title="Share" series={[sampleSeries[0]!]} />);
    expect(donutContainer.querySelectorAll('.m-chart-slice')).toHaveLength(3);
    expect(await axe(donutContainer)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<Chart kind="bar" title="SSR chart" series={sampleSeries} />);
    expect(html).toContain('m-chart');
    expect(html).toContain('SSR chart');
  });
});

describe('Chart number locale (#150)', () => {
  const series: ChartSeries[] = [
    {
      id: 's',
      name: 'Sales',
      data: [
        { label: 'Jan', value: 1234.5 },
        { label: 'Feb', value: 2000 },
      ],
    },
  ];

  it('formats numbers with the LocaleProvider locale when no locale prop is given', () => {
    const { container } = render(
      <LocaleProvider locale="es">
        <Chart kind="bar" title="Ventas" series={series} />
      </LocaleProvider>,
    );
    const labels = [...container.querySelectorAll('.m-chart-direct-label')].map((n) => n.textContent);
    expect(labels).toContain('1234,5');
    expect(labels).not.toContain('1,234.5');
  });

  it('lets an explicit locale prop win and defaults to English without a provider', () => {
    const explicit = render(
      <LocaleProvider locale="es">
        <Chart kind="bar" title="Sales" series={series} locale="en" />
      </LocaleProvider>,
    );
    const direct = (container: HTMLElement) =>
      [...container.querySelectorAll('.m-chart-direct-label')].map((n) => n.textContent);
    expect(direct(explicit.container)).toContain('1,234.5');
    explicit.unmount();
    const plain = render(<Chart kind="bar" title="Sales" series={series} />);
    expect(direct(plain.container)).toContain('1,234.5');
  });

  it('shows the real total and no slivers when every donut value is zero or there is no data (#169)', () => {
    const zero = render(
      <Chart
        kind="donut"
        title="Empty"
        series={[
          {
            id: 'a',
            name: 'A',
            data: [
              { label: 'x', value: 0 },
              { label: 'y', value: 0 },
            ],
          },
        ]}
      />,
    );
    const centre = (c: HTMLElement) => [...c.querySelectorAll('svg text')].at(-1)?.textContent;
    expect(centre(zero.container)).toBe('0');
    expect(zero.container.querySelectorAll('.m-chart-slice')).toHaveLength(0);
    zero.unmount();

    const none = render(<Chart kind="donut" title="None" series={[]} />);
    expect(centre(none.container)).toBe('0');
    none.unmount();

    const mixed = render(
      <Chart
        kind="donut"
        title="Mixed"
        series={[
          {
            id: 'a',
            name: 'A',
            data: [
              { label: 'x', value: 0 },
              { label: 'y', value: 3 },
            ],
          },
        ]}
      />,
    );
    expect(centre(mixed.container)).toBe('3');
    expect(mixed.container.querySelectorAll('.m-chart-slice')).toHaveLength(1);
  });

  it('keeps the zero baseline inside the plot when every value is negative (#170)', () => {
    for (const kind of ['bar', 'line', 'area'] as const) {
      const { container, unmount } = render(
        <Chart
          kind={kind}
          title="Losses"
          series={[
            {
              id: 'a',
              name: 'A',
              data: [
                { label: 'x', value: -5 },
                { label: 'y', value: -2 },
              ],
            },
          ]}
        />,
      );
      const baseline = Number(container.querySelector('line.m-chart-axis')!.getAttribute('y1'));
      expect(baseline, kind).toBeGreaterThanOrEqual(0);
      expect(baseline, kind).toBeLessThanOrEqual(260);
      const ticks = [...container.querySelectorAll('svg text.m-chart-axis-label')].map((n) => n.textContent);
      expect(ticks, kind).toContain('0');
      for (const rect of container.querySelectorAll('rect.m-chart-bar')) {
        const y = Number(rect.getAttribute('y'));
        const h = Number(rect.getAttribute('height'));
        expect(y, kind).toBeGreaterThanOrEqual(0);
        expect(y + h, kind).toBeLessThanOrEqual(260);
      }
      unmount();
    }
  });
});
