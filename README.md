# Maestro

UI library for Morse Technologies. Animated, accessible React components.

## Runtime

`pnpm` runs scripts on Node **24.15.0**. It downloads that runtime (`devEngines.runtime`). The system `node` on your machine can be older.

```sh
pnpm exec node -v
```

`engines.node` also allows `^22.22.2`. `.nvmrc` and `.node-version` pin `24.15.0` for nvm, fnm, and volta.

Package manager: `pnpm@11.22.0` (`packageManager`, Corepack).

CI runs lint, typecheck, test, and build on Node 22.22.2 and on Node 24.

## Install

Peer dependency: React 19.

```sh
pnpm add @morse/maestro react react-dom
```

The package is private. Import the components and the stylesheet:

```tsx
import { Button } from '@morse/maestro';
import '@morse/maestro/styles.css';

export function Save() {
  return <Button>Guardar</Button>;
}
```

## Theming

Set `data-theme="light"` or `data-theme="dark"` on an element. A nested theme recomputes the colour tokens. There is no theme provider.

## Server rendering

Components use hooks and browser APIs. Render them on the client. Server rendering is not audited.

## Browsers

The published CSS lowers `light-dark()`, so a nested `data-theme` works in the built stylesheet. Layout uses container queries and `color-mix`. A support matrix is not published yet.

## Docs

Interactive component documentation runs on Storybook (with theme, density, RTL, and motion toolbar controls plus a11y checks):

```sh
pnpm storybook
pnpm build:storybook
```

See also [CHANGELOG.md](./CHANGELOG.md), [CONTRIBUTING.md](./CONTRIBUTING.md), and the `docs/` directory.

## Browser tests (Playwright)

Browser tests run against the built showcase served by `vite preview` across Chromium, WebKit, and Firefox.

Install browser binaries once:

```sh
pnpm exec playwright install chromium webkit firefox
```

Run the browser suite locally (traces are retained on failure):

```sh
pnpm test:e2e
pnpm exec playwright test --project=chromium
```

In CI, install browsers with `pnpm exec playwright install --with-deps` before running `pnpm test:e2e`.

## License

Proprietary — Copyright (c) 2026 Morse Technologies. All rights reserved. See [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
