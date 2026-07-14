# NorCal MedTac Convex Functions

This directory contains the native Convex operational backend and Convex Auth
integration.

Before changing Convex code, read:

1. `convex/_generated/ai/guidelines.md`
2. `docs/ai/PROJECT_CONTEXT.md`
3. `docs/ai/ARCHITECTURE_DECISIONS.md`
4. `docs/ai/KNOWN_RISKS.md`

## Files

- `schema.ts` — application tables, validators, and indexes.
- `submissionHttp.ts` — server-authenticated public form HTTP ingress.
- `submissions.ts` — private transactional registration and inquiry mutations,
  plus the public read-only remaining-seat query.
- `classAuthority.ts` — authoritative Sanity/local class policy resolution.
- `submissionValidation.ts` — write-boundary validation and abuse limits.
- `account.ts` — authenticated public account/profile queries and mutations.
- `accountMaintenance.ts` — internal account-linking maintenance.
- `admin.ts` — allowlisted staff queries and workflow mutations.
- `adminAllowlist.ts` — normalized staff email allowlist helper.
- `auth.ts` — Convex Auth providers and exported auth functions.
- `auth.config.ts` — JWT issuer configuration.
- `http.ts` — Convex Auth and submission HTTP routes.

Generated files under `_generated/` are managed by Convex tooling.

## Application tables

```text
registrations
registrationAdminNotes
contactInquiries
groupTrainingInquiries
userProfiles
```

Convex Auth adds framework-owned auth tables through `authTables`.

## Function exposure

Convex `query` and `mutation` exports are public Internet-callable functions.
Protected admin/account functions derive identity from `ctx.auth`; they must not
accept a caller-supplied user id for authorization.

Public website forms pass through Next.js API routes and then authenticated
Convex HTTP Actions. The HTTP boundary requires `CONVEX_SUBMISSION_SECRET` and
calls only internal mutations. Registration and inquiry write mutations are not
part of the public Convex function API.

Registration HTTP Actions resolve class status, capacity, and price from Sanity
inside Convex. When Sanity is intentionally unconfigured, the checked-in local
class fallback is used. A configured Sanity failure blocks registration.
Public registration requests also require an opaque idempotency key. Identical
replays return the original row, conflicting reuse is rejected, and new keys
allow legitimate later registrations.

Do not describe Convex as using SQL schemas, RLS, service-role request writes,
Postgres RPCs, or advisory locks.

## Local development

From the project root:

```powershell
npm.cmd run dev
```

This starts Next.js and `convex dev` together.

Use Convex-only development intentionally with:

```powershell
npm.cmd run dev:convex
```

## Deployment

When Vercel deploys Convex during the build, use the production
`CONVEX_DEPLOY_KEY` and the documented build command in
`docs/operations/ENVIRONMENT_MATRIX.md`.

`CONVEX_DEPLOY_KEY` is a deployment credential, not an application service-role
key.

## Validation

Run the focused Convex submission suite and application gates after changes:

```powershell
npm.cmd run test:convex
npm.cmd run lint
npm.cmd run build
```

Then run task-relevant checks from
`docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md`.
