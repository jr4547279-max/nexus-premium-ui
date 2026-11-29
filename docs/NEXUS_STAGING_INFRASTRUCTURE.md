# Nexus staging infrastructure register

**Status: database provisioned; API Worker and foundation frontend deployment are blocked on GitHub deployment credentials and email setup.**

Last checked: 2026-11-29. This register excludes secret values. Cloudflare identity and resources were checked with the connected API; Free-plan status is based on the owner’s direct dashboard observation because this API connection lacks billing read access.

## Target and current state

| Item | Registered value | State |
| --- | --- | --- |
| Cloudflare account | `df3a08e3d935460d16bd334cc3548b26` (`…8b26`) | API-verified selected account |
| Cloudflare plan | Workers Free; dashboard showed 100,000 daily requests | Owner observed in dashboard; billing API is not readable by this connection |
| workers.dev subdomain | `jr4547279.workers.dev` | API-verified |
| Existing frontend Worker | `nexus-web-dev` | API inventory confirms it exists; owner reports it currently serves temporary Hello World code |
| Current preview URL | `https://nexus-web-dev.jr4547279.workers.dev` | Owner supplied; temporary Hello World deployment, not the Nexus app |
| API Worker | `nexus-api-dev` | Not yet created |
| D1 database | `nexus-app-dev` | Created in EU jurisdiction (`EEUR` primary); no historical/user data migrated |
| D1 database ID | `6883e6dd-b4ed-46cd-bbf2-e4f1612cb235` | API-verified |
| D1 schema | Six migrations, 27 application tables | Verified by read-only SQL inspection; SQLite lists 30 tables including Cloudflare/internal metadata; no application data inserted |
| Durable Objects | `CircleRoom` SQLite class | Not yet provisioned; created by API Worker deployment migration |
| GitHub source | `jr4547279-max/nexus-premium-ui`, `feature/nexus-foundation` | Branch is the manual staging target; deployment workflow is workflow-dispatch only |
| Intended commit | Updated staging-account config and register | Must record exact SHA after the changes are committed/pushed |
| Deployed foundation commit | None | Current frontend still has temporary Hello World; API Worker is absent |

## Environment configuration

The frontend config pins `nexus-web-dev` to the selected account and binds the service name `nexus-api-dev`. API config pins `nexus-api-dev` to the selected account and exact D1 ID above; API direct `workers.dev` exposure and uploads remain disabled. `APP_ORIGIN` and `PUBLIC_APP_URL` use the current preview origin. Experimental live-location stays disabled unless explicitly enabled; new live events require member-level consent and migration clears prior location rows.

Authentication is production-mode email magic-link authentication. The API needs an email-provider send key and sender address as Worker secrets. Neither has been installed. A Nexus-only Resend key and safe sender configuration are mandatory; do not reuse NumerVault credentials. Resend test sender restrictions do not support general two-recipient testing.

## Manual deployment requirements

The GitHub Actions workflow `.github/workflows/nexus-staging.yml` supports only manual `workflow_dispatch` on `feature/nexus-foundation`; default operation is read-only `preflight`. Before dispatching `deploy`, the repository must have a scoped Cloudflare API token and the required Nexus-only Resend secret, sender/configuration variables, Free-plan/usage confirmations, and Worker permission confirmations. The connected GitHub tool cannot inspect or set encrypted secrets, repository variables, or dispatch the workflow, so their state is unknown and deployment is currently blocked.

Once configured, run preflight first. It builds, tests, dry-runs and checks the exact account/resource targets. Then manually dispatch `deploy`; it applies migrations only to this new Nexus database, deploys only `nexus-api-dev` and the existing `nexus-web-dev`, installs only Nexus email secrets, and verifies the public frontend health route. No automated deployment trigger is configured.

## Free-tier controls

The dashboard observation confirms the Workers Free daily request allowance displayed as 100,000. The API could not independently read billing/subscription state. Keep all services on Cloudflare Free, review actual usage in the dashboard before each deploy, and stop if Cloudflare requests an upgrade or paid service. No paid plan, trial, custom domain, R2, or production resource is configured.

## Rollback

The frontend Worker currently has only the owner-reported temporary Hello World deployment. Before the first Nexus deploy, record its Cloudflare deployment version as rollback target. For a failed release, use Workers & Pages → the affected Worker → Deployments → rollback to its prior successful version; restore both Workers to their recorded versions, then verify the frontend and API health checks. Do not delete the D1 database. Schema rollback is forward-only: do not reverse migrations or modify the database manually; prepare a corrective migration if required.

## Current blockers

- GitHub’s Nexus-specific Cloudflare token, Resend key, repository/environment variables, and protected-environment state are not visible through the connected GitHub tool.
- Production-mode authentication cannot send email until a Nexus-only provider key and sender are configured.
- The existing frontend Worker still serves temporary Hello World; the API Worker and its SQLite Durable Object class are not deployed.
- Cloudflare Free status is owner-observed in the dashboard, not independently confirmed through billing API scope.

No production deployment, historical-data migration, unrelated Cloudflare resource change, or paid service has been made.
