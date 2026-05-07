# NorCal MedTac Redesign

Next.js App Router implementation for the NorCal MedTac website redesign.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

## Deployment Docs

For Phase 3 closeout and Phase 4 operations prep, use:

- `docs/ai/ROADMAP.md`
- `docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`
- `docs/ai/PROJECT_CONTEXT.md`
- `docs/ai/ARCHITECTURE_DECISIONS.md`
- `docs/ai/KNOWN_RISKS.md`
- `docs/operations/CONVEX_WORKFLOW.md`
- `docs/operations/CLASS_ADMIN_GUIDE.md`

## Environment

Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-01-01
SANITY_REVALIDATE_SECRET=your_sanity_webhook_secret

NEXT_PUBLIC_CONVEX_URL=your_convex_deployment_url
SITE_URL=https://your-public-site.example
CONVEX_SITE_URL=https://your-convex-deployment.convex.site
CONVEX_DEPLOYMENT=your_convex_deployment_name
INQUIRY_IP_HASH_SALT=replace_with_a_long_random_secret
ADMIN_EMAIL_ALLOWLIST=admin@example.com,staff@example.com
JWT_PRIVATE_KEY=generated_convex_auth_private_key
JWKS=generated_convex_auth_public_jwks
AUTH_GOOGLE_ID=your_google_client_id
AUTH_GOOGLE_SECRET=your_google_client_secret
```

`INQUIRY_IP_HASH_SALT` is used to hash
request IPs for inquiry rate limiting without storing raw IP addresses.
`ADMIN_EMAIL_ALLOWLIST` controls which Google accounts can access
the staff admin panel.
`SITE_URL` and `CONVEX_SITE_URL` must be configured on the Convex deployment for
Convex Auth redirects and JWT issuer discovery.
`JWT_PRIVATE_KEY` and `JWKS` must be configured as a matched Convex Auth signing
key pair on the Convex deployment. Generate them with the Convex Auth setup CLI;
do not invent values by hand and do not expose them in client code.
`AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET` must be configured on the Convex
deployment, not exposed to client code.
`SANITY_API_WRITE_TOKEN` is for seeding workflows only and is not required at
runtime.

Production Convex Auth values:

- Public site: `https://w9rsq.dev`
- `NEXT_PUBLIC_CONVEX_URL`: `https://wary-cat-223.convex.cloud`
- `SITE_URL`: `https://w9rsq.dev`
- `CONVEX_SITE_URL`: `https://wary-cat-223.convex.site`
- `JWT_PRIVATE_KEY`: generated Convex Auth private signing key
- `JWKS`: generated Convex Auth public key set matching `JWT_PRIVATE_KEY`
- Google OAuth redirect URI:
  `https://wary-cat-223.convex.site/api/auth/callback/google`
- Vercel build command:
  `npx convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL --cmd "npm run build"`
- Vercel `CONVEX_DEPLOY_KEY` must be the production deploy key for
  `wary-cat-223`.

## Sanity CMS

When Sanity environment variables are configured, published Sanity documents
drive the editable site content. If Sanity is not configured, has no matching
documents, or a fetch fails, the site falls back to local data in `lib/data.ts`.

CMS-backed areas include:

- Homepage content
- About, Classes, Calendar, Group Training, Contact, and Registration page copy
- Scheduled classes
- Instructors
- Merchandise products
- Site settings

Published content reads bypass Sanity's API CDN and use a 60-second Next.js
revalidation window as a fallback. For faster production updates, configure a
Sanity webhook that invalidates the shared site cache tag on publish.

Sanity webhook setup:

- URL: `https://<production-domain>/api/sanity/revalidate`
- Method: `POST`
- Secret: same value as `SANITY_REVALIDATE_SECRET` in Vercel
- Projection/body: `{ "_id": _id, "_type": _type, "slug": slug.current }`
- Trigger document changes for `homepageContent`, `siteSettings`,
  `scheduledClass`, `classesPage`, `calendarPage`, `aboutPage`, `instructor`,
  `contactPage`, `groupTrainingPage`, `registrationPage`, and `merchProduct`

