import { useId, useMemo, useState } from 'react';
import { formatNumber } from '../../../intl/formatters';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import './Chart.css';

export type ChartKind = 'bar' | 'line' | 'area' | 'donut';

export interface ChartDatum {
  readonly label: string;
  readonly value: number;
}

export interface ChartSeries {
  readonly id: string;
  readonly name: string;
  readonly data: ReadonlyArray<ChartDatum>;
}

export interface ChartProps extends Pick<DataApi, 'density' | 'motion'> {
  kind: ChartKind;
  /** Accessible title of the chart. */
  title: string;
  /** Concise text summary of the chart takeaway (C10.3). */
  summary?: string;
  /** Up to 8 series (C10.3). Extra series beyond 8 are ignored. */
  series: ReadonlyArray<ChartSeries>;
  /** Number formatting locale. Defaults to the LocaleProvider locale ('en'). */
  locale?: string;
  numberOptions?: Intl.NumberFormatOptions;
  /** Start with the accessible data-table alternative visible. */
  defaultShowTable?: boolean;
  className?: string;
}

/** Data-table cell: the series value for this category label, or a dash when the series has none or the value is not finite (#171, #172). */
function cellText(s: ChartSeries, cat: string, fmt: (n: number) => string): string {
  const datum = s.data.find((d) => d.label === cat);
  return datum && Number.isFinite(datum.value) ? fmt(datum.value) : '—';
}

const MAX_SERIES = 8;
const DASH_PATTERNS = ['', '6 4', '2 3', '10 4 2 4', '8 2', '4 2 1 2', '12 3', '3 3'];

const VIEW_W = 560;
const VIEW_H = 260;
const PAD_L = 56;
const PAD_R = 24;
const PAD_T = 20;
const PAD_B = 40;
const PLOT_W = VIEW_W - PAD_L - PAD_R;
const PLOT_H = VIEW_H - PAD_T - PAD_B;

function polarToCartesian(cxPos: number, cyPos: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cxPos + r * Math.cos(rad), y: cyPos + r * Math.sin(rad) };
}

