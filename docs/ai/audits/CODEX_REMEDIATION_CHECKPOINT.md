# Codex Audit Remediation Checkpoint

## Baseline

- Starting branch: `main`
- Starting commit: `ef482e15380333cf62b945b8758d6a35b7020936`
- Working branch: `hardening/audit-remediation`
- Pre-existing untracked work: `docs/ai/audits/` (audit inputs) and `docs/reviews/` (user-owned; out of scope)

## Current phase

- Independent-review corrective pass — Phase 4 final verification
- Status: complete locally; ready for remote CI and isolated Preview validation

## Independent-review corrective pass

Started from `hardening/audit-remediation` at
`4b1f28966b26c35fb97370c4f6e00fb2003978dc`. The pre-existing untracked audit
and review files remain user-owned and untouched.

### Phase 1 - admin capacity invariant

- Corrected `admin.updateRegistrationStatus` so every transition from
  `canceled` or `waitlist_requested` into either `pending` or `confirmed`
  performs the capacity check before changing the counter or registration.
- The admin status route resolves capacity server-side for every transition
  that begins consuming capacity; the browser still supplies only the target
  status.
- Transitions between `pending` and `confirmed`, same-status updates, and
  transitions out of an active state apply zero, zero, and negative seat deltas
  respectively.
- The explicit `promote_over_capacity` roster action remains separate from the
  generic status mutation.
- Added 12 runtime Convex tests covering the required transitions,
  authorization, explicit override, and legacy counter initialization.
- Focused tests, TypeScript, lint, and the 34-entry production build passed.

### Phase 2 - truthful tests and CI

- The default `npm test` gate now runs both Vitest and the five Node Sanity
  environment tests.
- Readiness CI now has an explicit TypeScript step and runs only for pull
  requests targeting `main` and pushes to `main`.
- Readiness CI maps documented repository Actions variables to an isolated
  public-read Sanity target, fails early when they are absent, and rejects the
  Production dataset.
- Added runtime Convex coverage for non-allowlisted admin mutation attempts,
  cross-account record isolation, authenticated identity linkage, and rejection
  of a supplied account identifier.
- The standard suite contains 63 Vitest tests plus 5 Sanity environment tests.

### Phase 3 - active deployment and readiness guidance

- Corrected the inquiry-salt location: every intended Convex deployment needs
  `INQUIRY_IP_HASH_SALT` because the Convex HTTP Action performs hashing and
  atomic rate enforcement.
- Removed the obsolete direct-public-mutation and no-test-suite claims from
  active guidance.
- Recorded the current 68-test gate and the pull-request-to-`main` CI trigger.
- Set the current milestone to remote CI and isolated-preview validation while
  retaining connected-service, production, and legacy-counter limitations.

### Phase 4 - full local verification

- Verified with Node 24.14.0 and npm 11.12.1.
- Clean locked install, explicit TypeScript, lint, 63 Vitest tests, 5 Sanity
  tests, and the 34-entry Next.js production build passed.
- The reviewed production audit gate passed at 23 inherited findings: 5 High,
  16 Moderate, 2 Low, and 0 Critical. The raw production audit returned the
  expected nonzero exit for that exact baseline; no direct High/Critical package
  or direct Next.js advisory was introduced.
- `npm ls --depth=0` and `git diff --check main...HEAD` passed. npm continues to
  display the documented optional `@emnapi/runtime` package as extraneous after
  a clean install without returning a dependency-tree failure.
- Only the three pre-existing user-owned untracked audit/review paths remain.

### Independent-review finding disposition

