# AI Cost Optimization

> Scope: original study notes organized from the public topic outline of ByteByteGo's **AI Cost Optimization** course. The goal is not “use fewer tokens”; it is to maximize useful output per dollar while protecting quality, latency, privacy, and reliability.

## How to Use This in an Interview

Cost answers should sound like engineering, not austerity:

1. Establish the unit of value: cost per conversation, resolved ticket, generated document, or completed agent task.
2. Instrument before optimizing: tokens, latency, cache hit rate, model mix, feature/team/user attribution.
3. Rank optimizations by measured ROI and risk.
4. Show quality protection: evals, verifier checks, canaries, rollback.
5. Avoid local optimization: cheaper tokens can cost more if they increase retries, escalations, or user abandonment.

## Visual Map

Interactive Archify artifact: [AI cost-control loop](../diagrams/ai-cost-control-loop.html)

```mermaid
flowchart LR
    Req[AI requests] --> GW[LLM gateway]
    GW --> Route[Model router / cascade]
    Route --> Cache[Exact + semantic cache]
    Cache --> Compact[Context compression]
    Compact --> Models[Managed or self-hosted models]
    Models --> Obs[Telemetry + attribution]
    Obs --> Report[Unit economics report]
    Report --> Optimize[Optimization backlog]
    Optimize --> GW
```

## Interview Question Bank

| Question | Answer preview | References |
|---|---|---|
| What are the core cost meters for LLM applications? | Input tokens, output tokens, cached tokens, batch-discounted tokens, reasoning tokens, embeddings, multimodal inputs, tool/service calls, and infrastructure. Output tokens often dominate because generation is serial. | [R1], [R2] |
| Why are output tokens expensive operationally? | Each output token requires another decode step, so long outputs increase provider cost, GPU time, latency, and timeout risk. Controlling output length is often higher ROI than micro-optimizing input prompts. | [R1], [R3] |
| What is cost per successful task? | Total model, retrieval, tool, infrastructure, and orchestration cost divided by successfully completed tasks. It is more meaningful than cost per request because retries and failures are included. | [R4], [R5] |
| What is an LLM gateway? | A control point in front of model providers that handles routing, authentication, budgets, caching, telemetry, fallback, policy enforcement, and cost attribution. | [R4], [R6] |
| Build vs buy an AI gateway? | Build when requirements are simple or deeply custom; buy/adopt when you need mature multi-provider routing, observability integrations, governance, and faster time to value. Evaluate lock-in, data handling, latency, and extensibility. | [R4], [R6] |
| What telemetry should every LLM call emit? | Trace/span IDs, feature, tenant, user or session class, model, prompt version, input/output/cached tokens, latency, TTFT, cost estimate, cache status, tool count, finish reason, and outcome labels. Avoid logging raw sensitive content by default. | [R5], [R7] |
| What is context rot? | As context grows, stale, duplicated, contradictory, or low-value content dilutes attention and increases cost while degrading behavior. It is both a quality and cost problem. | [R8], [R9] |
| Exact cache vs semantic cache? | Exact cache hits only identical requests; semantic cache uses embeddings/ANN similarity to reuse responses for meaning-equivalent requests. Semantic cache has higher hit potential but higher false-hit risk. | [R10] |
| How do you tune a semantic cache? | Sweep similarity thresholds against labeled pairs, scope keys by tenant/permissions/model/prompt version, verify borderline hits, measure precision/recall of cache hits, and monitor downstream quality. | [R10] |
| What breaks provider prompt caching? | Changing content near the beginning of a prompt, inserting volatile timestamps or request IDs before stable content, reordering sections, or failing to meet provider-specific minimums/cache placement rules. Put stable content before volatile content. | [R2], [R11] |
| Compaction vs caching? | Caching reuses prior responses or prompt prefixes; compaction reduces the context carried forward by summarizing, pruning, or externalizing state. They solve different problems and are complementary. | [R9], [R11] |
| What tool output should be pruned first? | Stale, verbose, duplicated, or superseded tool output that is no longer decision-relevant. Preserve errors, constraints, identifiers, commitments, and the latest authoritative state. | [R9], [R12] |
| What is model distillation? | Train a smaller student on teacher outputs or soft labels so the student handles a narrow high-volume task more cheaply. It requires representative data, evals, drift monitoring, and retraining when policies change. | [R13] |
| What is prompt/context distillation? | Replace repeated long instructions or examples with a shorter representation, a fine-tuned behavior, or a smaller specialized model. The danger is losing rare constraints that were present only in the long prompt. | [R13], [R14] |
| What is a model cascade? | Send requests to a cheaper model first and escalate only when confidence, verification, or difficulty prediction indicates the expensive model is needed. FrugalGPT is a canonical example of cost-aware cascades. | [R14] |
| What is predictive model routing? | A router predicts task difficulty or required capability before calling a model, then chooses the cheapest model expected to satisfy quality. It must be evaluated on cost-quality trade-offs, not demo accuracy. | [R15] |
| How evaluate a model router? | Use golden sets, replay matrices across candidate models, cost-quality curves, calibration, shadow scoring, canary rollout, and online monitoring. Metrics include performance gap recovered and cost reduction at fixed quality. | [R15] |
| Why do agents amplify cost? | Agents repeatedly include history, tool schemas, tool outputs, and intermediate reasoning in context; branches and retries multiply calls. A small per-step cost can explode across long trajectories. | [R12], [R16] |
| What is a retry spiral? | A loop where the agent repeatedly retries the same failing tool or prompt without changing state or strategy. Detect with counters, repeated state hashes, semantic similarity, and watchdog budgets. | [R12], [R16] |
| How stop runaway agents? | Set max steps, max cost, max elapsed time, tool retry limits, semantic repetition detection, progress checks, circuit breakers, and human escalation. Persist state externally so a fresh restart is possible. | [R12], [R16] |
| ReAct vs plan-then-execute for cost? | ReAct can adapt locally but may carry growing context at every step. Plan-then-execute creates a budgeting and pruning boundary, but may require expensive replanning when assumptions fail. | [R16], [R17] |
| What is semantic convergence? | The point where new iterations no longer add meaningful information, measurable through embedding similarity, edit distance, evaluator score deltas, or progress metrics. Stop or summarize when marginal progress approaches zero. | [R12], [R18] |
| When not optimize cost? | When quality, safety, compliance, or user trust dominate; when traffic is too small to justify engineering time; or when measurement quality is too poor to know whether optimization helped. | [R4], [R5] |

