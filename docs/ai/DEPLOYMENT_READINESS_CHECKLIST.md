# NorCal MedTac Deployment Readiness Checklist

Status: active reusable checklist

Last reviewed: 2026-07-14

The previous recorded production verification was 2026-05-03. Treat it as
historical evidence, not current proof. Rerun this checklist after material code,
environment, authentication, CMS, or deployment changes.

Related sources:

- `docs/operations/ENVIRONMENT_MATRIX.md`
- `docs/operations/CONVEX_WORKFLOW.md`
- `docs/operations/CLASS_ADMIN_GUIDE.md`
- `docs/operations/PAGE_ADMIN_GUIDE.md`
- `docs/ai/KNOWN_RISKS.md`

## 1. Repository and validation

- [ ] Intended branch and working tree confirmed.
- [ ] Local, CI, and Vercel runtime is Node.js 24 LTS as declared by the repository.
- [ ] `npm.cmd ci` succeeds from the committed lockfile.
- [ ] `npm.cmd run lint` passes.
- [ ] `npm.cmd run build` passes.
- [ ] `npm.cmd test` passes.
- [ ] `npm.cmd audit --omit=dev` is reviewed and `npm.cmd run audit:production` passes.
- [ ] Full development-tree audit findings are reviewed separately; the deferred
      dev-only `concurrently`/`shell-quote` advisory is accepted or remediated.
- [ ] CI passes on the exact candidate commit.
- [ ] Warnings are reviewed and newly introduced warnings are understood.
- [ ] No debug logs or temporary UI remain.
- [ ] No `.env.local`, token, secret, private export, or sensitive screenshot is tracked.
- [ ] Documentation reflects behavior changed by the release.
- [ ] Manual verification date and deployed commit are recorded in the release notes.

Focused automated tests cover submission boundaries, retries, Pacific dates,
request limits/timeouts, and contrast. Manual deployed checks remain required
for connected environment and browser behavior.

## 2. Environment

Verify against `docs/operations/ENVIRONMENT_MATRIX.md`.

- [ ] Vercel Production and Preview point to the intended Sanity project/dataset.
- [ ] Vercel Production and Preview point to the intended Convex deployment.
- [ ] `INQUIRY_IP_HASH_SALT` is set in every intended Convex deployment because
      the Convex HTTP Action performs hashing and atomic rate enforcement.
- [ ] `SANITY_REVALIDATE_SECRET` is set and matches the webhook.
- [ ] `SANITY_API_WRITE_TOKEN` is set where guided admin editing is enabled.
- [ ] Sanity write-token permissions are limited and current.
- [ ] `CONVEX_DEPLOY_KEY` is present only where the build deploys Convex.
- [ ] Convex `SITE_URL` and `CONVEX_SITE_URL` match the deployed site/deployment.
- [ ] Convex `JWT_PRIVATE_KEY` and `JWKS` are a generated matching pair.
- [ ] Convex Google OAuth values are current.
- [ ] `ADMIN_EMAIL_ALLOWLIST` contains only approved staff accounts.
- [ ] Google authorized origins and Convex callback URI match the environment.
- [ ] No secret has a `NEXT_PUBLIC_` prefix.
- [ ] Previously exposed tokens have been revoked or rotated.

## 3. Native Convex readiness

Application tables:

- [ ] `classSeatUsage`
- [ ] `registrations`
- [ ] `registrationAdminNotes`
- [ ] `contactInquiries`
- [ ] `groupTrainingInquiries`
- [ ] `userProfiles`

Function behavior:

- [ ] Open/limited submission creates `pending` with `paymentStatus = unpaid`.
- [ ] Waitlist submission creates `waitlist_requested`.
- [ ] Waitlist submission bypasses capacity checks.
- [ ] Full/closed classes reject normal registration.
- [ ] Capacity counts `pending` and `confirmed` seat totals.
- [ ] Canceled registrations do not consume active capacity.
- [ ] Concurrent registration behavior is exercised or covered by a current test.
- [ ] Contact and group inquiries create `new` records with `source = website`.
- [ ] Signed-in submissions link to the authenticated Convex identity.
- [ ] Admin queries and mutations reject non-allowlisted users.

Trust-boundary acceptance:

- [ ] Public submission writes are reachable only through authenticated Convex
      HTTP Actions and private internal mutations.
- [ ] Matching `CONVEX_SUBMISSION_SECRET` values are configured in Vercel and Convex.
- [ ] Legacy classes initialize `classSeatUsage` safely or have an explicit
      reconciliation plan if over the documented ceiling.
