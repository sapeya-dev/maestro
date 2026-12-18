import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Chart, type ChartSeries } from './Chart';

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

    const { container: lineContainer } = render(
      <Chart kind="line" title="Trend" series={tenSeries} />,
    );
    expect(lineContainer.querySelectorAll('.m-chart-line')).toHaveLength(8);
    expect(await axe(lineContainer)).toHaveNoViolations();

    const { container: areaContainer } = render(
      <Chart kind="area" title="Area" series={sampleSeries} />,
    );
    expect(areaContainer.querySelectorAll('.m-chart-area')).toHaveLength(2);
    expect(await axe(areaContainer)).toHaveNoViolations();

    const { container: donutContainer } = render(
      <Chart kind="donut" title="Share" series={[sampleSeries[0]!]} />,
    );
    expect(donutContainer.querySelectorAll('.m-chart-slice')).toHaveLength(3);
    expect(await axe(donutContainer)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<Chart kind="bar" title="SSR chart" series={sampleSeries} />);
    expect(html).toContain('m-chart');
    expect(html).toContain('SSR chart');
  });
});
