# Versioning & Deprecation Policy (#69)

Maestro follows [Semantic Versioning 2.0.0](https://semver.org/).

## Public API Surface

The following count as public API and follow semver strictly:

- Named exports from `@morse/maestro` and all documented subpath entries (`/atoms`, `/molecules`, `/organisms`, `/i18n`, `/intl`, `/validation`, `/provider`).
- Public CSS custom properties listed in `MAESTRO_TOKENS` (`src/styles/tokens.generated.ts`).
- Documented `data-theme`, `data-density`, `data-motion`, `data-variant`, `data-size`, `data-tone`, and `data-state` attributes.

## Deprecation Policy

- Deprecated props or tokens are marked with `@deprecated` in TSDoc and kept functional for at least one minor release before removal in the next major release.
- Breaking token or prop renames ship with migration notes in `CHANGELOG.md`.
