# Production AI Systems

> Scope: original study notes organized from the public topic outline of ByteByteGo's **Build Production Grade AI Systems** course. The emphasis is production architecture, delivery, operations, security, and scale.

## How to Use This in an Interview

Production AI answers must go beyond model quality. Use this order:

1. **Business objective and risk** — what decision or user outcome is improved?
2. **System boundary** — data, model, retrieval, tools, serving, UX, humans.
3. **Lifecycle** — experiment, package, deploy, evaluate, monitor, retrain/rollback.
4. **Reliability and safety** — timeouts, retries, fallbacks, permissions, guardrails.
5. **Economics** — latency, throughput, cost per task, GPU utilization.
6. **Evidence** — offline evals, online metrics, incidents, audit trails.

## Visual Map

Interactive Archify artifact: [Production AI platform architecture](../diagrams/production-ai-platform.html)

```mermaid
flowchart LR
    Src[Enterprise data + documents] --> Pipe[Validation + lineage + pipelines]
    Pipe --> Train[Experiment tracking + model registry]
    Pipe --> Vec[Vector indexes + feature stores]
    Train --> Pack[Versioned artifacts + container images]
    Vec --> Serve[Inference + RAG services]
    Pack --> Serve
    Serve --> GW[API gateway + auth + budgets]
    GW --> Users[Applications + users]
    Serve --> Obs[Tracing + metrics + evals]
    Obs --> Release[Canary / rollback / retrain gates]
    Release --> Serve
```

## Interview Question Bank

