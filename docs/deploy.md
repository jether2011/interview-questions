# Deploy Guide — JInterview Lab SaaS Platform

Step-by-step deployment of the full stack to a production VPS. This document is
the entry point; it references `docs/saas/infrastructure.md` (architecture deep
dive), `docs/saas/runbooks.md` (operational procedures) and
`docs/saas/launch-checklist.md` (go-live gates) where detail already exists.

---

## 0. Two deployment targets — do not confuse them

| Target | Source | Trigger | What it serves |
|---|---|---|---|
| **GitHub Pages** (static legacy app) | `main` branch | push to `main` via `.github/workflows/pages.yml` | dependency-free static study app (`app/`) — the current public site |
| **SaaS platform** (this guide) | `saas-platform` branch (until merge) | manual, on the VPS | Next.js web + NestJS api + MongoDB + Redis behind Caddy |

Pushing to `saas-platform` never touches the live Pages site. Only a merge into
`main` triggers the Pages workflow — plan that merge deliberately.

---

## 1. Architecture in one picture

```
internet
   │
   ▼
Caddy (TLS termination, auto-renew, security headers)   172.28.0.2   ← only public ports 80/443
   │
   ▼
gateway (nginx, single internal entry)                  172.28.0.3
   ├── pages/SSR ──► web (Next.js standalone)            172.28.0.10
   └── /api/* ────► backend-proxy (nginx)                172.28.0.11
                        │
                        ▼
                    api (NestJS)                          172.28.0.5
                        ├──► mongo:8     (auth-required, internal only)
                        └──► redis:8     (volatile cache, internal only)
```

Trust is exact-IP based: the api accepts requests only from the backend-proxy
(`TRUSTED_PROXIES=172.28.0.11/32`), the gateway only from Caddy
(`GATEWAY_TRUSTED_PROXY_CIDR=172.28.0.2/32`). **Never widen these ranges.**

In production (`docker-compose.prod.yml`) no container publishes host ports —
mongo, redis, api and gateway are unreachable from outside the compose network.

---

## 2. Prerequisites

- VPS: KVM 2 (2 vCPU / 8 GB / 100 GB NVMe) recommended; KVM 1 works with 4 GB swap. Ubuntu 24.04 LTS.
- DNS: one `A` record pointing the domain to the VPS IPv4 (propagate before first boot — Caddy needs it for certificates).
- Docker CE + compose plugin **v2.24+** (the prod override uses `!reset`, unsupported in older versions).
- Repo clone at `/opt/jinterview` with a read-only GitHub deploy key, checked out to `saas-platform`.
- Firewall: `ufw allow OpenSSH && ufw allow 80/tcp && ufw allow 443/tcp && ufw --force enable` — nothing else.

Full server setup walkthrough: `docs/saas/infrastructure.md` §5.

---

## 3. First deploy

### 3.1 Configure secrets

```bash
cd /opt/jinterview
cp .env.example .env && chmod 600 .env
```

Edit `.env` — required values:

| Variable | How to generate / choose |
|---|---|
| `MONGO_PASSWORD` | `openssl rand -base64 32` |
| `JWT_SECRET` | `openssl rand -base64 48` |
| `DOMAIN` | your public hostname, e.g. `app.jinterviewlab.com` |
| `CORS_ALLOWED_ORIGINS` | `https://<DOMAIN>` — exact origin, no wildcards |
| `APP_BASE_URL` | `https://<DOMAIN>` |
| `ADMIN_EMAILS` | comma-separated emails promoted to ADMIN at first login |
| `API_DOCS_ENABLED` | `false` in production |
| `RATE_LIMIT_MODE` | `shadow` at launch; flip to `enforce` after a week of metrics |
| `PAYMENT_PROVIDER` | `none` disables billing entirely; `stripe` requires the two keys below |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Stripe dashboard (webhook secret comes from the endpoint you create pointing at `https://<DOMAIN>/api/webhooks/stripe`) |
| `MAIL_ENABLED` / `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | `false` logs rendered emails instead of sending |
| `OPENAI_API_KEY` | empty = deterministic local fallback; the AI feature never hard-fails |

The trust-chain variables (`GATEWAY_TRUSTED_PROXY_CIDR`, `TRUSTED_PROXIES`)
already ship correct in `.env.example` — do not edit them.

### 3.2 Build and boot

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps    # wait until all services report healthy
```

