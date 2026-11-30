# Project Intent: Interactive Interview Lab

## What

A hybrid interview-preparation platform for senior backend engineers covering Java, Kotlin, Spring, microservices, distributed systems, system design, databases, messaging, blockchain, modern AI engineering, and evidence-backed company-specific preparation. The public interactive product is branded **JInterview Lab**.

The repository has three layers:

1. **Canonical Markdown** — detailed study notes readable directly on GitHub.
2. **Interview question banks** — common questions with concise answer previews and authoritative references.
3. **Interactive study experiences** — a dependency-free static app, guided visual lessons, local spaced repetition, and Archify-generated visual artifacts. Optional Remotion video authoring is isolated from the deployed runtime.

## Why

Dense Markdown is portable but not ideal for active rehearsal. Interactive study sites are engaging but often sacrifice depth or source transparency. This project combines both: canonical technical notes remain auditable, while the app supports repetition, progress tracking, visual reasoning, and answer rehearsal.

The AI expansion exists because senior backend interviews increasingly include LLM systems, RAG, agentic workflows, AI cost control, production AI operations, and AI-assisted software delivery.

## Design Principles

1. **Accuracy over volume** — no hallucinated claims or unsupported references.
2. **Answer previews first** — fast interview rehearsal before deep reading.
3. **Canonical Markdown remains portable** — the app is an additional layer, not a lock-in mechanism.
4. **Visual reasoning** — architecture topics use Mermaid in Markdown and validated Archify artifacts for interactive exploration.
5. **Trade-off-driven answers** — senior explanations mention cost, latency, consistency, security, operations, and failure modes.
6. **Original content only** — public course outlines may guide coverage, but explanations are original and reference-backed.

## Current Features

### Core Backend

- [Java Fundamentals](feature-java-fundamentals.md)
- [Multithreading](feature-multithreading.md)
- [Kotlin Language](feature-kotlin-language.md)
- [Spring Boot](feature-spring-boot.md)
- [Microservices](feature-microservices.md)
- [Distributed Systems](feature-distributed-systems.md)
- [Docker & Kubernetes](feature-docker-kubernetes.md)
- [Design Patterns](feature-design-patterns.md)
- [Database & Caching](feature-database-caching.md)
- [Messaging & EDA](feature-messaging.md)
- [Solidity & Blockchain](feature-solidity-blockchain.md)

### System Design

- [System Design](feature-system-design.md)
- Interactive System Design Lab with seventeen progressive architecture scenarios covering foundational primitives, end-to-end interview designs, and food-delivery marketplace architecture.

### AI Engineering

- [AI Engineering Track](feature-ai-engineering.md)
- Five modules: AI engineering foundations, production AI systems, AI cost optimization, agentic engineering with Claude Code, and AI product engineering through a YouTube-like product case.

### Company Interview Preparation

- [Food Delivery Company Interview Preparation](feature-food-delivery-interviews.md)
- Two modules: evidence-backed technical concepts and food-delivery marketplace system design, focused on iFood with Uber Eats and DoorDash transfer practice.

### Interactive Platform

- `app/index.html` — JInterview Lab guided-roadmap experience with portrait-derived branding, orientation cards, collapsible navigation, topic states, search, progress, keyboard navigation, canonical deep-dives, concise answer-depth frames, Q&A practice, mock rehearsal timing, local spaced repetition, guided step-through Archify visual lessons, and review queues.
- `app/system-design.html` — progressive visual system-design scenarios with collapsible scenario navigation, guided delivery steps, step-synchronized Archify references, and per-scenario Excalidraw whiteboards.
- [JInterview Lab Interactive Learning Platform](feature-interactive-platform.md) — interaction, brand, visual-design, visual-lesson, spaced-repetition, and optional video-authoring intent.
- [SaaS Platform Transformation](feature-saas-platform.md) — planned multitenant commercial product: Next.js/NestJS/MongoDB/Redis/Stripe/Resend on Hostinger, implemented story by story per `docs/saas/stories.md`.
- `diagrams/` — validated standalone Archify artifacts.
- `tools/build_study_data.py` — regenerates the static app data catalog from canonical Markdown.
- `tools/build_design_data.py` — compiles the canonical system-design scenario dataset.
- `tools/build_design_archify.py` — generates scenario-specific Archify IR candidates.
- `tools/validate_study_platform.py` — validates links, data integrity, and required assets.
- `.github/workflows/pages.yml` — deploys the static site to GitHub Pages for public access under the project-site subpath.

## Source Integrity

AI module coverage is organized from the public topic outlines of these ByteByteGo live courses:

- AI Engineering Fundamentals
- Build Production Grade AI Systems
- AI Cost Optimization
- Build with Claude Code
- Rebuild YouTube with AI

The written explanations are original study notes and cite primary documentation, papers, or authoritative references. They are not copied course material.

## Status

- **Status**: Active
- **Last updated**: 2026-11-30
- **Format**: Markdown, dependency-free static HTML/CSS/JS, Archify HTML artifacts, local static media, isolated optional Remotion authoring workspace, GitHub Pages static deployment
