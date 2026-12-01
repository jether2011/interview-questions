# SaaS Transformation — Epics and Stories

Implementation backlog for the multitenant SaaS. **Attack one story at a time, in dependency order.** Each story is sized for a single focused session and carries its own acceptance criteria. Epics are ordered; stories inside an epic are ordered. Do not start a story whose dependencies are unfinished.

Legend: **[S]** small · **[M]** medium · **[L]** large. Every story ends green on its acceptance criteria before the next begins.

---

## E0 — Foundation: monorepo and tooling

Goal: restructure without breaking the live static app.

### E0-S1 — Monorepo skeleton [S] ✅ done
Create `apps/`, `packages/`, `infra/` layout; move nothing yet. Root `package.json` with npm workspaces, TypeScript base config, eslint+prettier shared in `packages/config`.
**Acceptance:** `npm install` at root works; static app still deploys unchanged from `app/`; CI workflow exists running lint/typecheck stubs.

### E0-S2 — Shared content contracts [M] ✅ done
`packages/content-types`: zod schemas for Topic, Question, DeepDiveSection, VisualLesson, LessonStep, Scenario, ScenarioStep, MediaRef — mirroring today's generated `data.js` shapes.
**Acceptance:** schemas parse the existing generated catalog without errors (script proves it: 281 questions, 19 topics, 17 scenarios validate).

### E0-S3 — Next.js app shell [M] ✅ done
`apps/web`: Next.js App Router + TypeScript + Tailwind tokens ported from `redesign.css`; brand assets copied; renders a styled placeholder home with the avatar/logo, dark/light theme tokens.
**Acceptance:** `npm run dev` serves the shell; visual tokens match the current brand; build passes.

### E0-S4 — NestJS api shell [M] ✅ done
`apps/api`: NestJS bootstrap, `/health` endpoint, config module with fail-fast env validation, helmet-equivalent headers, request-id middleware.
**Acceptance:** boots with the compose stack env; `/health` returns 200; missing required env crashes fast with clear error.

---

## E1 — Infrastructure: docker, edge chain, deploy

Depends on: E0.

### E1-S1 — Development compose stack [M] ✅ done
Mongo 8 + Redis 8 + api + web with fixed subnet, healthchecks, localhost-only publishing per `infrastructure.md`.
**Acceptance:** `docker compose up` green; api connects to mongo/redis; no port beyond 127.0.0.1.

### E1-S2 — NGINX edge chain [M] ✅ done
Gateway + backend-proxy templates with exact /32 trust, fixed IPs, webhook route, 404 catch-all.
**Acceptance:** `curl` through gateway reaches web and `/api/health`; direct container access bypassing the chain is impossible from outside the network; spoofed `X-Forwarded-For` from untrusted source is ignored (test proves real IP handling).

### E1-S3 — Production override + Caddy [S]
`docker-compose.prod.yml` with `!reset`, caddy service, `Caddyfile` with security headers.
**Acceptance:** in prod mode only 80/443 are published (`docker compose ps` proves); TLS issuance verified on a real or staging domain.

### E1-S4 — Hostinger VPS provision runbook execution [M]
Execute `infrastructure.md` §5 on the real VPS: users, docker, ufw, swap decision, deploy key, `.env` chmod 600.
**Acceptance:** stack reachable at `https://$DOMAIN`, UFW denies everything except 22/80/443, Mongo/Redis unreachable externally (verified with external port scan).

### E1-S5 — Backup cron + restore drill [S]
Nightly `mongodump` to volume + offsite copy script; documented restore executed once.
**Acceptance:** backup file exists after cron; restore into a scratch database succeeds.

---

## E2 — Identity: auth, users, RBAC

Depends on: E0-S4, E1-S1.

### E2-S1 — User model + registration [M]
User schema (Argon2id hash, role, tenantId=userId), register endpoint with zod validation, duplicate-email handling, verification-token generation.
**Acceptance:** register persists user; password hash never leaves the API; validation rejects malformed input with 422.

