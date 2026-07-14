# NorCal MedTac Operator Checklists

Status: active technical operations reference

Last reviewed: 2026-07-12

## 1. Start of session

```powershell
cd C:\Projects\norcalmedtac-redesign
git status
git branch --show-current
git log --oneline -5
```

- [ ] Correct branch and working tree understood.
- [ ] Current task is one clear scope.
- [ ] `project-brief.md`, `AGENTS.md`, and task-relevant docs read.
- [ ] `BRAND_GUIDE.md` read for any public visual/copy change.
- [ ] Convex generated guidelines read before Convex code work.
- [ ] Validation commands identified.

## 2. Pre-implementation

- [ ] Product intent and runtime architecture are distinguished.
- [ ] Existing Sanity, Convex, auth, admin, and fallback behavior will be preserved.
- [ ] Architecture and risks reviewed for risky work.
- [ ] No secret values are present in the prompt or logs.
- [ ] A plan is accepted before architectural changes.
- [ ] Unrelated refactors are excluded.

## 3. Code/config validation

```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run audit:production
```

- [ ] TypeScript passes or failures are fully reported.
- [ ] Lint passes or failures are fully reported.
- [ ] The standard 68-test gate passes: 63 Vitest tests and 5 Sanity environment tests.
- [ ] Build passes or failures are fully reported.
- [ ] The reviewed production advisory gate passes.
- [ ] New warnings are understood.
- [ ] Relevant routes and workflows receive manual smoke testing.

## 4. Documentation-only validation

```powershell
git diff --check
git diff --stat
git diff
```

- [ ] Changed files are limited to the documentation task.
- [ ] Active docs agree on current feature and environment state.
- [ ] Superseded plans are archived rather than presented as active.
- [ ] Internal links point to existing files.
- [ ] No SQL/RLS/service-role terminology describes native Convex runtime.
- [ ] No stale “no auth/admin” guardrail contradicts implemented features.
- [ ] No secrets or environment values are exposed.

## 5. Commit readiness

- [ ] Only intended files changed.
- [ ] `.env.local` is not tracked.
- [ ] No credentials, private exports, or screenshots were added.
- [ ] Class/merch language remains correct.
- [ ] Fallback behavior remains intact.
- [ ] Behavior changes include doc updates.
- [ ] Commands and results are summarized.
- [ ] Remaining risks are documented.

## 6. Sanity seeding

Use `SANITY_SEEDING.md` and verify the target project/dataset first.

```powershell
npm.cmd run sanity:seed:fallback:dry
npm.cmd run sanity:seed:fallback -- --yes
```

- [ ] Dry run reviewed before writes.
- [ ] `--replace` used only with explicit overwrite intent.
- [ ] Seeded slugs and references verified in Studio.
- [ ] Public fallback and Sanity-backed states verified.
- [ ] Token handling matches `docs/operations/ENVIRONMENT_MATRIX.md`.

## 7. Public forms

- [ ] Open/limited registration stores `pending`.
- [ ] Waitlist request stores `waitlist_requested`.
- [ ] Full/closed class blocks normal submission.
- [ ] Capacity failure returns the expected safe error.
- [ ] Contact inquiry stores `new` in `contactInquiries`.
- [ ] Group inquiry stores `new` in `groupTrainingInquiries`.
- [ ] Hashed IP is stored when available; raw IP is not stored.
- [ ] Public copy does not promise payment or notification behavior.
- [ ] Direct-public-Convex-function risk is considered for the release.

## 8. Public accounts

- [ ] Google sign-in returns to the correct environment.
- [ ] Account pages expose only authorized user data.
- [ ] Older matching-email records appear only through verified normalized email.
- [ ] Profile edits do not rewrite history.
- [ ] Public users do not gain staff access.

## 9. Staff admin

- [ ] Allowlisted staff can access `/admin`.
- [ ] Non-allowlisted users are rejected.
- [ ] Registration/inquiry status updates work.
- [ ] Internal registration notes save and reload.
- [ ] Roster promotion and drop behavior remains correct.
- [ ] Over-capacity promotion is explicit.
- [ ] Sanity seat display syncs after roster actions.
- [ ] Guided class saves publish.
- [ ] Guided page and asset saves publish and revalidate.
- [ ] Studio remains available as advanced fallback.

## 10. Brand and product alignment

- [ ] Legacy identity remains the primary brand reference.
- [ ] Result follows `docs/ai/BRAND_GUIDE.md`.
- [ ] No class ecommerce language appears.
- [ ] Merch remains visually and operationally separate.
- [ ] Credentials and claims are verified.
- [ ] Imagery is approved, safe, and intentional.
- [ ] Mobile hierarchy, focus states, and contrast are checked.
- [ ] Visible links have intentional destinations.

## 11. Deployment

Use `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md` and
`docs/operations/ENVIRONMENT_MATRIX.md`.

- [ ] Deployed commit recorded.
- [ ] Environment ownership verified in Vercel and Convex.
- [ ] Sanity webhook and guided writes verified.
- [ ] Public, account, and admin smoke tests completed.
- [ ] Known risks accepted or blocked explicitly.
- [ ] Staff operations cadence confirmed while notifications are absent.

## 12. Handoff

- [ ] Date, branch, status, and objective recorded.
- [ ] Files changed and commands run listed.
- [ ] Validation results stated accurately.
- [ ] Runtime behavior summarized with native Convex names.
- [ ] Blockers and risks stated.
- [ ] Next exact steps provided.
- [ ] No stale guardrails copied from archived plans.
