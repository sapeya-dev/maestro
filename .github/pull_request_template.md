## Summary

- What changed and why.
- Related issue(s): Closes #

## Definition of Done

- [ ] `pnpm lint` and `pnpm typecheck` pass
- [ ] `pnpm test` passes (including axe, contrast, tokens-only and SSR audits)
- [ ] `pnpm build && pnpm check:exports && pnpm check:bundle` pass
- [ ] Browser verification (`pnpm test:e2e`) updated if visual/interactive behaviour changed
- [ ] Tokens regenerated (`pnpm tokens:gen`) if CSS tokens changed
