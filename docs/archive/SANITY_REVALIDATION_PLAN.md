# Plan: Make Sanity Updates Refresh Quickly on Vercel

Status: completed and archived

Archived: 2026-07-12

The fresh Sanity client, shared cache tag, timed fallback, signed revalidation
route, environment variable, and production webhook guidance were implemented.
Use `README.md`, `docs/operations/ENVIRONMENT_MATRIX.md`, and
`docs/ai/DEPLOYMENT_READINESS_CHECKLIST.md` for current operations.

## Summary

Fix slow public-site updates by removing Sanity API CDN staleness for server reads and adding publish-triggered Next.js cache invalidation. Keep Sanity as the CMS, preserve local fallback behavior, and avoid changing Convex or registration semantics.

## Key Changes

- Update the shared Sanity client in `lib/sanity/client.ts` to use `useCdn: false` for frontend/server reads so published content is fetched from Sanity's fresh API instead of the cached API CDN.
- Add a small Sanity cache config helper, for example `lib/sanity/cache.ts`, exporting:
  - `SANITY_CACHE_TAG = "sanity-content"`
  - `SANITY_REVALIDATE_SECONDS = 60`
- Update all `sanityClient.fetch(...)` calls in `lib/sanity/*` to use:
  - `next: { revalidate: SANITY_REVALIDATE_SECONDS, tags: [SANITY_CACHE_TAG] }`
  - Keep the 60-second timed revalidation as a fallback if the webhook is missing or fails.
- Add `app/api/sanity/revalidate/route.ts`:
  - `POST` only.
  - `export const dynamic = "force-dynamic"`.
  - Use `parseBody` from `next-sanity/webhook`.
  - Validate the Sanity webhook signature with `process.env.SANITY_REVALIDATE_SECRET`.
  - Return `401` for invalid signatures, `500` if the secret is missing, and `200` after successful invalidation.
  - On valid webhook, call `revalidateTag(SANITY_CACHE_TAG, { expire: 0 })` so the next request recomputes from fresh Sanity data instead of serving stale content.
- Add `SANITY_REVALIDATE_SECRET=your_sanity_webhook_secret` to `.env.example`.
- Update README or operator docs with Sanity webhook setup:
  - URL: `https://<production-domain>/api/sanity/revalidate`
  - Method: `POST`
  - Secret: same value as `SANITY_REVALIDATE_SECRET` in Vercel.
  - Projection/body can be minimal: `{ "_id": _id, "_type": _type, "slug": slug.current }`
  - Trigger for relevant document changes across current public content types: `homepageContent`, `siteSettings`, `scheduledClass`, `classesPage`, `calendarPage`, `aboutPage`, `instructor`, `contactPage`, `groupTrainingPage`, `registrationPage`, `merchProduct`.

## Interfaces

- New environment variable:
  - `SANITY_REVALIDATE_SECRET`: server-only secret used to verify Sanity webhook signatures.
- New internal API route:
  - `POST /api/sanity/revalidate`
  - No public user-facing behavior.
  - Success response can be simple JSON such as `{ "revalidated": true, "tag": "sanity-content" }`.

## Test Plan

- Run `npm.cmd run build`.
- Run `npm.cmd run lint` if available and not configured to rewrite files.
- Verify unauthorized webhook calls:
  - `POST /api/sanity/revalidate` without Sanity signature should return `401`.
  - Missing `SANITY_REVALIDATE_SECRET` in local env should return `500`.
- Verify normal site behavior still works with local fallback data if Sanity env vars are absent.
- After deploying and configuring the Sanity webhook:
  - Edit homepage copy in Studio, publish, refresh `/`, and confirm the change appears without waiting for the old 60-second window.
  - Edit a scheduled class title/date/status, publish, and verify `/classes`, `/calendar`, `/classes/[slug]`, and `/register/[slug]` reflect the change.
  - Edit site settings or instructor content and confirm dependent pages update.
- Confirm class language remains registration-oriented and no Convex submission behavior changes.

## Assumptions

- Use one shared Sanity cache tag for v1 instead of per-document route mapping. This is simpler and appropriate for the site's current size.
- Keep `revalidate: 60` as a safety fallback even after adding webhook invalidation.
- Do not add Sanity Live Content API, Visual Editing, draft mode, or a custom admin panel in this fix.
- Do not change Sanity package versions unless the build proves the existing installed `next-sanity/webhook` import is unusable.
