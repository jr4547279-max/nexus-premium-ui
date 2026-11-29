# Nexus staging infrastructure register

**Status: provisioning blocked; no staging resources have been created or deployed in the selected account.**

Last checked: 2026-11-29. This register separates account facts verified through the connected Cloudflare API from items that still need dashboard or GitHub Actions access.

## Target and current state

| Item | Registered value | State |
| --- | --- | --- |
| Cloudflare account | `df3a08e3d935460d16bd334cc3548b26` (`…8b26`) | Verified as the sole connected account and owner-selected target |
| Cloudflare account type | `standard` | Verified; this does not establish the Workers billing plan |
| Workers | `nexus-web-dev`, `nexus-api-dev` | Both absent when inspected |
| Frontend URL | `https://nexus-web-dev.<workers.dev-subdomain>.workers.dev` | Pending account subdomain setup; this is a pattern, not a live URL |
| API URL | No public URL by design | API is reached through the frontend Worker service binding |
| D1 database | `nexus-app-dev` | Absent when inspected; planned location `weur` |
| D1 database ID | Not assigned | Set by the manual workflow after creation |
| Durable Objects | One SQLite-backed `CircleRoom` class shared by the two bindings | Namespace absent when inspected; provisioned by the API Worker migration |
| GitHub source | `jr4547279-max/nexus-premium-ui`, `feature/nexus-foundation` | Verified branch head before this reset work: `d2a1afb4e6c32e3b28bc212290bb576d4ab760f8` |
| Deployed commit | None | No deployment to this account has occurred |

The current Cloudflare connection cannot read subscription details because it lacks `billing:read`. The connected dashboard opened at a sign-in page, so the account's Workers plan and Workers.dev subdomain could not be verified or configured. No Cloudflare resources were changed.

## Planned environment settings

The Wrangler files pin both Workers to the selected account. The API uses `nexus-app-dev`, `weur`, one SQLite-backed Durable Object class, and a service binding from `nexus-web-dev` to `nexus-api-dev`. Uploads stay disabled, no R2 bucket is configured, and the experimental live-location and Nexus Earth UI flags stay off by default.

Authentication uses email magic links. The API receives the email-provider token and sender address as Worker secrets during the manual deploy; neither value belongs in this file or source control. The GitHub Actions workflow expects a Nexus-only Resend sending key, the verified sender/test-mode settings, paid-overage protection, and an active Cloudflare token scoped to the selected account. The exact requirements are enforced in `.github/workflows/nexus-staging.yml` and `scripts/nexus-cloudflare-preflight.mjs`.

## Free plan limits to monitor

Cloudflare's official pricing documentation currently lists the Workers Free limits as 100,000 requests per day and 10 ms CPU per invocation. D1 allows up to 10 databases, 5 million rows read per day, 100,000 rows written per day, and 5 GB aggregate storage. SQLite-backed Durable Objects are available on Free; the current published allowance is 100,000 requests and 13,000 GB-s per day. Exceeding free limits can cause requests or database operations to fail. The exact account plan and current usage must still be checked in the account dashboard before deployment.

- [Workers pricing and limits](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 pricing and limits](https://developers.cloudflare.com/d1/platform/pricing/)
- [Durable Objects pricing and limits](https://developers.cloudflare.com/durable-objects/platform/pricing/)

## Deployment procedure

1. In the `…8b26` account, confirm Workers Free, current usage, and a workers.dev subdomain. Do not enable a paid plan or add a paid service.
2. In the repository's GitHub Actions configuration, provide the required Cloudflare and Nexus-only email secrets and confirmation variables. Never place secret values in the repository or this register.
3. Run **Nexus staging (manual only)** on `feature/nexus-foundation` with operation `preflight`. It builds and tests the code, dry-runs both Workers, checks the selected account ID and inventories Workers, D1, and Durable Objects without changing Cloudflare.
4. If every preflight check passes, run the same workflow with operation `deploy`. It creates only `nexus-app-dev` in `weur` if absent, applies the migrations to that database, deploys `nexus-api-dev`, sets the two email secrets on that Worker, deploys `nexus-web-dev`, then checks the frontend and backend health endpoint.
5. Record the resulting D1 UUID, frontend workers.dev URL, API deployment version, frontend deployment version, and deployed commit SHA here after successful verification.

The workflow has no push, pull-request, or scheduled deployment trigger. It does not target production, R2, NumerVault, or another Cloudflare account.

## Rollback procedure

The account has no existing Nexus deployment to restore. After the first successful deployment, record the prior successful version IDs for both Workers before each subsequent release. If a staging release fails, use **Workers & Pages → the affected Worker → Deployments → select the previous successful version → Rollback** for `nexus-web-dev` and `nexus-api-dev`, then verify `/health` and the frontend. Do not delete the Workers or database. D1 migrations must be forward-compatible; the workflow applies migrations only to this newly provisioned staging database, and rollback does not reverse schema migrations.

## Outstanding blockers

- The current Cloudflare connector lacks the `billing:read` scope, and the dashboard is signed out; Workers Free eligibility and current usage are unverified.
- The account has no workers.dev subdomain. Cloudflare's API directs first-time setup through Workers & Pages in the dashboard.
- The GitHub Actions token, email key, and repository environment/variable values cannot be inspected or managed through the available GitHub connection. The manual preflight must confirm them before deploy.
- No live preview URL exists in this account until the subdomain is set and both Workers are deployed.
