# JInterview Lab: Senior Backend, System Design, and AI Engineering

JInterview Lab is a guided interview rehearsal platform for senior Java/backend engineers expanding into distributed systems, system design, blockchain, Kotlin, modern AI engineering, and evidence-backed company-specific food-delivery interview preparation.

The repository now has three layers:

1. **Canonical Markdown** — detailed, GitHub-readable study notes.
2. **Interview question banks** — concise answer previews backed by authoritative references.
3. **Interactive study apps, guided visual lessons, and Archify diagrams** — step-through rehearsal, visual architecture learning, local spaced repetition, and optional pre-rendered motion recaps.

## Quick Start

No package installation is required to run the learning apps.

```bash
python3 -m http.server 8765
```

Open:

- General study app: <http://127.0.0.1:8765/app/index.html>
- System Design Lab: <http://127.0.0.1:8765/app/system-design.html>
- Repository root redirect: <http://127.0.0.1:8765/>

The deployed apps are dependency-free static HTML/CSS/JavaScript. Progress and spaced-repetition state are stored in browser `localStorage`. The optional Remotion pilot in `video/` is an isolated authoring workspace and is not required at runtime.

### Hosted version

GitHub Pages deployment is configured through `.github/workflows/pages.yml`. After the workflow runs on `main`, the public project site is:

<https://jether2011.github.io/interview-questions/>

The site is a project page, so internal links intentionally use relative paths that work both locally and under the `/interview-questions/` subpath.

## Interactive Experiences

### General Topics

`app/index.html` now opens directly on a roadmap-style study index rather than a sparse landing screen. It provides:

- 19 topic modules grouped into Backend Engineering, System Design, AI Engineering, and Company Interview Prep tracks
- guided track roadmaps with ordered stages, checkpoints, progress, and deep links into topics or System Design Lab scenarios
- persistent collapsible lateral navigation
- roadmap states (`start`, `learning`, `done`) with local progress
- 281 interview questions
- four study modes per topic: **Content**, **Q&A practice**, **Visual model**, and **Review**
- portrait-derived JInterview Lab brand, favicon, app icons, manifest, and local editorial typography
- orientation cards for continuation, due recall, visual lessons, and System Design Lab
- hidden/revealable core answers
- concise answer-depth frames with a senior nuance, production measurement close, and canonical deep-dive links
- local spaced repetition with `again`, `hard`, `good`, and `easy` confidence ratings
- two-minute mock rehearsal timer for interview-style answer attempts
- authoritative reference links
- deep-dive sections parsed from canonical Markdown
- searchable roadmap and lesson navigation
- hash-based deep links such as `#/java-fundamentals/practice`
- keyboard navigation (`←`, `→`, `R`, `D`, `1`-`4`)
- guided Visual Lessons with conclusion-first thesis, numbered steps, trade-offs, failure modes, production checks, and canonical links
- question/step-synchronized Archify diagrams with focused architectural components
- mouse-grab panning, zoom controls, reset, and a native-interaction toggle for visual models
- a complete food-delivery marketplace Visual Lesson pilot plus an optional 12-second Remotion-rendered motion recap
- persistent dark/light themes using solid, crisp editorial surfaces rather than frosted-glass panels

### System Design Lab

`app/system-design.html` provides a Designed-to-Scale-inspired visual workflow:

- 17 progressive node/edge architecture scenarios
- guided interview steps
- scenario briefings and execution checklists
- scaling, request lifecycle, load balancing, caching/CDN, replication/failover, sharding/consistent hashing, unique IDs, consensus, queues/events, realtime updates, observability, URL shortener, rate limiter, notification system, chat system, news feed, and food-delivery marketplaces
- persistent collapsible scenario navigation
- answer previews and references
- scenario-specific Archify references that focus the component associated with the current guided step
- integrated Excalidraw whiteboards saved locally per scenario
- deep links such as `#/url-shortener/2`

## Content Index

### Core Backend Track

| Topic | File | Key Areas |
|---|---|---|
| Java Fundamentals | [java-fundamentals.md](./java-fundamentals.md) | OOP, collections, HashMap internals, exceptions, Streams, Java 8-21 |
| Java Multithreading | [java-multithreading.md](./java-multithreading.md) | JMM, contention, race conditions, virtual threads, 10k RPS |
| Kotlin | [kotlin-language.md](./kotlin-language.md) | Null safety, data/sealed classes, coroutines, Flow, Java interop |
| Spring Boot | [spring-boot.md](./spring-boot.md) | DI, auto-configuration, bean lifecycle, transactions, JPA, security |
| Microservices | [microservices-patterns.md](./microservices-patterns.md) | Discovery, API gateway, resilience, sagas, CQRS, event sourcing |
| Distributed Systems | [distributed-systems-architecture.md](./distributed-systems-architecture.md) | Consensus, consistency, replication, fault containment, DDD |
| Docker & Kubernetes | [docker-kubernetes.md](./docker-kubernetes.md) | Images, containers, control plane, workloads, probes, HPA |
| Database & Caching | [database-caching.md](./database-caching.md) | Indexes, MVCC, isolation, sharding, Redis, cache patterns |
| Messaging & EDA | [messaging-event-driven.md](./messaging-event-driven.md) | Kafka, delivery semantics, outbox, DLQ, schema evolution |
| Design Patterns & SOLID | [design-patterns-solid.md](./design-patterns-solid.md) | SOLID, GoF patterns, enterprise patterns, trade-offs |
| Solidity & Blockchain | [solidity-blockchain.md](./solidity-blockchain.md) | EVM transactions, gas, reverts, security, contract testing |

### System Design

| Topic | File | Key Areas |
|---|---|---|
| System Design | [system-design.md](./system-design.md) | Interview framework, CAP/PACELC, scaling, caching, sharding, REST API design, URL shortener, rate limiter, notification system, chat system, news feed |


