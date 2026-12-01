# JInterview Lab — Implementation plan (content automation + system design production)

Sequenced execution plan. Execute phases in order; each phase is self-contained with
acceptance criteria and verification. Designed to be picked up in a fresh session.

## 0. Context a new session needs

**State**: large amount of uncommitted work on `main` (local == origin at 89bf8c4):
UX port of the static app, Archify/Excalidraw fixes, scenario schema extension,
system-design-path import (32 scenarios: 15 interactive + 17 outline), docs.
**Stack**: Next.js 16 + NestJS + MongoDB + Redis in docker compose at `http://127.0.0.1:8080`.

**Operational workflows**:
- Web redeploy (docker builds are slow/unreliable): `cd apps/web && npm run build` then
  `docker cp .next/standalone/. jinterview-web:/app/ && docker cp .next/static/. jinterview-web:/app/apps/web/.next/static/ && docker cp public/. jinterview-web:/app/apps/web/public/ && docker restart jinterview-web`
- Seed: `cd apps/api && npm run seed:build` (needs env from root `.env` + `MONGO_URL='mongodb://jinterview:devlocalpassword123@127.0.0.1:27017/jinterview?authSource=admin'`)
- Sheet import: `npm run import:sdpath` with same env
- Headless browser verification: playwright-core in `/tmp/jt-pwtest` with chromium at
  `~/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell`
  (patterns in `/tmp/jt-pwtest/check*.mjs` — ephemeral, recreate if gone)
- API tests: `cd apps/api && npx vitest run` (fileParallelism false). Static validation:
  `python3 tools/validate_study_platform.py` per AGENTS.md.
- Always update `context/evolution/changelog.md` after changes (project rule).

**Governance decision (from product owner)**:
- System design scenarios are **developer-produced only** — quality bar is "engaging enough
  to make students want to use it". Never auto-publish LLM-generated scenario content to
  GLOBAL without developer review.
- Interview questions/topics **can be student-created** — the PRIVATE-scope integration
  lane already supports this.

---

## Phase 0 — Baseline commit (do first)

Commit the current working tree as the baseline before any new work. Suggested split:
(a) UX port + fixes; (b) schema extension + sheet import + docs. Run validation first:
`python3 tools/validate_study_platform.py`, `cd apps/api && npx vitest run`, web+api typecheck.

**Acceptance**: clean `git status`; all validation green.

---

## Phase 1 — Archify 404-graceful + convention-based resolution (small)

**Goal**: diagram panels resolve by convention `/diagrams/system-design-lab-<slug>.html`;
missing diagrams (404) hide the panel instead of rendering a broken iframe.

**Scope**: `apps/web/components/design/design-lab.tsx` (ArchifyPanel) and the visual-lesson
iframe in topic view. On iframe load error or 404 probe → hide panel, no visual noise.
Document the convention in `docs/saas/content-integration.md`.

**Acceptance**: scenario without diagram shows no broken frame; scenario with diagram
renders as today. Verify with headless browser.

---

## Phase 2 — Scenario write surface: integration API + studio editing UI

**Goal**: scenarios writable both via external automation (x-api-key) and via an in-app
editing interface. Full zod contracts.

### 2a. Zod contracts (`apps/api/src/content-api/content-validation.ts`)

```
scenarioInputSchema = {
  slug: kebab, title: 2..200, summary?: ..5000, questionKey?: ..300,
  level?: 0..5, levelLabel?: ..120,
  keyConcepts?: string[] max 30, references?: {label,url}[] max 20,
  focus?: string[] max 40,
  nodes?: { id, label, x, y, step, type?, note? }[] max 120,
  edges?: { from, to, step, label? }[] max 200,
  steps?: { title: ..200, body: ..20000 }[] max 30,
  checklist?: string[] max 40,
  maturity?: 'outline'|'interactive',
  media?: { mp4?, poster?, compositionId? }
}
```

Geometry validation: node ids unique; edge endpoints reference existing nodes;
`step` indexes within bounds of steps length; x/y finite numbers in a sane viewport
(-10000..10000). Reject with 422 otherwise.

### 2b. Integration endpoints (mirror the topics lane exactly)

`POST /api/integration/content/scenarios` (create, PRIVATE-forced),
`PATCH /api/integration/content/scenarios/:slug`, `GET` own scenarios.
Same invariants as topics: scope forced PRIVATE, owner = key owner, PATCH replaces arrays
wholesale. OpenAPI updated. e2e tests mirroring `practice.e2e.spec.ts` style.

### 2c. Studio editing UI (developer-facing)

