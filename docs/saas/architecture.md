# SaaS Architecture — JInterview Lab Platform

Target architecture for the multitenant SaaS transformation. Status: **in progress** — implementation follows `stories.md` in dependency order; the dev compose chain and practice/recall slice are live-verified. Conventions: ADR-009 is the master decision; this document is the structural view.

## 1. System context

```mermaid
flowchart LR
    subgraph Users
        U[Learner<br/>lite/pro/premium]
        A[Admin<br/>content author]
        X[External app<br/>API key integration]
    end

    subgraph Edge["VPS Hostinger — Docker network 172.28.0.0/24"]
        C[Caddy<br/>TLS + auto-renew]
        G[NGINX gateway]
        W[web — Next.js]
        BP[backend-proxy NGINX]
        API[api — NestJS]
    end

    subgraph Data["Data plane — internal only"]
        M[(MongoDB)]
        R[(Redis)]
        Q[BullMQ workers<br/>video render · email]
    end

    subgraph SaaS["External services"]
        S[Stripe]
        RS[Resend]
        AI[OpenAI / LLM providers]
    end

    U -->|HTTPS| C
    A -->|HTTPS| C
    X -->|HTTPS API key| C
    C --> G --> W
    G --> BP --> API
    API --> M
    API --> R
    API --> Q
    Q --> RS
    API --> S
    S -.->|webhook signed| G
    API --> AI
    W -->|SSR data| BP
```

## 2. Container view (Docker Compose services)

```mermaid
flowchart TB
    subgraph host["Hostinger VPS KVM — Ubuntu 24.04, UFW: 22/80/443 only"]
        subgraph net["compose network 172.28.0.0/24"]
            caddy["caddy:2-alpine · .2<br/>80/443 public · TLS auto-renew<br/>volumes: caddy-data, caddy-config"]
            gateway["nginx gateway · .3<br/>real_ip chain · webhook route<br/>client_max_body_size 20m"]
            web["web — Next.js standalone · .10<br/>SSR + static · Node 22"]
            bproxy["backend-proxy nginx · .11<br/>only /api/ · 404 everything else"]
            api["api — NestJS · .5<br/>Node 22 · healthcheck /health"]
            mongo["mongo:8 · no fixed ip<br/>NO published port · volume mongo-data"]
            redis["redis:8-alpine · no fixed ip<br/>volatile allkeys-lru 256mb<br/>NO persistence · NO published port"]
            worker["worker — BullMQ · no fixed ip<br/>video render (headless chrome)<br/>email send · AI batch jobs"]
        end
    end

    caddy --> gateway
    gateway --> web
    gateway --> bproxy
    web -->|/api SSR| bproxy
    bproxy --> api
    api --> mongo
    api --> redis
    worker --> mongo
    worker --> redis
```

Trust chain (copied pattern from paw-motion-ai): gateway runs `set_real_ip_from` for caddy `.2/32` in production, backend-proxy accepts forwarded identity only from gateway `.3/32` and web SSR `.10/32`, and api trusts only backend-proxy `.11/32`. Web is not host-published; external traffic reaches it only through the gateway. Fixed IPs are outside the docker `ip_range` (`172.28.0.128/25`) so recreation never collides.

## 3. Request flows

### 3.1 Authenticated page load

```mermaid
sequenceDiagram
    autonumber
    actor U as User browser
    participant C as Caddy
    participant G as gateway
    participant W as web (Next.js)
    participant B as backend-proxy
    participant N as api (NestJS)
    participant R as Redis
    participant M as MongoDB

    U->>C: GET /roadmap (TLS)
    C->>G: proxy (X-Forwarded-For)
    G->>W: proxy
    W->>B: GET /api/v1/catalog (SSR, forwards cookies)
    B->>N: proxy
    N->>N: AuthGuard: verify access JWT (iss/aud/exp)
    N->>R: GET catalog:global (cache-aside)
    alt cache miss
        N->>M: find({scope:"global"} ∪ {scope:"private", ownerId:user})
        N->>R: SETEX catalog 300s
    end
    N-->>W: catalog JSON
    W-->>U: SSR HTML + hydrated React
```

### 3.2 Login with rotation

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant N as api
    participant M as MongoDB
    participant R as Redis

    U->>N: POST /api/v1/auth/login {email, password}
    N->>M: find user by email
    N->>N: argon2.verify(hash, password)
    N->>M: create session family (refresh hash, ua/ip meta)
    N-->>U: Set-Cookie access (15m) + refresh (30d)<br/>HttpOnly Secure SameSite=Lax + csrf token
    Note over U,N: every refresh rotates; reuse of an old<br/>refresh token kills the whole family
    U->>N: POST /api/v1/auth/refresh (rotated cookie)
    N->>R: check reuse-detection key
    N->>M: rotate hash, issue new pair
```

### 3.3 Stripe webhook — the only billing truth

```mermaid
sequenceDiagram
    autonumber
    participant S as Stripe
    participant G as gateway
    participant B as backend-proxy
    participant N as api
    participant M as MongoDB
    participant RS as Resend

    S->>G: POST /api/webhooks/stripe (signed)
    Note over G: limit_except POST — dedicated route
    G->>B->>N: proxy raw body
    N->>N: verify stripe signature (raw body, webhook secret)
    N->>N: idempotency: event id already processed?
    N->>M: upsert subscription state + entitlement snapshot
    N->>RS: enqueue receipt/payment-failed email
    N-->>S: 200 fast (heavy work async via BullMQ)
