# Distributed Systems & Architecture

## Table of Contents
- [Interview Question Bank](#interview-question-bank)
1. [Fundamentals](#fundamentals)
2. [CAP, PACELC & Consistency Models](#cap-pacelc--consistency-models)
3. [Consensus Algorithms](#consensus-algorithms)
4. [Time & Ordering](#time--ordering)
5. [Fault Tolerance](#fault-tolerance)
6. [Idempotency](#idempotency)
7. [Distributed Transactions](#distributed-transactions)
8. [Data Structures for Distribution](#data-structures-for-distribution)
9. [Architectural Patterns](#architectural-patterns)

---

<!-- interview-bank-v1 -->
Interactive Archify diagram: [Distributed Consensus Flow](diagrams/distributed-consensus-flow.html)

## How to Use This File in Interviews

- Lead with the concise answer preview, then add one production nuance or failure mode.
- Name trade-offs explicitly; senior answers are decision-oriented, not definitional.
- Use the detailed sections for implementation mechanics and examples.
- Finish system or design answers with measurement: metrics, tests, rollout, and rollback.

---
## Interview Question Bank

> Rehearse the preview aloud, then use the detailed sections below for depth and examples.

| Question | Answer preview | References |
|---|---|---|
| Why are distributed systems hard? | Networks are unreliable and latency is nonzero, nodes fail independently, clocks are imperfect, and state can diverge. Correct design must assume partial failure rather than treating remote calls like local calls. | [Fallacies of distributed computing](https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing) |
| CP vs AP systems? | CP systems prefer consistency and may reject operations during partitions; AP systems remain available and reconcile divergence later. The choice depends on business cost of stale or conflicting data. | [PACELC paper](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf) |
| How does Raft achieve consensus? | Raft elects a leader, replicates log entries to a majority, and commits entries only after quorum acknowledgment. Leader election and log matching preserve safety across failures. | [Raft paper](https://raft.github.io/raft.pdf) |
| Why is idempotency essential? | Retries are inevitable in distributed systems, so operations must be safe to perform more than once. Idempotency keys and unique constraints convert uncertain retries into controlled duplicates. | [Stripe idempotent APIs](https://stripe.com/docs/api/idempotent_requests) |
| At-most-once vs at-least-once vs exactly-once? | At-most-once can lose messages, at-least-once can duplicate them, and exactly-once semantics require transactional coordination or careful deduplication within a bounded scope. In practice consumers still need idempotency. | [Kafka semantics](https://kafka.apache.org/documentation/#semantics) |
| What is the bulkhead pattern? | It isolates resources such as thread pools, connections, queues, or tenants so one failing dependency or workload cannot consume everything. Bulkheads contain failure rather than preventing it. | [AWS bulkhead guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/bulkhead.html) |
| Why not use wall-clock time for ordering? | Clocks drift and can move backward, so timestamps do not create reliable causal ordering. Logical clocks, hybrid clocks, version vectors, or consensus-generated ordering are safer depending on the requirement. | [Spanner TrueTime](https://cloud.google.com/spanner/docs/true-time-external-consistency) |
| How prevent cascade failures? | Use timeouts, bounded retries with jitter, circuit breakers, bulkheads, load shedding, queues, backpressure, and graceful degradation. Retry storms often amplify outages more than the original failure. | [AWS retries guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/timeouts-retries-and-backoff-with-jitter.html) |

---

## Fundamentals

Distributed systems involve multiple computers communicating over a network to appear as a single coherent system. This adds enormous complexity: each machine can fail independently, messages between them can be lost or delayed, and there's no shared clock to agree on the order of events. The key insight is that partial failures — where some components work and others don't — are the hardest to handle, because the system must decide whether a slow node is dead or just slow.

### Why Distributed Systems Are Hard

| Problem | Description |
|---|---|
| **Partial failure** | Some nodes die, others don't; caller can't distinguish slow from dead |
| **No global clock** | Can't rely on timestamps to order events across nodes |
| **Network unreliability** | Messages lost, duplicated, delayed, reordered |
| **No shared memory** | Coordination only via message passing |
| **Byzantine faults** | Nodes can lie/send incorrect data (rare, but exists in blockchains) |

### Fallacies of Distributed Computing (Deutsch, 1994)
1. The network is reliable
2. Latency is zero
3. Bandwidth is infinite
4. The network is secure
5. Topology doesn't change
6. There is one administrator
7. Transport cost is zero
8. The network is homogeneous

**Practical implication:** Design for failure at every layer — retries, timeouts, circuit breakers, idempotency.

### The 8 Key Metrics

| Metric | Definition |
|---|---|
| Latency | Time for one operation (p50/p95/p99 matter more than average) |
| Throughput | Operations per second |
| Availability | % of time system responds correctly |
| Durability | Probability data survives hardware failure |
| Consistency | Whether all nodes see the same data |
| Scalability | Ability to handle increased load |
| Fault tolerance | Ability to continue despite failures |
| Partition tolerance | Ability to work despite network splits |

---

## CAP, PACELC & Consistency Models

CAP theorem defines the fundamental trade-off every distributed database must make during a network partition. PACELC extends it to the non-partition case — even when everything is healthy, there's still a choice between faster responses (lower latency) and stronger consistency (more coordination rounds). Understanding this helps you choose the right database for a use case: financial systems need strong consistency (CP), while social media feeds tolerate eventual consistency (AP) for lower latency.

### CAP Theorem

In the presence of a **network partition**, a system must choose between **Consistency** (all nodes return same value) and **Availability** (every request gets a response).

```mermaid
graph TD
    P[Partition Tolerance\nRequired in practice]
    C[Consistency\nAll reads see latest write]
    A[Availability\nEvery request responds]
    P --- C
    P --- A
    CP["CP Systems:\nZooKeeper, etcd, HBase\nPostgres + synchronous replication"]
    AP["AP Systems:\nCassandra, DynamoDB\nCouchDB, Riak"]
    CP -.-> C
    AP -.-> A
```

### PACELC Extension

Even **without** partition, there's still a trade-off:  
**P**artition → **A**vailability vs **C**onsistency  
**E**lse (no partition) → **L**atency vs **C**onsistency

| System | Partition Choice | Normal Choice |
|---|---|---|
| DynamoDB | AP | EL (low latency) |
| Cassandra | AP | EL |
| PostgreSQL | CP | EC (strong consistency) |
| CockroachDB | CP | EC |
| MongoDB | CP (default) | EC |

### Consistency Models (weakest → strongest)

| Model | Description | Example |
|---|---|---|
| **Eventual** | Replicas converge given no new writes | Cassandra default, DNS |
| **Monotonic reads** | You never read older data after reading newer | Cassandra sessions |
| **Read-your-writes** | You always see your own writes | After POST, GET shows it |
| **Session consistency** | Within a session: monotonic reads + read-your-writes | Mongo session |
| **Sequential** | Operations ordered globally but not real-time | Multi-leader replication |
| **Linearizable** | Operations appear instantaneous; strongest | Single-leader sync |
| **Serializability** | Transactions equivalent to some serial order | ACID databases |
| **Strict serializability** | Linearizable + serializable | Spanner, FoundationDB |

---

## Consensus Algorithms

Consensus algorithms solve the problem of getting multiple nodes to agree on a single value, even when some nodes fail or messages are lost. This is needed for leader election (which node handles writes?), distributed locks (who owns the resource?), and configuration management (what's the current config?). Raft is the algorithm used by etcd (which powers Kubernetes) — understanding it helps explain how cluster state remains consistent even when nodes restart.

### Why Consensus?

Needed when multiple nodes must agree on a value (leader election, distributed lock, config changes). Must tolerate up to f failures with 2f+1 nodes.

### Raft

Used in: **etcd**, CockroachDB, TiKV. Designed for understandability.

```mermaid
stateDiagram-v2
    [*] --> Follower
    Follower --> Candidate: election timeout\n(no heartbeat from leader)
    Candidate --> Leader: received majority votes
    Candidate --> Follower: discovers higher term\nor another leader
    Leader --> Follower: discovers higher term
    Leader --> Leader: heartbeats to followers
```

**Raft Log Replication Flow:**
1. Client sends write to **Leader**
2. Leader appends to its log (uncommitted)
3. Leader sends `AppendEntries` RPC to all followers
4. When majority (quorum) ack → **commit** + apply to state machine
5. Leader notifies followers of commit in next heartbeat

**Split Brain prevention:** At most one leader per term. A node only votes once per term. Requires majority (quorum) to elect → guarantees no two leaders.

### Paxos (simplified)

Two phases: **Prepare** (get promise not to accept older proposals) → **Accept** (propose value). Multi-Paxos adds leader to reduce round trips. More powerful but harder to implement/understand than Raft.

### Practical Quorum

With N replicas, write to W, read from R. **R + W > N** guarantees strong consistency:
- N=3, W=2, R=2 → strong (overlap guaranteed)
- N=3, W=1, R=1 → eventual (no overlap guarantee)
- N=5, W=3, R=3 → strong, tolerates 2 failures

---

## Time & Ordering

Without a global clock, distributed systems can't rely on timestamps to determine the order of events — two machines' clocks can drift by hundreds of milliseconds. Logical clocks solve this by tracking *causality* (if A caused B, then A happened before B) rather than wall-clock time. This is critical for conflict resolution in replicated systems, debugging distributed traces, and implementing snapshot isolation.

### Logical Clocks

**Lamport Clock:** Each event increments counter. `send(max(local, received) + 1)`. Establishes **happened-before** partial ordering — if a→b then L(a) < L(b), but NOT vice versa.

**Vector Clock:** Each node maintains a vector `[n1, n2, n3]`. Captures causality:
```
Node A: [1,0,0] → sends to B
Node B: [1,1,0] → receives from A, merges max of each element
```
If `VC(a) < VC(b)` → a happened before b. If neither ≤ other → concurrent.

### Hybrid Logical Clocks (HLC)

Combines physical clock + logical clock. Used in CockroachDB. Provides causality without losing real-time ordering.

### Google Spanner TrueTime

Uses GPS clocks + atomic clocks. Provides bounded uncertainty window `[earliest, latest]`. Waits out the uncertainty before committing → **external consistency** (strictest).

### Why Not NTP for Ordering?

NTP accuracy: ±10-500ms. Not sufficient for distributed ordering. Clock skew can cause events to appear out of order. Never use `System.currentTimeMillis()` for distributed sequencing.

---

## Fault Tolerance

Fault tolerance is the ability of a system to continue operating correctly when components fail. In distributed systems, failures are not exceptional — they're expected. The design goal is to make failures invisible to end users through redundancy, automatic detection, and recovery. The hardest part is failure *detection*: a node that's slow looks identical to a node that's dead, and the wrong decision (declare it dead too early) causes split-brain; too late causes cascading timeouts.

### Failure Detection

| Mechanism | How | Drawback |
|---|---|---|
| **Heartbeat** | Periodic signals; missing = suspected dead | Binary: healthy or dead |
| **Phi Accrual** | Continuous suspicion level (0.0–∞) | More complex to implement |
| **Gossip Protocol** | Nodes share state with random peers; converges O(log N) | Eventual, not instant |
| **SWIM Protocol** | Membership via indirect probing | Default in HashiCorp tools |

### Bulkhead Pattern

Isolate thread pools per dependency to prevent cascade failures:

```java
// Without bulkhead: one slow dependency exhausts all 200 threads
// With bulkhead: inventory gets 20 threads, payment gets 20 threads
@Bulkhead(name = "inventory", type = Bulkhead.Type.THREADPOOL,
          fallbackMethod = "inventoryFallback")
public CompletableFuture<Inventory> getInventory(Long id) {
    return CompletableFuture.supplyAsync(() -> inventoryClient.get(id));
}

public CompletableFuture<Inventory> inventoryFallback(Long id, Exception e) {
    return CompletableFuture.completedFuture(Inventory.unavailable());
}
```

### Retry + Backoff + Jitter

```java
// Exponential backoff with full jitter
long delay = (long)(Math.pow(2, attempt) * baseDelayMs * Math.random());
delay = Math.min(delay, maxDelayMs);
Thread.sleep(delay);
```

**Without jitter:** all retried requests arrive simultaneously → **thundering herd**  
**With jitter:** spread over time window → graceful recovery

### Timeout Hierarchy

```
Connect timeout (fast) < Read timeout < Circuit breaker threshold
```

Always set both: `connectTimeout` (TCP SYN→SYN-ACK) and `readTimeout` (first byte of response).

### Cascade Failure Prevention

```mermaid
flowchart LR
    Client --> CB[Circuit Breaker\nClosed → Open → HalfOpen]
    CB -->|Closed| Service[Downstream Service]
    CB -->|Open| Fallback[Cached Response\nor Degraded Mode]
    CB -->|HalfOpen - probe| Service
```

See `microservices-patterns.md` for Resilience4j implementation.

---

## Idempotency

Idempotency is the property where performing an operation multiple times produces the same result as performing it once. In distributed systems, this is not a nice-to-have — it is **essential for correctness**. Networks fail, clients retry, messages are redelivered (at-least-once delivery). Without idempotency, retries cause duplicate payments, duplicate orders, or corrupted state. Designing operations to be idempotent means the system is *safe to retry* — a property that makes every other failure-handling mechanism (retries, circuit breakers, saga compensation) reliable.

### Why Idempotency Matters

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Service
    participant DB as Database

    C->>S: POST /payments (amount=100, key=uuid-abc)
    S->>DB: INSERT payment (idempotency_key=uuid-abc)
    Note over S: Network timeout — client didn't get response
    C->>S: POST /payments (amount=100, key=uuid-abc) ← RETRY
    S->>DB: Check: key=uuid-abc already exists?
    DB-->>S: Yes — return stored result
    S-->>C: 200 OK (same result, no duplicate charge)
```

Without the idempotency check: the retry creates a second payment of 100 → customer charged twice.

### HTTP Idempotency by Method

| Method | Idempotent? | Safe? | Reason |
|---|---|---|---|
| GET | ✅ Yes | ✅ Yes | Read-only, no side effects |
| HEAD | ✅ Yes | ✅ Yes | Read-only |
| PUT | ✅ Yes | ❌ No | Replace resource — same result each time |
| DELETE | ✅ Yes | ❌ No | Delete once or 10 times → resource gone |
| PATCH | ❌ No (usually) | ❌ No | `set name=X` is idempotent; `increment by 1` is not |
| POST | ❌ No | ❌ No | Creates new resource each call — not idempotent by default |

**Making POST idempotent:** require clients to send an `Idempotency-Key` header (UUID generated client-side). Server stores the result keyed by this UUID and returns the stored response on duplicate requests.

### Implementation Patterns

**Pattern 1: Idempotency Key + Response Cache (HTTP APIs)**

```java
// Server-side idempotency handler
@PostMapping("/payments")
public ResponseEntity<PaymentResult> createPayment(
        @RequestHeader("Idempotency-Key") String idempotencyKey,
        @RequestBody PaymentRequest request) {

    // 1. Check if this key was already processed
    Optional<PaymentResult> cached = idempotencyStore.get(idempotencyKey);
    if (cached.isPresent()) {
        return ResponseEntity.ok(cached.get()); // return stored result, no reprocessing
    }

    // 2. Acquire distributed lock for this key (prevents concurrent duplicate requests)
    try (var lock = redisson.getLock("idem:" + idempotencyKey).tryLock(5, 30, SECONDS)) {
        // Re-check after acquiring lock (another thread may have processed meanwhile)
        cached = idempotencyStore.get(idempotencyKey);
        if (cached.isPresent()) return ResponseEntity.ok(cached.get());

        // 3. Process the payment
        PaymentResult result = paymentService.charge(request);

        // 4. Store result with TTL (e.g., 24 hours)
        idempotencyStore.save(idempotencyKey, result, Duration.ofHours(24));
        return ResponseEntity.status(201).body(result);
    }
}
```

**Pattern 2: Database Unique Constraint (Event Consumers / Kafka)**

```java
// INSERT ... ON CONFLICT DO NOTHING — atomic deduplication at DB level
@Transactional
public void processPaymentEvent(PaymentEvent event) {
    // Unique constraint on event_id prevents double-processing
    int inserted = jdbcTemplate.update(
        "INSERT INTO processed_events (event_id, processed_at) VALUES (?, ?) " +
        "ON CONFLICT (event_id) DO NOTHING",
        event.getId(), Instant.now()
    );

    if (inserted == 0) {
        log.warn("Duplicate event {}, skipping", event.getId());
        return; // already processed
    }

    // Business logic runs only if this is a new event
    paymentService.execute(event);
}
```

**Pattern 3: Conditional Update (Optimistic Idempotency)**

```java
// Use a "processed" flag or state transition to make operations idempotent
@Transactional
public void fulfillOrder(Long orderId) {
    Order order = orderRepo.findById(orderId).orElseThrow();

    // Idempotent: if already fulfilled, do nothing
    if (order.getStatus() == OrderStatus.FULFILLED) {
        log.info("Order {} already fulfilled", orderId);
        return;
    }

    // Transition is idempotent: PAID → FULFILLED (only runs once)
    order.setStatus(OrderStatus.FULFILLED);
    order.setFulfilledAt(Instant.now());
    orderRepo.save(order);
    inventoryService.release(orderId);
}
```

**Pattern 4: Natural Idempotency (Design the operation itself)**

```java
// Instead of: increment stock by 5 (NOT idempotent — retry doubles it)
// Use: set stock to absolute value (idempotent)
UPDATE products SET stock = :newStock WHERE id = :id
// Or: make the update conditional on current state
UPDATE products SET stock = stock - 1 WHERE id = :id AND stock > 0 AND version = :version
```

### Idempotency in Message-Driven Systems

In Kafka / async systems with at-least-once delivery, **every consumer must be idempotent**. Strategies:

| Strategy | Mechanism | Use Case |
|---|---|---|
| DB unique constraint | `ON CONFLICT DO NOTHING` on `event_id` | Simple, reliable |
| Redis `SET NX` | Set key only if not exists; TTL = message retention | High-throughput, short dedup window |
| Outbox table | Process = insert to outbox; idempotency on `event_id` FK | Combined with outbox pattern |
| Event sourcing | Events are facts; replaying the same event = same state transition | Audit-oriented systems |
| Business key | Natural business idempotency (e.g., order can only be paid once) | Domain-level |

### Key Rules for Idempotent Design

1. **Idempotency key must be client-generated** — not server-generated. The client must send the same key on retries.
2. **Store the full response, not just a flag** — so duplicate requests get the exact same response.
3. **TTL on the idempotency store** — 24 hours is typical (matches client retry window).
4. **Idempotency key scope** — per operation type, not global (same key can be reused for different payment endpoints).
5. **Distinguish retry from fraud** — same key from same client = retry; same amount from different key = potential duplicate order (business logic decision).

---

## Distributed Transactions

A distributed transaction spans multiple services or databases and must succeed or fail atomically across all of them. This is one of the hardest problems in distributed systems because the coordinator and participants can fail independently at any point. 2PC was the classic solution but has a fatal blocking problem. For microservices, the Saga pattern is preferred — it decomposes the transaction into a sequence of local transactions with compensating actions for rollback, accepting eventual consistency instead of strict atomicity.

### 2-Phase Commit (2PC)

```mermaid
sequenceDiagram
    participant Coord as Coordinator
    participant P1 as Participant 1
    participant P2 as Participant 2

    Coord->>P1: Phase 1: Prepare
    Coord->>P2: Phase 1: Prepare
    P1-->>Coord: Ready (locked resources)
    P2-->>Coord: Ready (locked resources)
    Note over Coord: Decide: all Ready → Commit
    Coord->>P1: Phase 2: Commit
    Coord->>P2: Phase 2: Commit
    P1-->>Coord: Ack
    P2-->>Coord: Ack
```

**Fatal flaw:** Coordinator fails after Phase 1 but before Phase 2 → participants **block indefinitely** (holding locks). 2PC is a **blocking protocol**.

**Why not in microservices:** Tight coupling, blocks resources, coordinator SPOF, network failures leave system in doubt.

### XA Transactions

Standard protocol for 2PC across multiple resource managers (DBs, MQ). Supported by JTA/Atomikos in Java. Same blocking problem as 2PC.

### Saga Pattern (Preferred)

Sequence of local transactions; each publishes an event or sends a message. On failure, **compensating transactions** undo completed steps.

```
OrderCreated → ReserveInventory → ProcessPayment → ShipOrder
                              ↓ (payment fails)
              ReleaseInventory ← (compensation)
```

Key difference from 2PC: **no locking**, eventual consistency, compensations are business logic.

### TCC (Try-Confirm-Cancel)

Each service implements 3 operations:
- **Try:** Reserve/validate resources (but don't commit)
- **Confirm:** Finalize the reservation
- **Cancel:** Release the reservation

More code per service but avoids long-held locks.

---

## Data Structures for Distribution

Some distributed problems can be solved elegantly with the right data structure, avoiding the need for coordination altogether. CRDTs allow replicas to diverge and merge without conflict — perfect for use cases where eventual consistency is acceptable. Bloom filters and HyperLogLog trade a small probability of error for dramatic memory savings — essential at scale where exact counts would require unbounded memory.

### CRDTs (Conflict-Free Replicated Data Types)

Data structures that can be merged without conflict — no coordination needed:

| CRDT | Behavior | Example |
|---|---|---|
| G-Counter | Increment only | Distributed like counts |
| PN-Counter | Increment + decrement | Inventory count |
| LWW-Register | Last-write-wins (by timestamp) | Profile updates |
| OR-Set | Add/remove with tags | Shopping cart |
| 2P-Set | Add/remove (once) | Tombstone-based deletion |

Used in: Redis, Cassandra counters, collaborative editing (CRDTs power Google Docs-style sync).

### Bloom Filters

Probabilistic data structure: test if element **might be** in set (false positives possible, no false negatives). Space-efficient.

```
Use cases:
- Check if user exists before DB lookup (avoid unnecessary queries)
- Cassandra/HBase use bloom filters per SSTable to avoid disk reads
- URL deduplication in crawlers
- Chrome's safe browsing list
```

### HyperLogLog

Estimate cardinality (count distinct) with ~1.5% error using only ~1.5KB of memory.  
`PFADD` / `PFCOUNT` in Redis. Used for: unique visitor counts, distinct query values.

### Consistent Hashing

See `system-design.md` for full explanation. Used in: Cassandra, Dynamo, Memcached, load balancers.

Key property: adding/removing a node only remaps K/N keys (not all keys).

---

## Architectural Patterns

Architectural patterns provide proven structural blueprints for organizing code. In distributed systems, the right architecture determines how easily you can test business logic without a database, swap infrastructure, and evolve independently. Hexagonal architecture keeps the domain pure — no framework or DB dependencies in business logic. DDD provides the vocabulary and boundaries for decomposing complex domains. These concepts directly inform microservice decomposition (bounded contexts map to services).

### Hexagonal Architecture (Ports & Adapters)

```mermaid
flowchart LR
    subgraph Adapters_In["Driving Adapters (Input)"]
        REST[REST Controller]
        CLI[CLI]
        Kafka_In[Kafka Consumer]
    end
    subgraph Core["Domain Core"]
        Port_In[Input Port\nuse case interface]
        Domain[Domain Model\nEntities, Value Objects]
        Port_Out[Output Port\nrepository interface]
    end
    subgraph Adapters_Out["Driven Adapters (Output)"]
        DB[JPA Repository]
        MQ[Kafka Producer]
        HTTP[HTTP Client]
    end
    REST & CLI & Kafka_In --> Port_In --> Domain --> Port_Out
    Port_Out --> DB & MQ & HTTP
```

**Benefits:** Domain has zero infrastructure dependencies. Adapters are swappable. Testing the domain is pure unit tests — no mocks of infrastructure.

### Clean Architecture Dependency Rule

```
[Frameworks/Drivers] → [Interface Adapters] → [Use Cases] → [Entities]
```

Dependencies **always point inward**. Inner layers never depend on outer layers. Business rules (use cases, entities) are independent of UI, DB, and external services.

### Domain-Driven Design (DDD) Key Concepts

| Concept | Description |
|---|---|
| **Bounded Context** | Explicit boundary where a model applies; each service owns its context |
| **Aggregate** | Cluster of objects treated as a unit; one root entity guards consistency |
| **Domain Event** | Something that happened in the domain; triggers side effects |
| **Value Object** | Immutable; defined by its attributes, not identity (e.g., Money, Address) |
| **Repository** | Abstraction for accessing aggregates |
| **Anti-Corruption Layer** | Translates between bounded contexts to prevent model leakage |

```java
// Aggregate root — guards invariants
public class Order {
    private OrderId id;
    private List<OrderItem> items;   // child entities
    private Money totalAmount;       // value object
    private OrderStatus status;

    public void addItem(Product product, int qty) {
        if (status != OrderStatus.DRAFT) throw new IllegalStateException("...");
        items.add(new OrderItem(product, qty));
        this.totalAmount = calculateTotal();
    }
    // Only Order can modify its items — external code cannot directly touch items
}
```

### Event-Driven Architecture vs Request/Response

| Aspect | Request/Response | Event-Driven |
|---|---|---|
| Coupling | Temporal (must both be running) | Loose (async) |
| Complexity | Simple | Higher (eventual consistency) |
| Scalability | Limited by slowest service | High (buffer in broker) |
| Consistency | Strong (synchronous) | Eventual |
| Observability | Easier (request trace) | Requires correlation IDs |
| Best for | User queries, CRUD | State changes, workflows |

### Strangler Fig Pattern

Gradually migrate a monolith to microservices:

```mermaid
flowchart LR
    Client --> Proxy[API Gateway / Proxy]
    Proxy -->|legacy routes| Monolith[Monolith\nlegacy code]
    Proxy -->|new routes| MS1[Payment Microservice]
    Proxy -->|new routes| MS2[Order Microservice]
    MS1 & MS2 -->|eventually| Monolith
```

Route specific paths to new services, gradually. Monolith shrinks (strangled) until fully replaced.

### Anti-Patterns in Distributed Systems

| Anti-Pattern | Problem | Fix |
|---|---|---|
| **Distributed Monolith** | Microservices with tight coupling / shared DB | Proper bounded contexts, DB per service |
| **Chatty Services** | Too many small inter-service calls | Aggregate in API gateway or use BFF |
| **Synchronous Everything** | All calls sync → cascade failures | Mix with async/events where appropriate |
| **Shared Database** | Services share a schema → coupling | Each service owns its data |
| **Mega-Service** | Service grows back into monolith | Enforce single responsibility |
