# Changelog

## 2026-12-01 — Landing page engagement + auth UX redesign + password reset flow

- **Home page rebuilt for engagement** (logged-out landing): six advantage cards (spaced repetition, 32 interactive scenarios, whiteboard + validated diagrams, cross-device progress, AI-assisted review, interview realism), four use-case cards (system design, backend/platform, AI engineering, company-specific prep) and a **plans section** — Free card ($0/forever, full catalog + scenarios + sync, CTA to register) and Premium card marked **coming soon** (AI answer critique, follow-up drills, private content). Closing CTA section. New `home-*`/`plan-*` CSS in the design system.
- **Login/register redesigned**: split auth-shell layout — form card left, brand panel right (value bullets, gradient glow, hidden on mobile). Password visibility toggle on both, password strength meter on register (length/case/digit/symbol scoring), success banner on login after a completed reset, improved error copy.
- **Password reset implemented end-to-end**: the service layer already carried the full secure flow (single-use hashed tokens, 1h expiry, all sessions revoked on reset, anti-enumeration 202s) — what was missing shipped now: `/forgot-password` page (request, non-committal done state), `/reset-password` page (token from query string, double-entry confirmation, invalid-link states), forgot-password link on login, and the reset email upgraded from bare token text to a proper HTML email with a click-through link built from `APP_BASE_URL`. The e2e suite already covered the endpoints (E2-S5) and passes unchanged.
- Verified headless: home renders 10 content cards + 2 plan cards with correct badges, login shell + forgot link + eye toggle present, forgot-password submits to the done state with token created in mongo, reset page rejects tokenless/invalid tokens correctly and renders the form, register strength meter live.


## 2026-12-01 — Deploy documentation

- **`docs/deploy.md`**: consolidated production deploy guide — the two deployment targets disambiguated (GitHub Pages static app from `main` vs SaaS platform from `saas-platform`), edge-chain architecture map with fixed-IP trust model, VPS prerequisites, first-deploy walkthrough (secrets, build/boot, host-based seeding with mongo temporarily exposed, verification), content pipeline (markdown → build scripts → committed catalogs → seed; archify/remotion assets baked into the web image), standard update workflow vs dev-only hot-patch (the 3-layer copy + restart rule), operations quick reference pointing at runbooks/launch-checklist, post-deploy content regression verification, and current-state caveats (branch strategy, expected seed counts, optional integrations). Facts validated against the live compose files, nginx templates, Dockerfiles, and seed script env contracts — including the `/api/health` edge mapping and the correct Stripe webhook path `/api/webhooks/stripe`.


## 2026-12-01 — Server-side progress persistence + markdown/mermaid rendering + YouTube viewer