```

## 4. Multitenancy model

```mermaid
erDiagram
    USER ||--o{ SESSION_FAMILY : owns
    USER ||--o{ TOPIC : "authors (private)"
    USER ||--o{ PROGRESS : tracks
    USER ||--o| SUBSCRIPTION : has
    PLAN ||--o{ SUBSCRIPTION : "priced by"
    TOPIC ||--o{ QUESTION : contains
    TOPIC ||--o{ VISUAL_LESSON : contains
    QUESTION ||--o{ DEEP_DIVE_SECTION : contains
    QUESTION ||--o{ RECALL_STATE : "reviewed as"
    VISUAL_LESSON ||--o{ LESSON_STEP : contains
    SCENARIO ||--o{ SCENARIO_STEP : contains

    USER {
        ObjectId id PK
        string email UK
        string passwordHash "argon2id"
        string role "ADMIN | USER"
        string tenantId "= user id (org-ready)"
        boolean emailVerified
        object otp "enrolled, secret ref (E10)"
    }

    TOPIC {
        ObjectId id PK
        string slug UK
        string scope "global | private"
        ObjectId ownerId "null when global"
        string tenantId
        string title
        string track
        int order
    }

    QUESTION {
        ObjectId id PK
        ObjectId topicId FK
        string scope
        ObjectId ownerId
        string tenantId
        string question
        string answerPreview
        array refs
        string visualFocus "archify node id"
        object media "video url, poster, composition id"
    }

    VISUAL_LESSON {
        ObjectId id PK
        string topicSlug
        string thesis
        array canonicalSections
        object media "remotion binding"
        string scope
        ObjectId ownerId
        string tenantId
    }

    SUBSCRIPTION {
        ObjectId id PK
        ObjectId userId FK
        string stripeCustomerId
        string stripeSubscriptionId
        string planCode "lite | pro | premium"
        string status
        date currentPeriodEnd
    }

    PLAN {
        string code PK "lite | pro | premium"
        int priceCents
        object entitlements "ai_access, maxPrivateTopics, aiTokensMonthly, videoRendersMonthly"
    }
```

Read rule enforced in the data-access layer for any content query:

```text
filter = { $or: [ { scope: "global" }, { scope: "private", ownerId: <requester> } ] }
```

## 5. API surface (v1, OpenAPI-generated)

```mermaid
flowchart LR
    subgraph Public["public"]
        P1[POST /auth/register]
        P2[POST /auth/login]
        P3[POST /auth/refresh]
        P4[POST /auth/forgot-password]
        P5[POST /auth/reset-password]
        P6[POST /webhooks/stripe]
    end
    subgraph User["authenticated user"]
        U1[GET /catalog]
        U2[GET /topics/:slug]
        U3[GET/PUT /progress/...]
        U4[POST /recall/:questionId/rate]
        U5[CRUD /me/content/** private]
        U6[POST /ai/evaluate premium]
        U7[POST /videos/render premium]
    end
    subgraph Admin["ADMIN only"]
        A1[CRUD /admin/content/** global]
        A2[GET /admin/users]
        A3[POST /admin/plans]
    end
    subgraph Integrations["API key scoped"]
        I1[CRUD /integrations/content/**]
    end
```

## 6. Security architecture summary

Layered controls, each independently useful:

```mermaid
flowchart TB
    subgraph L1["Edge"]
        E1[UFW: only 22/80/443]
        E2[Caddy TLS auto-renew + HSTS]
        E3[NGINX: exact /32 real-ip trust chain]
        E4[NGINX: body size limits · method restrictions]
    end
    subgraph L2["API"]
        A1[helmet-equivalent headers]
        A2[strict CORS exact origins]
        A3[rate limit shadow→enforce per IP+user]
        A4[zod validation on every input]
        A5[idempotency keys on mutations]
        A6[RBAC guards ADMIN/USER]
        A7[entitlement guard per plan]
        A8[CSRF token for cookie mutations]
    end
    subgraph L3["Data"]
        D1[tenant filter injected in one layer]
        D2[argon2id password hashing]
        D3[refresh rotation + reuse detection]
        D4[webhook signature verification]
        D5[secrets only in .env chmod 600]
    end
    subgraph L4["Ops"]
        O1[audit log collection]
        O2[backups + restore drill]
        O3[API docs disabled in prod]
        O4[dependency scanning in CI]
    end
```

## 7. Deployment view

Single VPS initially; the compose topology already separates workers/data so a managed Mongo/Redis or a second node can be introduced without redesign.

```mermaid
flowchart LR
    subgraph VPS["Hostinger KVM 2 — 2vCPU/8GB"]
        direction TB
        edge["caddy+gateway+web+api+worker"]
        data["mongo+redis volumes"]
    end
    EXT1[Stripe] -.webhook.-> VPS
    VPS -->|api| EXT2[Resend]
    VPS -->|api| EXT3[OpenAI]
    VPS -->|nightly backup| BKP[(offsite copy<br/>runbook)]
```

Capacity notes (from paw-motion experience): KVM 1 (4GB) is tight for local docker builds — add 4GB swap or build in CI and pull. KVM 2 recommended.
