# Convex Migration Plan

## Summary

- Replace Convex only for operational submissions: registrations, waitlists, contact inquiries, and group training inquiries.
- Preserve Sanity CMS, local fallback content, public API route contracts, class-vs-merch language, and no-payment behavior.
- Use a fresh Convex start: old Convex rows stay archived in Convex; new submissions write only to Convex after cutover.
- Use Convex Dashboard as the interim staff operations surface.
- Update local development so one command starts both Next.js and Convex.

## Convex Account And Local Setup

Install Convex:

```powershell
cd C:\Projects\norcalmedtac-redesign
npm install convex
```

Initialize Convex once:

```powershell
npx convex dev
```

During setup, sign in with GitHub, create the Convex project, and let Convex create `convex/`, `convex/_generated`, and local env entries.

Add a dev helper dependency such as `concurrently`:

```powershell
npm install -D concurrently
```

Change `package.json` scripts so local dev starts both services:

```json
{
  "scripts": {
    "dev": "concurrently -k -n next,convex -c blue,green \"npm.cmd run dev:next\" \"npm.cmd run dev:convex\"",
    "dev:next": "next dev",
    "dev:convex": "convex dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  }
}
```

Keep `npm.cmd run dev` as the project's normal local startup command.

If the team wants a Next-only escape hatch, use:

```powershell
npm.cmd run dev:next
```

Add `.env.example` entries:

```text
NEXT_PUBLIC_CONVEX_URL=your_convex_deployment_url
CONVEX_DEPLOYMENT=your_convex_deployment_name
INQUIRY_IP_HASH_SALT=replace_with_a_long_random_secret
```

For Vercel production, create a Convex production deployment, generate a Production Deploy Key in Convex Dashboard, set `CONVEX_DEPLOY_KEY` in Vercel Production only, and set the Vercel build command to:

```bash
npx convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL --cmd 'npm run build'
```

## Key Implementation Changes

- Add `convex/schema.ts` with `registrations`, `contactInquiries`, and `groupTrainingInquiries`.
- Add Convex indexes for class capacity checks and inquiry rate limiting.
- Replace the Convex RPC with a Convex transactional mutation that counts active `pending` and `confirmed` seats and inserts only if capacity remains.
- Keep waitlist behavior unchanged: waitlist requests bypass capacity checks and store `registrationStatus = "waitlist_requested"`.
- Update the existing Next.js API routes to keep the same public endpoints while calling Convex via `fetchMutation`.
- Remove Convex runtime dependency and retire `lib/convex/*` plus Convex SQL setup docs after Convex parity is verified.
- Update README and AI/operations docs so staff and future agents use Convex, not Convex.

## Public Contracts To Preserve

- `/api/registrations`, `/api/contact-inquiries`, and `/api/group-training-inquiries` remain unchanged externally.
- Open/limited classes store `registrationStatus = "pending"` and `paymentStatus = "unpaid"`.
- Waitlist classes store `registrationStatus = "waitlist_requested"` and `paymentStatus = "unpaid"`.
- Full/closed classes continue blocking normal registration.
- No payment, auth, email, CAPTCHA, admin dashboard, or merch checkout is introduced.

## Test Plan

- Run `npm.cmd run dev` and verify both Next.js and Convex start together.
- Submit open/limited registration and verify a Convex document with `registrationStatus = "pending"`.
- Submit waitlist request and verify `registrationStatus = "waitlist_requested"`.
- Attempt over-capacity registration and verify the same 409 remaining-seats behavior.
- Submit contact and group training inquiries and verify Convex documents with `status = "new"` and `source = "website"`.
- Run `npm.cmd run build` after code/config changes.
- Smoke test `/register/[slug]`, `/contact`, `/group-training`, `/classes`, `/calendar`, and `/studio`.

## Assumptions

- Existing Convex records are not migrated into Convex; Convex remains an archive.
- `npm.cmd run dev` should become the all-in-one local dev command.
- Sanity remains the CMS source for editable content; Convex replaces only Convex operational storage.