- **All progress now persists server-side in MongoDB** — cross-device progress for every interaction. New `progress` module in the API: `UserProgress` schema (userId+tenantId+kind+key compound-unique), `GET /me/progress` + `PUT /me/progress/:kind/:key` endpoints. Kinds: `question-done`/`question-status` (topic Q&A status, previously localStorage-only PROGRESS_KEY/STATUS_KEY), `scenario-done` (design scenario completion), `scenario-checklist` (checklist ticks — previously never persisted), `whiteboard` (Excalidraw scenes per scenario). Client sync layer in the web app: localStorage remains a fast local mirror, writes go up on mutation and server state downsyncs on load — fresh devices restore full progress. The scenario checklist is now user-toggleable (previously auto-derived from step position) and the excalidraw host posts saves to the parent frame, which syncs them server-side with a 500ms debounce.
- **Markdown rendering hardened**: `apps/web/components/markdown.tsx` — react-markdown + remark-gfm replaces the hand-rolled regex renderer for section bodies, enrichment market notes, and scenario problem context. GFM tables/strikethrough/task lists now render correctly by construction.
- **Mermaid diagrams render natively**: ```mermaid code fences in markdown content render as SVG diagrams (client-side mermaid.js, error-tolerant — bad source renders the raw block instead of breaking the page). Verified on database-caching sections 6/7/9.
- **YouTube viewer**: youtube.com/watch/youtu.be links in markdown content render as a click-to-load facade (thumbnail + play button) that swaps into a youtube-nocookie iframe embed — no tracking cookies until the user chooses to watch. Verified on the foundations topic (7 videos).
- Verified headless end-to-end: mermaid SVG render, facade→iframe click-through, question progress round-trip through `/api/me/progress` (0→1 entries on mark-complete), checklist toggle persisted server-side, whiteboard downsync restoring a server-seeded scene into a clean localStorage. New e2e suite `progress.e2e.spec.ts` covers auth, cross-user isolation, upsert idempotency, kind/key validation and payload caps (7/7).


## 2026-12-01 — Deep problem context panel + spreadsheet visibility repair + duplicate purge

- **Retractable deep-context panel** in the design lab: every one of the 32 scenarios now carries a `problemContext` markdown document — what the system really is (real-world anchors), the scale numbers that shape it, why it is genuinely hard, what the interviewer is really testing, and where weak answers fail. Rendered as a collapsed-by-default retractable panel above the canvas (chevron toggle, `renderMarkdown` reuse), present on every scenario. Schema extended end-to-end: mongoose prop, zod contract on both write lanes (max 8k chars), canonical importer passthrough, `loadScenarios` mapping.
- **Spreadsheet visibility repair**: audit confirmed the full spreadsheet was always imported (L0: 17/17 concepts, L1-L4: 20/20 scenarios, L5: 6/6 simulation sections) — the gap was surfacing, not data. Three bugs fixed: (1) foundations/simulation topics carried category `System Design` which mapped to no track — re-categorized to `design` in mongo + importer; (2) the study app filtered out any topic with zero questions, making section-only topics invisible regardless of routing — filter now admits content-bearing topics; (3) the System design roadmap track predated the spreadsheet — rewritten to mirror the real path: Level 0 Foundations → scaling primitives → Level 1 core (5) → Level 2 user-facing (5) → Level 3 infra (4) → Level 4 staff (6) → Level 5 interview simulation. Canonical levels backfilled for url-shortener (L1), news-feed and chat-system (L2).
- **macOS duplicate purge**: 168 Finder duplicate artifacts deleted (18 were accidentally tracked — the long-pending cleanup), gitignore patterns added so `foo 2.ts`-style files can never enter the index again.
- **Branching**: work pushed to `origin/saas-platform` — `main` untouched so the live GitHub Pages site is unaffected.
- Verified headless: panel expands to 5 structured sections and re-collapses on payment-system; API suite 39/39.

## 2026-12-01 — P8: outline → interactive graduation — all 17 outlines graduated, zero remain

- Authored full interactive geometry for all 15 remaining outline scenarios in the canonical `data/system-design-scenes.json` (L1: api-gateway, cache-system · L2: file-storage-system, search-system, video-streaming-platform · L3: distributed-locking-system, distributed-queue, feature-flag-system, logging-metrics-system · L4: cloud-object-store-s3, global-analytics-platform, google-docs-real-time-collaboration, payment-system, recommendation-system, uber). Each carries the complete shape: 11-12 nodes across 5 progressive steps, edges with per-step reveal, staff-level step narratives written to the interview-arc bar (quantify first, name the hard part, honest trade-offs), 7-item checklist, per-step focus, plus level/keyConcepts/references merged from the original outline metadata.
- `tools/layer_scenes.py`: deterministic layered-position materializer — computes x/y from step rank + barycentric ordering for scenarios authored without coordinates and writes them back into the canonical file, so positions are curated data rather than per-render computation.
- Canonical importer re-run: **32 graduated, 0 skipped — mongo now shows 32 interactive / 0 outline**. Focus indexing fixed to the canvas convention (step-1 focus must be a node visible from step 0); validation enforces it via `validate_study_platform.py`.
- Archify batch: 32/32 artifacts finalized through the full gate chain. Operational lesson recorded: concurrent `finalize` invocations corrupt each other through hidden delivery locks (`.archify-delivery-lock.json`, `.archify-delivery-<rand>/` temp dirs) — batches must run strictly serially, and stale locks are recoverable reproducible state.
- Remotion batch: `video/src/Root.jsx` now registers a `ScenarioRecap-<id>` composition per canonical scenario automatically — rendering any scenario is one CLI invocation, no hand authoring. Rendered recap videos for all 15 graduated scenarios (~1.5MB each) into `apps/web/public/media/scenarios/` and wired `media.mp4`/`compositionId` through the admin lane in batch (16/16 including the P7 pilot).
- Seed acceptance test corrected to derive the scenario count from the canonical catalog instead of a hardcoded 17 — the count grows by design as scenarios graduate. Suite back to 39/39.
- Deploy note: the web container must receive all three layers — standalone server output, `.next/static` chunks, and `public` assets — per the Dockerfile layout; copying public assets alone leaves a stale client bundle that silently drops data fields.

## 2026-12-01 — P7: Remotion scenario recap pilot + replace-vs-complement decision

- `video/src/ScenarioRecap.jsx`: data-driven recap composition — a pure function of the scenario JSON (nodes/edges/steps/checklist imported from the canonical `data/system-design-scenes.json`), so video and canvas can never diverge. Branded intro → per-step scenes with progressive architecture reveal in the canvas's own viewBox geometry → close with the checklist. 1280×720 30fps h264, ~21s per 5-step scenario, ~1.2MB.
- Pilot rendered for scaling-path (`video/output/scaling-path.mp4` → `apps/web/public/media/scenarios/`), wired into the catalog through the admin lane (`media.mp4` + `compositionId`). `MediaPanel` in the design lab renders a collapsed "Watch the motion recap" toggle when `scenario.media.mp4` exists; scenarios without media render nothing.
- Data-path bug fixed: `loadScenarios` mapped fields explicitly and dropped `media` — the mapper now passes it through.
- Decision documented in `video/README.md` with the evidence table: **video complements, never replaces** — canvas is active exploration, Archify is static reference, video is passive priming/recap; all three share one canonical data source so maintaining them costs no synchronization. Render runbook included (5 steps from geometry to wired catalog entry).
- Headless verification: toggle renders on scaling-path, video element loads the mp4 (readyState 4, 20.8s duration, frames decode on seek), absent on scenarios without media, zero page errors.

## 2026-12-01 — P6: animated canvas — designed-to-scale technique, zero dependencies

- `DesignCanvas` gains motion faithful to the designed-to-scale reference analysis, implemented with zero new dependencies: SMIL `animateMotion` for edge packets (exact edge-path following, no rAF bookkeeping), CSS keyframes for node/edge step entrances and the active-node halo pulse.
- Packet density/speed is data-driven: active-step edges run denser and faster (3-4 packets, 2.6s), inactive visible edges keep a slow ambient flow (1-2 packets, 7s) so the canvas feels alive at rest. Optional `edges[].traffic` ('low'|'med'|'high') adjusts per-edge density — backward compatible, zod-extended on the write lanes.
- Step transitions: nodes entering at the current step mount with a scale/fade keyframe entrance (`transform-box: fill-box`), edges fade in — re-navigating backward/forward replays entrances naturally through React mount semantics.
- Accessibility gate: `prefers-reduced-motion` is enforced in both layers — packets and halos are not rendered at all (SMIL is not CSS-controllable) via a `useReducedMotion` matchMedia hook, and keyframe effects are additionally neutralized in CSS.
- Headless verification: scaling-path packets move end-to-end (position deltas confirmed); entrance classes follow step navigation; **61 fps with 18 nodes / 25 edges / 35 concurrent packets** on food-delivery-platform (no jank); reduced-motion emulation renders zero packets with content intact; zero page errors.

## 2026-12-01 — P5: topic enrichment — sourced market context

- Schema: optional `enrichment` on topics (marketNotes markdown, references min-1/max-30 with optional accessedAt, enrichedAt, source manual|agent, modelVersion) — mongoose prop + zod contract on both write lanes. The sourcing bar is structural: references requires at least one entry, unsourced payloads are 422 in any lane.
- Write paths: enrichment flows through the existing admin/integration/personal PATCH lanes unchanged — absent keys are never wiped (P2 strip fix), reseeds are safe because seed data never carries the key.
- UI: `◈ · Market context` virtual section appended to the Content-mode section nav when enrichment exists — renders marketNotes markdown, provenance badge (agent-researched/manual + model version), last-updated date, and sources list with accessed dates. Section index clamping (hash parse, keyboard nav, prop clamp) extended for the virtual section.
- Production recipe documented in `docs/saas/content-integration.md` ("Topic enrichment recipe"): agent researches with live sources → strict zod JSON → developer reviews per-claim referencing → lane PATCH → UI verification.
- Pilot applied to `system-design` through the real admin lane: 6 primary sources (HackerRank platform statistics, Google/Netflix interviewer interviews, Monzo and CZI employer guides, market sizing). Headless-verified rendering: nav entry, badge, date, claims, source links, zero page errors.
- Tests: content-api e2e gains the P5 block (unsourced/empty/malformed 422s + valid roundtrip through the catalog detail endpoint) — suite 39/39.

## 2026-12-01 — P4: deterministic Archify generator for scenario artifacts

- Rewrote `tools/build_design_archify.py` from a candidate emitter into the full deterministic pipeline: canonical scenes (`data/system-design-scenes.json`) → archify architecture candidates → `finalize` gate chain (validate → deliver → strict check → browser-check) per scenario → sync into `apps/web/public/diagrams/`. Batch mode skips geometry-less scenarios with a report line (ready for P8 outlines); `--scenario <id>` and `--candidates-only` modes; archify CLI resolved via `ARCHIFY_BIN` or the user-level skill install.
- Layout contract implemented per the plan: curated override wins (nodes with hand-placed x/y keep them — the artifact now mirrors the interactive canvas the learner uses), layered-by-step fallback fills missing coordinates (rank = first-appearance step, one barycentric pass over earlier-rank edges, input order as stable tiebreak).
- Positions scaled uniformly by 1.45 into archify geometry: the interactive canvas packs nodes tighter than archify's ~160×60 component boxes (food-delivery failed showcase validation with raw positions: 8px component gaps, label-route collisions). Uniform scaling preserves the curated shape exactly while satisfying clearance constraints.
- Determinism verified: all 17 candidates byte-identical across runs; HTML artifacts byte-identical across finalize runs. Full batch: 17/17 finalized through browser-check, 0 failed. Visual inspection of load-balancing and food-delivery-platform confirms faithful, readable layouts.
- Stale evidence receipts from the previous manual generation were removed (untracked, gitignored, regenerated by the pipeline); `.archify/` working dirs remain ignored, `archify/` candidates stay committed for reproducibility.

## 2026-12-01 — P3: /platform meta series — the platform taught as a case study

- Five GLOBAL topics seeded with `category: 'platform'` via the new idempotent importer `apps/api/src/seed/import-platform-topics.ts` (`npm run import:platform`): platform-architecture (edge chain), platform-content-lanes (scopes/tenancy/lanes), platform-recall-loop (server-authoritative scheduling, sha256 keys), platform-visual-pipeline (artifact convention, graceful absence), platform-auth-shape (rotation/CSRF/scopes/promotion). 5 questions + 3 sections each, grounded in repo evidence.
- Web: `groupName` maps `platform` → "The platform"; track added to TRACK_ORDER/TRACK_INFO with a three-stage ROADMAPS entry; "Platform" nav entry in the study-app topbar routing to `#/track/the-platform`.
- Sensitivity gate held by construction: no env values, credentials, internal IPs, rate-limit parameters, or docker-internal hostnames in student-facing text; compose service names and ADR titles only. Post-render scan of the topic surface confirmed clean.
- Headless docker verification: nav entry present; "The platform roadmap" renders 3 stages / 5 node labels; platform topics render through the existing learn view; rail shows the group with 5 items; home shows the track card; zero page errors.

## 2026-12-01 — P2: scenario write surface (integration API + studio UI)

### API

- Added zod contracts `scenarioInputSchema` / `scenarioPatchSchema` (`content-validation.ts`): kebab slugs, title 2..200, keyConcepts max 30, level 0..5, references/maturity/media, and cross-field geometry validation (edge endpoints must reference existing nodes; node/edge `step` indices within `steps` bounds, rejected as 422 "out of bounds").
- New routes: `/api/integration/content/scenarios` (x-api-key, `write` scope, forced PRIVATE), `/api/admin/content/scenarios` (cookie+CSRF, forced GLOBAL), `/api/me/content/scenarios` (cookie+CSRF, PRIVATE). OpenAPI spec updated with `ScenarioInput` schema + paths.
- **Latent zod v4 bug fixed**: `.partial()` materializes `.default()` values for absent keys — a PATCH `{}` parsed to `{steps: [], nodes: [], ...}` and would wipe arrays. All PATCH lanes (scenarios + pre-existing topics) now strip parsed keys absent from the raw body via `parsePatchOr422`. Regression tests cover array survival on trivial PATCH.

