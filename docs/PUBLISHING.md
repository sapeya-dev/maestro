# Publishing @morse/maestro (#89)

`@morse/maestro` is published as a **private package on the private npm registry** (`https://registry.npmjs.org/`), keeping the `@morse` scope. This was decided on 24 Dec 2026. GitHub Packages is not used.

## Configuration in the repository

- `"private": true` is removed from `package.json`, so publishing is allowed.
- `publishConfig`: `{ "access": "restricted", "registry": "https://registry.npmjs.org/" }`. `restricted` keeps the scoped package private.
- `repository`, `homepage`, `bugs` and `keywords` metadata.
- `prepublishOnly` runs `typecheck`, `test` and `build:lib`.
- `pnpm pack:check` builds the library and lists the tarball contents without publishing.
- `pnpm smoke:install` installs the packed tarball in a fresh Vite + React app and builds it.
- `.github/workflows/publish.yml`: package check on pull requests, plus a manual (`workflow_dispatch`) publish job that only runs on `v*` tags and authenticates with the `NPM_TOKEN` secret.

## Remaining manual step

The only manual step left is to **add an npm access token with publish rights on `@morse` as the repository secret `NPM_TOKEN`**, then publish the first release either by launching the `publish` workflow on a `v*` tag or by running `pnpm publish` locally while logged in to npm.

Publishing private scoped packages requires the `@morse` scope to belong to a paid npm account or organisation.

## Release steps

1. Add the `NPM_TOKEN` repository secret.
2. Bump the version with Changesets and create the `vX.Y.Z` tag.
3. Launch the `publish` workflow on that tag, or run `pnpm publish`.
4. Smoke test: install the published package in a fresh app and import `@morse/maestro` plus `@morse/maestro/styles.css`.

## Consumer setup

```ini
@morse:registry=https://registry.npmjs.org/
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
```
