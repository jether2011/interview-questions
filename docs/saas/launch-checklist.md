# Launch Hardening Checklist (E12)

## Pre-launch gates

### Security
- [x] JWT in httpOnly cookies only — no tokens in localStorage anywhere
- [x] refresh rotation + reuse detection proven by tests
- [x] CSRF double-submit enforced on cookie-authenticated mutations
- [x] subscription state written only via signed webhook
- [x] cross-tenant isolation proven by automated suite
- [x] rate limiting shadow mode ready — flip RATE_LIMIT_MODE=enforce after measuring
- [ ] TOTP mandatory for ADMIN accounts (policy switch at launch)
- [ ] CSP headers: report-only 1 week, then enforce
- [ ] dependabot criticals resolved (vitest done; review remaining at each dep addition)

### Operations
- [ ] backup cron installed and one restore executed in staging
- [ ] runbooks.md rehearsed once (secret rotation + webhook recovery)
- [ ] uptime monitor on /health through the public domain
- [ ] log retention decision (jsonl files + logrotate vs shipping)

### Product
- [ ] seed executed: catalog counts verified in production DB
- [ ] smoke: register → login → catalog renders → private topic created
- [ ] stripe test-mode purchase end-to-end on staging domain
- [ ] pricing page reachable logged-out; upgrade prompt visible on /ai for free users
- [ ] welcome email delivered in staging (real Resend delivery)

### Cutover (E5-S6)
- [ ] DNS points to VPS; Caddy certificates issued and auto-renewing
- [ ] legacy static deep links redirect: app/index.html#topic/<slug> → /topics/<slug>
- [ ] static app frozen (read-only notice) — removed in a later cleanup PR

## Post-launch week 1
- [ ] RATE_LIMIT_MODE=enforce after reviewing shadow logs
- [ ] review ai token consumption vs budget assumptions
- [ ] review queue/render failure rates
