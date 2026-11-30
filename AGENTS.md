# AGENTS.md

## Setup
No installation is required. Canonical content is Markdown, and the interactive app is dependency-free static HTML/CSS/JS. Serve locally with `python3 -m http.server 8765` and open `app/index.html` or `app/system-design.html`.

## Content Style Rules

### Writing Principles
- **Direct answers** — no filler, no "It's important to note that..."
- **Minimal code** — only what illustrates the concept; keep it under 20 lines
- **English only** — all content in English
- **No hallucination** — only write what you know is technically correct

### Format Conventions
- Questions as `###` headings (natural language, not numbered)
- Code blocks with language tag: ` ```java ` / ` ```solidity ` / ` ```yaml `
- Comparison tables for "vs" questions
- Mermaid diagrams for architecture, flow, state machine, sequence topics in Markdown
- Archify standalone artifacts for major interactive architecture visuals
- Short, scannable answers — not paragraphs of prose

### When to Use Mermaid and Archify
- Sequence diagrams: auth flows, distributed transactions, event flows
- Flowcharts: architecture components, decision trees, request paths
- State diagrams: circuit breaker states, lifecycle stages
- Prefer Mermaid over ASCII art in Markdown
- Use Archify for validated interactive diagrams in `diagrams/`

## Context Files to Load

Before any work:
- `@context/intent/project-intent.md` (always)
- `@context/intent/feature-*.md` (for the specific topic)
- `@context/evolution/changelog.md` (to understand recent changes)

## Project Structure

```
root/
├── AGENTS.md                              # This file
├── README.md                              # Project overview
├── context/
│   ├── intent/
│   │   ├── project-intent.md
│   │   └── feature-*.md
│   ├── decisions/
│   │   └── 00N-*.md
│   ├── knowledge/patterns/
│   └── evolution/
│       └── changelog.md
├── java-fundamentals.md
├── java-multithreading.md
├── spring-boot.md
├── microservices-patterns.md
├── system-design.md
├── food-delivery-technical-interview.md
├── food-delivery-system-design.md
├── distributed-systems-architecture.md
├── docker-kubernetes.md
├── design-patterns-solid.md
├── database-caching.md
├── messaging-event-driven.md
├── solidity-blockchain.md
├── kotlin-language.md
├── ai/                                      # AI engineering modules
├── app/                                     # dependency-free interactive study apps
├── data/                                    # canonical structured scenario datasets
├── diagrams/                                # validated Archify HTML artifacts
├── tools/                                   # data generation + validation scripts
├── video/                                   # optional isolated Remotion authoring pilot (not runtime-required)
├── .github/workflows/pages.yml              # GitHub Pages deployment
└── index.html                               # redirect to app/index.html
```

## AI Agent Rules

### Always
- Read context files before making changes
- Keep code examples minimal and correct
- Use Mermaid for lightweight architectural diagrams in Markdown
- Generate or update Archify artifacts for major architecture flows
- Update changelog.md after any changes
- Add new Q&A to the correct file (don't mix topics)

### Never
- Write verbose explanations — be direct
- Include hallucinated or uncertain content
- Use numbered questions (use natural `###` headings)
- Add emojis or decorative formatting
- Skip updating context files after changes

### After Any Changes
1. Update `context/evolution/changelog.md`
2. Update `context/intent/feature-<topic>.md` if new content added
3. Update `README.md` if new files or significant restructuring
4. If question banks or topic structure changed, run `python3 tools/build_study_data.py`
5. If system-design scenes changed, run `python3 tools/build_design_data.py` and `python3 tools/build_design_archify.py`, then finalize changed Archify artifacts
6. Run `python3 tools/validate_study_platform.py`, `python3 tools/smoke_static_app.py`, plus `node --check app/assets/study.js`, `node --check app/assets/design.js`, and `node --check app/assets/excalidraw-loader.js` when the app or links change

## Definition of Done

- [ ] Answer is direct and technically correct
- [ ] Code example is minimal and compiles
- [ ] Mermaid diagrams used where appropriate
- [ ] No verbose preamble or filler
- [ ] Changelog updated
