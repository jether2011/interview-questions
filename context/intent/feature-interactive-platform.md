# Feature: JInterview Lab Interactive Learning Platform

## What

The interactive study platform layer in `app/index.html` and `app/system-design.html`. It turns the canonical Markdown question banks into a guided interview rehearsal product with:

- The **JInterview Lab** personal brand, using a locally generated flat vector avatar (Hipsters-inspired amber badge with thick outlines, rectangular glasses, suit and tie derived from the source portrait), favicon, app icons, manifest, and local open-font typography.
- A clean Archify-inspired editorial visual language: solid reading surfaces, precise borders, strong spacing, warm orange accent, teal progress signals, and complete dark/light themes without frosted-glass content panels.
- Orientation-first home cards for continuation, due recall, the food-delivery visual lesson, and the System Design Lab.
- Track-level guided roadmaps for Backend Engineering, AI Engineering, System Design, and Company Interview Prep.
- Persistent collapsible lateral navigation in both the general study app and the System Design Lab.
- Four topic modes: **Content**, **Q&A practice**, **Visual model**, and **Review**.
- Concise answer-depth frames for every practice question:
  - the original core answer preview;
  - a domain-aware senior nuance;
  - a production measurement close;
  - direct links into the most relevant canonical deep-dive sections.
- Local spaced repetition with `again`, `hard`, `good`, and `easy` recall ratings, due dates, repetition counts, and per-topic recall queues.
- A two-minute mock rehearsal control for interview-style answer attempts.
- Guided Visual Lessons: conclusion-first thesis, numbered step-through explanation, large focused Archify stage, interview prompts, senior nuance, production checks, trade-off tables, failure modes, and canonical deep links.
- A complete food-delivery marketplace Visual Lesson pilot synchronized with Archify node focus.
- An isolated Remotion authoring pilot that renders a branded static motion recap without adding React, Node, or Remotion to the app runtime.

## Why

The platform previously exposed a large catalog but still behaved mostly like an interactive question index. The next product step is to guide the learner through a complete loop:

```text
Orient → Learn → Recall → Visualize → Explain → Review
```

The Archify TLS explainer demonstrated a stronger pattern for technical learning: conclusion first, inspectable visual artifact, linked step-through explanation, scoped claims, comparison/trade-off structure, and sources. JInterview Lab applies that pattern to interview preparation while preserving concise canonical Markdown and active recall.

## UX Principles

1. **Guided, not prescriptive** — roadmap order is a recommended dependency path, not a lock.
2. **Recall before exposition** — answer-depth details remain behind the reveal interaction.
3. **Conclusion first** — visual lessons state the architectural thesis before asking the learner to inspect details.
4. **Canonical grounding** — generated cues and lesson panels link back to canonical Markdown sections.
5. **Direct manipulation** — architecture visuals remain pannable and zoomable while guided steps synchronize focus.
6. **Solid surfaces** — content readability comes from typography, spacing, border, and contrast rather than frosted glass or heavy blur.
7. **Video as reinforcement, not replacement** — motion recaps support review but do not replace interactive recall or diagram reasoning.
8. **Static runtime** — the deployed app remains dependency-free HTML/CSS/JS; Node and Remotion are isolated authoring tools.

## Acceptance Criteria

- [x] Header and metadata use `JInterview Lab`.
- [x] Portrait-derived favicon, app icons, logo mark, and web manifest are committed locally.
- [x] Hero content has explicit horizontal padding and no longer touches the card boundary.
- [x] Local Inter, Space Grotesk, JetBrains Mono, and Fraunces font files are used.
- [x] Dark and light themes are token-driven and visually consistent.
- [x] Reading surfaces do not use frosted-glass blur; hidden answers are covered rather than blurred.
- [x] Mobile header controls wrap without overlapping the hero at 390px viewport width.
- [x] Theme choice persists in `localStorage` and can be previewed with `?theme=light` or `?theme=dark`.
- [x] Home orients the user around continuation, due recall, visual lesson, and System Design Lab.
- [x] Practice mode exposes recall confidence ratings after reveal.
- [x] Recall ratings schedule local spaced-repetition due dates.
- [x] Topic review mode shows due recall and upcoming recall state.
- [x] Practice mode includes a two-minute mock rehearsal timer.
- [x] Visual lesson steps update explanatory content and Archify `#focus=<node>` without a full application reload.
- [x] Food-delivery pilot includes eight guided steps, trade-offs, failure modes, production checks, and canonical deep links.
- [x] Remotion pilot is isolated in `video/` and its rendered MP4 plays through a static `<video>` element.
- [x] Visual lesson metadata is validated against generated visual node IDs, canonical sections, and media assets.

## Implementation Notes

- Roadmap definitions currently live in `app/assets/study.js` because they are presentation-order metadata rather than canonical content.
- Guided lesson metadata lives in `app/assets/visual-lessons.js`; it is product-learning metadata and should remain separate from generated catalog data.
- Visual panning wraps the same-origin Archify iframe in a scrollable canvas. Pan mode uses an overlay because iframe pointer events do not propagate naturally to the parent page; users can disable pan mode to interact with the diagram internals.
- Archify artifacts already listen for hash changes. The app updates `frame.contentWindow.location.hash` for same-origin step focus synchronization and falls back to setting `frame.src` when necessary.
- Spaced repetition is intentionally local and simple. It is not a cloud account system and does not attempt cross-device synchronization.
- The Remotion pilot uses pinned dependencies in `video/package-lock.json`; `video/node_modules/` and `video/output/` are local runtime artifacts and are ignored. The committed learning asset is the rendered static MP4/poster under `app/assets/media/`.
- No proprietary archify.si content or assets are copied. The visual system follows general quality principles: typography, spacing, crisp panels, strong accent color, conclusion-first explanation, and inspectable artifacts.

## Validation

- `python3 tools/build_study_data.py`
- `python3 tools/build_design_data.py`
- `python3 tools/validate_study_platform.py`
- `python3 tools/smoke_static_app.py`
- `node --check app/assets/study.js`
- `node --check app/assets/design.js`
- `node --check app/assets/excalidraw-loader.js`
- `node --check tools/validate_visual_lessons.js`
- Headless screenshots inspected for desktop dark, desktop light, mobile 390px, practice, guided visual lesson, and System Design Lab.
- CDP interaction verification confirmed that selecting the next visual lesson step updates the iframe hash to `#focus=ledger` without a full application reload.
- Remotion render completed successfully for `FoodDeliveryVisualLesson`: 1280×720, 30fps, 360 frames, 12 seconds.

## Status

- **Created**: 2026-11-30
- **Status**: Active
- **Files**: `app/index.html`, `app/system-design.html`, `app/assets/study.js`, `app/assets/design.js`, `app/assets/redesign.css`, `app/assets/visual-lessons.js`, `app/assets/brand/`, `app/assets/fonts/`, `app/assets/media/`, `video/`
