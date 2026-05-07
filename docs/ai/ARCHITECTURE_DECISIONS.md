# NorCalMedTac Architecture Decisions

This file records durable technical/product decisions. It should be updated when the project intentionally changes direction.

---

## ADR-001: Classes Are Registrations, Not Products

Decision:
Classes are modeled as registration/waitlist flows, not ecommerce products.

Reason:
- Current site does not collect payment.
- Class enrollment is operational, not checkout-driven.
- Avoids cart/checkout complexity.
- Matches project brief language rules.

Consequences:
- Do not use class “Add to Cart” language.
- Do not merge class registration with merch.
- Payment planning, if added later, must preserve registration semantics.

---

## ADR-002: Sanity CMS With Local Fallback Data

Decision:
Use Sanity as the editing layer while preserving local fallback data.

Reason:
- Non-technical editing is a primary project goal.
- Fallback data keeps the site usable if Sanity is empty or unavailable.
- CMS migration can happen incrementally.

Context:
The original project brief described static/mock data only, but the repo has evolved into a CMS-backed implementation. Do not remove Sanity just to match the old prototype constraint.

Consequences:
- Do not remove `lib/data.ts` fallback behavior yet.
- CMS helpers should degrade gracefully.
- New CMS-driven pages should preserve fallback copy/data.

---

## ADR-003: Convex Server-Side Writes Only

Decision:
Use Convex for operational submissions through server-side API routes.

Reason:
- Protects service role key.
- Prevents client-side tampering.
- Keeps validation centralized.

Context:
The original project brief described front-end placeholder interactions only. The repo has evolved to include Convex-backed operational submissions.

Consequences:
- Public operational form writes go through server-side API routes; authenticated
  admin/account screens may use protected Convex client mutations for workflow
  and profile updates.
- `CONVEX_DEPLOY_KEY` must stay server-only.
- Form components submit to API routes, not Convex directly.

---

## ADR-004: Waitlists Use the Registrations Table

Decision:
Waitlist requests are stored in `public.registrations` using `registrationStatus = waitlist_requested`.

Reason:
- Keeps class interest and registration requests unified.
- Avoids premature schema complexity.
- Allows simple filtering in Convex.

Consequences:
- Convex status constraint must include `waitlist_requested`.
- Waitlist requests should bypass remaining-seat checks.
- README/docs must explain pending vs waitlist_requested behavior.

---

## ADR-005: Convex Auth for Staff Admin Access

Decision:
Use Convex Auth with Google OAuth for the staff-only admin panel at `/admin`.
Access is restricted by `ADMIN_EMAIL_ALLOWLIST`.

Reason:
- Staff need a website-native way to view and triage registrations, waitlists,
  contact inquiries, and group training inquiries.
- Convex Auth keeps admin identity close to the operational Convex data.
- Google handles password recovery and account security for staff users.
- Email allowlisting is sufficient for the current small privileged-user group.

Consequences:
- App auth exists only for privileged staff admin access.
- Public account access is handled separately and does not grant admin access.
- Google OAuth credentials must be configured separately for development and
  production Convex deployments.
- Sanity Studio relies on Sanity auth.

---

## ADR-006: No Payments Yet

Decision:
Do not implement Stripe or payment collection in the current phase.

Reason:
- Current goal is request/intake workflow.
- Payment architecture should be planned after content, registration, inquiry, and deployment foundations are stable.
- Avoids legal/UX confusion around unpaid registration requests.

Consequences:
- Registration success should not imply payment completion.
- Copy should clearly distinguish request submission from paid enrollment if needed.
- Payment roadmap should be handled as a separate milestone.

---

## ADR-007: Inquiry Forms Use Server Routes and Convex Tables

Decision:
Contact and group training forms submit to dedicated API routes and tables.

Routes:

```text
/api/contact-inquiries
/api/group-training-inquiries
```

Tables:

