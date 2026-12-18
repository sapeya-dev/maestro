# Changelog

All notable changes to `@morse/maestro` are documented in this file.

## [Unreleased] — 1.0.0-rc

### Added

- **Atoms:** `PasswordInput` (#2), `NumberInput` + `maskValue` (#5), `ScrollArea` (#33).
- **Molecules:** `LoadMore` + remembered page size / jump-to / Intl range summary in `Pagination` (#23), `toast.promise` / `update` / `dismissAll` / `dedupeKey` / priority & pause-resume (#24), icon-only toggle non-colour cue + `Toolbar` roving focus (#26), stabilized `GooeyActions` / `GooeyMorph` / `GooeySearch` v1 contract (#63).
- **Organisms:** `DangerZone` (#48), `Form` with focusable error summary and draft persistence (#40), `ReorderList` (#41), `List` + `useVirtualList` (#42).
- **Platform:** `LocaleProvider` with English defaults & Spanish catalog (#3), typed `Intl` helpers & `useRelativeTime` (#4), `useField` / `useForm` validation engine (#27), `MaestroProvider` (#61), `detectBrowserFeatures` (#83), generated TS tokens + W3C DTCG JSON (#70), multi-entry ESM subpath exports + `.d.ts.map` + `publint` (#81), CSS-only `sideEffects` & gzip bundle budgets (#28), centralized lazy GSAP plugin loader `loadGsapPlugin` (#29).
- **Accessibility & Testing:** Playwright Chromium/WebKit/reduced-motion suites (#31, #32, #64, #65, #67, #72, #73, #74, #78), `prefers-contrast: more` & `forced-colors: active` (#71), automated WCAG 2.1 contrast audit (#76), tokens-only CSS enforcement (#68), hold-to-action audit (#77), overlay focus audit (#79), SSR safety audit (#82), D1–D3 catalog & B5/B7 API audits (#54–#60).

### Fixed

- Deterministic `Toast`, `AccountMenu`, and `NotchPanel` tests under parallel load (#66).
- `Tabs` `aria-controls` omitted when panel is unmounted (#73).
- `Button::after` border-box offset corrected so `sm`/`md` buttons reach a true 44px hit target (#78).
- `--pink-9` darkened to `#c73794` to meet WCAG AA 4.5:1 with white contrast text (#76).

### 0.x -> 1.0 Migration Notes

- **Default locale:** Built-in UI copy now defaults to English (`en`). Wrap your app in `<MaestroProvider locale="es">` or `<LocaleProvider locale="es">` to keep Spanish defaults.
- **Package format:** Library output is ESM-only (`"type": "module"`) with subpath entries (`@morse/maestro/atoms`, `/molecules`, `/organisms`, `/i18n`, `/intl`, `/validation`, `/provider`, `/styles.css`).

## [0.1.0]

- Initial atoms, molecules, organisms, palette/tokens, motion system and interactive showcase.