First build takes several minutes (two multi-stage Node builds). Caddy issues
the TLS certificate automatically once DNS resolves — watch
`docker logs jinterview-caddy` for confirmation.

### 3.3 Seed the catalog (required — the database starts empty)

The seed copies the committed static catalogs (`app/assets/data.js`,
`design-data.js`, `visual-lessons.js`) into MongoDB as global-scope content.
It is idempotent (upsert by slug) and safe to re-run.

```bash
# on the VPS, from the repo root — requires Node 22 locally or run inside a container
cd apps/api && npm run build
MONGO_URL="mongodb://jinterview:${MONGO_PASSWORD}@127.0.0.1:27017/jinterview?authSource=admin" \
SEED_WEB_ROOT="$(cd ../.. && pwd)" \
JWT_SECRET=<any-32+-char-string> \
npm run seed
```

In production mongo does **not** publish port 27017, and the api container
does not contain `app/assets/` (the extractor reads the generated catalogs from
there). The working procedure — seed from the VPS host, which has the full repo
checkout, with mongo temporarily exposed on localhost:

```bash
# 1. temporarily expose mongo on localhost (dev compose publishes 127.0.0.1:27017)
docker compose -f docker-compose.yml up -d mongo

# 2. seed from the host — requires Node 22 installed on the VPS
cd /opt/jinterview/apps/api
npm ci && npm run build
export MONGO_URL="mongodb://jinterview:${MONGO_PASSWORD}@127.0.0.1:27017/jinterview?authSource=admin"
SEED_WEB_ROOT="$(cd ../.. && pwd)" JWT_SECRET=<any-32+-char-string> npm run seed
# expected: seed complete: 19 topics, 281 questions, 185 sections, 32 scenarios, N visual lessons

# 3. import the graduated scenario geometry (canonical source of truth for all
#    32 interactive scenarios) — reads the same MONGO_URL
node dist/seed/import-canonical-scenarios.js

# 4. close mongo again — recreate services per the prod override
cd /opt/jinterview
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

Both seed scripts are idempotent upserts — re-running after content changes is
the normal update path, not an exception.

### 3.4 Verify the deploy

```bash
curl -s https://$DOMAIN/api/health          # expect ok through the full chain
docker compose ps                            # all healthy
```

Browser smoke test:
1. Register a user at `https://<DOMAIN>/register` → login lands on the catalog.
2. Catalog renders topics and the System design roadmap with levels L0–L5.
3. Open a scenario in the design lab — canvas renders, step-through works,
   Archify panel appears (convention-based), video toggle present on scenarios
   with recaps, problem-context panel expands.
4. Mark a question complete → open the same account in another browser →
   progress is there (server-side persistence).
5. Admin features visible only for emails in `ADMIN_EMAILS`.

---

## 4. Content pipeline — how content reaches production

Content has three sources of truth, all committed to the repo:

```
markdown Q&A files ──► tools/build_study_data.py ──► app/assets/data.js ──┐
data/system-design-scenes.json ──► tools/build_design_data.py ──► design-data.js ──┼──► seed ──► MongoDB
diagrams/*.html (Archify artifacts) ──► apps/web/public/diagrams/ ──► baked into web image
video/output/*.mp4 (Remotion recaps) ──► apps/web/public/media/scenarios/ ──► baked into web image
```

When content changes:

```bash
python3 tools/build_study_data.py       # regenerate question catalog
python3 tools/build_design_data.py      # regenerate scenario bundle
python3 tools/validate_study_platform.py  # must pass before shipping
git add app/assets data/ && git commit  # generated catalogs ARE committed
# on the VPS: git pull, rebuild web image, re-run the seed (3.3)
```

