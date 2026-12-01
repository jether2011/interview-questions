# Infrastructure — Docker, Edge Chain, Hostinger VPS

Concrete target configuration adapted from the proven paw-motion-ai security posture. These files are created in epics E0/E1; this document is their reference source.

## 1. Compose topology

`docker-compose.yml` (development — publishes on `127.0.0.1` only):

```yaml
services:
  mongo:
    image: mongo:8
    container_name: jinterview-mongo
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER:-jinterview}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD:?Set MONGO_PASSWORD in .env}
    volumes:
      - mongo-data:/data/db
    ports:
      - "127.0.0.1:27017:27017"
    healthcheck:
      test: ["CMD-SHELL", "mongosh --quiet --eval 'db.runCommand({ping:1}).ok' | grep 1"]
      interval: 5s
      timeout: 5s
      retries: 10

  redis:
    image: redis:8-alpine
    container_name: jinterview-redis
    # Volatile cache: no volume, no persistence. allkeys-lru evicts under pressure.
    command: ["redis-server", "--maxmemory", "256mb", "--maxmemory-policy", "allkeys-lru", "--save", "", "--appendonly", "no"]
    ports:
      - "127.0.0.1:6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 10

  api:
    build:
      context: ..
      dockerfile: infra/docker/api.Dockerfile
    container_name: jinterview-api
    environment:
      NODE_ENV: ${NODE_ENV:-development}
      MONGO_URL: mongodb://${MONGO_USER:-jinterview}:${MONGO_PASSWORD}@mongo:27017/jinterview?authSource=admin
      REDIS_HOST: redis
      REDIS_PORT: 6379
      JWT_SECRET: ${JWT_SECRET:?Set JWT_SECRET in .env (openssl rand -base64 48)}
      JWT_ISSUER: ${JWT_ISSUER:-https://api.jinterviewlab.com}
      JWT_AUDIENCE: ${JWT_AUDIENCE:-jinterview-api}
      JWT_ACCESS_TTL_SECONDS: ${JWT_ACCESS_TTL_SECONDS:-900}
      JWT_REFRESH_TTL_DAYS: ${JWT_REFRESH_TTL_DAYS:-30}
      # Trust ONLY the backend-proxy fixed IP. Never wide ranges.
      TRUSTED_PROXIES: "${TRUSTED_PROXIES:-172.28.0.11/32}"
      CORS_ALLOWED_ORIGINS: ${CORS_ALLOWED_ORIGINS:-http://localhost:3000}
      ADMIN_EMAILS: ${ADMIN_EMAILS:-}
      API_DOCS_ENABLED: ${API_DOCS_ENABLED:-true}
      # Rate limits: shadow measures without blocking; enforce blocks.
      RATE_LIMIT_MODE: ${RATE_LIMIT_MODE:-shadow}
      # Payments (Stripe) — none keeps billing disabled entirely.
      PAYMENT_PROVIDER: ${PAYMENT_PROVIDER:-none}
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY:-}
      STRIPE_WEBHOOK_SECRET: ${STRIPE_WEBHOOK_SECRET:-}
      # Email (Resend) — false logs rendered emails instead of sending.
      MAIL_ENABLED: ${MAIL_ENABLED:-false}
      RESEND_API_KEY: ${RESEND_API_KEY:-}
      RESEND_FROM_EMAIL: ${RESEND_FROM_EMAIL:-JInterview Lab <noreply@example.com>}
      APP_BASE_URL: ${APP_BASE_URL:-http://localhost:3000}
      SUPPORT_EMAIL: ${SUPPORT_EMAIL:-support@example.com}
      # AI providers — empty key keeps the deterministic local fallback.
      AI_PROVIDER: ${AI_PROVIDER:-openai}
      OPENAI_API_KEY: ${OPENAI_API_KEY:-}
      OPENAI_MODEL: ${OPENAI_MODEL:-gpt-4o-mini}
      CACHE_TTL_SECONDS: ${CACHE_TTL_SECONDS:-300}
    ports:
      - "127.0.0.1:4000:4000"
    networks:
      default:
        ipv4_address: 172.28.0.5
    depends_on:
      mongo:
        condition: service_healthy
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD-SHELL", "wget -q -O /dev/null http://127.0.0.1:4000/health || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 12

  worker:
    build:
      context: ..
      dockerfile: infra/docker/worker.Dockerfile   # api image + chromium for remotion
    container_name: jinterview-worker
    environment:
      NODE_ENV: ${NODE_ENV:-development}
      MONGO_URL: mongodb://${MONGO_USER:-jinterview}:${MONGO_PASSWORD}@mongo:27017/jinterview?authSource=admin
      REDIS_HOST: redis
      REDIS_PORT: 6379
      MAIL_ENABLED: ${MAIL_ENABLED:-false}
      RESEND_API_KEY: ${RESEND_API_KEY:-}
      OPENAI_API_KEY: ${OPENAI_API_KEY:-}
      OPENAI_MODEL: ${OPENAI_MODEL:-gpt-4o-mini}
    depends_on:
      mongo:
        condition: service_healthy
      redis:
        condition: service_healthy

  web:
    build:
      context: ..
      dockerfile: infra/docker/web.Dockerfile
    container_name: jinterview-web
    environment:
      # SSR and /api rewrites hit the backend-proxy inside the compose network.
      API_INTERNAL_URL: http://backend-proxy
    expose:
      - "3000"
    networks:
      default:
        ipv4_address: 172.28.0.10
    depends_on:
      - backend-proxy

  backend-proxy:
    image: nginx:1.28-alpine
    container_name: jinterview-backend-proxy
    volumes:
      - ./nginx/backend-proxy.conf.template:/etc/nginx/templates/default.conf.template:ro
    expose:
      - "80"
    networks:
      default:
        ipv4_address: 172.28.0.11
    depends_on:
      api:
        condition: service_healthy

  gateway:
    image: nginx:1.28-alpine
    container_name: jinterview-gateway
    environment:
      GATEWAY_TRUSTED_PROXY_CIDR: ${GATEWAY_TRUSTED_PROXY_CIDR:-127.0.0.1/32}
    volumes:
      - ./nginx/gateway.conf.template:/etc/nginx/templates/default.conf.template:ro
    ports:
      - "127.0.0.1:8080:80"
    networks:
      default:
        ipv4_address: 172.28.0.3
    depends_on:
      - web
      - backend-proxy

networks:
  # Fixed subnet: exact-IP proxy trust. Dynamic IPs (mongo, redis, worker) come
  # from ip_range and can never collide with the fixed proxy IPs.
  default:
    ipam:
      config:
        - subnet: 172.28.0.0/24
          ip_range: 172.28.0.128/25

volumes:
  mongo-data:
```

