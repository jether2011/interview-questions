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
      ],
      "problemContext": "### What this system really is\nThis is the canonical \"scale a web service from one box to millions of users\" problem — the meta-problem underneath every other design in this catalog. Every large system you will ever design is some variation of this arc: a request enters at the edge, hits stateless compute, and reads or writes state that must survive growth by orders of magnitude.\n\n### The numbers that shape it\nA single modern app server handles roughly 10k-100k simple requests per second; a well-tuned relational database primary handles thousands of writes per second before contention dominates. The gap between those two numbers — compute scales horizontally almost for free, state does not — is the entire problem.\n\n### Why it is genuinely hard\n- Stateless compute is easy to scale; stateful storage is where every scaling story goes to die. The hard part is always the data layer.\n- Each scaling technique (caching, replication, sharding, queueing) buys headroom at the cost of a new correctness or operational burden — nothing is free.\n- The correct order of application matters: you do not shard before you have read replicas, and you do not add a cache before measuring.\n\n### What the interviewer is really testing\nWhether you scale deliberately — bottleneck-driven, in the right order, with quantified reasoning — rather than sprinkling distributed-systems buzzwords. Strong candidates name the bottleneck each technique addresses and what it costs.\n\n### Where weak answers fail\nJumping straight to microservices, Kubernetes, or sharding for a system that a single well-run database would serve for years. Premature distribution is the most common way this answer fails."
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
      ],
      "level": 1,
      "levelLabel": "Level 1 — Core",
      "problemContext": "### What this system really is\nA deceptively small system: map a short key to a long URL, redirect fast, count clicks. Bitly and TinyURL do this at billions of redirects per month. Its simplicity is the trap — the interview uses it to test whether you can go deep on fundamentals rather than hide behind complexity.\n\n### The numbers that shape it\nRead-to-write ratio is typically 100:1 or worse — redirects must be essentially free. Keys are tiny (~7 characters of base62 gives 62^7 ≈ 3.5 trillion mappings), so the entire hot dataset fits in memory. Writes are rare; reads must never touch the disk on the hot path.\n\n### Why it is genuinely hard\n- Key generation is the real problem: counters leak volume and are guessable, hashes collide and need collision handling, and the choice determines whether the system can scale writes horizontally at all.\n- Redirect semantics matter more than candidates expect: 301 (permanent, browser-cached — fast but you lose analytics) vs 302 (temporary — every click hits your service).\n- Analytics writes cannot block the redirect path — they must be asynchronous.\n\n### What the interviewer is really testing\nWhether you can hold depth on a small surface: key generation mathematics, redirect semantics, cache-first reads, and abuse controls — plus whether you ask who uses it (public product vs internal tool changes everything).\n\n### Where weak answers fail\nHand-waving key generation with \"just hash it\" (no collision story), ignoring the 301/302 analytics trade-off, or designing a distributed system for a workload that fits in one machine's memory."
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
      ],
      "level": 1,
      "levelLabel": "Core Interview Systems",
      "keyConcepts": [
        "Token bucket / leaky bucket"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=FU4WlwfS3G0"
        }
      ],
      "problemContext": "### What this system really is\nA rate limiter controls how many operations a client may perform in a time window — protecting services from overload, enforcing product tiers, and shaping fair use. Stripe, GitHub, and every public API operate one. It looks like a small utility; it is actually a distributed correctness problem under brutal latency constraints.\n\n### The numbers that shape it\nThe limiter sits on the hot path of every request: its latency budget is single-digit milliseconds, often sub-millisecond. At 100k RPS, a naive implementation doing a synchronous increment-and-check per request generates write volume equal to the traffic itself — the protector becomes the bottleneck.\n\n### Why it is genuinely hard\n- Algorithm choice encodes real product semantics: token bucket permits controlled bursts, sliding window log is precise but memory-heavy, sliding window counter approximates cheaply but imperfectly at boundaries. There is no neutral choice.\n- Distribution breaks naive counting: a counter per machine undercounts exactly proportional to fleet size. Centralizing in Redis reintroduces latency and a failure dependency on the hot path.\n- Failure policy is a business decision: when the limiter itself fails, do you fail open (availability risk) or fail closed (outage)? There is no correct default — only a deliberate one.\n\n### What the interviewer is really testing\nAlgorithm fluency with honest precision trade-offs, plus the distributed enforcement problem: how counts stay coherent across a fleet without destroying latency. Strong answers quantify the overhead of each design and treat failure policy as a first-class decision.\n\n### Where weak answers fail\n\"Token bucket in Redis\" as the whole answer — no analysis of the per-request cost, no race-condition awareness (read-modify-write needs atomicity), and no answer for multi-region enforcement."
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
      ],
      "level": 1,
      "levelLabel": "Core Interview Systems",
      "keyConcepts": [
        "Email / push / SMS"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=J-5JozlYIqI"
        }
      ],
      "problemContext": "### What this system really is\nA notification system delivers messages to users across channels — push, SMS, email, in-app — with priorities, templates, user preferences, and provider integrations. Every consumer product depends on one, and delivery quality directly drives engagement metrics.\n\n### The numbers that shape it\nFan-out math dominates: a single product event can trigger millions of notifications. Marketing bursts are extreme peaks — thousands of notifications per second arriving in waves — while individual transaction notifications (receipts, security alerts) demand near-real-time delivery. These two traffic classes have contradictory requirements.\n\n### Why it is genuinely hard\n- Priority inversion is the core design problem: bulk marketing must never starve security alerts, so channels and queues need priority isolation, not just FIFO processing.\n- Providers are unreliable third parties with their own rate limits, costs, and failure modes — APNS, FCM, Twilio, SES each behave differently and must be isolated behind per-provider adapters.\n- User preferences are a correctness surface: opt-outs, quiet hours, channel preference, and deduplication across devices — sending duplicates or violating preferences is a product-damaging bug, not a cosmetic one.\n- Delivery status is genuinely hard to know: providers report asynchronously and imperfectly.\n\n### What the interviewer is really testing\nWhether you model the pipeline stages explicitly — intake, preference resolution, template rendering, per-provider delivery, status tracking — and whether priority isolation and provider failure isolation are structural, not afterthoughts.\n\n### Where weak answers fail\nOne queue feeding one worker pool (no priority, no isolation), no dedup or preference story, and treating delivery as fire-and-forget with no tracking or retry discipline."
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
      ],
      "level": 2,
      "levelLabel": "Level 2 — User-facing",
      "problemContext": "### What this system really is\nReal-time messaging: one-to-one and group conversations with delivery state (sent/delivered/read), ordering, offline catch-up, and presence. WhatsApp-scale systems hold billions of connections; the interesting engineering is in correctness guarantees, not connection counts.\n\n### The numbers that shape it\nGroup size determines fan-out cost: a 500-person group multiplies every message 500x. Read-heavy reality: most messages in active conversations are read within seconds, so online delivery dominates — but offline users make durable storage mandatory anyway. Ordering per conversation is a hard product requirement.\n\n### Why it is genuinely hard\n- Delivery state is a distributed state machine: sent (server accepted), delivered (device received), read (user saw) — each transition is a network operation that can fail or arrive out of order, and the states must converge monotonically.\n- Multi-device consistency: the same user on phone and desktop must see the same conversation state, including their own sent messages — a sync problem inside a messaging problem.\n- Offline catch-up needs sequence numbers or cursors per conversation; naive fetch-everything does not scale for users in hundreds of groups.\n- Presence at scale is its own distributed system entirely.\n\n### What the interviewer is really testing\nWhether you separate the connection layer (WebSocket gateways) from the message pipeline (ordering, persistence, fan-out), and whether delivery state, ordering scope (per-conversation only — never global), and catch-up mechanics are precisely defined.\n\n### Where weak answers fail\nNo message ID/sequence design, delivery states as booleans rather than monotonic states, no answer for group fan-out cost, and presence hand-waved as \"just show who's online\"."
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
      ],
      "problemContext": "### What this system really is\nThe complete anatomy of one request: DNS resolution, TCP/TLS handshake, edge termination, load balancing, application processing, data access, and the response path back. It is the horizontal slice through every component in the catalog — the interviewer's favorite opening question because it exposes whether you understand how the pieces actually connect.\n\n### The numbers that shape it\nEach phase has its own cost order of magnitude: DNS (cached ~0ms, cold 20-120ms), TCP handshake (1 RTT), TLS (1-2 additional RTTs in older versions, 0-1 in TLS 1.3), cross-region RTT 50-150ms. The latency budget arithmetic explains edge computing, connection reuse, and TLS session resumption — none of them are optional at scale.\n\n### Why it is genuinely hard\n- The details compound: every layer has failure modes, timeouts, and retries that interact. A retry storm at one layer amplifies load multiplicatively at every layer beneath it.\n- Timeouts are the unglamorous correctness mechanism: absent or misconfigured timeouts turn partial failure into total cascading failure — the most common real-world outage pattern.\n- Connection state (keepalive, pooling) determines whether per-request setup costs amortize or dominate.\n\n### What the interviewer is really testing\nWhether you can walk the path precisely — what happens in what order, what each hop costs, where it can fail — rather than reciting component names. Tracing one request end-to-end with timing and failure annotations is the strongest possible answer.\n\n### Where weak answers fail\nMagic arrows between boxes with no protocol awareness, no timeout/retry reasoning anywhere, and no notion of how failure at one layer propagates upward."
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
      ],
      "problemContext": "### What this system really is\nThe load balancer is the front door of every scaled system: it spreads requests across interchangeable backend copies so no single machine's capacity or failure is fatal. L4 balancers forward TCP/UDP packets (fast, dumb); L7 balancers understand HTTP (smart routing, TLS termination, path-based decisions).\n\n### The numbers that shape it\nA single L4 balancer using IPVS-style forwarding can handle millions of packets per second; L7 termination costs orders of magnitude more CPU per connection because it parses application protocol. This cost asymmetry is why large systems layer them.\n\n### Why it is genuinely hard\n- The balancer itself must not become the bottleneck or the single point of failure — so how do you scale the scaler? (DNS round-robin, anycast, BGP-level tricks.)\n- Stateful sessions fight stateless balancing: sticky sessions reintroduce coupling; the correct answer is usually to move state out of app servers entirely.\n- Health checking is a distributed-systems problem in miniature: flap detection, graceful removal, connection draining during deploys.\n\n### What the interviewer is really testing\nWhether you understand load balancing as the enabling primitive of horizontal scale — and whether you know its own scaling story. Strong answers cover L4 vs L7 trade-offs, health checking, draining, and why statelessness is the prerequisite for everything.\n\n### Where weak answers fail\nTreating the load balancer as a magic box with no failure or capacity story of its own, and ignoring the session-state question that determines whether balancing works at all."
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
      ],
      "problemContext": "### What this system really is\nTwo distinct layers candidates constantly conflate: the CDN caches static objects close to users geographically (images, video, static assets), while application caching (Redis/Memcached) accelerates dynamic data close to compute. Both exist because memory hierarchy physics — distance and media — dominate latency.\n\n### The numbers that shape it\nMemory is ~100ns, SSD ~100μs, network cross-region round trip 50-150ms, spinning disk seeks worse still. A cache hit in Redis is sub-millisecond; the same read from a contended database under load can be 100x slower. CDNs routinely offload 90%+ of bytes for media-heavy products.\n\n### Why it is genuinely hard\n- Invalidation, not storage, is the problem: every caching decision is really a consistency decision. TTLs, write-through, write-behind, cache-aside each encode a different staleness contract.\n- Hot keys concentrate traffic pathologically — one celebrity object can melt a cache shard.\n- Cache failure modes are nonlinear: when a hot cache dies, the database behind it receives the full unmasked load instantly (thundering herd), often taking the whole system down.\n\n### What the interviewer is really testing\nWhether you treat caching as a consistency mechanism with a speed benefit, not free performance. Strong answers name the invalidation strategy explicitly and reason about what happens when the cache itself fails.\n\n### Where weak answers fail\n\"Add Redis\" with no invalidation story, no TTL reasoning, no hot-key analysis, and no answer to the killer question: what happens to your database the moment the cache cluster restarts empty?"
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
      ],
      "problemContext": "### What this system really is\nReplication copies data across machines for two distinct goals candidates must separate: read scaling (replicas serve reads) and availability (a replica can become the primary when the primary dies). Failover is the machinery that detects death and promotes a replacement — and it is where the correctness lives.\n\n### The numbers that shape it\nReplication lag under healthy operation is milliseconds to seconds; during a write burst it can grow to minutes. A failover event has three clocks: detection time (typically 5-30 seconds of uncertainty), promotion time, and application reconnection time. During that window, writes are either unavailable or — worse — silently diverging.\n\n### Why it is genuinely hard\n- Failure detection in asynchronous networks is fundamentally ambiguous: a slow primary is indistinguishable from a dead one. Automatic failover can therefore promote while the old primary is still alive — split brain — and now two primaries accept diverging writes.\n- Replication is asynchronous by default: a primary can acknowledge a write, replicate nothing, and die — the write vanishes. Synchronous replication fixes this at the cost of write latency and availability.\n- Read-your-writes breaks the moment reads move to lagging replicas.\n\n### What the interviewer is really testing\nWhether you know the CAP-shaped trade-off in practice: what the system does during the failover window, what durability you actually bought, and whether split-brain is possible in your design. This is the single most probed area in infrastructure interviews.\n\n### Where weak answers fail\n\"Automatic failover\" as a one-line answer with no detection-time reasoning, no split-brain story, no replication-lag awareness, and no statement of what happens to in-flight writes."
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
      ],
      "problemContext": "### What this system really is\nSharding splits one logical dataset across many machines so no single machine holds or serves everything — the horizontal scaling of state itself. Consistent hashing is the placement technique that decides which machine owns which key while minimizing reshuffling when machines join or leave.\n\n### The numbers that shape it\nA single relational primary typically serves thousands of writes/second; beyond that you partition. With N shards, rebalancing naive modulo placement moves roughly (N-1)/N of all keys when a node is added — at scale, that is downtime. Consistent hashing reduces movement to ~1/N.\n\n### Why it is genuinely hard\n- The shard key is forever: it determines which queries are cheap (single-shard) and which become scatter-gather across the fleet. Choose wrong and every query is a fan-out.\n- Hot shards do not disappear with hashing — celebrities and time-series writes concentrate load no matter how uniform the hash.\n- Resharding, cross-shard joins, and cross-shard transactions are the three costs you accept forever; each is either operationally painful or simply unsupported.\n\n### What the interviewer is really testing\nWhether you choose shard keys deliberately — by query pattern, not convenience — and whether you can articulate what you gave up: joins, transactions, and the resharding escape hatch. Virtual nodes, rebalancing strategy, and hotspot mitigation are the depth signals.\n\n### Where weak answers fail\n\"Shard by user id\" as a reflex without examining query patterns, no answer for cross-shard queries, and no awareness that consistent hashing solves placement churn, not load skew."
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
      ],
      "problemContext": "### What this system really is\nGenerating identifiers that are unique across a distributed system without coordination — a problem that appears trivial until you try to scale it. Every entity in every system needs one, and the ID scheme shapes database performance, URLs, sortability, and even privacy.\n\n### The numbers that shape it\nA single auto-increment primary key works until you shard or write in multiple regions. 64 bits gives ~1.8×10^19 values; 128-bit UUIDs make collisions cosmologically impossible even at billions per second. The real constraint is not uniqueness space — it is database index locality.\n\n### Why it is genuinely hard\n- Random IDs destroy database insert locality: B-tree indexes fragment, page splits multiply, and insert throughput can drop 10x or worse compared to roughly-ordered keys. This is why UUIDv4 as a primary key is a production incident waiting to happen.\n- Time-ordered IDs (Snowflake-style: timestamp + machine + sequence) restore locality but leak volume and ordering information, and require careful machine-id allocation.\n- Coordination-free generation is the whole point: any central allocator becomes a bottleneck and a single point of failure.\n\n### What the interviewer is really testing\nWhether you know the locality trade-off — the difference between unique and well-behaved at scale. Strong answers compare auto-increment, UUID, Snowflake/TSID, and ULID across ordering, coordination, size, and index-friendliness, then justify the choice for the specific system.\n\n### Where weak answers fail\n\"Use a UUID\" with no awareness of index fragmentation, or \"use a central counter service\" with no availability story. The question is small; the depth it probes is not."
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
      ],
      "problemContext": "### What this system really is\nConsensus is how a group of machines agrees on one value or one leader despite crashes and network partitions — the correctness foundation under distributed locks, leader election, replicated state machines, and consistent metadata stores. Raft and Paxos are the canonical algorithms; in practice you use etcd/ZooKeeper/Consul rather than implementing your own.\n\n### The numbers that shape it\nConsensus costs latency: every committed operation needs a round trip to a majority, so a consensus group writes at hundreds to low thousands of operations per second — orders of magnitude slower than a single machine. This cost is why consensus sits in the control plane, never the data plane.\n\n### Why it is genuinely hard\n- The problem is impossible in fully asynchronous networks with even one faulty process (FLP result) — real algorithms depend on partial synchrony assumptions for liveness while always preserving safety.\n- Split brain is the failure mode everything exists to prevent: two leaders operating simultaneously corrupt everything downstream.\n- Majority logic has sharp edges: in a 3-node group you can lose 1; losing 2 means unavailability — and a 2-node group is strictly worse than 1 node, a fact that surprises most candidates.\n\n### What the interviewer is really testing\nWhether you understand when consensus is needed (anything that must not diverge: locks, configuration, leader election, metadata) and what it costs — plus why you never implement it yourself in production.\n\n### Where weak answers fail\nProposing consensus for high-throughput data paths, not knowing what quorum means in practice, or claiming the system \"uses Raft\" with no idea what it buys or costs."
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
      ],
      "problemContext": "### What this system really is\nAsynchronous messaging decouples producers from consumers in time: writes that need not happen synchronously are buffered as events and processed independently. Queues smooth bursts, isolate failures, enable independent scaling, and turn fragile synchronous call chains into resilient pipelines.\n\n### The numbers that shape it\nSynchronous chains multiply latency and failure probability: five services at 99.9% each yield ~99.5% for the chain. Queue-based systems trade this for end-to-end latency (seconds instead of milliseconds for async portions) and the entire complexity budget of delivery semantics.\n\n### Why it is genuinely hard\n- Exactly-once delivery does not exist across network boundaries: consumers must be idempotent, or state must move atomically with consumption (transactions, outbox pattern). Candidates who do not know this fail immediately.\n- Ordering is partition-scoped, never global — and poison messages will block or crash consumers unless deliberately contained.\n- Backpressure is the unglamorous core: when consumers fall behind, queues grow without bound unless you measure lag and enforce capacity policies.\n\n### What the interviewer is really testing\nWhether you understand that a queue is a correctness system, not a performance tool: delivery semantics, idempotency, dead-letter handling, ordering scope, and consumer lag as the operational heartbeat. The outbox pattern for the dual-write problem is the strongest depth signal.\n\n### Where weak answers fail\n\"Kafka/RabbitMQ for async\" with no answer to: what happens when the consumer crashes mid-processing, how duplicates are handled, or what the DLQ redrive workflow looks like."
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
      ],
      "problemContext": "### What this system really is\nPushing server-side changes to connected clients in real time — chat messages, live scores, collaborative cursors, notification badges. The transport is WebSockets (or SSE/long-polling as fallbacks); the hard part is everything behind the transport.\n\n### The numbers that shape it\nA single tuned box can hold hundreds of thousands of mostly-idle WebSocket connections (memory-per-connection is the constraint, not CPU) — but connection count is never the real scaling problem. Fan-out is: one event may need to reach millions of subscribers in milliseconds.\n\n### Why it is genuinely hard\n- Connections are stateful, which fights everything horizontal scaling assumes: load balancing, failover, deploys all become harder when clients are pinned to specific machines.\n- Fan-out across a cluster requires a pub/sub backbone — the connection-holding tier must be separate from event distribution, or every node needs every message.\n- Ordering and delivery guarantees over a reconnecting, intermittently-connected client base are genuinely subtle: what did the client miss while offline, and how does it catch up?\n\n### What the interviewer is really testing\nWhether you separate connection management from event distribution, and whether you have a catch-up story — sequence numbers, resume tokens, or snapshot-plus-delta. Presence (who is online) is the classic follow-up: it is much harder than it looks at scale.\n\n### Where weak answers fail\nWebSockets named as the whole design, with no pub/sub backbone, no reconnection catch-up semantics, and no answer for what happens to connections during a deploy."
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
      ],
      "problemContext": "### What this system really is\nObservability is the machinery for understanding production behavior from the outside: metrics (aggregatable numbers), logs (detailed events), traces (request causality across services). SLOs turn this into engineering discipline: you measure what users experience, agree on targets, and budget error rates against them.\n\n### The numbers that shape it\nCardinal rule of scale: observability data volume grows with traffic while value concentrates in tails. A fleet at 100k RPS generates metrics/logs volumes that dwarf the serving infrastructure's own complexity. Cardinality — the multiplication of label combinations — is the silent killer of metrics systems.\n\n### Why it is genuinely hard\n- You cannot observe everything: cost forces sampling, aggregation, retention tiers — and every reduction destroys some future debugging capability. These are one-way doors.\n- Distributed tracing correctness depends on context propagation discipline across every service boundary — one service that drops trace context breaks chains for everyone.\n- Alerting is a signal theory problem: alert on symptoms users feel (SLO burn rate), not causes (CPU), or you drown in noise and learn to ignore the alarms that matter.\n\n### What the interviewer is really testing\nWhether you design systems to be operated: golden signals, SLO definition with error budgets, cardinality discipline, and what you measure versus what you alert on. Senior candidates connect observability cost to architecture decisions.\n\n### Where weak answers fail\n\"Add Prometheus and Grafana\" as the whole answer, alerting on machine metrics rather than user experience, and no awareness that observability pipelines at scale are distributed systems with the same scaling problems as the product itself."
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
      ],
      "level": 2,
      "levelLabel": "Level 2 — User-facing",
      "problemContext": "### What this system really is\nThe news feed aggregates content from everyone you follow into a personalized, ranked, paginated stream — the core product surface of every social platform. It is the canonical read-vs-write trade-off problem in system design interviews, and the depth of the fan-out decision separates senior answers from junior ones.\n\n### The numbers that shape it\nThe asymmetry is everything: a user reads their feed far more often than they post. A celebrity with 50 million followers turns one post into 50 million feed writes under fan-out-on-write. Reads must be fast (under ~200ms for the first page) and are essentially unbounded in volume.\n\n### Why it is genuinely hard\n- Fan-out-on-write vs fan-out-on-read is a real trade-off, not a quiz answer: write fan-out makes reads cheap (precomputed feeds) but explodes for celebrities; read fan-out saves writes but makes every read an expensive merge. Production systems hybridize — precompute for normal users, merge celebrities at read time.\n- Ranking destroys the simple design: once ordering is not chronological, precomputed feeds need periodic re-ranking or the ranking must happen at read time over candidates.\n- Pagination correctness under a moving feed is subtle: offset pagination skips/duplicates as new items arrive; cursor-based pagination is the correct primitive.\n\n### What the interviewer is really testing\nWhether you can drive the fan-out trade-off with numbers, design the hybrid celebrity path, and handle the pagination and freshness details that make feeds feel correct in practice.\n\n### Where weak answers fail\nChoosing one fan-out strategy absolutely with no celebrity analysis, ignoring ranking's impact on the write path, and offset pagination that visibly duplicates items."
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
      ],
      "problemContext": "### What this system really is\nA three-sided real-time marketplace: customers ordering food, restaurants preparing it, couriers moving through physical space — orchestrated so that arrival timing, preparation timing, and dispatch timing converge. It composes nearly every primitive in this catalog: geo indexing, real-time location streaming, matching, payments, notifications, and ETA prediction.\n\n### The numbers that shape it\nTraffic is violently spiky — lunch and dinner peaks can be 10x off-peak within the same day, and rain multiplies demand exactly when courier supply drops. Location updates from active couriers arrive every few seconds each: tens of thousands of writes per second that are worthless within a minute.\n\n### Why it is genuinely hard\n- The dispatch problem is a real-time optimization under uncertainty: assigning the best courier involves pickup ETA, food preparation time prediction, batching opportunities, and fairness — and the input data is constantly stale.\n- Timing convergence is the product: food ready too early gets cold, courier waiting at the restaurant burns supply, customer ETA misses destroy trust. The system is a control loop, not a CRUD app.\n- Money correctness: payments, courier payouts, refunds, and restaurant settlements each have different timing and dispute semantics.\n\n### What the interviewer is really testing\nWhether you frame it as a marketplace control system rather than an ordering CRUD — geo indexing as the enabling primitive, the matching pipeline with decline/retry cascades, location pipeline ephemerality, and the metrics that define marketplace health (ETA accuracy, courier utilization, batching rate).\n\n### Where weak answers fail\nDesigning a restaurant CRUD with a map pinned on it, no separation between ephemeral location state and durable order state, and no surge or supply-demand balancing story."
    },
    {
      "id": "api-gateway",
      "title": "Design an API Gateway",
      "summary": "Practice the full interview arc for an API gateway: routing, auth termination, throttling, and the boundary between edge and service logic.",
      "questionKey": "api gateway",
      "level": 1,
      "levelLabel": "Core Interview Systems",
      "keyConcepts": [
        "Auth",
        "throttling",
        "routing"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=7-6F3b14baA"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Clients",
          "sub": "web / mobile / partners",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "dns",
          "label": "DNS + CDN",
          "sub": "edge termination",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "gw",
          "label": "API Gateway",
          "sub": "single entry point",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "authn",
          "label": "Auth Service",
          "sub": "token verify + identity",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "ratelimit",
          "label": "Rate Limiter",
          "sub": "quota enforcement",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "router",
          "label": "Routing Layer",
          "sub": "path + version dispatch",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "usersvc",
          "label": "User Service",
          "sub": "domain backend",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "ordersvc",
          "label": "Order Service",
          "sub": "domain backend",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "transform",
          "label": "Aggregation",
          "sub": "response composition",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "cache",
          "label": "Response Cache",
          "sub": "cacheable reads",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "metrics + traces",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "abuse",
          "label": "Abuse Detection",
          "sub": "WAF + bot rules",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "dns",
          "label": "resolve + edge",
          "step": 0
        },
        {
          "from": "dns",
          "to": "gw",
          "label": "TLS terminate",
          "step": 1
        },
        {
          "from": "gw",
          "to": "authn",
          "label": "verify token",
          "step": 1
        },
        {
          "from": "gw",
          "to": "ratelimit",
          "label": "check quota",
          "step": 1
        },
        {
          "from": "gw",
          "to": "router",
          "label": "route by path",
          "step": 2
        },
        {
          "from": "router",
          "to": "usersvc",
          "label": "/users/*",
          "step": 2
        },
        {
          "from": "router",
          "to": "ordersvc",
          "label": "/orders/*",
          "step": 2
        },
        {
          "from": "usersvc",
          "to": "transform",
          "label": "domain data",
          "step": 3
        },
        {
          "from": "ordersvc",
          "to": "transform",
          "label": "domain data",
          "step": 3
        },
        {
          "from": "transform",
          "to": "cache",
          "label": "read-through",
          "step": 3
        },
        {
          "from": "gw",
          "to": "obs",
          "label": "request telemetry",
          "step": 4
        },
        {
          "from": "gw",
          "to": "abuse",
          "label": "threat signals",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Clarify the boundary",
          "body": "Start with what the gateway is NOT: it is not a service mesh and not a place for business logic. Quantify the surface — thousands of requests per second, multiple client types, public internet exposure. The requirement list drives everything: routing, auth termination, throttling, and composition are the core; service discovery and protocol translation are secondary."
        },
        {
          "title": "Terminate and authenticate at the edge",
          "body": "TLS ends at the gateway, and every request carries a credential the gateway verifies — either by calling the auth service or validating a signed token locally. Rate limiting sits in the same critical path: reject abusive load before it touches any backend. Both checks must be fast because they run on every single request — local token validation and in-memory or Redis-backed quota counters."
        },
        {
          "title": "Route without owning logic",
          "body": "The routing layer dispatches by path, version, and method to independent backend services. The key interview point: the gateway knows WHERE requests go, never WHAT they mean. Routing rules are configuration, deployable independently of service releases. Discuss canary routing and versioned APIs as the reason routing deserves its own layer."
        },
        {
          "title": "Compose and cache carefully",
          "body": "Aggregation is the sharpest trade-off: composing multiple backend calls into one client response saves round trips but couples the gateway to domain shapes. Draw the line explicitly — thin composition for latency-critical client views is acceptable, business logic is not. Cacheable reads go through a shared cache with explicit TTLs; personalized or write-path traffic never does."
        },
        {
          "title": "Operate the front door",
          "body": "The gateway is the best observation point in the system: every request passes through it, so golden signals per route live here. Abuse detection — WAF rules, bot mitigation, anomaly flags — layers on top of the same traffic stream. Close with failure behavior: the gateway itself must be horizontally scalable and stateless, because everything behind it depends on it."
        }
      ],
      "checklist": [
        "Gateway-vs-mesh distinction articulated",
        "Auth termination decision reasoned (local verify vs call)",
        "Rate limiting placement justified before backends",
        "Routing kept free of business logic",
        "Aggregation trade-off drawn explicitly",
        "Gateway itself horizontally scalable and stateless",
        "Observability leverage of the edge position"
      ],
      "focus": [
        "dns",
        "authn",
        "router",
        "transform",
        "obs"
      ],
      "problemContext": "### What this system really is\nThe API gateway is the single entry point for all client traffic: authentication, routing, rate limiting, request transformation, and protocol termination in one controlled layer. It is the policy enforcement point of a service architecture — every cross-cutting concern that should not be reimplemented in every service lives here.\n\n### The numbers that shape it\nThe gateway handles 100% of external traffic — it must add almost nothing to latency (single-digit milliseconds) and can never go down. Configuration changes (routes, keys, limits) happen constantly while traffic flows through it, so the control plane and data plane have completely different scale profiles.\n\n### Why it is genuinely hard\n- It is simultaneously the most performance-critical and the most feature-rich component in the system — every feature added to the hot path costs latency on every request forever.\n- Control/data plane separation is mandatory: config changes must propagate in seconds to a fleet of data-plane nodes without restarting or dropping traffic.\n- Failure semantics are product decisions: what happens when auth service is down — fail closed and take the platform down, or fail open and breach security? The cached-credential degradation path is the real answer.\n\n### What the interviewer is really testing\nWhether you understand the gateway as a policy enforcement point with a latency budget — auth flow details, rate limiting at the edge vs distributed, versioning/routing mechanics, and the blast-radius discipline of keeping business logic out of it.\n\n### Where weak answers fail\nTreating it as a simple reverse proxy, stuffing business logic into it (the classic anti-pattern that destroys gateways in production), and no degradation story for when its dependencies fail."
    },
    {
      "id": "cache-system",
      "title": "Design a Cache System",
      "summary": "Practice the full interview arc for a distributed cache: cache-aside flow, eviction, consistency, hot keys, and failure behavior.",
      "questionKey": "cache system",
      "level": 1,
      "levelLabel": "Core Interview Systems",
      "keyConcepts": [
        "Eviction",
        "TTLs",
        "cache consistency"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=iuqZvajTOyA"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Service Instances",
          "sub": "read-heavy callers",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "service entry",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "app",
          "label": "Application",
          "sub": "cache-aside logic",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "cache",
          "label": "Cache Cluster",
          "sub": "redis-compatible",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "db",
          "label": "Database",
          "sub": "system of record",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "shard",
          "label": "Consistent Hashing",
          "sub": "key partitioning",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "replica",
          "label": "Cache Replicas",
          "sub": "read scaling + failover",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "invalid",
          "label": "Invalidation",
          "sub": "writes propagate",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "bus",
          "label": "Event Bus",
          "sub": "write events",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "hotkey",
          "label": "Hot Key Handling",
          "sub": "local cache + replication",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "hit rate + latency",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "lb",
          "label": "read traffic",
          "step": 0
        },
        {
          "from": "lb",
          "to": "app",
          "label": "forward",
          "step": 1
        },
        {
          "from": "app",
          "to": "cache",
          "label": "GET first",
          "step": 1
        },
        {
          "from": "app",
          "to": "db",
          "label": "miss → load",
          "step": 1
        },
        {
          "from": "app",
          "to": "shard",
          "label": "route by key",
          "step": 2
        },
        {
          "from": "shard",
          "to": "replica",
          "label": "partition spread",
          "step": 2
        },
        {
          "from": "db",
          "to": "bus",
          "label": "commit events",
          "step": 3
        },
        {
          "from": "bus",
          "to": "invalid",
          "label": "invalidate keys",
          "step": 3
        },
        {
          "from": "invalid",
          "to": "cache",
          "label": "purge stale",
          "step": 3
        },
        {
          "from": "app",
          "to": "hotkey",
          "label": "celebrity keys",
          "step": 4
        },
        {
          "from": "cache",
          "to": "obs",
          "label": "hit/miss metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Quantify the read problem",
          "body": "Start with numbers: read/write ratio, working set size, acceptable staleness, and latency budget. The cache exists because the database cannot serve the read volume at the required latency — say 100k reads/second at single-digit milliseconds. Establish the cardinal rule early: the cache is never the system of record; losing it must never lose data."
        },
        {
          "title": "Cache-aside as the baseline flow",
          "body": "The application reads cache first, falls through to the database on a miss, and populates the cache on the way back. This is the pattern to defend first because it is simple, resilient to cache failure (the database is always the fallback), and only caches what is actually read. Name the costs honestly: a miss costs a round trip plus a write, and first-time reads are always slow."
        },
        {
          "title": "Partition and replicate the cache tier",
          "body": "A single cache node cannot hold the working set or the throughput, so keys partition across a cluster with consistent hashing — the interview-critical property being minimal key movement when nodes join or leave. Replication serves two purposes at once: read scaling for hot partitions and failover continuity. Discuss the replication lag window explicitly: a replica can serve a slightly stale value even by cache standards."
        },
        {
          "title": "Keep data honest with invalidation",
          "body": "Writes go to the database first; invalidation events propagate through the bus and purge or update the affected keys. The classic failure to discuss: write-through vs write-around vs write-behind, and why cache-aside plus evented invalidation hits the practical sweet spot. TTLs are the safety net — every key expires eventually, bounding worst-case staleness even if invalidation loses an event."
        },
        {
          "title": "Survive hot keys and measure everything",
          "body": "A celebrity key can concentrate enormous load on one partition — mitigation layers are in-memory local caching in the application, key replication across multiple slots, and request coalescing so concurrent misses collapse into one database load. Close with the operational contract: hit rate, eviction rate, and p99 latency are the metrics that prove the cache is helping rather than hiding a problem."
        }
      ],
      "checklist": [
        "Cache-aside flow drawn before variants",
        "System-of-record boundary explicit",
        "Consistent hashing rationale correct",
        "Invalidation path covers writes end-to-end",
        "TTL as staleness safety net",
        "Hot key mitigation layered",
        "Hit rate treated as the health metric"
      ],
      "focus": [
        "lb",
        "cache",
        "shard",
        "invalid",
        "hotkey"
      ],
      "problemContext": "### What this system really is\nDesigning the caching layer itself as a system: a distributed in-memory store serving application reads, with eviction, replication, and client-aware routing. Think Redis/Memcached as a service internal to a platform — the design of the cache rather than its usage.\n\n### The numbers that shape it\nMemory cost is the constraint: RAM is roughly 10-20x more expensive per GB than SSD. Hit ratio economics dominate: a 90% hit ratio means the backing store sees 10% of potential load; each additional hit-ratio point is expensive memory. Eviction policy quality is therefore directly a cost decision.\n\n### Why it is genuinely hard\n- Eviction is a prediction problem: LRU is cheap but vulnerable to scan pollution (one large scan evicts everything useful); LFU protects frequency but adapts slowly to shifting popularity. Real systems approximate both.\n- Consistent hashing with virtual nodes determines how cache capacity scales and shrinks without mass invalidation — but hot keys still concentrate regardless of placement uniformity.\n- Cache coherence with the backing store has no perfect answer: TTLs bound staleness probabilistically, explicit invalidation is correct but fragile, and write-through costs write latency.\n\n### What the interviewer is really testing\nWhether you can reason about eviction policy trade-offs with concrete access patterns, memory economics, hot-key mitigation (key replication, local caching tiers), and the failure behavior when cache nodes die.\n\n### Where weak answers fail\nLRU as the universal answer with no scan-pollution awareness, no memory cost reasoning, and no answer for the thundering-herd-on-cold-cache problem that takes down real systems."
    },
    {
      "id": "file-storage-system",
      "title": "Design a File Storage System",
      "summary": "Practice the full interview arc for file storage: upload/download paths, chunking, dedup, metadata vs blob separation, and sync semantics.",
      "questionKey": "file storage system",
      "level": 2,
      "levelLabel": "User-Facing Distributed Systems",
      "keyConcepts": [
        "Chunking",
        "Deduplication"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=_UZ1ngy-kOI"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Clients",
          "sub": "desktop + mobile",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "cdn",
          "label": "CDN",
          "sub": "edge download",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "api",
          "label": "API Service",
          "sub": "metadata + auth",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "meta",
          "label": "Metadata DB",
          "sub": "files + versions",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "blob",
          "label": "Object Storage",
          "sub": "blob payloads",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "chunk",
          "label": "Chunking Service",
          "sub": "split + dedup",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "upload",
          "label": "Upload Workers",
          "sub": "resumable sessions",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "index",
          "label": "Metadata Index",
          "sub": "lookup + listing",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "sync",
          "label": "Sync Engine",
          "sub": "delta propagation",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "queue",
          "label": "Event Queue",
          "sub": "change events",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "share",
          "label": "Sharing Service",
          "sub": "links + permissions",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "transfer success rates",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "api",
          "label": "metadata ops",
          "step": 1
        },
        {
          "from": "client",
          "to": "cdn",
          "label": "download blobs",
          "step": 0
        },
        {
          "from": "api",
          "to": "meta",
          "label": "file records",
          "step": 1
        },
        {
          "from": "client",
          "to": "upload",
          "label": "upload stream",
          "step": 2
        },
        {
          "from": "upload",
          "to": "chunk",
          "label": "split blocks",
          "step": 2
        },
        {
          "from": "chunk",
          "to": "blob",
          "label": "store unique blocks",
          "step": 2
        },
        {
          "from": "meta",
          "to": "index",
          "label": "listings",
          "step": 2
        },
        {
          "from": "api",
          "to": "queue",
          "label": "change events",
          "step": 3
        },
        {
          "from": "queue",
          "to": "sync",
          "label": "fan out deltas",
          "step": 3
        },
        {
          "from": "sync",
          "to": "client",
          "label": "push updates",
          "step": 3
        },
        {
          "from": "api",
          "to": "share",
          "label": "share links",
          "step": 4
        },
        {
          "from": "upload",
          "to": "obs",
          "label": "transfer metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Separate metadata from payloads",
          "body": "The foundational move: file metadata — names, versions, permissions, sizes — lives in a relational or document store designed for queries, while blob payloads live in object storage designed for large sequential bytes at low cost. Never store blobs in the metadata database. Quantify first: average file size, distribution skew, total storage growth, and the read/write ratio between metadata operations and byte transfers."
        },
        {
          "title": "Design the upload path for failure",
          "body": "Uploads are long-lived transfers over unreliable networks, so they are chunked and resumable: the client negotiates an upload session, sends blocks independently, and commits the file only when all blocks land. Each block is content-hashed, which gives deduplication for free — identical blocks across files or versions are stored once. This is where the interview tests you: resume-after-crash, retry idempotency, and concurrent upload of the same content."
        },
        {
          "title": "Scale reads through the edge",
          "body": "Downloads dominate traffic, and popular content dominates downloads. Blobs serve through the CDN with cacheable URLs; the API layer only mints short-lived signed URLs that authorize the download — bytes never proxy through application servers. The metadata index handles the query patterns: list a folder, resolve a path, page through versions."
        },
        {
          "title": "Propagate changes as events",
          "body": "Multi-device sync is an event problem: every committed change publishes an event, and the sync engine fans deltas out to the user's other devices. Clients reconcile with a version vector or server-assigned sequence number — pull what changed since my last cursor. Name the conflict policy explicitly: last-writer-wins with conflict copies is the pragmatic baseline for file sync."
        },
        {
          "title": "Share safely and measure transfer health",
          "body": "Sharing adds a permission dimension to every path: shared links are capabilities with expiry and access control enforced at URL-signing time, not just in the UI. Close with operations: upload success rate, resumability recovery rate, dedup ratio, and CDN offload percentage are the numbers that prove the design. A Dropbox-class system lives or dies on transfer reliability metrics, not on storage cost."
        }
      ],
      "checklist": [
        "Metadata/blob separation drawn first",
        "Chunked resumable upload with idempotent commits",
        "Content-hash dedup benefit articulated",
        "Signed URLs keep bytes off app servers",
        "Sync conflict policy named explicitly",
        "Version/cursor reconciliation sketched",
        "Transfer reliability metrics identified"
      ],
      "focus": [
        "cdn",
        "blob",
        "cdn",
        "sync",
        "share"
      ],
      "problemContext": "### What this system really is\nFile storage with sync semantics — Dropbox, Google Drive, iCloud. Users upload files of wildly varying sizes from unreliable networks, expect them durable forever, and expect every device they own to converge to the same view. The metadata/data split is the foundational architectural decision.\n\n### The numbers that shape it\nWrite traffic is dominated by a small fraction of large files; metadata operations (list, rename, share) outnumber byte transfers by a wide margin. Deduplication is enormously valuable at scale: the same operating-system files, attachments, and memes exist millions of times across users.\n\n### Why it is genuinely hard\n- Uploads over real networks fail constantly, so chunked resumable upload with idempotent commits is not optional — and content hashing for dedup falls out of the same design.\n- Sync is a distributed-consensus-free conflict problem: two devices editing offline must converge with a comprehensible policy, because perfect consensus is unavailable at this latency budget.\n- Sharing adds a permission dimension to every read path — signed URLs, capability expiry, revocation semantics.\n\n### What the interviewer is really testing\nWhether you separate metadata from blob storage instinctively, design the upload path for failure, reason about dedup economics, and name the sync conflict policy honestly (last-writer-wins with conflict copies is the pragmatic standard).\n\n### Where weak answers fail\nBlobs in the database, uploads as single atomic POSTs with no resume story, and sync treated as \"just copy the file everywhere\" with no versioning or conflict semantics."
    },
    {
      "id": "search-system",
      "title": "Design a Search System",
      "summary": "Practice the full interview arc for search: inverted index, indexing pipeline, ranking, query fan-out, and freshness trade-offs.",
      "questionKey": "search system",
      "level": 2,
      "levelLabel": "User-Facing Distributed Systems",
      "keyConcepts": [
        "Indexing",
        "Query pipelines"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=l38XL9914fs"
        }
      ],
      "nodes": [
        {
          "id": "user",
          "label": "Users",
          "sub": "queries",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "api",
          "label": "Query API",
          "sub": "parse + rewrite",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "planner",
          "label": "Query Planner",
          "sub": "fan-out + merge",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "index",
          "label": "Inverted Index",
          "sub": "term → postings",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "docstore",
          "label": "Doc Store",
          "sub": "fields + snippets",
          "step": 1,
          "x": 260,
          "y": 400
        },
        {
          "id": "crawler",
          "label": "Ingestion",
          "sub": "crawl + events",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "pipeline",
          "label": "Index Pipeline",
          "sub": "tokenize + analyze",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "partition",
          "label": "Index Partitions",
          "sub": "sharded by doc",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "rank",
          "label": "Ranking Service",
          "sub": "features + model",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "cache",
          "label": "Result Cache",
          "sub": "hot queries",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "suggest",
          "label": "Autocomplete",
          "sub": "prefix service",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "obs",
          "label": "Relevance Metrics",
          "sub": "CTR + quality",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "user",
          "to": "api",
          "label": "query text",
          "step": 1
        },
        {
          "from": "api",
          "to": "planner",
          "label": "rewritten query",
          "step": 1
        },
        {
          "from": "planner",
          "to": "index",
          "label": "term lookup",
          "step": 1
        },
        {
          "from": "planner",
          "to": "docstore",
          "label": "hydrate results",
          "step": 1
        },
        {
          "from": "crawler",
          "to": "pipeline",
          "label": "new documents",
          "step": 2
        },
        {
          "from": "pipeline",
          "to": "partition",
          "label": "build segments",
          "step": 2
        },
        {
          "from": "partition",
          "to": "index",
          "label": "merge segments",
          "step": 2
        },
        {
          "from": "planner",
          "to": "rank",
          "label": "score candidates",
          "step": 3
        },
        {
          "from": "api",
          "to": "cache",
          "label": "repeat queries",
          "step": 3
        },
        {
          "from": "user",
          "to": "suggest",
          "label": "keystrokes",
          "step": 4
        },
        {
          "from": "rank",
          "to": "obs",
          "label": "quality signals",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Frame search as two independent systems",
          "body": "The query path and the indexing path share almost nothing operationally: one is latency-critical and read-only, the other is throughput-critical and write-heavy. Clarify the corpus scale, query rate, freshness requirement, and whether search is exact-match document retrieval or ranked discovery — the answers change everything downstream."
        },
        {
          "title": "Inverted index and query fan-out",
          "body": "The core data structure: term → postings list of documents, built offline and served read-only. A query is parsed, rewritten (synonyms, normalization, typo tolerance), then fanned out across index partitions; partial results merge at the planner. Partitioning is by document, not by term — the interview-critical reason being that a term-partitioned index requires scatter-gather for every multi-term query."
        },
        {
          "title": "Indexing pipeline and freshness",
          "body": "Documents enter through crawl or event streams, get analyzed — tokenized, stemmed, normalized — and build into immutable index segments that merge into the serving index. Freshness is a spectrum: segment replication lag defines how new content becomes searchable, typically seconds to minutes. Discuss exactly-once indexing honestly: dedupe by document id and make re-indexing idempotent, because the pipeline will reprocess."
        },
        {
          "title": "Ranking as a separate stage",
          "body": "Retrieval finds candidates; ranking orders them. The ranking service combines textual features, static quality signals, and behavioral feedback — keep it behind the retrieval stage so ranking iteration never touches index correctness. Result caching absorbs the Zipfian head: a small fraction of queries dominates volume, so caching full result pages for hot queries is disproportionately effective."
        },
        {
          "title": "Autocomplete and measuring relevance",
          "body": "Autocomplete is a separate system with a much tighter latency budget — a prefix-optimized structure serving from memory, updated on a slower cadence. Close with the metrics that define search quality: click-through on results, time-to-first-click, zero-result rate, and explicit relevance judgments. A search system without a quality measurement loop cannot be improved, only changed."
        }
      ],
      "checklist": [
        "Query/index path separation explicit",
        "Inverted index structure correct",
        "Document partitioning justified over term",
        "Freshness lag quantified and accepted",
        "Retrieval vs ranking stages separated",
        "Result cache Zipfian rationale",
        "Relevance measurement loop present"
      ],
      "focus": [
        "user",
        "index",
        "pipeline",
        "rank",
        "suggest"
      ],
      "problemContext": "### What this system really is\nDocument retrieval at scale: ingest a corpus, build structures that make it searchable, serve queries in milliseconds. The inverted index — term to posting list — is the foundational data structure, and the split between the write pipeline (indexing) and the read path (querying) defines the architecture.\n\n### The numbers that shape it\nQuery latency budget is unforgiving: users perceive search quality partly through speed, and 100ms is a ceiling not a target. Index freshness trades against it: rebuilding indexes is expensive, so new content becomes searchable in seconds-to-minutes, not instantly. Query volume follows a Zipf distribution — a small head of popular queries dominates.\n\n### Why it is genuinely hard\n- Partitioning strategy has a non-obvious correct answer: partition by document (each shard searches its slice, merge results) not by term — term partitioning requires scatter-gather for every multi-term query.\n- Retrieval and ranking are separate stages with separate scaling needs: retrieval finds candidates by matching, ranking orders them by relevance signals — conflating them makes both impossible to iterate.\n- Index construction at scale is a data pipeline problem: immutable segments, merges, and exactly-once-ish ingestion with reprocessing tolerance.\n\n### What the interviewer is really testing\nInverted index fluency, the document-partitioning justification, freshness as an explicit trade-off, and whether ranking is architecturally separated from retrieval. The autocomplete follow-up probes whether you recognize it as a separate system entirely.\n\n### Where weak answers fail\n\"Use Elasticsearch\" as the design (the question is how search works, not what to deploy), no postings-list mechanics, and no freshness story for newly written documents."
    },
    {
      "id": "video-streaming-platform",
      "title": "Design a Video Streaming Platform",
      "summary": "Practice the full interview arc for video streaming: upload/transcode pipeline, adaptive bitrate, CDN delivery, and playback metrics.",
      "questionKey": "video streaming platform",
      "level": 2,
      "levelLabel": "User-Facing Distributed Systems",
      "keyConcepts": [
        "CDN",
        "Adaptive bitrate"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=jPKTo1iGQiE"
        }
      ],
      "nodes": [
        {
          "id": "creator",
          "label": "Creators",
          "sub": "upload",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "viewer",
          "label": "Viewers",
          "sub": "playback",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "api",
          "label": "API Service",
          "sub": "metadata + sessions",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "blob",
          "label": "Raw Storage",
          "sub": "original uploads",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "cdn",
          "label": "CDN",
          "sub": "segment delivery",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "transcode",
          "label": "Transcode Workers",
          "sub": "rendition ladder",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "queue",
          "label": "Job Queue",
          "sub": "pipeline stages",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "packaged",
          "label": "Packaged Segments",
          "sub": "HLS/DASH store",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "meta",
          "label": "Metadata DB",
          "sub": "catalog + status",
          "step": 2,
          "x": 460,
          "y": 400
        },
        {
          "id": "manifest",
          "label": "Manifest Service",
          "sub": "playback URLs",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "recommend",
          "label": "Discovery",
          "sub": "personalized rows",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "analytics",
          "label": "QoE Analytics",
          "sub": "playback events",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "obs",
          "label": "Pipeline Ops",
          "sub": "transcode lag + cost",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "creator",
          "to": "api",
          "label": "initiate upload",
          "step": 1
        },
        {
          "from": "creator",
          "to": "blob",
          "label": "upload original",
          "step": 1
        },
        {
          "from": "viewer",
          "to": "cdn",
          "label": "stream segments",
          "step": 1
        },
        {
          "from": "blob",
          "to": "queue",
          "label": "upload complete",
          "step": 2
        },
        {
          "from": "queue",
          "to": "transcode",
          "label": "render jobs",
          "step": 2
        },
        {
          "from": "transcode",
          "to": "packaged",
          "label": "write renditions",
          "step": 2
        },
        {
          "from": "transcode",
          "to": "meta",
          "label": "update status",
          "step": 2
        },
        {
          "from": "packaged",
          "to": "cdn",
          "label": "origin fill",
          "step": 2
        },
        {
          "from": "viewer",
          "to": "manifest",
          "label": "start playback",
          "step": 3
        },
        {
          "from": "viewer",
          "to": "recommend",
          "label": "browse rows",
          "step": 3
        },
        {
          "from": "viewer",
          "to": "analytics",
          "label": "QoE beacons",
          "step": 4
        },
        {
          "from": "transcode",
          "to": "obs",
          "label": "pipeline metrics",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Split the upload and playback universes",
          "body": "They differ by orders of magnitude in traffic, latency tolerance, and failure semantics — uploads are rare, heavy, and retryable; playback is massive, latency-sensitive, and unforgiving. Quantify both: uploads per day with size distribution, concurrent viewers with watch-time distribution. The architecture mirrors the split: an asynchronous pipeline on one side, a CDN-first delivery path on the other."
        },
        {
          "title": "Transcode as an asynchronous pipeline",
          "body": "The original upload lands in raw storage; a job queue drives the transcode pipeline: probe, transcode into the rendition ladder (multiple resolution/bitrate pairs), package into segmented formats (HLS/DASH), and publish. Workers scale horizontally and jobs are idempotent — any stage can retry without corrupting output. The interview probe: what happens when transcoding a 2-hour video fails at minute 110 — answer with per-segment or per-rendition checkpointing."
        },
        {
          "title": "Adaptive bitrate delivery through the CDN",
          "body": "Playback is segment delivery: the client fetches a manifest, then pulls small video segments, switching renditions as bandwidth changes. The CDN carries essentially all of this traffic — origin fill happens once per segment per edge location. Cache efficiency depends on URL design: segments must be immutable and content-addressed in practice. Discuss live vs VOD briefly: live tightens segment latency requirements but reuses the same primitives."
        },
        {
          "title": "Playback sessions and discovery",
          "body": "The manifest service authorizes and personalizes playback start — entitlements, DRM license negotiation, and CDN URL signing happen here, not in the segment path. Discovery is a separate read-optimized system: personalized rows computed offline or near-line, because homepage generation cannot afford per-request heavy computation."
        },
        {
          "title": "Quality of experience is the product metric",
          "body": "Streaming systems are operated on QoE: startup time, rebuffering ratio, bitrate distribution, and playback failure rate, all beaconed from clients. Pipeline operations matter too — transcode lag (upload to publishable) and cost per minute of content. Close by connecting the two: QoE analytics drive rendition ladder and CDN decisions, which is why measurement is part of the architecture, not an afterthought."
        }
      ],
      "checklist": [
        "Upload/playback split quantified",
        "Transcode pipeline idempotent + resumable",
        "Rendition ladder + ABR explained",
        "CDN URL immutability for cache efficiency",
        "Auth/DRM at manifest time not segment time",
        "QoE metrics named precisely",
        "Pipeline lag acknowledged as ops metric"
      ],
      "focus": [
        "viewer",
        "cdn",
        "cdn",
        "manifest",
        "analytics"
      ],
      "problemContext": "### What this system really is\nVideo upload, transcoding, and delivery at scale — YouTube, Netflix, Twitch. Two systems in one: an asynchronous processing pipeline on the write side, and one of the highest-bandwidth delivery paths in existence on the read side. They share almost nothing operationally.\n\n### The numbers that shape it\nVideo is the majority of internet traffic by bytes. Bitrate math: one hour of 1080p at ~5 Mbps is ~2.2 GB; millions of concurrent viewers mean the CDN is not an optimization but the only possible architecture. Transcoding is brutally expensive — each uploaded minute becomes a ladder of renditions at multiple resolutions.\n\n### Why it is genuinely hard\n- The transcode pipeline must survive failure: multi-hour videos, worker crashes, and retry storms mean checkpointing and idempotent per-segment processing are structural requirements.\n- Adaptive bitrate streaming is the core delivery insight: videos are chunked into small segments at multiple quality levels, and clients switch rendition per segment based on measured bandwidth — the manifest drives everything.\n- CDN economics depend on URL design: segments must be immutable and effectively content-addressed, or cache efficiency collapses and origin costs explode.\n\n### What the interviewer is really testing\nWhether you split upload from playback instinctively, design the pipeline for failure, understand ABR mechanics precisely, and know that QoE metrics (startup time, rebuffer ratio) are the product metrics that drive the architecture.\n\n### Where weak answers fail\nStreaming as \"the server sends the video file\", no rendition ladder, auth checks on the segment path (they belong at manifest time), and no cost awareness around transcoding and storage multiplication."
    },
    {
      "id": "distributed-locking-system",
      "title": "Design a Distributed Locking System",
      "summary": "Practice the full interview arc for distributed locking: correctness properties, fencing tokens, lease expiry, and consensus-backed state.",
      "questionKey": "distributed locking system",
      "level": 3,
      "levelLabel": "Infra & Scalability",
      "keyConcepts": [
        "Leader election",
        "Failure handling"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=Lp8oITg0MiI"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Lock Clients",
          "sub": "services needing exclusion",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "client entry",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "locksvc",
          "label": "Lock Service",
          "sub": "acquire/release API",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "consensus",
          "label": "Consensus Group",
          "sub": "replicated state machine",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "store",
          "label": "Lock Table",
          "sub": "holder + fence + lease",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "lease",
          "label": "Lease Manager",
          "sub": "expiry enforcement",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "watch",
          "label": "Watch/Notify",
          "sub": "waiter wakeups",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "fence",
          "label": "Fencing Tokens",
          "sub": "monotonic ordering",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "resource",
          "label": "Protected Resource",
          "sub": "storage / workers",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "health",
          "label": "Client Health",
          "sub": "session liveness",
          "step": 4,
          "x": 820,
          "y": 180
        },
        {
          "id": "obs",
          "label": "Observability",
          "sub": "contention metrics",
          "step": 4,
          "x": 820,
          "y": 70
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "lb",
          "label": "acquire request",
          "step": 0
        },
        {
          "from": "lb",
          "to": "locksvc",
          "label": "forward",
          "step": 1
        },
        {
          "from": "locksvc",
          "to": "consensus",
          "label": "replicate decision",
          "step": 1
        },
        {
          "from": "consensus",
          "to": "store",
          "label": "committed state",
          "step": 1
        },
        {
          "from": "lease",
          "to": "store",
          "label": "expire dead leases",
          "step": 2
        },
        {
          "from": "watch",
          "to": "client",
          "label": "wake on release",
          "step": 2
        },
        {
          "from": "locksvc",
          "to": "fence",
          "label": "issue token",
          "step": 3
        },
        {
          "from": "client",
          "to": "resource",
          "label": "write with token",
          "step": 3
        },
        {
          "from": "resource",
          "to": "fence",
          "label": "reject stale token",
          "step": 3
        },
        {
          "from": "health",
          "to": "lease",
          "label": "liveness input",
          "step": 4
        },
        {
          "from": "locksvc",
          "to": "obs",
          "label": "contention stats",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Nail the correctness properties first",
          "body": "A distributed lock sells exactly two properties: mutual exclusion — at most one holder believes it holds the lock — and liveness — the system keeps granting locks despite failures. Everything else is engineering. Clarify usage: coarse scheduling locks, fine-grained resource locks, or leader election; contention rate and hold duration drive the design. State the hard part out loud: in an asynchronous network you cannot distinguish a slow client from a dead one."
        },
        {
          "title": "Consensus-backed lock state",
          "body": "Lock state must survive node failure, so the lock table lives in a consensus-replicated state machine — acquire/release are committed operations, not local memory. This makes correctness independent of any single server crash. The lease manager enforces expiry: every lock carries a lease duration, and a holder that stops heartbeating loses the lock automatically. Expiry is the liveness half of the contract — without it a crashed holder deadlocks everyone forever."
        },
        {
          "title": "Wake waiters without thundering herds",
          "body": "Clients waiting on a contended lock should not poll: they register watches and get woken on release. The service must bound wakeup storms — wake one or a few waiters, or use fair queueing, because a herd of simultaneous acquire attempts just moves contention into the lock service itself. Discuss fairness honestly: strict FIFO ordering costs throughput; most systems accept approximate fairness."
        },
        {
          "title": "Fencing tokens — the answer to the hard question",
          "body": "The classic failure: a holder pauses (GC, network), its lease expires, another client acquires the lock — then the first client wakes and writes as if still holding it. Expiry alone cannot prevent this. Fencing tokens fix it: every acquisition carries a monotonically increasing token, and the protected resource rejects operations with stale tokens. The interview-critical insight: correctness is a partnership — the resource must enforce the fence; the lock service cannot do it alone."
        },
        {
          "title": "Operate for contention, not just correctness",
          "body": "Lock services are measured on contention behavior: acquisition latency under load, waiter queue depth, lease-expiry frequency (a sign of too-short leases or slow clients), and false-expiry incidents. Keep the blast radius small — separate lock namespaces per use case, because one hot lock can dominate the consensus group. Close with the honest guidance: many designs that reach for distributed locks are better served by idempotency, compare-and-swap in the datastore, or single-owner partitioning."
        }
      ],
      "checklist": [
        "Mutual exclusion vs liveness separated",
        "Async failure detection impossibility stated",
        "Lease expiry justified as liveness mechanism",
        "Fencing token flow drawn end-to-end",
        "Resource-side enforcement understood",
        "Wakeup storm mitigation present",
        "Alternatives to locks honestly considered"
      ],
      "focus": [
        "lb",
        "consensus",
        "watch",
        "fence",
        "obs"
      ],
      "problemContext": "### What this system really is\nMutual exclusion across machines: guarantee that one distributed process at a time performs a critical operation — leader election, job scheduling, resource mutation. Chubby at Google and ZooKeeper-based lockers are the canonical implementations. It is a small API hiding one of the deepest correctness problems in distributed systems.\n\n### The numbers that shape it\nLock operations are control-plane traffic: hundreds to thousands per second, not millions. Hold times range from milliseconds to minutes. The correctness requirement is absolute — a lock that occasionally admits two holders is worse than no lock, because it manufactures confidence while corrupting data.\n\n### Why it is genuinely hard\n- Asynchronous networks cannot distinguish slow from dead: a paused client (GC stop, network stall) looks identical to a crashed one, so any lease-based expiry can fire while the holder still believes it owns the lock.\n- Fencing tokens are the correct answer to that failure and most candidates do not know them: every acquisition carries a monotonic token, and the protected resource must reject operations bearing stale tokens. The lock service alone cannot ensure correctness — the resource must participate.\n- Thundering herds: when a contended lock releases, waking every waiter simultaneously just relocates the contention.\n\n### What the interviewer is really testing\nWhether you know the paused-holder failure and the fencing-token fix — this single insight is the dividing line. Beyond it: lease/expiry design, consensus-backed state, wakeup fairness, and the honesty to say that many problems reaching for locks are better solved with idempotency or single-owner partitioning.\n\n### Where weak answers fail\nRedis SETNX as the entire answer with no expiry-during-pause analysis, no fencing, and no awareness that distributed locking is one of the most famously dangerous primitives in the field."
    },
    {
      "id": "distributed-queue",
      "title": "Design a Distributed Queue",
      "summary": "Practice the full interview arc for a distributed queue: partitioning, delivery semantics, consumer groups, ordering, and replay.",
      "questionKey": "distributed queue",
      "level": 3,
      "levelLabel": "Infra & Scalability",
      "keyConcepts": [
        "Delivery semantics",
        "ordering",
        "backpressure"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=iJLL-KPqBpM"
        }
      ],
      "nodes": [
        {
          "id": "producer",
          "label": "Producers",
          "sub": "event sources",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "write entry",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "broker",
          "label": "Broker Cluster",
          "sub": "append + serve",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "partition",
          "label": "Partitions",
          "sub": "ordered logs",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "replica",
          "label": "Replication",
          "sub": "follower copies",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "consumer",
          "label": "Consumer Groups",
          "sub": "parallel readers",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "offset",
          "label": "Offset Store",
          "sub": "progress tracking",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "router",
          "label": "Key Router",
          "sub": "partition assignment",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "dlq",
          "label": "Dead Letter Queue",
          "sub": "poison messages",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "retry",
          "label": "Retry Policy",
          "sub": "backoff + redrive",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "replay",
          "label": "Replay/Compaction",
          "sub": "reprocessing",
          "step": 4,
          "x": 820,
          "y": 180
        },
        {
          "id": "obs",
          "label": "Lag Metrics",
          "sub": "consumer lag",
          "step": 4,
          "x": 820,
          "y": 70
        }
      ],
      "edges": [
        {
          "from": "producer",
          "to": "lb",
          "label": "publish",
          "step": 0
        },
        {
          "from": "lb",
          "to": "broker",
          "label": "append",
          "step": 1
        },
        {
          "from": "broker",
          "to": "partition",
          "label": "write to log",
          "step": 1
        },
        {
          "from": "partition",
          "to": "replica",
          "label": "replicate",
          "step": 1
        },
        {
          "from": "consumer",
          "to": "partition",
          "label": "poll records",
          "step": 2
        },
        {
          "from": "consumer",
          "to": "offset",
          "label": "commit progress",
          "step": 2
        },
        {
          "from": "router",
          "to": "partition",
          "label": "key placement",
          "step": 2
        },
        {
          "from": "consumer",
          "to": "retry",
          "label": "failed handling",
          "step": 3
        },
        {
          "from": "retry",
          "to": "dlq",
          "label": "poison messages",
          "step": 3
        },
        {
          "from": "replay",
          "to": "partition",
          "label": "re-read history",
          "step": 4
        },
        {
          "from": "consumer",
          "to": "obs",
          "label": "lag beacons",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Define the semantics before the boxes",
          "body": "Queues are specified by guarantees, not components: delivery semantics (at-most-once, at-least-once, effectively-once), ordering scope, retention policy, and latency targets. Quantify throughput — messages per second, average size, peak fan-in. Establish the foundational choice: a log-based queue (append-only, replayable, pull-based) versus a traditional broker (ack-and-delete, push-based) — the interview expects the log-based answer for scale with a justification."
        },
        {
          "title": "The partitioned log is the scalability unit",
          "body": "The broker stores messages in partitions — independent ordered logs spread across machines. Producers append; ordering is guaranteed only within a partition, which is the crucial honesty point: global ordering does not scale. Replication copies each partition to followers for durability; a write is acknowledged when enough replicas confirm. This is where availability-vs-latency trade-offs live: more acknowledgments means safer but slower writes."
        },
        {
          "title": "Scale consumption with groups and keys",
          "body": "Consumer groups parallelize reads: each partition is owned by exactly one consumer in the group, so adding consumers scales throughput up to the partition count — partition count is the parallelism ceiling, sized at design time. Ordering-sensitive flows route by key: same key always lands in the same partition, preserving per-entity ordering. Offsets track progress per group, making consumers stateless and independently reprocessable."
        },
        {
          "title": "Failure handling is the design, not a detail",
          "body": "At-least-once delivery means duplicates are normal — consumers must be idempotent, full stop. Failed messages retry with backoff; repeated failures go to the dead-letter queue with enough context to diagnose and redrive. The interview probes poison-message handling: a message that crashes every consumer must not block the partition forever — max retry counts plus DLQ redrive tooling is the answer."
        },
        {
          "title": "Replay and lag as operational superpowers",
          "body": "Log retention turns the queue into a time machine: new consumers can bootstrap from history, bugs can be fixed by rewinding offsets and reprocessing. Retention compaction supports changelog-style use cases. Operate on consumer lag — the delta between production and consumption positions — because lag is the single metric that captures queue health. Alert on lag growth rate, not just absolute lag: growth means consumption cannot keep up, whatever the current number."
        }
      ],
      "checklist": [
        "Delivery semantics explicitly chosen",
        "Partition-scoped ordering stated honestly",
        "Replication/ack trade-off reasoned",
        "Key routing preserves per-entity ordering",
        "Consumer idempotency non-negotiable",
        "DLQ + redrive flow drawn",
        "Lag identified as the health metric"
      ],
      "focus": [
        "lb",
        "broker",
        "consumer",
        "dlq",
        "replay"
      ],
      "problemContext": "### What this system really is\nA durable, replicated, horizontally scalable log of messages that producers append and consumers process independently — Kafka, Kinesis, Pulsar. It is the backbone of event-driven architecture: buffering, decoupling, replay, and streaming all rest on the partitioned log abstraction.\n\n### The numbers that shape it\nThroughput is the design center: millions of messages per second across a cluster, with each message durably replicated before acknowledgment. Retention changes the economics completely — keeping days or weeks of the log turns the queue into a system of record that consumers can replay, but multiplies storage cost.\n\n### Why it is genuinely hard\n- Ordering exists only within a partition — this single fact shapes every design decision. Global ordering does not scale; per-key ordering requires key-aware routing, and consumers must understand what ordering they actually have.\n- Delivery semantics are a spectrum of pain: at-most-once loses messages, at-least-once duplicates them, and exactly-once is achievable only within bounded scopes (idempotent producers, transactional consume-transform-produce). Consumer idempotency is non-negotiable.\n- Consumer lag is the health metric: the gap between production and consumption tells you whether the system is keeping up — and poison messages can wedge a partition forever without explicit handling.\n\n### What the interviewer is really testing\nThe partitioned-log mental model: why partition count caps consumer parallelism, how replication acknowledgment trades durability against latency, key routing for ordering, DLQ design, and replay as an operational superpower.\n\n### Where weak answers fail\nTreating the queue as a simple buffer, promising exactly-once end-to-end without scoping it, no partitioning reasoning, and no answer for what a poison message does to consumer progress."
    },
    {
      "id": "feature-flag-system",
      "title": "Design a Feature Flag System",
      "summary": "Practice the full interview arc for feature flags: evaluation paths, targeting rules, config propagation, and safe rollout mechanics.",
      "questionKey": "feature flag system",
      "level": 3,
      "levelLabel": "Infra & Scalability",
      "keyConcepts": [
        "Real‑time config",
        "safety",
        "rollout"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=VBCYqp8l3Lc"
        }
      ],
      "nodes": [
        {
          "id": "dev",
          "label": "Developers",
          "sub": "flag authors",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "admin",
          "label": "Admin Console",
          "sub": "flag management",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "api",
          "label": "Flag API",
          "sub": "CRUD + audit",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "store",
          "label": "Flag Store",
          "sub": "rules + versions",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "audit",
          "label": "Audit Log",
          "sub": "who changed what",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "stream",
          "label": "Config Stream",
          "sub": "propagation",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "sdk",
          "label": "Server SDKs",
          "sub": "in-app evaluation",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "edge",
          "label": "Edge Evaluation",
          "sub": "client-side flags",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "target",
          "label": "Targeting Engine",
          "sub": "rules + percentage",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "analytics",
          "label": "Exposure Events",
          "sub": "who saw what",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "kill",
          "label": "Kill Switch",
          "sub": "instant disable",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "metrics",
          "label": "Guardrail Metrics",
          "sub": "rollout health",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "dev",
          "to": "admin",
          "label": "manage flags",
          "step": 0
        },
        {
          "from": "admin",
          "to": "api",
          "label": "write rules",
          "step": 1
        },
        {
          "from": "api",
          "to": "store",
          "label": "versioned config",
          "step": 1
        },
        {
          "from": "api",
          "to": "audit",
          "label": "change records",
          "step": 1
        },
        {
          "from": "store",
          "to": "stream",
          "label": "publish updates",
          "step": 2
        },
        {
          "from": "stream",
          "to": "sdk",
          "label": "push config",
          "step": 2
        },
        {
          "from": "stream",
          "to": "edge",
          "label": "edge rules",
          "step": 2
        },
        {
          "from": "sdk",
          "to": "target",
          "label": "evaluate locally",
          "step": 3
        },
        {
          "from": "sdk",
          "to": "analytics",
          "label": "exposure events",
          "step": 3
        },
        {
          "from": "admin",
          "to": "kill",
          "label": "emergency off",
          "step": 4
        },
        {
          "from": "analytics",
          "to": "metrics",
          "label": "rollout analysis",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Evaluation placement is the first decision",
          "body": "Where flags evaluate determines the architecture: server-side evaluation in the application via SDK is the default — fast, consistent, works for backend logic. Client-side evaluation for browser/mobile pushes rules to the edge and accepts that rules are visible to users. Clarify scale: flag count, evaluations per second (potentially millions), propagation latency requirements — how fast must a flag change reach production?"
        },
        {
          "title": "Versioned config as the source of truth",
          "body": "Flags are configuration with rules: target segments, percentage rollouts, prerequisites. The store versions every change — because rollback must be instant and audits must reconstruct who saw what and why. Every mutation writes an audit record; in regulated environments this is not optional. The API layer is low-traffic but high-consequence: correctness and access control matter more than throughput here."
        },
        {
          "title": "Propagate by streaming, evaluate locally",
          "body": "The performance-critical insight: evaluation must never be a network call in the hot path. SDKs stream config updates and evaluate locally in microseconds — the propagation layer pushes diffs to thousands of SDK instances in near-real-time. Design for disconnection honestly: an SDK that loses its stream keeps evaluating the last known config — stale flags are survivable, unevaluable flags are not."
        },
        {
          "title": "Targeting and percentage rollouts",
          "body": "The targeting engine resolves rules deterministically: user attributes match segments, percentage rollouts hash user+flag to a stable bucket — the same user always gets the same answer, and ramping 5% to 25% keeps the original 5% inside. Exposure events record every evaluation outcome, which powers both debugging (\"why did this user see this?\") and experiment analysis. Deterministic bucketing is the interview probe — random-per-request splitting breaks user experience consistency."
        },
        {
          "title": "Kill switches and guardrails complete the safety story",
          "body": "The operational reason flags exist: decouple deploy from release, and make mitigation instant. The kill switch is the highest-priority path in the system — a flag disable must propagate in seconds even under incident conditions. Guardrail metrics close the loop: compare error rates and latency between exposed and control populations, auto-alert or auto-halt when a rollout degrades them. Close with lifecycle hygiene: flags are debt, and the system should surface stale flags for removal."
        }
      ],
      "checklist": [
        "Evaluation placement decided deliberately",
        "Local evaluation in hot path (no network hop)",
        "Versioned config enables instant rollback",
        "Deterministic bucketing explained",
        "Disconnected SDK behavior defined",
        "Kill switch latency requirement stated",
        "Exposure events power guardrails"
      ],
      "focus": [
        "admin",
        "store",
        "stream",
        "target",
        "kill"
      ],
      "problemContext": "### What this system really is\nRuntime configuration that decouples deployment from release: ship code dark, enable features for segments gradually, kill them instantly when they hurt. LaunchDarkly, Unleash, and every mature platform team builds or buys one. The kill switch alone justifies the system — it converts deployments from irreversible events into reversible ones.\n\n### The numbers that shape it\nEvaluation volume dwarfs everything: a single page render may evaluate dozens of flags, so evaluations run at 10-100x request volume. Flag changes are rare but latency-critical in one specific direction — a kill must propagate in seconds during an incident.\n\n### Why it is genuinely hard\n- Evaluation must never be a network call in the hot path: SDKs stream configuration and evaluate locally in microseconds. This single constraint shapes the entire architecture — streaming propagation, local evaluation, and graceful behavior when disconnected.\n- Percentage rollouts need deterministic bucketing: hash(user, flag) mod 100 — the same user must always land in the same bucket, and ramping 5% to 25% must keep the original 5% inside. Random-per-request splitting breaks user experience and experiment validity.\n- Flags are debt: every flag is a branch in the code, and organizations that cannot retire flags accumulate incomprehensible combinatorial state.\n\n### What the interviewer is really testing\nThe local-evaluation insight, deterministic bucketing mechanics, propagation design (streaming vs polling), kill-switch latency as an explicit requirement, and exposure logging for analysis. Senior candidates raise flag lifecycle hygiene unprompted.\n\n### Where weak answers fail\nA database lookup per evaluation, random bucketing, no offline/disconnected SDK behavior, and no answer for how a kill propagates when the flag service itself is degraded during the very incident you need it for."
    },
    {
      "id": "logging-metrics-system",
      "title": "Design a Logging and Metrics System",
      "summary": "Practice the full interview arc for observability pipelines: high-cardinality ingestion, hot/cold storage tiers, and query-at-scale design.",
      "questionKey": "logging and metrics system",
      "level": 3,
      "levelLabel": "Infra & Scalability",
      "keyConcepts": [
        "High‑volume ingestion",
        "retention",
        "querying"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=p_q-n09B8KA"
        }
      ],
      "nodes": [
        {
          "id": "apps",
          "label": "Applications",
          "sub": "telemetry sources",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "agent",
          "label": "Collection Agents",
          "sub": "node-level shipping",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "ingest",
          "label": "Ingestion Tier",
          "sub": "buffer + parse",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "bus",
          "label": "Buffer Queue",
          "sub": "absorb bursts",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "hotstore",
          "label": "Hot Storage",
          "sub": "recent, fast queries",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "index",
          "label": "Log Index",
          "sub": "inverted + columnar",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "tsdb",
          "label": "Metrics TSDB",
          "sub": "time series",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "coldstore",
          "label": "Cold Storage",
          "sub": "object archive",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "query",
          "label": "Query Service",
          "sub": "search + aggregation",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "alert",
          "label": "Alerting",
          "sub": "rules evaluation",
          "step": 4,
          "x": 820,
          "y": 180
        },
        {
          "id": "retention",
          "label": "Retention Tiers",
          "sub": "lifecycle policy",
          "step": 4,
          "x": 820,
          "y": 70
        }
      ],
      "edges": [
        {
          "from": "apps",
          "to": "agent",
          "label": "logs + metrics",
          "step": 1
        },
        {
          "from": "agent",
          "to": "ingest",
          "label": "forward batches",
          "step": 1
        },
        {
          "from": "ingest",
          "to": "bus",
          "label": "buffer writes",
          "step": 1
        },
        {
          "from": "bus",
          "to": "hotstore",
          "label": "index recent",
          "step": 2
        },
        {
          "from": "ingest",
          "to": "index",
          "label": "parse + index",
          "step": 2
        },
        {
          "from": "ingest",
          "to": "tsdb",
          "label": "metrics series",
          "step": 2
        },
        {
          "from": "hotstore",
          "to": "coldstore",
          "label": "age out",
          "step": 3
        },
        {
          "from": "query",
          "to": "hotstore",
          "label": "recent queries",
          "step": 3
        },
        {
          "from": "query",
          "to": "coldstore",
          "label": "historical scan",
          "step": 3
        },
        {
          "from": "tsdb",
          "to": "alert",
          "label": "rule evaluation",
          "step": 4
        },
        {
          "from": "retention",
          "to": "coldstore",
          "label": "expire/archive",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Quantify the firehose first",
          "body": "Observability pipelines are sized by ingest volume, and the numbers are always surprising: log lines per second, metric series cardinality, bytes per day. Cardinality is the metrics-specific trap — labels like user-id explode series count multiplicatively, and the design must cap or dimension cardinality deliberately. Clarify the usage split: most data is never read; the system optimizes for write throughput with acceptable query latency on the recent tail."
        },
        {
          "title": "Decouple producers from storage with buffering",
          "body": "Collection agents on nodes batch and forward; the ingestion tier parses, enriches, and normalizes. Between ingestion and storage sits a buffer queue — the critical resilience piece: bursts and storage slowdowns absorb into the queue instead of dropping data or back-pressuring applications. Delivery is at-least-once; duplicates are accepted downstream because exactly-once at this volume costs more than dedup tolerance."
        },
        {
          "title": "Hot storage optimized for the recent tail",
          "body": "Logs and metrics diverge here. Logs index into inverted/columnar structures — inverted indexes for text search, columnar layout for aggregations over structured fields. Metrics go to a TSDB compressed for time-ordered numeric series. Both are sized for days of hot retention because interactive debugging queries overwhelmingly target recent data. The index-build cost at write time is the deliberate trade: write-heavy systems pay indexing cost once, not per query."
        },
        {
          "title": "Cold tiers and the query federation",
          "body": "Aged data migrates to object storage at a fraction of the cost — retention tiers are the economic core of the design. The query service federates: interactive queries hit hot storage, historical scans hit cold with explicit cost/latency expectations. Interview probe: how do you query a month-old incident? Answer honestly — cold queries are batch-latency operations, and that is acceptable because they are rare."
        },
        {
          "title": "Alerting and retention as the operating loop",
          "body": "Alerting evaluates rules against the metrics stream continuously — this is a streaming computation, not a query loop, at scale. Retention policy is a business decision encoded in the system: hot days, warm weeks, cold months, compliance archives years. Close with cost discipline: observability systems grow unboundedly unless sampling, cardinality limits, and retention tiers are enforced as first-class features — the system must expose its own cost per team per service."
        }
      ],
      "checklist": [
        "Ingest volume quantified before design",
        "Cardinality trap named for metrics",
        "Buffer queue resilience role clear",
        "Hot/cold split justified by query patterns",
        "Log vs metrics storage divergence correct",
        "Alerting as streaming evaluation",
        "Cost controls treated as first-class"
      ],
      "focus": [
        "apps",
        "bus",
        "hotstore",
        "query",
        "alert"
      ],
      "problemContext": "### What this system really is\nThe telemetry pipeline: collect logs and metrics from everything, buffer the firehose, store hot data for interactive debugging and cold data for cheap retention, serve queries, evaluate alerts. At scale this system is itself one of the largest distributed systems in the company — observability infrastructure routinely rivals the product infrastructure in size.\n\n### The numbers that shape it\nIngest volume is the defining number: hundreds of thousands of log lines and millions of metric data points per second at meaningful scale. The usage shape is brutally asymmetric — almost all data is never read; queries concentrate overwhelmingly on the recent tail. Metrics cardinality (label combinations) can explode multiplicatively and bankrupt the system.\n\n### Why it is genuinely hard\n- Cost is the architecture: hot storage (indexed, fast) costs orders of magnitude more than object storage, so retention tiers are not an optimization — they are the entire economic design.\n- Buffering is the resilience boundary: ingestion must never propagate backpressure to applications, so a durable queue sits between producers and storage, absorbing bursts and downstream outages.\n- Write-time vs read-time schema trade-off: indexing at ingest costs write amplification but makes queries interactive; schema-on-read defers cost to query time. Splunk vs the columnar lakehouse world embody this split.\n\n### What the interviewer is really testing\nWhether you quantify the firehose first, separate hot/cold by query reality, control cardinality deliberately, and treat cost controls as first-class features. Alerting as streaming evaluation (not query loops) is a depth signal.\n\n### Where weak answers fail\nStoring everything in one expensive indexed store forever, no cardinality awareness (user-id as a metric label is the classic catastrophic mistake), and no buffer between producers and storage."
    },
    {
      "id": "cloud-object-store-s3",
      "title": "Design a Cloud Object Store (S3-like)",
      "summary": "Practice the staff-level arc for object storage: metadata vs data planes, erasure coding, consistency model, and durability math.",
      "questionKey": "cloud object store (s3-like)",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "Replication",
        "Durability guarantees"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=RvaMHMxHjp4"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Clients",
          "sub": "SDK + multipart",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "lb",
          "label": "Load Balancer",
          "sub": "endpoint fleet",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "frontdoor",
          "label": "Front Door",
          "sub": "auth + routing",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "metastore",
          "label": "Metadata Store",
          "sub": "bucket + object index",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "dataplane",
          "label": "Storage Nodes",
          "sub": "blob data plane",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "erasure",
          "label": "Erasure Coding",
          "sub": "fragment + stripe",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "placement",
          "label": "Placement Service",
          "sub": "failure-domain spread",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "multipart",
          "label": "Multipart Upload",
          "sub": "parallel parts",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "gc",
          "label": "Garbage Collection",
          "sub": "unreferenced fragments",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "repair",
          "label": "Repair Workers",
          "sub": "re-replicate loss",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "versioning",
          "label": "Versioning + ACL",
          "sub": "object semantics",
          "step": 4,
          "x": 820,
          "y": 180
        },
        {
          "id": "metering",
          "label": "Metering",
          "sub": "usage billing",
          "step": 4,
          "x": 820,
          "y": 70
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "lb",
          "label": "PUT/GET",
          "step": 0
        },
        {
          "from": "lb",
          "to": "frontdoor",
          "label": "terminate",
          "step": 1
        },
        {
          "from": "frontdoor",
          "to": "metastore",
          "label": "object lookup",
          "step": 1
        },
        {
          "from": "frontdoor",
          "to": "dataplane",
          "label": "byte path",
          "step": 1
        },
        {
          "from": "dataplane",
          "to": "erasure",
          "label": "stripe fragments",
          "step": 2
        },
        {
          "from": "placement",
          "to": "erasure",
          "label": "assign nodes",
          "step": 2
        },
        {
          "from": "client",
          "to": "multipart",
          "label": "parallel upload",
          "step": 2
        },
        {
          "from": "erasure",
          "to": "gc",
          "label": "unreferenced frags",
          "step": 3
        },
        {
          "from": "repair",
          "to": "dataplane",
          "label": "rebuild stripes",
          "step": 3
        },
        {
          "from": "metastore",
          "to": "versioning",
          "label": "version chain",
          "step": 4
        },
        {
          "from": "frontdoor",
          "to": "metering",
          "label": "usage records",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "The control/data plane split drives everything",
          "body": "Object stores separate two planes with wildly different profiles: the metadata plane (object index, bucket namespace, ACLs — small, hot, strongly consistent) and the data plane (bulk bytes — massive, throughput-bound). Quantify the scale honestly: exabytes of data, trillions of objects, millions of requests per second. The metadata store is the scaling bottleneck by design necessity — it is the only strongly consistent component in the system."
        },
        {
          "title": "Durability through erasure coding, not replication",
          "body": "Naive 3x replication costs 200% overhead; erasure coding (e.g., k-of-n fragments) cuts storage overhead to ~40-50% at equal or better durability. The placement service spreads fragments across failure domains — nodes, racks, availability zones — because durability math only holds when failures are independent. The interview probe: durability is a probability over time, computed from fragment count, failure rates, and repair speed — know why repair speed dominates the equation."
        },
        {
          "title": "Multipart upload as the write-path backbone",
          "body": "Large objects upload as independent parts in parallel: parts commit separately, the client assembles a manifest, and completion is a single metadata operation. This gives resumability, parallel throughput, and retry granularity for free. Failed or abandoned uploads leave orphan fragments — garbage collection reclaims them asynchronously because the data plane is deliberately decoupled from metadata consistency."
        },
        {
          "title": "Consistency model as a deliberate product choice",
          "body": "Modern object stores offer strong read-after-write consistency for new objects — but reaching it required the metadata plane to serialize index updates. Listings and versioning semantics are the hard parts: listing is a range scan over the index, versioning chains object generations immutably. Discuss the trade-off era honestly: eventual consistency was once accepted for performance; strong consistency is now expected, and the architecture pays for it in the metadata plane."
        },
        {
          "title": "Repair, metering, and the economics of durability",
          "body": "Continuous background repair is what makes durability real: workers detect lost or corrupt fragments and rebuild stripes before redundancy degrades — the system assumes permanent ongoing failure. Metering records every byte stored and transferred because billing is a correctness requirement at this scale. Close with the operational truth: object stores are capacity-planning businesses — placement, rebalancing, and repair bandwidth determine whether durability math survives real growth."
        }
      ],
      "checklist": [
        "Control/data plane separation explicit",
        "Erasure coding economics vs replication",
        "Failure-domain independence in placement",
        "Multipart commit semantics correct",
        "Consistency model consciously chosen",
        "Repair speed linked to durability math",
        "Orphan fragment GC acknowledged"
      ],
      "focus": [
        "lb",
        "dataplane",
        "erasure",
        "repair",
        "metering"
      ],
      "problemContext": "### What this system really is\nObject storage as a cloud primitive: unbounded namespaces of immutable objects, eleven-nines durability, massive throughput, at commodity cost. S3 is arguably the most successful cloud service ever built — everything from static assets to data lakes rests on it. Designing it means confronting the physics of durability at exabyte scale.\n\n### The numbers that shape it\nThe scale is almost incomprehensible: hundreds of trillions of objects, exabytes of data, millions of requests per second. Durability targets of 99.999999999% mean losing one object in a hundred billion per year — achieved not by magic hardware but by redundancy math plus continuous repair.\n\n### Why it is genuinely hard\n- The metadata/data plane split is forced by scale: object metadata (namespace, ACLs) needs strong consistency for correct semantics, while byte storage needs maximum throughput — they cannot live in the same system.\n- Erasure coding economics: triple replication costs 200% overhead; erasure codes achieve better durability at ~40-50% overhead, at the cost of reconstruction complexity and read amplification for partial failures.\n- Durability is a race: hardware fails constantly at this scale, so durability equals redundancy degree times repair speed — slow repair after correlated failures is how data actually dies.\n- Consistency evolution: S3 offered eventual consistency for years and now offers strong read-after-write — understanding why the industry moved, and what it costs the metadata layer, is staff-level insight.\n\n### What the interviewer is really testing\nWhether you can reason with the durability math, explain erasure coding versus replication economics, design multipart upload semantics correctly, and understand why the metadata plane is the scaling bottleneck by design.\n\n### Where weak answers fail\nTreating it as a big file server, no repair/anti-entropy machinery, no placement/failure-domain reasoning, and multipart upload hand-waved as \"upload in parts\" with no commit semantics."
    },
    {
      "id": "global-analytics-platform",
      "title": "Design a Global Analytics Platform",
      "summary": "Practice the staff-level arc for analytics: event collection at scale, exactly-once-ish pipelines, columnar storage, and query federation.",
      "questionKey": "global analytics platform",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "Real‑time config updates"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=kIcq1_pBQSY"
        }
      ],
      "nodes": [
        {
          "id": "sdk",
          "label": "Event SDKs",
          "sub": "client + server",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "edge",
          "label": "Collection Edge",
          "sub": "regional endpoints",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "bus",
          "label": "Event Bus",
          "sub": "durably buffered",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "stream",
          "label": "Stream Processors",
          "sub": "validate + enrich",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "lake",
          "label": "Data Lake",
          "sub": "raw immutable events",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "dedup",
          "label": "Dedup/Identity",
          "sub": "event identity",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "warehouse",
          "label": "Columnar Warehouse",
          "sub": "analytical scans",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "rollup",
          "label": "Pre-aggregations",
          "sub": "common rollups",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "query",
          "label": "Query Layer",
          "sub": "SQL federation",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "dash",
          "label": "Dashboards",
          "sub": "product surfaces",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "quality",
          "label": "Data Quality",
          "sub": "volume + schema checks",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "privacy",
          "label": "Privacy Controls",
          "sub": "retention + erasure",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "sdk",
          "to": "edge",
          "label": "batched events",
          "step": 0
        },
        {
          "from": "edge",
          "to": "bus",
          "label": "append",
          "step": 1
        },
        {
          "from": "bus",
          "to": "stream",
          "label": "consume",
          "step": 1
        },
        {
          "from": "stream",
          "to": "lake",
          "label": "write raw",
          "step": 1
        },
        {
          "from": "stream",
          "to": "dedup",
          "label": "identity check",
          "step": 2
        },
        {
          "from": "dedup",
          "to": "warehouse",
          "label": "load clean events",
          "step": 2
        },
        {
          "from": "warehouse",
          "to": "rollup",
          "label": "precompute",
          "step": 2
        },
        {
          "from": "dash",
          "to": "query",
          "label": "analytical queries",
          "step": 3
        },
        {
          "from": "query",
          "to": "warehouse",
          "label": "scan columns",
          "step": 3
        },
        {
          "from": "stream",
          "to": "quality",
          "label": "flow metrics",
          "step": 4
        },
        {
          "from": "privacy",
          "to": "lake",
          "label": "erasure workflows",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Frame the numbers and the semantics",
          "body": "Analytics ingestion is a firehose with forgiving latency but unforgiving volume: billions of events daily, tolerating minutes of pipeline lag but zero tolerance for data loss. Clarify the query side: interactive dashboards need seconds-scale scans over huge tables, which dictates columnar storage. State the honesty principle early: exactly-once end-to-end is not achievable across network boundaries — the design targets effectively-once through deduplication and idempotent loads."
        },
        {
          "title": "Ingest for durability before everything",
          "body": "SDKs batch events; regional edge endpoints absorb them with minimal logic and append to the durable bus. The edge does almost nothing — validation and enrichment happen downstream — because the collection path optimizes for never losing data, not for correctness-at-write. The bus is the shock absorber: downstream failures never reach producers."
        },
        {
          "title": "Stream processing with identity discipline",
          "body": "Stream processors validate schemas, enrich with context, and route events. Deduplication uses event ids assigned at the source — retried submissions and consumer replays must not double-count. Identity resolution (which events belong to the same user) is a pipeline stage with explicit accuracy trade-offs. Raw immutable events land in the lake regardless of processing outcome — the lake is the reprocessing safety net."
        },
        {
          "title": "Columnar storage and pre-aggregation economics",
          "body": "The warehouse stores events in columnar format because analytical queries scan few columns over many rows — compression and vectorized execution do the rest. Interactive latency over billions of rows still does not come free: pre-aggregated rollups serve the common dashboard shapes, with raw tables as the fallback. Discuss the trade honestly: rollups cost pipeline complexity and freshness; the decision is which queries deserve them."
        },
        {
          "title": "Quality and privacy as architectural citizens",
          "body": "Data quality monitoring is part of the pipeline, not an afterthought: volume anomalies, schema drift, and late-arriving data are detected automatically because downstream decisions depend on them. Privacy constraints shape storage: retention policies expire raw data, and erasure requests must propagate through immutable files — typically handled by crypto-shredding keys or partition-level deletion. Close with the organizational truth: the platform succeeds by making correct data cheaper to consume than incorrect data."
        }
      ],
      "checklist": [
        "Effectively-once semantics honestly framed",
        "Thin edge / durable bus pattern",
        "Event-id dedup strategy explicit",
        "Columnar rationale correct (few cols, many rows)",
        "Rollup trade-off consciously scoped",
        "Lake as reprocessing safety net",
        "Erasure propagation addressed"
      ],
      "focus": [
        "edge",
        "stream",
        "dedup",
        "query",
        "quality"
      ],
      "problemContext": "### What this system really is\nProduct analytics at scale: billions of events flow from client SDKs through ingestion into queryable storage, powering dashboards, funnels, and experimentation. Segment, Amplitude, and every in-house data platform implement some version. It is a system where the write path is the product and correctness is statistical rather than transactional.\n\n### The numbers that shape it\nEvent volume scales with user activity: a consumer product easily generates billions of events daily. Query patterns split sharply: interactive dashboards need second-scale scans over huge tables (forcing columnar storage), while data science wants batch scans of everything. Ingestion must be lossless; downstream processing can be retried.\n\n### Why it is genuinely hard\n- Exactly-once is impossible end-to-end across network boundaries — the honest design targets effectively-once through source-generated event IDs, deduplication windows, and idempotent loads. Candidates who claim exactly-once fail immediately.\n- Schema evolution is unavoidable: product teams add and change events constantly, and the pipeline must validate without becoming a bottleneck or silently corrupting downstream analysis.\n- Privacy is architectural: retention limits, deletion requests (GDPR erasure), and access control must propagate through immutable files — typically via crypto-shredding or partition-level deletion, both of which shape storage layout.\n\n### What the interviewer is really testing\nThe thin-edge/durable-bus ingestion pattern, effectively-once honesty, columnar storage rationale (scan few columns over many rows), pre-aggregation economics, and treating data quality monitoring as part of the pipeline rather than a downstream concern.\n\n### Where weak answers fail\nNo dedup strategy, no schema registry or validation, dashboards querying raw events directly at scale, and no answer for how deletion requests propagate through immutable data lakes."
    },
    {
      "id": "google-docs-real-time-collaboration",
      "title": "Design Real-Time Collaboration (Google Docs-like)",
      "summary": "Practice the staff-level arc for collaborative editing: OT vs CRDT, presence, operation propagation, and snapshot/compaction strategy.",
      "questionKey": "design real-time collaboration (google docs-like)",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "OT vs CRDT",
        "Conflict resolution"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=YCjVIDv0zQY"
        }
      ],
      "nodes": [
        {
          "id": "client",
          "label": "Editor Clients",
          "sub": "collaborators",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "lb",
          "label": "Realtime Gateway",
          "sub": "websocket termination",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "session",
          "label": "Session Service",
          "sub": "document sessions",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "ot",
          "label": "Transform Engine",
          "sub": "operation ordering",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "opstore",
          "label": "Operation Log",
          "sub": "ordered ops",
          "step": 1,
          "x": 260,
          "y": 400
        },
        {
          "id": "broadcast",
          "label": "Presence/Fanout",
          "sub": "cursors + ops",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "snapshot",
          "label": "Snapshot Service",
          "sub": "materialized state",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "docstore",
          "label": "Document Store",
          "sub": "canonical content",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "history",
          "label": "Version History",
          "sub": "named versions",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "perm",
          "label": "Permissions",
          "sub": "access control",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "offline",
          "label": "Offline Sync",
          "sub": "reconnect merge",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "obs",
          "label": "Collab Metrics",
          "sub": "latency + conflicts",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "client",
          "to": "lb",
          "label": "persistent socket",
          "step": 0
        },
        {
          "from": "lb",
          "to": "session",
          "label": "join document",
          "step": 1
        },
        {
          "from": "session",
          "to": "ot",
          "label": "submit operation",
          "step": 1
        },
        {
          "from": "ot",
          "to": "opstore",
          "label": "sequence ops",
          "step": 1
        },
        {
          "from": "ot",
          "to": "broadcast",
          "label": "fan out ops",
          "step": 1
        },
        {
          "from": "broadcast",
          "to": "client",
          "label": "live cursors + edits",
          "step": 1
        },
        {
          "from": "opstore",
          "to": "snapshot",
          "label": "compact state",
          "step": 2
        },
        {
          "from": "snapshot",
          "to": "docstore",
          "label": "persist content",
          "step": 2
        },
        {
          "from": "snapshot",
          "to": "history",
          "label": "version snapshots",
          "step": 3
        },
        {
          "from": "session",
          "to": "perm",
          "label": "access check",
          "step": 3
        },
        {
          "from": "client",
          "to": "offline",
          "label": "reconnect backlog",
          "step": 4
        },
        {
          "from": "ot",
          "to": "obs",
          "label": "transform latency",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "The concurrency model is the whole interview",
          "body": "Two users typing simultaneously in the same document create the central problem: concurrent operations must converge to one consistent state on every client. Present both answers — OT (operational transformation: operations are rewritten against concurrent ones so they apply in any order) and CRDT (commutative data structures: operations commute by construction) — with the real trade-off: OT centralizes ordering complexity in the server, CRDT distributes it into metadata overhead. Google Docs is OT; know what you would choose and why."
        },
        {
          "title": "The server orders everything",
          "body": "In the OT shape, the transform engine is the sequencing authority: clients submit operations against a base revision; the server transforms concurrent operations against each other, assigns the canonical order, and broadcasts. Clients apply remote operations transformed against their local unconfirmed ones. This is genuinely subtle — the interview tests whether you understand that convergence depends on transformation correctness, not on luck or locking."
        },
        {
          "title": "Operation log plus periodic snapshots",
          "body": "Every operation persists in an ordered log — the log IS the document history and the recovery mechanism. But replaying a million operations to open a document is untenable, so snapshots materialize the document state periodically; loading means fetching the latest snapshot plus the log tail. Discuss sizing: snapshot frequency trades write amplification against load latency."
        },
        {
          "title": "Presence, permissions, and the read path",
          "body": "Presence — cursors, selections, who is online — rides the same fanout infrastructure but is ephemeral: it never touches durable storage. Permissions gate both read and write paths; sharing model changes (anyone-with-link) must revoke in near-real-time. Version history is a presentation over the operation log — named versions are markers, and time-travel is replay or reverse-computation."
        },
        {
          "title": "Offline and reconnection complete the loop",
          "body": "Real usage includes tunnels and laptops closing: clients queue operations offline and reconcile on reconnect — the same transformation machinery handles the backlog, since offline edits are just very-late concurrent operations. Measure what matters for collaboration quality: operation propagation latency (the time for my keystroke to appear on your screen) and transformation conflict rates. Close honestly: this system is among the hardest in the interview catalog because correctness is distributable neither to infrastructure nor to luck."
        }
      ],
      "checklist": [
        "OT vs CRDT compared with real trade-offs",
        "Server as sequencing authority drawn",
        "Client-side transform logic understood",
        "Log + snapshot compaction correct",
        "Presence kept ephemeral deliberately",
        "Reconnect treated as late concurrency",
        "Propagation latency identified as key metric"
      ],
      "focus": [
        "lb",
        "session",
        "snapshot",
        "perm",
        "offline"
      ],
      "problemContext": "### What this system really is\nMulti-user simultaneous editing of one document with convergence guarantees — every participant sees the same document despite concurrent, possibly conflicting edits, with latency low enough to feel live. It is widely considered one of the hardest problems in the interview catalog because correctness cannot be delegated to infrastructure.\n\n### The numbers that shape it\nThe scale per document is small — dozens of concurrent editors at most — but the correctness constraint is absolute. Latency budget is tight: edits must appear on collaborators' screens in tens of milliseconds or collaboration feels broken. Documents accumulate years of editing history.\n\n### Why it is genuinely hard\n- Concurrency semantics are the entire problem: two users typing in the same paragraph simultaneously produce operations whose meaning depends on order — and there is no global order. OT (operational transformation) rewrites operations against concurrent ones; CRDTs construct operations that commute by design. Both are genuinely subtle; neither is free.\n- The server must sequence operations to make OT tractable, which means client-server transformation logic in both directions — one of the hardest correctness surfaces in production software.\n- History is the operation log: replaying a million operations to open a document is impossible, so snapshot-plus-log-tail compaction becomes a structural requirement.\n\n### What the interviewer is really testing\nWhether you know OT versus CRDT exists as a trade-off space (server-centric complexity vs metadata overhead), can walk the transformation flow end-to-end, and handle the practical machinery: presence, offline catch-up as late-arriving concurrency, and permission propagation.\n\n### Where weak answers fail\n\"Use WebSockets and sync the document state\" — state sync either loses edits or requires locking. Not knowing that operational transformation exists is fatal here; knowing the name without the mechanics is nearly as bad."
    },
    {
      "id": "payment-system",
      "title": "Design a Payment System",
      "summary": "Practice the staff-level arc for payments: ledger correctness, idempotency, exactly-once illusions, reconciliation, and failure-state machines.",
      "questionKey": "payment system",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "Idempotency",
        "Strong consistency"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=rT4sS4l51PY"
        }
      ],
      "nodes": [
        {
          "id": "merchant",
          "label": "Merchants",
          "sub": "payment requests",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "api",
          "label": "Payments API",
          "sub": "public surface",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "idempotency",
          "label": "Idempotency Layer",
          "sub": "key dedup",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "ledger",
          "label": "Ledger",
          "sub": "double-entry truth",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "fsm",
          "label": "Payment FSM",
          "sub": "state machine",
          "step": 1,
          "x": 260,
          "y": 400
        },
        {
          "id": "psp",
          "label": "PSP/Bank Rail",
          "sub": "external networks",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "async",
          "label": "Async Workers",
          "sub": "confirm + settle",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "webhook",
          "label": "Webhook Service",
          "sub": "event notify",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "recon",
          "label": "Reconciliation",
          "sub": "external vs ledger",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "fraud",
          "label": "Fraud Checks",
          "sub": "risk scoring",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "audit",
          "label": "Audit Trail",
          "sub": "immutable money events",
          "step": 4,
          "x": 820,
          "y": 180
        },
        {
          "id": "ops",
          "label": "Ops Console",
          "sub": "manual review",
          "step": 4,
          "x": 820,
          "y": 70
        }
      ],
      "edges": [
        {
          "from": "merchant",
          "to": "api",
          "label": "create payment",
          "step": 1
        },
        {
          "from": "api",
          "to": "idempotency",
          "label": "dedup by key",
          "step": 1
        },
        {
          "from": "api",
          "to": "fsm",
          "label": "initiate state",
          "step": 1
        },
        {
          "from": "fsm",
          "to": "ledger",
          "label": "post entries",
          "step": 1
        },
        {
          "from": "fsm",
          "to": "psp",
          "label": "authorize/capture",
          "step": 2
        },
        {
          "from": "async",
          "to": "psp",
          "label": "poll/confirm",
          "step": 2
        },
        {
          "from": "async",
          "to": "webhook",
          "label": "notify merchants",
          "step": 2
        },
        {
          "from": "recon",
          "to": "psp",
          "label": "fetch statements",
          "step": 3
        },
        {
          "from": "recon",
          "to": "ledger",
          "label": "match entries",
          "step": 3
        },
        {
          "from": "fraud",
          "to": "fsm",
          "label": "risk decision",
          "step": 3
        },
        {
          "from": "ledger",
          "to": "audit",
          "label": "money movement log",
          "step": 4
        },
        {
          "from": "recon",
          "to": "ops",
          "label": "breaks queue",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Correctness requirements dominate everything",
          "body": "Payments are the canonical correctness-first system: money movement must be exactly accounted, never duplicated, never lost, and always explainable after the fact. The double-entry ledger is the non-negotiable foundation — every movement is balanced debits and credits, so the books always reconcile to zero. Clarify scope: authorization/capture/refund flows, settlement timing, multi-currency, and what exactly the merchants integrating the API are promised."
        },
        {
          "title": "Idempotency is the API contract",
          "body": "Clients retry — networks fail, timeouts lie, and a timed-out payment may or may not have executed. The idempotency layer keys mutations: same key returns the stored outcome instead of re-executing. The deep interview point: idempotency must survive process crashes mid-flight, so the key and the outcome persist atomically with the state transition — deduplicating in memory is worthless."
        },
        {
          "title": "The state machine absorbs external chaos",
          "body": "Payment lifecycle is an explicit FSM: initiated, authorized, captured, failed, refunded — with transitions triggered by external networks that are slow, unreliable, and sometimes contradictory. Synchronous user-facing responses only commit to safe states; everything uncertain goes to async workers that poll, confirm, and drive transitions to completion. Never delete or mutate history — corrections are reversal entries, because the ledger is append-only truth."
        },
        {
          "title": "Reconciliation closes the correctness loop",
          "body": "The ledger says what we believe happened; the external network knows what actually happened — reconciliation matches them continuously. Breaks — mismatches — queue for investigation with automated repair where safe. Fraud screening slots into the flow at the risk-appropriate point: pre-authorization for blocking decisions, post-authorization for review queues. The interview probe: what happens when the PSP confirms capture but our system crashed before recording it — reconciliation must catch it."
        },
        {
          "title": "Audit and operations are first-class features",
          "body": "Every money movement produces immutable audit events — regulators, merchants, and internal ops all depend on the same trail. The ops console handles the irreducible human portion: manual review of fraud queues, reconciliation breaks, and edge states the FSM cannot self-resolve. Close with the engineering culture statement: payment systems measure correctness in basis points and treat every alert as a potential money-loss bug."
        }
      ],
      "checklist": [
        "Double-entry ledger non-negotiable",
        "Idempotency atomic with state transition",
        "Append-only corrections via reversals",
        "FSM handles uncertain external states",
        "Reconciliation catches crash-losses",
        "Fraud placement risk-reasoned",
        "Timeout ambiguity articulated"
      ],
      "focus": [
        "merchant",
        "fsm",
        "psp",
        "recon",
        "audit"
      ],
      "problemContext": "### What this system really is\nMoney movement with correctness as an absolute: charge customers, pay merchants, refund, reconcile — where every cent must be accounted for, forever, with an audit trail. Stripe, Adyen, and every fintech core implement this. It is the canonical example of a system where availability and scale are secondary to never being wrong.\n\n### The numbers that shape it\nThroughput is modest by internet standards — thousands of payments per second globally is a large system. But the correctness bar is total: discrepancies of single cents matter, because they compound and because money movement is regulated. External dependencies (card networks, banks) are slow, unreliable, and sometimes contradictory — settlement can take days while authorization takes seconds.\n\n### Why it is genuinely hard\n- The timeout ambiguity is fundamental: a payment request that times out may or may not have executed — charging again risks double-charging the customer. Idempotency keys with atomically-persisted outcomes are the only correct answer.\n- Money state must be an append-only ledger: double-entry bookkeeping means every movement is balanced debits and credits, corrections are reversal entries rather than mutations, and the books must always reconcile to zero. This is not optional heritage — it is what makes audit and reconciliation possible at all.\n- Reconciliation is the correctness loop: your ledger says what you believe happened, the networks know what actually happened, and they will disagree — especially after your own crashes. Continuous automated reconciliation with a breaks-investigation workflow is what separates payment systems from payment toys.\n\n### What the interviewer is really testing\nIdempotency atomicity, the explicit payment state machine (initiated/authorized/captured/failed/refunded) with async completion of uncertain states, append-only ledger discipline, and reconciliation as the crash-correctness mechanism. Fraud placement and PSP failure handling are the depth probes.\n\n### Where weak answers fail\nUpdating balance columns in place, treating timeouts as failures (or worse, as successes), retrying charges client-side, and no reconciliation story — each is a real-world money-loss bug."
    },
    {
      "id": "recommendation-system",
      "title": "Design a Recommendation System",
      "summary": "Practice the staff-level arc for recommendations: candidate generation vs ranking, feature pipelines, online/offline split, and feedback loops.",
      "questionKey": "recommendation system",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "Offline vs online inference"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=QrZTmiZSRcw"
        }
      ],
      "nodes": [
        {
          "id": "user",
          "label": "Users",
          "sub": "item consumption",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "api",
          "label": "Serving API",
          "sub": "recommendation requests",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "candidates",
          "label": "Candidate Generation",
          "sub": "retrieval stage",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "ranker",
          "label": "Ranking Model",
          "sub": "scoring stage",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "features",
          "label": "Feature Store",
          "sub": "consistent features",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "events",
          "label": "Event Stream",
          "sub": "impressions + actions",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "training",
          "label": "Training Pipeline",
          "sub": "batch learning",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "embed",
          "label": "Embedding Index",
          "sub": "nearest neighbors",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "explore",
          "label": "Exploration",
          "sub": "cold start + diversity",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "abtest",
          "label": "Experimentation",
          "sub": "A/B harness",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "metrics",
          "label": "Quality Metrics",
          "sub": "CTR + long-term",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "user",
          "to": "api",
          "label": "session context",
          "step": 1
        },
        {
          "from": "api",
          "to": "candidates",
          "label": "retrieve ~1000",
          "step": 1
        },
        {
          "from": "candidates",
          "to": "ranker",
          "label": "score + order",
          "step": 1
        },
        {
          "from": "ranker",
          "to": "features",
          "label": "fetch features",
          "step": 2
        },
        {
          "from": "user",
          "to": "events",
          "label": "implicit feedback",
          "step": 2
        },
        {
          "from": "events",
          "to": "training",
          "label": "learning data",
          "step": 2
        },
        {
          "from": "training",
          "to": "embed",
          "label": "publish embeddings",
          "step": 3
        },
        {
          "from": "embed",
          "to": "candidates",
          "label": "ANN retrieval",
          "step": 3
        },
        {
          "from": "ranker",
          "to": "explore",
          "label": "diversify + explore",
          "step": 3
        },
        {
          "from": "events",
          "to": "abtest",
          "label": "experiment assignment",
          "step": 4
        },
        {
          "from": "abtest",
          "to": "metrics",
          "label": "compare arms",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "The two-stage architecture is the canonical answer",
          "body": "Recommendation at scale separates retrieval from ranking: candidate generation cheaply narrows a million-item catalog to ~hundreds using embedding nearest-neighbors, collaborative filtering heuristics, or trend lists; the ranking model then expensively scores those few hundred with rich features. Clarify the product surface first — homepage feed, related items, search personalization — because objective and inventory differ fundamentally. Latency budget is the constraint that forces the split: ranking cannot score a million items in 100ms."
        },
        {
          "title": "Features are a production system, not a notebook detail",
          "body": "The feature store exists to kill training/serving skew: the same feature computation must feed offline training and online scoring, or the model silently degrades. Events — impressions, clicks, watch time, skips — stream continuously; labeling decisions (what counts as positive engagement) shape what the model actually optimizes. Discuss feedback loops honestly: the model influences what users see, which generates the data that trains the next model — degenerate loops narrow content diversity over time."
        },
        {
          "title": "Retrieval quality bounds everything downstream",
          "body": "Candidate generation is the recall ceiling: items never retrieved cannot be ranked. Embedding-based retrieval dominates: users and items embed into the same space, approximate nearest-neighbor indexes serve retrieval in milliseconds. Embeddings retrain and republish on a cadence — the index is immutable per version, swapped atomically. Cold start is a retrieval problem: new items lack interaction data, so content-based features and exploration traffic seed them."
        },
        {
          "title": "Ranking balances objectives and exploration",
          "body": "The ranker blends predicted engagement with business constraints: diversity, freshness, creator fairness, monetization. Pure exploitation of the current model degrades long-term quality — exploration deliberately allocates traffic to uncertain items, accepting short-term metric cost for learning. Position bias correction matters for training data: items ranked high get clicked partly because they were ranked high, not because they were better."
        },
        {
          "title": "Measurement closes the loop honestly",
          "body": "Experimentation is the only trustworthy evaluation: A/B harness assigns users durably, metrics compare arms on CTR, engagement time, and crucially long-term retention proxies. Offline metrics (AUC, NDCG) guide iteration but do not predict online impact reliably — say this explicitly in the interview. Guardrail metrics protect against local optimization: a feed that maximizes clicks while degrading retention is a failure the metrics system must catch."
        }
      ],
      "checklist": [
        "Two-stage split justified by latency",
        "Training/serving skew addressed via feature store",
        "Feedback loop degeneracy acknowledged",
        "Retrieval as recall ceiling understood",
        "Cold start strategy present",
        "Position bias correction mentioned",
        "Offline/online metric honesty"
      ],
      "focus": [
        "user",
        "ranker",
        "features",
        "explore",
        "metrics"
      ],
      "problemContext": "### What this system really is\nPersonalized content selection at scale: from a catalog of millions, choose the handful of items each user sees — feeds, product recommendations, video suggestions. The two-stage architecture (candidate generation, then ranking) exists because scoring everything is computationally impossible in the latency budget.\n\n### The numbers that shape it\nLatency budget is typically ~100ms total for the recommendation call. The catalog may hold millions of items; the ranking model can afford to score perhaps hundreds. Retrieval quality therefore bounds everything: an item never retrieved as a candidate can never be ranked, no matter how good the ranker.\n\n### Why it is genuinely hard\n- Training-serving skew silently destroys model quality: features computed differently offline versus online make the model score inputs it never trained on. The feature store exists primarily to prevent this — it is a production correctness system, not a convenience.\n- Feedback loops are degenerative: the model shapes what users see, which generates the data the next model trains on — without deliberate exploration and diversity constraints, systems narrow into self-reinforcing ruts.\n- Cold start splits two ways (new users, new items) and each needs a different strategy — content-based features and exploration traffic for items, popularity priors and rapid adaptation for users.\n- Offline metrics lie: AUC improvements regularly fail to move online metrics. Only A/B tests measure reality, and position bias corrupts the training labels themselves.\n\n### What the interviewer is really testing\nThe retrieval/ranking split with its latency justification, feature store as anti-skew infrastructure, embedding-based retrieval mechanics, exploration versus exploitation honesty, and whether evaluation is experiment-based rather than metric-faith-based.\n\n### Where weak answers fail\nOne model scoring the whole catalog in real time, no cold-start answer, treating clicks as pure positive signal without position-bias correction, and no awareness of feedback loop degeneracy."
    },
    {
      "id": "uber",
      "title": "Design Uber (Ride Hailing)",
      "summary": "Practice the staff-level arc for ride hailing: geo indexing, matching, state machines, surge, and real-time location pipelines.",
      "questionKey": "design uber (ride hailing)",
      "level": 4,
      "levelLabel": "FAANG / Staff-Level",
      "keyConcepts": [
        "Geo‑sharding",
        "Real‑time matching"
      ],
      "references": [
        {
          "label": "System design interview video walkthrough",
          "url": "https://www.youtube.com/watch?v=DGtalg5efCw"
        }
      ],
      "nodes": [
        {
          "id": "rider",
          "label": "Riders",
          "sub": "request rides",
          "step": 0,
          "x": 60,
          "y": 70
        },
        {
          "id": "driver",
          "label": "Drivers",
          "sub": "supply + location",
          "step": 0,
          "x": 60,
          "y": 180
        },
        {
          "id": "api",
          "label": "API Gateway",
          "sub": "session entry",
          "step": 1,
          "x": 260,
          "y": 70
        },
        {
          "id": "geo",
          "label": "Geo Index",
          "sub": "H3/quadrant cells",
          "step": 1,
          "x": 260,
          "y": 180
        },
        {
          "id": "match",
          "label": "Matching Engine",
          "sub": "supply-demand pairing",
          "step": 1,
          "x": 260,
          "y": 290
        },
        {
          "id": "tripfsm",
          "label": "Trip FSM",
          "sub": "lifecycle states",
          "step": 2,
          "x": 460,
          "y": 180
        },
        {
          "id": "eta",
          "label": "ETA Service",
          "sub": "routing + prediction",
          "step": 2,
          "x": 460,
          "y": 290
        },
        {
          "id": "location",
          "label": "Location Pipeline",
          "sub": "high-freq GPS",
          "step": 2,
          "x": 460,
          "y": 70
        },
        {
          "id": "pricing",
          "label": "Pricing/Surge",
          "sub": "dynamic multipliers",
          "step": 3,
          "x": 660,
          "y": 180
        },
        {
          "id": "payment",
          "label": "Payments",
          "sub": "capture + payout",
          "step": 3,
          "x": 660,
          "y": 70
        },
        {
          "id": "dispatch",
          "label": "Dispatch Optimizer",
          "sub": "batch rebalancing",
          "step": 4,
          "x": 820,
          "y": 70
        },
        {
          "id": "analytics",
          "label": "Marketplace Metrics",
          "sub": "ETAs + utilization",
          "step": 4,
          "x": 820,
          "y": 180
        }
      ],
      "edges": [
        {
          "from": "rider",
          "to": "api",
          "label": "request",
          "step": 1
        },
        {
          "from": "driver",
          "to": "api",
          "label": "location updates",
          "step": 1
        },
        {
          "from": "api",
          "to": "geo",
          "label": "nearby query",
          "step": 1
        },
        {
          "from": "match",
          "to": "geo",
          "label": "candidate drivers",
          "step": 1
        },
        {
          "from": "match",
          "to": "tripfsm",
          "label": "create trip",
          "step": 2
        },
        {
          "from": "eta",
          "to": "match",
          "label": "pickup time",
          "step": 2
        },
        {
          "from": "driver",
          "to": "location",
          "label": "stream positions",
          "step": 2
        },
        {
          "from": "location",
          "to": "tripfsm",
          "label": "progress events",
          "step": 2
        },
        {
          "from": "pricing",
          "to": "match",
          "label": "surge multiplier",
          "step": 3
        },
        {
          "from": "tripfsm",
          "to": "payment",
          "label": "fare capture",
          "step": 3
        },
        {
          "from": "dispatch",
          "to": "geo",
          "label": "rebalance supply",
          "step": 4
        },
        {
          "from": "tripfsm",
          "to": "analytics",
          "label": "marketplace events",
          "step": 4
        }
      ],
      "steps": [
        {
          "title": "Frame it as a real-time marketplace",
          "body": "Ride hailing is not CRUD — it is a continuous auction between geo-distributed, transient supply and demand. Quantify: concurrent trips per city, driver location update frequency (every few seconds per active driver — the write-heavy core), matching latency budget (seconds). The key entities: rider, driver, trip — with the trip lifecycle as a strict state machine from requested through completed or cancelled."
        },
        {
          "title": "Geo indexing is the enabling primitive",
          "body": "Nearby-driver queries execute thousands of times per second over constantly moving positions — a relational spatial query cannot carry this. The answer is a geo index: the map divides into cells (H3 or geohash), drivers bucket into cells, and nearby queries scan expanding rings of cells. Location data lives in memory-optimized stores with extreme write tolerance; persistence of positions is deliberately ephemeral because positions are only valuable fresh."
        },
        {
          "title": "Matching and the trip state machine",
          "body": "Matching pairs a request with the best nearby driver — scoring pickup ETA, driver direction, batching opportunities — then offers with a timeout, because drivers decline. Declines cascade to the next candidate: matching is asynchronous and retry-driven. The trip FSM tracks every transition — driver assigned, arrived, started, completed — with events driven by location updates. Interview probe: what if the driver never moves after accepting — timeouts and reassignment logic must exist."
        },
        {
          "title": "Pricing and surge as marketplace control",
          "body": "Surge pricing is feedback control, not a money grab: when demand exceeds supply in a cell, multipliers rise to attract drivers and ration demand; the system measures itself by whether surge actually restores equilibrium. Fare calculation combines distance, time, and multiplier at trip completion. Payments integrate capture and driver payout as separate flows with their own correctness requirements."
        },
        {
          "title": "Dispatch optimization and marketplace health",
          "body": "Beyond reactive matching, the dispatch optimizer proactively rebalances: repositioning idle drivers toward predicted demand — demand prediction is a forecasting problem fed by historical patterns. Marketplace metrics close the design: pickup ETA, driver utilization, cancellation rates, and surge coverage per cell. The honest close: the system is a control loop for a physical marketplace, and every component either senses the market or actuates it."
        }
      ],
      "checklist": [
        "Marketplace framing before services",
        "Geo index necessity justified",
        "Location ephemerality deliberate",
        "Decline/retry matching cascade",
        "Surge as feedback control explained",
        "FSM covers stuck-driver failures",
        "Utilization + ETA as health metrics"
      ],
      "focus": [
        "driver",
        "match",
        "tripfsm",
        "pricing",
        "dispatch"
      ],
      "problemContext": "### What this system really is\nA real-time marketplace matching moving physical supply (drivers) with demand (riders) across geography, with money and safety attached. It is not CRUD-with-maps — it is a continuous control loop over a physical system, where every architectural decision either senses the market or actuates it.\n\n### The numbers that shape it\nDriver location updates are the write-heavy core: active drivers report position every few seconds — trivially tens of thousands of writes per second in a single large market, and the data is worthless when stale. Demand is brutally inelastic in peaks: rain, concerts, and New Year's Eve create order-of-magnitude demand spikes that no amount of pre-provisioning can absorb gracefully.\n\n### Why it is genuinely hard\n- Geo indexing is the enabling primitive: \"nearby drivers\" executes thousands of times per second over constantly moving positions — impossible for relational spatial queries, mandatory for in-memory cell structures (H3/geohash) with ring expansion.\n- Matching is asynchronous and adversarial: drivers decline, riders cancel, positions go stale mid-match — so matching is a retry cascade with timeouts, scoring pickup ETA against batching and fairness.\n- Surge is feedback control, not price gouging: multipliers rise to attract supply and ration demand, and the system measures whether equilibrium is actually restored. Understanding surge as a control loop rather than a pricing feature is the staff-level insight.\n- ETA accuracy is a machine-learning problem riding on mapping infrastructure, and it directly drives matching quality.\n\n### What the interviewer is really testing\nMarketplace framing before services, location pipeline ephemerality (positions are worthless when stale — do not store them like durable data), matching cascades, trip state machine failure handling (driver never moves, rider cancels mid-pickup), and marketplace health metrics — ETA accuracy, utilization, cancellation rates.\n\n### Where weak answers fail\nA relational database queried with spatial indexes for live positions, matching as a synchronous nearest-neighbor lookup with no decline handling, no surge control-loop framing, and no separation between ephemeral location state and durable trip state."
    }
  ]
};