### Studio UI

- `/studio/scenarios` — admin-only index of all scenarios (maturity, counts, edit links) + "New scenario" creation flow.
- `/studio/scenarios/[slug]` — editor: metadata form, key concepts, references, and JSON editors for nodes/edges/steps with per-panel 422 error surfacing.
- `StudioLink` in both topbars (study app + design lab), rendered only for ADMIN role; `/studio` already covered by the proxy auth gate.

### Verification

- `apps/api` vitest 38/38 (7 new scenario-write e2e: create/PATCH-replace/geometry revalidation, scope forcing, read-only key 403, revoke 401, admin GLOBAL write, non-admin 403, catalog serving).
- Headless docker verification: studio index renders 32 rows for admin; editor loads rate-limiter (outline) correctly; edit→save roundtrips through the admin lane and lands in `/api/catalog/scenarios` as GLOBAL; Studio link visible in the design lab topbar; zero page errors. Probe edit reverted afterwards.
- Documented the write surface in `docs/saas/content-integration.md` ("Scenario write surface (P2)").

## 2026-12-01 — P0+P1: baseline commits + convention-based 404-graceful diagram panels

### P0 — baseline

- Committed the previously uncommitted working tree as two baseline commits: (a) UX parity port + practice/recall loop + edge chain fixes; (b) scenario schema extension + system-design-path import + automation docs. Validation green before commit: `validate_study_platform.py`, api vitest 31/31, web+api typecheck.

### P1 — archify 404-graceful + convention-based resolution

- Added `apps/web/lib/use-diagram.ts`: session-cached probe of candidate diagram URLs (`fetch` → `r.ok`; Next.js serves the 404 page for missing public files, which an iframe would otherwise embed as visual noise).
- `ArchifyPanel` (design-lab) and the visual-lesson iframe (topic view) now gate `iframe.src` assignment on a positive probe and hide the panel/stage entirely when the artifact is missing.
- Removed the `!isOutline` gate on `ArchifyPanel`: panels resolve purely by convention `/diagrams/system-design-lab-<slug>.html`. Effect: outline scenarios that already have artifacts on disk (rate-limiter, notification-system) now render their Archify reference automatically; the other 15 outlines show nothing.
- Outline scenarios no longer leak key-concept strings into `#focus=` hashes (they never match diagram node ids).
- Documented the convention in `docs/saas/content-integration.md` ("Diagram artifact convention").
- Known data issue found during verification (not introduced here): the sdpath import clobbered interactive geometry for `rate-limiter`/`notification-system` (nodes/edges/steps zeroed by the outline upsert). Restore from seed sources during P8 graduation.
- Headless verification (docker, chromium): interactive scenario renders frame as before; rate-limiter outline resolves `/diagrams/system-design-lab-rate-limiter.html`; payment-system/api-gateway outlines render no archify frame at all; topic visual lesson renders stage + correct iframe; zero page errors.

## 2026-12-01 — Implementation plan for content automation + SD production

- Created `docs/saas/implementation-plan.md`: 9 sequenced phases (P0 baseline commit, P1 archify-404-graceful, P2 scenario write surface with zod contracts + studio UI, P3 /platform meta tab, P4 deterministic Archify generator with layered-by-step layout + curated-override, P5 topic market-research enrichment, P6 animated canvas upgrade replicating the designed-to-scale technique, P7 Remotion per-scenario pilot + replace-vs-complement evaluation, P8 outline-to-interactive graduation of 17 scenarios).
- Analyzed `designed-to-scale.vercel.app` animation technique: zero animation libraries — vanilla JS + SVG + CSS (14 keyframes, 38 transitions, rAF-driven edge packets). Confirmed replicable in the React/SVG canvas without new dependencies.
- Product governance decision recorded: system design scenarios are developer-produced only (engagement quality bar); interview questions/topics may be student-created via the PRIVATE integration lane.

## ## 2026-12-01 — System design path import + lab fixes

- Fixed Archify reference iframe in System Design Lab (missing `ref` on the iframe element — effect never set `src`); verified live with headless browser evidence.
- Fixed Excalidraw whiteboard: root cause was dual React copies (Next-bundled react vs esm.sh importmap react crashing with `useEffect` null). Whiteboard now runs iframe-isolated in `apps/web/public/excalidraw-host.html` using the same esm.sh importmap runtime as the static app; localStorage persistence keys unchanged (same origin).
- Extended `Scenario` schema: `level`, `levelLabel`, `keyConcepts[]`, `references[]`, `maturity` ('outline'|'interactive'), `media` (per-scenario Remotion shape).
- Imported the Challenger System Design Path spreadsheet (snapshot CSVs in `data/system-design-path/`): 20 system design problems at levels 1-4 as outline scenarios (3 merged onto existing interactive scenarios), `system-design-foundations` topic (3 tier sections, 16 references), `system-design-interview-simulation` topic (6 mock briefs). Importer: `apps/api/src/seed/import-system-design-path.ts` (`npm run import:sdpath`).
- System Design Lab UI: outline scenarios render briefing/key-concepts/references + whiteboard without empty canvas; rail sorted interactive-first then by level with L badges.
- Added `docs/saas/content-model-and-automation.md`: collection adequacy analysis, auto-Archify generation architecture, meta-platform tab proposal, Remotion per-scenario plan.

## 2026-12-01 — Content automation integration guide + Archify collection docs

### Added

- `docs/saas/content-integration.md` — integration guide for agent-driven content automation. Documents the two real lanes: Lane A (integration API: minting scoped keys via `POST /api/me/api-keys`, `x-api-key` auth, CRUD on `/api/integration/content/topics`, zod payload contract, PATCH semantics, error surface) and Lane B (global catalog via markdown → generators → migration seed through git PRs). Includes the ChatGPT scheduled-task ("Dots"-style) recipe: task generates strict JSON, runner ships it, plus the fully-autonomous-agent shape. Verified against the actual controllers — nothing aspirational documented as real.
- `diagrams/integration-content-automation.sequence.html` — validated Archify sequence (all gates incl. browser-check): automation → runner → edge chain → key auth → zod validation → forced PRIVATE scope → Mongo → study app.
- `diagrams/content-collections.erd.html` — validated Archify ERD (all gates incl. browser-check): users, apikeys, topics, scenarios, visuallessons, recallstates with physical fields, key roles, tenancy model.
- Both artifacts copied into the SaaS static surface (`apps/web/public/diagrams/`).

## 2026-12-01 — Full UX parity port: static study platform → SaaS Next.js

### Summary

User feedback: the SaaS was an empty skeleton — none of the polished static-app UX existed. This change ports the entire dependency-free static platform (`app/index.html` + `app/system-design.html`) into the authenticated Next.js SaaS with faithful UX/DOM/CSS parity: same design system, same views, same interaction model, same keyboard shortcuts — now backed by the API catalog and server-authoritative recall instead of static JS data blobs.

### Added

- `apps/web/lib/study.ts` — TypeScript port of the static app core: verbatim markdown renderer, track/roadmap definitions (ROADMAPS verbatim), visual-lesson derivation, grouping, due formatting, localStorage keys (unchanged for continuity), catalog/scenario/visual-lesson API loaders, rating mutation.
- `apps/web/components/study/study-app.tsx` — the study SPA: lx-topbar shell (rail toggle, brand, nav, global search `/`, Continue, theme ◐, sign out), collapsible grouped rail with progress, hash routing (`#/topic/mode/n`, `#/track/slug`), full keyboard parity (arrows, Esc, space, r, d, 1-4), home view (hero + progress card, orientation cards, metrics, track cards, topic cards with learning/done status), guided roadmap view with stage board and node progress.
- `apps/web/components/study/topic-view.tsx` — topic view with the four modes: 01 Content (numbered section nav + markdown article), 02 Q&A practice (grouped question bank, reveal gate, senior-nuance/production-close depth frames, canonical-depth section links, references, recall-confidence rating wired to the server recall API, mock 2:00 timer, mark complete), 03 Visual model (step-through lesson with play/pause, pan/zoom viewport, Archify iframe with focus sync, question lens, interview prompt/senior nuance/production check cards, motion recap video, trade-off table, failure modes, canonical depth), 04 Review (recall checklist, unfinished queue, due recall from server, primary sources).
- `apps/web/components/design/design-lab.tsx` — System Design Lab: scenario sidebar with search, progressive SVG architecture canvas (step-gated nodes/edges with active highlighting), interview briefing steps, execution checklist auto-progression, answer preview with references, Archify reference iframe with focus sync, Excalidraw whiteboard (esm.sh importmap approach, per-scenario localStorage persistence), reset progress, keyboard parity.
- `apps/web/app/system-design/page.tsx` — auth-gated route hosting the lab.
- `apps/web/public/assets/` — verbatim static design system (`app.css`, `redesign.css`), fonts, brand, media (motion recap video).
- `apps/web/public/diagrams/` — all 35 validated Archify HTML artifacts (iframe targets).
- `apps/web/public/canon/` — canonical markdown sources for the "Canonical Markdown ↗" links.
- `app/layout.tsx` — pre-paint theme init, font preloads, vendor stylesheet links.
- `/topics/[slug]` now redirects into the hash-routed study experience.