---

## AI Cost Dynamics

### Cost foundations

LLM cost is not a single number. The core meters are:

| Meter | Why it matters |
|---|---|
| Input tokens | prompt, instructions, retrieved documents, history, tool schemas |
| Output tokens | generated answer; usually serial and latency-sensitive |
| Cached tokens | cheaper when provider or platform can reuse stable prefixes |
| Batch tokens | asynchronous batch APIs may offer discounts with delayed completion |
| Reasoning tokens | hidden or explicit intermediate reasoning compute on reasoning models |
| Embeddings | indexing and query-time vectorization |
| Tool/multimodal | images, audio, video, OCR, web browsing, external APIs |
| Infrastructure | GPU, CPU, memory, network, gateway, vector DB, observability |

The public price sheet is only the starting point. Real cost includes retries, cache misses, fallbacks, evals, guardrails, and failed tasks.

### Tokenomics in agentic systems

A naive single-turn estimate is:

```text
cost/request = input_tokens × input_price + output_tokens × output_price
```

An agentic estimate is closer to:

```text
cost/task = Σ steps [
  step_input_tokens × input_price
  + step_output_tokens × output_price
  + tool_cost
  + retrieval_cost
]
+ retry/failure cost
+ evaluation/guardrail cost
```

Input tokens grow because every step may resend instructions, history, tool schemas, and observations. Multi-agent fan-out multiplies this growth. The most important interview insight is that agent cost is path-dependent, not fixed per user request.

### Latency metrics

- **TTFT** — time to first token; shapes perceived responsiveness.
- **Inter-token latency** — time between streamed tokens.
- **End-to-end latency** — full completion including retrieval, tools, validation.
- **Queueing delay** — waiting for scheduler or capacity.
- **Tail latency** — p95/p99, often dominated by long outputs, tool retries, or cold capacity.

Cost and latency are coupled. Larger models may reduce retries but cost more per token; smaller models may be cheaper but produce more failed tasks. Measure cost per successful outcome.