Archify artifacts and recap videos are pre-built static assets inside
`apps/web/public/` — they ship inside the web image automatically. Operational
rule learned the hard way: **Archify finalize batches must run strictly
serially** — concurrent invocations corrupt each other through hidden delivery
locks (see `context/evolution/changelog.md`, P8 entry).

---

## 5. Updates and redeploys

### Standard update (recommended — matches the Dockerfile exactly)

```bash
cd /opt/jinterview
git pull origin saas-platform
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
docker compose ps
```

Compose rebuilds only what changed. Mongo/redis/caddy/gateway images are
unaffected by application code changes.

### Hot-patch a running container (dev/diagnostics only)

Useful when iterating on a dev/staging stack without a full rebuild. The web
container is Next standalone at `/app` with this layout — **all three layers
must be copied together, then the container restarted** (the standalone server
caches; copying only `public/` leaves a stale bundle that silently drops data
fields):

```bash
npm run build --workspace @jinterview/web     # local build first
CID=$(docker ps --filter name=web -q | head -1)
docker cp apps/web/.next/standalone/. $CID:/app/
docker cp apps/web/.next/static       $CID:/app/apps/web/.next/
docker cp apps/web/public/.           $CID:/app/apps/web/public/

npm run build --workspace @jinterview/api
ACID=$(docker ps --filter name=api -q | head -1)
docker cp apps/api/dist/. $ACID:/repo/apps/api/dist/

docker restart $CID $ACID
```

Never use this in production as the shipping mechanism — it diverges the
running image from git. It exists for fast iteration on dev/staging.

### Rollback

Deployment is git-based: `git checkout <last-good-sha>` and redeploy. Database
migrations are additive-only by policy — no down-migrations needed. Full
procedure: `docs/saas/runbooks.md` §5.

---

## 6. Operations quick reference

| Task | Where |
|---|---|
| Nightly mongo backup + restore drill | `docs/saas/runbooks.md` §1 — install the cron before launch |
| JWT/Stripe secret rotation | `docs/saas/runbooks.md` §2 |
| Stripe webhook replay after downtime | `docs/saas/runbooks.md` §3 |
| Redis flush (always safe — volatile cache) | `docs/saas/runbooks.md` §4 |
| Rate-limit shadow → enforce decision | one week of `ratelimit.shadow_violations` metrics, then `RATE_LIMIT_MODE=enforce` in `.env` + api restart |
| Go-live gates (security/ops/product/cutover) | `docs/saas/launch-checklist.md` — every checkbox |

Log inspection: `docker compose logs -f api` (or `web`, `caddy`, `gateway`).
Uptime monitoring: point your monitor at `https://<DOMAIN>/api/health`.

---

## 7. Verifying a deploy did not regress content

After any redeploy that touched content or the web bundle:

```bash
# local, against any running stack (adjust host)
curl -s https://$DOMAIN/api/health
python3 tools/validate_study_platform.py          # static catalog integrity
cd apps/api && npm test                           # 46/46 e2e expected
```

Headless browser verification pattern used throughout development (Playwright):
login → `#/<topic-id>/learn/1` renders sections with mermaid SVGs →
`/#/track/system-design` roadmap shows L0–L5 → `system-design#/<scenario>/1`
canvas steps through nodes progressively, checklist is toggleable, whiteboard
iframe mounts, video toggle plays the recap where present. Progress marked in
one browser must be visible in another — that is the server-side persistence
guarantee.

---

## 8. Current state caveats (as of 2026-12)

- The platform ships from the **`saas-platform` branch**; `main` still serves
  the static Pages app. Merging to `main` is a deliberate cutover decision —
  see the cutover gates in `docs/saas/launch-checklist.md`.
- Expected seed counts: **19 topics, 281+ questions, 185+ sections, 32
  scenarios** (all graduated interactive — zero outlines), visual lessons.
- 15 scenario recap videos (~1.5 MB each) and 32 Archify artifacts ship inside
  the web image (~70 MB of static media total) — first build is correspondingly
  slower.
- Stripe/Resend/OpenAI are optional integrations; the stack boots and serves
  the full study product with all three disabled/empty.