| Question | Answer preview | References |
|---|---|---|
| What changes when an AI prototype becomes a production system? | Prototypes optimize for demonstration; production systems add reliability, security, reproducibility, observability, cost controls, rollout management, incident response, and ownership boundaries. The model becomes one component in a larger socio-technical system. | [R1], [R2] |
| What is training/serving skew? | It happens when data preprocessing, features, or assumptions differ between training and inference. Prevent it with shared transformation code, versioned features, schema validation, parity tests, and reproducible pipelines. | [R3], [R4] |
| Batch vs online inference? | Batch inference processes large datasets asynchronously and optimizes throughput; online inference serves interactive requests and optimizes latency, availability, and cost per request. Many systems use both. | [R1] |
| Why use layered service architecture for AI? | Separating API, domain logic, and model adapters prevents vendor lock-in, isolates prompt/model changes, simplifies testing, and lets teams scale or replace inference independently. | [R1], [R5] |
| What belongs in a model artifact? | The serialized model or adapter, preprocessing/postprocessing code contract, dependency lock, training data digest, evaluation report, schema, commit reference, license, and immutable content hash. | [R4], [R6] |
| How do you make LLM calls reliable? | Use timeouts, bounded retries with jitter, circuit breakers, request IDs, structured logging, fallback models or cached responses, and graceful degradation. Retry only idempotent or safe operations. | [R5], [R7] |
| REST vs gRPC for AI serving? | REST is simple and interoperable; gRPC offers typed contracts, efficient binary transport, and streaming. Choose based on client ecosystem, latency, payload shape, observability, and team maturity. | [R8] |
| Why use streaming responses? | Streaming reduces perceived latency by exposing tokens as they are generated, especially long outputs. It does not necessarily reduce total inference latency and adds connection-management complexity. | [R9] |
| What is hybrid retrieval? | Hybrid retrieval combines sparse keyword search with dense vector retrieval and often reranking. It improves robustness across exact identifiers, paraphrases, and domain terminology. | [R10] |
| Prompting vs RAG vs fine-tuning? | Prompting shapes behavior, RAG supplies fresh/private evidence, and fine-tuning changes model behavior. Production systems often combine them; choose based on the failure you are actually fixing. | [R11], [R12] |
| What is reproducibility in ML? | The ability to rebuild the same artifact and explain the result from immutable code, data digests, environment locks, configuration, seed, and artifact references. Experiment tracking alone is not enough. | [R4], [R6] |
| What are prefill and decode in LLM inference? | Prefill processes the input prompt and builds the KV cache; decode generates output tokens one step at a time. Prefill is usually compute-heavy; decode is often memory-bandwidth-heavy because the KV cache is repeatedly read. | [R9], [R13] |
| What is continuous batching? | A serving scheduler dynamically groups active requests at token-generation granularity, keeping GPUs utilized while requests enter and leave. It improves throughput compared with static batching for variable-length generation. | [R9] |
| Why use semantic caching? | It reuses answers for meaning-equivalent requests, reducing cost and latency. It must be scoped by tenant/permissions and tuned carefully because false cache hits can return incorrect or unauthorized data. | [R14] |
| Quantization vs distillation? | Quantization reduces numeric precision to save memory and increase speed; distillation trains a smaller student to imitate a stronger teacher. Quantization is usually cheaper to apply; distillation can produce a fundamentally smaller model but requires training and eval. | [R15], [R16] |
| What is speculative decoding? | A small draft model proposes several tokens and a larger target model verifies them in parallel. Accepted tokens reduce sequential decode steps, but the benefit depends on acceptance rate and implementation overhead. | [R17] |
| What belongs in an AI eval harness? | Versioned datasets, task prompts, expected outputs or rubrics, graders, repeated trials, adversarial cases, regression baselines, cost/latency capture, and release thresholds. | [R18], [R19] |
| Precision vs recall for fraud or risk models? | Precision measures how many predicted positives are correct; recall measures how many real positives are found. Thresholds should be selected from the cost of false positives versus false negatives, not by convention. | [R20] |
| Why calibrate model probabilities? | A score is useful for decisions only if its confidence matches observed frequency. Calibration methods include Platt scaling and isotonic regression; reliability diagrams and Brier score help evaluate calibration. | [R21] |
| What is LLM-as-judge and what is its risk? | It uses a model to grade outputs against a rubric. It scales evaluation but can be biased, inconsistent, or correlated with the system under test, so it must be calibrated against human labels. | [R18], [R19] |
| What types of drift affect production AI? | Data drift, concept drift, embedding drift, prompt drift, tool drift, and user behavior drift. Detect drift with input distributions, outcome metrics, retrieval quality, and eval replay. | [R1], [R5] |
| What is progressive delivery for AI? | Release through shadow, canary, and full rollout with automatic metric gates and rollback. For generative systems, gates must include quality and safety signals, not only latency and errors. | [R7], [R22] |
| What is a prompt registry? | A versioned repository for prompts and policies with ownership, review, offline evaluation, release status, rollback, and audit history. It treats prompts as production artifacts. | [R1], [R23] |
| How do you secure enterprise RAG? | Authenticate users, enforce tenant and document-level authorization before retrieval, redact sensitive data, isolate vector indexes where needed, encrypt data, log access, and test prompt-injection paths. | [R23], [R24] |
| What is OWASP LLM Top 10? | A community-maintained list of major LLM application risks such as prompt injection, sensitive information disclosure, supply-chain risk, data poisoning, improper output handling, excessive agency, and misinformation. | [R24] |
| When add human approval to an agent? | For high-impact, irreversible, regulated, financial, security-sensitive, or externally visible actions. The approval gate should show intent, diff/action payload, risk, cost, and rollback path. | [R14], [R23] |
| Self-host vs managed model API? | Managed APIs reduce operational burden and often provide stronger models; self-hosting can improve control, data residency, customization, and high-volume unit economics. Compare total cost of ownership, not token price alone. | [R9], [R25] |
| How do you set AI SLOs? | Use user-centered SLIs such as successful task completion, groundedness pass rate, p95 latency, cost per completed task, unsafe-output rate, and fallback rate. Error budgets control release pace. | [R7], [R22] |

---

## Production Architecture and the AI Lifecycle

### Prototype vs production

A prototype proves that a capability is possible. A production system proves that it is useful, safe, reliable, observable, affordable, and operable under real traffic.

