# NorCalMedTac Architecture Decisions

Status: active decision record

Last reviewed: 2026-07-12

Use `project-brief.md` and `docs/ai/BRAND_GUIDE.md` for product and brand
direction. This file records durable technical/product implementation decisions.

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

## ADR-003: Next.js Routes Are the Intended Public Form Boundary

Decision:
Public website forms submit through Next.js API routes, which validate and
normalize requests before calling native Convex functions.

Reason:
- Keeps public form validation and response behavior centralized.
- Lets routes resolve authoritative Sanity/fallback class content.
- Keeps spam signals and user-safe error handling outside client components.

Context:
The original project brief described front-end placeholder interactions only. The repo has evolved to include Convex-backed operational submissions.

Consequences:
- Form components submit to API routes, not Convex directly.
- Authenticated admin/account screens may use protected Convex client mutations
  for workflow and profile updates.
- `CONVEX_DEPLOY_KEY` is a build/deployment credential, not a request-time
  service-role key.
- The current submission functions are public Convex functions, so the intended
  boundary is not fully enforceable. Direct-call exposure is tracked in
  `KNOWN_RISKS.md` and must be resolved in a separate architecture milestone.

---

## ADR-004: Waitlists Use the Registrations Table

Decision:
Waitlist requests are stored in `registrations` using `registrationStatus = waitlist_requested`.

Reason:
- Keeps class interest and registration requests unified.
- Avoids premature schema complexity.
- Allows simple filtering in Convex.

Consequences:
- The Convex schema validator must include `waitlist_requested`.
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
- Convex Auth supports both public accounts and privileged staff access.
- Public accounts are not allowlist-gated and do not grant admin access.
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
contactInquiries
groupTrainingInquiries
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

## ADR-012: Atomic Registration Capacity via Native Convex Mutation

Decision:
Use `submissions.createRegistrationRequestAtomic` for the capacity check and
registration insert in a single native Convex mutation transaction.

Reason:
- Convex mutations are transactional and prevent app-side check-then-insert races.
- The public registration flow can remain unchanged.
- Waitlist behavior remains part of the existing registrations contract.

Consequences:
- Capacity counts seat totals from `pending` and `confirmed` registrations.
- Canceled registrations do not consume active capacity.
- Waitlist requests bypass capacity checks and store `waitlist_requested`.
- Full and closed classes are rejected by the Next.js route before mutation.
- The mutation currently receives class capacity and amount from its caller;
  authoritative-value enforcement is tracked as a trust-boundary risk.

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

## ADR-014: Admin Is Primary; Convex Dashboard Is Fallback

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

## ADR-015: Staff Admin Is a Guided Operational Surface

Decision:
Use `/admin` as the routine staff surface for bounded operational workflow and
structured Sanity editing. Convex Dashboard and Sanity Studio remain privileged
fallbacks for debugging, recovery, and advanced content operations.

Reason:
- Staff should not need direct database editing for daily work.
- Guided actions can enforce authorization and preserve business rules.
- Structured page/class editors preserve the fixed public layouts and CMS model.

Consequences:
- Implemented scope includes triage, status updates, registration details,
  internal notes, rosters, waitlist promotion, drops, class editing, page editing,
  and approved asset uploads.
- No destructive submission deletes, general-purpose record editing, automated
  notifications, payments, CAPTCHA, analytics, or drag-and-drop page building
  are included.
- Registration confirmation and normal waitlist promotion check capacity.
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

---

## ADR-019: Guided Sanity Editors Require a Runtime Write Token

Decision:
The deployed Next.js runtime uses `SANITY_API_WRITE_TOKEN` for protected guided
class, page, and asset writes. Public Sanity reads and Studio authentication do
not depend on this token.

Reason:
- `/admin/classes` and `/admin/pages` publish directly to Sanity through
  server-only route handlers.
- The token must never be exposed to browser code.
- The same credential name is also used by the explicit seed script.

Consequences:
- Production and preview environments that enable guided editing must configure
  the token in Vercel.
- The token must have only the required project/dataset permissions.
- Token rotation must account for both guided editing and intentional seeding.
- Documentation must not describe the token as seed-only.

