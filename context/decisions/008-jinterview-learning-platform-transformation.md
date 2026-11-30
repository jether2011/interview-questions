# Decision: JInterview Lab Learning-Platform Transformation

## Context

The interactive platform already contains a substantial interview-preparation catalog: 19 topics, 281 questions, 185 deep-dive sections, 17 system-design scenarios, and validated Archify artifacts. The first usability iteration added guided roadmaps, collapsible navigation, answer-depth frames, and pannable visual models.

A comparative analysis of `archify.si` and the TLS first-visit explainer showed a larger product opportunity. The current application still behaves primarily as an interactive question index. The visual models are useful diagrams, but they are not yet guided learning artifacts. The brand is generic, the visual system is a retrofit over earlier CSS, the hero lacks internal horizontal padding, and the learning loop does not yet include true spaced repetition or a deliberate visual-explanation step.

The user approved a phased transformation into **JInterview Lab**, a personal interview-learning platform inspired by the clarity, typography, panel structure, and evidence-oriented learning model of Archify without copying proprietary assets or content.

## Decision

### 1. Product direction

Position the product as:

> A guided interview rehearsal system that helps senior engineers orient, learn, recall, visualize, explain, and review.

The platform should not become a passive video course or a visually attractive but shallow question list. Active recall, concise canonical answers, visual reasoning, production trade-offs, and source transparency remain the core learning model.

### 2. Brand system

Rename the product to **JInterview Lab**, where `J` represents Jether.

Use the user's locally stored profile photo as the origin of the brand system. Because a photographic portrait is not legible at very small sizes, use a two-level identity:

1. a portrait-derived avatar/badge for header, logo, touch icons, and larger brand surfaces;
2. a high-contrast simplified favicon derivative for 16px and 32px use.

Do not hotlink the LinkedIn image at runtime. Copy and optimize the source image inside the repository.

### 3. Visual design system

Adopt an original Archify-inspired design language based on these principles:

- clean grotesk titles using Space Grotesk;
- readable body text using Inter;
- technical labels and metadata using JetBrains Mono;
- restrained editorial emphasis using Fraunces italic only where useful;
- solid reading surfaces rather than frosted-glass panels;
- precise 1px borders, minimal shadows, strong spacing rhythm, and consistent control heights;
- impactful warm orange/amber accents balanced by teal/cyan progress or signal colors;
- complete dark and light theme parity;
- visible focus states and reduced-motion support.

Refactor the current retrofit CSS toward a token-driven design system instead of adding a third competing stylesheet.

### 4. Visual Model becomes Visual Lesson

Transform Visual Model from “question list plus iframe” into a guided visual lesson inspired by the TLS explainer pattern:

1. conclusion or visual thesis first;
2. guided numbered steps;
3. a large interactive diagram stage;
4. step-driven focus synchronization;
5. interview prompts and senior nuance;
6. production checks, failure modes, and trade-off panels;
7. sources or canonical deep links.

The first complete pilot is the food-delivery marketplace system-design topic because it is directly relevant to the user's iFood, Uber Eats, and DoorDash preparation.

The preferred integration mechanism is same-origin iframe hash synchronization using Archify's existing `#focus=<node-id>` behavior. If that proves unreliable, introduce a small controlled `postMessage` bridge during artifact generation.

### 5. Learning loop evolution

Evolve the platform around this loop:

```text
Orient → Learn → Recall → Visualize → Explain → Review
```

The home page should orient the learner around continuation, pending review, and recommended next steps rather than only listing topics. Review should become a real local spaced-repetition system with confidence ratings and due dates. Practice should support deliberate rehearsal without requiring external services or user accounts.

### 6. Remotion position

Remotion is technically feasible but should not become part of the core runtime yet.

Rationale:

- the current app is intentionally dependency-free static HTML/CSS/JS;
- Remotion normally introduces Node, React, bundling, rendering workflows, and a source-available proprietary license;
- interactive step-through visual lessons provide more learning value than passive video;
- embedding `@remotion/player` would force a frontend architecture migration before the learning model justifies it.

Use Remotion only as an isolated authoring/rendering pilot for branded videos. Rendered MP4/WebM output may be embedded with normal static `<video>` elements. Consider a React/Vite migration only if interactive video becomes a proven core requirement.

### 7. Implementation strategy

Implement in phases:

1. **Brand and design-system foundation** — name, icons, favicon, typography, theme tokens, hero spacing, and removal of frosted-glass reading surfaces.
2. **Visual Lesson MVP** — guided visual-learning layout and food-delivery pilot.
3. **Learning loop** — dashboard orientation, spaced repetition, confidence ratings, and rehearsal support.
4. **Remotion pilot** — isolated video workspace and static output integration where useful.
5. **Hardening and scale** — validation, performance, accessibility, documentation, and maintainable architecture.

Prefer incremental modernization of the existing static app over a full rewrite. Do not introduce a frontend framework unless a later accepted decision explicitly requires it.

## Rationale

- The strongest Archify pattern is not only its visual style; it is the combination of conclusion-first explanation, inspectable artifacts, validation, and source transparency.
- A photographic brand asset requires derivative simplification to remain legible at favicon sizes.
- CSS tokens and consistent primitives are prerequisites for reliably implementing polished dark and light themes.
- Interactive guided diagrams support active reasoning better than passive videos.
- Offline-rendered video can complement learning without compromising the static deployment model.
- Incremental migration preserves the existing content pipeline and avoids rewriting working functionality unnecessarily.

## Alternatives Considered

1. **Copy the Archify visual implementation exactly:** Rejected. The goal is to match quality and structural principles, not copy proprietary design assets or implementation wholesale.
2. **Use the raw profile photo as the only favicon:** Rejected because facial detail is not legible at 16px.
3. **Embed Remotion Player immediately:** Rejected because it introduces React/build complexity and licensing considerations before video has proven learning value.
4. **Rewrite the entire app in React/Vite now:** Rejected as unnecessary risk. The static architecture is sufficient for the initial transformation.
5. **Keep the visual model as a pan/zoom iframe only:** Rejected because it does not teach learners how to read the architecture.

## Consequences

- Brand assets must be generated and committed locally.
- The CSS refactor must reduce competing overrides and `!important` usage over time.
- Visual lesson metadata must stay synchronized with stable Archify node IDs.
- New interactive behavior must remain static-hosting compatible with GitHub Pages.
- Remotion work must remain isolated until/unless a future decision accepts a React runtime.
- Changelog, project intent, and interactive-platform feature documentation must be updated after implementation.

## Acceptance Criteria

### Brand

- Header reads `JInterview Lab`.
- Favicon is legible at 16px and 32px.
- App icons and manifest exist.
- No runtime dependency on the LinkedIn image URL.

### Visual foundation

- Hero content has explicit horizontal padding and no longer touches the border.
- Dark and light themes use centralized tokens.
- Reading surfaces are solid rather than frosted glass.
- Typography is visibly cleaner and consistent across the app.
- Focus states remain accessible.

### Visual Lesson

- Diagram occupies a substantially larger and clearer stage.
- Food-delivery pilot has guided steps.
- Step selection updates explanatory content and diagram focus.
- Steps include interview prompts, senior nuance, or production checks.
- Trade-offs/failure modes/canonical sources are visible.

### Learning loop

- Home orients the learner around continuation and review.
- Review supports confidence ratings and due scheduling.
- Existing progress remains locally persisted.

### Remotion

- Pilot remains isolated from the app runtime or is clearly documented as optional.
- Static hosting remains functional without Node dependencies.

## Status

- **Created**: 2026-11-30
- **Status**: Accepted
