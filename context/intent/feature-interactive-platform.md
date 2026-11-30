# Feature: Interactive Platform UX and Guided Roadmaps

## What

The interactive study platform layer in `app/index.html` and `app/system-design.html`. It turns the canonical Markdown question banks into a guided rehearsal product with:

- Track-level guided roadmaps for Backend Engineering, AI Engineering, System Design, and Company Interview Prep.
- Ordered roadmap stages and checkpoints inspired by roadmap-style progression: foundations first, then production concerns, then senior trade-offs and interview application.
- Persistent collapsible lateral navigation in both the general study app and the System Design Lab.
- A dark exchange-style visual system with thin borders, compact technical labels, tabular metrics, high-contrast calls to action, and restrained gold/green status accents.
- Mouse-grab panning and zoom controls around question-focused Archify visual models.
- Concise answer-depth frames for every practice question:
  - the original core answer preview;
  - a domain-aware senior nuance;
  - a production measurement close;
  - direct links into the most relevant canonical deep-dive sections.

## Why

The original app exposed the full catalog, but users still had to infer the correct study order. Large visual models were difficult to inspect inside fixed iframes, and short answer previews did not always make the senior-level trade-off or operational verification explicit.

This feature makes the app easier to navigate without turning answers into long essays. It preserves active recall: users still attempt the answer first, then reveal a compact frame that explains how to make the answer sound production-aware.

## UX Principles

1. **Guided, not prescriptive** — roadmap order is a recommended dependency path, not a lock.
2. **Recall before exposition** — answer-depth details remain behind the reveal interaction.
3. **Concise depth** — add one meaningful nuance and one measurement signal rather than long prose.
4. **Canonical grounding** — generated depth cues never replace the canonical Markdown; they link back to source sections.
5. **Direct manipulation** — architecture visuals should be pannable and zoomable with the mouse while preserving focus deep links.
6. **Persistent navigation control** — users can recover horizontal space without losing their place or deep-link behavior.

## Acceptance Criteria

- [x] Each of the four tracks has a dedicated guided roadmap route.
- [x] Roadmap nodes link to the correct topic, mode, or System Design Lab scenario.
- [x] Roadmap nodes display topic progress where applicable.
- [x] Sidebar collapse state persists in `localStorage` in both apps.
- [x] Visual model mode supports mouse-grab panning, zoom in/out, reset, and a toggle for native iframe interaction.
- [x] Every practice answer exposes a concise senior-nuance/production-measurement frame and related canonical sections.
- [x] Existing hash-based topic, practice, visual, and review deep links continue to work.
- [x] The visual language is unified across the general study app and System Design Lab.

## Implementation Notes

- Roadmap definitions currently live in `app/assets/study.js` because they are presentation-order metadata rather than canonical content.
- Visual panning wraps the same-origin Archify iframe in a scrollable canvas. Pan mode uses an overlay because iframe pointer events do not propagate naturally to the parent page; users can disable pan mode to interact with the diagram internals.
- Answer-depth cues are rule-based and domain-aware. They are intentionally concise and are complemented by canonical-section links selected through text overlap scoring.
- No proprietary roadmap.sh or i3radar content or assets are copied; those products informed only interaction and visual-language direction.

## Validation

- `python3 tools/build_study_data.py`
- `python3 tools/build_design_data.py`
- `python3 tools/validate_study_platform.py`
- `node --check app/assets/study.js`
- `node --check app/assets/design.js`
- `node --check app/assets/excalidraw-loader.js`
- Headless browser interaction harnesses covering sidebar persistence, roadmap routing, roadmap-node navigation, canonical-depth navigation, zoom behavior, mouse-grab panning, mobile overflow, and System Design Lab sidebar persistence.

## Status

- **Created**: 2026-11-30
- **Status**: Active
- **Files**: `app/index.html`, `app/system-design.html`, `app/assets/study.js`, `app/assets/design.js`, `app/assets/redesign.css`