### E2-S2 — Login + JWT pair + rotation [L]
Access JWT 15min (iss/aud enforced), refresh 30d rotating with reuse-detection killing the session family; httpOnly Secure SameSite cookies; logout.
**Acceptance:** full flow in integration test; reuse of rotated refresh token invalidates the family; expired access rejected with 401.

### E2-S3 — CSRF protection [S]
CSRF token issuance and enforcement on all cookie-authenticated mutations.
**Acceptance:** mutation without token → 403; with token → passes.

### E2-S4 — RBAC guards + admin seed [S]
`ADMIN_EMAILS` promotion at first login; RolesGuard on admin routes.
**Acceptance:** non-admin → 403 on `/admin/*`; admin email promoted on first login.

### E2-S5 — Password reset flow [M]
Token generation (single-use, TTL), reset endpoint; email send abstracted behind `Mailer` port (log fallback).
**Acceptance:** full reset flow works with logged email; token single-use enforced.

### E2-S6 — Rate limiting shadow mode [M]
Redis-backed sliding-window limiter per IP+user, shadow/enforce modes, metrics.
**Acceptance:** shadow logs violations without blocking; enforce blocks at threshold; login endpoint has stricter limit.

---

## E3 — Content domain + migration seed

Depends on: E2-S1 (users exist for ownership), E0-S2 (contracts).

### E3-S1 — Content schemas in MongoDB [M]
Mongoose models for Topic/Question/DeepDiveSection/VisualLesson/Scenario with `scope`/`ownerId`/`tenantId`; indexes `(scope, ownerId)`, `slug` unique per scope.
**Acceptance:** models validate against shared zod contracts; indexes present.

### E3-S2 — Tenant-enforcing data-access layer [L]
Repository layer injecting the tenant filter into every read/write; controllers forbidden from touching models directly (lint rule or module boundary).
**Acceptance:** cross-tenant isolation test suite passes: user B cannot read/write user A private content by id, by enumeration, or by filter injection.

### E3-S3 — Migration seed: Markdown catalog → global content [L]
Scripts parse existing `.md` files + generated `data.js`/`design-data.js`/`visual-lessons.js` into global-scope documents owned by admin; slugs preserved for deep-link compatibility; media refs (archify html paths, mp4/poster, remotion composition id) captured as metadata.
**Acceptance:** seed produces 19 topics, 281 questions, 185 sections, 17 scenarios, visual lessons with 8-step food-delivery pilot intact; re-running seed is idempotent (upsert by slug).

### E3-S4 — Static asset migration [S]
Archify HTML files, videos, posters moved to a servable media volume (or object-storage-ready layout); DB references updated.
**Acceptance:** catalog API returns working media URLs through the edge chain.

---

## E4 — Content API: secure dynamic CRUD

Depends on: E3.

### E4-S1 ✅ — Read API: catalog, topics, lessons [M]
Cached catalog endpoint (Redis cache-aside, invalidation on write), topic detail, visual lesson detail.
**Acceptance:** cache hit measurable; invalidation correct after admin edit; response matches zod contract.

### E4-S2 ✅ — Admin content studio API [L]
Full CRUD for global content with RBAC, zod validation, idempotency keys on mutations, audit log entries.
**Acceptance:** admin CRUD cycle works; duplicate idempotency key returns original response; audit log records who/what/when.

### E4-S3 ✅ — Private content CRUD for users [M]
Same CRUD scoped to `ownerId=requester`, plan-limited counts.
**Acceptance:** user creates private topic/question; other users cannot see it; lite plan limit enforced with clear 402/403.

### E4-S4 ✅ — Integration API keys [M]
Scoped API keys (read/write content) for external apps; key hashing at rest, per-key rate limits, usage log.
**Acceptance:** external CRUD with valid key; revoked key rejected; scope escalation impossible (key cannot write global).