| Dimension | Prototype | Production |
|---|---|---|
| Data | sample/manual | versioned, validated, permissioned |
| Prompt/model | edited ad hoc | versioned artifacts with rollback |
| Errors | print/log locally | structured errors, traces, alerts |
| Quality | demo impression | measured offline and online |
| Security | often ignored | authn/authz, redaction, audit |
| Cost | ignored or estimated | measured per task/feature/tenant |
| Release | replace in place | shadow/canary/rollback |
| Ownership | one builder | clear team boundaries and runbooks |

### The AI lifecycle

```mermaid
flowchart TD
    Discover[Problem + baseline] --> Data[Data collection + validation]
    Data --> Experiment[Experiments + evaluation]
    Experiment --> Artifact[Versioned artifact]
    Artifact --> Package[Service + container + contracts]
    Package --> Deploy[Progressive release]
    Deploy --> Monitor[Telemetry + drift + outcomes]
    Monitor --> Decision{quality acceptable?}
    Decision -->|yes| Operate[Operate + optimize]
    Decision -->|no| Rollback[Rollback or retrain]
    Rollback --> Data
```

The lifecycle applies to traditional ML and LLM systems. The artifacts differ, but the control loop is the same: version, evaluate, release, observe, correct.

### Production building blocks

- **API gateway**: authentication, routing, quotas, request IDs, budget enforcement.
- **Feature store**: versioned online/offline features for traditional ML.
- **Vector database/index**: embeddings, metadata filters, tenant isolation.
- **Model registry**: immutable versions, stage transitions, evaluation records.
- **Prompt/policy registry**: versioned prompts, output contracts, safety policies.
- **Serving layer**: model runtime, batching, streaming, autoscaling.
- **Orchestration**: workflows, agents, queues, retries, idempotency.
- **Observability**: traces, metrics, logs, evals, cost attribution.
- **Release system**: shadow, canary, rollback, approval gates.

### Service packaging path

A strong production path is:

1. Extract notebook logic into tested modules.
2. Separate API, domain, and model-adapter layers.
3. Define request/response and streaming contracts.
4. Externalize configuration and secrets.
5. Version the model/prompt/artifact with immutable metadata.
6. Build a reproducible container image.
7. Add health, readiness, metrics, logging, and tracing.
8. Deploy behind a gateway with rollout and rollback policy.

Minimal service skeleton:

```python
@app.post("/answer")
async def answer(req: AnswerRequest, ctx: RequestContext):
    with trace_span("answer", tenant=ctx.tenant_id):
        evidence = await retriever.search(req.question, acl=ctx.acl)
        result = await model.generate(req.question, evidence, budget=req.budget)
        return validate_and_cite(result, evidence)
```

The important part is not the framework. It is the boundary: retrieval is permissioned, generation is budgeted, output is validated, and every step is observable.

---

## Data and Model Pipelines

### Data pipeline requirements

Production data pipelines need:

- ingestion mode: batch, streaming, ETL, or ELT;
- schema enforcement and data validation gates;
- lineage: where data came from and how it changed;
- data versioning and immutable digests;
- training/serving parity checks;
- leakage detection;
- PII classification and retention policy;
- backfill and replay capability.

For deep learning, also consider loaders, batching, augmentation, deterministic ordering, distributed training, and GPU input starvation.

### Enterprise retrieval pipeline

Enterprise RAG ingestion has additional constraints:

- OCR and layout-aware PDF/HTML parsing;
- chunking that preserves document structure;
- embedding model versioning;
- vector index upsert/delete semantics;
- metadata filters for tenant and ACL;
- citation source mapping;
- data quality gates before indexing;
- deletion propagation for compliance.

Do not index raw documents blindly. Bad parsing and missing ACL metadata become production incidents, not just quality issues.

### Experiment tracking and reproducibility

Track at minimum:

| Artifact | Example |
|---|---|
| Code | immutable commit SHA |
| Data | dataset version + content digest |
| Environment | dependency lock/container digest |
| Config | hyperparameters, prompts, retrieval settings |
| Metrics | evaluation split, score, variance, cost |
| Artifact | registry URI + sha256 |
| Approvals | reviewer, date, release decision |

MLflow and Weights & Biases can track experiments; a model registry manages lifecycle stage. Neither replaces disciplined artifact design.

