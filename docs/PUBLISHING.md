# Publishing @morse/maestro (#89)

Preparation status for publishing the proprietary package to a private registry. Nothing here publishes by itself.

## Registry decision

The package keeps the `@morse` scope. Two private options exist:

| Option                                                    | Scope constraint                                                                                                                                                                                                                             | Notes                                                                            |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| GitHub Packages (`https://npm.pkg.github.com`)            | The scope must match the GitHub owner. The repository lives under `suarezsp`, so `@morse/maestro` cannot be published there as-is. It would need the repository moved to an organisation whose name matches the scope, or a different scope. | Free for private packages, authenticates with a GitHub token (`packages:write`). |
| Private npm registry (npm organisations, Verdaccio, etc.) | No owner constraint on the scope.                                                                                                                                                                                                            | Needs a paid npm organisation or a self-hosted registry.                         |

**Pending decision from Marvin:** which registry to use, and whether the `@morse` scope stays. Until then `package.json` keeps `"private": true`, which makes `npm publish` refuse to run.

## Prepared in the repository

- `repository`, `homepage`, `bugs` and `keywords` metadata in `package.json`.
- `publishConfig.access: "restricted"`. The registry URL is added once the registry is chosen.
- `prepublishOnly` runs `typecheck`, `test` and `build:lib`.
- `pnpm pack:check` builds the library and lists the tarball contents without publishing.
- `.github/workflows/publish.yml`: dry-run tarball check on pull requests, plus a manual (`workflow_dispatch`) publish job on tags. The publish job only runs for real once `private` is removed and registry credentials exist.

## Release steps (after the registry decision)

1. Set `publishConfig.registry` and remove `"private": true`.
2. Configure the registry token as a repository secret (`NODE_AUTH_TOKEN`) and grant `id-token: write` for provenance where the registry supports it.
3. Bump the version with Changesets and create the `vX.Y.Z` tag.
4. Run the publish workflow, then smoke test: install the published tarball in a fresh Vite + React app and import `@morse/maestro` plus `@morse/maestro/styles.css`.

## Consumer setup

```ini
@morse:registry=<chosen private registry>
//<registry host>/:_authToken=${NODE_AUTH_TOKEN}
```