| Finding | Status | Corrective result |
| --- | --- | --- |
| `NCM-REV-001` | Resolved locally | All five Sanity environment tests are part of the default gated test command. |
| `NCM-REV-002` | Resolved locally | Every non-consuming-to-consuming admin status transition enforces capacity in the Convex transaction; runtime transition tests pass. |
| `NCM-REV-003` | Resolved locally | CI has explicit typecheck, isolated non-production Sanity configuration, correct main/PR triggers, and runtime authorization/identity tests. |
| `NCM-REV-004` | Resolved in active docs | Inquiry salt ownership and the removed public mutation exposure are documented accurately. |
| `NCM-REV-005` | Resolved in active docs | Test count, current milestone, CI trigger, and remaining connected/migration limits are synchronized. |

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
- Committed Phase 2 as `d6359fa fix(cms): require explicit Sanity project and dataset`.
- Replaced public registration/inquiry mutations with server-authenticated Convex HTTP Actions and private internal mutations.
- Moved authoritative registration class lookup into Convex, using explicit Sanity configuration or the checked-in fallback when Sanity is intentionally unconfigured.
- Removed caller control over capacity, price/amount, waitlist state, payment state, source, and operational status.
- Coupled inquiry validation, hashed-IP rate decision, and insert in one mutation transaction.
- Removed the public fixed inquiry hash salt, moved hashing into Convex, and added a `server-only` boundary to the Next.js inquiry helper.
- Added the smallest repository-native test stack and 23 focused Convex submission tests.
- Recorded the boundary in ADR-021 and synchronized active environment, risk, context, and Convex documentation.
- Committed the Phase 3 boundary implementation as `0d06037 refactor(convex): enforce authoritative submission boundaries`.
- Committed the Phase 3 test harness as `32c3b73 test(convex): cover public submission contracts`.
- Added a browser-generated opaque idempotency key that is stable for one logical form submission and reused on retries.
- Added optional idempotency storage plus a dedicated Convex index without requiring historical-row migration.
- Enforced replay lookup, conflicting-key rejection, and insert atomically in Convex.
- Added a pre-authority replay path so a completed request can return its original safe result before a fresh class lookup.
- Documented that new keys permit legitimate later registrations while matching replays return the original row.
- Committed Phase 4 as `5a56380 fix(registration): add idempotent submission handling`.
- Replaced process-local-midnight class filtering with explicit `America/Los_Angeles` date-key calculation.
- Compared normalized `YYYY-MM-DD` values without ambiguous local `Date` parsing.
- Added six focused tests covering Pacific morning/evening, UTC next-day overlap, midnight rollover, both daylight-saving transitions, date-only values, and past/future filtering.
- Recorded the durable business-date decision in ADR-023.
- Committed Phase 5 as `afb2bde fix(dates): use Pacific business date for class filtering`.
- Added reusable request deadlines with distinct timeout errors and no implicit retries.
- Applied a 15-second browser deadline while preserving entered registration and inquiry values after failure.
- Applied a 10-second Next.js-to-Convex submission deadline and an 8-second Convex-to-Sanity authority deadline.
- Made registration availability fail closed when its live Convex read is unavailable, while keeping the page renderable.
- Changed inquiry provider failures to explicit temporary-unavailability responses.
- Added direct tests for deadlines, single-attempt provider failures, successful fast responses, and configured Sanity outage behavior.
- Recorded the bounded-failure policy in ADR-024 and synchronized the risk register.
- Committed Phase 6 as `f050e39 fix(reliability): handle provider outages and request timeouts`.
- Centralized public field and body limits for browser, Next.js, and Convex use.
- Added matching browser `maxLength` constraints to all three public forms.
- Added 16 KiB byte limits, JSON content-type enforcement, object-shape checks, and unexpected/protected-field rejection to all public Next.js submission routes.
- Kept equivalent independent checks at the authoritative Convex HTTP boundary.
- Added focused bounded-JSON tests for valid input, wrong content type, oversized requests, and protected fields.
- Added field-level mapping for authoritative validation messages across all three public forms.
- Associated relevant errors with native fields through `aria-invalid` and `aria-describedby`, focused the first mapped field, preserved the general form alert, and visibly marked required/optional fields.
- Committed Phase 7a as `9ed2314 fix(forms): align validation limits and field errors`.
- Raised confirmed low-contrast small-text colors on light and dark surfaces while preserving the existing visual hierarchy.
- Added WCAG contrast calculations covering charcoal text on white/off-white and off-white text on dark surfaces.
- Confirmed no public/app small-text classes remain in the audited failing charcoal or off-white opacity ranges.
- Committed Phase 7b as `10644a8 fix(a11y): correct contrast and error associations`.
- Restored the exact `View Upcoming Classes` label for tablet and desktop header actions.
- Added a distinct full-width `View Upcoming Classes` action inside the smallest-screen menu while retaining the normal Classes navigation item.
- Committed Phase 7c as `fcbc088 fix(nav): restore canonical upcoming-classes CTA`.
- Added compact root `error.tsx`, `loading.tsx`, and `not-found.tsx` states using native headings, status semantics, and existing button styles.
- Provided bounded recovery actions to retry, return home, or view current classes without changing API/data behavior.
- Committed Phase 7d as `897d9c1 fix(routes): add bounded recovery states`.
- Selected Node.js 24 LTS based on the active Node release line and installed Next.js/Sanity engine requirements.
- Added `package.json` `24.x` engine metadata and `.nvmrc`, then synchronized local, CI, Vercel, environment, and readiness documentation.
- Completed a clean lockfile install under bundled Node 24.14.0 after one Windows `ENOTEMPTY` retry.
- Ran lint, all tests, and a production build under Node 24.14.0.
- Recorded the runtime decision in ADR-025.
- Committed Phase 8 as `28f0623 chore(runtime): pin supported Node LTS`.
- Added transactional per-class active-seat counters with safe legacy initialization.
- Replaced registration and admin capacity decisions with counter-backed reads and same-transaction counter updates.
- Made legacy initialization fail closed above the documented 2,000-row-per-status ceiling instead of silently truncating.
- Changed admin and account dashboard bounds to visibly partial `+` totals.
- Kept admin registration/inquiry histories paginated and converted public-account registrations and inquiry histories to paginated queries with Load More controls.
- Converted account email linking to cursor-based batches rather than silently stopping at 100 records.
- Added a test with 2,001 legacy active rows proving capacity fails closed.
- Recorded the scaling decision in ADR-026 and synchronized the risk register.
- Committed Phase 9 as `b782a9c fix(scale): remove unsafe operational read caps`.
- Replaced raw provider error serialization across admin class, page, asset, roster, and registration-status routes with bounded staff messages.
- Kept truncated diagnostic name/message and operation identifiers in server logs only.
- Removed raw Sanity sync details from the roster warning returned to staff.
- Added a focused test proving provider details are separated from the public/admin response message.
- Committed Phase 10a as `c7be858 fix(admin): bound provider error responses`.
- Documented replacement semantics for nonempty Sanity collections in the brief, runtime context, and ADR-027 without changing runtime collection behavior.
- Marked the brand-led redesign complete and security/reliability/CI readiness hardening current.
- Corrected staff sign-in copy to state that public accounts do not grant staff access.
- Synchronized the accepted Sanity-auth-only Studio policy, automated test state, capacity counter model, and deployment checklist.
- Confirmed secret-bearing inquiry and admin error modules retain `server-only` boundaries.
- Updated Convex from 1.37.0 to 1.42.1, removing the direct Convex/`ws` production advisory without changing application contracts.
- Added a Windows/Node 24 CI workflow that installs the lockfile, lints, tests, builds, captures `npm.cmd audit --omit=dev`, and enforces the reviewed audit baseline.
- Added an exact advisory-ID audit gate: reductions pass, while new advisories, count regressions, direct High/Critical dependencies, or a direct Next.js advisory fail.
- Kept the remaining 23 production-tree findings explicit rather than applying a blanket audit fix: 2 Low, 16 Moderate, 5 High, and 0 Critical.
- Completed the clean final verification under Node 24.14.0 from the committed lockfile.
- Recorded every original finding's disposition and moved the roadmap to connected public-preview validation.
- Updated the risk register, readiness checklist, and ADR-028 with the exact dependency-audit policy and remaining deployment limitations.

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
- `app/api/registrations/route.ts`
- `app/api/contact-inquiries/route.ts`
- `app/api/group-training-inquiries/route.ts`
- `convex/classAuthority.ts`
- `convex/http.ts`
- `convex/submissionHttp.ts`
- `convex/submissions.ts`
- `convex/submissionValidation.ts`
- `convex/submissions.test.ts`
- `lib/convex/submission-client.ts`
- `lib/inquiries/server.ts`
- `vitest.config.ts`
- `convex/README.md`
- `docs/ai/ARCHITECTURE_DECISIONS.md`
- `docs/ai/KNOWN_RISKS.md`
- `docs/ai/PROJECT_CONTEXT.md`
- `components/forms/class-registration-form.tsx`
- `convex/schema.ts`
- `lib/dates/pacific-business-date.ts`
- `lib/dates/pacific-business-date.test.ts`
- `lib/sanity/classes.ts`
- `lib/http/fetch-with-timeout.ts`
- `lib/http/fetch-with-timeout.test.ts`
- `components/forms/contact-form.tsx`
- `components/forms/group-inquiry-form.tsx`
- `app/register/[slug]/page.tsx`
- `lib/forms/public-form-limits.ts`
- `lib/http/bounded-json.ts`
- `lib/http/bounded-json.test.ts`
- `lib/forms/field-errors.ts`
- `lib/forms/field-errors.test.ts`
- `lib/accessibility/contrast.test.ts`
- `components/layout/footer.tsx`
- `components/domain/class-card.tsx`
- `app/error.tsx`
- `app/loading.tsx`
- `app/not-found.tsx`
- `.nvmrc`
- `package.json`
- `package-lock.json`
- `README.md`
- `docs/operations/ENVIRONMENT_MATRIX.md`
- `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`
- `.github/workflows/production-readiness.yml`
- `scripts/check-production-audit.mjs`
- `docs/ai/KNOWN_RISKS.md`
- `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`
- `docs/ai/ROADMAP.md`
- `docs/ai/ARCHITECTURE_DECISIONS.md`
- `README.md`
- `convex/capacity.ts`
- `convex/schema.ts`
- `convex/submissions.ts`
- `convex/admin.ts`
- `convex/account.ts`
- `app/admin/admin-client.tsx`
- `app/account/account-client.tsx`
- `lib/admin/error-response.ts`
- `lib/admin/error-safety.ts`
- `lib/admin/error-response.test.ts`
- `app/api/admin/assets/route.ts`
- `app/api/admin/pages/route.ts`
- `app/api/admin/classes/route.ts`
- `project-brief.md`
- `docs/ai/PROJECT_CONTEXT.md`
- `docs/ai/ROADMAP.md`
- `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`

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
- `npm.cmd view convex-test version peerDependencies --json`
- `npm.cmd view vitest version engines --json`
- `npm.cmd view @edge-runtime/vm version engines --json`
- `npm.cmd install --save-dev --save-exact convex-test@0.0.54 vitest@4.1.10 @edge-runtime/vm@5.0.0`
- `npx.cmd tsc --noEmit`
- `npm.cmd run test:convex`
- `npm.cmd run lint` (Phase 3)
- `npm.cmd run build` (Phase 3)
- Static public Convex function inventory with `rg`
- `npm.cmd run test:convex` (Phase 4)
- `npm.cmd run lint` (Phase 4)
- `npm.cmd run build` (Phase 4)
- `npm.cmd run test:dates`
- `npm.cmd test` (Phase 5)
- `npm.cmd run lint` (Phase 5)
- `npm.cmd run build` (Phase 5)
- `npx.cmd tsc --noEmit` (Phase 6)
- `npm.cmd test` (Phase 6; first run exposed and then corrected asynchronous test-expectation ordering)
- `npm.cmd run lint` (Phase 6)
- `npm.cmd test` (Phase 6 final)
- `npm.cmd run build` (Phase 6)
- `npx.cmd tsc --noEmit` (Phase 7a)
- `npm.cmd test` (Phase 7a; first run identified a test-runner path-alias mismatch, then passed after relative import correction)
- `npm.cmd run lint` (Phase 7a)
- `npx.cmd tsc --noEmit` (Phase 7a field associations; first run found and corrected a JSX syntax error)
- `npm.cmd test` (Phase 7a final)
- `npm.cmd run lint` (Phase 7a final)
- `npm.cmd run build` (Phase 7a)
- `npm.cmd test` (Phase 7b)
- `npm.cmd run lint` (Phase 7b)
- Static search for remaining audited low-opacity text classes
- `npm.cmd run lint` (Phase 7c)
- Static inventory of canonical header CTA occurrences
- `npm.cmd run lint` (Phase 7d)
- `npm.cmd run build` (Phase 7d)
- Node 24 npm `install --package-lock-only --ignore-scripts` (Phase 8)
- Node 24 npm `ci` (Phase 8; first completed attempt hit Windows `ENOTEMPTY`, retry passed)
- Node 24 `node --version` (`v24.14.0`)
- Node 24 npm `run lint` (Phase 8)
- Node 24 npm `test` (Phase 8)
- Node 24 npm `run build` (Phase 8)
- `npx.cmd tsc --noEmit` (Phase 9)
- `npm.cmd test` (Phase 9; first run identified a test-only direct database cancellation that bypassed the new counter, then passed after the fixture was aligned)
- `npm.cmd run lint` (Phase 9)
- `npm.cmd test` (Phase 9 final)
- `npm.cmd run build` (Phase 9)
- `npx.cmd tsc --noEmit` (Phase 10a)
- `npm.cmd test` (Phase 10a; first test import respected the server-only guard and was moved to the pure safety helper)
- `npm.cmd run lint` (Phase 10a)
- Static search for raw admin provider-message serialization
- `npm.cmd test` (Phase 10a final)
- `npm.cmd run build` (Phase 10a)
- Active documentation drift searches for milestone, tests, Studio, accounts, and fallback semantics (Phase 10b)
- `npm.cmd run lint` (Phase 10b)
- `npm.cmd install convex@^1.42.1` (Phase 11a)
- `npm.cmd ls convex ws --depth=2` (Phase 11a)
- `npm.cmd audit --omit=dev --json` (Phase 11a)
- `npm.cmd run audit:production` (Phase 11a)
- `npm.cmd test` (Phase 11a)
- `npm.cmd run lint` (Phase 11a)
- `npm.cmd run build` (Phase 11a)
- Node 24 npm `ci` (Phase 11b)
- Node 24 `npx tsc --noEmit` equivalent through the npm CLI (Phase 11b)
- Node 24 npm `run lint` (Phase 11b)
- Node 24 npm `test` (Phase 11b)
- Node 24 npm `run build` (Phase 11b)
- Node 24 npm `run audit:production` (Phase 11b)
- Node 24 npm `audit --omit=dev` (Phase 11b; expected nonzero raw baseline result)
- Node 24 npm `ls --depth=0` (Phase 11b)
- Node 24 npm `prune` and dependency-tree recheck (Phase 11b)
- Full npm audit Critical-path inspection and package-version review (Phase 11b)
- `git status --short`, `git diff --stat`, and `git diff --check` (Phase 11b)
- Static authorization-guard and focused-test inventory review (Phase 11b)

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
- All 23 focused Convex tests passed, including open/limited/waitlist registration, full/closed/missing rejection, protected fields, negative amount, oversized fields, concurrent final-seat requests, canceled seats, inquiry validation, forged metadata/status/source, parallel rate limiting, rate-window expiry, and direct HTTP bypass attempts.
- Phase 3 lint passed.
- Phase 3 production build passed and generated all 34 application page entries.
- Static function inventory confirmed that `convex/submissions.ts` exposes no public registration or inquiry write mutation; its only public export is the read-only remaining-seat query.
- All 28 Convex tests passed after Phase 4, including browser HTTP retry, concurrent same-key replay, conflicting-key rejection, legitimate later registration, and different-class registration.
- Phase 4 lint and production build passed; all 34 application page entries generated.
- All 6 Pacific-date tests passed; the full 34-test suite passed.
- Phase 5 lint and production build passed; all 34 application page entries generated.
- All 38 tests passed after Phase 6, including deadline, one-attempt provider failure, fast response, and configured Sanity outage coverage.
- Phase 6 TypeScript and lint checks passed.
- The Phase 6 production build passed and generated all 34 application page entries.
- React best-practices review found no new component-structure, hook, accessibility, or state-management violations in the edited form components.
- All 41 tests passed after Phase 7a; TypeScript and lint checks passed.
- All 43 tests passed after field-error association; final TypeScript, lint, and production build passed with all 34 page entries generated.
- All 45 tests passed after contrast correction; lint passed; the targeted class search returned no remaining matches.
- Phase 7c lint passed; the header contains the canonical CTA in tablet, desktop, and smallest-screen menu presentations.
- Phase 7d lint and production build passed; all 34 page entries generated with the custom not-found boundary recognized.
- Node 24 clean install passed; all 45 tests, lint, and the production build passed under Node 24.14.0 with all 34 page entries generated.
- All 46 tests passed after Phase 9, including the 2,001-row fail-closed capacity case; TypeScript, lint, and production build passed with all 34 page entries.
- All 47 tests, TypeScript, lint, and production build passed after Phase 10a; all 34 page entries generated.
- Static review found provider messages only in bounded server diagnostic paths, not response serialization.
- Active documentation now identifies the completed redesign, current hardening milestone, accepted Studio policy, public/staff account distinction, local test coverage, and connected deployment limitations.
- Phase 10b lint passed after the staff-facing copy correction.
- Convex 1.42.1 resolves `ws` 8.21.0; the prior direct Convex production finding is absent.
- The production audit gate passed at its reviewed baseline: 23 total, 5 High, 16 Moderate, 2 Low, and 0 Critical; no direct High/Critical package and no direct Next.js advisory were present.
- All 47 tests, lint, and the production build passed after the Convex update and CI gate addition; all 34 application page entries generated.
- The clean Node 24.14.0 lockfile install passed with npm 11.12.1; TypeScript, lint, all 47 tests, and the 34-entry production build passed.
- The production audit gate passed at 23 inherited findings and zero Critical findings. The raw npm audit remains nonzero by design and is followed by the exact reviewed gate.
- `npm ls --depth=0` exited successfully. npm reports one optional `@emnapi/runtime` package as extraneous after both `npm ci` and `npm prune`; it did not affect install, build, tests, or dependency-tree exit status.
- The raw Node 24 production audit completed with its expected exit code 1 and enumerated only the 23 reviewed inherited findings; the exact follow-up gate passed.
- Static review reconfirmed admin API routes call the shared authorization guard and focused tests cover direct bypass, concurrency, waitlist, Sanity failure, Pacific dates, provider failures/timeouts, contrast, and bounded admin errors. Account/admin connected authorization remains a deployed smoke-test item.
- The full development-tree audit separately reports a Critical `shell-quote` 1.8.3 advisory through direct dev-only `concurrently` 9.2.1. It is absent from the production tree; the available `concurrently` 10.0.3 upgrade crosses a major version and is deferred for scoped compatibility review.