### Adaptation decision framework

Ask four questions:

1. Does the model lack instructions or output format? → prompt/SFT.
2. Does it lack current/private facts? → RAG.
3. Does it require stable domain behavior? → PEFT/fine-tuning.
4. Does it need dynamic decisions over tools? → workflow/agent.

Fine-tuning is not a substitute for retrieval. Retrieval is not a substitute for behavior alignment. Agents are not a substitute for deterministic process design.

---

## Serving, Inference, and Optimization

### Serving topologies

- **Single model service**: simplest; good for one stable workload.
- **Router/gateway**: sends traffic to different models by cost, capability, tenant, or policy.
- **Cascade**: cheap model first, stronger model only when confidence/verifier says it is needed.
- **Ensemble/voting**: multiple outputs compared; high quality potential but expensive.
- **Fallback chain**: primary provider → secondary provider → smaller local model/cached answer.

Common serving frameworks include Triton Inference Server, TorchServe, Ray Serve, vLLM, and SGLang. The right choice depends on model type, hardware, batching, streaming, observability, and operational maturity.

### LLM inference path

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Serving gateway
    participant B as Batch scheduler
    participant M as Model runtime
    C->>S: prompt + constraints
    S->>B: admission control + batching
    B->>M: prefill tokens / build KV cache
    M-->>B: first token
    loop decode
        B->>M: next-token step
        M-->>C: streamed token
    end
    S->>S: usage, latency, cost, trace
```

Important latency metrics:

- **TTFT**: time to first token.
- **ITL / TPOT**: inter-token latency / time per output token.
- **End-to-end latency**: full request completion time.
- **Throughput**: tokens/sec or requests/sec at a latency target.
- **Cost per completed task**: the business-level efficiency metric.

### Optimization levers

| Lever | Helps | Cost/risk |
|---|---|---|
| Prompt/context reduction | fewer input tokens, less prefill | may lose evidence or recall |
| Semantic cache | repeated requests become cheap | false positive or unauthorized reuse |
| Continuous batching | GPU utilization and throughput | scheduler complexity |
| Quantization | lower memory, faster inference | quality loss, kernel support |
| Mixed precision | speed/memory benefit | hardware dependency |
| Distillation | smaller cheaper student | training/eval cost, behavior drift |
| Pruning | smaller/faster model | uneven gains, quality regression |
| KV-cache optimization | longer contexts, decode efficiency | memory management complexity |
| FlashAttention/kernels | faster attention computation | implementation/hardware constraints |
| Speculative decoding | fewer target-model decode steps | acceptance-rate dependent |
| Autoscaling | matches capacity to demand | cold starts, GPU provisioning delay |

Optimization order: measure first, reduce unnecessary tokens, cache repeated work, tune batching, then consider model compression or infrastructure changes.

### Managed API vs self-hosting

Compare:

- quality ceiling and model availability;
- data residency and contractual controls;
- rate limits and burst capacity;
- unit economics at realistic traffic;
- engineering headcount and on-call burden;
- GPU utilization, idle capacity, and procurement lead time;
- vendor lock-in and exit cost.

A managed API can be cheaper at low/spiky volume even if token prices look high. Self-hosting can win at sustained volume only if utilization is high and operations are mature.

---

## Evaluation and Monitoring

### Offline vs online evaluation

| Offline | Online |
|---|---|
| golden datasets, replay, adversarial packs | production metrics, user outcomes, traces |
| controlled and repeatable | noisy but realistic |
| gates releases | detects drift and incidents |
| can be gamed or stale | measures what users actually experience |

Use both. Offline evals decide whether a release is eligible; online evals decide whether it is actually working.

### Classification and threshold metrics

For traditional ML systems:

- Precision = TP / (TP + FP)
- Recall = TP / (TP + FN)
- F1 = harmonic mean of precision and recall
- ROC-AUC measures ranking across thresholds
- PR-AUC is often more informative under class imbalance

Threshold selection should be cost-based. A fraud system with expensive manual review has a different threshold than a low-cost notification filter.

### Calibration

A calibrated 0.8 risk score means that among many similar cases scored 0.8, about 80% are positive. Calibration matters when probabilities feed decisions or downstream automation. Evaluate with reliability diagrams and Brier score; correct with Platt scaling or isotonic regression using held-out data.

### Generative evaluation

Use a harness such as RAGAS, DeepEval, or a custom runner. A good pack includes:

- normal user tasks;
- edge cases and missing evidence;
- multi-turn continuity;
- permission-sensitive cases;
- prompt injection and jailbreak regression cases;
- cost and latency measurement.

LLM-as-judge should have a rubric, examples, bias checks, human calibration, and confidence estimation. Do not let the same prompt family generate and judge without controls.

### Observability and drift

Capture traces across:

1. API request and user/tenant attribution.
2. retrieval queries and returned document IDs.
3. prompt/template version.
4. model/provider and parameters.
5. token usage, latency, and cost.
6. tool calls and validation results.
7. final outcome/user feedback.

Drift classes:

- **data drift**: input distribution changes;
- **concept drift**: relationship between inputs and desired outputs changes;
- **embedding drift**: new embedding model changes retrieval behavior;
- **prompt drift**: prompt edits change output distribution;
- **tool drift**: external APIs or schemas change;
- **population drift**: user mix or usage patterns change.

Alert on outcomes, not just distributions. A distribution shift is important when it correlates with quality, safety, cost, or latency degradation.

### Progressive delivery

```mermaid
flowchart LR
    Shadow[Shadow traffic\nno user impact] --> Canary[Small canary\n1-5% traffic]
    Canary --> Partial[Partial rollout]
    Partial --> Full[Full rollout]
    Canary -->|gate failure| Rollback[Automatic rollback]
    Partial -->|gate failure| Rollback
