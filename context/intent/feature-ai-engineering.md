# Feature: AI Engineering Track

## What

A complete AI interview-preparation track covering modern AI engineering from model fundamentals through production operations, cost control, agentic software delivery, and end-to-end AI product engineering.

The track lives in `ai/` and contains five modules:

1. `ai-engineering-foundations.md` — LLM lifecycle, decoding, adaptation, RAG, agents, reasoning, evaluation.
2. `production-ai-systems.md` — data/model pipelines, serving, inference optimization, monitoring, security, governance, progressive delivery.
3. `ai-cost-optimization.md` — tokenomics, unit economics, telemetry, caching, compaction, routing, distillation, runaway-agent control.
4. `agentic-engineering-claude-code.md` — agentic loops, permissions, context engineering, memory, skills, MCP, hooks, worktrees, validation harnesses.
5. `ai-product-engineering-youtube.md` — AI-directed product decomposition, full-stack video architecture, media generation, auth/upload/storage, multimodal search, deployment, analytics, testing.

## Why

AI engineering interviews now test more than model definitions. Candidates are expected to explain production boundaries, retrieval quality, evaluation, inference economics, security, human approval gates, agent failure modes, and how AI changes software delivery. A single overview file would be too shallow and difficult to navigate.

## Acceptance Criteria

- [x] Coverage organized from the public outlines of all five requested ByteByteGo course tracks.
- [x] Original explanations; no copied proprietary course material.
- [x] Interview question bank in every module.
- [x] Answer preview for every question.
- [x] References for every answer.
- [x] Detailed sections beyond the answer previews.
- [x] Archify diagram linked from every module.
- [x] Mermaid visual summary retained in canonical Markdown.
- [x] Modules included in the interactive app catalog.

## Study Order

1. AI Engineering Foundations
2. Production AI Systems
3. AI Cost Optimization
4. Agentic Engineering with Claude Code
5. AI Product Engineering: YouTube

## Source Track References

- [AI Engineering Fundamentals](https://live.bytebytego.com/courses/ai-engineering)
- [Build Production Grade AI Systems](https://live.bytebytego.com/courses/production-ai)
- [AI Cost Optimization](https://live.bytebytego.com/courses/ai-cost)
- [Build with Claude Code](https://live.bytebytego.com/courses/claude-code)
- [Rebuild YouTube with AI](https://live.bytebytego.com/courses/youtube-ai)

## Related

- [Project Intent](project-intent.md)
- [Decision: Interactive AI Study Platform](../decisions/005-interactive-ai-study-platform.md)
- [AI README](../../ai/README.md)

## Status

- **Created**: 2026-11-27
- **Status**: Active
- **Files**: `ai/*.md`, `diagrams/ai-*.html`, `app/assets/data.js`
