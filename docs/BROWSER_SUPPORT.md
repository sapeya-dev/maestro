# Browser Support & Progressive Enhancement

Maestro targets modern evergreen browsers (defined in `package.json#browserslist`):

- **Chromium / Chrome / Edge:** last 2 versions (tested in Playwright CI)
- **Safari / WebKit:** last 2 versions + iOS >= 17 (tested in Playwright CI)
- **Firefox:** last 2 versions (Playwright project configured for Linux CI)

## Feature Detection & Fallbacks

Use `detectBrowserFeatures()` from `@morse/maestro` for SSR-safe capability checks.

| Capability                                         | Used by                                     | Fallback when unsupported                                                         |
| -------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------- |
| `animation-timeline: scroll()`                     | `ScrollMeter`, `ScrollArea`                 | Automatic `requestAnimationFrame` scroll listener (`data-driver="js"`)            |
| `field-sizing: content`                            | `Textarea`                                  | Measured `scrollHeight` JS auto-grow clamped to `minRows`–`maxRows`               |
| `light-dark()`                                     | `palette.css`                               | Explicit `[data-theme="light"]` / `[data-theme="dark"]` color-scheme              |
| SVG `feColorMatrix` goo filter                     | `GooeyActions`, `GooeyMorph`, `GooeySearch` | Disabled cleanly under `prefers-reduced-motion: reduce` or `gooEnabled={false}`   |
| `border-shape` / notch fillets                     | `NotchPanel`, folder `Tabs`                 | Deterministic SVG `<path>` geometry (`notchPath`)                                 |
| `prefers-contrast: more` & `forced-colors: active` | `palette.css`                               | High-contrast token step boosts and system color mappings (`Canvas`, `Highlight`) |
