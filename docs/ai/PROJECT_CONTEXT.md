# NorCal MedTac Website — Project Context

Status: active runtime source of truth

Last reviewed: 2026-07-14

## Purpose

NorCal MedTac is a Northern California provider of practical firearms,
medical, defensive, workplace, and group training.

The site replaces an outdated WordPress/WooCommerce experience with a
professional training platform centered on class discovery and registration.
Classes are registrations, not ecommerce products. Merchandise remains a
separate and secondary flow.

## Source-of-truth priority

1. `project-brief.md` — product intent, audiences, UX, navigation, and class language.
2. `docs/ai/BRAND_GUIDE.md` — brand identity and visual execution.
3. `AGENTS.md` — repository working rules.
4. This file — current implementation context.
5. `docs/ai/ROADMAP.md` — milestone priority.
6. `docs/ai/ARCHITECTURE_DECISIONS.md` — durable decisions.
7. `docs/ai/KNOWN_RISKS.md` — current risks and accepted limitations.
8. Current code and branch state — final authority for runtime details.

Completed plans and older handoffs are historical reference only.

## Current stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Sanity CMS 5 with embedded Studio at `/studio`
- Local fallback content in `lib/data.ts`
- Native Convex schema, indexes, queries, and mutations
- Convex Auth with Google OAuth
- Next.js route handlers for public forms and protected Sanity admin writes
- Vercel deployment

No Stripe, class payment collection, email/SMS notifications,
CAPTCHA/Turnstile, or real merchandise checkout is implemented.

## Public experience

Primary routes:

```text
/
/about
/classes
/classes/[slug]
/calendar
/group-training
/contact
/merch
/register/[slug]
```

Approved primary navigation:

- Home
- Classes
- Calendar
- Group Training
- About
- Merch
- Contact

Global header CTA: `View Upcoming Classes`.

## Public accounts

Routes:

```text
/account
/account/sign-in
/account/profile
/account/registrations
/account/registrations/[id]
/account/waitlist
/account/waitlist/[id]
/account/inquiries
```

Behavior:

- Google sign-in is optional for public forms.
- Public users are not admin-allowlist gated.
- Authenticated submissions link to the Convex identity server-side.
- Verified normalized email can associate older anonymous submissions.
- Registrations, waitlists, and inquiries are view-only in account v1.
- Profile basics can be edited for future form prefill.
- Profile edits do not rewrite historical submissions.

## Staff admin

Routes:

```text
/admin
/admin/sign-in
/admin/classes
/admin/classes/new
/admin/classes/[id]
/admin/classes/[id]/roster
/admin/pages
/admin/pages/[pageId]
/admin/registrations
/admin/inquiries/contact
/admin/inquiries/group-training
```

Staff access uses Google OAuth plus `ADMIN_EMAIL_ALLOWLIST` on the Convex
deployment.

Implemented capabilities:

- Dashboard counts and recent activity
- Registration and waitlist triage
- Contact and group training inquiry triage
- Registration detail review and internal notes
- Class-specific confirmed rosters and waitlists
- Normal and explicit over-capacity waitlist promotion
- Confirmed-attendee drop/cancel actions
- Print-friendly roster output
- Guided scheduled-class creation, editing, duplication, status, and publishing
- Guided singleton page copy, CTA, logo, and image editing
- Sanity asset uploads through protected Next.js routes

Not implemented:

- Destructive registration/inquiry deletes
- General-purpose record editing
- Automated notification delivery
- Payment handling
- General-purpose drag-and-drop page building

## Sanity CMS

Sanity remains the editable content system. Local fallback data remains
mandatory for public resilience.

Collection semantics are replacement-based: a nonempty published Sanity
collection is authoritative and replaces the matching local collection. Local
rows are used only when that CMS collection is empty or unavailable. The two
sources are intentionally not merged, avoiding duplicate or stale entries.

Document types:

```text
siteSettings
homepageContent
aboutPage
classesPage
calendarPage
registrationPage
groupTrainingPage
contactPage
scheduledClass
instructor
merchProduct
```

Routine workflows:

- `/admin/pages` for approved singleton page fields, image slots, and header logo.
- `/admin/classes` for routine scheduled-class editing.
- `/studio` for history, recovery, instructor profiles, related classes, class
  images, and unusual content operations.

The guided admin editors write through protected Next.js routes using
`SANITY_API_WRITE_TOKEN`. Public reads do not require that token.

