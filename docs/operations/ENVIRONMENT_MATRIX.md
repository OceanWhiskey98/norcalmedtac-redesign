# Environment Variable Matrix

Status: active operations reference

Last reviewed: 2026-07-14

This document records where configuration belongs. Variable names are safe to
document; values and secrets are not.

## Next.js and Vercel runtime

Use Node.js 24 LTS across local development, CI, and Vercel. Repository metadata
declares `24.x`; do not use the audit workstation's Node 25 runtime. Confirm the
Vercel project runtime resolves to Node 24 before a preview or production build.

| Variable | Exposure | Requirement | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Public | Required for Sanity reads, Studio, and CLI | Explicit Sanity project identifier; no default |
| `NEXT_PUBLIC_SANITY_DATASET` | Public | Required for Sanity reads, Studio, and CLI | Explicit Sanity dataset; no default |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Public | Recommended | Pinned API version |
| `NEXT_PUBLIC_CONVEX_URL` | Public | Required | Convex client and Next.js helper URL |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | Public | Required for public form writes | Convex HTTP Actions URL |
| `CONVEX_SUBMISSION_SECRET` | Secret | Required for public form writes | Authenticates Next.js to the matching Convex HTTP submission boundary |
| `SANITY_REVALIDATE_SECRET` | Secret | Required for signed webhook | Verifies `/api/sanity/revalidate` requests |
| `SANITY_API_WRITE_TOKEN` | Secret | Required when guided admin editing is enabled | Server-side writes for `/admin/classes`, `/admin/pages`, and asset uploads |

The public site can read Sanity and use fallback data without a Sanity write
token. The guided admin editors cannot publish without it.

Studio and Sanity CLI fail closed when either public Sanity identifier is
missing or blank. Configure preview and production targets independently; a
local or preview session must never inherit an implicit production dataset.
Studio displays the active `projectId/dataset` target in its title. When the
identifiers are intentionally absent, public content helpers continue to use
local fallback data, but Studio and Sanity CLI are unavailable.

## GitHub Actions readiness CI

Configure these repository-level Actions variables under **Settings > Secrets
and variables > Actions > Variables**:

| Repository variable | Mapped build variable | Requirement |
| --- | --- | --- |
| `CI_SANITY_PROJECT_ID` | `NEXT_PUBLIC_SANITY_PROJECT_ID` | Isolated CI/Preview Sanity project ID |
| `CI_SANITY_DATASET` | `NEXT_PUBLIC_SANITY_DATASET` | Isolated non-production dataset; `production` is rejected |
| `CI_SANITY_API_VERSION` | `NEXT_PUBLIC_SANITY_API_VERSION` | Pinned API version such as `2025-01-01` |

These are public read identifiers, not secrets. Do not add a Sanity write token
to readiness CI. The workflow fails before dependency installation when any of
the three variables is absent and rejects the Production dataset explicitly.
Pull requests targeting `main` and pushes to `main` run the full readiness
workflow. Remote validation of a remediation branch therefore begins when its
pull request to `main` is opened.

## Vercel build environment

| Variable | Exposure | Requirement | Purpose |
| --- | --- | --- | --- |
| `CONVEX_DEPLOY_KEY` | Secret | Required only when the Vercel build deploys Convex | Authorizes `convex deploy` during the build |

`CONVEX_DEPLOY_KEY` is not used by public API routes and is not a request-time
service-role credential.

Recommended build command when Vercel owns Convex deployment:

```text
npx convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL --cmd "npm run build"
```

## Convex deployment environment

Set these through Convex CLI or the Convex Dashboard.

