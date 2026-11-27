# Decision: Interactive AI Study Platform

## Context

The repository began as a set of concise Markdown interview sheets. The user now requires:

- a complete AI engineering section based on the public topic outlines of five ByteByteGo live courses;
- clearer, interview-ready explanations in English;
- common interview questions, answer previews, and references for all topics;
- an interactive study experience inspired by `byte-sized-algorithms.vercel.app` for general topics;
- a system-design experience inspired by `designed-to-scale.vercel.app`;
- Archify-generated visual explanations throughout.

The earlier decision to reject an interactive website was made when portability and low maintenance were the dominant constraints. That decision is now superseded by the explicit product requirement for interactive study.

## Decision

Adopt a hybrid model:

1. **Canonical content remains Markdown** so the repository stays readable on GitHub and portable.
2. **AI content lives in a dedicated `ai/` directory** because the five source tracks are large enough to become separate modules.
3. **A dependency-free static web app lives in `app/` with a lightweight `index.html` redirect at the repository root.** It consumes the Markdown and curated metadata directly; no package installation or framework build is required.
4. **Archify artifacts live in `diagrams/`** and are linked or embedded from both Markdown and the app.
5. **System design receives a dedicated visual scene mode** because architecture interviews benefit from stepwise system construction more than linear text presentation.
6. **Question banks are curated, concise, and reference-backed.** Detailed Markdown remains the source for deep study; answer previews are for rapid interview rehearsal.

## Rationale

- **Hybrid portability:** Markdown remains useful without JavaScript; the static app improves study without requiring a build pipeline.
- **No framework dependency:** Vanilla HTML/CSS/JS reduces maintenance and avoids dependency risk.
- **Separation of concerns:** Canonical prose, presentation metadata, and generated visual artifacts evolve independently.
- **AI as a track, not one file:** AI engineering, production AI, cost optimization, agentic engineering, and AI product engineering are distinct interview domains.
- **Primary-source references:** Interview preparation must be technically reliable; official docs and papers are preferred over secondary blog posts.
- **Original content only:** Public course outlines are used as topic maps. The explanations are original and do not copy course material.

## Alternatives Considered

1. **Keep only Markdown:** Rejected — does not satisfy the requested interactive study experience.
2. **Build a React/Vite application:** Rejected for now — adds installation, build, and dependency maintenance contrary to the current lightweight project model.
3. **Convert everything into a single monolithic AI file:** Rejected — the five AI tracks have distinct scopes and would become difficult to navigate.
4. **Copy the reference sites' implementation:** Rejected — the sites are inspiration for learning UX, not source material to clone.
5. **Use only Mermaid diagrams:** Rejected — Mermaid remains useful in Markdown, but Archify supplies richer validated interactive artifacts.

## Consequences

- The repository grows beyond a Java interview guide into a broader senior backend and AI engineering interview platform.
- `README.md`, project intent, feature intents, and the changelog must be updated.
- Future content should be added both to the canonical Markdown and the app catalog metadata.
- Archify artifacts should be regenerated when the underlying architecture explanation materially changes.

## Implementation Notes

- Static app entrypoint: `index.html` (redirect) and `app/index.html`
- App assets: `app/assets/`
- AI modules: `ai/`
- Archify artifacts: `diagrams/`
- Execution plan: `IMPLEMENTATION_PLAN.md`

## Status

- **Created**: 2026-11-27
- **Status**: Accepted