Since GLOBAL writes are structurally impossible via the integration lane (by design),
the studio UI uses a **session-authenticated admin write path**:
`POST/PATCH /api/admin/content/scenarios` guarded by admin role (check what exists in
`auth/admin.controller.ts` — reuse). UI route `/studio/scenarios/[slug]`:
edit metadata, key concepts, steps, checklist; node/edge editor minimal (table editing
of x/y/step is acceptable for v1 — visual drag editor is a later enhancement).
Access limited: link visible only for admin users.

**Acceptance**: e2e — create scenario via API key (PRIVATE), edit via studio UI (GLOBAL
as admin), validation rejects broken geometry with 422, read API serves updated doc,
openapi.json regenerated. Update `docs/saas/content-integration.md`.

---

## Phase 3 — `/platform` meta tab (independent, high value)

**Goal**: teach the platform itself as a case study, zero sensitive data.

**Content model**: GLOBAL topics with `category: 'platform'` (natural fit — no schema
change). Initial series:
1. `platform-architecture` — edge chain (gateway→web/backend-proxy→api→mongo/redis),
   trusted proxies, rate limiting shape (not parameters)
2. `platform-content-lanes` — GLOBAL curated vs PRIVATE tenant content, tenancy model;
   embed the validated `diagrams/content-collections.erd.html` +
   `integration-content-automation.sequence.html`
3. `platform-recall-loop` — server-authoritative recall design, sha256 question keys
4. `platform-visual-pipeline` — Archify artifact pipeline + Remotion media pipeline
5. `platform-auth-shape` — session rotation/CSRF/scopes at shape level; reference ADR
   titles in `context/decisions/` without copying operational detail

**UI**: nav entry "Platform" in the topbar mode-switch; topics render through the
existing topic view (free — content + visual modes already exist).

**Sensitivity gate** (checklist in PR): no secrets, env values, internal IPs, credentials,
rate-limit parameters, real tenant data, or docker-internal hostnames in student-facing text.
Compose service names (gateway/backend-proxy) are fine — they're architecture, not secrets.

**Acceptance**: 5 topics seeded GLOBAL, visible in a Platform section; sensitivity
checklist passes; headless verification of rendering.

---

## Phase 4 — Deterministic Archify generator for scenarios

**Goal**: `tools/` runner that turns a scenario's nodes/edges/steps into a validated
Archify artifact at `apps/web/public/diagrams/system-design-lab-<slug>.html`.