---

## ADR-020: Documentation Has Active and Archived Lifecycles

Decision:
Keep current operational truth in the active docs listed by `docs/README.md` and
move completed or superseded implementation plans under `docs/archive`.

Reason:
- Active-looking historical plans caused agents to inherit obsolete SQL,
  service-role, and front-end-only assumptions.
- Runtime context, roadmap, decisions, risks, and runbooks serve different needs
  and should not duplicate stale milestone narratives.

Consequences:
- Active operational docs include status and last-reviewed metadata.
- Archived plans receive an explicit completed/superseded header.
- Current code remains final runtime authority.

---

## ADR-021: Convex Owns the Authoritative Public Submission Boundary

Decision:
Route public registration and inquiry writes from Next.js through
server-authenticated Convex HTTP Actions. The HTTP Actions call private internal
mutations; no registration or inquiry mutation is public Internet-callable.

Reason:
- Browser-facing validation and hidden function names are not security boundaries.
- The previous public mutations let direct callers choose registration policy
  inputs or bypass inquiry validation and rate checks.
- HTTP headers can carry a server-only shared credential without placing it in
  Convex function arguments.
- Convex mutations preserve atomic capacity and rate-limit enforcement.

Consequences:
- `CONVEX_SUBMISSION_SECRET` must be a matching random value in Vercel and the
  target Convex deployment.
- Next.js forwards the optional Convex Auth bearer token so account association
  remains identity-derived inside Convex.
- Convex resolves class status, capacity, and price from Sanity before the
  internal registration mutation. If Sanity is intentionally unconfigured,
  checked-in fallback classes remain available; partial configuration or a
  configured provider failure blocks registration.
- Registration callers cannot submit capacity, amount, payment state, source,
  waitlist state, or operational status.
- Inquiry validation, IP-hash rate decision, and insert occur in one mutation.
- Client IPs are transient between the two servers, hashed inside Convex when a
  secret salt exists, and never stored raw. Missing salt explicitly disables
  IP-hash enforcement rather than using a public fallback.
- Registration replay/idempotency follows ADR-022.

---

## ADR-022: Registration Retries Use Opaque Idempotency Keys

Decision:
Each rendered public registration form creates one opaque browser UUID for its
logical submission. The same key is reused for retries. Convex stores the key on
the resulting registration and enforces it transactionally through a dedicated
index.

Reason:
- Disabling a submit button does not cover network retries or replayed requests.
- Email/class deduplication would incorrectly block legitimate later registrations.
- A request-scoped opaque key distinguishes retry identity from student identity.

Consequences:
- The same key and same normalized request return the original registration ID
  and equivalent success state without inserting another row.
- Concurrent requests carrying the same key create one row because lookup and
  insert occur in the same mutation transaction.
- Reusing a key for different attendee, class, or seat data returns a conflict.
- A new key permits a legitimate later registration by the same person, whether
  for the same or a different class.
- Staff-created and historical rows may omit the key; the field is optional in
  storage but required by the public registration boundary.

---

## ADR-023: Class Discovery Uses the Pacific Business Date

Decision:
Interpret “today” for upcoming-class filtering in `America/Los_Angeles`, and
compare normalized `YYYY-MM-DD` keys instead of constructing local-midnight
`Date` objects.

Reason:
- The server process timezone may be UTC or differ between local and hosted runs.
- UTC can advance to the next calendar day while it is still evening in the
  business service area.
- Date-only class values do not need ambiguous time or offset parsing.

Consequences:
- A class remains upcoming for the entire Pacific calendar day.
- Daylight-saving transitions are handled by `Intl.DateTimeFormat` with the
  explicit IANA timezone.
- Invalid non-ISO date keys fail closed from upcoming-class results.

---

## ADR-024: Public Submission Dependencies Have Bounded Failure Windows

Decision:
Apply explicit deadlines to browser submission requests, Next.js-to-Convex
submission calls, and Convex-to-Sanity class-authority reads. Do not retry
non-idempotent inquiry writes automatically. If live registration availability
cannot be read, render the registration page but disable submission.

Reason:
- An unavailable provider must not leave a browser or server request pending
  indefinitely.
