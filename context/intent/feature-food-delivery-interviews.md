# Feature: Food Delivery Company Interview Preparation

## What

Company-oriented interview preparation for food-delivery marketplaces, focused on iFood with transfer practice from public Uber Eats and DoorDash evidence.

The feature has two canonical modules:

1. **Food Delivery Technical Interviews** — backend concepts for technical rounds: JVM languages, testing, SQL/NoSQL modeling, transactions, messaging, distributed-system consistency, resilience, Kubernetes, observability, API contracts, security, and project deep dives.
2. **Food Delivery System Design** — marketplace architecture scenarios: order lifecycle, restaurant acceptance, geo search, home feed, courier dispatch, batching, ETA, real-time tracking, notifications, payments, payouts, refunds, reliability, experimentation, and multi-region evolution.

Both modules classify questions by category and separate evidence types:

- **Reported** — candidate-reported questions or process descriptions.
- **Official process** — company job posts or interview guidance.
- **Engineering-derived** — public architecture publications used as credible transfer evidence, not claimed as verbatim interview questions.

## Why

The user is preparing for iFood interviews with an initial technical-concepts round followed by system design. Public evidence is fragmented across interview reports, job posts, and engineering blogs. A useful preparation system needs to combine those sources without overstating certainty.

Food-delivery platforms are especially useful system-design practice because they combine:

- three-sided marketplace constraints
- strict money and order-state correctness
- geospatial indexing and freshness
- real-time courier operations
- event-driven integration at high scale
- ML-driven dispatch and ETA trade-offs
- degraded-mode operation when restaurants, couriers, payment providers, or search systems fail

## Acceptance Criteria

- [x] Categorized technical-concepts question bank for round one
- [x] Categorized system-design question bank for round two
- [x] Publicly reported iFood restaurant-rating microservice question included
- [x] iFood, Uber Eats, and DoorDash evidence distinguished by confidence/source type
- [x] Study techniques included: active recall, spaced repetition, interleaving, Feynman explanation, production anchors, and error logs
- [x] System Design Lab includes a progressive food-delivery marketplace scenario
- [x] Scenario-specific Archify artifact validated and linked from both canonical modules
- [x] Interactive app exposes the modules as a company interview-prep track with category grouping

## Content Sections

### 1. Technical Interview Evidence and Concepts

Coverage includes public iFood process evidence, job-post-derived topics, Java/Kotlin production trade-offs, automated tests, SQL/NoSQL selection, indexing, isolation, connection pools, SQS/SNS/Kafka, at-least-once delivery, idempotent consumers, ordering, schema evolution, timeouts/retries/circuit breakers, consistency boundaries, Kubernetes probes/autoscaling, observability, API contracts, security, and project deep dives.

### 2. System Design Framework

Coverage includes evidence confidence labels, a seven-day study plan, marketplace clarification, write/read separation, order state machines, end-to-end ordering, restaurant search and home feed, availability freshness, dispatch candidate generation and optimization, batching, ETA, real-time tracking, notifications, payment idempotency, payout ledgers, cancellation/refund compensation, scaling, sharding, reliability, experimentation, fraud controls, and multi-region evolution.

### 3. Interactive Visual Scenario

The System Design Lab scenario `food-delivery-platform` progressively introduces:

1. marketplace actors and scope
2. discovery reads and geo/search indexes
3. order and payment correctness
4. event-driven integration and projections
5. dispatch, ETA, and live tracking
6. peak operation, failure isolation, notifications, and observability

The validated Archify artifact is `diagrams/system-design-lab-food-delivery-platform.html`.

## Source Integrity

The material uses public evidence only. It does not claim that inferred topics were asked verbatim. Official company engineering publications are used as architecture evidence; candidate reports are treated as imperfect signals. This distinction is part of the learning design because senior interview answers must be credible and precise.

## Related

- [Project Intent](project-intent.md)
- [Feature: System Design](feature-system-design.md)
- [Feature: Messaging & EDA](feature-messaging.md)
- [Feature: Database & Caching](feature-database-caching.md)
- [Feature: Distributed Systems](feature-distributed-systems.md)

## Status

- **Created**: 2026-11-30
- **Status**: Active
- **Files**: `food-delivery-technical-interview.md`, `food-delivery-system-design.md`