### Cost amplifiers

- long system prompts repeated on every call;
- tool schemas included for tools rarely used;
- unbounded chat history;
- verbose tool results;
- retrieval over-fetching;
- multi-agent fan-out;
- reflection loops;
- redundant verification;
- unbounded output generation;
- provider fallback chains triggered unnecessarily.

---

## Cost Observability

### What to instrument

Every model call should emit structured telemetry:

```json
{
  "trace_id": "tr_123",
  "feature": "support-chat",
  "tenant": "tenant-a",
  "model": "model-x",
  "prompt_version": "support-v17",
  "input_tokens": 2410,
  "cached_input_tokens": 1800,
  "output_tokens": 220,
  "ttft_ms": 420,
  "latency_ms": 2100,
  "cache_status": "provider-hit",
  "estimated_cost_usd": 0.0061,
  "outcome": "resolved"
}
```

OpenTelemetry GenAI semantic conventions standardize many span names and attributes, but sensitive content capture must be controlled separately. Metadata logging and content logging are different decisions.

### Privacy-aware observability

Do not log raw prompts and documents by default. Use:

- metadata-first telemetry;
- redaction and hashing;
- sampled content capture with explicit policy;
- retention limits;
- tenant-aware access controls;
- separate audit paths for regulated data.

### Attribution hierarchy

Cost should be attributable by:

1. organization or business unit;
2. product/feature;
3. tenant/customer;
4. workflow/agent;
5. model/provider;
6. prompt/version;
7. user/session class.

The goal is to find the few features driving most spend. In many systems, one verbose workflow or one high-volume low-value automation dominates the bill.

### Baseline diagnostics

Before optimizing, produce:

- top cost drivers by feature/model/tenant;
- input vs output token split;
- cache hit rate;
- retry/failure rate;
- cost per successful task;
- context-length distribution;
- tool-call count distribution;
- model mix and escalation rate;
- waste rate: calls with no user value or failed outcome.

---

## Gateways and Optimization Control Planes

### LLM gateway responsibilities

- provider abstraction;
- routing and fallback;
- budgets and rate limits;
- cache lookup/write;
- telemetry emission;
- prompt/model version metadata;
- PII/policy controls;
- cost attribution;
- eval sampling.

Gateway examples mentioned in the public course outline include LiteLLM, Portkey, Kong, Cloudflare, and OpenRouter. Observability stacks include Langfuse, LangSmith, Helicone, Arize Phoenix, W&B Weave, and Braintrust. Selection depends on hosting model, data controls, protocol support, latency, ecosystem fit, and pricing.

### Optimization stack by usual ROI

1. Remove unnecessary calls and output length.
2. Add exact/provider caching.
3. Reduce context growth and tool-output bloat.
4. Route easy traffic to cheaper models.
5. Add semantic caching with strict verification.
6. Batch asynchronous work.
7. Distill narrow repeated tasks.
8. Consider self-hosting only with sustained volume and operational maturity.

---

## Token Efficiency Techniques

### Exact-match response caching

Exact caching is safest when inputs are deterministic and authorization scope is explicit. Key material should include:

- tenant/permission scope;
- model and provider;
- prompt/template version;
- normalized user input;
- retrieval corpus/version;
- relevant output constraints.

Do not cache personalized or permission-sensitive answers in a globally shared key.

### Semantic caching

Semantic caching embeds the incoming request, searches prior requests by ANN similarity, and reuses a response when similarity exceeds a threshold.

Pipeline:

```mermaid
flowchart LR
    Q[New request] --> E[Embed]
    E --> ANN[ANN search]
    ANN --> T{Similar enough?}
    T -->|yes| Scope{Same tenant + permissions?}
    Scope -->|yes| Verify[Optional verifier]
    Verify -->|pass| Hit[Serve cached response]
    T -->|no| Miss[Call model]
    Scope -->|no| Miss
    Verify -->|fail| Miss
    Miss --> Store[Store response + embedding]
```

Failure taxonomy:

- **false hit**: similar question but different correct answer;
- **stale hit**: answer changed after policy/data update;
- **privacy hit**: correct text returned to wrong user/tenant;
- **format hit**: answer text right but schema/version wrong;
- **adversarial hit**: attacker intentionally nudges query toward harmful cache entry.

