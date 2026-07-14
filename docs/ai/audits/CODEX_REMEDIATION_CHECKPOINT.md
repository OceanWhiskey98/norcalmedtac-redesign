# Codex Audit Remediation Checkpoint

## Baseline

- Starting branch: `main`
- Starting commit: `ef482e15380333cf62b945b8758d6a35b7020936`
- Working branch: `hardening/audit-remediation`
- Pre-existing untracked work: `docs/ai/audits/` (audit inputs) and `docs/reviews/` (user-owned; out of scope)

## Current phase

- Phase 1 — Patch the direct Next.js security finding (`DEP-001`)
- Status: complete; ready to commit

## Completed changes

- Created an isolated remediation branch from the recorded baseline.
- Preserved all pre-existing untracked files.
- Confirmed the installed baseline: Next.js and `eslint-config-next` 16.2.4; React and React DOM 19.2.4.
- Updated only Next.js and its matching ESLint configuration to the current compatible stable patch, 16.2.10.
- Kept React and React DOM unchanged because 19.2.4 already meets the current security requirement.
- Resolved the direct High Next.js advisories reported against 16.2.4.

## Files modified

- `docs/ai/audits/CODEX_REMEDIATION_CHECKPOINT.md`
- `package.json`
- `package-lock.json`

## Commands run

- `git status --short`
- `git branch --show-current`
- `git rev-parse HEAD`
- `git log --oneline -5`
- `git branch --list hardening/audit-remediation`
- `git switch -c hardening/audit-remediation`
- `node --version`
- `npm.cmd --version`
- `npm.cmd ls next eslint-config-next react react-dom --depth=0`
- `npm.cmd view next version`
- `npm.cmd view next@16.2 version --json`
- `npm.cmd audit --omit=dev --json`
- `npm.cmd install --save-exact next@16.2.10 eslint-config-next@16.2.10`
- `npm.cmd install`
- `npm.cmd run lint`
- `npm.cmd run build`
- `npm.cmd audit --omit=dev`
- `npm.cmd ls --depth=0`

## Verification results

- Branch creation passed.
- No tracked user changes were present at the baseline.
- The unrelated untracked `docs/reviews/` directory remains untouched.
- Install passed without dependency-resolution errors.
- Lint passed.
- Production build passed on Next.js 16.2.10 and generated all 34 page entries.
- Public, account, admin, API, and Studio routes compiled; image configuration remained valid; the proxy was recognized.
- `npm.cmd ls --depth=0` exited successfully and confirmed Next.js and `eslint-config-next` 16.2.10 with React and React DOM 19.2.4.
- Production dependency audit improved from 7 High findings to 6 High findings, and no longer reports a direct High advisory for Next.js.
- The audit still reports 25 transitive or indirect findings (2 Low, 17 Moderate, 6 High), including a Moderate PostCSS advisory attributed through Next.js. These were not changed because Phase 1 forbids unrelated or breaking package churn.

## Unresolved findings

- `DEP-001` direct Next.js High advisory: resolved.
- All other audit findings remain unresolved and are assigned to later phases.

## Known risks

- The npm advisory database still attributes a Moderate bundled PostCSS advisory to Next.js 16.2.10 and proposes an invalid breaking downgrade; this requires upstream resolution or a later documented gate policy.
- Six remaining High production-tree findings are transitive through other direct dependencies and remain for scoped review; no blanket audit fix was run.
- Local verification used Node 25.9.0 and emitted the pre-existing `--localstorage-file` warning; Phase 8 will pin a supported LTS runtime.
- Live deployment settings and production data are outside this local remediation scope.

## Exact next action

- Commit Phase 1 as `fix(deps): patch Next.js security advisories`, then begin Phase 2 by inspecting Sanity environment configuration and documentation.
