# Nexus foundation feature inventory

**Baseline:** `codex/cloudflare-recovery-2026-11` at `f676d253d9dda2ff9e165a19c6e278df54c2a13a`
**Integration branch:** `feature/nexus-foundation`
**Recorded refs:** [`branch-preservation-manifest.md`](./branch-preservation-manifest.md)

## Branch preservation and integration decisions

All 55 remote branches present at the start of this work are recorded with their full tip SHAs. Their remote refs and history were left unchanged. The integration branch starts from the recovered Cloudflare staging candidate because it already contains the API, D1 schema, and user-facing planning work. The feature branches below were reviewed as independent sources; none was merged wholesale.

| Workstream | Source found | Decision |
|---|---|---|
| Core recovery and staging | `codex/cloudflare-recovery-2026-11` | Use as foundation. It has the current D1-backed Worker API, email-link auth, core UI, maps and planners. |
| Profiles, Circles, invitations, availability, Golden Window, chat | Recovery branch services, components, API handlers, migrations and integration tests | Retain as integrated. No alternate branch was needed to restore these features. |
| Universal planning | `fix/universal-planner*` history and `fix/universal-planner-direct-exec` | The foundation already contains the real-venue provider, activity registry, route planners and OSM fallback. The older branch also contains older Next/Supabase assumptions; no whole-branch merge. |
| Group activities and pub-crawl venue insertion | `feature/group-crawl-integration` | Current foundation already includes `PubCrawlPlanIntegrated`, nearby venue selection and Cloudflare saved-venue services. The branch's additional saved-venue fields use Supabase-specific writes and were not copied. |
| Activity-to-venue fallback fixes | `debug/activity-venue-root-fix` | Retain its product rule: an unknown activity must not silently become a pub search. The current API-backed provider already has explicit activity mappings and OSM fallbacks. Its old Google/Next route changes are not portable wholesale. |
| Live location UI | `feature/live-location` | Port only the two UI components into `components/nexus/experimental/`; connect them to the already-present Cloudflare API services. The route and entry button are dynamically loaded and hidden unless `NEXT_PUBLIC_NEXUS_LIVE_LOCATION=true`. This flag defaults off. The old branch's database is not used. |
| Live-location later UI | `feature/live-location-window` | Retain as reference only. Its unique SQL migration targets Supabase and is not applied or copied. Current D1 schema already contains live events, locations and presence. |
| Nexus Earth | `feature/nexus-earth-v1` / PR #22 | Keep disabled and unmerged. The standalone page uses a full-screen iframe and scripts/textures from external CDNs (including Three.js r128); there is no asset pinning, chunk isolation, fallback, or proven small-device budget. A local, lazy-loaded scene should be designed for Eclipse rather than shipping that prototype. `NEXT_PUBLIC_NEXUS_EARTH` is reserved and defaults off. |
| Weather | Recovery branch weather service, route, chip and venue scoring | Retain. This is real Open-Meteo-backed data when a supported location/time is provided; `/weather-demo` is only a visual-effects demo and is not the weather provider. |
| Truth/hardening branches | `truth-consolidation-p0`, `fix/p01-group-truth-states`, connectivity and auth fixes | Keep their intent—never turn errors into “empty” success, don't show invented demo state, and don't restore Supabase/OAuth code that conflicts with this Worker auth model. The existing D1 membership checks and non-demo data path remain the source of truth. |
| Build/deployment repairs | Vercel/radix/world-map branches and `codex/nexus-staging-workflow-main` | Keep the tested Vinext Cloudflare build path and current dependency lock. Staging workflow remains manual and is now gated to this integration branch. Production workflows and hosts were not changed. |

## Feature inventory

“Implemented in source” does not mean the signed-in experience has been browser-tested against a user account.