- [ ] Existing seat counters are reconciled before high-volume registration if
      data may have been edited outside application mutations.

## 4. Sanity readiness

- [ ] Public Sanity reads resolve current published content.
- [ ] Local fallback behavior is verified with Sanity unavailable or empty.
- [ ] `/studio` loads and remains isolated from public header/footer.
- [ ] Initial Studio access policy is still accepted.
- [ ] Signed webhook invalidates `/api/sanity/revalidate` successfully.
- [ ] Invalid or unsigned webhook calls fail safely.
- [ ] `/admin/pages` can read, edit, publish, and revalidate a low-risk field.
- [ ] `/admin/pages` can upload an approved test asset when asset workflow changed.
- [ ] `/admin/classes` can read and publish a low-risk class edit.
- [ ] Sanity Studio remains available for advanced recovery.
- [ ] Seed dry run works if the seed workflow changed.

## 5. Public route smoke test

- [ ] `/`
- [ ] `/about`
- [ ] `/classes`
- [ ] A current `/classes/[slug]`
- [ ] `/calendar`
- [ ] `/group-training`
- [ ] `/contact`
- [ ] `/merch`
- [ ] A current `/register/[slug]`
- [ ] `/studio`

Check desktop and mobile hierarchy for the main public flows.

## 6. Public form smoke test

- [ ] Open/limited registration success and stored record verified.
- [ ] Waitlist request success and stored record verified.
- [ ] Over-capacity request returns the expected bounded error.
- [ ] Contact inquiry success and stored record verified.
- [ ] Group training inquiry success and stored record verified.
- [ ] Honeypot/too-fast inquiry behavior returns a safe failure.
- [ ] No raw IP address is stored.
- [ ] Client errors do not expose provider or stack details.
- [ ] No confirmation copy promises payment or email behavior that does not exist.

## 7. Public account smoke test

- [ ] `/account/sign-in` starts Google sign-in.
- [ ] Callback returns to the correct site.
- [ ] Signed-in user can open `/account`.
- [ ] Registrations, waitlists, and inquiries display only authorized account data.
- [ ] Profile edits save and do not rewrite historical submissions.
- [ ] Sign-out succeeds.
- [ ] Public account does not grant staff access.

## 8. Staff admin smoke test

- [ ] Allowlisted account can sign in at `/admin/sign-in`.
- [ ] Non-allowlisted account cannot read or mutate staff data.
- [ ] Dashboard counts and recent activity load.
- [ ] Registration status update succeeds and capacity rules are preserved.
- [ ] Internal registration note can be added and reloaded.
- [ ] Contact and group inquiry statuses can be updated.
- [ ] Class roster loads confirmed students and waitlist in expected order.
- [ ] Normal waitlist promotion respects capacity.
- [ ] Explicit over-capacity promotion is clearly distinct.
- [ ] Dropping a confirmed attendee changes status without destructive deletion.
- [ ] Sanity `seatsAvailable` display sync is checked after roster actions.
- [ ] Print roster remains readable.
- [ ] Guided class create/edit/duplicate workflow succeeds.
- [ ] Guided page editor and image upload workflow succeeds.

## 9. Brand, language, and link QA

- [ ] No `Shop Classes`, class `Add to Cart`, cart, quantity, or checkout language.
- [ ] Merch remains separate from training registration.
- [ ] CTAs match `project-brief.md` and `BRAND_GUIDE.md`.
- [ ] No invented credentials, statistics, testimonials, affiliations, or policies.
- [ ] Logo and meaningful images have accurate alt text.
- [ ] Placeholder imagery is intentional and consistent.
- [ ] Header, footer, cards, forms, focus states, and statuses meet contrast needs.
- [ ] All visible navigation, footer, policy, support, and CTA links have intentional targets.
- [ ] No placeholder `#` link is presented as a completed resource.

## 10. Operational readiness

- [ ] Staff know the required `/admin` check cadence while notifications are absent.
- [ ] Operations guides match the deployed interface.
- [ ] Convex Dashboard access is restricted to privileged maintainers.
- [ ] Sanity Studio access is restricted to approved editors.
- [ ] Exported registration/inquiry data is stored only in approved business storage.
- [ ] Known risks are accepted, assigned, or blocked before launch.

## Release record

Record outside this reusable checklist or in the release/commit notes:

```text
Date:
Deployed commit:
Environment:
Lint result:
Build result:
Public smoke result:
Account/admin smoke result:
Known accepted risks:
Operator:
```