function donutArcPath(
  cxPos: number,
  cyPos: number,
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number,
): string {
  const sweep = Math.min(359.99, Math.max(0.01, endDeg - startDeg));
  const large = sweep > 180 ? 1 : 0;
  const p1 = polarToCartesian(cxPos, cyPos, rOuter, startDeg);
  const p2 = polarToCartesian(cxPos, cyPos, rOuter, startDeg + sweep);
  const p3 = polarToCartesian(cxPos, cyPos, rInner, startDeg + sweep);
  const p4 = polarToCartesian(cxPos, cyPos, rInner, startDeg);
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${p4.x} ${p4.y}`,
    'Z',
  ].join(' ');
}

/**
 * Pure-SVG Chart organism (#45, C10.3):
 * - Supports bar, line, area, and donut charts with zero third-party chart dependencies.
 * - Bars always start at zero; direct labels over legends; <= 8 series enforced.
 * - Series combine distinct token colours with dash patterns and direct labels (never colour alone).
 * - Keyboard-reachable data points announce values in a live readout; includes data-table toggle.
 * - Zero shadows, zero gradients, Intl.NumberFormat axes, SSR-safe, reduced-motion safe.
 */
export function Chart({
  kind,
  title,
  summary,
  series,
  locale: localeProp,
  numberOptions,
  defaultShowTable = false,
  density,
  motion,
  className,
}: ChartProps) {
  const { t, locale: contextLocale } = useLocale();
  const locale = localeProp ?? contextLocale;
  const cappedSeries = useMemo(() => series.slice(0, MAX_SERIES), [series]);
  const [activeReadout, setActiveReadout] = useState<string>('');
  const [showTable, setShowTable] = useState(defaultShowTable);
  const titleId = useId();
  const descId = useId();

  const fmt = (n: number) => formatNumber(n, locale, numberOptions);

  // Categories are the union of every series' labels, in order of first appearance, so a
  // series with different categories keeps its own labels (#171).
  const categories = useMemo(() => {
    const seen = new Set<string>();
    for (const s of cappedSeries) for (const d of s.data) seen.add(d.label);
    return [...seen];
  }, [cappedSeries]);

  const { minVal, maxVal, ticks } = useMemo(() => {
    // Non-finite values are missing data and never drive the axis (#172).
    const all = cappedSeries.flatMap((s) => s.data.map((d) => d.value)).filter((v) => Number.isFinite(v));
    const rawMax = all.length ? Math.max(...all) : 100;
    const rawMin = all.length ? Math.min(...all) : 0;
    // Bars always start at zero (C10.3)
    const lo = kind === 'bar' ? Math.min(0, rawMin) : Math.min(0, rawMin);
    // Keep 0 inside the axis when every value is negative, so the zero baseline stays visible (#170).
    const top = Math.max(0, rawMax);
    const hi = top <= lo ? lo + 10 : top;
    const step = (hi - lo) / 4;
    return {
      minVal: lo,
      maxVal: hi,
      ticks: [0, 1, 2, 3, 4].map((i) => lo + step * i),
    };
  }, [cappedSeries, kind]);

  const yFor = (val: number) => {
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return PAD_T + PLOT_H - ratio * PLOT_H;
  };

  const renderCartesian = () => {
    const catCount = Math.max(1, categories.length);
    const groupW = PLOT_W / catCount;

    return (
      <svg
        role="group"
        aria-labelledby={summary ? `${titleId} ${descId}` : titleId}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="m-chart-svg"
      >
        <title id={titleId}>{title}</title>
        {summary && <desc id={descId}>{summary}</desc>}

        {/* Gridlines + Intl-formatted Y-axis ticks */}
        {ticks.map((tick, idx) => {
          const y = yFor(tick);
          return (
            <g key={idx}>
              <line x1={PAD_L} y1={y} x2={VIEW_W - PAD_R} y2={y} className="m-chart-gridline" />
              <text x={PAD_L - 8} y={y + 4} textAnchor="end" className="m-chart-axis-label">
                {fmt(Math.round(tick * 100) / 100)}
              </text>
            </g>
          );
        })}

        {/* Baseline axis */}
        <line x1={PAD_L} y1={yFor(0)} x2={VIEW_W - PAD_R} y2={yFor(0)} className="m-chart-axis" />

        {/* X-axis category labels */}
        {categories.map((cat, idx) => {
          const x = PAD_L + groupW * idx + groupW / 2;
          return (
            <text key={cat} x={x} y={VIEW_H - 12} textAnchor="middle" className="m-chart-axis-label">
              {cat}
            </text>
          );
        })}

        {kind === 'bar' &&
          cappedSeries.map((s, sIdx) => {
            const barW = Math.max(8, (groupW * 0.72) / Math.max(1, cappedSeries.length));
            const groupStartOffset = (groupW - barW * cappedSeries.length) / 2;
            const zeroY = yFor(0);
            return (
              <g key={s.id} className={`m-chart-series-${sIdx}`}>
                {categories.map((cat, dIdx) => {
                  const d = s.data.find((item) => item.label === cat);
                  if (!d || !Number.isFinite(d.value)) return null;
                  const x = PAD_L + groupW * dIdx + groupStartOffset + sIdx * barW;
                  const yVal = yFor(d.value);
                  const y = Math.min(yVal, zeroY);
                  const h = Math.max(2, Math.abs(zeroY - yVal));
                  const labelText = `${s.name}, ${d.label}: ${fmt(d.value)}`;
                  return (
                    <g key={d.label}>
                      <rect
                        x={x}
                        y={y}
                        width={Math.max(4, barW - 2)}
                        height={h}
                        rx={3}
                        tabIndex={0}
                        role="button"
                        aria-label={labelText}
                        className="m-chart-bar"
                        onFocus={() => setActiveReadout(labelText)}
                        onMouseEnter={() => setActiveReadout(labelText)}
                      />
                      {cappedSeries.length <= 2 && (
                        <text
                          x={x + (barW - 2) / 2}
                          y={Math.max(PAD_T + 10, y - 5)}
                          textAnchor="middle"
                          className="m-chart-direct-label"
                        >
                          {fmt(d.value)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

        {(kind === 'line' || kind === 'area') &&
          cappedSeries.map((s, sIdx) => {
            const pts = categories.flatMap((cat, dIdx) => {
              const d = s.data.find((item) => item.label === cat);
              if (!d || !Number.isFinite(d.value)) return [];
              return [{ x: PAD_L + groupW * dIdx + groupW / 2, y: yFor(d.value), datum: d }];
            });
            const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
            const zeroY = yFor(0);
            const areaPath =
              pts.length > 0 ? `${linePath} L ${pts[pts.length - 1]!.x} ${zeroY} L ${pts[0]!.x} ${zeroY} Z` : '';
            const lastPt = pts[pts.length - 1];
            return (
              <g key={s.id} className={`m-chart-series-${sIdx}`}>
                {kind === 'area' && areaPath && <path d={areaPath} className="m-chart-area" />}
                {linePath && (
                  <path
                    d={linePath}
                    className="m-chart-line"
                    strokeDasharray={DASH_PATTERNS[sIdx % DASH_PATTERNS.length] || undefined}
                  />
                )}
                {pts.map((p) => {
                  const labelText = `${s.name}, ${p.datum.label}: ${fmt(p.datum.value)}`;
                  return (
                    <circle
                      key={p.datum.label}
                      cx={p.x}
                      cy={p.y}
                      r={5}
                      tabIndex={0}
                      role="button"
                      aria-label={labelText}
                      className="m-chart-point"
                      onFocus={() => setActiveReadout(labelText)}
                      onMouseEnter={() => setActiveReadout(labelText)}
                    />
                  );
                })}
                {lastPt && (
                  <text x={Math.min(VIEW_W - 4, lastPt.x + 8)} y={lastPt.y + 4} className="m-chart-direct-label">
                    {s.name}
                  </text>
                )}
              </g>
            );
          })}
      </svg>
    );
  };

  const renderDonut = () => {
    const items = (cappedSeries[0]?.data ?? []).slice(0, MAX_SERIES);
    // Non-finite or negative values count as zero, so one bad value cannot turn every slice into NaN (#172).
    const sliceValue = (d: ChartDatum) => (Number.isFinite(d.value) ? Math.max(0, d.value) : 0);
    const sum = items.reduce((acc, d) => acc + sliceValue(d), 0);
    const total = sum || 1;
    const cxPos = VIEW_W / 2;
    const cyPos = VIEW_H / 2;
    const rOuter = 92;
    const rInner = 54;
    let cursor = 0;

    return (
      <svg
        role="group"
        aria-labelledby={summary ? `${titleId} ${descId}` : titleId}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="m-chart-svg"
      >
        <title id={titleId}>{title}</title>
        {summary && <desc id={descId}>{summary}</desc>}

        {items.map((d, idx) => {
          const val = sliceValue(d);
          const sweep = (val / total) * 360;
          const start = cursor;
          const end = cursor + sweep;
          cursor = end;
          const mid = start + sweep / 2;
          const labelPos = polarToCartesian(cxPos, cyPos, rOuter + 20, mid);
          const pct = Math.round((val / total) * 100);
          const labelText = `${d.label}: ${fmt(val)} (${pct}%)`;
          return (
            <g key={d.label} className={`m-chart-series-${idx % MAX_SERIES}`}>
              {/* A zero slice has no arc: skip the minimum sweep sliver and its tab stop (#169). */}
              {val > 0 && (
                <path
                  d={donutArcPath(cxPos, cyPos, rOuter, rInner, start, end)}
                  tabIndex={0}
                  role="button"
                  aria-label={labelText}
                  className="m-chart-slice"
                  onFocus={() => setActiveReadout(labelText)}
                  onMouseEnter={() => setActiveReadout(labelText)}
                />
              )}
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor={labelPos.x >= cxPos ? 'start' : 'end'}
                className="m-chart-direct-label"
              >
                {d.label} ({pct}%)
              </text>
            </g>
          );
        })}

        <text x={cxPos} y={cyPos + 4} textAnchor="middle" className="m-chart-direct-label">
          {fmt(sum)}
        </text>
      </svg>
    );
  };

  return (
    <figure className={cx('m-chart', className)} {...dataApi({ density, motion })}>
      <div className="m-chart-head">
        <div>
          <figcaption className="m-chart-title">{title}</figcaption>
          {summary && <p className="m-chart-summary">{summary}</p>}
        </div>
        <Button variant="ghost" size="sm" aria-expanded={showTable} onClick={() => setShowTable((v) => !v)}>
          {showTable ? t('chart.hideTable') : t('chart.viewTable')}
        </Button>
      </div>

      <div className="m-chart-readout" role="status" aria-live="polite">
        {activeReadout}
      </div>

      {kind === 'donut' ? renderDonut() : renderCartesian()}

      {showTable && (
        <div className="m-chart-table-wrap">
          <table className="m-chart-table" aria-label={t('chart.dataTable', { title: String(title) })}>
            <thead>
              <tr>
                <th scope="col">{t('chart.category')}</th>
                {cappedSeries.map((s) => (
                  <th key={s.id} scope="col" data-numeric="true">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat}>
                  <td>{cat}</td>
                  {cappedSeries.map((s) => (
                    <td key={s.id} data-numeric="true">
                      {cellText(s, cat, fmt)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </figure>
  );
}
