# Decision: Roadmap UX, Excalidraw Practice, and GitHub Pages Deployment

## Context

The first interactive version established the hybrid Markdown + static-app architecture, but the user asked for a cleaner public study product:

- land directly on a useful content index rather than a sparse entry screen;
- make progression feel like an iterative roadmap;
- separate content consumption, Q&A rehearsal, visual exploration, drawing practice, and review;
- integrate Excalidraw for architecture whiteboard practice;
- use UX ideas inspired by Hello Interview, TryExponent/Aced, and roadmap-style study sites without copying proprietary implementation or content;
- publish the result through the GitHub Pages project-site domain.

## Decision

1. **Use an index-first roadmap as the primary product surface.** The home view is a searchable study index with tracks, topic cards, completion percentages, and local topic states (`learning` / `done`).
2. **Organize every topic into five modes:** Content, Q&A practice, Visual model, Draw, and Review. These modes share the same canonical topic data and deep-linkable hash routes.
3. **Use Archify for authoritative visual models and Excalidraw for learner-generated recall.** Archify remains the validated reference artifact; Excalidraw is a blank practice canvas saved in browser `localStorage` per topic or system-design scenario.
4. **Load Excalidraw as an external ESM browser module.** The repository remains dependency-free and does not vendor React or Excalidraw; the integration uses CDN import maps and a small loader.
5. **Deploy with GitHub Pages Actions.** The static repository root is uploaded as the Pages artifact. Internal links use relative paths so the same files work locally and under `/interview-questions/`.
6. **Treat reference products as UX inspiration only.** The implementation, content, visual language, and diagrams remain original.

## Rationale

- Roadmap state makes progress visible without requiring accounts or a backend.
- Separating study modes supports different cognitive tasks: reading, retrieval practice, visual inspection, generative recall through drawing, and spaced review.
- A static Pages deployment preserves the low-maintenance architecture while making the project publicly accessible.
- CDN-loaded Excalidraw avoids adding npm, bundlers, or generated application code to the repository.

## Alternatives Considered

1. **Build a React/Vite app:** Rejected for this iteration because it adds a build pipeline and dependency surface for limited benefit.
2. **Embed Excalidraw only through external links or iframes:** Rejected as the primary path because it would interrupt the study loop; external links remain as fallbacks.
3. **Vendor Excalidraw locally:** Rejected for now because vendoring large generated assets would make the repository noisy and harder to review.
4. **Use a custom domain immediately:** Deferred. The first public target is the standard GitHub Pages project domain.
5. **Copy interaction code from inspiration sites:** Rejected. They informed product patterns only.

## Consequences

- The app depends on CDN availability for the embedded Excalidraw experience; all canonical content, Q&A, Archify diagrams, and progress tracking still work without that dependency.
- GitHub Pages deployment requires the repository Pages setting to use GitHub Actions. The workflow is present in `.github/workflows/pages.yml`.
- Any future migration to a custom domain should preserve relative paths or introduce explicit base-path handling.

## Status

- **Created**: 2026-11-27
- **Status**: Accepted
