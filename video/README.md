# JInterview Lab Remotion Pilot

This directory is intentionally isolated from the dependency-free static app. It authors branded learning videos in React/Remotion and renders them to static MP4/WebM assets that can be embedded with normal `<video>` elements.

## Commands

```bash
npm install --prefix video
npm run --prefix video studio                                        # interactive authoring
npm run --prefix video render:food-delivery                          # visual lesson pilot
npm run --prefix video render:scaling-path                           # scenario recap pilot (P7)
```

The app runtime does not depend on Node, React, Remotion, or this workspace.

## Licensing note

Remotion is source-available but not OSI open source. The pilot is appropriate for this individual/small-project context, but broader organizational use should re-check the current Remotion license before adoption.

## Scenario recaps (P7)

`src/ScenarioRecap.jsx` is a **data-driven** composition: a pure function of the scenario JSON (`nodes`/`edges`/`steps`/`checklist`) imported from `../data/system-design-scenes.json` — the same canonical data that drives the interactive canvas, so video and canvas can never diverge. Structure: branded intro → one scene per step (progressive architecture reveal mirroring the canvas geometry, step-entering nodes/edges highlighted, step narration panel) → branded close with the checklist.

### Render runbook — adding a recap for a new scenario

1. Graduate the scenario geometry in `data/system-design-scenes.json` (nodes/edges/steps) — see P8.
2. Register a `Composition` in `src/Root.jsx` with id `ScenarioRecap-<id>`, `defaultProps={{scenario: scenario('<id>')}}`, `durationInFrames={scenarioRecapFrames(...)}`.
3. Render locally (never in compose): `npx remotion render src/index.js ScenarioRecap-<id> output/<id>.mp4` — first render downloads a headless Chrome shell; subsequent renders reuse the cached bundle.
4. Copy into the runtime: `cp output/<id>.mp4 ../apps/web/public/media/scenarios/<id>.mp4` and commit both the mp4 and this workspace's source.
5. Wire the catalog document through the admin lane: `PATCH /api/admin/content/scenarios/<id>` with `{ "media": { "mp4": "media/scenarios/<id>.mp4", "compositionId": "ScenarioRecap-<id>" } }`. The scenario view shows a "Watch the motion recap" toggle automatically; scenarios without media render nothing.

~21s per 5-step scenario at 30fps, ~1.2 MB h264 — cheap enough to ship one per scenario.

## Decision: video complements, never replaces (evidence-based)

Evaluated after the scaling-path pilot, comparing the three visual surfaces the scenario view now combines:

| Surface | Pedagogical job | Evidence |
|---|---|---|
| Interactive canvas | **Active exploration** — the learner drives step navigation, pattern-matching the interview performance skill | P6 animated canvas: packets/entrances at 61fps with 18 nodes |
| Archify reference iframe | **Static reference** — validated, printable, complete topology for review and focus-sync deep-reading | P4 generator: artifacts mirror canvas positions exactly |
| Recap video | **Passive priming/recap** — zero-interaction narrated pacing for first exposure or spaced review | This pilot: 20.8s scaling-path recap playing in the scenario view |

The video cannot replace the iframe or the canvas because its value is precisely inverse: it removes interaction. Replacement would destroy the active-recall surface that the market research (P5, platform-recall-loop) identifies as the product's core pedagogical bet. The three surfaces also share one data source, so maintaining all costs no synchronization effort: canvas and video read the same scenario JSON, the Archify artifact is generated from it deterministically.

Verdict: **complement** — video ships by default on new interactive scenarios (owner decision), as a collapsed toggle inside the canvas panel, never as a replacement surface.