**Suggested layout algorithm** (answer to the owner's question — recommended approach):
**layered-by-step introduction**. Not a full Sugiyama — simpler and matches the
pedagogical structure:
1. Rank = the step at which a node first appears (its `step` field). Rank columns flow
   left→right in narrative order.
2. Within a rank, order nodes to minimize edge crossings with a single barycentric pass
   over edges from earlier ranks (one pass is enough for these small graphs, ≤20 nodes).
3. Edge routing: orthogonal-elbow or curved with step-based reveal; labels at midpoints.
4. **Curated override wins**: if the scenario already carries hand-placed `x/y` (the 15
   interactive ones do), the generator preserves them — auto-layout only fills missing
   coordinates. This keeps quality where a human cared, automation where nobody did.
5. Output: Archify `candidate.json` in the artifact schema (sequence/flow type as
   appropriate — inspect `.archify/` examples from previous artifacts), run the same
   validate/deliver gates, write to `apps/web/public/diagrams/`.

**Batch mode**: generate for all 17 outline scenarios once they have nodes/edges
(after Phase 8 starts) — generator degrades gracefully (skip with report) when a
scenario has no geometry yet.

**Acceptance**: running the tool on the existing 15 interactive scenarios reproduces
artifacts structurally equivalent to the hand-validated ones (diff review); gates pass
(validate/deliver/check/browser-check per the archify skill). Deterministic: two runs =
identical output.

---

## Phase 5 — Topic enrichment: market research

**Goal**: per-topic reliable, sourced market enrichment.

### 5a. Schema (topics)

```
enrichment?: {
  marketNotes?: string (markdown, ..50000),
  references: { label, url, accessedAt? }[] max 30,
  enrichedAt: ISO date,
  source: 'manual' | 'agent',
  modelVersion?: string  (provenance when agent-generated)
}
```

### 5b. Write paths

Both lanes: integration zod (students/agents, PRIVATE) + admin path (GLOBAL curation).
UI: enrichment section in topic Content/Review mode with clear "last updated" +
provenance badge; references as links.

### 5c. Production pipeline (agent-assisted, developer-reviewed)

Documented recipe in `docs/saas/content-integration.md`: agent (Devin/ChatGPT) researches
with web sources → emits strict JSON per zod → developer reviews diff → POST/PATCH.
Quality bar: every claim must carry a reference URL; no hallucinated statistics
(project rule). Pilot on 1 topic (`system-design` or `java-fundamentals`) before batch.

**Acceptance**: zod rejects unsourced malformed payloads; pilot topic renders
enrichment in UI; recipe documented.

---

## Phase 6 — Animated canvas upgrade (designed-to-scale technique)

**Reference analysis** (done): `designed-to-scale.vercel.app` uses **zero animation
libraries** — vanilla JS + SVG + CSS. Evidence: 14 CSS keyframes (chip-in, fx-pop,
fx-burst, pulse, moved, value-in…), 38 transitions, JS-driven "packets" traveling along
edges (rAF), class-triggered micro-effects. Bundle is a Vite vanilla app by Dilum Sanjaya.

**It is fully replicable** in our React/SVG canvas without new dependencies:

1. **Packet flow**: small circles animating along edge paths — SVG `path.getPointAtLength`
   driven by rAF, or CSS `offset-path` (widely supported now). Data-driven: edges already
   exist in scenario JSON; packet density/speed optional edge metadata.
2. **Step transitions**: nodes/edges appearing per step get keyframe entrances
   (`chip-in`/`fx-pop` equivalents) instead of instant display.
3. **State pulses**: active node highlight with `pulse` keyframe; edge traffic intensity
   reflecting the current step's narration focus.
4. **Ambient motion**: subtle idle animation (packet flow continues at low rate) so the
   canvas feels alive even when static — key engagement detail.
5. Respect `prefers-reduced-motion` (accessibility gate).

**Data extension (optional per scenario)**: `edges[].traffic?: 'low'|'med'|'high'`,
`nodes[].emphasis?: boolean`. Backward compatible.

**Acceptance**: scaling-path scenario animates packets end-to-end; step changes animate;
no jank at 15+ nodes (test in headless + manual eyeball); reduced-motion disables animation.

---

## Phase 7 — Remotion per-scenario videos + Archify replacement evaluation

**Goal**: every system design scenario gets a motion recap video; evaluate whether
Remotion video **replaces** the static Archify iframe in the scenario view.

1. **Pilot**: one composition for `scaling-path` in `video/` workspace, driven by the
   scenario JSON (nodes/edges/steps) — the same data as the canvas, so video and canvas
   never diverge. Output `apps/web/public/media/scenarios/scaling-path.mp4`,
   wire `scenarios.media`.
2. **Evaluate replacement**: compare pedagogical value — video (passive, narrated pacing,
   great for recap) vs Archify iframe (interactive exploration, focus-sync with steps).
   Likely answer: **both, different jobs** — video as recap/intro, interactive canvas +
   Archify for exploration. Decide with evidence after the pilot.
3. **Batch**: templatize the composition so a new scenario only needs its JSON —
   render locally (not in compose), commit artifacts.
4. New system design items ship with video by default (per owner decision).

**Acceptance**: pilot video plays in scenario view; documented decision on
replace-vs-complement; render runbook in `video/README.md` or docs.

---

## Phase 8 — Outline → interactive graduation (the long pole, developer-produced)

**Goal**: the 17 outline scenarios become full interactive experiences. Developer-produced
with agent assistance; quality bar is engagement.

**Per-scenario workflow** (repeat 17×, prioritise L1 first — highest interview leverage):
1. Agent drafts: steps narration, checklist, keyConcepts refinement, node/edge geometry
   (seeded by the Phase 4 generator for initial layout)
2. Developer reviews in studio UI (Phase 2c) — edits, corrects, approves
3. Archify artifact generated (Phase 4) + validated
4. Remotion video rendered (Phase 7 template)
5. `maturity` flips to `interactive`; verification pass in the lab

**Suggested order**: rate-limiter, cache-system, notification-system, api-gateway,
url-shortener enrichment depth → L2 batch → L3 → L4.

**Acceptance per scenario**: full step-through works, checklist progresses, archify
panel live, video plays, whiteboard persists — verified headless + manual eyeball.

---

## Dependency graph

```
P0 commit ── P1 archify-404 ── P4 generator ─┐
         ── P2 write surface ────────────────┼── P8 graduation (long)
         ── P3 /platform    (independent)    │
         ── P5 enrichment   (independent)    │
         ── P6 animated canvas (independent) │
         ── P7 remotion pilot ───────────────┘
```

P1, P2, P3, P5, P6 are independent and can interleave. P4 needs nothing but benefits
from P1. P7 pilot is independent; batch feeds P8. P8 needs P2 (studio) + P4 (layout) +
P7 (video template).
