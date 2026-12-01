export interface DepthQuestion {
  question: string;
  answer: string;
  category?: string;
}

export interface DepthSection {
  title: string;
  body: string;
}

export interface RelatedSection {
  index: number;
  title: string;
  score: number;
}

function sentences(text: string): string[] {
  return String(text || '').split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean);
}

export function nuanceCue(answer: string): string {
  const ss = sentences(answer);
  const x = String(answer || '').toLowerCase();
  const hit = ss.find((y) => /\b(but|however|trade|risk|failure|duplicate|stale|consistency|latency|cost|ordering|fallback|backpressure|retry|security)\b/i.test(y));
  if (hit) return hit;
  if (/(^|[^a-z])(llm|rag|agents?|tokens?|embeddings?|models?|ai)([^a-z]|$)/.test(x)) return 'The senior nuance is uncertainty: model quality, retrieval grounding, cost, and safety must be evaluated continuously because behavior is probabilistic.';
  if (/evm|solidity|gas|smart contract|blockchain|nonce|reentrancy/.test(x)) return 'The senior nuance is irreversibility: reverts, finality, gas, nonce ordering, and upgradeability change the correctness model.';
  if (/food delivery|marketplace|restaurant|courier|dispatch|\beta\b|ordering|order state|delivery/.test(x)) return 'The senior nuance is the state boundary: synchronous user-facing correctness must be separated from asynchronous acceptance, dispatch, tracking, payment, and cancellation handoffs.';
  if (/kafka|sqs|sns|queue|event|consumer|outbox|schema/.test(x)) return 'The senior nuance is the delivery boundary: ordering, duplication, replay, and schema compatibility are usually more important than broker throughput.';
  if (/cache|redis|cdn/.test(x)) return 'The senior nuance is invalidation: every hit-ratio win creates a freshness, stampede, or memory/eviction trade-off.';
  if (/index|query|database|transaction|isolation|sql/.test(x)) return 'The senior nuance is the correctness boundary: indexes and isolation improve one access pattern while adding write amplification, lock interaction, or replication risk.';
  if (/kubernetes|docker|container|probe|hpa|deploy/.test(x)) return 'The senior nuance is operational coupling: probes, resources, rollout order, and autoscaling signals can turn a correct service into an unstable production system.';
  if (/\b(auth|security|token|tokens|payment|payments|idempotency|idempotent|api)\b/.test(x)) return 'The senior nuance is failure handling: retries, partial provider success, replay, and authorization boundaries must be explicit rather than implicit.';
  if (/thread|concurrent|race|lock|atomic|synchron|virtual thread/.test(x)) return 'The senior nuance is the memory model: atomicity, visibility, ordering, and contention are separate failures that require different controls.';
  if (/spring|dependency injection|transactional|bean|aop/.test(x)) return 'The senior nuance is the framework boundary: proxies, transaction propagation, lifecycle, and auto-configuration are powerful only when their invisible triggers are understood.';
  if (/hashmap|equals|hashcode/.test(x)) return 'The senior nuance is the hash contract: equality, hash distribution, collisions, capacity, and resizing determine correctness before they determine constant-factor performance.';
  if (/exception|checked|unchecked/.test(x)) return 'The senior nuance is the API contract: checked exceptions expose recoverable external conditions, while unchecked exceptions usually signal programming errors and should not become control flow.';
  if (/stream|flatmap|map\s*\(|parallel stream/.test(x)) return 'The senior nuance is laziness and ordering: intermediate operations do not run until a terminal operation, and parallelism can make ordering, side effects, and shared-state costs dominate.';
  if (/inheritance|polymorphism|encapsulation|abstraction|interface|class/.test(x)) return 'The senior nuance is composition versus inheritance: reuse is valuable only when substitutability, encapsulation, and coupling costs remain explicit.';
  if (/kotlin|coroutine|null safety|flow/.test(x)) return 'The senior nuance is structured concurrency: null safety and coroutines help only when cancellation, dispatcher choice, exception propagation, and Java interop are explicit.';
  if (/collection|jvm|java/.test(x)) return 'The senior nuance is the platform contract: object identity, collection behavior, exceptions, and JVM execution details are correct only when their contracts remain explicit.';
  if (/microservice|distributed|consensus|replication|(^|[^a-z])(cap|pacelc)([^a-z]|$)|scale|sharding/.test(x)) return 'The senior nuance is partial failure: consistency, latency, availability, and operational complexity cannot all be maximized at once.';
  return ss[1] || 'State the constraint that makes the simple answer insufficient, then explain which alternative you rejected.';
}

export function productionCue(text: string): string {
  const x = String(text || '').toLowerCase();
  if (/food delivery|marketplace|restaurant|courier|dispatch|\beta\b|ordering|order state|delivery/.test(x)) return 'Measure order-state correctness, restaurant acceptance latency, dispatch success, tracking freshness, payment authorization/capture failure, cancellation/refund behavior, and delivery completion.';
  if (/kafka|sqs|sns|queue|event|consumer|outbox|schema/.test(x)) return 'Measure consumer lag, duplicate rate, DLQ rate, replay time, and end-to-end freshness.';
  if (/(^|[^a-z])(llm|rag|agents?|tokens?|embeddings?|models?|ai)([^a-z]|$)/.test(x)) return 'Measure quality evaluation, groundedness, latency, token cost, fallback rate, and regression by release.';
  if (/evm|solidity|gas|smart contract|blockchain|nonce|reentrancy/.test(x)) return 'Measure revert rate, gas variance, nonce/confirmation behavior, and contract-test coverage.';
  if (/\b(auth|security|token|tokens|payment|payments|idempotency|idempotent|api)\b/.test(x)) return 'Measure unauthorized attempts, validation failures, retry duplicates, provider errors, and audited state transitions.';
  if (/hashmap|equals|hashcode|collection|exception|stream|inheritance|polymorphism|encapsulation|abstraction|jvm|java|kotlin|coroutine/.test(x)) return 'Measure correctness with contract and regression tests; for concurrency or hot paths, also measure contention, allocation, latency, and race reproduction.';
  if (/cache|redis|cdn|index|query|database|transaction|isolation|sql/.test(x)) return 'Measure execution-plan behavior, lock or pool saturation, cache hit ratio, stale reads, and write amplification.';
  if (/kubernetes|docker|container|probe|hpa|deploy/.test(x)) return 'Measure readiness transitions, restarts, throttling, rollout failure, scaling delay, and downstream saturation.';
  if (/spring|bean|transactional|jpa|aop|dependency injection/.test(x)) return 'Measure startup and bean-wiring failures, transaction rollback boundaries, query count, security denials, actuator health, and integration-test coverage.';
  if (/solid|design pattern|factory|strategy|observer|builder|singleton|specification/.test(x)) return 'Measure whether the abstraction reduces change cost: cyclomatic complexity, coupling, testability, regression rate, and the cost of adding the next requirement.';
  if (/scale|latency|throughput|design|distributed|microservice|consensus|replication/.test(x)) return 'Measure p95/p99 latency, saturation, error rate, bottleneck movement, degradation behavior, and business impact.';
  return 'Measure correctness first, then latency, errors, saturation, and one business-visible outcome.';
}

function sectionScore(question: DepthQuestion, section: DepthSection): number {
  const terms = String(`${question.question} ${question.answer} ${question.category || ''}`).toLowerCase().match(/[a-z0-9]{4,}/g) || [];
  const haystack = `${section.title} ${section.body}`.toLowerCase();
  let score = 0;
  for (const term of new Set(terms)) {
    if (haystack.includes(term)) score += term.length > 6 ? 3 : 1;
  }
  return score;
}

export function relatedSections(sections: DepthSection[], question: DepthQuestion): RelatedSection[] {
  return sections
    .map((section, index) => ({ index, title: section.title, score: sectionScore(question, section) }))
    .filter((section) => section.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}

export function answerDepth(topic: { questions: DepthQuestion[]; sections: DepthSection[] }, questionIndex: number) {
  const question = topic.questions[questionIndex]!;
  return {
    nuance: nuanceCue(question.answer),
    production: productionCue(`${question.question} ${question.answer} ${question.category || ''}`),
    sections: relatedSections(topic.sections, question)
  };
}
