# NorCal MedTac Known Risks and Watchlist

Status: active risk register

Last reviewed: 2026-07-12

## Priority summary

| Risk | Priority | Status |
| --- | --- | --- |
| Public Convex submission trust boundary | High | Open; plan before security hardening |
| Sanity write-token exposure/availability | High | Operational control required |
| No automated test suite | Medium-high | Open |
| No staff notification workflow | Medium | Accepted for current phase |
| Lightweight inquiry spam controls | Medium | Accepted initially |
| Studio access relies on Sanity auth | Low-medium | Initial policy accepted |
| Documentation drift | Medium | Mitigated by active/archive structure |
| Sanity dependency/version sensitivity | Medium | Watch |
| Environment defaults mask configuration errors | Medium | Watch |
| Incomplete content, support links, and final assets | Medium | Open content dependency |
| Bounded capacity queries at high volume | Low now | Revisit before scale |

## 1. Public Convex submission trust boundary

Risk:
Public forms are designed to pass through Next.js API routes, but the underlying
submission functions are exported as public Convex functions.

Current consequences:

- Direct inquiry mutation callers can bypass Next.js honeypot, elapsed-time, and
  rate-limit checks.
- Direct registration mutation callers can supply `classCapacity` and
  `amountDue`, which should be authoritative server-derived values.
- Documentation cannot accurately call this a secret-backed service-role boundary.

Mitigation direction:

- Plan an enforceable server-controlled boundary, or move equivalent validation
  and authoritative data resolution into a function contract that direct callers
  cannot weaken.
- Add automated tests for direct-call behavior.
- Do not make an ad hoc security rewrite during unrelated redesign work.

Status: open; next architecture-hardening milestone.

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

## 3. No automated test suite

Risk:
The project has build and lint checks but no configured unit, Convex, integration,
or browser test suite.

Impact:
High-value flows such as capacity enforcement, waitlist promotion, admin
authorization, content publishing, and account linking rely on manual testing.

Mitigation direction:

- Add focused Convex tests for capacity, waitlists, admin authorization, notes,
  promotions, drops, and inquiry behavior.
- Add route or component tests where they materially reduce regression risk.
- Consider automated browser smoke coverage for public registration and protected
  admin routing.

Status: open; planned after the brand-led redesign unless security work requires
tests sooner.

## 4. No staff notification workflow

Risk:
Registrations and inquiries are stored but do not notify staff by email or SMS.

Control:
Staff must check `/admin` on a documented cadence.

Status: accepted for current phase; automation is a separate milestone.

## 5. Lightweight inquiry spam controls

Risk:
Current controls are honeypot, elapsed time, hashed-IP rate checks, and input
validation. They are not CAPTCHA-grade and can be bypassed through direct public
Convex calls while Risk 1 remains open.

Status: accepted initially. Add CAPTCHA/Turnstile only after explicit approval or
demonstrated need.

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
Sanity CLI/config defaults can make missing production values less obvious.

Controls:

- Use `docs/operations/ENVIRONMENT_MATRIX.md`.
- Explicitly set Preview and Production values.
- Verify the target project, dataset, Convex deployment, and OAuth callback before
  writes or launch.

Status: watch.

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
Capacity calculations currently read bounded sets of pending and confirmed
registrations. This is sufficient for expected near-term volume but should not be
assumed to scale indefinitely.

Status: low now; revisit before high-volume use or payments.

## Secret hygiene closeout

- [ ] Confirm previously exposed Sanity write tokens are revoked or rotated.
- [ ] Confirm `.env.local` remains ignored and untracked.
- [ ] Confirm no secrets exist in committed docs, screenshots, or logs.
- [ ] Confirm Vercel and Convex secrets are scoped to the intended environments.
- [ ] Confirm no secret has a `NEXT_PUBLIC_` prefix.
- [ ] Confirm seed-token and guided-editor token responsibilities are understood.
