# Chart Primitives (`Chart`)

## Decision Record (#45): Native SVG vs. Third-Party Charting Library

**Decision:** Build Maestro's v1 chart primitives (`bar`, `line`, `area`, `donut`) directly on semantic SVG with **zero third-party chart dependencies**.

| Criterion                               | Native SVG (Chosen)                                                | Wrapping Recharts / Chart.js / Visx          |
| --------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------- |
| Extra runtime dependencies              | **0**                                                              | 1–12 packages (D3 sub-modules, lodash, etc.) |
| Estimated gzipped bundle impact         | **~3.5 KB**                                                        | ~45–120 KB                                   |
| Tokens-only CSS & theme switching       | Native CSS custom properties (`--primary-9`, `--teal-9`, etc.)     | Requires JS theme bridges / canvas redraws   |
| SSR safety (`renderToString`)           | Deterministic SVG string on server                                 | Canvas/ResizeObserver workarounds required   |
| WCAG 2.1 AA / Keyboard / Screen Readers | Focusable SVG elements + live readout + built-in data-table toggle | Often requires manual overlays               |

**Trade-off:** Complex statistical visualisations (zoomable financial candlesticks, force-directed graphs, geographic choropleths) remain out of scope for v1; consumers needing those can compose a specialised charting library inside a Maestro `Card`.

## C10.3 & Accessibility Rules Enforced

- **Zero baseline:** Bar charts always anchor to `0` (unless data contains negative values, in which case `0` remains the visible axis baseline).
- **Series cap:** Enforces `<= 8` series to prevent visual clutter and preserve token contrast.
- **Not colour alone:** Line and area series pair distinct Maestro palette tokens with distinct `stroke-dasharray` patterns and direct end-labels; bar and donut primitives render direct value/percentage labels.
- **Zero shadows, zero gradients:** Flat token fills and strokes only.
- **Keyboard & SR support:** Every bar, data point, and donut slice is keyboard-focusable (`tabIndex={0}`), announcing its formatted value in a polite `role="status"` live region. Every chart includes a `View data table` toggle.
- **Formatting:** Axes and values format through Maestro's `formatNumber` (`Intl.NumberFormat`).
- **Motion:** Mount entrance runs once and disables under `data-motion="none"` or `prefers-reduced-motion: reduce`.