### E4-S5 ✅ — OpenAPI spec + docs [S]
Generated OpenAPI exposed in dev, disabled in prod (`API_DOCS_ENABLED=false`).
**Acceptance:** spec valid; prod returns 404 for docs.

---

## E5 — Frontend migration to Next.js

Depends on: E4-S1 (read API), E2 (auth).

### E5-S1 — Auth screens + session wiring [M]
Login/register/reset pages, cookie session integration, route protection middleware.
**Acceptance:** full auth round-trip in browser; protected routes redirect correctly.

### E5-S2 — Roadmap home + catalog [L]
Port the roadmap UI to React server+client components reading the API; orientation cards, track pages, progress states now server-backed.
**Acceptance:** visual parity with static version; data comes from MongoDB via API.

### E5-S3 — Practice + recall loop [L] ✅ done
Q&A practice with reveal, depth frames, confidence rating writing recall state to API, mock rehearsal timer.
**Acceptance:** recall state persists across browsers/devices for the same account.

### E5-S4 — Visual lessons + Archify embedding [L]
Guided visual lesson player in React, same-origin iframe focus sync, media panel.
**Acceptance:** food-delivery pilot fully functional; step→`#focus` sync verified; parity with static behavior.

### E5-S5 — System Design Lab migration [L]
Scenario player + embedded Excalidraw with server-persisted whiteboard sessions.
**Acceptance:** whiteboard JSON saves per user+scenario and restores across devices.

### E5-S6 — Parity cutover + static retirement [M]
DNS/edge switch to the Next.js app; static app frozen then removed in a later cleanup.
**Acceptance:** production serves the SaaS; legacy deep links redirect correctly (slug compatibility).

---

## E6 — Stripe billing + entitlements

Depends on: E5-S1 (accounts in use), E4.

### E6-S1 — Plan catalog + entitlement guard [M]
Plan documents seeded (lite/pro/premium — names/prices editable data); EntitlementGuard reading active subscription.
**Acceptance:** premium-only route rejects lite user with upgrade prompt payload.

### E6-S2 — Stripe Checkout integration [M]
Checkout session creation, success/cancel return, customer creation linked to user.
**Acceptance:** test-mode purchase completes end to end; subscription state appears in DB only via webhook.

### E6-S3 — Webhook processing [L]
Signature verification (raw body), idempotent event processing, subscription lifecycle sync (created/updated/canceled/payment_failed), grace-period policy.
**Acceptance:** replayed event is no-op; cancellation downgrades entitlement at period end, not instantly.

### E6-S4 — Customer portal + self-service [S]
Portal session endpoint, billing page in web.
**Acceptance:** user manages card/cancel in portal; state syncs back via webhook.

### E6-S5 — Pricing page + upgrade/downgrade UX [M]
Public pricing page, plan comparison, in-app upgrade prompts at entitlement boundaries.
**Acceptance:** upgrade flow converts in test mode; downgrade takes effect at period end.

---

## E7 — Resend transactional email

Depends on: E2-S5 (mailer port), E6 (payment events).

### E7-S1 — Email infrastructure + templates [M]
React-email or HTML templates: verification, password reset, welcome/onboarding series; `MAIL_ENABLED` log fallback.
**Acceptance:** templates render with correct branding; send via Resend in staging with real delivery.

### E7-S2 — Payment lifecycle emails [S]
Receipt, payment failure, cancellation, renewal reminder.
**Acceptance:** stripe test events trigger correct emails through the worker queue.

### E7-S3 — Onboarding drip [S]
Day-0 welcome + first-win nudge sequence via worker-scheduled jobs.
**Acceptance:** new signup receives welcome; sequence jobs visible in queue.

---

## E8 — AI premium features

Depends on: E6 (entitlements), E5.

### E8-S1 — AIProvider abstraction + OpenAI implementation [M]
Port/interface, OpenAI adapter, deterministic local fallback on any failure, token metering per user.
**Acceptance:** provider failure degrades gracefully (chaos test); usage metered in DB.

