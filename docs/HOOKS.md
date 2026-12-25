# Public Hooks API (#62)

Maestro exports a curated set of SSR-safe hooks under SemVer from `@morse/maestro`:

- **`useControllableState`** — unified controlled/uncontrolled state helper.
- **`useMediaQuery(query, fallback?)`** — SSR-safe reactive `matchMedia` listener.
- **`usePrevious(value)`** — previous committed render value (React 19 compliant).
- **`useMotion` / `useFlipIndicator`** — GSAP motion & Flip helpers.
- **`useLocale` / `useMaestro`** — i18n and root theme/density/motion context hooks.
- **`useField` / `useForm`** — blur-then-live sync/async validation hooks.
- **`useRelativeTime`** — live auto-updating `Intl.RelativeTimeFormat` hook.
- **`useRememberedPageSize`** — SSR-safe persisted pagination size hook.
- **`useVirtualList`** — fixed-height windowing hook for long feeds/lists.
- **`useDebouncedValue`** — returns a value only after it has stopped changing for a delay (#110); for search boxes and server-backed previews.

Internal component helpers (such as `useFieldFeedback`, `useHold`, `useBusyGate`) remain private so their implementation can evolve without breaking consumers.

- **`useClipboard`** — copies text to the clipboard and exposes `copied` / `error` for a short time (#113); used by `CopyButton`.
- **`useUnsavedChanges`** — registers `beforeunload` while `when` is true so the browser asks before reloading or closing with unsaved edits (#115).