```text
public.contact_inquiries
public.group_training_inquiries
```

Reason:
- Keeps inquiries separate from class registration.
- Supports future workflow/status tracking.
- Enables basic spam/rate-limit controls.

Consequences:
- Copy should no longer claim forms are front-end-only or not stored.
- `INQUIRY_IP_HASH_SALT` should be set in production.
- No email notification is currently assumed.

---

## ADR-008: Studio Is Embedded at `/studio`

Decision:
Embed Sanity Studio inside the Next.js app at `/studio`.

Reason:
- Simple non-technical editing access.
- Keeps content workflow close to app.

Consequences:
- `/studio` must be isolated from public site chrome.
- Production access policy must be decided.
- Do not casually bump Sanity package versions due to prior version-sensitive behavior.

---

## ADR-009: Small Scoped Changes Over Broad Refactors

Decision:
Use small, milestone-based commits and avoid unrelated refactors.

Reason:
- Project is being developed through AI-assisted sessions.
- Small diffs are easier to validate, merge, and hand off.
- Reduces regression risk.

Consequences:
- Prompts should specify scope and guardrails.
- Large features should start with a plan-only step.
- Handoffs should include exact branch state and next commands.

---

## ADR-010: Project Brief Remains Product Truth, Not Runtime Freeze

Decision:
Continue using `project-brief.md` as the product and UX source of truth, but do not treat its original front-end-only/non-goal section as a command to remove implemented backend/CMS features.

Reason:
- The brief captured the initial redesign target.
- The implementation has progressed to a pre-deployment beta with Sanity and Convex.
- Product language and IA remain valid; prototype-only constraints have been superseded by current project state.

Consequences:
- Check copy, navigation, CTA labels, visual design, and content hierarchy against the brief.
- Check runtime/backend behavior against current code and `/docs/ai`.
- When there is conflict, preserve implemented architecture unless explicitly asked to roll it back.

---

## ADR-011: Initial Production `/studio` Access Policy

Decision:
For initial production launch, accept Sanity authentication as the access control for `/studio` with no additional Vercel or middleware gate.

Reason:
- Current launch scope prioritizes deployment stabilization and documentation sync.
- `/studio` is already isolated from public marketing chrome.
- Sanity auth provides baseline editor access control for the initial launch posture.

Consequences:
- Revisit platform-level or middleware protection later if business/security needs change.
- Keep this decision documented in README, roadmap/risk docs, and future hardening milestones.

---

## ADR-012: Atomic Registration Capacity via Convex RPC

Decision:
Use `public.create_registration_request_atomic` in Convex/Postgres for open/limited registration inserts, with `pg_advisory_xact_lock` keyed by `classSlug`.

Reason:
- Eliminates oversubscription risk from app-side check-then-insert race conditions.
- Fits current server-side Convex architecture with minimal public UX change.
- Preserves waitlist behavior in the existing registrations table contract.

Consequences:
- Capacity is counted from active rows only: `registrationStatus in ('pending','confirmed')` and `canceledAt is null`.
- Waitlist requests bypass capacity checks and continue to store `registrationStatus = waitlist_requested`.
- Full/closed class blocking remains in API route behavior before insert attempts.
- No payments/auth/email/CAPTCHA/admin features are introduced by this change.

---

## ADR-013: API Error Response and Logging Posture

Decision:
Keep public API responses user-safe and generic while logging backend failures server-side for diagnostics.

Reason:
- Prevent sensitive backend details from leaking in client-visible responses.
- Maintain actionable operator visibility for failures.
- Preserve current lightweight ops posture without adding new infrastructure.

Consequences:
- Validation and state errors return bounded client messages with appropriate HTTP status codes.
- Server-side failures return generic failure messages (no raw DB/provider payloads in response bodies).
- Backend insert/RPC failures are logged server-side for operator debugging.
- If/when logging volume or observability needs grow, structured logging can be added as a separate scoped milestone.

---