| Capability | Foundation state | Confidence / remaining work |
|---|---|---|
| Email-link authentication | D1/API and React screens are integrated. Challenges expire after 15 minutes and session tokens are opaque. | API typecheck and integration tests pass. Real email receipt and browser verification still require an authorized test mailbox. |
| Profiles and onboarding | Profile and preferences services/screens are integrated. | Source and build verified; user-account journey not browser-tested. |
| Circles and invitations | API, D1 tables, membership checks, hashed invite tokens and app flows are integrated. | API integration test verifies invitation creation, preview and acceptance plus member authorization. Live email delivery and the browser deep-link journey still need staging. |
| Availability | Editor, API validation, timezone support and overnight handling are integrated. | Golden Window integration tests cover saved availability and timezone/overnight cases. Mobile layout still needs device testing. |
| Golden Window | Pure calculation module plus Worker endpoint and reveal UI are integrated. | Existing API tests cover shared, single-member, weekday, overnight, timezone and strict-mode cases. |
| Venue discovery and maps | MapLibre, OpenStreetMap/Overpass, provider fallback, location validation, cached results, venue cards and directions are integrated. | Offline tests cover fallback and invalid-location behavior. Live provider availability/quotas remain unmeasured. |
| Universal planning and group activities | Activity registry, real venue provider, pub-crawl planner, walking/running/cycling/hiking route planners and group activity UI are integrated. | Source/build verified; no signed-in end-to-end browser journey yet. Venue results must remain explicitly real or explicitly empty/error. |
| Group chat | Worker endpoints, WebSocket/Durable Object fanout, membership checks and UI are integrated. | API surface/source/build checked; live browser conversation not exercised. |
| Live location | D1/API services pre-exist; recovered UI is now available only through an opt-in feature flag. A location permission prompt occurs only when a member chooses “Share my live location.” OSM attribution is visible. | **Disabled by default and not runtime-tested.** Enabling requires a security/privacy review and device tests. |
| Nexus Earth / 3D globe | No Earth scene is shipped. A reserved flag stays off. | Deferred to Project Eclipse; no third-party CDN scene is included in the integration branch. |
| Weather integration | Open-Meteo fetcher, weather chip and restrained venue scoring are present. | Local source/build only. Needs real provider check and failure-mode UX review. |
| Uploads | Staging Worker intentionally has no R2 binding and returns `uploads_disabled`. | Not enabled. Do not claim photo/media uploads work in this foundation. |

## Experimental flags

| Flag | Default | Effect |
|---|---:|---|
| `NEXT_PUBLIC_NEXUS_LIVE_LOCATION` | off | When set to the exact value `true` or `1` at build time, reveals a live meetup entry in UUID-backed Circle detail and lazy-loads its UI chunk. It does not grant database access; API authorization remains mandatory. |
| `NEXT_PUBLIC_NEXUS_EARTH` | off | Reserved for a future Earth scene. There is no route/component wired to this flag yet. |

Do not set either variable in a staging build until its feature's review gates are complete. The source does not contain any browser secret in these public build flags.

## Database and API compatibility

No migrations were edited or applied, and no existing database was opened for writes. Current D1 migrations are `0001_initial.sql` through `0005_availability_submission_status.sql`; migration `0002_social_live.sql` defines live event, live location, presence, notification and social tables. The ported live-location UI uses the existing `/v1/circles/:id/live-events`, `/v1/live-events/:id`, `/locations`, and `/presence` API paths through `nexusApi`.

No schema migration is needed for this branch's feature flags, lazy UI chunk, map attribution or bug fixes. A future Earth rendering scene also needs no user-data schema by itself. Any requirement to persist Earth places, user-created routes or live-location retention changes must be separately designed, migration-reviewed and backed up before a migration is considered.

The D1 integration tests use isolated local SQLite test state. They do not target Cloudflare D1. The Cloudflare databases remain unchanged.

## Project Eclipse architecture investigation