### Company Interview Prep Track

| Topic | File | Key Areas |
|---|---|---|
| Food Delivery Technical Interviews | [food-delivery-technical-interview.md](./food-delivery-technical-interview.md) | iFood/Uber Eats/DoorDash evidence, JVM, tests, data modeling, messaging, resilience, Kubernetes, observability, API security |
| Food Delivery System Design | [food-delivery-system-design.md](./food-delivery-system-design.md) | Ordering, restaurant acceptance, geo search, feed, dispatch, batching, ETA, tracking, payments, payouts, reliability |

### AI Engineering Track

The AI track is in [ai/README.md](./ai/README.md). It contains original study material organized from the public topic outlines of five ByteByteGo live courses; it does not copy proprietary course content.

| Module | File | Focus |
|---|---|---|
| AI Engineering Foundations | [ai/ai-engineering-foundations.md](./ai/ai-engineering-foundations.md) | LLM foundations, adaptation, RAG, agents, reasoning, evaluation |
| Production AI Systems | [ai/production-ai-systems.md](./ai/production-ai-systems.md) | Deployment, pipelines, serving, monitoring, security, governance |
| AI Cost Optimization | [ai/ai-cost-optimization.md](./ai/ai-cost-optimization.md) | Tokenomics, telemetry, caching, context control, routing, agent cost loops |
| Agentic Engineering with Claude Code | [ai/agentic-engineering-claude-code.md](./ai/agentic-engineering-claude-code.md) | Agentic loops, memory, skills, MCP, hooks, worktrees, validation |
| AI Product Engineering: YouTube | [ai/ai-product-engineering-youtube.md](./ai/ai-product-engineering-youtube.md) | Product decomposition, full-stack implementation, media pipelines, multimodal search |

## Archify Visual Artifacts

Validated standalone interactive diagrams live in [diagrams/](./diagrams/). Major examples:

- [AI engineering foundations](diagrams/ai-engineering-foundations.html)
- [Production AI platform](diagrams/production-ai-platform.html)
- [AI cost-control loop](diagrams/ai-cost-control-loop.html)
- [Agentic engineering loop](diagrams/agentic-engineering-loop.html)
- [AI video product architecture](diagrams/ai-video-product-architecture.html)
- [Food delivery marketplace](diagrams/system-design-lab-food-delivery-platform.html)
- [System design scaling path](diagrams/system-design-scaling-path.html)
- [Microservices runtime](diagrams/microservices-runtime.html)
- [Kubernetes runtime](diagrams/kubernetes-runtime.html)
- [Event-driven pipeline](diagrams/event-driven-pipeline.html)
- [EVM transaction lifecycle](diagrams/evm-transaction-lifecycle.html)

## How to Study

1. **Orient** — use the home cards and guided roadmap to choose the next dependency-ordered step.
2. **Learn selectively** — use canonical deep-dive sections to correct weak spots rather than rereading everything.
3. **Recall aloud** — attempt the answer before revealing it; use the two-minute mock timer when rehearsing interview delivery.
4. **Visualize** — move through the guided Visual Lesson steps and explain why each architectural boundary exists.
5. **Rate recall honestly** — `again`, `hard`, `good`, or `easy` schedules the next local spaced-repetition review.
6. **Draw system designs from memory** — use the Excalidraw whiteboard inside the System Design Lab, then compare with the scenario-specific Archify model.
7. **Finish with measurement** — metrics, tests, evaluation, rollout, and operational evidence.

## Maintenance

Regenerate the app's data catalog after editing Markdown question banks, and regenerate the scenario catalog after editing `data/system-design-scenes.json`:

```bash
python3 tools/build_study_data.py
python3 tools/build_design_data.py
python3 tools/build_design_archify.py
```

After rebuilding scenario Archify candidates, finalize changed artifacts with the Archify CLI before committing.

Validate internal links, generated data, diagrams, and required assets:

```bash
python3 tools/validate_study_platform.py
python3 tools/smoke_static_app.py
node --check app/assets/study.js
node --check app/assets/design.js
node --check app/assets/excalidraw-loader.js
```



## SaaS Transformation (In Progress)

JInterview Lab is being transformed into a commercial multitenant SaaS: Next.js + NestJS + MongoDB + Redis + Remotion + Stripe + Resend behind a security-hardened Caddy/NGINX edge chain on a Hostinger VPS. The development compose stack, NGINX edge chain, content API, auth foundation, billing/email/AI/video slices, and the server-backed practice/recall loop are implemented; remaining frontend parity work is tracked story by story. See [docs/saas/](docs/saas/README.md), [ADR-009](context/decisions/009-saas-platform-transformation.md), and the interactive [target architecture diagram](diagrams/saas-target-architecture.html).

## Optional Remotion Video Pilot

The `video/` directory contains an isolated Remotion authoring workspace used to render the branded food-delivery motion recap. It is not part of the deployed app runtime. To inspect or regenerate it:

```bash
npm install --prefix video
cd video
npx remotion render src/index.js FoodDeliveryVisualLesson output/food-delivery-visual-lesson.mp4 --codec=h264 --crf=23
```

The committed app uses the static output in `app/assets/media/` through a normal `<video>` element. Remotion is source-available rather than OSI open source; re-check licensing before broader organizational use.

## Content Principles

- English only
- technically accurate, reference-backed answers
- concise previews plus deeper canonical explanations
- no copied proprietary course material
- original diagrams and original explanations
- direct discussion of trade-offs, failure modes, and operational evidence

## Author

Jether Rodrigues do Nascimento — [jetherrodrigues@gmail.com](mailto:jetherrodrigues@gmail.com)
