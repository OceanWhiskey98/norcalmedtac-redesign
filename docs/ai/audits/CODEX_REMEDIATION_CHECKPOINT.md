# Codex Audit Remediation Checkpoint

## Baseline

- Starting branch: `main`
- Starting commit: `ef482e15380333cf62b945b8758d6a35b7020936`
- Working branch: `hardening/audit-remediation`
- Pre-existing untracked work: `docs/ai/audits/` (audit inputs) and `docs/reviews/` (user-owned; out of scope)

## Current phase

- Phase 2 — Make Sanity environment targeting fail closed (`CMS-001`)
- Status: complete; ready to commit

## Completed changes

- Created an isolated remediation branch from the recorded baseline.
- Preserved all pre-existing untracked files.
- Confirmed the installed baseline: Next.js and `eslint-config-next` 16.2.4; React and React DOM 19.2.4.
- Updated only Next.js and its matching ESLint configuration to the current compatible stable patch, 16.2.10.
- Kept React and React DOM unchanged because 19.2.4 already meets the current security requirement.
- Resolved the direct High Next.js advisories reported against 16.2.4.
- Committed Phase 1 as `1e3848e fix(deps): patch Next.js security advisories`.
- Removed project-specific and production dataset defaults from Sanity Studio and CLI configuration.
- Added shared fail-closed validation for missing or blank Sanity project/dataset values.
- Added the explicit `projectId/dataset` target to the Studio title.
- Preserved public-site local fallback behavior when public Sanity reads are intentionally unconfigured.
- Preserved the server-only write boundary and separate `SANITY_API_WRITE_TOKEN` requirement.
- Added focused configuration tests for missing, blank, preview, and explicitly supplied production targets.

## Files modified

- `docs/ai/audits/CODEX_REMEDIATION_CHECKPOINT.md`
- `package.json`
- `package-lock.json`
- `.env.example`
- `README.md`
- `docs/operations/ENVIRONMENT_MATRIX.md`
- `sanity.cli.ts`
- `sanity.config.ts`
- `sanity/environment.mjs`
- `sanity/environment.test.mjs`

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
- `node --test sanity/environment.test.mjs`
- `node --experimental-strip-types --input-type=module -e <public Sanity fallback assertion>`
- `npm.cmd run lint` (Phase 2)
- `npm.cmd run build` (Phase 2)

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
- All five Sanity target tests passed: missing project ID, missing dataset, blank dataset, explicit preview, and explicit production.
- The public Sanity client assertion passed with both public identifiers removed: no client was created, so local fallback remains available.
- Phase 2 lint passed.
- Phase 2 production build passed and compiled the embedded Studio route along with all other routes.
- Guided writes still import `server-only` and require both explicit public identifiers plus the server-only write token.

## Unresolved findings

- `DEP-001` direct Next.js High advisory: resolved.
- `CMS-001` unsafe Studio/CLI defaults: resolved locally; live Preview/Production values remain an operator verification item.
- All other audit findings remain unresolved and are assigned to later phases.

## Known risks

- The npm advisory database still attributes a Moderate bundled PostCSS advisory to Next.js 16.2.10 and proposes an invalid breaking downgrade; this requires upstream resolution or a later documented gate policy.
- Six remaining High production-tree findings are transitive through other direct dependencies and remain for scoped review; no blanket audit fix was run.
- Local verification used Node 25.9.0 and emitted the pre-existing `--localstorage-file` warning; Phase 8 will pin a supported LTS runtime.
- Live deployment settings and production data are outside this local remediation scope.
- Live Sanity project membership, dataset ACLs, CORS, and environment separation were not inspected or changed.

## Exact next action

- Commit Phase 2 as `fix(cms): require explicit Sanity project and dataset`, then begin Phase 3 by reading the repository Convex guidelines and mapping the current public submission boundary.
