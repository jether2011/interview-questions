# Content model adequacy + automation architecture

> Execution plan derived from this analysis: `docs/saas/implementation-plan.md`

Analysis answering three questions: (1) do the collections serve both system design and
interview lab, including per-scenario Remotion videos? (2) can Archify reference diagrams
be auto-generated when a new topic/scenario is inserted? (3) how should the meta "about the
platform" area work?

## 1. Collections adequacy

After the schema extension (December 2026), the model now covers both tracks:

| need | status | where |
| --- | --- | --- |
| interview Q&A topics | covered | `topics.questions[]` with category/focus/references |
| canonical learning sections | covered | `topics.sections[]` |
| interactive system design (canvas) | covered | `scenarios.nodes/edges/steps/checklist/focus` |
| outline scenarios (imported, pre-production) | covered | `scenarios.maturity = 'outline'` |
| difficulty levelling (foundations → staff) | covered | `scenarios.level` + `levelLabel` |
| key concepts per design | covered | `scenarios.keyConcepts[]` |
| reference links on scenarios | covered | `scenarios.references[]` (added) |
| per-scenario Remotion video | covered (shape) | `scenarios.media { mp4, poster, compositionId }` — same shape as `visuallessons.media` |
| per-topic market research enrichment | partial | no dedicated field yet — see proposal below |

Known gaps that remain:

- **No write API for scenarios/visual lessons** — the integration lane only writes topics.
  Scenario enrichment (outline → interactive) currently happens via seed/import scripts.
  If automation should graduate scenarios, extend the integration controller with a
  `scenarios` write surface (same zod+scope pattern).
- **No `enrichment` field on topics** for market research. Proposal: add
  `topics.enrichment { marketNotes?: string, references: [], enrichedAt, source: 'manual'|'agent' }`
  so agent-generated research is distinguishable and auditable.
- **Outline/interactive duplication risk** — imports must map onto existing interactive
  scenarios by slug (the sheet import already merges; keep that invariant in future importers).

## 2. Automatic Archify generation — yes, it is possible, with one honest caveat

The Archify renderers are deterministic: a valid `candidate.json` in `.archify/<type>-<slug>/`
produces a validated standalone HTML artifact. There is no manual step required by the
renderer itself — the "validation gates" run programmatically. So automation is feasible:

```
new topic/scenario inserted
  → generation hook (post-write, async job)
  → LLM/agent produces candidate.json from the scenario nodes/edges/steps
  → archify validate + render + deliver (programmatic)
  → artifact copied to apps/web/public/diagrams/system-design-lab-<slug>.html
  → scenario.diagram updated (or convention-based path resolution)
```

The honest caveat: **layout quality is not automatic**. Hand-crafted Archify artifacts are
iterated — node placement, segment runs, label widths need judgment. Auto-generated diagrams
will be correct but sometimes ugly. Recommended architecture:

1. **Convention-based resolution first**: the lab already resolves
   `/diagrams/system-design-lab-<slug>.html` — make the frontend treat 404 as "not yet
   produced" and hide the panel (no schema field needed).
2. **Generation pipeline as a repo tool** (`tools/generate_scenario_archify.py` or a TS
   runner): input scenario JSON → deterministic layout algorithm (grid/layered by step) →
   candidate.json → render. Deterministic layout for the common case beats LLM layout.
3. **LLM pass only for enrichment**: step narration, focus labels, checklist — with zod
   validation and human/agent review before write. Never hallucinate content into the
   global catalog without review; the project rules forbid it.
4. **Trigger**: for now, run the tool manually per batch (same as `build_design_data.py`).
   A write-path hook becomes worth it only when scenario writes flow through the API.

## 3. Meta tab — "how JInterview Lab is built"

Proposal: a `/platform` route (or top-level mode next to General Topics / System Design)
that teaches the platform itself as a case study. Content is safe because it documents
architecture, not data:

- **Panels**: repo topology (static app → SaaS migration), edge chain
  (gateway → web/backend-proxy → api → mongo/redis) with the trusted-proxy model,
  content lanes (global curated vs private tenant), recall loop design (server-authoritative
  SM-2-ish), the Archify artifact pipeline, the Remotion media pipeline, multi-tenancy model.
- **Artifacts**: reuse the already-validated `integration-content-automation.sequence.html`
  and `content-collections.erd.html` — plus new ones (edge-chain sequence, tenancy ERD is
  already done). They are static files; zero sensitive data.
- **Sensitivity rule**: document the *shape* of auth (rotation, CSRF, scopes) but never
  secrets, internal IPs, env values, rate-limit parameters, or real tenant data. Reference
  ADRs by title (`context/decisions/`) rather than copying operational detail.
- **Implementation cost is low**: it is a content topic shaped like the others — a special
  `platform-*` topic series seeded as GLOBAL, plus a nav entry. No new infra.

## 4. Per-scenario Remotion videos

`scenarios.media.compositionId` is the hook: the `video/` workspace already renders the
visual-lesson pilot. Per scenario, one composition keyed by slug, output to
`apps/web/public/media/scenarios/<slug>.mp4`. Render farm is out of scope for the compose
stack; render locally and commit artifacts, same as the pilot.