`docker-compose.prod.yml` (production override — use WITH the base file):

```yaml
# docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
# Requires Docker Compose v2.24+ (the !reset tag). No secrets here — they stay in .env.
services:
  mongo:
    restart: unless-stopped
    ports: !reset []        # dev publishes 127.0.0.1:27017 — closed in prod

  redis:
    restart: unless-stopped
    ports: !reset []        # cache never leaves the internal network

  api:
    restart: unless-stopped
    ports: !reset []

  worker:
    restart: unless-stopped

  web:
    restart: unless-stopped

  backend-proxy:
    restart: unless-stopped

  gateway:
    restart: unless-stopped
    ports: !reset []        # Caddy is the only public edge

  caddy:
    image: caddy:2-alpine
    container_name: jinterview-caddy
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy-data:/data
      - caddy-config:/config
    networks:
      default:
        ipv4_address: 172.28.0.2     # matches GATEWAY_TRUSTED_PROXY_CIDR
    depends_on:
      gateway:
        condition: service_started

volumes:
  caddy-data:
  caddy-config:
```

## 2. Caddyfile (TLS + auto-renew)

```caddyfile
{$DOMAIN} {
  encode zstd gzip

  reverse_proxy gateway:80 {
    header_up X-Real-IP {remote_host}
    header_up X-Forwarded-For {remote_host}
    header_up X-Forwarded-Proto {scheme}
  }

  header {
    Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
    X-Content-Type-Options nosniff
    X-Frame-Options DENY
    Referrer-Policy strict-origin-when-cross-origin
    -Server
  }
}
```

Caddy handles Let's Encrypt issuance and renewal automatically — no certbot, no cron. `.env` carries `DOMAIN=app.example.com` exported into the caddy container environment.

## 3. NGINX templates

`infra/nginx/gateway.conf.template`:

```nginx
# Gateway: single internal entry. Web pages go to web (Next.js);
# /api/ branches directly to the backend-proxy, per the target edge chain.
set_real_ip_from ${GATEWAY_TRUSTED_PROXY_CIDR};
real_ip_header X-Forwarded-For;
real_ip_recursive on;

server {
  listen 80;
  server_name _;
  client_max_body_size 20m;

  # Stripe webhook: POST only, direct to backend-proxy.
  location /api/webhooks/stripe {
    limit_except POST { deny all; }
    proxy_pass http://backend-proxy:80;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  # API traffic branches here instead of passing through the Next.js server.
  # The backend-proxy remains the only door into the API container.
  location /api/ {
    proxy_pass http://backend-proxy:80;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location / {
    proxy_pass http://web:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

`infra/nginx/backend-proxy.conf.template`:

```nginx
# Backend-proxy: the only door into the NestJS api. Accepts /api/ only,
# and only from gateway (.3) and web SSR (.10). api trusts only this proxy.
set_real_ip_from 172.28.0.3;
set_real_ip_from 172.28.0.10;
real_ip_header X-Forwarded-For;
real_ip_recursive on;