| Variable | Exposure | Requirement | Purpose |
| --- | --- | --- | --- |
| `SITE_URL` | Server config | Required for auth | Public Next.js origin used by Convex Auth |
| `CONVEX_SITE_URL` | Server config | Required for auth | Convex HTTP Actions issuer/callback origin |
| `ADMIN_EMAIL_ALLOWLIST` | Secret/server config | Required for staff access | Staff emails |
| `JWT_PRIVATE_KEY` | Secret | Required for auth | Convex Auth signing key |
| `JWKS` | Server config | Required for auth | Public key set matching the private key |
| `AUTH_GOOGLE_ID` | Secret | Required for Google OAuth | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Secret | Required for Google OAuth | Google OAuth client secret |
| `CONVEX_SUBMISSION_SECRET` | Secret | Required for public form writes | Must exactly match the Vercel value; never passed as a Convex function argument |
| `INQUIRY_IP_HASH_SALT` | Secret | Required to enable IP-hash enforcement | Hashes the transient server-forwarded client IP inside Convex; raw IPs are not stored |
| `SANITY_PROJECT_ID` | Server config | Required when Sanity contains scheduled classes | Lets Convex resolve authoritative class records before registration writes |
| `SANITY_DATASET` | Server config | Required when Sanity contains scheduled classes | Dataset paired with `SANITY_PROJECT_ID`; partial configuration fails closed |
| `SANITY_API_VERSION` | Server config | Recommended | Pinned API version for Convex class-authority reads |

Generate `JWT_PRIVATE_KEY` and `JWKS` together using the Convex Auth setup flow.
Do not invent or manually mismatch them.

Public form writes require the same `CONVEX_SUBMISSION_SECRET` in Vercel and the
matching Convex deployment. Use a random value of at least 32 characters. The
value is sent only in a server-to-server HTTP header and is never included in a
public Convex function argument.

Convex resolves registration status, capacity, and price from Sanity using the
server-side Sanity variables above. When both are intentionally absent, the
checked-in local class fallback remains authoritative. Partial configuration or
a configured Sanity outage fails registration closed. If
`INQUIRY_IP_HASH_SALT` is absent, IP-hash rate enforcement is explicitly
disabled; no public fixed salt is used. Configure a distinct salt in every
intended Convex deployment. It does not belong in Vercel because hashing and
rate enforcement occur in the Convex HTTP Action.

Example setup commands:

```powershell
npx.cmd @convex-dev/auth --deployment your_deployment --web-server-url https://your-site.example
npx.cmd convex env set AUTH_GOOGLE_ID your_google_client_id
npx.cmd convex env set AUTH_GOOGLE_SECRET your_google_client_secret
npx.cmd convex env set ADMIN_EMAIL_ALLOWLIST "admin@example.com"
```

## Local development and CLI

`CONVEX_DEPLOYMENT` is local Convex CLI metadata normally created by
`npx.cmd convex dev`. It is not a browser runtime variable.

For local Google OAuth, configure the local site origin and the Convex callback
URI in Google Cloud. The callback follows this form:

```text
https://<convex-deployment>.convex.site/api/auth/callback/google
```

## Sanity seeding

The seed script reads:

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `NEXT_PUBLIC_SANITY_API_VERSION`
- `SANITY_API_WRITE_TOKEN` for real writes

Dry-run mode does not require the token. Seeding and guided admin editing may use
the same token, but production permissions should be limited to the required
dataset and operations.

## Verification checklist

- [ ] Local, CI, and Vercel builds use Node.js 24 LTS.
- [ ] No secret has a `NEXT_PUBLIC_` prefix.
- [ ] `.env.local` remains ignored and untracked.
- [ ] Vercel Preview and Production values target the intended deployments.
- [ ] `NEXT_PUBLIC_CONVEX_SITE_URL` matches the selected Convex deployment.
- [ ] `CONVEX_SUBMISSION_SECRET` is present and identical in Vercel and Convex.
- [ ] Convex Sanity project/dataset values match the corresponding Next.js environment.
- [ ] `INQUIRY_IP_HASH_SALT` is configured in Convex where IP rate enforcement is required.
- [ ] Convex auth values exist on the matching Convex deployment.
- [ ] Google redirect URIs match the matching Convex site URL.
- [ ] The Sanity webhook secret matches the Vercel value.
- [ ] The Sanity write token is present only where guided writes are required.
- [ ] Previously exposed tokens have been revoked or rotated.