### Fixed

- Public asset file permissions (644/755) — `.md`/diagram files copied with restrictive modes previously caused 500s inside the container.

### Notes

- Progress marks and topic status use the same localStorage keys as the static app (continuity for migrating users); recall confidence is server-authoritative via the E5-S3 API (cross-device).
- `/topics/[slug]/practice` route removed — practice lives in mode 02 of the topic view inside the study shell.

### Validation

- `next build` passed clean (10 routes).
- Live Docker: `/` (authed) renders the lx-app shell; `/system-design` 200 authed / 307 anon; all asset families 200 (`/assets/*`, `/diagrams/*`, `/canon/*`, media).
- API shapes verified live: 19 topics with visuals/sections/references, 17 scenarios with nodes/edges/steps/checklist/focus, visual-lessons pilot slug `food-delivery-system-design` with 8 steps + media.

## 2026-11-30 — Content seed executed + logout fix

### Summary

User report: the SaaS rendered no content at all — empty home, no questions/answers, no system design, broken logout. Root causes were operational, not a bad merge (nothing was committed or merged; `main` local == `origin/main`): the E3-S3 migration seed had never been executed against the Docker MongoDB, so the catalog was empty; and the sign-out control was an anchor inside a form that never submitted, so sessions were never cleared.

### Fixed

- Ran the migration seed for the first time in the Docker environment: **19 topics, 281 questions, 185 sections, 17 scenarios, visual lessons** now exist as global-scope content. Home renders the full catalog; topic pages render question/answer content (~97 KB SSR for java-fundamentals).
- `apps/web/components/sign-out-button.tsx` (new client component) replaces the dead anchor: POSTs `/api/auth/logout` with the double-submit CSRF header via `apiClient`, then redirects to `/login`. Verified live: `POST /api/auth/logout` → 200, all three cookies (`jt_access`, `jt_refresh`, `jt_csrf`) expire in the response, `/auth/me` afterwards → 401.
- `apps/api/package.json`: added `seed` / `seed:build` scripts so the seed is discoverable and repeatable.
- `docs/saas/infrastructure.md`: new §6 "Migration seed" with the exact command (env vars, `SEED_WEB_ROOT` requirement, expected output) and runbook step 10 — the seed is required after first boot and after any database reset.

### Known remaining gaps (not regressions)

- System-design scenarios and visual lessons are seeded in MongoDB and served by `GET /api/catalog/scenarios`, but have **no web UI yet** — that is the pending story E5-S4 (visual lessons + Archify embedding). The system-design *topic* with its 20 Q&As is visible in the catalog.
- The web Docker image is still overlay-derived (canonical Dockerfiles unchanged) because of the Docker Desktop registry-pull hang noted in the previous entry.

### Validation

- `curl /` with session → 200, contains "global catalog" and all topic cards (19 topics, question counts present).
- `POST /api/auth/logout` → 200 + expired Set-Cookie for all auth cookies; subsequent `/auth/me` → 401.
- `GET /topics/java-fundamentals` → 200 with full Q&A content.
- Web typecheck passed; web production build passed; overlay image rebuilt and redeployed.

## 2026-11-30 — Docker edge verification + E5-S3 practice/recall loop

### Summary

Completed the first live Docker verification of the SaaS compose chain, fixed the runtime defects it exposed, and implemented story **E5-S3 — Practice + recall loop** end to end. Recall state is now server-authoritative, tenant-scoped, CSRF-protected, exposed through OpenAPI, and editable through a Next.js practice UI with reveal, canonical depth frames, confidence ratings, a due-recall queue, and a two-minute mock rehearsal timer.

### Added

- `apps/api/src/practice/`: Mongoose `RecallState` model, tenant-scoped practice service/controller/module, stable sha256 question keys, rating intervals (`again` 10m, `hard` ×1.2, `good` ×2, `easy` ×3), repetition/lapse counters, per-topic recall state, and cross-topic due queue.
- `apps/api/test/practice.e2e.spec.ts`: acceptance coverage for persistence, spacing progression, cross-tenant invisibility, due-queue positioning, malformed ratings, and invalid question indexes.
- `apps/web/app/topics/[slug]/practice/`: server-rendered practice page plus interactive client practice loop with grouped question bank, reveal gate, answer references, exact static-app depth-frame logic, canonical section deep links, confidence rating persistence, and mock timer.
- `apps/web/app/practice/`: due-recall queue linking directly back to the correct topic/question.
- `apps/web/lib/depth.ts`: TypeScript port of the static app's senior-nuance, production-close, and related-canonical-section selection logic.
- `.dockerignore`: excludes build artifacts, dependency directories, env files, and accidental macOS ` 2`/` 3` duplicate artifacts from Docker contexts.

### Changed

- Docker/edge chain:
  - api healthcheck uses `127.0.0.1` because Alpine `localhost` can resolve to IPv6 `::1` while Nest listens on IPv4 `0.0.0.0`.
  - `API_INTERNAL_URL` is standardized as the internal API origin; compose sets it to `http://backend-proxy` so web SSR never resolves `localhost` to the web container itself.
  - gateway now branches `/api/` directly to backend-proxy instead of proxying API traffic through Next.js.
  - backend-proxy exposes exact `/api/health` by forwarding to the api root `/health` endpoint.
- Next.js 16 migration: `middleware.ts` renamed/adjusted to the new `proxy.ts` convention; the deprecation warning is gone.
- OpenAPI spec now documents the three practice endpoints and the `RecallState` schema.
- `apps/web` home links to the recall queue; topic pages link into practice and expose stable section anchors for canonical-depth navigation.
- Vitest config migrated from removed `poolOptions` to `fileParallelism: false`, restoring deterministic mongodb-memory-server execution under Vitest 5.
- `docs/saas/infrastructure.md` and `docs/saas/architecture.md` updated to match the verified runtime topology; `docs/saas/stories.md` marks E1-S1, E1-S2, and E5-S3 done.

### Validation

- `npm run typecheck --workspace @jinterview/api` — passed.
- `npm run typecheck --workspace @jinterview/web` — passed.
- `npm run test --workspace @jinterview/api` — 7/7 files, 31/31 tests passed.
- `npm run build --workspace @jinterview/web` — passed with no middleware deprecation warning.
- `npm run build --workspace @jinterview/api` — passed.
- `python3 tools/validate_study_platform.py`, `python3 tools/smoke_static_app.py`, and `node --check` for the static app entry scripts — passed.
- Canonical Docker builds for api/web completed successfully during the session. A later Docker Desktop registry-metadata hang blocked fresh base-image pulls even after restart, so the final live verification images were rebuilt as local overlays from the just-built canonical images plus freshly compiled artifacts; canonical Dockerfiles remain unchanged. The final web container was verified to contain the exact-depth client bundle.
- Live Docker evidence after restart/rebuild:
  - `GET /api/health` through gateway → 200; `/` through gateway → 200.
  - compose port bindings verified: only api/mongo/redis/gateway on `127.0.0.1`; web/backend-proxy internal-only.
  - spoofed `X-Forwarded-For` login attempts produced rate-limit keys only for the real docker-network client IP, not the spoofed IPs.
  - register/login/create private topic/rate recall through gateway → 201/200 as appropriate.
  - mutation without CSRF → 403; mutation with CSRF → 201.
  - same account in a second independent session saw identical recall state, satisfying cross-browser/device persistence.
  - recall state survived Docker Desktop restart and container recreation; due queue and SSR practice pages rendered the persisted question.
  - unauthenticated practice URL redirected to `/login?next=...`.

