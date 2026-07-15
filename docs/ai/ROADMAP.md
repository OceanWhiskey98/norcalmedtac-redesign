# NorCal MedTac Website Roadmap

Status: active planning document

Last reviewed: 2026-07-14

## Purpose

This roadmap records current milestone priority and intentional future work. It
does not duplicate detailed runtime behavior from `PROJECT_CONTEXT.md` or
durable decisions from `ARCHITECTURE_DECISIONS.md`.

## Product principle

NorCal MedTac is a professional training organization that accepts class
registrations. Classes are not ecommerce products. Merchandise remains separate.

## Current state

Implemented foundations:

- Public multi-page training website
- Sanity CMS with local fallback data
- Native Convex registration, waitlist, and inquiry storage
- Transactional capacity enforcement
- Google OAuth for optional public accounts and allowlisted staff
- Public account history and profile basics
- Staff registration and inquiry triage
- Registration internal notes
- Class roster, waitlist promotion, drops, and print workflow
- Guided scheduled-class editor
- Guided singleton-page and image editor
- Signed Sanity publish revalidation route
- Vercel production deployment
- Brand guide based primarily on the legacy NorCal MedTac identity

Current constraints:

- No payments or class checkout
- No automated email/SMS notifications
- No CAPTCHA/Turnstile
- No real merchandise checkout or inventory system
- No destructive admin deletes
- No deployed end-to-end write smoke or browser automation yet
- Local fallback content remains mandatory

## Milestone status

| Milestone | Status | Outcome |
| --- | --- | --- |
| Foundation and public prototype | Done | Core routes, navigation, and shared UI |
| Sanity and operational backend | Done | Editable content and stored submissions |
| Deployment stabilization | Done | Vercel, Sanity, and Convex production path |
| Account and staff operations | Done | Google auth, triage, notes, rosters, guided editors |
| Documentation stabilization | Done | Runtime, environment, risks, runbooks, and archives synchronized |
| Brand-led public-site redesign | Done | Legacy-grounded public experience and shared brand system |
| Runtime security and automated testing hardening | Done | Enforced submission boundaries, automated tests, CI, and bounded audit policy |
| Public-preview release validation | Current | Verify connected preview configuration and complete deployed smoke checks |
| Notifications and operational automation | Later | Staff alerts and workflow automation |
| Payments planning | Later | Plan payment without ecommerce class semantics |
| Content, SEO, and growth | Later | Final content, policies, trust assets, and discoverability |

## Completed milestone — Brand-led public-site redesign

### Objective

Deliver a cohesive, production-quality public website using
`docs/ai/BRAND_GUIDE.md` and the legacy site as the primary brand reference,
while preserving all current Sanity, Convex, account, admin, and fallback
behavior.

### Scope

- Make the established medical/firearms identity prominent and legible.
- Apply the approved charcoal, off-white, medical-red, optional field-olive, and
  optional muted-gold system consistently.
- Establish approved typography intentionally.
- Replace generic white/template presentation with deliberate brand composition.
- Improve homepage hierarchy, proof, and training-path discovery.
- Improve class listing, calendar, detail, and registration hierarchy.
- Improve instructor, credential, safety, and group-training presentation.
- Reduce public-header competition from account and staff utilities.
- Use authentic approved imagery when available and intentional placeholders otherwise.
- Keep mobile discovery and registration clear.
- Preserve accessibility and shared-component reuse.

### Guardrails

- Use the approved text fallback until production-ready vector logo artwork exists.
- Treat the refined badge direction as secondary/patch artwork, not as a
  production-ready website header logo.
- Do not invent credentials, testimonials, statistics, affiliations, or policies.
- Do not add payments, notifications, CAPTCHA, analytics, or expanded account/admin scope.
- Do not remodel classes as products.
- Do not mix merchandise checkout with training registration.
- Do not remove Sanity, Convex, authentication, or fallback behavior.
- Prefer shared design-token and component updates over page-specific duplication.

### Exit criteria

- Public pages consistently express the approved brand.
- The logo or approved fallback is legible across desktop and mobile.
- Class discovery and registration remain status-aware and ecommerce-free.
- Trust and safety information appears before key conversion points.
- Public account/staff utilities do not dominate training navigation.
- Placeholder and empty-image states look intentional.
- Mobile and desktop smoke tests pass.
- `npm.cmd run lint` and `npm.cmd run build` pass.
- Brand-facing docs and screenshots are updated if implementation decisions change.

## Completed milestone — Runtime security and test hardening

### Objective

Keep the public-form boundary enforceable, add production CI gates, and record
the remaining connected-environment verification required for release.

### Implemented locally

- Server-authenticated Convex HTTP Actions and private write mutations.
- Authoritative class policy, atomic capacity, idempotency, and inquiry controls.
- Focused tests for submission contracts, concurrency, limits, dates, outages,
  and accessibility-critical contrast.
- Node 24 LTS repository pinning and fail-closed Sanity targeting.

### Completed locally

- Added repository CI gates for locked install, typecheck, lint, the full test
  suite, build, and an exact reviewed production dependency advisory baseline.
- Verified the locked dependency tree, TypeScript, lint, 68 tests, production
  build, and production audit gate under Node 24.14.0.

## Current milestone — Public-preview release validation

### Objective

Validate the hardened candidate against intentionally isolated connected
services without writing to production or weakening the local safeguards.

### Remaining release work

- Open a pull request targeting `main` to run the readiness workflow remotely on
  the exact candidate commit; branch pushes alone do not trigger it.
- Verify auth, Studio, Vercel, Convex, Sanity, and real write flows in an isolated
  deployed environment.
- Decide whether browser smoke automation is justified after the manual deployed
  checklist is executed.


## Later — Notifications and operational automation

Potential scope:

- Staff notifications for registrations and inquiries
- Daily summary workflow
- Delivery provider and retry policy
- Auditability and opt-out behavior

Do not implement notification delivery without an approved operational policy.

## Later — Payments planning

Payment planning must answer:

- When payment is requested relative to registration approval
- Whether waitlists ever collect payment
- Refund, transfer, cancellation, and waiver policy
- Stripe product choice and webhook ownership
- Convex payment-state synchronization

Classes must remain registrations, not cart products.

## Later — Content, trust, SEO, and growth

- Original logo source and approved variants
- Authentic training photography
- Verified instructor credentials
- Approved testimonials
- Final policies, waivers, FAQs, and support routes
- Metadata, sitemap, robots, structured data, and local-business review
- Analytics and Search Console only after an explicit decision
- Resource/blog strategy after core content is complete

## Deferred unless explicitly requested

- Real class checkout
- Expanded public self-service cancellation/editing
- Destructive admin operations
- Full merchandise checkout and inventory management
- CAPTCHA/Turnstile without demonstrated need
- Blog migration
- Deep analytics implementation
- WordPress/WooCommerce integration

## Maintenance rules

Update this file when a milestone starts, completes, changes scope, or is
superseded. Do not add temporary branch state, logs, or one-off debugging notes.

Related sources:

- `project-brief.md`
- `docs/ai/BRAND_GUIDE.md`
- `docs/ai/PROJECT_CONTEXT.md`
- `docs/ai/ARCHITECTURE_DECISIONS.md`
- `docs/ai/KNOWN_RISKS.md`
- `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`