Published reads use `useCdn: false`, a shared cache tag, and 60-second fallback
revalidation. A signed Sanity webhook can invalidate the tag immediately through
`POST /api/sanity/revalidate`.

Upcoming-class filtering uses the `America/Los_Angeles` business date and
normalized date-only keys, independent of the server process timezone.

Initial Studio production policy: `/studio` remains publicly routable and relies
on Sanity authentication. Revisit if the business or security posture changes.

## Convex operational model

Tables owned by the application:

```text
classSeatUsage
registrations
registrationAdminNotes
contactInquiries
groupTrainingInquiries
userProfiles
```

Convex Auth also adds its framework-owned auth tables.

Public form routes:

```text
POST /api/registrations
POST /api/contact-inquiries
POST /api/group-training-inquiries
```

The Next.js routes validate browser payloads and forward accepted submissions to
server-authenticated Convex HTTP Actions. Convex independently validates the
write contract, resolves authoritative class policy, and calls private internal
mutations. Registration and inquiry mutations are not public Convex functions.

Authenticated admin and account screens may use protected Convex client queries
and mutations directly.

## Registration status contract

Class display statuses:

```text
open
limited
waitlist
full
closed
```

Operational registration statuses:

```text
pending
confirmed
waitlist_requested
canceled
```

Behavior:

- Open and limited classes create `pending` registrations.
- Waitlist classes create `waitlist_requested` registrations.
- Full and closed classes block normal form submission.
- Active capacity counts seat totals from `pending` and `confirmed` rows.
- Canceled registrations do not consume active capacity.
- Waitlist requests bypass normal capacity checks.
- Capacity enforcement and insert happen in one native Convex mutation transaction.
- Public registration retries carry an opaque idempotency key. Replaying the
  same key and normalized request returns the original result; a new key permits
  a legitimate later registration.
- `paymentStatus` remains `unpaid`; no payment is collected.

## Inquiry behavior

Contact and group training inquiries are stored separately from registrations.

Next.js routes currently provide:

- Payload validation
- Honeypot and minimum-elapsed-time signals
- Atomic hashed-IP rate enforcement inside the Convex insert mutation
- Truncated user-agent storage
- Generic client errors and server-side failure logging

New inquiries store `status = new` and `source = website`. Inquiry statuses are:

```text
new
in_review
responded
closed
```

No email or CRM notification is sent.

## Environment ownership

Use `docs/operations/ENVIRONMENT_MATRIX.md`.

Key distinctions:

- Vercel/Next owns public Sanity values, `NEXT_PUBLIC_CONVEX_URL`, inquiry salt,
  Sanity webhook secret, and the Sanity write token for guided admin editing.
- Convex deployment owns OAuth, JWT, site URL, and admin allowlist values.
- `CONVEX_DEPLOY_KEY` is build/deployment-only when Vercel deploys Convex.
- `.env.local` remains ignored and must never be committed.

## Validation posture

Available automated commands:

```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run audit:production
```

The standard local gate contains 63 Vitest tests plus 5 Sanity environment
tests. It covers submission security contracts, admin capacity transitions,
account isolation, retries, validation, dates, request limits/timeouts, provider
failures, and contrast. No connected-service or deployed-browser end-to-end
suite is configured, so the manual checks in
`docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md` remain required.

## Current known limitations

- Deployed public form writes require matching Vercel/Convex submission secrets,
  the Convex HTTP Actions URL, and aligned Sanity class-authority configuration.
- Inquiry spam controls are intentionally lightweight.
- There is no staff notification workflow.
- Sanity guided editing requires a server-side write token in the deployed app.
- `/studio` relies only on Sanity authentication.
- Footer/support policy links remain incomplete.
- Production vector masters and variants for the preferred identity direction,
  EMS-star usage review, approved photography, verified trust content, and final
  policies remain content dependencies.
- Capacity uses transactional per-class counters after safe legacy initialization;
  over-ceiling legacy initialization fails closed for explicit migration.
- Focused automated tests cover public submission boundaries, capacity,
  idempotency, dates, request limits/timeouts, and contrast. Connected auth,
  deployed browser, and real provider flows still require manual verification.

## Current milestone

The brand-led redesign and local security/test hardening are complete. The
active milestone is remote CI and isolated-preview validation without expanding
payments, notifications, CAPTCHA, or account/admin product scope. Connected
Vercel, Convex, Sanity, OAuth, and browser behavior remains unverified.
