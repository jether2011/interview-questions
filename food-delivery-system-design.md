# Food Delivery System Design Interviews

## Table of Contents
- [Interview Question Bank](#interview-question-bank)
1. [Evidence Map](#evidence-map)
2. [Study System](#study-system)
3. [Food Delivery Design Framework](#food-delivery-design-framework)
4. [Domain Model and Order State Machine](#domain-model-and-order-state-machine)
5. [End-to-End Ordering Architecture](#end-to-end-ordering-architecture)
6. [Restaurant Search, Home Feed, and Availability](#restaurant-search-home-feed-and-availability)
7. [Dispatch, Courier Assignment, and ETA](#dispatch-courier-assignment-and-eta)
8. [Real-Time Tracking and Notifications](#real-time-tracking-and-notifications)
9. [Payments, Payouts, Refunds, and Idempotency](#payments-payouts-refunds-and-idempotency)
10. [Scaling, Reliability, and Observability](#scaling-reliability-and-observability)
11. [Company-Specific Practice Prompts](#company-specific-practice-prompts)
12. [References](#references)

---

Interactive Archify diagram: [Food Delivery Platform](diagrams/system-design-lab-food-delivery-platform.html)

## How to Use This File

- Use the System Design Lab scenario before memorizing answers. Draw, explain, then compare.
- Answer each prompt in 12-15 minutes: requirements, estimates, API, data model, architecture, deep dive, trade-offs.
- Say what is candidate-reported versus inferred. Interview credibility depends on not overstating public evidence.
- For every design, explain one consistency boundary, one failure mode, one scaling bottleneck, and one production metric.

---
## Interview Question Bank

| Category | Question | Answer preview | References |
|---|---|---|---|
| Interview evidence | What does public evidence suggest about the iFood system design round? | Candidate reports describe a live scenario, two interviewers challenging decisions, and pressure to justify service boundaries, data consistency, messaging, scalability, and operational trade-offs. Treat this as a conversational architecture review, not a whiteboard-only exercise. | [iFood backend interview reports](https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm), [iFood process synthesis](https://entrevia.app/pt/entrevistas/ifood) |
| Interview evidence | Which iFood system design question is specifically reported publicly? | A public report asks for the architecture and API contracts of a restaurant-rating microservice: list reviews, expose restaurant average, and create a review from a delivered order. Strong answers cover endpoints, validation, event ingestion, aggregate consistency, cache, pagination, scale, and failure modes. | [Restaurant-rating question report](https://www.glassdoor.com.br/Entrevista/Desenhe-a-arquitetura-e-os-contratos-de-API-do-microsservi%C3%A7o-de-avalia%C3%A7%C3%B5es-contemplando-listagem-de-avalia%C3%A7%C3%B5es-m%C3%A9dia-do-r-QTN_9045417.htm) |
| Framework | How should you structure a senior system design answer? | Clarify actors and scale, define functional and nonfunctional requirements, sketch APIs and core entities, design the write path and read path, then deep-dive consistency, failure, scaling, and observability. Make trade-offs explicit as you draw. | [Uber design interview guidance](https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/), [DoorDash interview preparation](https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/) |
| Ordering core | Design the end-to-end food delivery ordering system. | Separate discovery, checkout, order state machine, restaurant acceptance, dispatch, payment, tracking, notification, and settlement. Keep order state authoritative, use events for integration, and design read paths for customer, restaurant, and courier views. | [iFood connection architecture](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835), [AWS iFood event-driven modernization](https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/) |
| Ordering core | How do you model the order state machine? | Define states such as created, payment pending, placed, accepted, preparing, ready, courier assigned, picked up, delivered, cancelled, and refunded. Reject illegal transitions in one authoritative service and emit immutable events after committed state changes. | [iFood Gateway Core state machine](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835) |
| Ordering core | What happens when a restaurant does not accept an order? | Start an acceptance timeout after order placement, notify through the restaurant channel, use fallback contact or cancellation policy, and keep retry/fallback state visible. Do not silently let the customer wait. | [iFood connection architecture](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835) |
| Discovery | Design nearby restaurant search. | Pre-filter candidates by geospatial cell or distance, opening hours, delivery radius, availability, and fulfillment type; retrieve lexical and semantic matches; rank with relevance, ETA, price, quality, and personalization. Cache short-lived results and invalidate availability quickly. | [Uber Delivery Search platform](https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/), [iFood PostgreSQL search](https://www.postgresql.eu/events/pgconfeu2019/schedule/session/2795-building-ifoods-content-search-platform-with-postgresql/) |
| Discovery | Design the Uber Eats-style home feed. | Treat feed as a read composition problem: candidate generation, ranking, diversity, inventory filtering, promotion modules, and presentation hydration. Use short-TTL caches for stable pieces, but keep availability and delivery promises fresh. | [Uber delivery search](https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/), [Uber Eats recommendations](https://www.uber.com/us/en/blog/uber-eats-recommending-marketplace/) |
| Discovery | How do you keep restaurant availability fresh in search? | Availability changes are high-churn operational facts. Emit menu/store status events, update a low-latency availability index or cache, use short TTLs for derived views, and filter closed or unavailable candidates before expensive ranking. | [iFood order-notification scale](https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood), [Uber delivery search](https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/) |
| Dispatch | Design courier-order assignment. | Candidate generation selects nearby eligible couriers, prediction services estimate pickup time, travel time, acceptance probability, and delivery impact, then an assignment or optimization layer chooses single or batched matches under fairness and latency constraints. | [DoorDash DeepRed](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/), [DoorDash next-generation dispatch](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/) |
| Dispatch | When should you dispatch a courier? | Dispatching too early increases courier idle time; too late increases customer wait. Use predicted food-ready time, courier travel time, acceptance probability, and preparation uncertainty to minimize total delivery cost rather than assigning immediately. | [DoorDash dispatch timing research](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/), [DoorDash DeepRed](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/) |
| Dispatch | How does order batching change dispatch? | Batching can reduce courier cost and increase throughput, but creates coupling: one delayed pickup can hurt two customers. Model pickup order, travel order, preparation uncertainty, customer impact, and courier feasibility as an optimization problem with real-time constraints. | [DoorDash next-generation dispatch](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/), [DoorDash reinforcement learning dispatch](https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/) |
| ETA | How do you compute delivery ETA? | ETA is a pipeline: food preparation prediction, restaurant wait, courier assignment and travel, pickup, delivery travel, and dropoff. Use routing data plus machine-learning corrections, expose confidence ranges internally, and update continuously as events arrive. | [Uber DeepETA](https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/), [DoorDash dispatch ML](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/) |
| ETA | What matters more in ETA: correctness or latency? | Both, but their roles differ. Initial checkout ETA must be fast and conservative enough to set expectations; in-flight ETA can spend more computation and improve with observed events. Define staleness and decision latency for each consumer. | [Uber DeepETA](https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/) |
| Real-time | Design live courier tracking. | Couriers publish location updates through a mobile ingestion path; validate, throttle, and store latest position in a low-latency spatial or key-value store; fan out filtered updates through WebSocket or push channels to authorized consumers. Persist useful events asynchronously. | [DoorDash real-time tracking interview reports](https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm), [Redis geospatial](https://redis.io/docs/latest/develop/data-types/geospatial/) |
| Real-time | WebSocket vs polling for customer tracking? | WebSockets reduce repeated request overhead and support push updates, but require connection state, scaling, heartbeat, and reconnection design. Polling is simpler and horizontally stateless but increases latency and load. Use push notification as a degraded/offline fallback. | [WebSocket RFC](https://datatracker.ietf.org/doc/html/rfc6455), [Firebase Cloud Messaging](https://firebase.google.com/docs/cloud-messaging) |
| Notifications | Design order-status notifications. | Consume order state events, select channels by urgency and user preference, deduplicate notifications, localize and personalize content, respect quiet hours, and monitor delivery latency and failure by provider. Notification is a projection, not the order authority. | [iFood order event architecture](https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood), [Amazon SNS](https://docs.aws.amazon.com/sns/latest/dg/welcome.html) |
| Payments | How prevent duplicate orders from double-tap or retries? | Require a client-generated idempotency key, enforce uniqueness atomically in the order service, make payment authorization idempotent, return the original order for repeated keys, and never rely on UI debounce as the only defense. | [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests), [DoorDash payment/idempotency interview reports](https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm) |
| Payments | Design courier payout calculation. | Treat delivery events as facts, normalize them into assignments and completion records, deduplicate by event ID, calculate payout rules by time window and market, produce an immutable ledger, and expose corrections as compensating entries rather than mutations. | [DoorDash payout interview reports](https://www.glassdoor.com/Interview/DoorDash-Software-Engineer-Interview-Questions-EI_IE813138.0,8_KO9,27.htm), [DoorDash feature platform](https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/) |
| Payments | How handle cancellation and refund consistency? | Cancellation is a business state transition, not just a payment reversal. Evaluate order state, restaurant preparation, courier assignment, customer policy, and payment authorization/capture status. Execute payment compensation through idempotent commands and reconcile asynchronously. | [AWS iFood financial middleware](https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/), [Stripe payment lifecycle](https://docs.stripe.com/payments/paymentintents/lifecycle) |
| Scale | How handle a dinner-time traffic spike? | Scale stateless read paths horizontally, cache stable discovery data, protect checkout write throughput, use queues for downstream work, degrade nonessential recommendations, and preserve payment/order correctness. Measure p95/p99 and backlog, not only CPU. | [iFood Kubernetes scale migration](https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f), [iFood 1M RPM order events](https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood) |
| Scale | How shard or partition a food delivery platform? | Geography is the natural first boundary: city, region, or spatial cell. Partition courier assignment and dispatch state by region; keep user and order identities globally addressable; avoid cross-region synchronous calls in the hot path. | [Uber H3](https://www.uber.com/us/en/blog/h3/), [DoorDash dispatch sharding](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/) |
| Reliability | What happens if restaurant connectivity is degraded? | The platform cannot depend on perfect merchant connectivity. Use asynchronous event delivery, retry and polling fallbacks, circuit breakers, staleness signals, timeout policies, and clear customer-visible degradation rather than treating missing acknowledgments as success. | [iFood connection architecture](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835) |
| Reliability | What happens if dispatch falls behind? | Treat matching backlog as a production SLO problem. Measure time-to-assign and assignment queue depth, scale compute, simplify expensive optimization under load, prioritize at-risk orders, and fall back to bounded greedy assignment if needed. | [DoorDash next-generation dispatch](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/) |
| Observability | Which metrics prove the platform is healthy? | Business funnel: checkout success, restaurant acceptance time, cancellation rate, time-to-assign, pickup wait, delivery ETA error, completion rate. Technical: p99 latency, saturation, consumer lag, dispatch solver latency, cache hit rate, payment failure, provider errors. | [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/), [DoorDash dispatch metrics](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/) |
| Experimentation | How safely test a new dispatch or ranking algorithm? | Use offline replay and simulation first, then shadow mode, then small controlled experiments by region or cohort. Guardrail metrics include cancellations, lateness, courier utilization, customer conversion, fairness, latency, and solver cost. | [DoorDash experiment interaction effects](https://careersatdoordash.com/blog/the-4-principles-doordash-used-to-increase-its-logistics-experiment-capacity-by-1000/), [DoorDash OWA-RL](https://careersatdoordash.com/blog/aligning-dispatch-to-reality-using-reinforcement-learning-to-adapt-real-time-objective-weight/) |
| Abuse and integrity | How design fraud and abuse controls without blocking good users? | Use layered risk evaluation: real-time features for checkout and payment decisions, asynchronous deeper analysis, adaptive friction, manual review for edge cases, and feedback loops for model quality. Optimize both fraud loss and false-positive customer impact. | [iFood fraud feature platform](https://medium.com/ifood-tech/como-o-ifood-aprimorou-a-gest%C3%A3o-de-features-para-combater-a-fraude-4d378cfe796f), [DoorDash feature store](https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/) |
| Multi-region | How evolve toward multi-region resilience? | Start with regional failure isolation by geography and cell-based routing. Keep hot-path dependencies local, replicate critical read data, use asynchronous cross-region replication where acceptable, and explicitly define whether orders can move regions mid-flight. | [AWS reliability pillar](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html), [Uber H3](https://www.uber.com/us/en/blog/h3/) |

---

## Evidence Map

### Confidence levels

| Label | Meaning |
|---|---|
| Reported | A candidate report or public interview aggregation mentions the question or round shape. It may be biased or outdated. |
| Official process | Company-published interview guidance or job requirements. |
| Engineering-derived | Not necessarily asked verbatim, but strongly relevant because the company publicly operates this architecture. |

### Company-specific synthesis

| Company | Strongest public signals | Best preparation emphasis |
|---|---|---|
| iFood | Reported live architecture review, database and distributed-system depth, restaurant-rating microservice report, public event-driven and Kubernetes architecture. | Justify service boundaries, consistency, messaging, scale, failure handling, and production metrics. |
| Uber Eats | Reported search/feed/geo questions; official H3, DeepETA, search, ranking, and real-time analytics publications. | Geo indexing, retrieval, ranking, latency, ETA, caching, freshness, and experimentation. |
| DoorDash | Reported dispatch, tracking, payment/idempotency, practical coding/working sessions; official dispatch and feature-store publications. | Marketplace optimization, batching, real-time operations, simulation, idempotency, and safe rollout. |

Use the company evidence as transfer learning. Do not assume iFood will ask a DoorDash-specific prompt, but the same marketplace primitives recur.

## Study System

### 7-day plan

| Day | Focus | Output |
|---|---|---|
| 1 | Ordering core and state machine | Draw end-to-end flow from memory |
| 2 | Search, feed, geo, availability | Explain pre-filtering, indexing, ranking, freshness |
| 3 | Dispatch and batching | Explain candidates, predictions, optimization, fallback |
| 4 | ETA and real-time tracking | Draw data path and update loop |
| 5 | Payments, payouts, refunds, idempotency | Explain duplicate protection and compensation |
| 6 | Scaling, reliability, observability | Prepare dinner-spike and degraded-mode stories |
| 7 | Mock interview | 45-minute full design with strict timeboxing |

### Practice scoring rubric

Score each answer from 0-2 on:

- requirement clarification
- API/data-model precision
- consistency and idempotency
- failure handling
- scalability reasoning
- operational observability
- trade-off quality
- communication structure

A total below 12/16 means redo the scenario after reviewing the relevant section.

## Food Delivery Design Framework

### Step 1: clarify the marketplace role

Food delivery is a three-sided marketplace:

```mermaid
flowchart LR
    Customer[Customer] -->|demand| Platform
    Restaurant[Restaurant] -->|supply: food| Platform
    Courier[Courier] -->|supply: logistics| Platform
    Platform -->|order + ETA| Customer
    Platform -->|order ticket| Restaurant
    Platform -->|assignment| Courier
```

Ask:

- Are we designing customer ordering, restaurant operations, courier logistics, payment, or the entire platform?
- Which market/city scale? Peak orders per second? Couriers online? Restaurants?
- Which latency and consistency requirements are strict?
- Is this mobile-first? What offline/degraded behavior matters?

### Step 2: state nonfunctional requirements

A strong baseline:

- checkout p95 under a few hundred milliseconds excluding payment-provider variance
- order state transitions correct under retries and duplicate events
- search/feed available even if personalization is degraded
- dispatch decisions in seconds, with bounded solver latency
- location tracking updated every few seconds while active
- payment and payout operations auditable and idempotent
- observable business funnel and technical health

### Step 3: draw write path before read path

The write path protects correctness:

```text
checkout -> authorize payment -> create order -> place with restaurant
       -> accept/prepare -> assign courier -> pickup -> deliver -> settle
```

Read paths can be specialized:

- customer order status projection
- restaurant active-order projection
- courier assignment projection
- search/discovery index
- analytics and ML feature pipelines

## Domain Model and Order State Machine

### Core entities

| Entity | Important fields |
|---|---|
| Customer | identity, addresses, payment instruments, preferences |
| Restaurant | location, hours, menu, capacity, preparation profile, status |
| Courier | location, vehicle type, availability, active assignments |
| Order | customer, restaurant, items, price, state, timestamps, cancellation policy |
| Assignment | order or batch, courier, state, timestamps, route constraints |
| Payment | authorization, capture, refund, provider references, ledger entries |
| Payout | courier ledger entries, adjustments, settlement period |

### State machine

```mermaid
stateDiagram-v2
    [*] --> Created
    Created --> PaymentPending
    PaymentPending --> Placed: authorized
    PaymentPending --> Cancelled: payment failed
    Placed --> Accepted: restaurant accepts
    Placed --> Cancelled: timeout or rejection
    Accepted --> Preparing
    Preparing --> ReadyForPickup
    ReadyForPickup --> CourierAssigned
    CourierAssigned --> PickedUp
    PickedUp --> Delivered
    Accepted --> Cancelled: policy-dependent
    Preparing --> Cancelled: exceptional compensation
    CourierAssigned --> Cancelled: exceptional compensation
    Delivered --> Refunded: partial or full
```

Senior-level points:

- The exact state names matter less than explicit ownership and legal transitions.
- Events are facts after committed transitions, not commands that bypass validation.
- Cancellation and refund are compensating workflows, not simple boolean flags.
- Batching may require assignment states that span multiple orders.

## End-to-End Ordering Architecture

```mermaid
flowchart LR
    C[Customer app] --> GW[API gateway/BFF]
    R[Restaurant app/device] --> GW
    D[Courier app] --> GW
    GW --> DIS[Discovery/read APIs]
    GW --> ORD[Order service]
    GW --> PAY[Payment service]
    GW --> DSP[Dispatch service]
    ORD --> DB[(Order database)]
    PAY --> PDB[(Payment ledger)]
    ORD --> BUS[[Event bus]]
    PAY --> BUS
    DSP --> BUS
    BUS --> PROJ[Read projections]
    BUS --> NT[Notification workers]
    BUS --> AN[Analytics/ML pipelines]
    DSP --> GEO[Geo/location index]
    DSP --> ETA[ETA/ML services]
    PROJ --> CACHE[(Low-latency cache/read store)]
```

### Key boundary decisions

| Boundary | Why separate? | Main risk |
|---|---|---|
| Order vs Payment | Order state and money movement have different consistency and provider-integration concerns. | distributed transaction complexity |
| Order vs Dispatch | Assignment has optimization, location, and courier-state concerns. | circular dependency if dispatch commands order state directly |
| Write model vs read projection | Reads need denormalization, search, caching, and latency. | stale or inconsistent user-facing projections |
| Notification vs order | Notification is fan-out and provider integration. | duplicate or misleading notifications |

## Restaurant Search, Home Feed, and Availability

### Retrieval architecture

A production retrieval path usually has stages:

1. **Hard filters:** geography, open/closed, delivery radius, fulfillment type, catalog availability.
2. **Candidate retrieval:** lexical inverted index and/or vector nearest-neighbor retrieval.
3. **Ranking:** relevance, conversion, quality, price, ETA, personalization, diversity.
4. **Business logic:** promotions, ads, operational constraints, fairness, experimentation.
5. **Hydration/presentation:** menu snippets, images, badges, delivery fee, final ETA.

Uber's delivery-search publication is useful because it separates query/document embedding generation, versioned offline artifacts, vector indexes, lexical fields, boolean pre-filters, approximate-nearest-neighbor tuning, and micro-ranking. The interview takeaway: semantic search is a serving system, not just a model.

### Geospatial indexing

Use H3 or equivalent spatial cells as a canonical interview reference:

- index restaurant and courier locations into cells
- query neighboring rings for nearby candidates
- choose resolution based on density and delivery radius
- combine spatial filtering with exact distance/travel-time refinement

H3 is not a complete search architecture. It is a partitioning and indexing primitive.

### Feed design

The home feed differs from search:

- search has explicit intent
- feed needs candidate generation and ranking without a query
- feed must balance relevance, diversity, conversion, delivery time, promotions, and supply health
- availability and ETA must remain fresh even if personalization is cached

## Dispatch, Courier Assignment, and ETA

### Dispatch pipeline

```mermaid
flowchart TB
    O[New or updated orders] --> CG[Candidate generation]
    C[Available couriers] --> CG
    CG --> PRED[Prediction layer]
    PRED --> OPT[Assignment optimization]
    OPT --> OFFER[Courier offer/assignment]
    OFFER --> MON[Monitoring and reoptimization]
    PRED --> Fstore[Feature store / real-time state]
    GEO[Spatial index] --> CG
```

### Decision variables

- predicted food-ready time
- courier travel time to restaurant
- courier acceptance probability
- wait time at restaurant
- delivery travel time
- batching compatibility
- courier utilization and fairness
- customer lateness cost

### Why not simple nearest courier?

Nearest courier ignores preparation time, direction, batching, acceptance behavior, vehicle type, order value, and downstream marketplace effects. Greedy assignment can be a fallback, but mature dispatch usually uses prediction plus optimization or learning-based policies.

### ETA architecture

ETA should be treated as a versioned data product:

- inputs: distance, route, historical travel, restaurant preparation, time-of-day, courier state
- outputs: point estimate plus uncertainty or range internally
- consumers: checkout promise, dispatch optimization, customer tracking, support automation
- feedback: observed actual events train and evaluate future predictions

## Real-Time Tracking and Notifications

### Location pipeline

```text
courier app -> location ingestion -> validation/throttle
            -> latest-position store -> tracking fan-out
            -> event stream -> ETA updates + analytics
```

Important decisions:

- update frequency adaptive to movement and battery
- privacy and authorization for who can view location
- interpolation and stale-location indicators
- reconnection and missed-update recovery
- WebSocket connection sharding and heartbeat
- push notification fallback for background/offline customers

### Notification consistency

Do not make notification delivery part of the order-state transaction. Emit committed state events, then a notification service deduplicates and fans out. Track provider errors and end-to-end delay. If notifications fail, order state still must be correct in the app/API.

## Payments, Payouts, Refunds, and Idempotency

### Duplicate order defense

```mermaid
sequenceDiagram
    participant App
    participant OrderAPI
    participant DB
    participant Payment
    App->>OrderAPI: POST /orders + Idempotency-Key
    OrderAPI->>DB: insert unique idempotency record
    alt first attempt
        OrderAPI->>Payment: authorize idempotently
        Payment-->>OrderAPI: authorization result
        OrderAPI-->>App: order created
    else retry with same key
        OrderAPI->>DB: load original result
        OrderAPI-->>App: original order response
    end
```

### Payout design principles

- source events immutable and deduplicated
- payout calculations deterministic and replayable
- ledger entries immutable; corrections are compensating entries
- market-specific rules versioned by effective time
- disputes/audits traceable to source events
- settlement batch and real-time balance projection separated

## Scaling, Reliability, and Observability

### Bottleneck ladder

| Layer | Typical bottleneck | Control |
|---|---|---|
| Edge/BFF | connection count, payload hydration, auth overhead | horizontal scale, caching, compression, rate limits |
| Search/feed | retrieval latency, index size, ranking cost | pre-filters, quantization, short TTL cache, degraded ranking |
| Checkout write | database contention, payment latency | idempotency, bounded concurrency, async downstream work |
| Event pipeline | backlog, hot partitions, poison messages | partitioning by aggregate/region, lag alerts, DLQ, replay |
| Dispatch | solver latency, candidate explosion | regional shards, bounded candidates, simplified fallback |
| Database | write hotspots, connection exhaustion | schema/index design, partitioning, pool tuning, read replicas |

### Degradation strategy

Preserve, in order:

1. payment/order correctness
2. active order tracking and support visibility
3. restaurant and courier operations
4. new checkout availability
5. personalized search/feed quality
6. nonessential analytics and recommendations

Never silently sacrifice money correctness to preserve throughput.

### Incident metrics

- checkout conversion and failure rate
- payment authorization/capture mismatch
- restaurant acceptance latency
- time-to-assign couriers
- pickup wait and delivery lateness
- cancellation/refund rate and reason
- event lag and projection freshness
- tracking staleness
- p95/p99 API and solver latency

## Company-Specific Practice Prompts

### iFood practice set

1. Design the restaurant-rating microservice reported publicly.
2. Design restaurant order notification and acceptance under unreliable merchant connectivity.
3. Design order event processing at very high request volume.
4. Modernize a financial middleware monolith into event-driven services without losing auditability.
5. Design PostgreSQL-backed restaurant/menu search with geo filters and high TPS.

### Uber Eats practice set

1. Design food search across stores, dishes, and grocery items.
2. Design the home feed under strict latency and freshness constraints.
3. Design geo indexing for restaurants, customers, and couriers.
4. Design ETA prediction and continuous updates.
5. Design real-time analytics for marketplace supply/demand.

### DoorDash practice set

1. Design courier-order matching with batching.
2. Decide when to dispatch a courier using predicted ready time.
3. Design live courier tracking and customer updates.
4. Design duplicate-safe checkout, cancellation, refund, and payout.
5. Evolve dispatch from a monolithic greedy implementation to a scalable optimization platform.

## References

- [iFood backend interview reports](https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm)
- [iFood restaurant-rating question report](https://www.glassdoor.com.br/Entrevista/Desenhe-a-arquitetura-e-os-contratos-de-API-do-microsservi%C3%A7o-de-avalia%C3%A7%C3%B5es-contemplando-listagem-de-avalia%C3%A7%C3%B5es-m%C3%A9dia-do-r-QTN_9045417.htm)
- [iFood restaurant connection architecture](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835)
- [iFood connection-order events at scale](https://www.gridgain.com/resources/summit/what-we-learned-supporting-1m-rpm-10-ms-latency-using-apache-ignite-ifood)
- [AWS: iFood event-driven financial middleware](https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/)
- [iFood Kubernetes scale migration](https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f)
- [iFood PostgreSQL search](https://www.postgresql.eu/events/pgconfeu2019/schedule/session/2795-building-ifoods-content-search-platform-with-postgresql/)
- [Uber H3](https://www.uber.com/us/en/blog/h3/)
- [Uber DeepETA](https://www.uber.com/us/en/blog/deepeta-how-uber-predicts-arrival-times/)
- [Uber delivery search platform](https://www.uber.com/us/en/blog/evolution-and-scale-of-ubers-delivery-search-platform/)
- [Uber Eats query understanding](https://www.uber.com/us/en/blog/uber-eats-query-understanding/)
- [DoorDash technical interview preparation](https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/)
- [DoorDash DeepRed dispatch](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/)
- [DoorDash next-generation dispatch](https://careersatdoordash.com/blog/how-doordash-built-a-next-generation-real-time-dispatch-platform/)
- [DoorDash dispatch timing](https://careersatdoordash.com/blog/using-ml-and-optimization-to-solve-doordashs-dispatch-problem/)
- [DoorDash feature store](https://careersatdoordash.com/blog/building-a-gigascale-ml-feature-store-with-redis/)
- [DoorDash experiment interaction effects](https://careersatdoordash.com/blog/the-4-principles-doordash-used-to-increase-its-logistics-experiment-capacity-by-1000/)
- [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests)
- [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/)
