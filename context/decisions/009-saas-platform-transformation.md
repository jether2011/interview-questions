# Decision: SaaS Platform Transformation (Multi-Tenant JInterview Lab)

## Status

- **Created**: 2026-11-30
- **Status**: Accepted (planning) — implementation proceeds story by story per `docs/saas/stories.md`

## Context

JInterview Lab today is a dependency-free static application: 19 topics, 281 questions, 185 deep-dive sections, 17 system-design scenarios, guided visual lessons, Archify artifacts, a Remotion-rendered recap, and localStorage-only progress. It is excellent as a personal study tool, but it cannot be sold:

1. There are no accounts, no authentication, and no way to gate access by plan.
2. Content is baked into static bundles — creating questions, topics, visual lessons, or videos requires editing the repository and redeploying.
3. Progress, recall state, and Excalidraw sessions live in one browser and cannot follow the user.
4. There is no payment, email, or AI infrastructure.

The user will sell access to this application on a Hostinger VPS and wants a production-grade multitenant SaaS: Next.js frontend, Node.js backend, MongoDB, Redis cache, Remotion video pipeline, NGINX gateway, Caddy TLS, everything in Docker, Stripe billing with multiple plans (lite/pro-style tiers plus premium with AI access), Resend transactional email, OTP on the roadmap, and a secure dynamic content API so content can be authored by another app.

The security posture and deployment shape are modeled on the proven patterns of `github.com/i3focus/paw-motion-ai` (edge chain with fixed IPs and exact /32 proxy trust, dev/prod compose split with `!reset`, volatile internal Redis, shadow-then-enforce rate limiting, feature-flagged email/AI with graceful degradation, Hostinger VPS runbook).

## Decision

### 1. Monorepo, one repository, incremental migration

Keep everything in this repository as a monorepo. The existing static app remains live and untouched until the SaaS reaches feature parity; migration is incremental, not a big-bang rewrite.

```text
apps/
  web/        # Next.js (App Router, React 19, TypeScript)
  api/        # NestJS (Node 22 LTS, TypeScript)
  video/      # Remotion studio/compositions (existing pilot moves here)
packages/
  content-types/   # shared zod schemas: question, topic, lesson, scenario
  config/          # shared eslint/tsconfig/tailwind tokens
infra/
  docker/          # Dockerfiles
  nginx/           # gateway + backend-proxy templates
  Caddyfile
  docker-compose.yml         # development
  docker-compose.prod.yml    # production override
legacy/ or app/    # current static app, frozen, deleted after parity cutover
tools/seed/        # migration scripts: Markdown/data.js -> MongoDB global content
docs/saas/         # architecture, data model, security, infrastructure, stories
```

### 2. Backend framework: NestJS

NestJS over plain Express/Fastify. Rationale: modular DI architecture familiar to a Spring engineer (guards ≈ interceptors/filters, pipes ≈ validation, decorators ≈ annotations), first-class OpenAPI generation (needed because another app will consume the content API), and a mature ecosystem for validation, throttling, caching, and BullMQ queues.

### 3. Data: MongoDB + Mongoose, document-level multitenancy

MongoDB as requested, with Mongoose schemas shared as zod contracts in `packages/content-types`.

Tenancy model — this product is not classic org-multitenancy; it is **global-plus-private content**:

- Every content document carries `scope: "global" | "private"` and `ownerId` (null for global).
- **Global** content is authored by ADMIN and readable by every authenticated user.
- **Private** content is authored by a user and readable/writable only by that user.
- A `tenantId` field is present from day one (defaulting to the owner's user id) so team/org tenancy can be introduced later without migration pain.
- Isolation is enforced in exactly one place: a data-access/repository layer that injects the tenant filter into every query. Controllers never query models directly. Cross-tenant isolation is proven by automated tests, not by convention.

### 4. Cache and coordination: Redis, volatile, internal-only

Redis 8 (alpine) with `maxmemory 256mb`, `allkeys-lru`, no persistence — cache is volatile by design and never leaves the private subnet. Uses, in order of introduction: read-through cache for catalog reads, rate-limit counters, refresh-token rotation state, OTP secrets/attempt counters, AI response caching, BullMQ queues for video render and email jobs.

### 5. Edge chain: Caddy → NGINX gateway → web/api with fixed IPs and exact trust

Adopt the paw-motion-ai edge pattern, adapted to a Next.js SSR server:

```text
internet → Caddy (TLS, auto-renew) → gateway NGINX → web (Next.js)  for /
                                          ↘ backend-proxy NGINX → api (NestJS)  for /api/
```

- Fixed subnet `172.28.0.0/24` with `ip_range` carve-out so dynamic IPs never collide with fixed proxy IPs.
- Every hop trusts only the exact /32 of its upstream (`set_real_ip_from`); the API trusts only the backend-proxy IP.
- Dev compose publishes on `127.0.0.1` only; `docker-compose.prod.yml` uses `!reset []` to close every published port — Caddy's 80/443 are the only public surface.
- MongoDB and Redis never publish ports in any environment beyond localhost in dev.
- UFW on the VPS allows only OpenSSH/80/443.

### 6. Identity: Argon2id, short-lived JWT access + rotating refresh in httpOnly cookies

- Passwords hashed with Argon2id.
- Access JWT 15 min (issuer + audience enforced); refresh token 30 days, rotating, reuse-detection kills the session family.
- Tokens transported in `Secure; HttpOnly; SameSite=Lax` cookies — not localStorage — with a CSRF token required for mutations.
- RBAC: `ADMIN` and `USER` roles; admin emails promoted at first login via `ADMIN_EMAILS`.
- Email verification and password reset via Resend tokens.
- Roadmap: TOTP OTP (authenticator app) with email-OTP fallback, mandatory for ADMIN and Premium (story in epic E10).

### 7. Billing: Stripe, feature-flagged, entitlement-driven

- `PAYMENT_PROVIDER=stripe|none` — the app boots and works with payments disabled.
- Plan catalog is data in MongoDB (seeded: **lite**, **pro**, **premium** — names/prices are editable data, not code). Entitlements are plan-driven feature flags: `ai_access` is premium-only; limits (private topics, video renders, AI tokens/month) vary per plan.
- Stripe Checkout for purchase, Customer Portal for self-service, webhook with signature verification as the only source of truth for subscription state. Grace period + downgrade handling defined in the security/billing stories.

### 8. Email: Resend, feature-flagged with log fallback

Copy the proven pattern: `MAIL_ENABLED=false` logs rendered emails instead of sending — the feature never blocks development. Templates: welcome/onboarding series, email verification, password reset, payment receipt/failure, OTP fallback, subscription renewal notice.

### 9. AI: provider abstraction, premium-gated, metered, degrading gracefully

- `AIProvider` interface with OpenAI as the first implementation (`OPENAI_API_KEY`, model configurable); Anthropic/Gemini plug into the same port. (User-facing requirement said "OpenAPI" — read as OpenAI and other LLM providers.)
- Feature-gated to premium entitlement; per-user monthly token budgets; Redis caching of idempotent generations.
- Graceful degradation copied from paw-motion-ai: any provider failure falls back to deterministic local behavior — the feature never hard-fails.
- First AI features: answer evaluation ("explain aloud" feedback), question generation into private scope, visual-lesson narration scripts for Remotion.

### 10. Video: Remotion, player-first, worker-rendered

Now that the frontend is React, Remotion is used properly: `@remotion/player` in the web app for interactive in-page recaps; a render worker container (BullMQ + headless Chrome) produces MP4s for sharing/offline. Composition metadata lives in MongoDB so lessons can bind videos dynamically. The existing static pilot MP4 remains as migrated content.

### 11. Content is data: everything dynamic, API-first

All metadata — topics, questions, deep-dive sections, visual-lesson steps, roadmap definitions, scenario nodes/steps, Archify artifact references, video links, poster images, Excalidraw session JSON — is stored in MongoDB and served by the API. Authoring is possible both in-product (admin studio) and by external apps through the authenticated API with scoped API keys. The current Markdown catalog migrates through seed scripts into global content, preserving deep-link compatibility slugs.

### 12. Observability and ops from day one

Structured JSON logs, request-id propagation through the proxy chain, health endpoints for compose healthchecks, MongoDB backup cron to volume + offsite copy runbook, and the Hostinger deploy runbook adapted from paw-motion-ai (`docs/saas/infrastructure.md`).

## Alternatives considered

- **Plain Express/Fastify**: lighter, but weaker structure for a growing modular SaaS and no Spring-like ergonomics; rejected.
- **PostgreSQL**: would also fit (paw-motion uses it), but the user explicitly chose MongoDB and the content model is document-shaped; accepted as requested with disciplined schema validation.
- **Caddy alone as edge**: sufficient technically, but the user explicitly wants NGINX as gateway and the paw-motion chain proves the value of layered exact-IP trust; adopted.
- **JWT in localStorage**: simpler, but XSS-exposed; rejected in favor of httpOnly cookies.
- **Org multitenancy now**: over-engineering for launch; the `tenantId` field keeps the door open.

## Consequences

- The static app keeps working in production until the parity cutover story (E5) completes.
- Every story in `docs/saas/stories.md` is independently attackable in one session, in dependency order.
- Nothing in this decision ships secrets into the repository; all secrets live in `.env` (chmod 600) on the VPS.
