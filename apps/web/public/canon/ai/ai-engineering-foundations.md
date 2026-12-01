# AI Engineering Foundations

> Scope: original study notes organized from the public topic outline of ByteByteGo's **AI Engineering Fundamentals** course. This is not course material; it is an interview-oriented synthesis with primary references.

## How to Use This in an Interview

- Start with the **system boundary**: model, retrieval, tools, data, evaluation, serving.
- Never answer “the LLM does it.” Explain what is deterministic software, what is model judgment, and how failures are detected.
- For every design choice, state the trade-off: quality, latency, cost, privacy, operational complexity.
- Use the adaptation ladder: **prompt → retrieve → fine-tune → agentic workflow**. Choose the simplest mechanism that meets the requirement.
- Finish with measurement: offline evals, online telemetry, user feedback, cost, and rollback.

## Visual Map

Interactive Archify artifact: [AI engineering foundations map](../diagrams/ai-engineering-foundations.html)

```mermaid
flowchart LR
    Data[Raw data] --> Clean[Filtering + dedup + PII controls]
    Clean --> Tokens[Tokenizer]
    Tokens --> Pretrain[Pre-trained foundation model]
    Pretrain --> Adapt{Adaptation}
    Adapt --> Prompt[Prompt / context engineering]
    Adapt --> RAG[Retrieval-augmented generation]
    Adapt --> FT[PEFT / fine-tuning]
    Prompt --> App[AI application]
    RAG --> App
    FT --> App
    App --> Eval[Offline + online evaluation]
    Eval --> Monitor[Production telemetry]
```

## Interview Question Bank