## Findings disposition

| Finding | Severity | Status | Key implementation and verification | Remaining risk |
| --- | --- | --- | --- | --- |
| `SEC-001` | High | Resolved locally | Authenticated Convex HTTP Actions and private mutations; direct-bypass tests pass | Matching deployed secrets and URLs require preview verification |
| `DEP-001` | High | Resolved | Next.js/ESLint 16.2.10; build and audit show no direct Next.js advisory | Inherited PostCSS Moderate remains baseline-controlled |
| `CMS-001` | High | Resolved locally | Studio/CLI require explicit target; five target tests and Studio build pass | Live Preview/Production values and ACLs not inspected |
| `PRIV-001` | Medium | Resolved locally | Secret salt policy and server-derived hashed metadata; direct forgery tests pass | Deployed salt remains an operator requirement |
| `API-001` | Medium | Resolved | Shared limits, bounded JSON, content-type/shape/protected-field checks; tests pass | Connected proxy/body behavior needs deployed smoke test |
| `REG-001` | Medium | Resolved | Atomic authority/capacity and idempotency-key policy; replay/concurrency tests pass | No production data was exercised |
| `INQ-001` | Medium | Resolved locally | Atomic validation, rate decision, insert, and protected metadata; tests pass | Inquiry retries remain intentionally non-idempotent |
| `SCALE-001` | Medium | Partially resolved | Transactional counters, pagination, partial totals; 2,001-row fail-closed test passes | Legacy over-ceiling or externally edited data needs reconciliation before high volume |
| `A11Y-001` | Medium | Resolved | Contrast calculations and targeted token search pass | Deployed browser/device visual QA remains |
| `A11Y-002` | Medium | Resolved | Field associations, focus, summaries, and required labels; form tests/lint pass | Browser/assistive-technology smoke remains |
| `REL-001` | Medium | Resolved | Explicit Pacific date keys; six timezone/DST tests pass | None identified locally |
| `REL-002` | Medium | Resolved locally | Fail-closed availability and bounded provider errors; outage tests pass | Live provider failure behavior not exercised |
| `DEPLOY-001` | Medium | Partially resolved | Node 24 metadata/docs; clean Node 24.14.0 verification passes | Vercel and remote CI runtime not verified |
| `DOC-001` | Medium | Resolved | Active roadmap/context synchronized | Documentation must continue to track deployed state |
| `TEST-001` | Medium | Partially resolved | 68 tests and CI install/typecheck/lint/test/build/audit gates added | Workflow is unpushed/unrun; no deployed E2E automation |
| `CMS-002` | Low | Resolved | ADR-027 documents nonempty-CMS replacement semantics | Editors must publish complete collections |
| `ERR-001` | Low | Resolved | Admin responses bounded; raw details remain server diagnostics; test passes | Connected logging access controls remain operational |
| `MAINT-001` | Low | Resolved | Secret-bearing helpers have `server-only` guards | None identified locally |
| `UX-001` | Low | Resolved | Canonical CTA restored on desktop/tablet/mobile; lint passes | Device smoke remains |
| `REL-003` | Low | Resolved | Explicit deadlines plus error/loading/not-found recovery; tests/build pass | Inquiry timeout can remain write-ambiguous by design |
| `DOC-002` | Low | Resolved | Studio policy and public-versus-staff account copy synchronized | Live access policy still requires operator acceptance |