### Known pending

- E5-S4..S6 frontend parity slices (next: visual lessons + Archify embedding).
- E9-S1 Remotion player embed and real headless render worker.
- Separate cleanup decision for accidental macOS duplicate files/directories already present in the repo/worktree; Docker contexts now ignore them.

## 2026-11-30 — SaaS epics E4–E12 implemented (PRs #12–#15)

- E4 content API: Redis cache-aside reads, admin studio CRUD with idempotency keys + audit log, private CRUD with plan limits, scoped API keys (hashed at rest), hand-written OpenAPI spec
- E5 frontend slice: auth pages + middleware protection, server-rendered catalog — proven end-to-end with in-memory Mongo (19 topics rendered)
- E6 Stripe billing: checkout, portal, webhook signature verification with idempotent processing, grace period, entitlement guard
- E7 Resend email: templates with MAIL_ENABLED log fallback, payment lifecycle emails
- E8 AI: resilient provider (OpenAI + deterministic local fallback), token metering, budget enforcement, evaluation coach / generation / narration
- E9 video: render job lifecycle with RendererPort abstraction, plan quotas, admin regeneration
- E10 OTP: zero-dependency RFC 6238 TOTP (AES-256-GCM at rest, backup codes single-use), email OTP with brute-force cap
- E11/E12: structured JSON access logs with request-id, runbooks.md, launch-checklist.md
- Security: vitest 5.1.2 + zod patched — npm audit zero vulnerabilities; dependabot PRs #9/#11 closed as superseded
- Known pending: docker live verification (Docker Desktop unresponsive on host), E9-S1 remotion player embed + real headless render worker, E5-S3..S6 frontend parity slices

## [2026-11-30] - SaaS Platform Transformation Plan (Multitenant Commercial Product)

### Summary

Complete architecture and implementation plan for transforming JInterview Lab into a commercial multitenant SaaS — Next.js + NestJS + MongoDB + Redis + Remotion + Stripe + Resend, deployed with Docker on a Hostinger VPS behind a Caddy/NGINX security-hardened edge chain modeled on the audited paw-motion-ai reference.

### Added

- ADR `context/decisions/009-saas-platform-transformation.md` — master decision: monorepo layout, NestJS, document-level multitenancy (global + private scopes), volatile Redis, edge chain with exact /32 trust, Argon2id + rotating refresh tokens, feature-flagged Stripe/Resend/AI, Remotion player+worker, API-first dynamic content.
- `docs/saas/architecture.md` — system context, container, request-flow, sequence, multitenancy ERD, API surface, security summary, and deployment diagrams in Mermaid.
- `docs/saas/infrastructure.md` — concrete docker-compose dev/prod with fixed subnet and `!reset` port discipline, Caddyfile with security headers, NGINX gateway/backend-proxy templates, `.env.example`, Hostinger VPS runbook.
- `docs/saas/security.md` — threat model (10 threat classes) mapped to testable controls, secret management, verification gates.
- `docs/saas/stories.md` — 13 epics (E0–E12) broken into sized stories with acceptance criteria and dependency graph; implementation attacks one story at a time starting with E0-S1.
- `context/intent/feature-saas-platform.md` — feature intent and migration invariants.
- `diagrams/saas-target-architecture.html` — validated interactive Archify artifact of the target deployment architecture (all gates passed).

### Notes

- No runtime code changed; the static platform remains the production application until the SaaS parity cutover story.
- Reference security posture analyzed from `github.com/i3focus/paw-motion-ai` (edge chain, port discipline, trust chain, feature-flag patterns, Hostinger runbook).


## [2026-11-30] - Hipsters-Style Flat Avatar Brand

### Summary

Restyled the JInterview Lab logo and favicon as a hand-crafted flat vector illustration inspired by the Hipsters.Tech badge aesthetic: amber circular badge, thick dark outlines, bold flat colors, rectangular dark-framed glasses as the signature element, short cropped hair, and suit with geometric-patterned tie derived from the source portrait.

### Added

- `tools/brand/jinterview-avatar.svg` — canonical hand-crafted flat vector avatar source.
- `app/assets/brand/jinterview-avatar.svg` — scalable copy served by the app and used directly in both app headers.

### Changed

- All raster brand assets regenerated from the vector avatar: favicon ICO (16/32/48 multi-resolution), favicon PNGs, and icons 64/180/192/512, all circular badges with transparent corners.
- `tools/brand/generate_brand_assets.py` rewritten: SVG -> headless Chrome raster at 2048px -> circular alpha mask -> downscaled PNG pipeline (previously photographic rounded-square badges).
- Headers in `app/index.html` and `app/system-design.html` now use the crisp SVG mark instead of the 64px PNG.
- Removed the unreferenced superseded `jinterview-mark.svg` and accidental duplicate files.

### Validation

- `python3 tools/validate_study_platform.py` — passed.
- `python3 tools/smoke_static_app.py` — passed.
- Headless screenshots inspected: dark theme, light theme, and System Design Lab headers; avatar legibility verified at 16/32/48/64/180/192/512px.


## [2026-11-30] - JInterview Lab Brand, Guided Visual Lessons, and Learning Loop

### Summary

Transformed the interactive platform into **JInterview Lab**, a personal guided interview rehearsal system. The update replaces the generic visual identity with a portrait-derived brand, refactors the interface toward a clean editorial design system, turns Visual Model into a guided visual-learning step, adds local spaced repetition and mock rehearsal, and validates an isolated Remotion pilot for pre-rendered motion recaps.

### Added

- ADR `context/decisions/008-jinterview-learning-platform-transformation.md` documenting the accepted product, brand, visual-lesson, learning-loop, and Remotion boundaries.
- Portrait-derived local brand system in `app/assets/brand/`: source portrait, scalable SVG mark, favicon ICO/PNGs, touch icons, web app icons, and reproducible generation script `tools/brand/generate_brand_assets.py`.
- `app/manifest.webmanifest` plus favicon, touch-icon, theme-color, and description metadata in both apps.
- Locally served open-font typography: Inter, Space Grotesk, JetBrains Mono, and Fraunces italic.
- Orientation cards on the home roadmap for continuation, due recall, the food-delivery Visual Lesson, and System Design Lab.
- Local spaced repetition using `again`, `hard`, `good`, and `easy` recall confidence ratings, due scheduling, repetition counts, and per-topic due recall queues.
- Two-minute mock rehearsal timer in Q&A practice.
- Guided Visual Lesson framework in `app/assets/visual-lessons.js` and `app/assets/study.js`:
  - conclusion-first visual thesis;
  - scoped concept chips;
  - numbered step-through explanation;
  - large focused Archify stage;
  - interview prompt, senior nuance, and production check panels;
  - trade-off table, failure modes, and canonical deep links;
  - keyboard and play/pause step navigation.
- Complete food-delivery marketplace Visual Lesson pilot with eight guided architecture steps synchronized to Archify focus nodes.
- Isolated Remotion pilot in `video/` with pinned dependencies and a 12-second branded `FoodDeliveryVisualLesson` composition.
- Static rendered motion recap and poster in `app/assets/media/`, embedded through a normal `<video>` element without adding React/Node/Remotion to the deployed runtime.
- `tools/validate_visual_lessons.js` for lesson metadata, focus-node, canonical-section, and media validation.
- `tools/smoke_static_app.py` for local static serving, asset, rendered home, practice, and Visual Lesson smoke checks.

### Changed

- Product name and page metadata now use `JInterview Lab`.
- The visual system now uses solid editorial surfaces, precise borders, warm orange accents, teal progress signals, stronger typographic hierarchy, and consistent spacing rather than the previous gold exchange-style retrofit.
- Hero content now has explicit internal horizontal padding and no longer touches the panel boundary.
- Hidden answers are covered with an opaque recall state rather than visual blur; content surfaces no longer use frosted-glass blur.
- Theme choice persists in `localStorage`; `?theme=light` and `?theme=dark` can be used for explicit previewing.
- Visual lesson step changes update same-origin Archify iframe focus through `#focus=<node>` hash synchronization without a full application reload.
- Mobile header controls wrap in document flow at narrow widths instead of overlapping the hero.
- README, project intent, interactive-platform feature documentation, and AGENTS validation guidance were updated.

