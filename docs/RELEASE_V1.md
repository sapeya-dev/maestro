# v1.0.0 Release Checklist (#93)

Status of the release gate for `@morse/maestro` v1.0.0. Updated from the local `master` branch.

## Gates

| Gate                                                    | Status         | Evidence / what is left                                                                                                                                                                                                                                                              |
| ------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| All `v1` + `priority:p0/p1` issues closed or deferred   | Open           | Remaining open issues: #75 (device audit), #89 (publish), #93 (this list).                                                                                                                                                                                                           |
| API freeze review (props, tokens, CSS classes, exports) | Snapshot ready | `docs/api-surface.json` records every export of each public entry point and the 447 public tokens. `pnpm api:check` fails when the built API drifts from the snapshot, so any change before v1.0.0 is reviewed on purpose. Prop-level and `m-*` class review still to be signed off. |
| Deprecations resolved                                   | Done           | No `@deprecated` markers in `src/`.                                                                                                                                                                                                                                                  |
| axe, keyboard, contrast audits                          | Done           | Covered by the closed audit issues (#73, #74, #76) and the Playwright suites.                                                                                                                                                                                                        |
| Screen reader audit                                     | Open           | `docs/SCREEN_READER_AUDIT.md` has the device matrix and a per-component script; results need real VoiceOver, NVDA and TalkBack runs (#75).                                                                                                                                           |
| Visual regression                                       | Done           | `e2e/visual-matrix.spec.ts` across theme x direction x density (#80).                                                                                                                                                                                                                |
| Size budget                                             | Done           | `pnpm check:bundle`.                                                                                                                                                                                                                                                                 |
| Docs site                                               | Ready locally  | Storybook builds with `pnpm build:storybook`; the Pages workflow deploys it after push to `master`.                                                                                                                                                                                  |
| README, CHANGELOG, LICENSE, CONTRIBUTING                | Present        | All four files exist in the repository root.                                                                                                                                                                                                                                         |
| Published to private registry from CI                   | Open           | Registry decided: private npm (`https://registry.npmjs.org/`) with `@morse/maestro`, `publishConfig.access: restricted` (#89). Only manual step left: add the `NPM_TOKEN` repository secret and publish the first release (workflow or `pnpm publish`).                              |
| Installed in a real project                             | Partial        | `pnpm smoke:install` installs the packed tarball in a fresh Vite app and builds it. Validation inside Fenix/Araxos is still pending.                                                                                                                                                 |
| Tag `v1.0.0`, release notes, announce                   | Open           | After the gates above.                                                                                                                                                                                                                                                               |

## Commands

```bash
pnpm build:lib && pnpm api:check
pnpm smoke:install
pnpm pack:check
```
