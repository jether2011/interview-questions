# Content automation integration guide

How external automations — ChatGPT scheduled tasks ("Dots"-style), Claude/Devin agents, cron jobs, CI pipelines — create and update learning content in JInterview Lab automatically.

Two lanes exist, with hard isolation between them:

| Lane | Content scope | Mechanism | Who can write |
|---|---|---|---|
| **A. Integration API** | PRIVATE (your library only) | Scoped API keys + REST endpoints | Any authenticated user, via key |
| **B. Catalog pipeline** | GLOBAL (curated catalog) | Markdown → generator → migration seed, via git PR | Repository maintainers |

Global-scope writes through the integration API are **structurally impossible**: every write is forced through `createPrivate`/`updateOwned` with the key owner's tenant. This is a design invariant, not a configuration option (E4-S4).

---

## Lane A — private content automation via the integration API

### 1. Mint an API key

Keys are minted against your web session (cookie + CSRF), never through another key:

```bash
# 1. log in and capture cookies
curl -c jar.txt -X POST https://app.example.com/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","password":"…"}'

# 2. read the csrf cookie, then mint a write-capable key
CSRF=$(grep jt_csrf jar.txt | awk '{print $NF}')
curl -b jar.txt -X POST https://app.example.com/api/me/api-keys \
  -H 'content-type: application/json' -H "x-csrf-token: $CSRF" \
  -d '{"label":"chatgpt-content-bot","scopes":["read","write"]}'
```