### Validation

- `python3 tools/build_study_data.py` — 19 topics, 281 questions, 185 sections.
- `python3 tools/build_design_data.py` — 17 scenarios, 180 nodes, 86 steps.
- `python3 tools/validate_study_platform.py` — passed, including visual lesson metadata validation.
- `python3 tools/smoke_static_app.py` — passed.
- `node --check` passed for `study.js`, `design.js`, `excalidraw-loader.js`, `visual-lessons.js`, and `tools/validate_visual_lessons.js`.
- Remotion composition discovery and render passed: 1280×720, 30fps, 360 frames, 12 seconds, MP4 output approximately 552 KB.
- Headless screenshots inspected for desktop dark, desktop light, mobile 390px, practice mode, guided visual lesson, and System Design Lab.
- CDP interaction verification confirmed visual lesson step navigation updates the Archify iframe to `#focus=ledger` without a full application reload.

## [2026-11-30] - Guided Roadmaps, Pannable Visuals, and Exchange-Style UX

### Summary

Reworked the interactive study platform around guided track progression, more flexible architecture inspection, concise answer depth, and a denser exchange-style visual language. The update is interaction-focused: canonical Markdown content and generated catalogs remain unchanged.

### Added

- Dedicated guided roadmap routes for Backend Engineering, AI Engineering, System Design, and Company Interview Prep.
- Ordered roadmap stages with outcome statements, checkpoints, progress indicators, and links into topics, review mode, or System Design Lab scenarios.
- Persistent collapsible lateral navigation in both the general study app and the System Design Lab.
- Mouse-grab panning, zoom controls, reset behavior, and a pan/native-interaction toggle for question-focused Archify visual models.
- Concise answer-depth frames for practice mode: domain-aware senior nuance, production measurement close, and direct links to relevant canonical deep-dive sections.
- Dark exchange-style visual system with thin borders, compact technical labels, tabular metrics, restrained gold/green accents, elevated cards, and unified System Design Lab styling.
- Feature documentation at `context/intent/feature-interactive-platform.md`.

### Changed

- Track cards on the home roadmap now open guided roadmap views instead of acting only as static summaries.
- The default dark theme now uses the denser exchange-style palette; the existing light-theme toggle remains available.
- Visual model iframes render inside a bounded pannable viewport while preserving `?embed=1#focus=<node>` deep-link synchronization.
- Answer reveal remains active-recall-first; depth appears only after the user reveals the core answer.

### Validation

- `python3 tools/build_study_data.py` — 19 topics, 281 questions, 185 sections.
- `python3 tools/build_design_data.py` — 17 scenarios, 180 nodes, 86 steps.
- `python3 tools/validate_study_platform.py` — passed.
- `node --check` passed for `study.js`, `design.js`, and `excalidraw-loader.js`.
- Headless browser interaction harnesses verified sidebar persistence in both apps, all four guided roadmap routes, roadmap-node navigation, canonical-depth navigation, zoom controls, mouse-grab panning, and mobile horizontal-overflow behavior.
- Headless screenshots inspected home, guided roadmap, practice, visual model, System Design Lab, and narrow/mobile layouts.

## [2026-11-30] - Food Delivery Company Interview Preparation

### Summary

Added an evidence-backed company interview-preparation track for food-delivery marketplaces, focused on iFood technical and system-design rounds with public Uber Eats and DoorDash transfer evidence.

### Added

- `food-delivery-technical-interview.md` with 27 categorized questions covering interview evidence, backend languages, testing, databases, messaging, distributed systems, Kubernetes/cloud, observability, API design, security, and project deep dives.
- `food-delivery-system-design.md` with 28 categorized questions covering public process evidence, the reported iFood restaurant-rating microservice, ordering, discovery, geo search, feed, dispatch, batching, ETA, tracking, notifications, payments, payouts, refunds, scale, reliability, experimentation, fraud, and multi-region design.
- Source-confidence framing that distinguishes candidate-reported evidence, official process/job evidence, and engineering-derived transfer evidence.
- `food-delivery-platform` System Design Lab scenario with 18 nodes, 25 edges, 6 guided steps, and an execution checklist.
- Validated Archify artifact `diagrams/system-design-lab-food-delivery-platform.html` and canonical IR `archify/system-design-lab-food-delivery-platform.json`.
- Company Interview Prep track in the study app, including category-grouped question lists for the new modules.

### Changed

- `tools/build_study_data.py` now parses optional question-bank category columns.
- `app/assets/study.js` groups categorized questions visually, includes categories in search, displays category context in practice mode, and adds the Company Interview Prep track.
- `app/assets/design.js` resolves scenario answer previews across all topic modules, allowing company-specific scenarios to use their canonical question banks.
- `tools/build_design_archify.py` now classifies marketplace actors and data/service components more accurately when generating Archify candidates.
- README, project intent, feature documentation, and repository structure documentation were updated.

### Validation

- `python3 tools/build_study_data.py` generated 19 topics, 281 questions, and 185 sections.
- `python3 tools/build_design_data.py` generated 17 scenarios, 180 nodes, and 86 steps.
- Archify `finalize architecture` passed validate, deliver, check, and browser-check gates for the food-delivery marketplace artifact and for the nine existing scenario artifacts affected by component-type corrections.
- Headless Chrome smoke tests verified the Company Interview Prep roadmap, category-grouped practice mode, question-focused visual mode, and the food-delivery System Design Lab deep links.


## [2026-11-27] - Q&A Answer Reveal Usability Fix

### Fixed

- The centered “Reveal answer preview” cover control is now removed after the answer is revealed, so it no longer blocks or visually interferes with reading the answer. The top-level button correctly switches to “Hide answer”.


## [2026-11-27] - Adaptive Visual Models and Expanded System Design Lab

### Summary

Third product iteration focused on feedback-driven usability: removed unnecessary topic-level drawing canvases, made Archify visuals respond to the selected question or guided design step, and expanded the System Design Lab from five to sixteen scenarios backed by a canonical dataset.

### Added

- Canonical system-design scenario dataset at `data/system-design-scenes.json` with 16 scenarios, 162 nodes, and 80 guided steps.
- New scenarios for caching/CDN, sharding/consistent hashing, request lifecycle, load balancing, replication/failover, unique IDs, consensus/leader election, message queues/events, realtime updates, news feed, and observability.
- `tools/build_design_data.py` to compile scenario data into `app/assets/design-data.js`.
- `tools/build_design_archify.py` to generate scenario-specific Archify architecture IR candidates.
- Sixteen validated scenario-specific Archify artifacts under `diagrams/system-design-lab-*.html` with source IR under `archify/system-design-lab-*.json`.
- Per-question visual mappings in generated study data so general-topic Visual mode can focus the most relevant diagram node.
- Step-aware Archify synchronization in the System Design Lab using `?embed=1#focus=<node-id>` deep links.
- ADR `context/decisions/007-adaptive-visual-system-design-scenarios.md`.

### Changed

- Removed Draw mode from general topics; the general topic flow is now Content, Q&A practice, Visual model, and Review.
- Kept Excalidraw only in the System Design Lab, where whiteboard practice is interview-relevant.
- Expanded `system-design.md` with additional interview questions for the new scenarios; the app now indexes 226 questions and 165 sections.
- Updated visual captions to explain which diagram component is focused for the current question or guided step.
- Aligned scenario focus nodes with the guided step in which the component becomes visible.
- Refined mobile System Design Lab layout with a bounded scenario rail, wrapped top navigation, and smaller canvas/whiteboard heights.
- Updated README, project intent, feature intent, implementation plan, and agent workflow documentation.

### Validation

- `python3 tools/build_study_data.py` regenerated the study catalog.
- `python3 tools/build_design_data.py` generated 16 scenarios, 162 nodes, and 80 steps.
- `python3 tools/validate_study_platform.py` passed.
- `node --check` passed for `study.js`, `design.js`, `design-data.js`, and `excalidraw-loader.js`.
- Headless Chrome smoke tests verified question-focused visual mode and the expanded news-feed scenario.


## [2026-11-27] - Roadmap UX, Excalidraw Practice, and GitHub Pages

### Summary

Second product iteration focused on public usability: the static app now opens on a roadmap-style study index, separates five study modes per topic, integrates Excalidraw whiteboard practice, unifies the System Design Lab visual language, and adds GitHub Pages deployment.

