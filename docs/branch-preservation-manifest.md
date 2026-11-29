# Branch preservation manifest

**Captured:** 29 November 2026
**Repository:** `jr4547279-max/nexus-premium-ui`
**Baseline used for branch comparison:** `codex/cloudflare-recovery-2026-11` (`f676d253d9dda2ff9e165a19c6e278df54c2a13a`).
**Scope:** GitHub remote branch refs. No existing ref was changed or deleted. This manifest records each branch tip SHA, its tip subject, and branch-specific paths relative to its merge base with the baseline.

Branches recorded: **55**.

| Branch | Tip SHA | Unique commits vs baseline | Baseline-only commits | Tip subject | Paths changed after merge base |
|---|---|---:|---:|---|---|
| `checkpoint/before-factory-changes` | `b9373bce30c3900ee9042a2e19b6ee61fbd359a4` | 0 | 316 | Refactor group chat component logic | — |
| `codex/cloudflare-recovery-2026-11` | `f676d253d9dda2ff9e165a19c6e278df54c2a13a` | 0 | 0 | Improve Nexus venue discovery experience | — |
| `codex/nexus-staging-workflow-main` | `df145c81ea3843ebf2101cf5137623ac1ffd1674` | 2 | 24 | Update workflow with Resend test-mode preflight | `.github/workflows/nexus-staging.yml` |
| `debug/activity-venue-root-fix` | `3035a1c714323d84b5ce9d0f53c59c66545e696e` | 8 | 48 | remove unrelated pub fallbacks from activity OSM mapping | `nexus-premium-ui/app/nx/places/osm/route.ts`, `nexus-premium-ui/app/nx/places/route.ts`, `nexus-premium-ui/lib/nexus-ai-intent.ts`, `nexus-premium-ui/lib/planners/providers/real-venue-provider.ts`, `nexus-premium-ui/lib/planners/providers/venue-provider.ts` |
| `deploy-auth-fix` | `0ea80ed247ffe15b8c579e7c510bf9b16e7c7053` | 0 | 220 | chore: trigger production auth deployment | — |
| `experiment/social-planning-rethink` | `3d5e2ee2482eac8cc68e79bcecbf830b7ae52c30` | 0 | 297 | Harden Supabase OAuth callback against duplicate PKCE callbacks | — |
| `feature/group-crawl-integration` | `c4a7c6db086e4bf1301e7f87409db88619c973c3` | 19 | 130 | fix: scope nearby crawl action to venue cards | `.github/workflows/cleanup-crawl-patch.yml`, `.github/workflows/final-verify.yml`, `.github/workflows/fix-crawl-scope.yml`, `.github/workflows/fix-nearby-handler.yml`, `.github/workflows/patch-nearby-crawl.yml`, `.github/workflows/verify-current-crawl.yml`, `nexus-premium-ui/components/nexus/activity-plan-card.tsx`, `nexus-premium-ui/components/nexus/group-location-section.tsx`, `nexus-premium-ui/components/nexus/pub-crawl-plan-integrated.tsx`, `nexus-premium-ui/components/nexus/venue-recommendations.tsx`, `nexus-premium-ui/lib/saved-venue-service.ts` |
| `feature/live-location` | `7c280301054aebc19efe05b61b61d4cb4e947090` | 6 | 48 | fix: tighten live map marker types | `nexus-premium-ui/components/nexus/live-event-screen.tsx`, `nexus-premium-ui/components/nexus/live-location-map.tsx`, `nexus-premium-ui/components/nexus/nexus-app.tsx` |
| `feature/live-location-window` | `c667fa7a744590e9d2e43137c0134be193ec6527` | 15 | 48 | fix: type live location member display names | `nexus-premium-ui/components/nexus/group-detail.tsx`, `nexus-premium-ui/components/nexus/live-location-window.tsx`, `supabase/migrations/007_live_location_realtime.sql` |
| `feature/nexus-earth-v1` | `66dfc5f1e12eb0dbf12ae28f66e1fcfc5367081f` | 2 | 33 | feat(earth): add cinematic 3D Earth | `app/earth/page.tsx`, `public/nexus-earth.html` |
| `fix/activity-planner-server-provider` | `0f736295ff41a4e24703c1bc81a5cecb45f0fd24` | 0 | 47 | fix: route activity planners through server-side venue proxy | — |
| `fix/connectivity-integration` | `b2301baa31e2c3b3cb08d996145339472ed64720` | 14 | 236 | fix(activity): handle custom picker results safely | `nexus-premium-ui/app/auth/callback/page.tsx`, `nexus-premium-ui/app/dev-login/page.tsx`, `nexus-premium-ui/components/nexus/activity-picker.tsx`, `nexus-premium-ui/components/nexus/activity-screen.tsx`, `nexus-premium-ui/components/nexus/golden-window-reveal.tsx`, `nexus-premium-ui/components/nexus/groups-screen.tsx`, `nexus-premium-ui/components/nexus/nexus-app.tsx`, `nexus-premium-ui/components/nexus/social-home.tsx`, `nexus-premium-ui/lib/auth-context.tsx`, `nexus-premium-ui/lib/group-service.ts`, `nexus-premium-ui/lib/mock-data.ts`, `nexus-premium-ui/lib/planners/providers/venue-provider.ts`, `nexus-premium-ui/lib/planners/registry.ts`, `nexus-premium-ui/lib/use-groups.ts` |
| `fix/google-oauth-browser-flow` | `8cd892286831d79cc67133177044f93f583526fc` | 0 | 132 | fix: return Google OAuth directly to browser origin | — |
| `fix/group-chat-addons-v2` | `e6f5d526372f75bb8553c8eebbfd31bf7d7652e7` | 0 | 293 | Stabilise group chat add-ons | — |
| `fix/p01-group-truth-states` | `90a084be03a486511aa804840a41292330a2cd8e` | 3 | 236 | fix(groups): render loading empty and error states | `nexus-premium-ui/components/nexus/groups-screen.tsx`, `nexus-premium-ui/lib/group-service.ts`, `nexus-premium-ui/lib/use-groups.ts` |
| `fix/trigger-world-map-deploy` | `8a18ba79ffa1161df73194a1c39be21b716c9b4b` | 0 | 180 | chore: trigger World map deployment | — |
| `fix/universal-planner` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-action` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-build` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-direct` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-direct-exec` | `9e08e9b9ca13a2c26e9a3f456b42ae13e2f6a702` | 7 | 276 | fix(availability): refresh group planner after save | `nexus-premium-ui/components/nexus/availability-editor.tsx`, `nexus-premium-ui/lib/planners/providers/universal-osm-venue-provider.ts`, `nexus-premium-ui/lib/planners/pub-crawl-planner-v2.ts`, `nexus-premium-ui/lib/planners/registry.ts`, `nexus-premium-ui/lib/planners/universal-venue-planner.ts` |
| `fix/universal-planner-final` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-final-patch` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-final-patch2` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-exec` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-final` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-final2` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-live` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-live2` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-run` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-flow-run2` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-now` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-now2` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-patch` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-patch-exec` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/universal-planner-ship` | `09946918ae0280c0f1331f132337b5045b70b78f` | 0 | 276 | fix(vercel): configure nested Next.js app output directory | — |
| `fix/vercel-frozen-lockfile-radix` | `bdaf6cea63555abb5cd7416288cee6ab9c91b2ba` | 1 | 168 | fix: align Radix manifest with frozen lockfile | `nexus-premium-ui/package.json` |
| `fix/vercel-radix-install` | `838cd71ae5439cb35d2cd76dd894c6e8a6c38327` | 1 | 169 | fix: use valid Radix collapsible version for Vercel install | `nexus-premium-ui/package.json` |
| `fix/world-map-production-worker` | `96a3e385e9e437d0381c06b4a3ab97559c79b3f6` | 0 | 173 | fix: expose MapLibre worker from static output | — |
| `fix/world-map-worker-path` | `5c3367574fab89e7fd72ed024f5510c87d8ea5bd` | 1 | 187 | fix: make MapLibre worker output path independent of cwd | `nexus-premium-ui/scripts/copy-maplibre-worker.mjs` |
| `fix/world-map-worker-root-public` | `1d26582cc720e4e570f8269e3d513bf096ca332e` | 0 | 183 | fix: serve MapLibre worker from Vercel root public | — |
| `main` | `624bee7f128abdefa9ac7766155840b4d2b8c3b3` | 1 | 24 | Add manual Nexus staging workflow entrypoint | `.github/workflows/nexus-staging.yml` |
| `nexus-production-consolidation` | `955e8c2cb40646d5d50c532f9e55ac779971d5bf` | 0 | 38 | fix: remove duplicate planner properties and preserve profile/photo fixes | — |
| `nexus-stage1-truth-p01` | `93fd6f0dd074394217d826c1edfb1a21b94354bd` | 1 | 236 | fix(groups): preserve list errors instead of returning empty data | `nexus-premium-ui/lib/group-service.ts` |
| `nova/production-stability` | `1107e0848c5c023141e73e4311f73f5f1e0ec921` | 2 | 204 | Fix MapLibre 6 world map initialization | `nexus-premium-ui/app/layout.tsx`, `nexus-premium-ui/components/nexus/world-map.tsx` |
| `nova/world-live-fix` | `0e8a952b7e181bbc9f263c9cf89188cd1dbd3daa` | 1 | 185 | chore: trigger World verification deployment | `.deploy-marker` |
| `recovery/original-nexus-2026-10` | `8337cef557a99a9af2b557e67527e8c7e282d367` | 1 | 24 | Document original Nexus recovery and verification gates | `RECOVERY_PLAN.md` |
| `truth-consolidation-p0` | `ba456ab1febdc8dd3fa093265fc209ead96bdb0e` | 9 | 236 | chore: remove accidental placeholder file | `nexus-premium-ui/app/dev-login/page.tsx`, `nexus-premium-ui/components/nexus/activity-screen.tsx`, `nexus-premium-ui/components/nexus/golden-window-reveal.tsx`, `nexus-premium-ui/components/nexus/groups-screen.tsx`, `nexus-premium-ui/components/nexus/nexus-app.tsx`, `nexus-premium-ui/components/nexus/social-home.tsx`, `nexus-premium-ui/lib/group-service.ts`, `nexus-premium-ui/lib/mock-data.ts`, `nexus-premium-ui/lib/use-groups.ts` |
| `v0/jayrussell221-1460-09f734ed` | `2706943e1e09b2baaac1630b1ecd8ed13344b0be` | 0 | 488 | Add user profile persistence and onboarding data saving | — |
| `v0/jayrussell221-1460-6d4cc926` | `2706943e1e09b2baaac1630b1ecd8ed13344b0be` | 0 | 488 | Add user profile persistence and onboarding data saving | — |
| `v0/jayrussell221-1460-d3867d96` | `b3e8d8000d89cbcc783d1739d2e48fe568b2de30` | 0 | 524 | Add README.md | — |
| `v0/jayrusss98-8418-00449775` | `1a54976dc166c90225eb1fdb7d7123ec8a42e424` | 0 | 487 | Fix git author email | — |
| `v0/jayrusss98-8418-e04ecc1a` | `2706943e1e09b2baaac1630b1ecd8ed13344b0be` | 0 | 488 | Add user profile persistence and onboarding data saving | — |
| `work` | `648c40859f5cec42c65076d6435d6b9b89b0ed7e` | 26 | 48 | chore: redeploy Nexus Premium preview with Supabase | `.deploy-trigger`, `.github/workflows/nexus-build.yml`, `nexus-premium-ui/app/nx/places/osm/route.ts`, `nexus-premium-ui/app/nx/places/route.ts`, `nexus-premium-ui/app/nx/planner/route.ts`, `nexus-premium-ui/app/profile/page.tsx`, `nexus-premium-ui/components/nexus/activity-plan-card.tsx`, `nexus-premium-ui/components/nexus/availability-editor.tsx`, `nexus-premium-ui/components/nexus/nexus-app.tsx`, `nexus-premium-ui/components/nexus/profile-screen.tsx`, `nexus-premium-ui/components/nexus/single-venue-plan.tsx`, `nexus-premium-ui/eslint.config.mjs`, `nexus-premium-ui/lib/activities/venue-search.ts`, `nexus-premium-ui/lib/planners/planner-engine.ts`, `nexus-premium-ui/lib/planners/providers/openstreetmap-venue-provider.ts`, `nexus-premium-ui/lib/planners/providers/real-venue-provider.ts`, `nexus-premium-ui/lib/planners/providers/venue-provider.ts`, `nexus-premium-ui/lib/planners/single-venue-planner.ts`, `nexus-premium-ui/lib/planning-intent-service.ts`, `nexus-premium-ui/supabase/availability_intent.sql` |