Response (shown **once** — store it in your automation's secret store):

```json
{ "id": "665f…", "key": "jtk_…raw-secret…", "prefix": "jtk_ab12", "scopes": ["read","write"] }
```

Manage keys: `GET /api/me/api-keys` (inventory with usage counts) and `DELETE /api/me/api-keys/:id` (revoke — takes effect immediately).

### 2. Write or update a topic

All integration calls authenticate with the raw key in a single header — no cookies, no CSRF:

```bash
curl -X POST https://app.example.com/api/integration/content/topics \
  -H 'content-type: application/json' \
  -H 'x-api-key: jtk_…raw-secret…' \
  -d @topic-payload.json
```

| Endpoint | Scope required | Behavior |
|---|---|---|
| `GET /api/integration/content/topics` | `read` | List your private topics (slug, title, questionCount) |
| `GET /api/integration/content/topics/:slug` | `read` | Full topic document |
| `POST /api/integration/content/topics` | `write` | Create a private topic (422 on validation failure) |
| `PATCH /api/integration/content/topics/:slug` | `write` | Partial update — only supplied fields change |
| `DELETE /api/integration/content/topics/:slug` | `write` | Permanently delete your private topic |

### 3. Topic payload contract (zod-validated, 422 on violation)

```json
{
  "slug": "aws-certified-networking",
  "title": "AWS Networking Deep Dive",
  "category": "core",
  "summary": "VPC, ALB/NLB, Route 53, and hybrid connectivity for interview scenarios.",
  "questions": [
    {
      "question": "When does an NLB preserve the client source IP?",
      "answer": "By default NLB preserves the source IP…",
      "category": "Load balancing",
      "focus": "nlb",
      "references": [{ "label": "AWS NLB docs", "url": "https://docs.aws.amazon.com/elasticloadbalancing/latest/network/" }]
    }
  ],
  "sections": [
    { "title": "VPC routing fundamentals", "body": "Markdown body — tables, code fences and lists render in Content mode." }
  ],
  "references": [{ "label": "AWS VPC docs", "url": "https://docs.aws.amazon.com/vpc/" }]
}
```

Field limits that matter for generators: `slug` lowercase-kebab `/^[a-z0-9][a-z0-9-]{1,120}$/`; ≤ 500 questions, ≤ 200 sections; question ≤ 2000 chars, answer ≤ 50000; section body ≤ 100000 (markdown). Optional fields `diagram`, `visuals`, `diagramNodes` follow the same shape as seeded catalog topics — omit them for plain Q&A topics; the study app renders an adaptive visual lesson without them.

`category` drives the learning-path grouping in the rail and home: `core` → Backend engineering, `ai` → AI engineering, `design` → System design, `company` → Company interview prep. Unknown values fall back to Backend engineering.

### 4. Automation recipe — ChatGPT scheduled task ("Dots"-style)

ChatGPT tasks cannot hold secrets or run curl directly — the reliable pattern is **task produces the payload, a tiny runner ships it**. Two proven shapes:

**Shape 1 — task writes, agent ships (recommended).** Schedule the task with a prompt like:

> Every Monday 07:00, generate one interview-preparation topic about <rotating subject> as strict JSON matching this contract: {…paste the payload contract…}. Rules: slug lowercase-kebab, 8-12 questions with direct senior-level answers, 3-5 deep-dive sections in markdown, real documentation references only, no invented facts. Output JSON only, no prose.

Then a scheduled runner (cron, GitHub Action, or an agent like Devin/Claude Code) takes the JSON and POSTs it. Minimal runner:

```bash
#!/usr/bin/env bash
# ship-topic.sh — validate then upsert one topic payload
set -euo pipefail
PAYLOAD="$1"
python3 -c "import json,sys; json.load(open('$PAYLOAD'))"   # JSON sanity
curl -fS -X POST "$JINTERVIEW_BASE/api/integration/content/topics" \
  -H 'content-type: application/json' \
  -H "x-api-key: $JINTERVIEW_API_KEY" \
  -d @"$PAYLOAD"
```

**Shape 2 — fully autonomous agent.** Give a scheduled Devin/Claude Code session this repository plus the key as a secret; the agent generates content *following this repo's content rules* (direct answers, minimal correct code, real references — see `AGENTS.md`) and calls the API itself. This produces better content because the agent can read existing topics and avoid duplication.

Update semantics for recurring automation: prefer `PATCH` when enriching an existing topic — fetch with `GET`, merge new questions into the array, `PATCH` the whole `questions` field back. Arrays are replaced wholesale, not appended.

### 5. What the learner sees

Private topics appear in the study app immediately after creation: rail grouping by category, all four modes (Content / Q&A practice / Visual model / Review) work without any extra data — the adaptive visual lesson, answer depth frames, and spaced-repetition scheduling derive from questions and sections automatically.

---

## Lane B — global catalog contributions

Global content (the shared 19-topic catalog) is curated and version-controlled. Automations contribute through git, not the API:

1. Agent edits or adds the canonical Markdown (`java-fundamentals.md`, `ai/*.md`, …) on a branch, following `AGENTS.md` content rules.
2. Regenerate the catalogs: `python3 tools/build_study_data.py` (and `build_design_data.py` / `build_design_archify.py` for scenarios).
3. Validate: `python3 tools/validate_study_platform.py` + `python3 tools/smoke_static_app.py`.
4. Open a PR — human review is the quality gate.
5. After merge, re-run the migration seed (`docs/saas/infrastructure.md` §6). The seed is idempotent (upsert by slug).

Scenarios and pilot visual lessons currently exist **only** in this lane — there is no integration endpoint for them yet.

---

## Diagram artifact convention

Interactive diagram panels resolve **by convention**, not by explicit wiring:

- System Design Lab scenarios: `/diagrams/system-design-lab-<scenario-slug>.html`
- Topic visual lessons: the topic/visual `diagram` field normalized to `/diagrams/<artifact>.html`

Resolution is **404-graceful**. The web app probes each candidate URL once per
session (`apps/web/lib/use-diagram.ts`); a missing artifact hides the panel
entirely — no broken iframe embedding the platform 404 page. Consequences for
content production:

- Shipping a scenario/topic without its diagram is valid: learners simply see no
  diagram panel until the artifact exists.
- Dropping a correctly named artifact into `apps/web/public/diagrams/` (and the
  canonical `diagrams/` for the static app) is sufficient — no schema flag or
  code change needed. This is what the deterministic generator (implementation
  plan P4) relies on.
- Focus deep links (`#focus=<node-id>`) only apply to interactive scenarios;
  outline scenarios carry key-concept strings in `focus`, which never match
  diagram node ids and are therefore rendered unfocused.

---

## Reference architecture

Validated interactive artifacts in `diagrams/`:

- `integration-content-automation.sequence.html` — the Lane-A call chain: automation → key auth → validation → MongoDB → study app.
- `content-collections.erd.html` — the content-domain MongoDB collections, fields, key roles, and relationships.

Error surface for operators: `401` key missing/unknown/revoked · `403` scope insufficient (`read` key attempting writes) · `404` slug not owned · `422` zod validation with per-field `issues`.

## Scenario write surface (P2)

Design scenarios are writable through three lanes — same zod contract everywhere (`ScenarioInput` in the OpenAPI spec):

| Lane | Path | Auth | Scope |
|---|---|---|---|
| Integration | `POST/PATCH /api/integration/content/scenarios[/:slug]` | `x-api-key` (needs `write`) | always `PRIVATE` |
| Admin | `POST/PATCH /api/admin/content/scenarios[/:slug]` | session cookie + CSRF | always `GLOBAL` |
| Personal | `POST/PATCH /api/me/content/scenarios[/:slug]` | session cookie + CSRF | always `PRIVATE` |

Key contract rules:

- Slug is kebab-case; title 2..200 chars; keyConcepts max 30; level 0..5.
- Geometry is cross-validated: every edge endpoint must reference an existing node id, and node/edge `step` indices must stay within `steps` bounds — violations are rejected with `422` naming the offending edge/node.
- `steps`/`nodes`/`edges` are immutable by id on PATCH: you replace whole arrays, not individual entries.
- PATCH applies **replace semantics per key** — keys absent from the request body are left untouched. The controllers strip zod-defaulted keys not present in the raw body (zod `.partial()` materializes `.default()` values, which would otherwise wipe arrays on a trivial PATCH).

The studio UI at `/studio/scenarios` (admin-only, linked from both topbars) edits the global catalog through the admin lane — metadata, key concepts, nodes/edges/steps JSON editors with per-panel validation errors.

## Topic enrichment recipe (P5)

Topics carry an optional `enrichment` block — sourced market context rendered as a "Market context" section in the topic's Content mode, with a provenance badge and last-updated date.

```
enrichment: {
  marketNotes?: markdown string (..50000 chars),
  references: { label, url, accessedAt? }[] — min 1, max 30,
  enrichedAt: ISO date, source: 'manual' | 'agent', modelVersion?: string
}
```

**The sourcing bar is structural**: `references` requires at least one entry, so an unsourced payload is a 422 regardless of lane. Every claim in `marketNotes` must trace to a listed reference — no hallucinated statistics (project rule).

Production pipeline (agent-assisted, developer-reviewed):

1. Agent (Devin, ChatGPT, …) researches the topic with live web sources. Prefer primary sources: employer engineering blogs, official interview guides, platform statistics. Market-size aggregators are acceptable for sizing claims only.
2. Agent emits strict JSON matching the zod contract — `enrichedAt` now, `source: 'agent'`, `modelVersion` naming the model and research method.
3. Developer reviews the diff: every quantitative claim must carry its reference URL in the text; references must be reachable; tone must match the content style rules (direct, no filler).
4. Apply through the lane that matches the scope: admin lane (`PATCH /api/admin/content/topics/:slug`) for GLOBAL curation, integration lane for private enrichment. Payload shape: `{ "enrichment": { ... } }` — the rest of the topic is untouched (absent keys are not wiped).
5. Verify in the topic view: Content mode shows a `◈ · Market context` nav entry after the numbered sections.

Reseeding is safe: seed data never carries the enrichment key, and `upsertGlobal` assigns only keys present — enrichment survives reseeds.

Pilot applied: `system-design` (6 references, agent-researched 2026-12-01). Batch graduation requires the same review discipline per topic — do not batch-enrich without per-topic source verification.