### Added

- Roadmap-style home/index experience with learning-path cards, searchable topic cards, completion percentages, and local `learning` / `done` states.
- Five topic study modes:
  - **Content** — canonical deep-dive sections rendered in a focused reading layout.
  - **Q&A practice** — revealable answer previews, references, completion tracking, and question navigation.
  - **Visual model** — embedded validated Archify diagram.
  - **Draw** — integrated Excalidraw whiteboard saved locally per topic.
  - **Review** — recall checklist, unfinished-question queue, and primary references.
- Excalidraw browser integration through `app/assets/excalidraw-loader.js`, CDN ESM imports, React dependency deduplication, local persistence, and clear-board controls.
- Per-scenario Excalidraw whiteboards in the System Design Lab.
- Keyboard shortcuts for mode switching (`1`-`5`), reveal (`R`), completion (`D`), search focus (`/`), navigation, and return to the roadmap (`Esc`).
- GitHub Pages Actions workflow at `.github/workflows/pages.yml`.
- ADR `context/decisions/006-roadmap-excalidraw-github-pages.md`.

### Changed

- Rebuilt `app/index.html` around an index-first learning roadmap rather than a sparse entry screen.
- Reworked `app/assets/study.js` state handling, hash routes, roadmap rendering, mode rendering, progress/status persistence, and Excalidraw mounting.
- Added `app/assets/redesign.css` for the cleaner visual system and reused it to unify System Design Lab styling.
- Updated `README.md`, project intent, implementation plan, and validation guidance.
- Preserved backwards-compatible hash behavior for numeric question links such as `#/java-fundamentals/1` while adding mode-based links such as `#/java-fundamentals/practice/1`.

### Validation

- `python3 tools/build_study_data.py` generated 17 topics, 216 questions, and 163 sections.
- `python3 tools/validate_study_platform.py` passed.
- `node --check app/assets/study.js` passed.
- `node --check app/assets/design.js` passed.
- `node --check app/assets/excalidraw-loader.js` passed.
- Headless Chrome smoke tests verified the roadmap home, content mode, Q&A practice mode, Excalidraw draw mode, and System Design Lab whiteboard mounting.

## [2026-11-27] - Interactive Interview Lab and AI Engineering Expansion

### Summary

Transformed the repository from Markdown-only reference sheets into a hybrid interview-preparation platform: canonical Markdown, reference-backed question banks, validated Archify diagrams, a general study app, and a visual System Design Lab.

### Added

**AI engineering track**
- Added `ai/README.md` and five original English modules based on the public topic outlines of the requested ByteByteGo live tracks.
- Added `ai/ai-engineering-foundations.md`: LLM lifecycle, decoding, post-training, prompting, RAG, agents, reasoning, evaluation, and local deployment.
- Added `ai/production-ai-systems.md`: production architecture, pipelines, serving, inference optimization, monitoring, drift, governance, security, and progressive delivery.
- Added `ai/ai-cost-optimization.md`: tokenomics, telemetry, caching, context compression, routing, distillation, and agent cost-control loops.
- Added `ai/agentic-engineering-claude-code.md`: agentic loops, permissions, memory, skills, MCP, hooks, parallel agents, worktrees, and validation harnesses.
- Added `ai/ai-product-engineering-youtube.md`: AI-assisted product decomposition, video-product architecture, auth/upload/storage, generated media, multimodal embeddings, pgvector search, deployment, analytics, and testing.
- Added interview question banks with answer previews and references across the five AI modules.

**Interview readiness across legacy topics**
- Added a standardized “How to Use This File in Interviews” section to all 12 existing topic files.
- Added topic-specific interview question banks to all 12 files.
- Added concise answer previews and authoritative references for each bank question.
- Added extra system-design questions for notification systems and chat systems.

**Archify visual layer**
- Added five validated AI architecture artifacts: foundations map, production AI platform, cost-control loop, agentic engineering loop, and AI video-product architecture.
- Added twelve validated topic architecture artifacts covering Java runtime, Java concurrency, Spring request/transaction flow, microservices, system-design scaling, distributed consensus, Kubernetes, design patterns, database/cache, event-driven messaging, EVM transactions, and Kotlin coroutines.
- Linked the artifacts from the corresponding canonical Markdown files.

**Interactive study platform**
- Added root `index.html` redirect.
- Added `app/index.html`: dependency-free general study experience inspired by step-through learning applications.
- Added `app/system-design.html`: progressive visual architecture scenarios inspired by interactive system-design learning.
- Added search, hash-based deep links, keyboard navigation, hidden answer previews, reference links, deep-dive sections, local progress tracking, dark/light theme, and embedded diagrams.
- Added guided scenarios for scaling request path, URL shortener, distributed rate limiter, notification system, and chat system.

**Tooling**
- Added `tools/build_study_data.py` to generate `app/assets/data.js` from canonical Markdown question banks and sections.
- Added `tools/validate_study_platform.py` to validate internal links, question-bank integrity, diagram references, and required app assets.

### Changed

- Rewrote `README.md` as the platform entrypoint.
- Rewrote `context/intent/project-intent.md` for the hybrid Markdown + interactive platform model.
- Added `context/intent/feature-ai-engineering.md`.
- Appended interview-readiness updates to existing feature intent files.
- Updated `context/decisions/005-interactive-ai-study-platform.md` with the final `app/` implementation layout.
- Updated `AGENTS.md` project structure, diagram guidance, and validation workflow.
- Updated `IMPLEMENTATION_PLAN.md` completion status and final file layout.

### Validation

- `python3 tools/build_study_data.py` generated 17 app topics, 216 interview questions, and 163 deep-dive sections.
- `python3 tools/validate_study_platform.py` passed.
- `node --check app/assets/study.js` passed.
- `node --check app/assets/design.js` passed.
- Static pages were smoke-tested through a local HTTP server and headless Chrome screenshots.

### Source Integrity

The public ByteByteGo pages were used only as topic outlines. The AI explanations are original study notes backed by primary references, papers, or official documentation; proprietary course material was not copied.


## [2026-04-15] - Second Comprehensive Rewrite: Maximum Depth + Kotlin Update

### Summary
All 12 content files received comprehensive rewrites targeting 600-900 lines each. Philosophy: maximum summarized information, concise code, tables for comparison, Mermaid diagrams for architecture. Kotlin file restructured from verbose Q&A format to thematic sections.

### Changed (second-pass comprehensive rewrite)

**messaging-event-driven.md**
- Added: Kafka producer reliability settings (YAML), consumer group rebalancing, Kafka transactions (exactly-once)
- Added: Schema Registry flow (Mermaid sequence), schema evolution rules table (backward/forward/full)
- Added: Dead Letter Queue (DLQ) config + DefaultErrorHandler, Event Sourcing with OrderAggregate code
- Added: Correlation ID propagation across Kafka headers, back-pressure consumer scaling guide
- Added: inter-service communication comparison (REST/gRPC/Kafka), batch consumer pattern

**distributed-systems-architecture.md**
- Added: 8 key metrics table (latency, throughput, availability, etc.)
- Added: Raft log replication flow (step-by-step), quorum formula (R + W > N)
- Added: Lamport clock, Vector clock, HLC, Google Spanner TrueTime, why not NTP
- Added: CRDTs (G-Counter, PN-Counter, LWW, OR-Set), Bloom filters, HyperLogLog
- Added: SWIM protocol, Phi Accrual failure detection
- Added: DDD key concepts table (Aggregate, Bounded Context, Value Object), Aggregate root code
- Added: Strangler Fig pattern, distributed systems anti-patterns table

**database-caching.md**
- Added: B-Tree vs Hash index internals, PostgreSQL index types table (GIN, GiST, BRIN, Partial)
- Added: MVCC deep-dive (xmin/xmax row headers, snapshot isolation mechanism)
- Added: HikariCP pool sizing formula and YAML config
- Added: Redis data structures with use cases table, sliding window rate limiting with Sorted Set
- Added: Redis Cluster vs Sentinel comparison, Redisson distributed lock with Watchdog explanation
- Added: Database selection flowchart (Mermaid), N+1 fix examples (@EntityGraph, @BatchSize)