## Known risks

- The npm advisory database still attributes a Moderate bundled PostCSS advisory to Next.js 16.2.10 and proposes an invalid breaking downgrade; this requires upstream resolution or a later documented gate policy.
- Five remaining High production-tree findings are transitive through Sanity/build tooling and are constrained by an exact reviewed advisory baseline; no blanket audit fix was run.
- The dev-only `concurrently`/`shell-quote` Critical audit path remains deferred because its available fix requires a major-version upgrade; it does not affect the production audit.
- Earlier checks used Node 25.9.0; Phase 8 repeated the clean install, lint, tests, and build successfully under bundled Node 24.14.0.
- Live deployment settings and production data are outside this local remediation scope.
- Live Sanity project membership, dataset ACLs, CORS, and environment separation were not inspected or changed.
- Deployed form writes will remain unavailable until matching `CONVEX_SUBMISSION_SECRET`, Convex HTTP URL, Convex Sanity target, and inquiry salt values are configured in the intended preview/production environments.
- No live Convex code or environment values were deployed or inspected; local tests use the mock Convex backend.
- Legacy counter initialization has an enforced 2,000-row-per-status ceiling and fails closed above it; manual external data edits require reconciliation.

## Exact next action

- Push the branch when authorized, open a pull request targeting `main` to start
  remote readiness CI, then validate the exact candidate against isolated
  Vercel, Convex, Sanity, and OAuth services before merge consideration.
