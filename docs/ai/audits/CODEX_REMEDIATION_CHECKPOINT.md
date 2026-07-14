# Codex Audit Remediation Checkpoint

## Baseline

- Starting branch: `main`
- Starting commit: `ef482e15380333cf62b945b8758d6a35b7020936`
- Working branch: `hardening/audit-remediation`
- Pre-existing untracked work: `docs/ai/audits/` (audit inputs) and `docs/reviews/` (user-owned; out of scope)

## Current phase

- Phase 8 — Pin and document the deployment runtime (`DEPLOY-001`)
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

## Unresolved findings

- `DEP-001` direct Next.js High advisory: resolved.
- `CMS-001` unsafe Studio/CLI defaults: resolved locally; live Preview/Production values remain an operator verification item.
- `SEC-001` direct public Convex write bypass: resolved locally.
- `INQ-001`, `PRIV-001`, and `MAINT-001`: resolved for the submission boundary.
- `API-001`: resolved locally across browser hints, Next.js routes, and the authoritative Convex boundary.
- `A11Y-001`: resolved for the confirmed failing small-text color combinations.
- `A11Y-002`: resolved for public registration, contact, and group-training forms.
- `UX-001`: resolved with canonical global CTA wording and a distinct smallest-screen equivalent.
- `REG-001` idempotency/duplicate-policy portion: resolved.
- `REL-001` Pacific business-date filtering: resolved.
- `REL-002`: provider-outage handling resolved for public submission and registration-availability paths.
- `REL-003`: resolved with explicit request deadlines and compact App Router recovery states.
- `DEPLOY-001`: resolved locally with Node 24 LTS metadata and aligned deployment documentation; live Vercel runtime remains an operator verification item.
- All other audit findings remain unresolved and are assigned to later phases.

## Known risks

- The npm advisory database still attributes a Moderate bundled PostCSS advisory to Next.js 16.2.10 and proposes an invalid breaking downgrade; this requires upstream resolution or a later documented gate policy.
- Six remaining High production-tree findings are transitive through other direct dependencies and remain for scoped review; no blanket audit fix was run.
- Earlier checks used Node 25.9.0; Phase 8 repeated the clean install, lint, tests, and build successfully under bundled Node 24.14.0.
- Live deployment settings and production data are outside this local remediation scope.
- Live Sanity project membership, dataset ACLs, CORS, and environment separation were not inspected or changed.
- Deployed form writes will remain unavailable until matching `CONVEX_SUBMISSION_SECRET`, Convex HTTP URL, Convex Sanity target, and inquiry salt values are configured in the intended preview/production environments.
- No live Convex code or environment values were deployed or inspected; local tests use the mock Convex backend.
- The existing 2,000-row capacity read bound remains and is assigned to Phase 9.

## Exact next action

- Commit Phase 8 as `chore(runtime): pin supported Node LTS`, then begin Phase 9 operational read-cap remediation.
