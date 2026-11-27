# Implementation Plan: Interactive Interview Knowledge Base

## Objective

Transform the repository from static Markdown interview notes into a rigorous, English-only, interview-ready study platform with:

1. A complete AI engineering knowledge-base section based on the public outlines of the five ByteByteGo live courses.
2. Interview question banks with concise answer previews and authoritative references for every topic.
3. Clearer, more consistent explanations across the existing Java/backend/architecture content.
4. An interactive study experience inspired by the learning structure of `byte-sized-algorithms.vercel.app` for general topics.
5. A visual system-design experience inspired by `designed-to-scale.vercel.app`.
6. Archify-generated interactive architecture diagrams embedded throughout the content.

## Scope Guardrails

- Do not copy proprietary course material. Use only the public course outlines as topic maps and write original explanations.
- Do not hallucinate facts, citations, or capabilities. Prefer primary sources, official documentation, and peer-reviewed/arXiv papers.
- Keep Markdown useful on GitHub; the interactive site is an additional study layer, not a replacement for readable source content.
- Preserve the repository's direct, concise style. Long prose is avoided.
- No runtime dependencies are required for the static study app.

## Work Breakdown

### Phase 1 — Research and information architecture

- [x] Inventory all existing topic files and context documents.
- [x] Extract public topic outlines from the five ByteByteGo course pages.
- [x] Inspect the two reference study experiences for interaction patterns, not implementation copying.
- [x] Define topic taxonomy, lesson format, question-bank format, and visual-diagram coverage.
- [x] Create an ADR for the interactive platform and AI expansion.

### Phase 2 — AI knowledge base

Create original English content under `ai/`:

1. `ai-engineering-foundations.md`
   - LLM lifecycle, pre-training, decoding, post-training, evaluation
   - Prompting, context engineering, adaptation spectrum
   - RAG, retrieval, chunking, hybrid search, reranking, faithfulness
   - Agents, workflows, tools, MCP, multi-step reasoning, evaluation
   - Reasoning models and inference-time scaling

2. `production-ai-systems.md`
   - Prototype-to-production architecture
   - Data/model pipelines, reproducibility, registries
   - Serving, inference optimization, latency/cost trade-offs
   - Evaluation, monitoring, drift, progressive delivery
   - Security, governance, OWASP LLM Top 10, NIST AI RMF
   - Platform scaling, HITL gates, incident response

3. `ai-cost-optimization.md`
   - Tokenomics and unit economics
   - Gateways, telemetry, attribution, observability
   - Exact/semantic/provider caching
   - Context compression and memory hygiene
   - Distillation, routing, cascades, router evaluation
   - Agentic cost control and runaway-loop prevention

4. `agentic-engineering-claude-code.md`
   - Agentic loop and permission model
   - Context engineering with `CLAUDE.md` and persistent memory
   - Skills, hooks, MCP, browser automation
   - Parallel agents and worktree isolation
   - Agentic validation harnesses and the five pillars

5. `ai-product-engineering-youtube.md`
   - Product decomposition and AI-directed implementation
   - Full-stack architecture for a YouTube-like product
   - Auth, upload, storage, generated media pipeline
   - Multimodal embeddings, pgvector search, related videos
   - Deployment, analytics, testing, and production workflows

Each file includes:
- Learning objectives
- Architecture/flow diagrams
- Interview-ready explanations
- Common interview questions with answer previews
- Primary references

### Phase 3 — Upgrade existing topics

For each existing root topic file:

- Add a consistent “How to use this in an interview” section.
- Add a topic-specific interview question bank.
- Each question gets a concise answer preview and authoritative references.
- Add or repair diagrams where the topic benefits from a visual model.
- Normalize headings and study flow without destroying existing concise content.
- Add a short references section.

Files:

- `java-fundamentals.md`
- `java-multithreading.md`
- `spring-boot.md`
- `microservices-patterns.md`
- `system-design.md`
- `distributed-systems-architecture.md`
- `docker-kubernetes.md`
- `design-patterns-solid.md`
- `database-caching.md`
- `messaging-event-driven.md`
- `solidity-blockchain.md`
- `kotlin-language.md`

### Phase 4 — Archify visual layer

Create validated Archify HTML diagrams in `diagrams/` for at least one major visual model per topic, prioritizing:

- AI production platform
- Enterprise RAG pipeline
- Agent workflow and tool governance
- AI cost-control loop
- System-design scaling path
- Microservices architecture
- Kubernetes runtime
- Database/cache request path
- Event-driven architecture
- Spring request/transaction path
- Java concurrency memory model
- EVM transaction lifecycle
- Kotlin coroutine execution
- AI video-product architecture