**docker-kubernetes.md**
- Added: Container vs VM comparison table, Linux primitives (namespaces, cgroups, OverlayFS, seccomp)
- Added: Docker network modes table, Volumes vs Bind Mounts
- Added: StatefulSet YAML with volumeClaimTemplates, guarantees explained
- Added: NetworkPolicy YAML (micro-segmentation), Ingress YAML with TLS + cert-manager
- Added: Pod scheduling controls (nodeAffinity, podAntiAffinity, taints/tolerations)
- Added: Helm commands + chart structure, Istio VirtualService for canary deployments
- Added: Deployment strategies table (Rolling, Blue/Green, Canary, Recreate) + Mermaid

**design-patterns-solid.md**
- Added: SOLID with full code examples (SRP bad/good, OCP Strategy pattern, LSP Rectangle/Square)
- Added: ISP with Worker/Robot example, DIP with injection comparison
- Added: Abstract Factory, Prototype patterns with code
- Added: Composite pattern (pricing components), Facade pattern
- Added: Chain of Responsibility, State machine pattern, Template Method
- Added: Event Sourcing aggregate, CQRS command/query separation code
- Added: Pattern selection flowchart (Mermaid), "When to Use What" table

**kotlin-language.md**
- Restructured: replaced 100 verbose Q&As with 12 thematic sections
- Kept: all key content — null safety operators, sealed classes, coroutines, Flow
- Added: scope functions comparison table with use cases
- Added: Value classes (inline classes) for type safety
- Added: MockK testing patterns, coroutine testing with runTest
- Added: Kotlin idioms quick reference section

### Previous Rewrite
## [2026-04-15] - Major Content Rewrite: Conciseness & New Topics

### Philosophy Change
All content files rewritten from **verbose Q&A books** to **dense, interview-focused reference sheets**. Code examples are now minimal and explanatory, not exhaustive. Every answer is direct — no filler.

### Changed (all 10 main content files rewritten)

**java-fundamentals.md**
- Rewrote all OOP sections: Polymorphism, Loose Coupling, Abstract vs Interface, Multiple Inheritance
- Added: Diamond Problem explanation, interface default method conflict resolution
- Tightened all code examples to < 20 lines
- Added: ArrayList vs LinkedList, HashSet vs TreeSet, HashMap internals (treeify, load factor), Checked vs Unchecked exceptions, CountDownLatch, map() vs flatMap()

**spring-boot.md**
- Rewrote: What is Spring Boot, @Autowired internals (3-step resolution order), Bean lifecycle, @Transactional (gotchas: proxy bypass, propagation, rollbackFor)
- Added: Spring Boot App vs Microservice comparison table, OAuth2 sequence diagram (Mermaid), Docker containerization with multi-stage Dockerfile, EC2 deployment diagram

**microservices-patterns.md**
- Added Mermaid diagrams throughout (service discovery flow, API gateway, circuit breaker state machine, saga choreography/orchestration, CQRS read/write separation)
- Rewrote service discovery, API gateway with auto-detection explanation
- Added: how Spring Cloud Gateway discovers new instances automatically

**system-design.md**
- Added: "Designing a Queryable RESTful API" (my approach) — resource URLs, filtering/pagination, response envelope, versioning, error format, HATEOAS, performance considerations
- Added Mermaid diagrams: horizontal scaling, CAP theorem, sharding, RESTful API flow, URL shortener, rate limiter
- Rewrote all sections to be reference-first, explanation-second

**java-multithreading.md**
- Added: "Thread Contention" — definition, symptoms, causes/fixes table, diagnosis with jstack
- Added: "Handle 10,000 Requests in a Java Microservice" — 5 strategies (reactive/WebFlux, virtual threads Java 21, thread pool tuning, async processing, horizontal scaling)
- Added: "Race Conditions in Distributed Environments" — 5 solutions (optimistic locking, pessimistic locking, Redis distributed lock, atomic CAS, idempotency key)
- Tightened all existing examples

**solidity-blockchain.md**
- Added: "EVM Transaction Lifecycle E2E" — full Mermaid sequence diagram, Java/Web3j code for nonce management, gas estimation, signing, receipt parsing, key management
- Added: "What Happens When a Transaction is Reverted?" — Mermaid flowchart, require/revert/assert comparison, Java handling of receipt.isStatusOK()
- Added: "Testing API Integration with Smart Contracts" — 3 strategies: Testcontainers+Ganache (Java), Foundry unit tests (Solidity), Hardhat fork
- Rewrote all sections removing hallucinated/incorrect content

**distributed-systems-architecture.md**
- Added Mermaid state diagram for Raft consensus
- Added PACELC extension to CAP
- Added Bulkhead pattern with code
- Added Hexagonal Architecture diagram
- Trimmed verbose explanations

**messaging-event-driven.md**
- Added Mermaid diagrams: queue/pubsub/stream comparison, Kafka cluster topology, choreography vs orchestration
- Added: Commands vs Events table, Outbox pattern diagram, Claim Check pattern, Content-Based Router
- Added: EDA design principles section (events as facts, schema evolution, governance, coupling spectrum)

**database-caching.md**
- Added: SQL vs NoSQL decision guide, covering index example, ACID definition, isolation levels table, sharding strategies comparison
- Tightened Redis examples to actionable code

**docker-kubernetes.md**
- Added Mermaid diagram: Kubernetes control plane + nodes
- Added: HPA YAML, rolling update strategy, liveness/readiness probe YAML
- Explained `UseContainerSupport` JVM flag
- Rewrote Dockerfile with layer caching explanation

**design-patterns-solid.md**
- Rewrote all patterns to be minimal and concrete
- Added Specification pattern
- SOLID table with "violation sign" column for quick recognition

### Context Files
- Updated `changelog.md` (this file)
- Updated `project-intent.md`

### Source Materials Used
- Java Challengers book (Rafael del Nero)
- Java Interview Cheat Sheet (Rafael del Nero)
- Java Algorithms Interview Challenger (Rafael del Nero)
- Java Systems Design Interview Challenger (Rafael del Nero)
- EDA Visuals (boyney.io)
- Interview with Bunny system design reference

---

## Previous History

### [2026-01-19] - Added Kotlin Language Feature
### [2026-01-19] - Added Solidity & Blockchain Feature
### [2026-01-19] - Major Content Expansion
### [2026-01-19] - Enhanced Feature Documentation
### [2026-01-19] - Context Mesh Added

## 2026-11-30 — SaaS foundation: E0 complete, E1 configs delivered

### E0 — Foundation shells (complete)
- **E0-S1**: npm-workspaces monorepo skeleton — `apps/`, `packages/config` (shared tsconfig + eslint flat config), root scripts, zero-vulnerability install.
- **E0-S2**: `packages/content-types` — zod schemas for the three generated catalogs, **validated against the real data**: 19 topics, 281 questions, 185 sections, 17 scenarios, 1 visual lesson — all parse clean.
- **E0-S3**: `apps/web` — Next.js 16 App Router shell, Tailwind v4, brand tokens ported from `redesign.css` (dark/light), avatar/favicon wiring, standalone output for docker. Build passes.
- **E0-S4**: `apps/api` — NestJS 12 shell: fail-fast env config (verified: crashes fast without `MONGO_URL`/`JWT_SECRET`), `/health` endpoint, security headers baseline, exact-origin CORS, trust-proxy limited to backend-proxy IPs, request-id middleware. Verified booting and serving `/health`.

### E1 — Edge & infrastructure (configs delivered, live verification pending)
- Root `docker-compose.yml`: mongo 8, redis 8 (volatile, allkeys-lru), api, web, backend-proxy, gateway — fixed subnet `172.28.0.0/24` with `ip_range` guard so dynamic services can never collide with fixed proxy IPs.
- `docker-compose.prod.yml` with `!reset` port closure + Caddy edge — **verified statically**: merged prod config publishes only 80/443 (Caddy); all service ports closed.
- `infra/nginx/` gateway + backend-proxy templates with exact /32 trust chain.
- Root `Caddyfile`, `.env.example` with all integration variables.
- Both compose files pass `docker compose config -q`.
- **Pending**: live `docker compose up` verification — Docker Desktop networking hung during this session (registry pulls stalled despite reachable Hub); daemon restart in progress. Acceptance to be completed when the daemon recovers or at first VPS deploy.

### Notes
- Static legacy app untouched — `tools/validate_study_platform.py` passes.
- macOS duplicate-file pattern (` 2.` suffixes) continues to appear; inspected before every commit.
