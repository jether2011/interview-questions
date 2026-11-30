window.DESIGN_SCENARIOS = {
  "generatedBy": "tools/build_design_data.py",
  "scenarios": [
    {
      "id": "scaling-path",
      "title": "Scaling Request Path",
      "summary": "Evolve a basic web service into a horizontally scaled architecture with cache, database replication, asynchronous work, and operational controls.",
      "questionKey": "horizontal vs vertical",
      "nodes": [
        {
          "id": "users",
          "label": "Users",
          "sub": "global traffic",
          "x": 70,
          "y": 250,
          "step": 0
        },
        {
          "id": "edge",
          "label": "DNS + CDN",
          "sub": "edge cache",
          "x": 230,
          "y": 110,
          "step": 1
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "health-aware",
          "x": 400,
          "y": 250,
          "step": 1
        },
        {
          "id": "api1",
          "label": "API A",
          "sub": "stateless",
          "x": 590,
          "y": 160,
          "step": 1
        },
        {
          "id": "api2",
          "label": "API B",
          "sub": "stateless",
          "x": 590,
          "y": 340,
          "step": 1
        },
        {
          "id": "cache",
          "label": "Redis Cache",
          "sub": "hot reads",
          "x": 750,
          "y": 80,
          "step": 2
        },
        {
          "id": "db",
          "label": "Primary DB",
          "sub": "writes",
          "x": 760,
          "y": 250,
          "step": 2
        },
        {
          "id": "replica",
          "label": "Read Replica",
          "sub": "read scaling",
          "x": 900,
          "y": 390,
          "step": 3
        },
        {
          "id": "queue",
          "label": "Queue / Stream",
          "sub": "backpressure",
          "x": 730,
          "y": 470,
          "step": 3
        },
        {
          "id": "workers",
          "label": "Workers",
          "sub": "async jobs",
          "x": 910,
          "y": 500,
          "step": 3
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "SLIs + traces",
          "x": 230,
          "y": 450,
          "step": 4
        },
        {
          "id": "deploy",
          "label": "Progressive Delivery",
          "sub": "canary + rollback",
          "x": 450,
          "y": 490,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "users",
          "to": "edge",
          "label": "HTTPS",
          "step": 1
        },
        {
          "from": "users",
          "to": "lb",
          "label": "dynamic requests",
          "step": 0
        },
        {
          "from": "edge",
          "to": "lb",
          "label": "origin traffic",
          "step": 1
        },
        {
          "from": "lb",
          "to": "api1",
          "label": "balanced",
          "step": 1
        },
        {
          "from": "lb",
          "to": "api2",
          "label": "balanced",
          "step": 1
        },
        {
          "from": "api1",
          "to": "cache",
          "label": "read",
          "step": 2
        },
        {
          "from": "api2",
          "to": "cache",
          "label": "read",
          "step": 2
        },
        {
          "from": "api1",
          "to": "db",
          "label": "write/read",
          "step": 2
        },
        {
          "from": "api2",
          "to": "db",
          "label": "write/read",
          "step": 2
        },
        {
          "from": "db",
          "to": "replica",
          "label": "replicate",
          "step": 3
        },
        {
          "from": "api1",
          "to": "queue",
          "label": "offload",
          "step": 3
        },
        {
          "from": "api2",
          "to": "queue",
          "label": "offload",
          "step": 3
        },
        {
          "from": "queue",
          "to": "workers",
          "label": "consume",
          "step": 3
        },
        {
          "from": "api1",
          "to": "obs",
          "label": "telemetry",
          "step": 4
        },
        {
          "from": "api2",
          "to": "obs",
          "label": "telemetry",
          "step": 4
        },
        {
          "from": "deploy",
          "to": "lb",
          "label": "controlled release",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify and baseline",
          "body": "Start with traffic, latency, availability, consistency, geography, and data-growth requirements. A single client-to-service path is the baseline, not the final answer."
        },
        {
          "title": "Stateless horizontal path",
          "body": "Terminate at DNS/CDN, route through a health-aware load balancer, and scale stateless API replicas horizontally. Move mutable state out of instances."
        },
        {
          "title": "Protect the data tier",
          "body": "Use cache-aside or write-through caching for hot reads. Keep the primary as the write authority and discuss invalidation, staleness, hot keys, and failure behavior."
        },
        {
          "title": "Absorb spikes and scale reads",
          "body": "Use replicas for read scaling when lag is acceptable. Offload expensive or non-interactive work through queues and workers with backpressure."
        },
        {
          "title": "Operate and verify",
          "body": "Add SLIs, tracing, alerting, capacity metrics, progressive delivery, rollback, and load testing. Senior designs end with evidence and failure analysis."
        }
      ],
      "checklist": [
        "Requirements quantified",
        "Read/write ratio estimated",
        "Statelessness explained",
        "Cache invalidation covered",
        "Backpressure included",
        "Failure modes analyzed",
        "Metrics and rollout defined"
      ],
      "focus": [
        "users",
        "lb",
        "cache",
        "queue",
        "obs"
      ]
    },
    {
      "id": "url-shortener",
      "title": "URL Shortener",
      "summary": "Design a high-read redirect service with unique keys, durable mappings, hot-key caching, analytics, abuse controls, and expiration.",
      "questionKey": "url shortener",
      "nodes": [
        {
          "id": "client",
          "label": "Client",
          "sub": "short link click",
          "x": 60,
          "y": 250,
          "step": 0
        },
        {
          "id": "cdn",
          "label": "CDN / Edge",
          "sub": "static assets",
          "x": 210,
          "y": 100,
          "step": 1
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "redirect traffic",
          "x": 350,
          "y": 250,
          "step": 1
        },
        {
          "id": "api",
          "label": "Redirect API",
          "sub": "stateless",
          "x": 520,
          "y": 250,
          "step": 1
        },
        {
          "id": "cache",
          "label": "Cache",
          "sub": "hot mappings",
          "x": 680,
          "y": 110,
          "step": 2
        },
        {
          "id": "db",
          "label": "Mapping Store",
          "sub": "key → long URL",
          "x": 690,
          "y": 290,
          "step": 2
        },
        {
          "id": "ids",
          "label": "Key Generator",
          "sub": "base62 / range",
          "x": 520,
          "y": 430,
          "step": 2
        },
        {
          "id": "queue",
          "label": "Event Stream",
          "sub": "click events",
          "x": 690,
          "y": 450,
          "step": 3
        },
        {
          "id": "analytics",
          "label": "Analytics",
          "sub": "click aggregation",
          "x": 870,
          "y": 450,
          "step": 3
        },
        {
          "id": "admin",
          "label": "Admin API",
          "sub": "create + expire",
          "x": 350,
          "y": 430,
          "step": 3
        },
        {
          "id": "abuse",
          "label": "Abuse Controls",
          "sub": "rate + malware checks",
          "x": 190,
          "y": 430,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "cdn",
          "label": "static",
          "step": 1
        },
        {
          "from": "client",
          "to": "lb",
          "label": "GET /{key}",
          "step": 0
        },
        {
          "from": "cdn",
          "to": "lb",
          "label": "origin",
          "step": 1
        },
        {
          "from": "lb",
          "to": "api",
          "label": "route",
          "step": 1
        },
        {
          "from": "api",
          "to": "cache",
          "label": "lookup",
          "step": 2
        },
        {
          "from": "api",
          "to": "db",
          "label": "miss / write",
          "step": 2
        },
        {
          "from": "admin",
          "to": "ids",
          "label": "allocate key",
          "step": 2
        },
        {
          "from": "admin",
          "to": "db",
          "label": "persist mapping",
          "step": 2
        },
        {
          "from": "api",
          "to": "queue",
          "label": "click event",
          "step": 3
        },
        {
          "from": "queue",
          "to": "analytics",
          "label": "aggregate",
          "step": 3
        },
        {
          "from": "admin",
          "to": "api",
          "label": "creation path",
          "step": 3
        },
        {
          "from": "client",
          "to": "abuse",
          "label": "abuse signal",
          "step": 4
        },
        {
          "from": "abuse",
          "to": "admin",
          "label": "block / expire",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify semantics",
          "body": "Define custom aliases, expiration, analytics, expected read/write ratio, redirect latency, and whether keys must be unpredictable."
        },
        {
          "title": "Redirect hot path",
          "body": "The read path should be simple and fast: load balancer, stateless redirect service, cache lookup, then durable mapping store on miss."
        },
        {
          "title": "Key generation and persistence",
          "body": "Choose base62 encoding, counter/range allocation, random keys with collision checks, or a dedicated ID service. Persist canonical mappings and expiration metadata."
        },
        {
          "title": "Analytics without slowing redirects",
          "body": "Emit click events asynchronously. Aggregate in a stream/analytics pipeline instead of writing analytical data synchronously in the redirect path."
        },
        {
          "title": "Abuse, availability, and scale",
          "body": "Discuss rate limits, malware scanning, cache hot keys, database partitioning, replica lag, multi-region behavior, and safe expiration."
        }
      ],
      "checklist": [
        "Read/write ratio stated",
        "Key collision strategy chosen",
        "Cache behavior explained",
        "Analytics asynchronous",
        "Abuse handling included",
        "Expiration semantics clear"
      ],
      "focus": [
        "client",
        "api",
        "ids",
        "queue",
        "abuse"
      ]
    },
    {
      "id": "rate-limiter",
      "title": "Distributed Rate Limiter",
      "summary": "Design a low-latency decision service using token buckets or windows, shared state, atomic updates, failure policy, and client-aware limits.",
      "questionKey": "rate limiting",
      "nodes": [
        {
          "id": "client",
          "label": "Client",
          "sub": "API calls",
          "x": 70,
          "y": 250,
          "step": 0
        },
        {
          "id": "gw",
          "label": "API Gateway",
          "sub": "limit decision",
          "x": 290,
          "y": 250,
          "step": 1
        },
        {
          "id": "algo",
          "label": "Limiter Logic",
          "sub": "bucket / window",
          "x": 500,
          "y": 250,
          "step": 1
        },
        {
          "id": "redis",
          "label": "Redis",
          "sub": "atomic counters",
          "x": 710,
          "y": 250,
          "step": 2
        },
        {
          "id": "config",
          "label": "Policy Store",
          "sub": "tenant limits",
          "x": 500,
          "y": 430,
          "step": 2
        },
        {
          "id": "app",
          "label": "Backend APIs",
          "sub": "protected service",
          "x": 880,
          "y": 250,
          "step": 1
        },
        {
          "id": "obs",
          "label": "Telemetry",
          "sub": "deny/allow metrics",
          "x": 270,
          "y": 450,
          "step": 4
        },
        {
          "id": "backup",
          "label": "Fallback Policy",
          "sub": "fail open/closed",
          "x": 710,
          "y": 430,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "gw",
          "label": "request",
          "step": 0
        },
        {
          "from": "gw",
          "to": "algo",
          "label": "evaluate",
          "step": 1
        },
        {
          "from": "algo",
          "to": "redis",
          "label": "token update",
          "step": 2
        },
        {
          "from": "config",
          "to": "algo",
          "label": "load policy",
          "step": 2
        },
        {
          "from": "gw",
          "to": "app",
          "label": "allowed",
          "step": 1
        },
        {
          "from": "gw",
          "to": "client",
          "label": "429 + headers",
          "step": 2
        },
        {
          "from": "algo",
          "to": "obs",
          "label": "decision metrics",
          "step": 4
        },
        {
          "from": "backup",
          "to": "algo",
          "label": "degraded mode",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify limiting dimensions",
          "body": "Define whether limits apply per user, API key, IP, tenant, endpoint, cost unit, or combinations. Clarify burst and punishment semantics."
        },
        {
          "title": "Decision path",
          "body": "The gateway synchronously evaluates a request before proxying it. The decision must be extremely fast and should return standard rate-limit headers."
        },
        {
          "title": "Shared atomic state",
          "body": "Use Redis atomic operations or Lua scripts to update counters/tokens consistently across distributed limiter instances."
        },
        {
          "title": "Algorithm trade-offs",
          "body": "Fixed windows are simple but bursty at boundaries. Sliding windows are more accurate but costlier. Token bucket supports controlled bursts naturally."
        },
        {
          "title": "Failure and correctness policy",
          "body": "Decide fail-open versus fail-closed, handle clock skew, avoid unbounded memory, expose metrics, and test thundering-herd behavior."
        }
      ],
      "checklist": [
        "Limit dimensions explicit",
        "Algorithm chosen and justified",
        "Atomic distributed update explained",
        "429 contract defined",
        "Failure policy stated",
        "Observability included"
      ],
      "focus": [
        "client",
        "algo",
        "redis",
        "redis",
        "backup"
      ]
    },
    {
      "id": "notification-system",
      "title": "Notification System",
      "summary": "Design fan-out across email, SMS, push, and in-app channels with queues, preferences, retries, templates, deduplication, and provider failover.",
      "questionKey": "notification",
      "nodes": [
        {
          "id": "services",
          "label": "Business Services",
          "sub": "events",
          "x": 70,
          "y": 190,
          "step": 0
        },
        {
          "id": "api",
          "label": "Notification API",
          "sub": "validate + accept",
          "x": 260,
          "y": 190,
          "step": 1
        },
        {
          "id": "pref",
          "label": "Preference Store",
          "sub": "user channels",
          "x": 260,
          "y": 360,
          "step": 2
        },
        {
          "id": "queue",
          "label": "Priority Queues",
          "sub": "buffer + retry",
          "x": 450,
          "y": 190,
          "step": 1
        },
        {
          "id": "router",
          "label": "Channel Router",
          "sub": "email/SMS/push",
          "x": 620,
          "y": 190,
          "step": 2
        },
        {
          "id": "template",
          "label": "Template Service",
          "sub": "render content",
          "x": 620,
          "y": 360,
          "step": 2
        },
        {
          "id": "workers",
          "label": "Delivery Workers",
          "sub": "provider calls",
          "x": 790,
          "y": 110,
          "step": 3
        },
        {
          "id": "providers",
          "label": "Providers",
          "sub": "SES/SMS/APNs/FCM",
          "x": 910,
          "y": 260,
          "step": 3
        },
        {
          "id": "status",
          "label": "Status Store",
          "sub": "delivery state",
          "x": 790,
          "y": 430,
          "step": 3
        },
        {
          "id": "dlq",
          "label": "DLQ",
          "sub": "poison messages",
          "x": 450,
          "y": 450,
          "step": 4
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "delivery metrics",
          "x": 100,
          "y": 450,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "services",
          "to": "api",
          "label": "trigger",
          "step": 0
        },
        {
          "from": "api",
          "to": "queue",
          "label": "accepted",
          "step": 1
        },
        {
          "from": "api",
          "to": "pref",
          "label": "check preferences",
          "step": 2
        },
        {
          "from": "queue",
          "to": "router",
          "label": "consume",
          "step": 1
        },
        {
          "from": "pref",
          "to": "router",
          "label": "channel choice",
          "step": 2
        },
        {
          "from": "template",
          "to": "router",
          "label": "render",
          "step": 2
        },
        {
          "from": "router",
          "to": "workers",
          "label": "dispatch",
          "step": 3
        },
        {
          "from": "workers",
          "to": "providers",
          "label": "send",
          "step": 3
        },
        {
          "from": "workers",
          "to": "status",
          "label": "receipt/status",
          "step": 3
        },
        {
          "from": "queue",
          "to": "dlq",
          "label": "retry exhausted",
          "step": 4
        },
        {
          "from": "workers",
          "to": "obs",
          "label": "metrics/traces",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify channels and guarantees",
          "body": "Define channels, priority classes, user preferences, delivery guarantees, volume spikes, provider constraints, and compliance requirements."
        },
        {
          "title": "Accept and buffer",
          "body": "A notification API validates requests, assigns IDs, checks basic preferences, and writes work to queues instead of calling providers synchronously."
        },
        {
          "title": "Routing and rendering",
          "body": "A router chooses channels based on preferences, priority, tenant policy, and provider health. Templates render localized content consistently."
        },
        {
          "title": "Delivery workers",
          "body": "Workers isolate provider integrations, implement bounded retries with jitter, record delivery status, deduplicate, and respect provider rate limits."
        },
        {
          "title": "Operate failure safely",
          "body": "Use DLQs, replay tooling, audit trails, per-provider failover, delivery metrics, and user-visible status where appropriate."
        }
      ],
      "checklist": [
        "Channels and priorities defined",
        "Queue decoupling explained",
        "Preference model included",
        "Retry and DLQ policy defined",
        "Provider failover considered",
        "Delivery observability included"
      ],
      "focus": [
        "services",
        "queue",
        "router",
        "workers",
        "dlq"
      ]
    },
    {
      "id": "chat-system",
      "title": "Chat System",
      "summary": "Design realtime messaging with WebSockets, durable ordered storage, fan-out, presence, read receipts, media, offline sync, and scaling.",
      "questionKey": "chat",
      "nodes": [
        {
          "id": "sender",
          "label": "Sender",
          "sub": "mobile/web",
          "x": 60,
          "y": 180,
          "step": 0
        },
        {
          "id": "ws",
          "label": "WebSocket Gateway",
          "sub": "persistent connections",
          "x": 250,
          "y": 180,
          "step": 1
        },
        {
          "id": "auth",
          "label": "Auth Service",
          "sub": "session identity",
          "x": 250,
          "y": 350,
          "step": 2
        },
        {
          "id": "msg",
          "label": "Message Service",
          "sub": "validate + order",
          "x": 440,
          "y": 180,
          "step": 1
        },
        {
          "id": "store",
          "label": "Message Store",
          "sub": "partitioned history",
          "x": 620,
          "y": 100,
          "step": 2
        },
        {
          "id": "fanout",
          "label": "Fanout Service",
          "sub": "recipient routing",
          "x": 620,
          "y": 270,
          "step": 2
        },
        {
          "id": "presence",
          "label": "Presence Service",
          "sub": "online state",
          "x": 440,
          "y": 380,
          "step": 3
        },
        {
          "id": "push",
          "label": "Push Notifications",
          "sub": "offline users",
          "x": 790,
          "y": 380,
          "step": 3
        },
        {
          "id": "receiver",
          "label": "Receiver",
          "sub": "multi-device",
          "x": 870,
          "y": 180,
          "step": 0
        },
        {
          "id": "media",
          "label": "Media Pipeline",
          "sub": "objects + scanning",
          "x": 790,
          "y": 60,
          "step": 4
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "lag + delivery",
          "x": 100,
          "y": 430,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "sender",
          "to": "ws",
          "label": "send message",
          "step": 0
        },
        {
          "from": "receiver",
          "to": "ws",
          "label": "subscribe",
          "step": 0
        },
        {
          "from": "ws",
          "to": "auth",
          "label": "authenticate",
          "step": 2
        },
        {
          "from": "ws",
          "to": "msg",
          "label": "accepted message",
          "step": 1
        },
        {
          "from": "msg",
          "to": "store",
          "label": "append",
          "step": 2
        },
        {
          "from": "msg",
          "to": "fanout",
          "label": "fan out",
          "step": 2
        },
        {
          "from": "fanout",
          "to": "ws",
          "label": "deliver online",
          "step": 2
        },
        {
          "from": "fanout",
          "to": "push",
          "label": "offline push",
          "step": 3
        },
        {
          "from": "presence",
          "to": "fanout",
          "label": "online state",
          "step": 3
        },
        {
          "from": "sender",
          "to": "media",
          "label": "upload media",
          "step": 4
        },
        {
          "from": "media",
          "to": "store",
          "label": "media metadata",
          "step": 4
        },
        {
          "from": "msg",
          "to": "obs",
          "label": "delivery metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify product semantics",
          "body": "One-to-one or group chat, ordering guarantees, read receipts, typing indicators, media, encryption expectations, and multi-device behavior."
        },
        {
          "title": "Realtime connection layer",
          "body": "Persistent WebSocket or similar connections carry low-latency events. Gateways are stateful for connections but should not own canonical message history."
        },
        {
          "title": "Durable ordering and fan-out",
          "body": "Message writes are validated and appended durably. Fan-out routes messages to online connections and offline notification paths."
        },
        {
          "title": "Presence and offline behavior",
          "body": "Presence is ephemeral and approximate. Offline users receive pushes and synchronize history when reconnecting."
        },
        {
          "title": "Scale and correctness",
          "body": "Partition by conversation or user, handle hot groups, media scanning, retries, duplicates, clock assumptions, multi-device ordering, and delivery telemetry."
        }
      ],
      "checklist": [
        "Product semantics clear",
        "Connection lifecycle explained",
        "Durable write path defined",
        "Online/offline fan-out separated",
        "Ordering and duplicates addressed",
        "Scaling units identified"
      ],
      "focus": [
        "sender",
        "msg",
        "fanout",
        "push",
        "store"
      ]
    },
    {
      "id": "request-lifecycle",
      "title": "Request Lifecycle",
      "summary": "Follow one request through DNS, connection setup, application work, data access, response time, and operational measurement.",
      "questionKey": "request latency",
      "nodes": [
        {
          "id": "user",
          "label": "User",
          "sub": "browser/client",
          "x": 55,
          "y": 240,
          "step": 0
        },
        {
          "id": "dns",
          "label": "DNS Resolver",
          "sub": "name → IP",
          "x": 215,
          "y": 95,
          "step": 1
        },
        {
          "id": "edge",
          "label": "CDN / Edge",
          "sub": "TLS + cache",
          "x": 215,
          "y": 300,
          "step": 1
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "entrypoint",
          "x": 390,
          "y": 240,
          "step": 2
        },
        {
          "id": "app",
          "label": "Application",
          "sub": "business logic",
          "x": 570,
          "y": 240,
          "step": 2
        },
        {
          "id": "cache",
          "label": "Cache",
          "sub": "fast reads",
          "x": 735,
          "y": 105,
          "step": 3
        },
        {
          "id": "db",
          "label": "Database",
          "sub": "durable state",
          "x": 745,
          "y": 320,
          "step": 3
        },
        {
          "id": "deps",
          "label": "Dependencies",
          "sub": "downstream APIs",
          "x": 570,
          "y": 430,
          "step": 3
        },
        {
          "id": "trace",
          "label": "Tracing",
          "sub": "request timeline",
          "x": 220,
          "y": 450,
          "step": 4
        },
        {
          "id": "slo",
          "label": "SLI / SLO",
          "sub": "latency budget",
          "x": 430,
          "y": 500,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "user",
          "to": "dns",
          "label": "resolve name",
          "step": 1
        },
        {
          "from": "user",
          "to": "edge",
          "label": "HTTPS",
          "step": 0
        },
        {
          "from": "edge",
          "to": "lb",
          "label": "origin request",
          "step": 1
        },
        {
          "from": "lb",
          "to": "app",
          "label": "forward",
          "step": 2
        },
        {
          "from": "app",
          "to": "cache",
          "label": "read",
          "step": 3
        },
        {
          "from": "app",
          "to": "db",
          "label": "query/write",
          "step": 3
        },
        {
          "from": "app",
          "to": "deps",
          "label": "RPC/API",
          "step": 3
        },
        {
          "from": "app",
          "to": "trace",
          "label": "spans",
          "step": 4
        },
        {
          "from": "slo",
          "to": "trace",
          "label": "measure budget",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify the path",
          "body": "Define the user action, protocol, expected latency, payload size, geography, and whether the request is read or write heavy."
        },
        {
          "title": "Resolve and connect",
          "body": "DNS translates the name to an address; TCP/TLS or QUIC setup adds network round trips before application bytes move."
        },
        {
          "title": "Enter the service",
          "body": "The edge and load balancer terminate or forward traffic, then the application performs authentication, validation, and business logic."
        },
        {
          "title": "Data and dependencies",
          "body": "Most latency often comes from databases, caches, downstream APIs, serialization, queueing, and retries rather than application CPU alone."
        },
        {
          "title": "Measure the budget",
          "body": "Use distributed traces and SLIs to decompose total latency into network, application, cache, database, and downstream time."
        }
      ],
      "checklist": [
        "Request type clarified",
        "Network setup cost explained",
        "Data access path drawn",
        "Dependency latency included",
        "Tail latency mentioned",
        "SLI/SLO measurement included"
      ],
      "focus": [
        "user",
        "dns",
        "app",
        "db",
        "trace"
      ]
    },
    {
      "id": "load-balancing",
      "title": "Load Balancing",
      "summary": "Distribute traffic across healthy stateless instances using L4/L7 routing, balancing algorithms, health checks, and failure handling.",
      "questionKey": "load balancing",
      "nodes": [
        {
          "id": "users",
          "label": "Users",
          "sub": "many clients",
          "x": 55,
          "y": 250,
          "step": 0
        },
        {
          "id": "dns",
          "label": "DNS",
          "sub": "geo/simple routing",
          "x": 210,
          "y": 95,
          "step": 1
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "L4 / L7",
          "x": 375,
          "y": 250,
          "step": 1
        },
        {
          "id": "pool",
          "label": "Instance Pool",
          "sub": "stateless services",
          "x": 570,
          "y": 250,
          "step": 1
        },
        {
          "id": "a",
          "label": "Instance A",
          "sub": "healthy",
          "x": 735,
          "y": 130,
          "step": 1
        },
        {
          "id": "b",
          "label": "Instance B",
          "sub": "healthy",
          "x": 735,
          "y": 250,
          "step": 1
        },
        {
          "id": "c",
          "label": "Instance C",
          "sub": "unhealthy",
          "x": 735,
          "y": 370,
          "step": 3
        },
        {
          "id": "hc",
          "label": "Health Checks",
          "sub": "liveness/readiness",
          "x": 510,
          "y": 450,
          "step": 3
        },
        {
          "id": "session",
          "label": "Session Store",
          "sub": "external state",
          "x": 210,
          "y": 430,
          "step": 3
        },
        {
          "id": "asg",
          "label": "Autoscaling",
          "sub": "capacity control",
          "x": 835,
          "y": 470,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "users",
          "to": "dns",
          "label": "resolve",
          "step": 1
        },
        {
          "from": "users",
          "to": "lb",
          "label": "traffic",
          "step": 0
        },
        {
          "from": "lb",
          "to": "pool",
          "label": "choose target",
          "step": 1
        },
        {
          "from": "pool",
          "to": "a",
          "label": "forward",
          "step": 2
        },
        {
          "from": "pool",
          "to": "b",
          "label": "forward",
          "step": 2
        },
        {
          "from": "pool",
          "to": "c",
          "label": "drain/block",
          "step": 3
        },
        {
          "from": "hc",
          "to": "lb",
          "label": "health state",
          "step": 3
        },
        {
          "from": "session",
          "to": "a",
          "label": "shared session",
          "step": 3
        },
        {
          "from": "asg",
          "to": "pool",
          "label": "scale in/out",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Why balance",
          "body": "One instance has finite capacity and is a single point of failure. A balancer presents one stable endpoint while spreading work."
        },
        {
          "title": "L4 versus L7",
          "body": "L4 balancing routes connections by network tuple; L7 understands HTTP paths, headers, cookies, and can make application-aware routing decisions."
        },
        {
          "title": "Selection algorithms",
          "body": "Round robin is simple; least connections adapts to uneven request cost; consistent hashing or sticky routing can preserve locality when needed."
        },
        {
          "title": "Health and state",
          "body": "Only ready instances receive traffic. Shared sessions belong in external state, otherwise one instance failure or rebalance loses user context."
        },
        {
          "title": "Capacity and failure",
          "body": "Combine health checks, connection draining, autoscaling, and failure metrics. The balancer itself must also be redundant."
        }
      ],
      "checklist": [
        "L4/L7 distinction clear",
        "Algorithm trade-off named",
        "Health checks included",
        "Statelessness explained",
        "Balancer redundancy addressed",
        "Autoscaling mentioned"
      ],
      "focus": [
        "users",
        "lb",
        "pool",
        "hc",
        "asg"
      ]
    },
    {
      "id": "caching-cdn",
      "title": "Caching and CDN",
      "summary": "Reduce latency and origin load with edge caching, application cache-aside reads, invalidation discipline, hot-key handling, and failure behavior.",
      "questionKey": "cache-aside",
      "nodes": [
        {
          "id": "users",
          "label": "Users",
          "sub": "global readers",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "cdn",
          "label": "CDN Edge",
          "sub": "static/cacheable",
          "x": 210,
          "y": 110,
          "step": 1
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "origin entry",
          "x": 365,
          "y": 250,
          "step": 1
        },
        {
          "id": "api",
          "label": "API Service",
          "sub": "read path",
          "x": 535,
          "y": 250,
          "step": 2
        },
        {
          "id": "cache",
          "label": "Redis Cache",
          "sub": "hot objects",
          "x": 705,
          "y": 105,
          "step": 2
        },
        {
          "id": "db",
          "label": "Primary DB",
          "sub": "source of truth",
          "x": 710,
          "y": 315,
          "step": 2
        },
        {
          "id": "writer",
          "label": "Write API",
          "sub": "mutation path",
          "x": 535,
          "y": 420,
          "step": 3
        },
        {
          "id": "inv",
          "label": "Invalidation",
          "sub": "TTL / purge / versions",
          "x": 320,
          "y": 430,
          "step": 3
        },
        {
          "id": "hot",
          "label": "Hot-key Controls",
          "sub": "replication/sharding",
          "x": 820,
          "y": 450,
          "step": 4
        },
        {
          "id": "obs",
          "label": "Cache Metrics",
          "sub": "hit ratio + lag",
          "x": 110,
          "y": 450,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "users",
          "to": "cdn",
          "label": "cacheable GET",
          "step": 1
        },
        {
          "from": "users",
          "to": "lb",
          "label": "dynamic GET",
          "step": 0
        },
        {
          "from": "cdn",
          "to": "lb",
          "label": "origin miss",
          "step": 1
        },
        {
          "from": "lb",
          "to": "api",
          "label": "forward",
          "step": 1
        },
        {
          "from": "api",
          "to": "cache",
          "label": "lookup",
          "step": 2
        },
        {
          "from": "api",
          "to": "db",
          "label": "cache miss",
          "step": 2
        },
        {
          "from": "writer",
          "to": "db",
          "label": "write",
          "step": 3
        },
        {
          "from": "writer",
          "to": "inv",
          "label": "invalidate/update",
          "step": 3
        },
        {
          "from": "hot",
          "to": "cache",
          "label": "protect hot keys",
          "step": 4
        },
        {
          "from": "api",
          "to": "obs",
          "label": "hit/miss metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Identify cacheable reads",
          "body": "Measure read/write ratio, object size, freshness tolerance, personalization, and geographic distribution before choosing cache layers."
        },
        {
          "title": "Use the edge",
          "body": "A CDN serves static or cacheable responses close to users and reduces origin bandwidth. Dynamic or private responses need careful cache keys and headers."
        },
        {
          "title": "Cache-aside hot path",
          "body": "The application checks cache first, reads the database on miss, then populates cache. This is simple and resilient but can serve stale data."
        },
        {
          "title": "Writes and invalidation",
          "body": "Write-through, write-behind, TTLs, explicit invalidation, and versioned keys offer different consistency, latency, and operational trade-offs."
        },
        {
          "title": "Protect the cache tier",
          "body": "Plan for hot keys, stampeding herd, eviction, cache node failure, replication lag, and hit-ratio latency alerting."
        }
      ],
      "checklist": [
        "Cacheable data identified",
        "CDN behavior explained",
        "Cache-aside flow correct",
        "Invalidation strategy explicit",
        "Hot-key risk addressed",
        "Hit ratio measured"
      ],
      "focus": [
        "users",
        "cdn",
        "cache",
        "inv",
        "hot"
      ]
    },
    {
      "id": "replication-failover",
      "title": "Replication and Failover",
      "summary": "Scale reads and survive database failure with replication, lag-aware reads, health detection, promotion, and split-brain prevention.",
      "questionKey": "replication",
      "nodes": [
        {
          "id": "clients",
          "label": "Clients",
          "sub": "reads + writes",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "proxy",
          "label": "DB Proxy",
          "sub": "routing",
          "x": 230,
          "y": 230,
          "step": 1
        },
        {
          "id": "primary",
          "label": "Primary DB",
          "sub": "write authority",
          "x": 430,
          "y": 180,
          "step": 1
        },
        {
          "id": "r1",
          "label": "Replica A",
          "sub": "read copy",
          "x": 650,
          "y": 90,
          "step": 1
        },
        {
          "id": "r2",
          "label": "Replica B",
          "sub": "read copy",
          "x": 650,
          "y": 280,
          "step": 1
        },
        {
          "id": "wal",
          "label": "Replication Log",
          "sub": "ordered changes",
          "x": 540,
          "y": 430,
          "step": 1
        },
        {
          "id": "monitor",
          "label": "Failure Detector",
          "sub": "health + consensus",
          "x": 230,
          "y": 420,
          "step": 3
        },
        {
          "id": "backup",
          "label": "Backups / PITR",
          "sub": "disaster recovery",
          "x": 780,
          "y": 430,
          "step": 4
        },
        {
          "id": "runbook",
          "label": "Failover Runbook",
          "sub": "promotion + rollback",
          "x": 80,
          "y": 500,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "clients",
          "to": "proxy",
          "label": "SQL",
          "step": 0
        },
        {
          "from": "proxy",
          "to": "primary",
          "label": "writes",
          "step": 1
        },
        {
          "from": "proxy",
          "to": "r1",
          "label": "reads",
          "step": 2
        },
        {
          "from": "proxy",
          "to": "r2",
          "label": "reads",
          "step": 2
        },
        {
          "from": "primary",
          "to": "wal",
          "label": "stream changes",
          "step": 2
        },
        {
          "from": "wal",
          "to": "r1",
          "label": "apply",
          "step": 2
        },
        {
          "from": "wal",
          "to": "r2",
          "label": "apply",
          "step": 2
        },
        {
          "from": "monitor",
          "to": "proxy",
          "label": "route/reset",
          "step": 3
        },
        {
          "from": "monitor",
          "to": "primary",
          "label": "promote/fence",
          "step": 3
        },
        {
          "from": "primary",
          "to": "backup",
          "label": "snapshots/binlogs",
          "step": 4
        },
        {
          "from": "runbook",
          "to": "monitor",
          "label": "operator control",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Start with failure semantics",
          "body": "Define durability, read freshness, recovery time, recovery point, and whether replicas are synchronous or asynchronous."
        },
        {
          "title": "Replicate ordered changes",
          "body": "The primary records ordered mutations and replicas apply them. Replication improves availability and read capacity but introduces lag."
        },
        {
          "title": "Route reads intentionally",
          "body": "Replicas can serve stale-tolerant reads. Reads requiring linearizability must use the primary or a stronger consistency mechanism."
        },
        {
          "title": "Detect and promote safely",
          "body": "Failover needs health detection, fencing, promotion, client reconfiguration, and protection against two primaries accepting writes."
        },
        {
          "title": "Recover and rehearse",
          "body": "Backups and point-in-time recovery are still required. Test failover, lag, replication slots, restoration time, and rollback."
        }
      ],
      "checklist": [
        "Sync/async trade-off explicit",
        "Replication lag mentioned",
        "Read routing explained",
        "Split-brain prevention included",
        "RTO/RPO stated",
        "Failover rehearsal included"
      ],
      "focus": [
        "clients",
        "wal",
        "r1",
        "monitor",
        "runbook"
      ]
    },
    {
      "id": "sharding-consistent-hashing",
      "title": "Sharding and Consistent Hashing",
      "summary": "Partition data and traffic across nodes while limiting rebalancing, avoiding hotspots, and making cross-shard costs explicit.",
      "questionKey": "consistent hashing",
      "nodes": [
        {
          "id": "clients",
          "label": "Clients",
          "sub": "keyed requests",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "router",
          "label": "Shard Router",
          "sub": "key → shard",
          "x": 230,
          "y": 230,
          "step": 1
        },
        {
          "id": "hash",
          "label": "Hash Ring",
          "sub": "stable mapping",
          "x": 410,
          "y": 90,
          "step": 1
        },
        {
          "id": "s1",
          "label": "Shard 1",
          "sub": "key range/vnodes",
          "x": 620,
          "y": 90,
          "step": 2
        },
        {
          "id": "s2",
          "label": "Shard 2",
          "sub": "key range/vnodes",
          "x": 620,
          "y": 230,
          "step": 2
        },
        {
          "id": "s3",
          "label": "Shard 3",
          "sub": "key range/vnodes",
          "x": 620,
          "y": 370,
          "step": 2
        },
        {
          "id": "meta",
          "label": "Shard Metadata",
          "sub": "ownership/version",
          "x": 410,
          "y": 390,
          "step": 3
        },
        {
          "id": "mig",
          "label": "Rebalancer",
          "sub": "move ranges",
          "x": 760,
          "y": 420,
          "step": 3
        },
        {
          "id": "hot",
          "label": "Hot Key",
          "sub": "celebrity traffic",
          "x": 100,
          "y": 430,
          "step": 4
        },
        {
          "id": "agg",
          "label": "Cross-shard Query",
          "sub": "scatter/gather",
          "x": 820,
          "y": 90,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "clients",
          "to": "router",
          "label": "keyed request",
          "step": 0
        },
        {
          "from": "router",
          "to": "hash",
          "label": "hash(key)",
          "step": 1
        },
        {
          "from": "hash",
          "to": "s1",
          "label": "range owner",
          "step": 2
        },
        {
          "from": "hash",
          "to": "s2",
          "label": "range owner",
          "step": 2
        },
        {
          "from": "hash",
          "to": "s3",
          "label": "range owner",
          "step": 2
        },
        {
          "from": "meta",
          "to": "router",
          "label": "ownership table",
          "step": 3
        },
        {
          "from": "mig",
          "to": "s1",
          "label": "copy/move",
          "step": 3
        },
        {
          "from": "mig",
          "to": "s3",
          "label": "copy/move",
          "step": 3
        },
        {
          "from": "hot",
          "to": "s2",
          "label": "overload",
          "step": 4
        },
        {
          "from": "router",
          "to": "agg",
          "label": "fan-out query",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Partition only when needed",
          "body": "Sharding adds operational complexity. Establish storage, throughput, or isolation requirements that a single replicated node cannot satisfy."
        },
        {
          "title": "Choose the shard key",
          "body": "The key should match dominant access patterns, distribute load evenly, and minimize cross-shard transactions or queries."
        },
        {
          "title": "Map keys stably",
          "body": "Consistent hashing maps keys and nodes onto a ring. Virtual nodes improve balance and reduce how much data moves when membership changes."
        },
        {
          "title": "Plan rebalancing",
          "body": "Range ownership, dual writes or copy-then-cutover, metadata versioning, and backfill must be designed before nodes are added or removed."
        },
        {
          "title": "Handle hotspots and scatter",
          "body": "Celebrity keys may need splitting, caching, or special isolation. Cross-shard queries require scatter/gather or a separate indexing model."
        }
      ],
      "checklist": [
        "Shard key justified",
        "Hash ring/vnodes explained",
        "Rebalance plan included",
        "Hotspot mitigation named",
        "Cross-shard cost explicit",
        "Metadata ownership clear"
      ],
      "focus": [
        "clients",
        "hash",
        "s1",
        "mig",
        "hot"
      ]
    },
    {
      "id": "unique-ids",
      "title": "Unique IDs at Scale",
      "summary": "Generate identifiers that are unique, sortable when needed, unpredictable when needed, and safe across distributed writers.",
      "questionKey": "unique ids",
      "nodes": [
        {
          "id": "writers",
          "label": "Distributed Writers",
          "sub": "many nodes",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "ids",
          "label": "ID Generator",
          "sub": "allocation service",
          "x": 260,
          "y": 230,
          "step": 1
        },
        {
          "id": "uuid",
          "label": "UUID / Random",
          "sub": "decentralized",
          "x": 450,
          "y": 100,
          "step": 1
        },
        {
          "id": "range",
          "label": "Range Allocator",
          "sub": "DB sequences",
          "x": 450,
          "y": 250,
          "step": 1
        },
        {
          "id": "snow",
          "label": "Time-based ID",
          "sub": "timestamp+node+seq",
          "x": 450,
          "y": 400,
          "step": 1
        },
        {
          "id": "db",
          "label": "Database",
          "sub": "uniqueness constraint",
          "x": 680,
          "y": 250,
          "step": 1
        },
        {
          "id": "clock",
          "label": "Clock Skew",
          "sub": "time instability",
          "x": 680,
          "y": 420,
          "step": 2
        },
        {
          "id": "secret",
          "label": "Unpredictability",
          "sub": "public exposure",
          "x": 230,
          "y": 420,
          "step": 3
        },
        {
          "id": "index",
          "label": "Index Locality",
          "sub": "write amplification",
          "x": 840,
          "y": 100,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "writers",
          "to": "ids",
          "label": "need ID",
          "step": 0
        },
        {
          "from": "ids",
          "to": "uuid",
          "label": "generate locally",
          "step": 2
        },
        {
          "from": "ids",
          "to": "range",
          "label": "allocate range",
          "step": 2
        },
        {
          "from": "ids",
          "to": "snow",
          "label": "compose sortable ID",
          "step": 2
        },
        {
          "from": "writers",
          "to": "db",
          "label": "insert unique key",
          "step": 2
        },
        {
          "from": "clock",
          "to": "snow",
          "label": "ordering risk",
          "step": 3
        },
        {
          "from": "secret",
          "to": "uuid",
          "label": "opaque public IDs",
          "step": 3
        },
        {
          "from": "snow",
          "to": "index",
          "label": "time locality",
          "step": 4
        },
        {
          "from": "uuid",
          "to": "index",
          "label": "random insertion cost",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify ID requirements",
          "body": "Decide whether IDs must be sortable, opaque, human-visible, collision-resistant, compact, or generated offline."
        },
        {
          "title": "Decentralized versus allocated",
          "body": "UUIDs are simple and decentralized. Database sequences are ordered but can centralize allocation unless ranges are preallocated."
        },
        {
          "title": "Time-based composition",
          "body": "Snowflake-style IDs combine timestamp, node identity, and sequence for rough ordering without a central allocator."
        },
        {
          "title": "Handle operational edge cases",
          "body": "Clock rollback, node ID reuse, sequence exhaustion, collisions, and public predictability must be explicit."
        },
        {
          "title": "Consider database locality",
          "body": "Random IDs can fragment B-tree indexes. Sortable or locality-aware IDs may reduce write amplification but can expose ordering."
        }
      ],
      "checklist": [
        "Ordering requirement stated",
        "Collision strategy clear",
        "Clock skew addressed",
        "Public predictability considered",
        "Index impact mentioned",
        "Generation ownership clear"
      ],
      "focus": [
        "writers",
        "snow",
        "clock",
        "secret",
        "db"
      ]
    },
    {
      "id": "consensus-leaders",
      "title": "Consensus and Leader Election",
      "summary": "Coordinate replicated state with leaders, quorum replication, failover, and explicit consistency trade-offs.",
      "questionKey": "consensus",
      "nodes": [
        {
          "id": "clients",
          "label": "Clients",
          "sub": "writes/reads",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "leader",
          "label": "Leader",
          "sub": "orders operations",
          "x": 300,
          "y": 180,
          "step": 1
        },
        {
          "id": "f1",
          "label": "Follower A",
          "sub": "replica",
          "x": 520,
          "y": 90,
          "step": 1
        },
        {
          "id": "f2",
          "label": "Follower B",
          "sub": "replica",
          "x": 520,
          "y": 270,
          "step": 1
        },
        {
          "id": "log",
          "label": "Replicated Log",
          "sub": "same order",
          "x": 400,
          "y": 400,
          "step": 1
        },
        {
          "id": "quorum",
          "label": "Quorum",
          "sub": "majority ack",
          "x": 680,
          "y": 180,
          "step": 1
        },
        {
          "id": "elect",
          "label": "Election",
          "sub": "term + votes",
          "x": 250,
          "y": 430,
          "step": 3
        },
        {
          "id": "new",
          "label": "New Leader",
          "sub": "after failure",
          "x": 710,
          "y": 400,
          "step": 3
        },
        {
          "id": "lin",
          "label": "Consistency Boundary",
          "sub": "linearizable ops",
          "x": 90,
          "y": 500,
          "step": 4
        },
        {
          "id": "part",
          "label": "Partition",
          "sub": "network split",
          "x": 820,
          "y": 90,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "clients",
          "to": "leader",
          "label": "write",
          "step": 0
        },
        {
          "from": "leader",
          "to": "f1",
          "label": "append",
          "step": 2
        },
        {
          "from": "leader",
          "to": "f2",
          "label": "append",
          "step": 2
        },
        {
          "from": "leader",
          "to": "log",
          "label": "order operations",
          "step": 2
        },
        {
          "from": "f1",
          "to": "quorum",
          "label": "ack",
          "step": 2
        },
        {
          "from": "f2",
          "to": "quorum",
          "label": "ack",
          "step": 2
        },
        {
          "from": "elect",
          "to": "leader",
          "label": "votes/term",
          "step": 3
        },
        {
          "from": "elect",
          "to": "new",
          "label": "promote majority",
          "step": 3
        },
        {
          "from": "lin",
          "to": "leader",
          "label": "read/write consistency",
          "step": 4
        },
        {
          "from": "part",
          "to": "f2",
          "label": "minority isolated",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Why consensus exists",
          "body": "Replicas must agree on operation order and leadership even when machines fail or messages are delayed."
        },
        {
          "title": "Leader and replicated log",
          "body": "A common design elects one leader that orders writes and replicates them to followers. The same ordered input produces the same state."
        },
        {
          "title": "Quorum correctness",
          "body": "A majority intersection ensures that a committed operation is visible to later majorities. Quorum size is a durability/latency trade-off."
        },
        {
          "title": "Failover and terms",
          "body": "When the leader fails, a new election in a newer term chooses a replacement. Fencing prevents an old leader from continuing to accept writes."
        },
        {
          "title": "Partitions and reads",
          "body": "Consensus does not eliminate CAP trade-offs. Linearizable operations require careful read paths; stale follower reads are cheaper but weaker."
        }
      ],
      "checklist": [
        "Leader role explained",
        "Quorum intersection clear",
        "Election/fencing included",
        "Partition behavior stated",
        "Linearizability mentioned",
        "Latency trade-off explicit"
      ],
      "focus": [
        "clients",
        "leader",
        "quorum",
        "elect",
        "part"
      ]
    },
    {
      "id": "message-queues-events",
      "title": "Message Queues and Events",
      "summary": "Decouple producers and consumers with buffered asynchronous work, explicit delivery semantics, ordering, idempotency, and DLQs.",
      "questionKey": "at-least-once",
      "nodes": [
        {
          "id": "prod",
          "label": "Producer",
          "sub": "business event",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "api",
          "label": "Ingest API",
          "sub": "validate + accept",
          "x": 230,
          "y": 230,
          "step": 1
        },
        {
          "id": "queue",
          "label": "Queue / Stream",
          "sub": "durable buffer",
          "x": 420,
          "y": 230,
          "step": 1
        },
        {
          "id": "part",
          "label": "Partitions",
          "sub": "parallel ordering",
          "x": 420,
          "y": 90,
          "step": 1
        },
        {
          "id": "c1",
          "label": "Consumer A",
          "sub": "worker",
          "x": 620,
          "y": 150,
          "step": 1
        },
        {
          "id": "c2",
          "label": "Consumer B",
          "sub": "worker",
          "x": 620,
          "y": 310,
          "step": 1
        },
        {
          "id": "db",
          "label": "State Store",
          "sub": "effects + dedupe",
          "x": 800,
          "y": 230,
          "step": 2
        },
        {
          "id": "retry",
          "label": "Retry Topic",
          "sub": "backoff",
          "x": 230,
          "y": 420,
          "step": 2
        },
        {
          "id": "dlq",
          "label": "DLQ",
          "sub": "poison messages",
          "x": 420,
          "y": 460,
          "step": 3
        },
        {
          "id": "obs",
          "label": "Lag Metrics",
          "sub": "consumer health",
          "x": 680,
          "y": 450,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "prod",
          "to": "api",
          "label": "publish",
          "step": 0
        },
        {
          "from": "api",
          "to": "queue",
          "label": "append",
          "step": 1
        },
        {
          "from": "queue",
          "to": "part",
          "label": "partition by key",
          "step": 2
        },
        {
          "from": "part",
          "to": "c1",
          "label": "poll",
          "step": 2
        },
        {
          "from": "part",
          "to": "c2",
          "label": "poll",
          "step": 2
        },
        {
          "from": "c1",
          "to": "db",
          "label": "process effect",
          "step": 3
        },
        {
          "from": "c2",
          "to": "db",
          "label": "process effect",
          "step": 3
        },
        {
          "from": "c1",
          "to": "retry",
          "label": "retryable failure",
          "step": 3
        },
        {
          "from": "retry",
          "to": "queue",
          "label": "requeue later",
          "step": 3
        },
        {
          "from": "retry",
          "to": "dlq",
          "label": "exhausted",
          "step": 4
        },
        {
          "from": "queue",
          "to": "obs",
          "label": "lag/age metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Decouple the work",
          "body": "A queue or log absorbs spikes and lets producers acknowledge accepted work without waiting for slow downstream processing."
        },
        {
          "title": "Scale consumers",
          "body": "Partitions allow parallel consumers. Keys control ordering affinity; more parallelism can weaken global ordering."
        },
        {
          "title": "Delivery semantics",
          "body": "At-least-once delivery is common. Consumers must be idempotent or use transactional/outbox patterns when exactly-once effects matter."
        },
        {
          "title": "Failure isolation",
          "body": "Retry transient failures with backoff and jitter. Poison messages move to a DLQ rather than blocking the partition forever."
        },
        {
          "title": "Operate the pipeline",
          "body": "Monitor consumer lag, oldest message age, retry volume, DLQ growth, processing latency, and replay safety."
        }
      ],
      "checklist": [
        "Producer/consumer decoupling clear",
        "Partition ordering trade-off stated",
        "Idempotency included",
        "Retry/DLQ policy defined",
        "Lag observability included",
        "Replay safety mentioned"
      ],
      "focus": [
        "prod",
        "part",
        "db",
        "dlq",
        "obs"
      ]
    },
    {
      "id": "realtime-updates",
      "title": "Real-time Updates",
      "summary": "Push low-latency updates with WebSockets or SSE, scalable connection gateways, pub/sub fan-out, reconnects, and offline fallback.",
      "questionKey": "websockets",
      "nodes": [
        {
          "id": "clients",
          "label": "Clients",
          "sub": "web/mobile",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "lb",
          "label": "Edge / LB",
          "sub": "terminate connections",
          "x": 215,
          "y": 230,
          "step": 1
        },
        {
          "id": "gw1",
          "label": "Gateway A",
          "sub": "connections",
          "x": 390,
          "y": 150,
          "step": 1
        },
        {
          "id": "gw2",
          "label": "Gateway B",
          "sub": "connections",
          "x": 390,
          "y": 330,
          "step": 1
        },
        {
          "id": "svc",
          "label": "App Service",
          "sub": "state changes",
          "x": 560,
          "y": 230,
          "step": 1
        },
        {
          "id": "bus",
          "label": "Pub/Sub Bus",
          "sub": "fan-out events",
          "x": 710,
          "y": 230,
          "step": 1
        },
        {
          "id": "store",
          "label": "Durable Store",
          "sub": "canonical state",
          "x": 710,
          "y": 420,
          "step": 3
        },
        {
          "id": "presence",
          "label": "Presence",
          "sub": "ephemeral online state",
          "x": 480,
          "y": 450,
          "step": 3
        },
        {
          "id": "push",
          "label": "Push Fallback",
          "sub": "offline notification",
          "x": 840,
          "y": 490,
          "step": 4
        },
        {
          "id": "metrics",
          "label": "Connection Metrics",
          "sub": "lag + drops",
          "x": 120,
          "y": 430,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "clients",
          "to": "lb",
          "label": "WebSocket/SSE",
          "step": 0
        },
        {
          "from": "lb",
          "to": "gw1",
          "label": "connection",
          "step": 1
        },
        {
          "from": "lb",
          "to": "gw2",
          "label": "connection",
          "step": 1
        },
        {
          "from": "svc",
          "to": "store",
          "label": "commit update",
          "step": 3
        },
        {
          "from": "svc",
          "to": "bus",
          "label": "publish event",
          "step": 2
        },
        {
          "from": "bus",
          "to": "gw1",
          "label": "deliver",
          "step": 2
        },
        {
          "from": "bus",
          "to": "gw2",
          "label": "deliver",
          "step": 2
        },
        {
          "from": "gw1",
          "to": "clients",
          "label": "push update",
          "step": 2
        },
        {
          "from": "gw2",
          "to": "presence",
          "label": "heartbeat",
          "step": 3
        },
        {
          "from": "bus",
          "to": "push",
          "label": "offline fallback",
          "step": 4
        },
        {
          "from": "gw1",
          "to": "metrics",
          "label": "connection telemetry",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Choose the transport",
          "body": "WebSockets are bidirectional; SSE is simple server-to-client streaming; polling is a fallback. Product latency and infrastructure constraints decide."
        },
        {
          "title": "Separate connections from state",
          "body": "Gateways own ephemeral sockets, not canonical state. Application services commit durable changes separately."
        },
        {
          "title": "Fan out through a bus",
          "body": "Because recipients may be connected to different gateways, publish state-change events to a shared pub/sub layer."
        },
        {
          "title": "Handle presence and reconnect",
          "body": "Presence is approximate. Clients need resume tokens, backoff, replay or resync behavior, and multi-device duplicate handling."
        },
        {
          "title": "Scale and observe",
          "body": "Track concurrent connections, event lag, dropped sockets, reconnect storms, memory per connection, and offline push fallback."
        }
      ],
      "checklist": [
        "Transport trade-off clear",
        "Gateway/state separation shown",
        "Cross-gateway fan-out included",
        "Reconnect semantics explicit",
        "Presence treated as approximate",
        "Connection metrics included"
      ],
      "focus": [
        "clients",
        "bus",
        "svc",
        "presence",
        "metrics"
      ]
    },
    {
      "id": "observability",
      "title": "Observability and SLOs",
      "summary": "Turn symptoms into evidence with SLIs, metrics, logs, traces, alerting, incident diagnosis, and release feedback loops.",
      "questionKey": "observability",
      "nodes": [
        {
          "id": "users",
          "label": "Users",
          "sub": "symptoms",
          "x": 55,
          "y": 230,
          "step": 0
        },
        {
          "id": "edge",
          "label": "Edge / APIs",
          "sub": "entrypoints",
          "x": 225,
          "y": 230,
          "step": 1
        },
        {
          "id": "svc",
          "label": "Services",
          "sub": "spans + logs",
          "x": 405,
          "y": 230,
          "step": 1
        },
        {
          "id": "db",
          "label": "Data Stores",
          "sub": "query signals",
          "x": 585,
          "y": 230,
          "step": 2
        },
        {
          "id": "metrics",
          "label": "Metrics",
          "sub": "aggregated SLIs",
          "x": 745,
          "y": 100,
          "step": 2
        },
        {
          "id": "logs",
          "label": "Logs",
          "sub": "structured events",
          "x": 745,
          "y": 250,
          "step": 2
        },
        {
          "id": "traces",
          "label": "Traces",
          "sub": "causal path",
          "x": 745,
          "y": 400,
          "step": 2
        },
        {
          "id": "slo",
          "label": "SLO / Error Budget",
          "sub": "target + burn",
          "x": 390,
          "y": 430,
          "step": 2
        },
        {
          "id": "alert",
          "label": "Alerting",
          "sub": "actionable symptoms",
          "x": 585,
          "y": 460,
          "step": 3
        },
        {
          "id": "incident",
          "label": "Incident Review",
          "sub": "root cause + fixes",
          "x": 180,
          "y": 430,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "users",
          "to": "edge",
          "label": "requests",
          "step": 0
        },
        {
          "from": "edge",
          "to": "svc",
          "label": "propagate context",
          "step": 1
        },
        {
          "from": "svc",
          "to": "db",
          "label": "query spans",
          "step": 2
        },
        {
          "from": "svc",
          "to": "metrics",
          "label": "RED/USE metrics",
          "step": 2
        },
        {
          "from": "svc",
          "to": "logs",
          "label": "structured logs",
          "step": 2
        },
        {
          "from": "svc",
          "to": "traces",
          "label": "span export",
          "step": 2
        },
        {
          "from": "metrics",
          "to": "slo",
          "label": "SLI calculation",
          "step": 3
        },
        {
          "from": "slo",
          "to": "alert",
          "label": "burn-rate alert",
          "step": 3
        },
        {
          "from": "alert",
          "to": "incident",
          "label": "investigate",
          "step": 4
        },
        {
          "from": "incident",
          "to": "svc",
          "label": "remediate/deploy",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Start with user symptoms",
          "body": "Observability should answer whether users are hurt, where the failure boundary is, and whether a change made things better or worse."
        },
        {
          "title": "Instrument the path",
          "body": "Metrics show aggregate shape, logs preserve discrete events, and traces connect causality across service boundaries through propagated context."
        },
        {
          "title": "Choose useful SLIs",
          "body": "Latency, correctness, availability, freshness, durability, and saturation should map to user experience rather than implementation noise."
        },
        {
          "title": "Alert on actionable burn",
          "body": "SLO burn-rate alerts page when user experience is at risk. Dashboards support diagnosis but are not themselves alerting strategy."
        },
        {
          "title": "Close the loop",
          "body": "Use incidents, deploy markers, rollback evidence, and post-incident actions to improve both the system and its instrumentation."
        }
      ],
      "checklist": [
        "User symptom first",
        "Metrics/logs/traces distinguished",
        "SLI/SLO defined",
        "Actionable alerting included",
        "Incident loop closed",
        "Rollback evidence mentioned"
      ],
      "focus": [
        "users",
        "svc",
        "slo",
        "alert",
        "incident"
      ]
    },
    {
      "id": "news-feed",
      "title": "News Feed",
      "summary": "Design a read-heavy feed with write fan-out, ranking, caching, media, celebrity-user handling, pagination, and consistency trade-offs.",
      "questionKey": "news feed",
      "nodes": [
        {
          "id": "author",
          "label": "Author",
          "sub": "creates post",
          "x": 55,
          "y": 130,
          "step": 0
        },
        {
          "id": "postapi",
          "label": "Post API",
          "sub": "validate + persist",
          "x": 225,
          "y": 130,
          "step": 1
        },
        {
          "id": "postdb",
          "label": "Post Store",
          "sub": "canonical posts",
          "x": 400,
          "y": 80,
          "step": 1
        },
        {
          "id": "fanout",
          "label": "Fanout Workers",
          "sub": "write/read fan-out",
          "x": 400,
          "y": 240,
          "step": 1
        },
        {
          "id": "feedcache",
          "label": "Feed Cache",
          "sub": "per-user timelines",
          "x": 580,
          "y": 240,
          "step": 1
        },
        {
          "id": "rank",
          "label": "Ranking Service",
          "sub": "score + filter",
          "x": 580,
          "y": 390,
          "step": 2
        },
        {
          "id": "reader",
          "label": "Reader",
          "sub": "opens feed",
          "x": 55,
          "y": 390,
          "step": 0
        },
        {
          "id": "feedapi",
          "label": "Feed API",
          "sub": "paginated read",
          "x": 225,
          "y": 390,
          "step": 1
        },
        {
          "id": "media",
          "label": "Media Pipeline",
          "sub": "objects + processing",
          "x": 750,
          "y": 80,
          "step": 3
        },
        {
          "id": "celebrity",
          "label": "Celebrity Path",
          "sub": "pull on read",
          "x": 750,
          "y": 330,
          "step": 3
        },
        {
          "id": "metrics",
          "label": "Feed Metrics",
          "sub": "latency + freshness",
          "x": 760,
          "y": 470,
          "step": 4
        }
      ],
      "edges": [
        {
          "from": "author",
          "to": "postapi",
          "label": "create post",
          "step": 0
        },
        {
          "from": "postapi",
          "to": "postdb",
          "label": "persist",
          "step": 1
        },
        {
          "from": "postapi",
          "to": "fanout",
          "label": "publish event",
          "step": 2
        },
        {
          "from": "fanout",
          "to": "feedcache",
          "label": "insert timeline items",
          "step": 2
        },
        {
          "from": "reader",
          "to": "feedapi",
          "label": "GET feed",
          "step": 0
        },
        {
          "from": "feedapi",
          "to": "feedcache",
          "label": "read candidates",
          "step": 2
        },
        {
          "from": "feedapi",
          "to": "rank",
          "label": "rank/filter",
          "step": 3
        },
        {
          "from": "postapi",
          "to": "media",
          "label": "media metadata",
          "step": 3
        },
        {
          "from": "celebrity",
          "to": "feedapi",
          "label": "merge celebrity posts",
          "step": 4
        },
        {
          "from": "feedapi",
          "to": "metrics",
          "label": "latency/freshness",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify feed semantics",
          "body": "Define follow graph scale, ranking requirements, media types, freshness target, pagination, ads/moderation, and read/write ratio."
        },
        {
          "title": "Write path and fan-out",
          "body": "Posts are persisted canonically. Fan-out-on-write pushes items to follower timelines; fan-out-on-read computes timelines when opened."
        },
        {
          "title": "Read path and ranking",
          "body": "The feed API reads cached candidates, applies ranking, filtering, pagination cursors, and privacy checks before returning a page."
        },
        {
          "title": "Hybrid celebrity strategy",
          "body": "Very high-fan-out authors are expensive to push. A hybrid model pulls celebrity posts at read time and merges them with precomputed timelines."
        },
        {
          "title": "Media and operations",
          "body": "Media moves through object storage and asynchronous processing. Measure freshness, feed latency, cache hit ratio, ranking failures, and fan-out lag."
        }
      ],
      "checklist": [
        "Feed semantics clear",
        "Push/pull trade-off explained",
        "Ranking separated",
        "Pagination cursor included",
        "Celebrity problem addressed",
        "Freshness metrics included"
      ],
      "focus": [
        "author",
        "fanout",
        "rank",
        "celebrity",
        "metrics"
      ]
    },
    {
      "id": "food-delivery-platform",
      "title": "Food Delivery Marketplace",
      "summary": "End-to-end ordering, discovery, dispatch, tracking, payment, and operational reliability for iFood/Uber Eats/DoorDash-style marketplaces.",
      "questionKey": "Design the end-to-end food delivery ordering system.",
      "nodes": [
        {
          "id": "customer",
          "label": "Customer",
          "sub": "browses + orders",
          "x": 45,
          "y": 115,
          "step": 0
        },
        {
          "id": "restaurant",
          "label": "Restaurant",
          "sub": "accepts + prepares",
          "x": 45,
          "y": 285,
          "step": 0
        },
        {
          "id": "courier",
          "label": "Courier",
          "sub": "moves + delivers",
          "x": 45,
          "y": 455,
          "step": 0
        },
        {
          "id": "gateway",
          "label": "API Gateway",
          "sub": "auth + routing",
          "x": 215,
          "y": 285,
          "step": 1
        },
        {
          "id": "catalog",
          "label": "Catalog Service",
          "sub": "menus + availability",
          "x": 385,
          "y": 75,
          "step": 1
        },
        {
          "id": "searchidx",
          "label": "Search Index",
          "sub": "geo + lexical + vector",
          "x": 560,
          "y": 55,
          "step": 1
        },
        {
          "id": "geoindex",
          "label": "Geo Index",
          "sub": "H3/cells + distance",
          "x": 560,
          "y": 155,
          "step": 1
        },
        {
          "id": "orderapi",
          "label": "Order Service",
          "sub": "state machine owner",
          "x": 385,
          "y": 285,
          "step": 2
        },
        {
          "id": "orderdb",
          "label": "Order DB",
          "sub": "canonical order state",
          "x": 560,
          "y": 285,
          "step": 2
        },
        {
          "id": "payment",
          "label": "Payment Service",
          "sub": "authorize/capture/refund",
          "x": 385,
          "y": 435,
          "step": 2
        },
        {
          "id": "ledger",
          "label": "Payment Ledger",
          "sub": "auditable money facts",
          "x": 560,
          "y": 435,
          "step": 2
        },
        {
          "id": "bus",
          "label": "Event Bus",
          "sub": "order/payment events",
          "x": 730,
          "y": 285,
          "step": 3
        },
        {
          "id": "cache",
          "label": "Read Projections",
          "sub": "status + history + cache",
          "x": 730,
          "y": 165,
          "step": 3
        },
        {
          "id": "dispatch",
          "label": "Dispatch Engine",
          "sub": "match + batch + optimize",
          "x": 895,
          "y": 285,
          "step": 4
        },
        {
          "id": "eta",
          "label": "ETA Service",
          "sub": "prep + travel prediction",
          "x": 895,
          "y": 455,
          "step": 4
        },
        {
          "id": "tracking",
          "label": "Tracking Service",
          "sub": "live courier positions",
          "x": 730,
          "y": 455,
          "step": 4
        },
        {
          "id": "notify",
          "label": "Notification Service",
          "sub": "push/SMS/email updates",
          "x": 730,
          "y": 65,
          "step": 5
        },
        {
          "id": "observability",
          "label": "Observability",
          "sub": "SLOs + funnel + lag",
          "x": 900,
          "y": 65,
          "step": 5
        }
      ],
      "edges": [
        {
          "from": "customer",
          "to": "gateway",
          "label": "browse / checkout",
          "step": 1
        },
        {
          "from": "restaurant",
          "to": "gateway",
          "label": "accept / status",
          "step": 1
        },
        {
          "from": "courier",
          "to": "gateway",
          "label": "assignments / location",
          "step": 1
        },
        {
          "from": "gateway",
          "to": "catalog",
          "label": "discovery reads",
          "step": 1
        },
        {
          "from": "catalog",
          "to": "searchidx",
          "label": "index menus",
          "step": 1
        },
        {
          "from": "catalog",
          "to": "geoindex",
          "label": "availability by area",
          "step": 1
        },
        {
          "from": "gateway",
          "to": "orderapi",
          "label": "create order",
          "step": 2
        },
        {
          "from": "orderapi",
          "to": "orderdb",
          "label": "commit transitions",
          "step": 2
        },
        {
          "from": "orderapi",
          "to": "payment",
          "label": "authorize/capture",
          "step": 2
        },
        {
          "from": "payment",
          "to": "ledger",
          "label": "money events",
          "step": 2
        },
        {
          "from": "orderapi",
          "to": "bus",
          "label": "publish committed events",
          "step": 3
        },
        {
          "from": "payment",
          "to": "bus",
          "label": "payment facts",
          "step": 3
        },
        {
          "from": "bus",
          "to": "cache",
          "label": "project read models",
          "step": 3
        },
        {
          "from": "bus",
          "to": "restaurant",
          "label": "order ticket events",
          "step": 3
        },
        {
          "from": "restaurant",
          "to": "bus",
          "label": "accept/preparing facts",
          "step": 3
        },
        {
          "from": "bus",
          "to": "dispatch",
          "label": "eligible orders",
          "step": 4
        },
        {
          "from": "geoindex",
          "to": "dispatch",
          "label": "nearby courier candidates",
          "step": 4
        },
        {
          "from": "dispatch",
          "to": "eta",
          "label": "timing predictions",
          "step": 4
        },
        {
          "from": "courier",
          "to": "tracking",
          "label": "location stream",
          "step": 4
        },
        {
          "from": "tracking",
          "to": "geoindex",
          "label": "latest positions",
          "step": 4
        },
        {
          "from": "bus",
          "to": "notify",
          "label": "status updates",
          "step": 5
        },
        {
          "from": "notify",
          "to": "customer",
          "label": "push + fallback",
          "step": 5
        },
        {
          "from": "orderapi",
          "to": "observability",
          "label": "RED + order funnel",
          "step": 5
        },
        {
          "from": "dispatch",
          "to": "observability",
          "label": "solver latency + backlog",
          "step": 5
        },
        {
          "from": "bus",
          "to": "observability",
          "label": "consumer lag",
          "step": 5
        }
      ],
      "steps": [
        {
          "title": "Frame the marketplace",
          "body": "Clarify actors, geography, peak orders, active couriers, latency targets, and which workflow is in scope. Establish that customer demand, restaurant supply, and courier logistics create different consistency and availability requirements."
        },
        {
          "title": "Design discovery reads",
          "body": "Use catalog data for menus and availability, geospatial indexing for nearby supply, and search indexes for lexical or semantic retrieval. Keep availability fresh and separate discovery reads from order writes."
        },
        {
          "title": "Protect checkout correctness",
          "body": "Create orders through one authoritative state-machine service. Use idempotency keys for retries, transactional state transitions, and a payment service with auditable authorization, capture, refund, and ledger records."
        },
        {
          "title": "Integrate through events",
          "body": "Publish facts only after committed state changes. Event consumers build restaurant tickets, read projections, history, analytics, and downstream workflows. Handle duplicates, ordering, lag, replay, and poison messages explicitly."
        },
        {
          "title": "Dispatch and track in real time",
          "body": "Generate courier candidates by geography, predict preparation and travel timing, optimize assignment or batching, and continuously update ETA from observed events and courier locations."
        },
        {
          "title": "Operate for peak and failure",
          "body": "Scale stateless reads, protect write correctness, degrade personalization before checkout, observe business funnel metrics and consumer lag, and define fallbacks for restaurant, payment, dispatch, and notification failures."
        }
      ],
      "checklist": [
        "Clarified actors, geography, scale, latency, and consistency boundaries",
        "Separated order write authority from specialized read projections",
        "Protected checkout and payment retries with idempotency",
        "Explained event ordering, duplicates, replay, and consumer lag",
        "Covered geo filtering, availability freshness, and retrieval/ranking",
        "Explained courier candidates, dispatch timing, batching, and fallback",
        "Designed ETA and live tracking as continuously updated feedback loops",
        "Defined degradation priorities and business/technical health metrics"
      ],
      "focus": [
        "customer",
        "searchidx",
        "orderapi",
        "bus",
        "dispatch",
        "observability"
      ]
    }
  ]
};
