# Feature: SaaS Platform Transformation (Multi-Tenant Commercial Product)

## What

The planned transformation of JInterview Lab from a static personal study app into a commercial multitenant SaaS: Next.js frontend, NestJS API, MongoDB content database, Redis cache/queues, Remotion video pipeline, NGINX gateway chain with Caddy TLS, Stripe billing (lite/pro/premium, AI gated to premium), Resend transactional email, OTP roadmap, and a secure dynamic content API consumable by external apps.

## Why

The static app cannot be sold: no accounts, no plan gating, content baked into bundles, progress trapped in one browser. The user will sell access on a Hostinger VPS and author content dynamically — including from other applications.

## Documentation set

- Master decision: [ADR-009](../decisions/009-saas-platform-transformation.md)
- [docs/saas/architecture.md](../../docs/saas/architecture.md) — system context, containers, flows, multitenancy ERD, API surface
- [docs/saas/infrastructure.md](../../docs/saas/infrastructure.md) — concrete compose/Caddy/NGINX/env configs + Hostinger runbook
- [docs/saas/security.md](../../docs/saas/security.md) — threat model and controls
- [docs/saas/stories.md](../../docs/saas/stories.md) — epic/story backlog, attacked one story at a time
- Interactive artifact: [diagrams/saas-target-architecture.html](../../diagrams/saas-target-architecture.html)

## Invariants during the whole migration

1. The static app stays live and unchanged until the parity cutover story (E5-S6).
2. Security patterns follow the paw-motion-ai audited reference: exact /32 proxy trust, dev/prod port discipline with `!reset`, volatile internal Redis, shadow→enforce rate limiting, feature-flagged email/AI with graceful degradation.
3. Tenant isolation is enforced in one data-access layer and proven by automated tests, never by convention.
4. Subscription state is written only by the signature-verified Stripe webhook.
5. Canonical content quality rules from AGENTS.md still apply to seeded and authored content.

## Status

- **Created**: 2026-11-30
- **Status**: In progress — foundation/content/API epics are implemented; the dev compose stack and NGINX edge chain are live-verified; E5-S3 practice + recall is implemented and Docker-verified. Next frontend parity slice: E5-S4 visual lessons + Archify embedding.