Harden with scoped keys, corpus/model/prompt versions, verifier models for borderline cases, TTLs, and quality monitoring.

### Provider prompt caching

Provider caches usually reuse stable prompt prefixes. The cache-friendly order is:

1. stable system instructions;
2. stable examples and schemas;
3. semi-stable tenant context;
4. volatile user request;
5. volatile retrieval/tool observations.

Cache-busting anti-patterns:

- timestamps/request IDs near the start;
- random ordering of examples;
- changing whitespace or serialization nondeterministically;
- putting volatile memory before stable instructions;
- unnecessary prompt rewrites each call.

### Context compression

Compaction strategies:

- truncate oldest low-value turns;
- summarize conversation state;
- extract durable facts into external memory;
- prune stale tool outputs;
- replace raw documents with cited extracted facts;
- restart with a clean state package after failure.

Needle-recall tests are useful: insert a critical fact deep in history and measure whether each compaction strategy preserves it. Compare cost reduction against recall loss.

### Attention sinks and window management

Models often rely on early tokens as anchors. Naively dropping the beginning can remove instructions or important commitments. Safer compaction preserves:

- system/task constraints;
- user goal;
- unresolved errors;
- identifiers and decisions;
- authoritative latest state;
- citations/evidence references.

### Distillation

Types:

- **Prompt distillation**: compress repeated instructions/examples.
- **Context distillation**: convert repeated context into durable memory or tool state.
- **Model distillation**: train a smaller student using teacher outputs, soft labels, or sequence-level supervision.

A distilled router can classify high-volume request types cheaply. The failure mode is staleness: when policy or product behavior changes, the student continues applying old rules. Monitor drift and retrain with versioned datasets.

---

## Intelligent Routing and Model Cascades

### Cost-quality-latency trade-off

Model routing exists because easy requests do not always need frontier capability. The optimization objective is not “highest benchmark score”; it is maximum quality subject to budget or minimum cost subject to quality.

A useful mental model:

```text
expected_cost(route) =
  cheap_model_cost
  + escalation_probability × expensive_model_cost
  + verification_cost
  + failure_cost
```

### Cascade pattern

FrugalGPT-style cascade:

1. Call the cheapest capable model.
2. Score or verify output.
3. Accept if confidence/quality is sufficient.
4. Escalate to the next stronger model otherwise.
5. Learn which request types need which tier.

Cascades can reduce cost but increase tail latency and complexity. Verification itself can cost as much as the saved inference if poorly designed.

### Routing framework

Use three questions:

- **WHEN** is routing decided? before generation, after draft, per agent step, or after verification failure?
- **SIGNAL** is used? prompt features, embeddings, user tier, task type, confidence, verifier output, historical outcome?
- **COMPUTE** decides? rules, classifier, vector similarity, bandit/learning system, or LLM judge?

Routing can be predictive (choose before calling target model) or non-predictive (cascade based on response quality). Hybrid systems use cheap rules first and learned models for ambiguous cases.

### RouteLLM and router evaluation

RouteLLM demonstrates learned routing between strong and weak models using preference data and calibration. Important evaluation concepts include cost reduction at fixed quality and performance gap recovered. Exact implementation details vary; the interview point is to compare routers on cost-quality curves rather than anecdotes.

Offline certification:

- golden sets across difficulty levels;
- replay matrix of model outputs;
- routing decision correctness;
- calibration of confidence;
- cost and latency simulation;
- adversarial/distribution-shift slices.

Online monitoring:

- routing distribution;
- escalation rate;
- shadow scoring;
- canary/interleaving;
- cost per successful task;
- quality drift by cohort.

### Agent-step routing

Different agent steps need different capability:

- extraction/classification → cheap model;
- tool argument generation → schema-strong model;
- complex planning/reasoning → stronger model;
- final user synthesis → quality/style-optimized model.

This is often safer than routing the entire conversation to one model tier.

---

## Agentic Workflow Optimization

### Why multi-agent loops are expensive

Multi-agent systems create cost through:

- decomposition fan-out;
- duplicated system prompts;
- independent context windows;
- cross-agent message passing;
- evaluator/reflection loops;
- retries and dead-end exploration.

They can still win when parallelism reduces wall-clock time or context isolation prevents contamination. Measure the benefit.