server {
  listen 80;
  server_name _;
  client_max_body_size 20m;

  # Health is infrastructure-facing in the API (/health); expose it through the
  # edge-compatible /api/health path without changing the application contract.
  location = /api/health {
    proxy_pass http://api:4000/health;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $http_x_forwarded_proto;
  }

  location /api/ {
    proxy_pass http://api:4000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $http_x_forwarded_proto;
  }

  location / {
    return 404;
  }
}
```

## 4. `.env.example`

```bash
# REQUIRED — stack does not boot without these. Generate: openssl rand -base64 48
MONGO_PASSWORD=
JWT_SECRET=
DOMAIN=app.example.com

# Proxy trust chain: exact /32 matching the fixed compose IPs. Do not widen.
GATEWAY_TRUSTED_PROXY_CIDR=172.28.0.2/32
TRUSTED_PROXIES=172.28.0.11/32

# Exact origins only, no wildcards
CORS_ALLOWED_ORIGINS=https://app.example.com
APP_BASE_URL=https://app.example.com

# Comma-separated emails promoted to ADMIN at first login
ADMIN_EMAILS=you@example.com

# API docs OFF in production
API_DOCS_ENABLED=false

# shadow at launch, enforce after measuring (see runbook)
RATE_LIMIT_MODE=shadow

# Stripe — none disables billing completely
PAYMENT_PROVIDER=none
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Resend — false logs instead of sending
MAIL_ENABLED=false
RESEND_API_KEY=
RESEND_FROM_EMAIL=JInterview Lab <noreply@example.com>
SUPPORT_EMAIL=support@example.com

# AI — empty key = deterministic local fallback, feature never hard-fails
AI_PROVIDER=openai
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

## 5. Hostinger VPS runbook (adapted from paw-motion-ai)

1. **VPS**: KVM 2 (2 vCPU / 8 GB / 100 GB NVMe) recommended; KVM 1 works with 4 GB swap. Ubuntu 24.04 LTS. One DNS `A` record to the VPS IPv4.
2. **Setup** (~10 min): `apt upgrade`, create `deploy` user, install Docker CE + compose plugin v2.24+ (`!reset` requires it), add user to docker group.
3. **Firewall**: `ufw allow OpenSSH`, `ufw allow 80/tcp`, `ufw allow 443/tcp`, `ufw --force enable`. Nothing else.
4. **Code**: `/opt/jinterview`, clone with a read-only GitHub deploy key.
5. **`.env`**: `chmod 600`, never committed.
6. **Boot**: `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`.
7. **Verify**: `curl -s https://$DOMAIN/api/health`, Caddy logs show certificate issuance, `docker compose ps` all healthy.
8. **Backups**: nightly `mongodump` cron to volume + offsite copy; restore drill documented in ops runbook (E11).
9. **Rate limits**: launch in `shadow`, inspect `ratelimit.shadow_violations` metrics for a week, then switch to `enforce`.
10. **Content seed**: after first boot, run the migration seed once (see §6) — without it the catalog is empty and the home page renders nothing.

## 6. Migration seed (required — the catalog is empty without it)

The seed copies the generated static catalog (`app/assets/data.js`, `design-data.js`, `visual-lessons.js`) into MongoDB as global-scope content: 19 topics, 281 questions, 185 sections, 17 scenarios, visual lessons. It is idempotent (upsert by slug) and safe to re-run after content regeneration.

```bash
# build once, then seed against the running compose mongo (published on 127.0.0.1:27017)
cd apps/api && npm run build
MONGO_URL="mongodb://jinterview:${MONGO_PASSWORD}@127.0.0.1:27017/jinterview?authSource=admin" \
SEED_WEB_ROOT="$(cd ../.. && pwd)" \
JWT_SECRET=<any-32+-char-string> \
npm run seed
# expected: seed complete: 19 topics, 281 questions, 185 sections, 17 scenarios, 1 visual lessons
```

`SEED_WEB_ROOT` must point at the repository root — the extractor reads the generated JS catalogs from `app/assets/`, which are not inside the api Docker image. Re-run the seed whenever `tools/build_study_data.py` / `tools/build_design_data.py` regenerate the catalogs, and after any fresh database/volume creation.