- Three.js is MIT licensed and can be used without a runtime license fee. React Three Fiber is a React renderer for Three.js. The current app already uses React 19, but does not depend on Three.js or R3F; this foundation intentionally adds neither dependency yet. Check peer compatibility and bundle impact when Eclipse starts. [Three.js license](https://threejs.org/license/) and [React Three Fiber introduction](https://r3f.docs.pmnd.rs/getting-started/introduction)
- Keep each scene in its own lazy client chunk, separate from authentication, Circles, maps and scheduling. Keep real controls as DOM elements outside the canvas and preserve the current UI when WebGL is unavailable.
- R3F documents explicit performance scaling and an `invalidate` path for demand-driven rendering. Use demand rendering for idle scenes and adaptive pixel ratio/quality under load rather than continuously repainting a decorative background. [R3F performance scaling](https://r3f.docs.pmnd.rs/advanced/scaling-performance) and [Canvas render loop](https://r3f.docs.pmnd.rs/api/canvas)
- Dispose of GPU textures, materials, geometries and render targets when a scene unmounts. The Three.js docs assign this cleanup to the app; this is a required acceptance check for route transitions. [Three.js cleanup](https://threejs.org/manual/pages/cleanup.html) and [resource disposal](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)
- Use a static CSS/2D fallback, honor reduced-motion preference, pause or lower work while hidden, and provide a pause control. Mobile quality should adapt by hardware and frame-time measurements, not user-agent guesses.
- Share one scene lifecycle for the 3D Earth and 3D Circle/GW motifs. Don't run a 3D globe and MapLibre's WebGL map at full quality simultaneously on mobile. Test route transitions, context loss, battery use, and screen-reader/keyboard access before enabling the feature flag.

The baseline Vinext build reports large current `world-screen` and MapLibre chunks (about 393 kB and 949 kB uncompressed server chunk estimates). Eclipse should keep its new 3D chunk separate and budget client transfer cost explicitly.

## Verification results

All commands below ran locally against isolated working files and test databases; nothing was deployed and no remote D1 database was modified.

| Check | Result |
|---|---|
| API TypeScript check | Pass (`workers/nexus-api`, `tsc --noEmit`) |
| API automated tests | Pass, 9/9. Includes authenticated profile, invite, Circle membership, saved availability, Golden Window and private-chat checks. Live-event API behavior is not covered by this suite. |
| Frontend automated tests | Pass, 29/29. Includes provider fallback, venue validation, real-data behavior and the new feature-flag default/enabling behavior. |
| Workspace library TypeScript project references | Pass (`pnpm run typecheck:libs`) |
| Frontend lint | Pass with 0 errors and 20 warnings. Warnings are unused symbols and hook dependency warnings in existing product components; none are in the newly ported live-event components. |
| Next production build | Pass. Routes include authentication, invitations, maps/places and weather demo. |
| Vinext Cloudflare build | Pass on the existing staging deployment build path. It reports large existing map/world chunks and bundler source-map/dynamic-import warnings. |
| Signed-in browser journeys, actual email delivery, live location, weather provider and external map providers | Not tested in this local run. |

The live-location UI is compile-checked only. The API source has Circle/event-member authorization, a live-window gate, opt-in sharing flag, coordinate validation and rate limiting, but this work did not exercise those routes with tests or a browser. Keep the flag off until dedicated live-event API tests and privacy/device checks are added.

## Remaining engineering work

- Add isolated integration tests for live-event creation, member-only reads, host-only actions, opt-in location sharing, event window transitions, rate limiting and cleanup/retention. Current API test coverage does not establish those controls end to end.
- Test auth email receipt, invitation deep links, all planner flows, chat realtime, live weather/provider failures and mobile layouts using a disposable staging identity after deployment approval.
- Review the 20 frontend lint warnings, especially stale hook dependencies, before broad UI changes.
- Measure current mobile map/GPU behavior. The existing MapLibre/world bundles are already large, so Project Eclipse scenes need strict lazy-loading, adaptive quality and reduced-motion gates.
- Confirm staging secrets, sender configuration, Worker bindings and Cloudflare Free usage in the workflow preflight immediately before any approved staging deployment.
