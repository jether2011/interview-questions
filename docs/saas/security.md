# Security Architecture — Threat Model and Controls

Security reference for the SaaS platform. Patterns adapted from paw-motion-ai's audited posture. Rules: every control is testable; every control has a story in `stories.md`; secrets never enter the repository.

## 1. Assets at risk

| Asset | Why it matters |
|---|---|
| User credentials + sessions | account takeover, resale abuse |
| Payment state + Stripe keys | financial fraud, plan bypass |
| Global content integrity | the product being sold; defacement or corruption |
| Private user content | tenant isolation is the core promise |
| AI provider keys + usage budget | direct cost abuse vector |
| PII (email, billing meta) | LGPD/GDPR exposure |

## 2. Threats → controls

### T1. Credential theft / brute force
- Argon2id hashing, no reversible storage.
- Stricter rate limit on `/auth/login` and `/auth/reset` (per IP **and** per email).
- TOTP OTP mandatory for ADMIN, policy for premium (E10).
- Refresh rotation with reuse detection — a stolen rotated token burns the whole family and signals compromise.

### T2. Session hijacking (XSS/token theft)
- Tokens in `Secure; HttpOnly; SameSite=Lax` cookies — JS cannot read them.
- CSRF token required on mutations (cookie auth + token = safe pairing).
- Strict CSP in production (E10-S3), no `dangerouslySetInnerHTML` without sanitization.

### T3. Cross-tenant data access
- Single data-access layer injecting `{scope:global} ∪ {scope:private, ownerId}` into every query.
- Automated isolation tests: direct id access, enumeration, filter-injection attempts (E3-S2).
- API keys scoped — integration keys can never write global content (E4-S4).

### T4. Payment bypass / entitlement abuse
- Subscription state written **only** by the signature-verified Stripe webhook — never by client callbacks.
- Entitlement guard server-side on every premium feature; client UI is cosmetic.
- Webhook idempotency by event id; replay is a no-op.
- Webhook route is POST-only at the gateway, before any app logic.

### T5. Network-position abuse (proxy spoofing)
- Exact /32 trust chain copied from paw-motion-ai: each hop accepts `X-Forwarded-For` only from its fixed upstream IP.
- Dev ports bound to 127.0.0.1; prod `!reset` closes everything except Caddy 80/443.
- Mongo/Redis never published; UFW on host allows only 22/80/443.
- Verified by external port scan in E1-S4 acceptance.

### T6. Injection (NoSQL injection, XSS, SSRF)
- zod validation on every input boundary — unknown fields stripped.
- Mongoose schema strict mode; no operator passthrough from user input (`$where`/operators sanitized).
- React escaping by default; rich content sanitized server-side if introduced.
- No user-controlled URLs fetched server-side without an allowlist (SSRF guard for media imports).

### T7. Cost abuse (AI, video renders, email)
- Per-plan monthly token/render budgets enforced server-side, metered in Mongo.
- AI responses cached in Redis where idempotent.
- Render jobs bounded concurrency; queue depth alerting.
- Rate limiting shadow → enforce promotion process.

### T8. Dependency/supply-chain compromise
- Pinned versions with lockfiles; versions ≥ 7 days old preferred.
- CI audit scanning (E10-S3); no floating `latest` tags in compose images.
- Remotion kept in worker/studio only — browser runtime never executes arbitrary compositions without validation (composition props validated against zod contracts).

### T9. Data loss
- Nightly encrypted `mongodump` + offsite copy; restore drill is a launch blocker (E1-S5).
- Redis treated as volatile — nothing authoritative ever lives only in Redis.

### T10. Insider/operator mistakes
- Audit log on every admin mutation: who/what/when/before-after diff (E4-S2).
- API docs disabled in production.
- Admin promotion only via explicit `ADMIN_EMAILS` env, not through the API.

## 3. Secret management

- All secrets in `.env` (`chmod 600`) on the VPS; compose uses `:?` fail-fast required vars.
- Rotation runbook (E11-S3): JWT secret rotation uses overlapping-accept window; Stripe webhook secret rotation is zero-downtime via dashboard.
- No secrets in logs: request/response logging redacts authorization headers and cookie values.

## 4. Security verification gates

Every story touching authz/authn ships its negative tests. Definition of done additions for security stories:

- automated test proving the attack fails (not just the happy path);
- a note in the audit section of the changelog;
- shadow-mode measurement period before enforcement where the control is user-visible.