Routine page edits should happen through
[http://localhost:3000/admin/pages](http://localhost:3000/admin/pages) for
allowlisted staff. The guided page admin supports core page copy, approved CTA
fields, header logo, and page image slots without requiring routine Sanity
Studio use. Classes are registrations, not products. Merchandise remains
separate from class registration.

Routine scheduled class editing should happen through
[http://localhost:3000/admin/classes](http://localhost:3000/admin/classes)
for allowlisted staff. The guided class admin supports adding, editing,
duplicating, closing, and publishing classes without exposing the Sanity write
token to client code. Use `/studio` as the advanced fallback for Sanity document
history, recovery, instructor profiles, related classes, and unusual content
operations.

Initial production policy: `/studio` remains publicly reachable and relies on
Sanity authentication; no additional Vercel/middleware gate is applied for the
initial launch.

### Scheduled Classes

Scheduled class documents power the homepage, `/classes`, `/calendar`,
`/classes/[slug]`, and `/register/[slug]`. Homepage, Classes, and Calendar show
upcoming classes. Detail and registration routes can still load past or closed
classes by slug.

Class instructors are modeled as references to `Instructor` documents. The
frontend preserves fallback behavior and can normalize instructor links by
Sanity document id or instructor slug.

## Convex

### Registration Storage

Class registration requests from `/register/[slug]` are stored in
`registrations`.

Registration and waitlist behavior:

1. The form posts to `/api/registrations`.
2. The route validates attendee fields and class slug.
3. The route calls an atomic Convex mutation to enforce class capacity for open/limited registrations.
4. For `open` and `limited` classes, the route saves the request with
   `registrationStatus: pending` and `paymentStatus: unpaid`.
5. For `waitlist` classes, the route saves the request with
   `registrationStatus: waitlist_requested` and `paymentStatus: unpaid`.
6. Capacity counting includes active `pending` + `confirmed` registrations and excludes canceled rows.
7. Waitlist requests bypass capacity checks and continue to store `registrationStatus: waitlist_requested`.
8. Full/closed classes do not allow normal registration.
9. The page shows the registration confirmation state.

No payment is collected. There is no Stripe integration, class checkout, email
notification system, or password reset flow.

Capacity enforcement is transaction-safe via a Convex mutation transaction.

### Public Accounts

Public account access is available at `/account` and uses the same Convex Auth
Google OAuth foundation as the staff admin panel. Public accounts are not
allowlist-gated and do not grant staff access.

Account behavior:

- Sign-in remains optional for public forms.
- Signed-in registration, waitlist, contact, and group training submissions are
  linked server-side to the authenticated Convex identity.
- Older submissions can appear in the portal when their normalized submitted
  email matches the verified Google email.
- The account portal is view-only for operational submissions.
- Profile edits save contact basics for future form prefill and do not rewrite
  historical registrations or inquiries.

### Inquiry Backend

Contact inquiries from `/contact` are stored in `contactInquiries`.
Group training inquiries from `/group-training` are stored in
`groupTrainingInquiries`.

Inquiry routes validate submitted fields, apply a simple honeypot/timing spam
signal, hash the request IP for rate limiting, truncate the user agent before
storage, and save the inquiry with `status: new` and `source: website`.

The inquiry backend does not send email notifications and does not include
CAPTCHA or Turnstile.

### Admin Panel

The staff admin panel is available at `/admin` and uses Convex Auth with Google
OAuth. `/admin/sign-in` redirects staff through Google. Access is restricted by
`ADMIN_EMAIL_ALLOWLIST`; non-allowlisted Google accounts cannot read or update
protected admin data.

Google OAuth setup:

- Authorized JavaScript origin for local dev: `http://localhost:3000`
- Authorized redirect URI:
  `https://<convex-deployment>.convex.site/api/auth/callback/google`
- Convex env vars:
  `npx.cmd @convex-dev/auth --deployment wary-cat-223 --web-server-url https://w9rsq.dev`
  `npx.cmd convex env set SITE_URL https://your-public-site.example`
  `npx.cmd convex env set CONVEX_SITE_URL https://<convex-deployment>.convex.site`
  `npx.cmd convex env set AUTH_GOOGLE_ID <client-id>`
  `npx.cmd convex env set AUTH_GOOGLE_SECRET <client-secret>`

The panel currently supports:

- Guided scheduled class management at `/admin/classes`
- Guided webpage content management at `/admin/pages`
- Dashboard counts and recent registrations/inquiries
- Registration and waitlist triage
- Contact inquiry triage
- Group training inquiry triage
- Status updates only; no destructive deletes, CSV export, email automation, or
  payment handling

When changing a registration to `confirmed`, the admin route verifies scheduled
class capacity from Sanity/fallback data before calling the protected Convex
mutation.