Embed or link these artifacts from Markdown and the interactive app.

### Phase 5 — Interactive study app

Build a dependency-free static app:

- `index.html` — root redirect
- `app/index.html` — general study experience
- `app/system-design.html` — System Design Lab
- `app/assets/app.css`
- `app/assets/study.js`
- `app/assets/design.js`
- `app/assets/data.js` — generated from canonical Markdown

Core features:

- Hash-based routing
- Topic dashboard grouped by track
- Sidebar course tree
- Step-through lesson player
- Search across topics/questions
- Dark/light theme
- Local progress tracking
- Interview answer previews and references
- Archify diagram embedding
- Responsive desktop/mobile layout

### Phase 6 — System Design Lab

Implement a dedicated visual mode inspired by `designed-to-scale.vercel.app`:

- Step-by-step architecture scenes
- Nodes/edges that appear and highlight as the learner advances
- Scaling journey from one server to a distributed architecture
- Scenario lessons: URL shortener, rate limiter, notification system, chat system, AI video platform
- Right-side explanation panel with problem/action/trade-off
- Interview prompts and trade-off checklists

### Phase 7 — Validation and repository hygiene

- Validate Markdown structure and internal links.
- Validate all Archify artifacts through the Archify finalize gate.
- Run a local static server and smoke-test routes/assets.
- Update `README.md`.
- Update `context/intent/project-intent.md` and feature intent files.
- Add `context/intent/feature-ai-engineering.md`.
- Update `context/evolution/changelog.md`.
- Update `AGENTS.md` project structure now that `ai/`, `app/`, `diagrams/`, and `tools/` are introduced.

### Phase 8 — Public roadmap UX and deployment

- [x] Inspect UX patterns from Hello Interview, TryExponent/Aced, and roadmap-style learning sites as inspiration only.
- [x] Replace the sparse entry experience with an index-first roadmap home.
- [x] Add local topic states (`learning` / `done`) and visible progress.
- [x] Split topic study into Content, Q&A practice, Visual model, Draw, and Review modes.
- [x] Integrate Excalidraw whiteboards for topics and System Design Lab scenarios.
- [x] Preserve hash-based deep links and add mode-based routes.
- [x] Add GitHub Pages Actions deployment using the repository root as a static artifact.
- [x] Keep all internal asset links relative so local serving and the `/interview-questions/` project-site path both work.

### Phase 9 — Adaptive visual models and expanded System Design Lab

- [x] Remove topic-level Excalidraw mode and keep whiteboard practice only in the System Design Lab.
- [x] Reduce general topics to four modes: Content, Q&A practice, Visual model, and Review.
- [x] Add per-question Archify visual mappings with stable focus nodes.
- [x] Synchronize System Design Lab Archify embeds with the active scenario and guided step.
- [x] Move scenarios into a canonical dataset at `data/system-design-scenes.json`.
- [x] Add `tools/build_design_data.py` to compile scenario data for the browser.
- [x] Add `tools/build_design_archify.py` to generate scenario-specific Archify IR candidates.
- [x] Expand the lab from five to sixteen scenarios covering foundational primitives and end-to-end designs.
- [x] Generate and validate scenario-specific Archify artifacts.
- [x] Align focus nodes with the step in which each component becomes visible.

## Second Iteration Completion Status

The roadmap UX, study-mode separation, Excalidraw integration, System Design Lab visual unification, and GitHub Pages workflow are implemented. The public URL is expected to be `https://jether2011.github.io/interview-questions/` after Pages is enabled and the workflow completes on `main`.

## Completion Status

All planned first-iteration phases have an implemented version. The AI modules, legacy-topic question banks, Archify artifacts, static apps, validation tooling, context updates, and documentation are present. The second iteration added the public roadmap UX, Excalidraw practice, and GitHub Pages deployment. The third iteration narrows Excalidraw to the System Design Lab, makes Archify visuals question/step-aware, and expands the lab to sixteen scenarios generated from a canonical dataset.

## Acceptance Criteria

- Every content page is in English.
- AI coverage reflects the public outlines of all five referenced courses without copying proprietary material.
- Every topic has common interview questions, answer previews, and authoritative references.
- Major architectural topics have validated Archify diagrams.
- The static app opens locally with no package installation.
- General topics use a step-through study experience.
- System design has a dedicated visual scenario experience with sixteen guided scenarios.
- Archify visual models react to the selected question or guided step through stable focus-node deep links.
- Excalidraw is scoped to system-design whiteboard practice rather than every topic.
- The repository remains useful as plain Markdown on GitHub.