### Loop topologies

- **Orchestrator-worker**: central planner delegates tasks.
- **Evaluator-optimizer**: generator and critic iterate.
- **Peer debate**: agents compare positions; expensive and noisy.
- **Blackboard**: agents read/write shared state; flexible but hard to govern.

The topology determines both cost and failure modes.

### Runaway taxonomy

- **Retry spiral**: same failing call repeated.
- **Ping-pong delegation**: agents hand work back and forth.
- **Oscillation**: alternating between two incompatible solutions.
- **Goal drift**: agent gradually optimizes a different objective.
- **Amplification**: small error copied and expanded across branches.
- **Context rot**: stale state overwhelms current instructions.

### Detection and state hygiene

Detection signals:

- hard counters for tool errors/retries;
- repeated state hash;
- semantic similarity between consecutive steps;
- lack of new artifacts or progress metrics;
- watchdog agent or deterministic monitor;
- cost/time budget thresholds.

State cleansing techniques:

- truncate irrelevant history;
- retention policy by information type;
- compact stable summaries;
- external memory for durable facts;
- fresh restart with clean state;
- convert failures into explicit constraints;
- deduplicate errors and observations.

### Planning and convergence

ReAct adapts step by step; plan-then-execute creates a global structure. Tree search explores alternatives but can explode cost. Pruning, verifier scores, and semantic convergence detection are required.

Semantic convergence signals:

- high embedding similarity between iterations;
- small edit distance;
- no evaluator score improvement;
- repeated citations/artifacts;
- diminishing new information per step.

Convergence means “stop or summarize”; stagnation means “change strategy or escalate.” They look similar superficially, so measure progress artifacts, not just text similarity.

### Speculative execution

Model-level speculative decoding uses a draft model to propose tokens and a target model to verify them. Agent-level speculation can precompute likely next steps or tool results, but unsafe speculation must never execute irreversible actions.

### Co-design

The highest ROI comes from co-designing:

- tool surface;
- model choice;
- prompt structure;
- eval/verifier;
- caching;
- infrastructure;
- human escalation.

A broken research agent is rarely fixed by one trick. Usually the fix is smaller context, better tools, bounded planning, verifiable progress, and cheaper model routing together.

---

## Rapid Review Checklist

Be ready to calculate and explain:

- input/output/cached token cost for one request;
- cost per successful task with retries;
- how semantic caching can create false or unauthorized hits;
- why stable-to-volatile ordering matters for provider caching;
- a cost-aware model cascade;
- router offline and online evaluation;
- a runaway-agent detection design.

## References

- [R1] OpenAI API pricing concepts — https://platform.openai.com/docs/pricing
- [R2] Anthropic prompt caching — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- [R3] vLLM documentation — https://docs.vllm.ai/
- [R4] LiteLLM documentation — https://docs.litellm.ai/
- [R5] Langfuse documentation — https://langfuse.com/docs
- [R6] Portkey documentation — https://portkey.ai/docs
- [R7] OpenTelemetry GenAI semantic conventions — https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md
- [R8] Liu et al., *Lost in the Middle* — https://arxiv.org/abs/2307.03172
- [R9] Anthropic context management / prompt engineering documentation — https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
- [R10] FAISS documentation and repository — https://github.com/facebookresearch/faiss
- [R11] OpenAI prompt caching — https://platform.openai.com/docs/guides/prompt-caching
- [R12] OpenAI, *A practical guide to building agents* — https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- [R13] Hinton et al., *Distilling the Knowledge in a Neural Network* — https://arxiv.org/abs/1503.02531
- [R14] Chen et al., *FrugalGPT* — https://arxiv.org/abs/2305.05176
- [R15] Ong et al., *RouteLLM* — https://arxiv.org/abs/2406.18665
- [R16] Yao et al., *ReAct* — https://arxiv.org/abs/2210.03629
- [R17] Anthropic, *Building effective agents* — https://www.anthropic.com/engineering/building-effective-agents
- [R18] Wang et al., *Self-Consistency Improves Chain of Thought Reasoning* — https://arxiv.org/abs/2203.11171

## Source Track Reference

- ByteByteGo Live, public outline: [AI Cost Optimization](https://live.bytebytego.com/courses/ai-cost)
