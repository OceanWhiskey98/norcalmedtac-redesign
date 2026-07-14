# NorCal MedTac Known Risks and Watchlist

Status: active risk register

Last reviewed: 2026-07-14

## Priority summary

| Risk | Priority | Status |
| --- | --- | --- |
| Public Convex submission trust boundary | High | Resolved locally; deployment configuration required |
| Sanity write-token exposure/availability | High | Operational control required |
| CI and deployed end-to-end coverage | Medium-high | Local tests exist; CI/deployed verification pending |
| No staff notification workflow | Medium | Accepted for current phase |
| Lightweight inquiry spam controls | Medium | Atomic and non-bypassable; CAPTCHA remains out of scope |
| Studio access relies on Sanity auth | Low-medium | Initial policy accepted |
| Documentation drift | Medium | Mitigated by active/archive structure |
| Sanity dependency/version sensitivity | Medium | Watch |
| Environment defaults mask configuration errors | Medium | Sanity Studio/CLI defaults resolved locally |
| Incomplete content, support links, and final assets | Medium | Open content dependency |
| Bounded capacity queries at high volume | Low now | Revisit before scale |

## 1. Public Convex submission trust boundary

Status:
Resolved in code by ADR-021. Public forms now enter Convex through authenticated
HTTP Actions and private internal mutations. Class policy is resolved inside
Convex; inquiry rate checking and insertion are atomic. Direct unauthenticated
HTTP attempts and protected-field attempts are covered by automated tests.

Remaining operational requirement:
`CONVEX_SUBMISSION_SECRET`, Convex Sanity targeting, the Convex HTTP Actions URL,
and the inquiry salt must be configured on the matching deployed environments.
No live deployment was changed or verified during local remediation.

## 2. Sanity write-token exposure and availability

Risk:
The guided class/page editors and asset upload routes require
`SANITY_API_WRITE_TOKEN` in the deployed Next.js runtime.

Impact:

- Missing token disables guided publishing.
- Excessive token permissions increase impact if exposed.
- Token rotation affects both guided editors and the seed workflow.

Controls:

- Keep the token server-only and out of screenshots, logs, and chat.
- Scope it to the required project, dataset, and permissions.
- Confirm previously exposed tokens are revoked or rotated.
- Verify guided class, page, and asset writes after rotation.

Status: operational control required.

## 3. CI and deployed end-to-end coverage

Risk:
Focused local tests now cover submission boundaries and key correctness rules,
but connected authentication/provider flows and deployed browser behavior are not
automated.

Impact:
OAuth configuration, live authorization, content publishing, and real provider
integration can still drift from locally verified behavior.

Controls:

- The repository test command covers capacity, waitlists, direct bypass,
  idempotency, validation, dates, provider failures, and contrast.
- Phase 11 adds CI gates for install, lint, build, tests, and dependency audit.
- The deployment checklist requires isolated manual write, OAuth, account, admin,
  and Studio checks before real operational use.

Status: local automated coverage implemented; CI and deployed E2E verification
remain open.

## 4. No staff notification workflow

Risk:
Registrations and inquiries are stored but do not notify staff by email or SMS.

Control:
Staff must check `/admin` on a documented cadence.

Status: accepted for current phase; automation is a separate milestone.

## 5. Lightweight inquiry spam controls

Risk:
Current controls are honeypot, elapsed time, authoritative input validation, and
atomic hashed-IP rate enforcement. They are not CAPTCHA-grade, but direct public
Convex calls can no longer bypass them.

Status: accepted. Add CAPTCHA/Turnstile only after explicit approval or
demonstrated need. IP-hash enforcement is disabled when the secret salt is absent.

## 6. Studio access policy

Risk:
`/studio` is publicly routable and relies on Sanity authentication.

Decision:
Accept this posture for initial production. Revisit platform or middleware
protection if the business/security posture changes.

Status: accepted watch item.

## 7. Documentation drift

Risk:
Feature work can leave roadmap, environment, architecture, and operations docs
behind runtime behavior.

Controls:

- `docs/README.md` separates active and archived material.
- Active operational docs carry last-reviewed metadata.
- Behavior changes require documentation review.
- Current code and branch state remain runtime authority.

Status: ongoing watch item.

## 8. Sanity dependency/version sensitivity

Risk:
Prior Sanity version and authentication behavior has been sensitive to package
changes.

Controls:

- Do not casually bump Sanity packages.
- Do not run `npm audit fix --force`.
- Validate `/studio`, public reads, webhook revalidation, and guided writes after
  dependency changes.

Status: watch.

## 9. Environment defaults can mask misconfiguration

Risk:
Incorrect manually supplied environment values can still target the wrong
Sanity project or dataset.

Controls:

- Use `docs/operations/ENVIRONMENT_MATRIX.md`.
- Studio and CLI now require explicit Preview and Production values and display
  the active target.
- Verify the target project, dataset, Convex deployment, and OAuth callback before
  writes or launch.

Status: unsafe defaults resolved locally; deployment value review remains required.

## 10. Incomplete content, support links, and final assets

Risk:
Some footer/support routes remain placeholders, and production vector logo
variants, photography, credentials, policies, and testimonials are not all
approved. The preferred draft badge retains an EMS-star motif whose final usage
must not imply an unsupported affiliation, certification, or authorization.

Controls:

- Follow `docs/ai/BRAND_GUIDE.md`.
- Prefer intentional placeholders over invented content.
- Use the approved text wordmark fallback until flat-color and true one-color
  production logo variants are available.
- Review EMS-star usage before publication.
- Do not publish unverified credentials, policies, affiliations, statistics, or
  testimonials.
- Include link-target review in deployment smoke testing.

Status: open content dependency for the brand-led redesign.

## 11. Capacity query bounds

Risk:
Legacy classes may not yet have a transactional `classSeatUsage` counter. If a
single class already exceeds 2,000 pending or 2,000 confirmed rows, automatic
counter initialization refuses to infer an incomplete total.

Controls:

- New and initialized classes use one transactional active-seat counter.
- Registration, confirmation, waitlist promotion, cancellation, and roster drop
  update the counter in the same transaction as the operational row.
- Over-ceiling legacy initialization fails registration closed.
- Dashboard totals show a `+` marker when bounded, while histories paginate.

Status: silent undercount resolved. An explicit migration/reconciliation is
required before high-volume use if deployed legacy data reaches the ceiling or
has been edited outside application mutations.

## 12. Public provider outages and ambiguous writes

Risk:
Sanity or Convex can be unavailable after a person has entered form data. A
network timeout can also be ambiguous: the backend may have accepted a write
even if the browser did not receive the response.

Controls:

- Browser, server-to-server submission, and class-authority requests have
  explicit deadlines.
- Forms retain entered values after provider failures.
- Registration retries reuse an idempotency key.
- Inquiry writes are not automatically retried because they do not yet have a
  durable idempotency contract.
- Registration fails closed when authoritative class availability is unknown.

Status: bounded outage behavior implemented; inquiry retry ambiguity remains an
accepted limitation until inquiry idempotency is explicitly scoped.

## Secret hygiene closeout

- [ ] Confirm previously exposed Sanity write tokens are revoked or rotated.
- [ ] Confirm `.env.local` remains ignored and untracked.
- [ ] Confirm no secrets exist in committed docs, screenshots, or logs.
- [ ] Confirm Vercel and Convex secrets are scoped to the intended environments.
- [ ] Confirm no secret has a `NEXT_PUBLIC_` prefix.
- [ ] Confirm seed-token and guided-editor token responsibilities are understood.
