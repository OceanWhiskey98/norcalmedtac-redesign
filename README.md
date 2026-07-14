# NorCal MedTac Redesign

Next.js App Router implementation for the NorCal MedTac public website, class
registration workflows, public account portal, and staff operations tools.

NorCal MedTac is a professional training organization that accepts class
registrations. Classes are not ecommerce products, and merchandise remains
separate from training registration.

## Start here

Read these sources before changing the project:

1. `project-brief.md` — product intent, audiences, UX, and class language.
2. `docs/ai/BRAND_GUIDE.md` — brand expression and visual direction.
3. `AGENTS.md` — repository working rules.
4. `docs/ai/PROJECT_CONTEXT.md` — current runtime and feature snapshot.
5. `docs/ai/ROADMAP.md` — current and upcoming milestones.
6. `docs/ai/ARCHITECTURE_DECISIONS.md` — durable technical decisions.
7. `docs/ai/KNOWN_RISKS.md` — unresolved risks and accepted limitations.

The documentation index is at `docs/README.md`.

## Development

Use Node.js 24 LTS for local development, CI, and deployment. The repository
declares `24.x` in `package.json`; version managers can use `.nvmrc`.

```powershell
npm install
npm.cmd run dev
```

`npm.cmd run dev` starts both Next.js and the local Convex development process.
Use `npm.cmd run dev:next` only when a Next-only session is intentional.

Open [http://localhost:3000](http://localhost:3000).

## Validation

```powershell
npx.cmd tsc --noEmit
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run audit:production
```

The standard gate runs 63 Vitest tests and 5 Sanity environment tests. They
cover critical local security boundaries and correctness rules.
The manual connected-environment smoke checks in
`docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md` remain required before release.

## Environment

Copy `.env.example` to `.env.local` and configure only the values needed for the
current environment. Variables live in different systems; do not assume every
value belongs in Vercel or `.env.local`.

Use `docs/operations/ENVIRONMENT_MATRIX.md` for the authoritative variable
matrix and setup notes.

Important distinctions:

- `CONVEX_DEPLOY_KEY` is a build/deployment credential. It is not a request-time
  service-role key.
- Public Next.js form routes are the browser-facing submission endpoints.
- Public form writes use server-authenticated Convex HTTP Actions, which resolve
  authoritative class data and call private internal mutations. The shared
  submission secret must be configured in both Vercel and Convex.
- `SANITY_API_WRITE_TOKEN` is required by the guided `/admin/classes` and
  `/admin/pages` editors in the Next.js runtime. It is also used by the explicit
  seed workflow. Public Sanity reads and Studio authentication do not require it.
- Sanity Studio and CLI require explicit `NEXT_PUBLIC_SANITY_PROJECT_ID` and
  `NEXT_PUBLIC_SANITY_DATASET` values. They never default to a production
  target, and Studio shows the active project/dataset in its title.
- If both public Sanity identifiers are intentionally omitted, the public site
  continues to use local fallback content; Studio and Sanity CLI remain blocked.
- Google OAuth, JWT, admin allowlist, and Convex site URL values belong on the
  Convex deployment.
- `INQUIRY_IP_HASH_SALT` belongs in every intended Convex deployment because the
  Convex HTTP Action performs hashing and rate enforcement.
- Never commit `.env.local` or expose server-only values to client code.

## Current architecture

- Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS 4
- Sanity CMS for editable public content
- Local fallback content in `lib/data.ts`
- Server-authenticated Convex HTTP Actions and private transactional mutations
  for registrations and inquiries
- Convex Auth with Google OAuth for public accounts and staff access
- Server-side Next.js API routes as the intended public form boundary
- Guided staff tools under `/admin`
- Embedded Sanity Studio at `/studio` for advanced CMS operations

## Editing workflows

### Routine page content

Use `/admin/pages` for approved page copy, CTA fields, image slots, and the
header logo. Saves publish to Sanity and invalidate the shared public cache.

See `docs/operations/PAGE_ADMIN_GUIDE.md`.

### Scheduled classes

Use `/admin/classes` for routine class creation, editing, duplication, status,
schedule, location, capacity, pricing, instructor selection, and student-facing
details.

Use `/studio` for class images, related-class links, instructor profiles,
history, recovery, and unusual content operations.

See `docs/operations/CLASS_ADMIN_GUIDE.md`.

### Registrations and inquiries

Use `/admin` for daily registration, waitlist, roster, contact inquiry, and
group training inquiry operations. Convex Dashboard is a privileged fallback
and debugging surface, not the normal staff workflow.

See `docs/operations/CONVEX_WORKFLOW.md`.

## Registration behavior

- Open and limited classes create `pending` registrations.
- Waitlist classes create `waitlist_requested` registrations.
- Full and closed classes block normal registration.
- Active capacity counts `pending` and `confirmed` seats.
- Waitlist requests bypass normal capacity checks.
- Browser retries reuse an opaque request key so the same submission creates one
  registration; a later intentional registration receives a new key.
- No payment is collected; stored payment state remains `unpaid`.

## Public accounts

Public Google sign-in is optional. Signed-in submissions are linked to the
authenticated Convex identity. Verified normalized email can associate older
anonymous submissions with an account. The public account portal is view-only
for operational submissions; profile basics can be edited for future prefill.

## Staff admin

Staff Google accounts must be included in `ADMIN_EMAIL_ALLOWLIST`. Current staff
capabilities include:

- Dashboard counts and recent activity
- Registration and inquiry status triage
- Registration detail review and internal notes
- Class roster, waitlist promotion, explicit over-capacity promotion, drops,
  and print output
- Guided scheduled-class editing
- Guided page content and image editing

There are no destructive registration deletes, automated notifications,
payments, or general-purpose drag-and-drop page building.

## Sanity cache and seeding

Public Sanity reads use the fresh API, a shared cache tag, and a 60-second timed
fallback. Production should configure the signed webhook at
`/api/sanity/revalidate` for immediate publish invalidation.

Use `SANITY_SEEDING.md` only for the explicit fallback-content seed workflow.

## Current constraints

- No Stripe or class payment collection
- No email or SMS notification automation
- No CAPTCHA/Turnstile
- No real merchandise checkout or inventory management
- No deployed end-to-end write or browser automation
- Local fallback content remains mandatory
