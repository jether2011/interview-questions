# Food Delivery Technical Interviews

## Table of Contents
- [Interview Question Bank](#interview-question-bank)
1. [Evidence Map](#evidence-map)
2. [Study System](#study-system)
3. [Backend and Language Fundamentals](#backend-and-language-fundamentals)
4. [Databases and Data Modeling](#databases-and-data-modeling)
5. [Messaging and Event-Driven Architecture](#messaging-and-event-driven-architecture)
6. [Distributed Systems and Resilience](#distributed-systems-and-resilience)
7. [Cloud, Kubernetes, and Observability](#cloud-kubernetes-and-observability)
8. [API Design and Security](#api-design-and-security)
9. [Project Deep-Dive Preparation](#project-deep-dive-preparation)
10. [References](#references)

---

Interactive Archify diagram: [Food Delivery Platform](diagrams/system-design-lab-food-delivery-platform.html)

## How to Use This File

- Use **Practice** mode first: answer aloud for 60-90 seconds before revealing the preview.
- Treat the category labels as retrieval cues. Rotate categories instead of studying one category until boredom.
- For every answer, add one production failure mode and one measurable signal.
- Mark a question complete only when you can answer without reading and explain one trade-off.

---
## Interview Question Bank

> Evidence labels in the detailed sections distinguish candidate-reported questions from topics inferred through official job posts and engineering publications. Do not claim that an inferred topic was asked verbatim.

| Category | Question | Answer preview | References |
|---|---|---|---|
| Interview evidence | What does public evidence suggest about iFood backend interviews? | Candidates report variations of recruiter screening, technical depth, coding or HackerRank-style assessment, architecture/system design, and culture fit. Senior loops emphasize justification of trade-offs more than a single correct diagram. | [iFood backend interview reports](https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm), [iFood process synthesis](https://entrevia.app/pt/entrevistas/ifood) |
| Interview evidence | Which topics are explicit in iFood senior backend job posts? | Public posts emphasize object-oriented and functional programming, automated tests, distributed systems, security, relational and NoSQL databases, data modeling, queues and topics, Java, Kotlin or Rust, AWS, scalability, Linux, infrastructure as code, Kubernetes, Docker, and production analysis. | [iFood senior backend job post](https://job-boards.greenhouse.io/ifoodcarreiras/jobs/8892993002) |
| Backend | Java vs Kotlin for high-throughput backend services? | Both run on the JVM and share the ecosystem. Kotlin reduces boilerplate and gives null-safety plus coroutines; Java has a larger legacy base and explicit syntax. Choose based on team fluency, libraries, latency, memory, and operability rather than language fashion. | [iFood Rust and JVM trade-offs](https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e), [Kotlin docs](https://kotlinlang.org/docs/home.html) |
| Backend | Why do null safety and immutability matter in production services? | They move entire classes of defects from runtime surprises to compile-time or local reasoning. In concurrent and event-driven services, immutable events and explicit nullability reduce hidden coupling, race conditions, and defensive null checks. | [Kotlin null safety](https://kotlinlang.org/docs/null-safety.html), [Java immutable objects](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html) |
| Backend | How design automated tests for a distributed service? | Use fast unit tests for domain rules, integration tests for database and broker contracts, consumer-driven or schema contract tests at service boundaries, and a small number of end-to-end smoke tests. Test behavior and failure handling, not implementation details. | [Test pyramid](https://martinfowler.com/articles/practical-test-pyramid.html), [Schema Registry](https://docs.confluent.io/platform/current/schema-registry/index.html) |
| Data | SQL vs NoSQL in a food delivery backend? | Choose by access pattern and consistency requirement. Orders, payments, and ledger-like state usually need relational transactions; high-volume lookups, sessions, carts, and projections may fit key-value or document stores. Do not choose NoSQL only for scale. | [PostgreSQL](https://www.postgresql.org/docs/current/tutorial-transactions.html), [DynamoDB best practices](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html) |
| Data | How model order and payment data? | Keep the authoritative write model normalized enough to protect invariants: order, items, status transitions, payment authorization, capture, refund, and audit events. Build denormalized read projections for search, history, and customer-facing queries. | [iFood CQRS transaction history](https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a) |
| Data | How choose indexes for high-volume queries? | Start from the exact query shape: equality predicates first, range or sort columns later, high selectivity, and covering columns only when worth the write cost. Validate with execution plans and production-like cardinality rather than guessing. | [PostgreSQL indexes](https://www.postgresql.org/docs/current/indexes.html), [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) |
| Data | Why do isolation levels matter in order placement? | Isolation defines which concurrent anomalies are possible. Inventory, payment, and state-transition writes need explicit transactional boundaries, unique constraints, optimistic or pessimistic concurrency control, and retry handling for serialization or deadlock failures. | [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html) |
| Data | What causes database connection pool exhaustion? | Slow queries, missing timeouts, synchronous downstream calls while holding connections, oversized transactions, or too-small pools. Fix by bounding concurrency, setting timeouts, shortening transactions, tuning pool size, and measuring wait time and active connections. | [HikariCP](https://github.com/brettwooldridge/HikariCP) |
| Messaging | SQS vs SNS vs Kafka? | SNS fans notifications out to subscribers, SQS is a pull queue for competing consumers, and Kafka is a durable partitioned event log with replay and consumer groups. Use the simplest primitive that matches ordering, replay, fan-out, throughput, and operational needs. | [AWS SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html), [AWS SNS](https://docs.aws.amazon.com/sns/latest/dg/welcome.html), [Kafka design](https://kafka.apache.org/documentation/#design) |
| Messaging | Why assume at-least-once delivery? | Brokers can redeliver after consumer failure, timeout, retry, or rebalance. Even when the transport offers stronger semantics, business effects can still duplicate across boundaries, so consumers need idempotency keys, deduplication, or transactional state transitions. | [Kafka semantics](https://kafka.apache.org/documentation/#semantics), [SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) |
| Messaging | How implement an idempotent consumer? | Give each event a stable ID, atomically record processing state or apply a unique constraint, make state transitions conditional, and only then acknowledge the message. Store enough audit data to replay or repair without double effects. | [Kafka semantics](https://kafka.apache.org/documentation/#semantics), [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests) |
| Messaging | How handle event ordering? | Do not assume global ordering. Kafka preserves order within a partition, so key related events by aggregate ID when needed. Use sequence numbers, version checks, state machines, or reorder buffers when ordering matters. | [Kafka design](https://kafka.apache.org/documentation/#design), [iFood order state machine](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835) |
| Messaging | What do you do when a consumer falls behind? | Measure lag, scale consumer partitions or instances, reduce per-message work, batch downstream operations, apply backpressure, and use replay or catch-up mode deliberately. If poison messages block progress, isolate them in a DLQ with observability. | [Kafka consumer lag](https://kafka.apache.org/documentation/#consumerconfigs), [SQS DLQ](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html) |
| Messaging | How evolve event schemas safely? | Use a schema registry or explicit contract, prefer additive backward-compatible changes, version breaking changes, keep consumer tolerance for unknown fields, and coordinate rollout order: producer compatibility first, then consumers, or the reverse depending on compatibility direction. | [Schema Registry compatibility](https://docs.confluent.io/platform/current/schema-registry/avro.html) |
| Distributed systems | Synchronous vs asynchronous service communication? | Synchronous calls are simple and immediate but propagate latency and failures; asynchronous events decouple availability and absorb spikes but add ordering, duplication, schema, and observability complexity. Choose per consistency and user-facing latency requirements. | [AWS iFood event-driven modernization](https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/) |
| Distributed systems | How combine timeouts, retries, and circuit breakers? | Every network call needs a deadline. Retry only idempotent operations with exponential backoff and jitter, and cap total retry time below the caller deadline. Circuit breakers stop cascading failure when a dependency is unhealthy; bulkheads isolate resource pools. | [AWS reliability pillar](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html), [Resilience4j](https://resilience4j.readme.io/docs) |
| Distributed systems | How handle distributed race conditions? | First identify the invariant. Then use a single-writer boundary, database constraints, conditional updates, optimistic locking, idempotency keys, or a state machine. Locks across services are a last resort because they add availability and deadlock risk. | [PostgreSQL concurrency control](https://www.postgresql.org/docs/current/mvcc.html) |
| Distributed systems | Strong vs eventual consistency in food delivery? | Money, order state transitions, inventory reservation, and assignment commitments need strong local consistency. Search, ratings aggregates, analytics, recommendations, and customer-facing projections can often tolerate bounded staleness if freshness is measured. | [CAP theorem paper](https://www.comp.nus.edu.sg/~gilbert/pubs/BrewersConjecture-SigAct.pdf), [iFood CQRS transaction history](https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a) |
| Cloud and runtime | Horizontal vs vertical scaling in practice? | Horizontal scaling increases fault tolerance and capacity but requires statelessness and distributed-state handling. Vertical scaling can be pragmatic for hot legacy services or memory-bound workloads. iFood public engineering posts describe using both when horizontal scaling alone did not solve performance. | [iFood Rust trade-offs](https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e), [AWS reliability pillar](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html) |
| Cloud and runtime | Readiness vs liveness probes in Kubernetes? | Readiness controls whether a pod receives traffic; liveness controls whether Kubernetes restarts it. A slow dependency should usually affect readiness, not liveness. Incorrect probes turn partial degradation into restart loops or blackhole traffic. | [Kubernetes probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/) |
| Cloud and runtime | How autoscale event-driven services? | Use CPU or memory as a baseline, but scale workers on backlog or lag when throughput is queue-bound. Keep max replicas bounded, protect downstream databases, and test scale-down behavior so in-flight messages are not dropped. | [Kubernetes HPA](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/), [iFood Kubernetes scale migration](https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f) |
| Observability | What belongs in production observability? | RED or USE metrics per service, consumer lag, latency percentiles, saturation, error rate, distributed traces with correlation IDs, structured logs, business-level order funnel metrics, dashboards, and SLO-burn alerts. Logging alone is not observability. | [Google SRE monitoring](https://sre.google/sre-book/monitoring-distributed-systems/), [OpenTelemetry](https://opentelemetry.io/docs/) |
| API design | How design stable service API contracts? | Use explicit resource semantics, validation errors, pagination, consistent error shapes, idempotency keys for unsafe retries, backward-compatible evolution, version only for breaking changes, and contract tests. Timeouts and ownership must be part of the contract discussion. | [Microsoft REST API guidelines](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design), [OpenAPI](https://www.openapis.org/) |
| Security | What security topics matter in backend interviews? | Authentication proves identity; authorization proves permission. Protect tokens, validate input, scope service-to-service permissions, encrypt sensitive data, avoid leaking PII in logs, rate-limit abuse, and audit money-moving actions. | [OWASP API Security](https://owasp.org/API-Security/), [OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc6749) |
| Production depth | How prepare the project deep-dive question? | Choose one production system and explain context, scale, architecture, your personal decision, rejected alternatives, failure modes, metrics, incident learning, and what you would change now. Senior interviewers probe causality and ownership, not a polished story. | [Uber design and architecture interview guidance](https://www.uber.com/blog/how-to-rock-an-engineering-manager-interview/), [DoorDash interview preparation](https://careersatdoordash.com/blog/how-to-prepare-for-a-technical-interview/) |

---

## Evidence Map

### Candidate-reported evidence

| Evidence | Source type | What to extract |
|---|---|---|
| iFood candidates report recruiter screening, technical interview, system design, coding or HackerRank-style stages, database knowledge, and culture fit. | Public interview reports | Treat as a distribution of formats, not a guarantee. |
| A senior backend candidate reported SQS/messaging questions in the system design stage. | Public interview report | Prepare SQS, SNS, Kafka, retries, DLQ, ordering, and consumer lag. |
| A staff-level candidate reported questions about high-availability and high-scalability systems. | Public interview report | Prepare concrete availability math, failover, bottleneck analysis, and incident stories. |
| An iFood system design report describes a restaurant-rating microservice with listing, restaurant average, and creation after delivered orders. | Public interview report | Practice API contracts, asynchronous ingestion, aggregates, partitioning, cache, and consistency. |
| DoorDash candidates report practical implementation, dispatch, real-time tracking, payment flows, debugging, idempotency, and project deep dives. | Public interview reports | Use DoorDash as transfer practice for marketplace operations, even if your interview is iFood. |
| Uber candidates report Uber Eats search, homepage/feed, geo-indexing, caching, and high-scale design. | Public interview reports | Use Uber Eats as transfer practice for discovery, ranking, geo, and latency. |

### Official or engineering-derived evidence

| Evidence | Source type | What it means for study |
|---|---|---|
| iFood job posts list Java, Kotlin or Rust, AWS, Kubernetes, Docker, relational and NoSQL databases, queues/topics, testing, security, distributed systems, scalability, and production troubleshooting. | Official job posts | These are high-confidence concept areas even when not literal interview questions. |
| iFood uses asynchronous events, state machines, SQS/SNS, polling, fallback paths, and in-memory indexing in restaurant order delivery. | iFood/Movile engineering publication | Expect event-driven reasoning, at-least-once delivery, failure isolation, and operational fallback. |
| iFood modernized financial middleware toward event-driven microservices, DDD bounded contexts, BFF, EventBridge, and measurable availability/MTTR improvements. | AWS customer story | Know why decomposition helps and what it costs. |
| iFood search historically used PostgreSQL logical replication, full-text search, pg_trgm, PostGIS, range types, replicas, and load balancing for a geo-located high-TPS search API. | PostgreSQL conference abstract | Do not assume every search problem requires Elasticsearch; justify storage from access patterns. |
| Uber publishes H3, DeepETA, real-time geospatial analytics, and delivery search architecture. | Uber engineering | Use these as authoritative reference points for geo, ETA, and search trade-offs. |
| DoorDash publishes dispatch optimization, experimentation, simulation, feature stores, and distributed dispatch architecture. | DoorDash engineering | Use these for assignment timing, batching, marketplace optimization, and safe rollout. |

## Study System

Use evidence-based study techniques rather than passive reading.

| Technique | How to apply here |
|---|---|
| Active recall | Read only the question. Speak a complete answer before revealing the preview. |
| Spaced repetition | Review missed questions after 1 day, 3 days, and 7 days. The app Review mode is the queue. |
| Interleaving | Rotate data, messaging, cloud, API, and production-depth questions in one session. |
| Feynman explanation | Explain one answer as if to a junior engineer, then re-add the precise technical terms. |
| Concrete production anchor | Attach each concept to one real project you operated. Interviewers probe depth through follow-ups. |
| Error log | Keep a personal list of questions where your first answer missed a trade-off or failure mode. |

### Two-round preparation sequence

1. **Round 1, technical concepts:** start with data, messaging, distributed systems, cloud, and observability.
2. **Round 2, system design:** move to `food-delivery-system-design.md` and the System Design Lab food-delivery scenario.
3. **Final review:** answer mixed questions from both files without notes, then draw the food-delivery platform from memory.

## Backend and Language Fundamentals

### What interviewers are really testing

Senior backend interviews rarely reward syntax trivia. Language questions become production judgment questions:

- Can you choose Java, Kotlin, Rust, or another language using explicit trade-offs?
- Do you understand memory, concurrency, nullability, error handling, and operability?
- Can you write code that is testable, observable, and safe to evolve?
- Can you explain why a language or framework fits the team and workload?

iFood's public Rust adoption article is a useful model: the decision criteria were resilience, team productivity, learning curve, and efficient resource usage. That is stronger than saying a language is "fast" or "modern".

### High-quality answer shape

```text
Context: workload and constraints
Decision: technology chosen
Trade-offs: productivity, memory, latency, hiring, ecosystem, migration cost
Failure modes: what can go wrong in production
Measurement: latency, memory, CPU, errors, deploy/rollback behavior
```

## Databases and Data Modeling

### Decision order

1. Identify the write invariant.
2. Identify dominant reads.
3. Decide consistency and freshness.
4. Choose storage and indexes.
5. Decide what becomes an asynchronous projection.

Examples:

- **Order state:** strong local invariant, state machine, transactional writes.
- **Payment ledger:** strong consistency and auditability.
- **Order history/search:** asynchronous projection, optimized read schema, bounded staleness.
- **Restaurant rating average:** eventually consistent aggregate if a few seconds of lag is acceptable.
- **Courier latest location:** ephemeral high-write key-value or in-memory state, with durable events downstream.

### Common traps

| Trap | Better answer |
|---|---|
| “NoSQL because scale” | Name the access pattern, partition key, consistency requirement, and operational cost. |
| “Add an index” | Show predicate order, cardinality, write amplification, and execution-plan validation. |
| “Use a transaction everywhere” | Keep transactions short; do not hold them across network calls. |
| “Cache everything” | Define invalidation, staleness budget, hot-key behavior, and failure mode. |

## Messaging and Event-Driven Architecture

### Core mental model

Messaging is not only a performance optimization. It is a consistency, availability, and coupling decision.

- **Queue:** work distribution; one consumer group processes each item.
- **Topic or pub/sub:** fan-out notification to independent subscribers.
- **Event log:** durable ordered records that can be replayed by independent consumer groups.

### Production checklist

- Stable event ID and aggregate ID.
- Schema version and compatibility policy.
- Ordering requirement by key or aggregate.
- Idempotency and deduplication strategy.
- Retry count, backoff, visibility timeout, DLQ.
- Consumer lag and backlog alerts.
- Replay and disaster-recovery procedure.
- PII and data-retention constraints.

### iFood-specific anchor

Public iFood architecture material describes order events validated through a state machine, propagated through SNS, indexed for polling, and backed by fallback services. The senior-level insight is the combination: state machine plus fan-out plus polling plus circuit-breaker fallback. Do not reduce it to “we use queues”.

## Distributed Systems and Resilience

### Failure-first thinking

A strong answer starts from what fails:

- downstream service slow or unavailable
- duplicate event delivery
- out-of-order events
- partial writes
- clock skew
- consumer rebalance
- database failover and replication lag
- hot partition or hot key
- deployment regression

Then connect the control to the failure:

| Failure | Control |
|---|---|
| Slow dependency | timeout, bounded concurrency, circuit breaker, fallback |
| Duplicate event | idempotency key, unique constraint, conditional state transition |
| Retry storm | exponential backoff, jitter, retry budget, deadline |
| Backlog growth | autoscale consumers, batch work, shed load, backpressure |
| Partial write | transaction, outbox, reconciliation job |
| Split brain | leader election with quorum, fencing, single-writer discipline |

## Cloud, Kubernetes, and Observability

### Kubernetes production answers

- Readiness is traffic admission; liveness is process health.
- HPA must scale on the real bottleneck. Queue workers often need lag/backlog metrics, not only CPU.
- Resource requests affect scheduling; limits affect throttling and eviction behavior.
- Rolling deployments need backward-compatible schema and API changes.
- Autoscaling does not fix downstream saturation. Protect the database with bounded concurrency and backpressure.

### Observability answer frame

For a food-ordering service, measure at three levels:

1. **Infrastructure:** CPU, memory, pod restarts, network, disk, database connections.
2. **Service:** request rate, error rate, latency percentiles, dependency latency, saturation.
3. **Business:** checkout success, restaurant acceptance, dispatch assignment, delivery completion, cancellation, refund lag.

Alert on user impact or SLO burn. Use traces and correlation IDs to connect API calls and asynchronous event processing.

## API Design and Security

### Contract checklist

- Resource naming and ownership are clear.
- Unsafe operations accept an idempotency key or natural idempotency constraint.
- Errors are machine-readable and consistent.
- Pagination uses cursors when datasets are large or mutable.
- Versioning is reserved for breaking changes.
- Timeouts, rate limits, and payload limits are documented.
- Contract tests protect producer and consumer rollout.

### Security checklist

- Validate authorization at the service, not only the gateway.
- Use least-privilege service identities.
- Never log tokens, full payment data, or unnecessary PII.
- Protect webhooks with signatures and replay defenses.
- Rate-limit credential stuffing, card testing, and expensive public endpoints.
- Audit financial and administrative actions.

## Project Deep-Dive Preparation

Prepare one project using this compressed structure:

```text
1. Business problem and scale
2. Architecture before/after
3. Your personal decision, not the team's vague decision
4. Alternatives rejected and why
5. Production incident or bottleneck
6. Metrics before/after
7. What you would simplify now
```

Practice these follow-ups:

- Why did you choose that database?
- What consistency did users actually need?
- What happens when the broker is down?
- How did you know the bottleneck was the database?
- What was the rollback plan?
- Which metric proved success?
- What did you personally own?

## References

- [iFood Backend Software Engineer interview reports](https://www.glassdoor.com.br/Entrevista/iFood-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,31.htm)
- [iFood Senior Backend interview reports](https://www.glassdoor.com.br/Entrevista/iFood-Senior-Backend-Software-Engineer-Perguntas-entrevista-EI_IE1396166.0,5_KO6,38.htm)
- [iFood restaurant-rating interview question report](https://www.glassdoor.com.br/Entrevista/Desenhe-a-arquitetura-e-os-contratos-de-API-do-microsservi%C3%A7o-de-avalia%C3%A7%C3%B5es-contemplando-listagem-de-avalia%C3%A7%C3%B5es-m%C3%A9dia-do-r-QTN_9045417.htm)
- [iFood senior backend job post](https://job-boards.greenhouse.io/ifoodcarreiras/jobs/8892993002)
- [iFood Rust adoption and asynchronous service metrics](https://medium.com/ifood-tech/nossa-jornada-em-rust-d64d1975f05e)
- [iFood restaurant connection architecture](https://medium.com/movile-tech/conectando-60k-restaurantes-a-saga-arquitetural-do-ifood-7d1a42edd835)
- [AWS: iFood event-driven financial middleware](https://aws.amazon.com/blogs/industries/ifood-modernizes-its-financial-middleware-to-event-driven-architecture/)
- [iFood Kubernetes migration](https://medium.com/ifood-engineering/the-challenge-of-scale-nonstop-growth-with-kubernetes-and-helm-7a1b0ea2666f)
- [iFood transaction history CQRS](https://medium.com/ifood-tech/hist%C3%B3rico-de-transa%C3%A7%C3%B5es-das-escolhas-arquiteturais-ao-processo-de-constru%C3%A7%C3%A3o-71ebb0218d2a)
- [iFood content search with PostgreSQL](https://www.postgresql.eu/events/pgconfeu2019/schedule/session/2795-building-ifoods-content-search-platform-with-postgresql/)
- [Kafka documentation](https://kafka.apache.org/documentation/)
- [Amazon SQS documentation](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)
- [Kubernetes documentation](https://kubernetes.io/docs/home/)
- [Google SRE book](https://sre.google/sre-book/table-of-contents/)
