# Contributing to Maestro

## Setup

```bash
pnpm install
pnpm dev
```

## Scripts

- `pnpm lint` — ESLint across `src/` and `e2e/`
- `pnpm format` / `pnpm format:check` — Format / check code formatting with Prettier
- `pnpm check:commit` — Validate commit messages against `type,scope: message` (opt-in local hook: `git config core.hooksPath .githooks`)
- `pnpm typecheck` — TypeScript project build (`tsc -b`)
- `pnpm test` — Vitest unit, a11y, contrast, tokens-only and SSR suites
- `pnpm test:e2e` — Playwright cross-browser suite (Chromium, WebKit, reduced motion)
- `pnpm build` — Multi-entry ESM library (`dist/`) + showcase (`showcase-dist/`)
- `pnpm tokens:gen` / `pnpm tokens:check` — Regenerate / verify TS tokens & W3C DTCG JSON from CSS
- `pnpm check:exports` — Verify `package.json` subpath exports and `.d.ts.map` files
- `pnpm check:bundle` — Enforce gzip bundle budgets and CSS-only `sideEffects`

## Commit Convention

Use `type,scope: short imperative summary (#N)`, e.g.:

- `feat,form: Form organism with focusable error summary (#40)`
- `fix,a11y: compensate Button::after border offset for 44px hit target (#78)`

## Architecture

- `src/components/01-atoms/` — Primitive interactive and display elements (D1)
- `src/components/02-molecules/` — Focused multi-part controls (D2)
- `src/components/03-organisms/` — Full workflows and layout regions (D3)
- `src/styles/` — Single source of truth tokens (`palette.css`, `tokens.css`) + generated TS/DTCG JSON
- `src/i18n/`, `src/intl/`, `src/validation/`, `src/provider/` — Cross-cutting headless utilities

## Component Definition of Done

- Tokens-only CSS (zero raw colours, zero raw durations/easings, zero blurred drop shadows, zero gradients)
- Accessible by default: keyboard navigation, visible `:focus-visible` ring, `>= 44px` hit targets, WCAG 2.1 AA contrast, `prefers-reduced-motion` and `data-motion` support
- Logical CSS properties for RTL (`dir="rtl"`)
- Colocated `*.test.tsx` covering behaviour, keyboard, reduced motion, `vitest-axe` and SSR (`renderToString`)

## License & Copyright

- `@morse/maestro` is proprietary software owned by Morse Technologies (`LICENSE`, `"license": "UNLICENSED"`).
- The root `LICENSE` file governs all files in the repository; per-file copyright headers are not required for internal source files. When a file is distributed standalone, include:
  `// Copyright (c) 2026 Morse Technologies. All rights reserved.`
- Keep `THIRD_PARTY_NOTICES.md` updated whenever a runtime dependency is added, removed, or has its licence changed.