## ADR-014: Convex Table Editor as Interim Staff Operations Surface

Decision:
Use `/admin` as the primary staff operations workflow for registrations,
waitlists, and inquiries. Convex Table Editor remains a fallback/debugging
surface for privileged maintainers.

Reason:
- Staff need a focused operational UI without requiring direct database table
  editing.
- The admin panel can enforce authorization, bounded views, and workflow-only
  updates.
- Convex Table Editor remains useful for debugging but is not the intended
  daily workflow.

Consequences:
- Operations remain manual, but status triage happens on the website.
- Notification automation and dashboard work remain separate future milestones.

---

## ADR-015: Admin Panel V1 Scope

Decision:
Admin Panel v1 supports read access and workflow status updates only.

Reason:
- Reduces risk while replacing the Convex Table Editor as the daily staff
  surface.
- Keeps registrations separate from ecommerce and avoids payment scope.
- Avoids destructive operations before audit/export/internal-note needs are
  clearly defined.

Consequences:
- No deletes, CSV export, full record editing, internal notes, email
  notifications, payments, CAPTCHA, or analytics are included.
- Registration confirmation checks class capacity before updating to
  `confirmed`.
- Inquiry statuses are `new`, `in_review`, `responded`, and `closed`.

---

## ADR-016: Public Accounts Use Convex Auth Google OAuth

Decision:
Use Convex Auth with Google OAuth for public account access at `/account`.
Public accounts are not allowlist-gated and are separate from staff admin
authorization.

Reason:
- Reuses the existing Convex Auth foundation without adding passwords or email
  delivery.
- Keeps public forms low-friction by making sign-in optional.
- Lets students review registrations, waitlist requests, and inquiries without
  changing staff workflow.

Consequences:
- Signed-in public submissions are linked server-side from authenticated Convex
  identity, not client-supplied user ids.
- Existing anonymous submissions can be shown by verified normalized email after
  email-normalization backfill.
- The v1 account portal is view-only for operational records.
- Profile edits support future form prefill and do not rewrite historical
  submissions.
- Public accounts do not add payments, email notifications, self-service
  cancellation, or admin privileges.

---

## ADR-017: Class Rosters Use Convex Registrations With Sanity Seat Display Sync

Decision:
Class-specific admin rosters are derived from Convex `registrations`, with
Sanity retaining only the public display value for available seats.

Reason:
- Convex is the operational source of truth for registration workflow state.
- Sanity remains the editable class content system and public class-data source.
- Staff need roster actions without modeling classes as products or adding
  payment/checkout behavior.

Consequences:
- `confirmed` registrations are the active roster.
- `waitlist_requested` registrations are shown as the waitlist, oldest first by
  `_creationTime`.
- `pending` registrations remain in registration triage and outside roster v1.
- Dropping a roster entry changes its status to `canceled`; no destructive
  delete is added.
- Normal waitlist promotion checks capacity. Over-capacity promotion requires a
  distinct explicit action.
- After roster changes, Sanity `seatsAvailable` is recalculated as
  `max(capacity - confirmedSeatCount, 0)`, so public seat display is clamped.

---

## ADR-018: Admin Pages Editor as Routine Sanity Content Surface

Decision:
Use `/admin/pages` as the routine staff editing surface for core public page
copy, image slots, header logo, and approved CTA fields. Keep Sanity Studio at
`/studio` as the advanced fallback for document history, recovery, and unusual
content edits.

Reason:
- Staff already use `/admin` for class and operations workflows.
- Structured page fields preserve the fixed public layouts and brand guardrails.
- Sanity remains the CMS/storage layer, so existing fallback and revalidation
  behavior still apply.

Consequences:
- Page edits save live immediately through protected server-side admin routes.
- Image uploads go to Sanity assets through `/api/admin/assets`.
- Local fallback content remains required for empty or unavailable Sanity states.
- This is not a drag-and-drop page builder.
