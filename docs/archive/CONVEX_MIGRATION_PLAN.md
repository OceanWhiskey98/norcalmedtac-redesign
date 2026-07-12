# Convex Migration Record

Status: completed, superseded, and archived

Archived: 2026-07-12

## Purpose

This file records the completed migration of operational submissions from the
project's previous SQL-style backend to native Convex.

It is historical reference only. Use these active sources for current behavior:

- `docs/ai/PROJECT_CONTEXT.md`
- `docs/ai/ARCHITECTURE_DECISIONS.md`
- `docs/ai/KNOWN_RISKS.md`
- `docs/operations/ENVIRONMENT_MATRIX.md`
- Current `convex/` and `app/api/` code

## Completed outcomes

- Added native Convex tables for registrations, contact inquiries, and group
  training inquiries.
- Preserved the existing public Next.js API route contracts.
- Replaced SQL/RPC capacity logic with a native Convex transactional mutation.
- Preserved `pending` for open/limited registration requests.
- Preserved `waitlist_requested` for waitlist requests.
- Preserved `unpaid` payment status and no-payment behavior.
- Added Convex indexes for class/status, email, account identity, IP hash, and
  workflow status use cases.
- Updated local development so Next.js and Convex can run together.
- Added Convex Auth later for public accounts and staff operations.

## Terminology note

The active project no longer uses SQL `public.*` table names, RLS, service-role
request writes, Postgres functions, or advisory locks. References to those
concepts belong only to pre-migration history.

`CONVEX_DEPLOY_KEY` is used to deploy Convex functions when required by the build
workflow. It is not a request-time service-role credential.

## Preserved product contracts

- Classes remain registrations, not products.
- Waitlists remain in the registrations operational model.
- Contact and group training inquiries remain separate from registrations.
- Sanity remains the CMS and local fallback content remains mandatory.
- Payments, notification automation, CAPTCHA, and real merch checkout were not
  introduced by the migration.
