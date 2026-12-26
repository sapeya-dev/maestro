# Publishing @morse/maestro (#89)

`@morse/maestro` is published as a **public package on the public npm registry** (`https://registry.npmjs.org/`), keeping the `@morse` scope, under the MIT license. On 26 Dec 2026 it was switched from private npm publishing (`publishConfig.access: restricted`, proprietary license) to public MIT publishing, and the GitHub repository `suarezsp/maestro` (https://github.com/suarezsp/maestro) was made public. The earlier decision of 24 Dec 2026 (private package) is superseded. GitHub Packages is not used.

## Configuration in the repository

- `"private": true` is removed from `package.json`, so publishing is allowed.
- `"license": "MIT"`, and the root `LICENSE` file is the MIT License.
- `publishConfig`: `{ "access": "public", "registry": "https://registry.npmjs.org/" }`.
- `repository`, `homepage`, `bugs` and `keywords` metadata.
- `prepublishOnly` runs `typecheck`, `test` and `build:lib`.
- `pnpm pack:check` builds the library and lists the tarball contents without publishing.
- `pnpm smoke:install` installs the packed tarball in a fresh Vite + React app and builds it.
- `.github/workflows/publish.yml`: package check on pull requests, plus a manual (`workflow_dispatch`) publish job that only runs on `v*` tags and authenticates with the `NPM_TOKEN` secret. It publishes with `--provenance --access public`; npm provenance requires a public package published from a public GitHub repository.

## Remaining manual step

The only manual step left is to **add an npm access token with publish rights on `@morse` as the repository secret `NPM_TOKEN`**, then publish the first release either by launching the `publish` workflow on a `v*` tag or by running `pnpm publish` locally while logged in to npm.

The `@morse` scope must belong to your npm user or to an npm organisation you control. Public scoped packages do not require a paid npm plan.

## Release steps

1. Add the `NPM_TOKEN` repository secret.
2. Bump the version with Changesets and create the `vX.Y.Z` tag.
3. Launch the `publish` workflow on that tag, or run `pnpm publish`.
4. Smoke test: install the published package in a fresh app and import `@morse/maestro` plus `@morse/maestro/styles.css`.

## Consumer setup

The package is public, so consumers install it from the default npm registry without an auth token:

```sh
pnpm add @morse/maestro
```