```

Gates can include p95 latency, error rate, groundedness pass rate, refusal accuracy, cost per task, safety incidents, and negative feedback. Prompt-only changes should use the same discipline as model changes.

---

## Security and Governance

### Threat landscape

OWASP LLM Top 10 risks include prompt injection, sensitive information disclosure, supply-chain vulnerabilities, data/model poisoning, improper output handling, excessive agency, system prompt leakage, vector/embedding weaknesses, misinformation, and unbounded consumption. Exact ordering can change by version; the architectural lesson is stable: model output and retrieved content are untrusted.

### Layered defenses

```mermaid
flowchart TD
    In[User input] --> Auth[AuthN + AuthZ]
    Auth --> Input[Input validation + injection controls]
    Input --> Retrieve[Permissioned retrieval]
    Retrieve --> Model[Model + constrained decoding]
    Model --> Output[Output schema + groundedness checks]
    Output --> Tools[Tool authorization + approval gates]
    Tools --> Audit[Audit log + monitoring]
```

No single filter is enough. Combine identity, data permissions, isolation, validation, constrained output, human approval, and audit.

### Privacy and data protection

- Classify PII before indexing or logging.
- Redact prompts, logs, traces, and responses when required.
- Encrypt in transit and at rest.
- Separate tenants through metadata enforcement and, where needed, physical/index isolation.
- Apply retention and deletion policies to vector stores as well as source databases.
- Protect embeddings: they can leak information about source documents and should be treated as sensitive data.

### Governance artifacts

- **Model card**: intended use, limitations, evaluation, training data summary.
- **Datasheet**: provenance and characteristics of datasets.
- **Fairness audit**: subgroup performance and harm analysis.
- **Prompt/policy registry**: versioned instructions, owners, approvals, rollback.
- **RAG citations/explanations**: evidence mapping for user-visible answers.
- **Risk framework alignment**: NIST AI RMF or internal equivalent.
- **Regulatory mapping**: EU AI Act and sector-specific requirements where applicable.

---

## Scaling and Platform Operations

### Platform architecture

At scale, AI platforms often combine:

- Kubernetes or ECS for service orchestration;
- GPU node pools and scheduling constraints;
- workflow orchestration such as Airflow, Prefect, Dagster, Kubeflow, or Ray;
- managed ML platforms such as SageMaker, Vertex AI, or Azure ML;
- centralized model/prompt registries;
- observability, cost attribution, and release automation.

GPU scheduling requires capacity planning: accelerator type, memory, utilization, fragmentation, node pools, autoscaling latency, quota, and fallback capacity.

### Planner/worker and human gates

Planner/worker patterns decompose complex tasks. Use human approval before high-risk execution. A useful approval UI includes:

- the proposed action and why;
- exact tool payload or diff;
- data accessed;
- estimated cost;
- blast radius;
- undo/rollback path;
- expiration time.

### Incident response

AI incidents can be quality incidents even when infrastructure is healthy. Runbooks should include:

1. Detect through outcome alert or user report.
2. Identify prompt/model/retrieval/tool/version correlation.
3. Freeze or roll back suspect versions.
4. Enable fallback behavior.
5. Preserve traces and examples.
6. Add regression cases before re-release.

### When not to use agents

Do not use agents when a deterministic workflow is safer and cheaper, when the task must be fully auditable, when tool access cannot be bounded, or when errors are irreversible. Agent autonomy is a liability unless the task genuinely requires dynamic decisions.

---

## Rapid Review Checklist

Be ready to draw:

- prototype → artifact → service → deployment → monitoring lifecycle;
- enterprise RAG with ACL-aware retrieval;
- inference serving path with prefill/decode/batching;
- offline eval → release gate → canary → rollback flow;
- layered LLM security architecture;
- cost/latency/quality trade-off table.

## References

- [R1] Google Cloud, *MLOps: Continuous delivery and automation pipelines in machine learning* — https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning
- [R2] Sculley et al., *Hidden Technical Debt in Machine Learning Systems* — https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems
- [R3] Google Cloud, *Training-serving skew* — https://cloud.google.com/blog/topics/developers-practitioners/monitor-models-training-serving-skew-vertex-ai
- [R4] MLflow documentation — https://mlflow.org/docs/latest/index.html
- [R5] AWS Well-Architected Framework, Machine Learning Lens — https://docs.aws.amazon.com/wellarchitected/latest/machine-learning-lens/welcome.html
- [R6] Weights & Biases artifacts documentation — https://docs.wandb.ai/guides/artifacts/
- [R7] Google SRE, *Service Level Objectives* — https://sre.google/sre-book/service-level-objectives/
- [R8] gRPC documentation — https://grpc.io/docs/
- [R9] vLLM documentation — https://docs.vllm.ai/
- [R10] Robertson & Zaragoza, BM25 — https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf
- [R11] Lewis et al., RAG — https://arxiv.org/abs/2005.11401
- [R12] Hu et al., LoRA — https://arxiv.org/abs/2106.09685
- [R13] Dao et al., *FlashAttention* — https://arxiv.org/abs/2205.14135
- [R14] OpenAI, *A practical guide to building agents* — https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- [R15] Hinton et al., *Distilling the Knowledge in a Neural Network* — https://arxiv.org/abs/1503.02531
- [R16] Jacob et al., *Quantization and Training of Neural Networks* — https://arxiv.org/abs/1712.05877
- [R17] Leviathan et al., *Fast Inference from Transformers via Speculative Decoding* — https://arxiv.org/abs/2211.17192
- [R18] RAGAS documentation — https://docs.ragas.io/
- [R19] DeepEval documentation — https://deepeval.com/docs/getting-started
- [R20] scikit-learn model evaluation — https://scikit-learn.org/stable/modules/model_evaluation.html
- [R21] scikit-learn probability calibration — https://scikit-learn.org/stable/modules/calibration.html
- [R22] OpenTelemetry documentation — https://opentelemetry.io/docs/
- [R23] NIST AI Risk Management Framework — https://www.nist.gov/itl/ai-risk-management-framework
- [R24] OWASP Top 10 for LLM Applications — https://genai.owasp.org/llm-top-10/
- [R25] OpenTelemetry GenAI semantic conventions — https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/README.md

## Source Track Reference

- ByteByteGo Live, public outline: [Build Production Grade AI Systems](https://live.bytebytego.com/courses/production-ai)