### E8-S2 — Answer evaluation coach [L]
Premium: user submits spoken/written answer transcript; AI evaluates against canonical answer with rubric; feedback UI.
**Acceptance:** evaluation returns structured feedback; monthly token budget enforced per plan with clear upgrade path.

### E8-S3 — AI-assisted private question generation [M]
Premium: generate practice questions into private scope from a topic/objective.
**Acceptance:** generated content lands in private scope only; never leaks into global.

### E8-S4 — Narration scripts for visual lessons [S]
AI generates Remotion narration/step scripts stored as lesson metadata.
**Acceptance:** script JSON validates against video composition contract.

---

## E9 — Remotion video pipeline

Depends on: E5-S4 (lessons), E1 (worker).

### E9-S1 — Player integration [M]
`@remotion/player` embedded in visual lessons reading composition props from DB.
**Acceptance:** interactive playback in the app; no pre-render needed for playback.

### E9-S2 — Render worker [L]
BullMQ render jobs, headless Chrome in worker container, output MP4+poster to media volume, job status API.
**Acceptance:** enqueue render → MP4 playable; concurrent jobs isolated; failure surfaces in job status.

### E9-S3 — Studio authoring for admin [M]
Admin triggers/regenerates recap videos per visual lesson; metadata binding updated.
**Acceptance:** admin regenerates food-delivery recap end to end.

---

## E10 — OTP and advanced security hardening

Depends on: E2 stable, E7 (email OTP fallback).

### E10-S1 — TOTP enrollment + verification [L]
Authenticator-app TOTP: enrollment QR, secret encrypted at rest, verification challenge, backup codes; mandatory for ADMIN, optional then mandatory for premium per policy.
**Acceptance:** full enrollment/login challenge flow; backup codes single-use; secret never in logs.

### E10-S2 — Email OTP fallback [S]
Redis-TTL one-time codes via Resend for users without TOTP.
**Acceptance:** code expires; brute-force attempts capped and locked.

### E10-S3 — Security audit pass [L]
OWASP review, dependency scanning in CI, CSP headers tuned, penetration checklist executed, fix findings.
**Acceptance:** no critical/high findings open; CSP report-only then enforced.

---

## E11 — Observability and operations

Depends on: running production stack.

### E11-S1 — Structured logging + request tracing [M]
JSON logs with request-id propagated through proxy chain; log shipping decision.
**Acceptance:** one request traceable across caddy→gateway→api logs by id.

### E11-S2 — Metrics + alerting baseline [M]
Health dashboard, rate-limit/queue/ai-usage metrics, uptime alert channel.
**Acceptance:** alert fires on forced failure in staging.

### E11-S3 — Ops runbooks [S]
Backup restore, secret rotation, Stripe webhook recovery, Redis flush, rollback procedure.
**Acceptance:** runbooks executed once in staging.

---

## E12 — Launch hardening

Depends on: everything above.

### E12-S1 — Rate-limit promotion to enforce [S]
Analyze shadow metrics, tune thresholds, flip to enforce.
### E12-S2 — Load test + capacity validation [M]
### E12-S3 — Launch checklist + go/no-go [S]

---

## Dependency graph (compressed)

```mermaid
flowchart LR
    E0 --> E1 --> E2 --> E3 --> E4 --> E5
    E5 --> E6 --> E7
    E6 --> E8
    E1 --> E9
    E5 --> E9
    E8 --> E9
    E2 --> E10
    E7 --> E10
    E1 --> E11
    E10 --> E12
    E11 --> E12
```

## Suggested attack order for first sessions

1. `E0-S1` monorepo skeleton
2. `E0-S2` shared content contracts (validates against real data — cheap and de-risking)
3. `E1-S1` dev compose stack
4. `E1-S2` NGINX edge chain
5. `E2-S1..S2` identity core
6. `E3-S1..S3` content + migration seed — **the pivot point: real content in MongoDB**