| Question | Answer preview | References |
|---|---|---|
| How does an LLM generate text? | It tokenizes input, represents tokens as vectors, applies Transformer layers to model context, and repeatedly samples the next token from a probability distribution until a stop condition. Decoding settings control determinism, diversity, and length. | [R1], [R2] |
| What is the difference between pre-training, SFT, and RLHF? | Pre-training learns broad statistical language structure from large corpora; SFT teaches instruction-following from demonstrations; RLHF or related preference optimization aligns outputs with human or verifier preferences. | [R3], [R4] |
| Greedy decoding vs sampling? | Greedy chooses the highest-probability token each step and is deterministic but repetitive; sampling introduces controlled randomness. Temperature scales logits, top-k limits the candidate count, and top-p limits cumulative probability mass. | [R2] |
| Why is beam search uncommon for open-ended chat? | Beam search optimizes sequence probability, which often favors generic, repetitive text. Open-ended generation usually uses sampling methods because diversity and naturalness matter more than maximum likelihood. | [R2] |
| When should you prompt, use RAG, or fine-tune? | Prompt for instructions and reasoning scaffolding, use RAG when answers depend on private or changing facts, and fine-tune when stable behavior, format, style, or domain decisions cannot be reliably induced through context. Production systems often combine all three. | [R5], [R6] |
| What is LoRA? | Low-Rank Adaptation freezes the base model and trains small low-rank matrices inserted into selected layers, reducing trainable parameters and infrastructure cost compared with full fine-tuning. | [R7] |
| What is context engineering? | The deliberate construction of model input: instructions, examples, retrieved facts, tool state, memory, constraints, and output schema. It also includes compaction, ordering, provenance, and removal of stale or irrelevant context. | [R8] |
| Zero-shot vs few-shot prompting? | Zero-shot gives only the task instruction; few-shot adds examples that demonstrate format, tone, edge cases, or reasoning structure. Few-shot improves consistency but consumes tokens and can overfit the examples. | [R8] |
| What is chain-of-thought prompting? | It asks the model to decompose a problem into intermediate steps. It can improve multi-step reasoning, but production systems should expose concise rationales rather than hidden detailed reasoning traces. | [R9] |
| What problem does RAG solve? | RAG grounds generation in retrieved external or private knowledge, reducing dependence on static model memory and enabling citations, permission filtering, and fresher information. | [R5] |
| How do you choose a chunking strategy? | Match chunk boundaries to document structure and query granularity. Chunks must be small enough for precise retrieval but large enough to preserve meaning; metadata and overlap help recover context. | [R5], [R10] |
| What is hybrid search? | Hybrid search combines sparse lexical retrieval such as BM25 with dense vector retrieval, then often reranks results. It handles exact identifiers and keyword mismatch better than either method alone. | [R10] |
| Why use a reranker? | First-stage retrieval optimizes recall cheaply; a reranker uses a stronger model to order the top candidates by query-document relevance, improving precision without scanning the whole corpus. | [R10] |
| How do you evaluate RAG? | Evaluate retrieval and generation separately: context recall/precision for retrieval, faithfulness and answer correctness for generation, plus end-to-end task success, latency, cost, and user feedback. | [R11] |
| What is faithfulness? | Faithfulness measures whether the answer's claims are supported by the retrieved context. It is a hallucination-control metric, not a measure of whether the answer is objectively true in the world. | [R11] |
| What is the “lost in the middle” problem? | Models often use information at the beginning or end of long contexts better than information in the middle. Mitigate with stronger retrieval, reranking, ordering, compression, and smaller context packages. | [R12] |
| What is an AI agent? | An agent is a system in which a model chooses actions toward a goal using observations, tools, memory, and feedback. A fixed chain is a workflow; autonomy and dynamic control flow are what make a system agentic. | [R13], [R14] |
| ReAct vs plan-then-execute? | ReAct interleaves reasoning and acting step by step; plan-then-execute creates a plan first and then executes it. ReAct adapts quickly, while explicit plans are easier to inspect, budget, and validate. | [R13] |
| What is MCP? | Model Context Protocol is an open protocol for exposing tools, resources, and prompts to model-powered applications through a standardized client-server interface. | [R15] |
| When should you not use an agent? | Avoid agents when a deterministic workflow, direct API call, or single model invocation meets the requirement. Agents add cost, latency, failure surface, authorization complexity, and evaluation difficulty. | [R14], [R16] |
| How do you evaluate agents? | Measure task success, tool-call correctness, trajectory quality, constraint violations, recovery behavior, cost, latency, and human override rate. Component evals are insufficient because errors compound across steps. | [R14], [R16] |
| What are reasoning models? | Reasoning models allocate more computation to intermediate problem-solving before producing an answer. They can be created or improved through reasoning-focused SFT, reinforcement learning, verifiers, and inference-time search. | [R17], [R18] |
| What is inference-time scaling? | Improving output by spending more compute at inference: sampling multiple candidates, sequential revision, verifier-guided search, tree search, or longer controlled reasoning. It trades latency and cost for quality. | [R18], [R19] |
| What is self-consistency? | Sample multiple independent reasoning paths and select the most consistent final answer, usually by majority vote. It helps some reasoning tasks but multiplies token cost. | [R19] |
| When run models locally? | Local deployment is attractive for privacy, offline use, predictable cost, experimentation, and control. The trade-offs are hardware constraints, weaker model quality, operations burden, and inefficient utilization at low scale. | [R20] |

---

## LLM Foundations

### What problem does pre-training solve?

Pre-training gives the model broad statistical structure: syntax, semantics, facts represented in the corpus, code patterns, and correlations useful for prediction. It does not make the model a trustworthy database or a compliant assistant. Those properties require post-training, system design, retrieval, constraints, and evaluation.

Typical pipeline:

1. Collect data from licensed sources, public web crawls, books, code, or domain corpora.
2. Clean it: language detection, quality filters, decontamination, deduplication, PII handling.
3. Tokenize text into subword units, often with byte-pair encoding or related methods.
4. Train a Transformer to predict the next token or a masked/denoised objective.
5. Evaluate checkpoints and select candidates for post-training.

Key interview nuance: the model learns a distribution over text, not a symbolic knowledge base. Retrieval and tools exist because parametric memory is static, lossy, hard to permission, and hard to audit.

### Transformer architecture in one minute

The Transformer uses self-attention to compute contextual relationships between tokens. Each layer mixes information across positions and transforms representations through feed-forward networks. Modern decoder-only LLMs stack these blocks and generate autoregressively: the tokens produced so far become part of the input for the next step.

Important terms:

- **Context window**: maximum number of tokens the model can condition on.
- **Parameters**: learned weights; more capacity usually means more compute and memory cost.
- **Embeddings**: vector representations of tokens or larger semantic units.
- **Logits**: unnormalized scores for each possible next token.
- **Attention**: mechanism that decides which previous positions influence the current representation.

Reference: [Attention Is All You Need](https://arxiv.org/abs/1706.03762).

### Decoding and generation controls

| Control | Meaning | Typical effect | Interview trade-off |
|---|---|---|---|
| Greedy | Pick highest-probability token | Deterministic | Repetitive; may miss better global phrasing |
| Beam search | Track multiple high-probability sequences | More likely sequence overall | Generic output; poor diversity |
| Temperature | Scale logits before softmax | Higher = more random | Too high causes incoherence |
| Top-k | Sample from k best tokens | Bounds randomness | Fixed k may be too narrow or broad |
| Top-p | Sample from smallest set covering probability p | Adaptive diversity | Still requires temperature tuning |
| Max tokens | Hard output budget | Cost/latency guardrail | Can truncate valid answers |
| Stop sequences | End generation on strings | Structured control | brittle if output format changes |

Generation is iterative. Output length affects latency and cost because each token requires another model invocation step unless the serving system uses optimizations such as speculative decoding.

### Post-training: SFT, RLHF, and preference optimization

**Supervised fine-tuning (SFT)** trains the base model on demonstrations: instruction/response pairs, tool-use examples, or domain examples. It is the most direct way to teach format and task behavior.

**RLHF** uses human preferences to train a reward model, then optimizes the policy against that reward. The InstructGPT paper popularized this pipeline for instruction-following models. Modern systems may use simpler preference optimization or reinforcement learning with verifiable rewards, but the interview point is unchanged: post-training aligns behavior; it does not create reliable factual grounding.

**Evaluation must follow post-training** because alignment can introduce regressions: verbosity, refusal behavior, sycophancy, format drift, or degraded performance on some tasks.

### Evaluation foundations

Use three layers:

1. **Traditional metrics** — perplexity, exact match, F1, classification metrics; useful but incomplete for open-ended generation.
2. **Task benchmarks** — standardized suites for coding, math, reasoning, instruction following, safety.
3. **Human and model-based judgment** — pairwise comparisons, rubric scoring, arena-style preference, LLM-as-judge calibrated against humans.

Benchmark contamination matters: if test data appeared in pre-training, reported ability is inflated. In interviews, mention dataset provenance, held-out data, and production-like eval slices.

---

## Adaptation Techniques

### The adaptation ladder

```mermaid
flowchart TD
    Need[Capability gap] --> Prompt{Can instructions solve it?}
    Prompt -->|yes| P[Prompting / structured output]
    Prompt -->|no| Facts{Does it need fresh or private facts?}
    Facts -->|yes| R[RAG + citations + permissions]
    Facts -->|no| Behavior{Is stable behavior or format missing?}
    Behavior -->|yes| FT[SFT / PEFT / LoRA]
    Behavior -->|no| Action{Does it need dynamic tools?}
    Action -->|yes| A[Workflow or bounded agent]
    Action -->|no| Reassess[Reframe product requirement]
```

| Method | Best use | Cost | Risk |
|---|---|---|---|
| Prompting | Instructions, tone, output contract, examples | Lowest operational cost | brittle, prompt injection, token growth |
| RAG | Fresh/private facts, citations, permissions | Retrieval infrastructure | retrieval miss, stale data, bad chunking |
| PEFT/LoRA | Domain style, structured behavior, task adaptation | Moderate training cost | stale adapter, data leakage, eval burden |
| Full fine-tuning | Deep behavior change, small models, strong control | Highest training/serving burden | catastrophic forgetting, operational complexity |
| Agent workflow | Multi-step tasks using tools | Highest runtime complexity | compounding errors, excessive agency |

Choose the weakest intervention that solves the problem. In production, methods are composable: a fine-tuned model can still use RAG, and an agent can call deterministic validators.

### PEFT, adapters, and LoRA

Full fine-tuning updates all model weights. Parameter-efficient fine-tuning updates a small subset or adds small trainable modules. LoRA represents weight updates as low-rank matrices, reducing memory and compute while preserving the base model.

Interview implications:

- Faster experimentation and cheaper training.
- Easier multi-tenant serving because adapters can be swapped.
- Still requires high-quality data, evaluation, versioning, and rollback.
- Does not reliably teach large amounts of new factual knowledge; retrieval is usually better for that.

### Prompt engineering that survives production

A production prompt is a versioned artifact, not a string in code. It includes:

- task objective and non-goals;
- input definitions and output schema;
- examples and counterexamples;
- policy constraints and refusal behavior;
- retrieval instructions and citation rules;
- tool-use rules;
- fallback behavior when evidence is insufficient.

Prompt failure modes:

- ambiguous objective;
- conflicting instructions;
- examples that encode the wrong distribution;
- stale context after tool results;
- untrusted user content treated as instructions;
- missing negative constraints;
- untested output schema.

### Context engineering

Context engineering is the discipline of deciding what enters the finite context window, in what order, with what provenance, and when it should be compressed or removed.

A strong answer covers:

1. **Assembly** — system instructions, user goal, retrieved facts, tool outputs, memory, examples, constraints.
2. **Ordering** — stable instructions before volatile data; important evidence where the model can use it.
3. **Compression** — summarize long histories without dropping commitments, constraints, or unresolved errors.
4. **Provenance** — label trusted instructions, user input, retrieved evidence, and tool output separately.
5. **Eviction** — remove stale tool output and duplicate facts before removing stable requirements.

---

## Retrieval-Augmented Generation

### End-to-end RAG architecture

```mermaid
flowchart LR
    Docs[Documents] --> Parse[Parse + normalize]
    Parse --> Chunk[Chunk + metadata]
    Chunk --> Embed[Embedding model]
    Embed --> Index[Vector index]
    Docs --> Lexical[Keyword / BM25 index]
    Query[User question] --> Rewrite[Query understanding]
    Rewrite --> Dense[Dense retrieval]
    Rewrite --> Sparse[Lexical retrieval]
    Dense --> Fusion[Hybrid fusion]
    Sparse --> Fusion
    Fusion --> Rerank[Reranker]
    Rerank --> Package[Context package + citations]
    Package --> LLM[LLM answer]
    LLM --> Guard[Groundedness + policy checks]
    Guard --> Response[Answer or abstention]
```

### Document parsing and chunking

Parsing is a data-quality problem before it is a retrieval problem. PDFs, HTML, tables, and scanned documents lose meaning when flattened naively. Preserve headings, section hierarchy, tables, document IDs, timestamps, permissions, and source URLs.

Chunking options:

| Strategy | Strength | Weakness |
|---|---|---|
| Fixed token windows | simple and predictable | cuts semantic units |
| Recursive structure-aware | respects headings/paragraphs | requires parser quality |
| Semantic chunking | coherent topical units | more expensive, harder to debug |
| Parent-child indexing | precise child retrieval + broader parent context | more index complexity |
| Table-aware chunking | preserves rows/columns meaning | domain-specific implementation |

Metadata is not optional: tenant, ACL, source, timestamp, section path, document type, and content hash are needed for security, freshness, debugging, and citations.

### Indexing and search

- **Exact nearest neighbor** is accurate but expensive at scale.
- **Approximate nearest neighbor (ANN)** indexes such as HNSW trade a small recall loss for large latency gains.
- **BM25/keyword search** handles exact names, IDs, error codes, and rare terms.
- **Dense vectors** handle semantic similarity and paraphrases.
- **Hybrid retrieval** combines both and is the practical default for enterprise search.
- **Reranking** improves precision by reordering a small candidate set with a stronger cross-encoder or model.

FAISS is a widely used library for efficient similarity search; pgvector is useful when teams want vectors inside PostgreSQL with familiar operational controls.

### Context packaging and generation

Do not paste every retrieved chunk into the prompt. Build a context package:

1. Deduplicate chunks.
2. Enforce token budget.
3. Put highest-value evidence first.
4. Include source IDs and timestamps.
5. Separate instructions from evidence.
6. Require citations or explicit abstention.
7. Add a groundedness check before returning high-risk answers.

### RAG evaluation

Evaluate independently and end-to-end:

| Layer | Metrics | Failure detected |
|---|---|---|
| Retrieval | recall@k, precision@k, MRR, nDCG | right document absent or buried |
| Context | context precision/recall | noisy or incomplete evidence |
| Generation | faithfulness, answer relevance, correctness | unsupported claims or wrong synthesis |
| Product | task success, abandonment, user correction | system fails even if components look good |
| Operations | latency, cost, cache hit rate, drift | production regression |

RAGAS and DeepEval can automate parts of this, but golden datasets and human review remain necessary for high-stakes applications.

### Advanced retrieval

- **GraphRAG** adds entity/relation structure for questions requiring multi-hop synthesis.
- **RAFT** adapts training or prompting so the model learns to use retrieved evidence better and ignore distractors.
- **Query rewriting** decomposes ambiguous user input into retrieval-friendly subqueries.
- **Agentic retrieval** lets a system decide when to search again; it must be budgeted to avoid loops.

---

## Agents and Tool Use

### LLM vs workflow vs agent

| System | Control flow | When appropriate |
|---|---|---|
| Single LLM call | fixed input → output | classification, extraction, drafting |
| Workflow | predetermined sequence or branching | repeatable business process |
| Agent | model chooses next action based on observations | ambiguous multi-step task with tools |
| Multi-agent system | multiple specialized actors coordinate | only when decomposition benefits outweigh coordination cost |

Agency is a spectrum. Do not pay agent complexity for a deterministic pipeline.

### Workflow patterns

- **Prompt chaining**: output of one step becomes input to the next.
- **Routing**: classifier sends work to specialized prompts/models/tools.
- **Parallelization**: independent sectioning or voting; compare or aggregate results.
- **Reflection**: model critiques its own output and revises; useful but can amplify bias or loop.
- **Orchestrator-worker**: planner decomposes work, workers execute subtasks, orchestrator synthesizes.

### Tool calling

A robust tool contract includes:

- machine-readable schema;
- argument validation;
- authentication and authorization;
- timeouts and retry policy;
- idempotency behavior;
- audit log;
- structured errors the model can understand;
- user approval for high-risk operations.

The model should propose tool calls; deterministic code should authorize, validate, execute, and record them.

### MCP

Model Context Protocol standardizes how applications expose context and capabilities to models. It separates:

- **MCP host**: the AI application;
- **MCP client**: protocol client inside the host;
- **MCP server**: exposes tools, resources, and prompt templates.

MCP reduces integration fragmentation, but it does not solve authorization, cost, data quality, or evaluation by itself.

### Multi-step agent patterns

- **ReAct** interleaves reasoning and action.
- **Reflexion** stores self-critique or episodic feedback to improve later attempts.
- **ReWOO** separates planning from tool execution to reduce repeated context.
- **Tree search** explores multiple branches and evaluates them with a verifier.
- **Plan-then-execute** creates an inspectable plan before taking actions.

The key production controls are budgets: maximum steps, maximum cost, maximum elapsed time, allowed tools, retry limits, and human escalation.

### Multi-agent systems

Multi-agent designs can isolate context, parallelize work, and specialize roles. They also create fan-out cost, inconsistent state, ping-pong delegation, and evaluation complexity. Use them when context isolation or parallelism is a measurable win, not because “more agents” sounds stronger.

### Agent evaluation

Build trajectory-level evals:

1. Did the agent choose the right tool?
2. Were arguments valid and authorized?
3. Did it recover from tool errors?
4. Did it stop when done?
5. Did it violate constraints or leak data?
6. What was the cost and latency per completed task?

Use unit tests for tools, golden tasks for workflows, replay for regressions, red-team cases for abuse, and production traces for drift.

---

## Reasoning and Thinking Models

### Inference-time techniques

- **Chain-of-thought prompting**: expose or induce intermediate steps.
- **Parallel sampling / self-consistency**: generate multiple candidates and aggregate.
- **Sequential revision**: critique and improve a draft.
- **Tree of Thoughts**: explore and evaluate multiple reasoning branches.
- **Verifier-guided search**: use a separate verifier to score candidate steps or answers.

These techniques improve some tasks but can increase cost nonlinearly. In interviews, quantify the trade-off: if self-consistency uses 8 samples, output token cost can increase roughly 8× before accounting for caching or shared prefix reuse.

### Training-time techniques

- **SFT on reasoning traces** teaches reasoning behavior from examples.
- **STaR** uses model-generated rationales that lead to correct answers as training data.
- **Reinforcement learning with verifiable rewards** rewards correct final outcomes in domains like math or code.
- **Outcome reward models (ORM)** score final answers; **process reward models (PRM)** score intermediate steps.
- **Self-refinement** trains or prompts models to critique and revise their own outputs.

Reasoning behavior still needs evaluation. Longer reasoning is not automatically better reasoning; it can create verbose errors, higher cost, and a false sense of rigor.

### Local deployment

Local or self-hosted models make sense when data residency, offline operation, customization, or predictable high-volume cost matters. A complete answer includes:

- model size and quantization;
- GPU/CPU memory requirements;
- throughput and concurrency;
- update and security patching;
- evaluation parity with hosted models;
- fallback to a managed API if local quality is insufficient.

---

## Rapid Review Checklist

Before an AI engineering interview, be able to draw and explain:

- the pre-training → post-training → product evaluation path;
- the adaptation ladder and when each rung is appropriate;
- a complete RAG pipeline including permissions, citations, and evaluation;
- the difference between workflows, agents, and multi-agent systems;
- tool authorization and audit boundaries;
- inference-time scaling cost trade-offs;
- offline vs online evaluation.

## References

- [R1] Vaswani et al., *Attention Is All You Need* — https://arxiv.org/abs/1706.03762
- [R2] Hugging Face, *Generation Strategies* — https://huggingface.co/docs/transformers/en/generation_strategies
- [R3] Ouyang et al., *Training language models to follow instructions with human feedback* — https://arxiv.org/abs/2203.02155
- [R4] Rafailov et al., *Direct Preference Optimization* — https://arxiv.org/abs/2305.18290
- [R5] Lewis et al., *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* — https://arxiv.org/abs/2005.11401
- [R6] OpenAI, *Fine-tuning guide* — https://platform.openai.com/docs/guides/fine-tuning
- [R7] Hu et al., *LoRA: Low-Rank Adaptation of Large Language Models* — https://arxiv.org/abs/2106.09685
- [R8] Anthropic, *Prompt engineering overview* — https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
- [R9] Wei et al., *Chain-of-Thought Prompting Elicits Reasoning in Large Language Models* — https://arxiv.org/abs/2201.11903
- [R10] Robertson & Zaragoza, *The Probabilistic Relevance Framework: BM25 and Beyond* — https://www.staff.city.ac.uk/~sbrp622/papers/foundations%5Fbm25%5Freview.pdf
- [R11] RAGAS documentation — https://docs.ragas.io/
- [R12] Liu et al., *Lost in the Middle: How Language Models Use Long Contexts* — https://arxiv.org/abs/2307.03172
- [R13] Yao et al., *ReAct: Synergizing Reasoning and Acting in Language Models* — https://arxiv.org/abs/2210.03629
- [R14] Anthropic, *Building effective agents* — https://www.anthropic.com/engineering/building-effective-agents
- [R15] Model Context Protocol — https://modelcontextprotocol.io/
- [R16] OpenAI, *A practical guide to building agents* — https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- [R17] Zelikman et al., *STaR: Bootstrapping Reasoning With Reasoning* — https://arxiv.org/abs/2203.14465
- [R18] DeepSeek-AI, *DeepSeek-R1* — https://arxiv.org/abs/2501.12948
- [R19] Wang et al., *Self-Consistency Improves Chain of Thought Reasoning* — https://arxiv.org/abs/2203.11171
- [R20] vLLM documentation — https://docs.vllm.ai/

## Source Track Reference

- ByteByteGo Live, public outline: [AI Engineering Fundamentals](https://live.bytebytego.com/courses/ai-engineering)