- Retrying inquiry writes without a durable idempotency contract can create
  duplicates.
- Registration capacity cannot be represented safely when the authoritative
  read fails.
- Keeping entered browser values lets a person retry without re-entering data.

Consequences:
- Browser submissions time out after 15 seconds and retain entered values.
- Next.js submission calls to Convex time out after 10 seconds.
- Convex class-authority reads from Sanity time out after 8 seconds and fail
  closed as unavailable.
- Provider failures return a temporary-unavailability response instead of an
  ambiguous internal error.
- Registration-page availability failures emit bounded diagnostic metadata and
  never log attendee data.

---

## ADR-025: Runtime Uses Node.js 24 LTS

Decision:
Use the Node.js 24 LTS major line for local development, CI, and Vercel builds.
Declare `24.x` in `package.json` and provide `.nvmrc` for local version managers.

Reason:
- Node 24 is an active supported LTS line.
- Next.js 16 requires Node 20.9 or newer, and the installed Sanity stack supports
  Node 24.
- Matching runtime majors removes avoidable local, CI, and deployment drift.

Consequences:
- Node 25 is not an accepted release runtime even if present on a workstation.
- CI must read the repository runtime metadata or explicitly select Node 24.
- Vercel runtime settings must be checked against Node 24 before release.
- Runtime validation should use the latest available patched Node 24 release.

---

## ADR-026: Capacity Uses Transactional Per-Class Seat Counters

Decision:
Maintain active pending/confirmed seat usage in one indexed `classSeatUsage`
document per class. Initialize a missing counter transactionally from legacy
rows, then update the counter in the same mutation as registration creation,
confirmation, promotion, cancellation, or roster removal.

Reason:
- Fixed `take(2000)` reads could silently undercount active seats.
- A per-class counter makes capacity checks constant-size and preserves Convex
  transaction conflict detection for concurrent final-seat requests.
- Existing deployments may contain registrations created before counters exist.

Consequences:
- Legacy initialization reads at most 2,001 pending and 2,001 confirmed rows.
  If either status exceeds the documented 2,000-row initialization ceiling,
  capacity fails closed and requires an explicit operator migration.
- New writes do not rely on the legacy read ceiling after initialization.
- Manual database edits outside application mutations can invalidate counters
  and require an operator reconciliation.
- Admin/account histories use pagination; bounded dashboard totals display a
  `+` marker when more records exist instead of claiming an exact total.

---

## ADR-027: Nonempty Sanity Collections Replace Local Collections

Decision:
Treat a nonempty published Sanity collection as the complete authoritative
collection for that content type. Use the checked-in local collection only when
the CMS result is empty or unavailable; do not merge the two sources.

Reason:
- Merging can surface stale local records beside intentionally edited CMS data.
- Stable identifiers are not guaranteed to represent intentional merge policy
  across every collection.
- Local data exists for resilience, not as a second editorial source.

Consequences:
- Editors must publish the complete intended collection once any CMS rows exist.
- Empty/unavailable CMS reads continue to render intentional fallback content.
- Partial CMS collections intentionally produce partial public collections.

---

## ADR-028: Production Dependency Audit Uses an Exact Reviewed Baseline

Decision:
Run the production npm audit in CI and compare it with an explicit set of
reviewed advisory source IDs and maximum severity counts. Fail on new advisory
IDs, count regressions, direct High/Critical dependencies, or a direct Next.js
advisory. Allow reductions without requiring an immediate baseline edit.

Reason:
- The current Sanity/Studio and build dependency tree inherits advisories that
  cannot all be removed with compatible direct-package updates.
- Treating a permanently nonzero raw audit as either an unconditional failure or
  an ignored step would make the gate operationally useless.
- Exact IDs make new findings visible while upstream fixes can reduce the set.

Consequences:
- The raw `npm audit --omit=dev` result is captured before the reviewed gate runs.
- Baseline changes require a deliberate code review with written risk context.
- Resolved IDs should be removed and maximum counts lowered after compatible
  upstream updates.
- Critical findings, direct High/Critical dependencies, and direct Next.js
  advisories cannot be allowlisted by the current gate.
