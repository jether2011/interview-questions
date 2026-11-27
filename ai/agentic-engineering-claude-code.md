# Agentic Engineering with Claude Code

> Scope: original study notes organized from the public topic outline of ByteByteGo's **Build with Claude Code** course. The focus is transferable agentic engineering: context, validation, tooling, parallel execution, and feedback loops. Product behavior may evolve; verify against current Anthropic documentation before implementation.

## How to Use This in an Interview

Do not describe agentic coding as “letting AI write code.” Describe it as designing a controlled engineering system:

1. **Gather** — the agent reads code, docs, tests, and constraints.
2. **Act** — it makes a scoped change using tools and permissions.
3. **Verify** — tests, lint, type checks, browser checks, or hooks validate the result.
4. **Learn** — durable rules, skills, and memory reduce repeated mistakes.

The senior-engineer answer is about control surfaces: context quality, permission boundaries, verification automation, observability, and reviewable diffs.

## Visual Map

Interactive Archify artifact: [Agentic engineering loop](../diagrams/agentic-engineering-loop.html)

```mermaid
flowchart LR
    Goal[Engineering goal] --> Gather[Gather context\nrepo + docs + rules]
    Gather --> Plan[Plan + permission check]
    Plan --> Act[Act with tools\nedit / shell / MCP]
    Act --> Verify[Validate\ntests / hooks / browser]
    Verify -->|pass| Review[Human reviews PR]
    Verify -->|fail| Repair[Self-correct or stop]
    Repair --> Plan
    Review --> Memory[Update rules + skills + memory]
    Memory --> Gather
```

## Interview Question Bank

| Question | Answer preview | References |
|---|---|---|
| What is the agentic loop? | The agent gathers context, chooses and executes an action, observes the result, verifies it, and repeats or stops. Quality depends as much on context and validation as on the model. | [R1], [R2] |
| Why is context engineering important for coding agents? | A coding agent has finite working memory. Relevant conventions, architecture, commands, and constraints must be supplied at the right time; irrelevant or contradictory context increases cost and errors. | [R2], [R3] |
| What belongs in a `CLAUDE.md`? | Stable project facts: architecture, commands, coding conventions, forbidden actions, verification steps, ownership boundaries, and examples. Keep it concise and current; do not paste the whole repository. | [R2], [R3] |
| What is the “fresh and condensed” principle? | Give the agent a fresh, compact representation of the state it needs rather than an ever-growing transcript. Summarize durable facts, remove stale noise, and preserve unresolved constraints. | [R2], [R4] |
| What is lazy loading in agent context? | Load detailed documentation or domain knowledge only when the current task requires it, rather than filling the context window upfront. This improves signal-to-noise and reduces cost. | [R2], [R3] |
| What is a skill in an agentic coding system? | A reusable workflow packaged with instructions, examples, resources, and invocation metadata so the agent can perform a repeatable task consistently. Skills are operational procedures, not just prompts. | [R2], [R5] |
| When should you create a skill? | When a workflow is repeated, has a stable definition of done, benefits from project-specific knowledge, and can be verified. One-off exploratory work usually does not need a skill. | [R2], [R5] |
| What is MCP? | Model Context Protocol is an open protocol for connecting AI applications to external tools, resources, and prompts through a standardized client-server interface. | [R6] |
| When should you not use MCP? | When a simple CLI/API call is sufficient, when the server returns noisy or oversized output, when token cost outweighs value, or when security/scoping cannot be controlled properly. | [R6], [R7] |
| What is a self-correcting chain? | A loop in which the agent builds, inspects evidence such as screenshots or console output, detects a mismatch, repairs it, and verifies again without requiring a human to paste errors manually. | [R2], [R8] |
| Why use hooks with coding agents? | Hooks enforce deterministic validation or policy at lifecycle points: before/after tool use, on stop, on notification, or after subagent completion. They turn validation into infrastructure rather than memory. | [R2], [R9] |
| How do permissions reduce agent risk? | Permissions restrict which tools and actions the agent can perform autonomously. High-risk actions should require approval, be isolated, or be blocked entirely. | [R2], [R9] |
| Subagents vs separate agent instances? | Subagents are centrally managed and usually cheaper/simpler; separate instances or agent teams provide stronger isolation and parallelism but increase coordination, merge, and cost overhead. | [R2], [R10] |
| Why use git worktrees for parallel agents? | Worktrees isolate concurrent changes in separate working directories, reducing interference. They still require clear ownership boundaries, integration, conflict resolution, and validation. | [R10], [R11] |
| What is the review bottleneck? | If agents generate changes faster than humans can understand and validate them, review becomes the constraint. The solution is smaller scoped diffs, automated checks, evidence, and clear ownership—not more unreviewed output. | [R2], [R10] |
| What are the Five Pillars of agentic engineering? | Public summaries describe them as context engineering, agentic validation, agentic tooling, agentic codebases, and compound engineering. Treat this as a framework for designing the environment around the agent, not as a model feature. | [R12] |
| What is compound engineering? | Each completed task improves the system for the next task: better rules, tests, skills, docs, harnesses, and reusable context. The output is not only code; it is increased future leverage. | [R12], [R13] |
| How audit a codebase for AI-readiness? | Check whether architecture is documented, commands are discoverable, tests are fast and reliable, conventions are consistent, boundaries are clear, and verification can run unattended. | [R12], [R13] |
| What is a validation harness? | The automated combination of tests, lint, type checks, build, security checks, browser verification, fixtures, and hooks that lets agents validate work without a human manually reconstructing feedback. | [R2], [R8] |
| What is the human role in agentic engineering? | Humans define intent, constraints, architecture, acceptance criteria, risk boundaries, and final review. Agents execute and self-check; responsibility does not disappear. | [R2], [R12] |

---

## Claude Code Fundamentals

### The agentic loop

```mermaid
sequenceDiagram
    participant U as Engineer
    participant A as Agent
    participant R as Repository
    participant V as Validation harness
    U->>A: Goal + constraints
    A->>R: Inspect files, tests, docs, diffs
    A->>A: Plan next bounded action
    A->>R: Edit / execute tool
    A->>V: Run tests, lint, build, browser check
    V-->>A: Evidence: pass/fail/logs/screenshots
    alt verified
        A-->>U: concise result + reviewable diff
    else failed
        A->>A: diagnose and repair or stop
    end
```

A weak loop is “prompt → code → hope.” A strong loop is instrumented and repeatable.

### Permission model as a control surface

The public course outline names several modes: default, accept edits, plan, don't ask, and bypass permissions. Exact product names and behavior can change; the concept is stable:

| Control level | Appropriate use |
|---|---|
| read/plan only | unfamiliar repo, incident analysis, high-risk system |
| approve edits | normal development with human supervision |
| autonomous safe tools | sandboxed or well-tested project |
| broad autonomy | only with strong isolation, validation, and revocation |

Interview rule: autonomy must be earned through evidence. Do not bypass permissions because validation is weak; strengthen validation first.

### Context engineering for coding agents

The context window is finite working memory. Useful context is:

- current goal and non-goals;
- relevant architectural rules;
- exact commands and environment facts;
- ownership boundaries;
- examples of good patterns;
- failing test output or evidence;
- constraints from prior attempts.

Harmful context is:

- stale assumptions;
- entire files unrelated to the task;
- contradictory instructions;
- verbose logs without signal;
- duplicated conventions;
- unmarked generated guesses.

### Writing a durable `CLAUDE.md`

Keep it short enough to be read. Recommended sections:

```markdown
# Project Rules
- Language/framework/version
- Run/test/build commands
- Architecture boundaries
- Coding conventions
- Security rules
- Verification checklist
- Never do
```

A good `CLAUDE.md` changes outcomes because it prevents repeated mistakes. A bad one is a dumping ground. Every line should answer: “What mistake does this prevent?”

### Second Brain and persistent memory

A Second Brain is external project memory: architecture decisions, recurring failures, debugging notes, canonical commands, and domain facts. It persists across sessions and is lazy-loaded when relevant.

Rules:

- memory must be curated, not a transcript archive;
- store facts with provenance and date;
- remove superseded rules;
- separate user preference, project truth, and temporary task state;
- never store secrets.

### Lazy loading

Lazy loading means the agent starts with a compact map and retrieves detail only when needed. Example:

1. Load `CLAUDE.md` and architecture map.
2. Identify relevant module.
3. Read module docs and tests.
4. Load API contract only if the task crosses that boundary.

This reduces cost and improves attention.

---

## Automation with Skills

### Anatomy of a skill

A skill is a reusable workflow. A strong skill definition includes:

- name and trigger conditions;
- inputs and assumptions;
- exact procedure;
- required tools/resources;
- output format;
- validation criteria;
- escalation/failure behavior;
- examples and counterexamples.

A skill is not a macro prompt. It is operational knowledge encoded for repeated use.

### When skills pay off

Create skills for repeated work such as:

- triaging logs;
- generating release notes;
- running a migration checklist;
- validating a PR against project rules;
- creating architecture diagrams;
- updating API contracts;
- reproducing bugs.

Do not create skills for one-off work. Skill explosion creates maintenance burden: overlapping instructions, outdated workflows, and unclear precedence.

### Composability

Skills can call other skills when the workflow is stable. Example:

```text
/ship-feature
  → /inspect-repo-rules
  → /implement-with-tests
  → /validate-browser
  → /prepare-pr
```

Composition should be explicit. Hidden skill chains make debugging and cost attribution difficult.

---

## MCPs, CLIs, and Agentic Tooling

### What MCP solves

Before MCP, every tool integration had bespoke glue. MCP standardizes capability exposure through servers that provide tools, resources, and prompts. This makes integrations more portable across AI hosts.

MCP does not automatically make data safe, concise, reliable, or authorized. Those are still integration responsibilities.

### MCP adoption checklist

Before installing a server, ask:

- What decision or action does this enable?
- Is the output concise and machine-usable?
- Can permissions be scoped?
- Can secrets be kept out of context?
- What is the token cost of typical responses?
- Is a CLI or direct API simpler?
- Can output be validated?
- What happens when the server is unavailable?

### Browser automation and visual verification

Browser automation lets an agent inspect rendered output, screenshots, console errors, and user flows. This closes the gap between “code compiles” and “UI works.”

Self-correcting chain:

```text
build → launch → screenshot → compare against intent
  → inspect console/DOM → fix → rebuild → verify
```

This is powerful because evidence returns to the agent without human transcription.

### Hooks

Hooks are deterministic lifecycle automation. Examples:

- block dangerous commands;
- run formatter after edits;
- run tests before stop;
- capture notification when a subagent finishes;
- validate that required files were updated;
- create evidence artifacts for review.

Hooks are part of the control plane. They should be small, observable, fast, and version-controlled.

---

## Parallel Development and Multi-Agent Work

### Why parallelize

Parallel agents can reduce wall-clock time when work decomposes cleanly. Good parallel tasks have:

- independent files/modules;
- clear contracts;
- separate verification commands;
- low coupling;
- explicit ownership.

Bad parallel tasks share mutable architecture decisions or require constant negotiation.

### Git worktrees

A git worktree is a separate working directory attached to the same repository. It lets agents work concurrently without overwriting each other.

Operational rules:

1. One worktree per isolated task.
2. Shared API/contract defined before parallel implementation.
3. Frequent small commits.
4. Merge integration branch early.
5. Validate merged result, not just individual branches.

### Subagents vs agent teams

| Pattern | Strength | Cost/risk |
|---|---|---|
| Subagents | centralized control, focused delegation | parent context can still bottleneck |
| Separate instances | strong isolation, independent context | harder coordination and merging |
| Agent teams | specialization and parallelism | communication cost, duplicated work, review burden |

Choose based on coordination cost, not novelty.

### Notification and completion flow

Parallel agent systems need explicit completion signals:

- task owner;
- status;
- produced artifact/branch;
- validation evidence;
- unresolved risk;
- next integrator action.

Without this, the human becomes a manual message bus.

---

## The Five Pillars of Agentic Engineering

The public ByteByteGo outline introduces the framework but does not enumerate concise pillar names. Secondary summaries describe five interacting pillars: **context engineering, agentic validation, agentic tooling, agentic codebases, and compound engineering**. Treat this as a practical audit model rather than a rigid standard.

### 1. Context engineering

The agent must receive the right facts at the right time. Symptoms of failure: repeated questions, invented commands, stale assumptions, architecture violations.

Improvements: concise project rules, memory, architecture maps, lazy loading, clean examples.

### 2. Agentic validation

The agent must be able to verify its work. Symptoms: “done” claims without evidence, manual error pasting, flaky tests ignored, UI regressions discovered by humans.

Improvements: fast deterministic tests, lint/typecheck/build, browser validation, hooks, clear acceptance checks.

### 3. Agentic tooling

The agent needs safe, useful tools. Symptoms: oversized outputs, missing APIs, repetitive copy/paste, dangerous shell access, no way to inspect external systems.

Improvements: scoped MCP servers, CLIs, structured outputs, permission boundaries, audit logs.

### 4. Agentic codebase

The repository itself must be legible to agents. Symptoms: contradictory patterns, hidden conventions, unclear module ownership, missing docs, slow tests.

Improvements: consistent architecture, discoverable commands, examples, ADRs, strong typing, small modules.

### 5. Compound engineering

Every task should make the next task easier. Symptoms: same corrections repeated, no reusable skills, no memory update, review comments not converted into rules.

Improvements: turn postmortems into tests, review comments into rules, repeated workflows into skills, and recurring context into curated memory.

---

## Scaling Challenges and Controls

| Challenge | Symptom | Control |
|---|---|---|
| Context bloat | agent loses important constraints | compaction, lazy loading, memory hygiene |
| Skill explosion | overlapping/outdated workflows | ownership, inventory, retirement criteria |
| Review bottleneck | PRs pile up | smaller diffs, automated evidence, review checklist |
| Friction points | human repeatedly bridges tools | hooks, APIs, MCP/CLI automation |
| Evaluation gaps | no proof agent output improved | task benchmarks, regression tests, telemetry |
| Human bottleneck | every action waits for you | delegate verification, not accountability |

### Designing harnesses to eliminate friction

A harness is more than tests. It is the complete environment that lets an agent know whether work is correct:

- deterministic setup;
- seed data/fixtures;
- fast test pyramid;
- lint/type/build commands;
- browser/screenshot checks;
- contract tests;
- security scanning;
- pre-stop validation hooks.

### Capstone mental model

A production-grade agentic workflow looks like this:

1. Human writes a scoped implementation brief.
2. Agent loads rules and relevant context.
3. Agent plans and receives permission.
4. Work is isolated in a branch/worktree.
5. Hooks enforce formatting and validation.
6. Browser/API evidence confirms behavior.
7. Human reviews a concise diff with evidence.
8. Lessons become rules, tests, or skills.

---

## Rapid Review Checklist

Be ready to explain:

- gather → act → verify loop;
- why context quality determines output quality;
- what belongs in `CLAUDE.md` and what does not;
- when to create a skill;
- MCP value and token-cost trade-offs;
- how hooks create self-correcting systems;
- how to parallelize agents safely with worktrees;
- the five pillars as an audit framework.

## References

- [R1] Anthropic, *Claude Code overview* — https://docs.anthropic.com/en/docs/claude-code/overview
- [R2] ByteByteGo Live public outline — https://live.bytebytego.com/courses/claude-code
- [R3] Anthropic, *Claude Code memory* — https://docs.anthropic.com/en/docs/claude-code/memory
- [R4] Anthropic prompt engineering/context guidance — https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview
- [R5] Anthropic, *Claude Code skills* — https://docs.anthropic.com/en/docs/claude-code/skills
- [R6] Model Context Protocol — https://modelcontextprotocol.io/
- [R7] Anthropic, *Claude Code MCP* — https://docs.anthropic.com/en/docs/claude-code/mcp
- [R8] Anthropic, *Claude Code hooks* — https://docs.anthropic.com/en/docs/claude-code/hooks
- [R9] Anthropic, *Claude Code settings and permissions* — https://docs.anthropic.com/en/docs/claude-code/settings
- [R10] Anthropic, *Claude Code subagents* — https://docs.anthropic.com/en/docs/claude-code/sub-agents
- [R11] Git worktree documentation — https://git-scm.com/docs/git-worktree
- [R12] Sangam Pandey, *The Five Pillars of Agentic Engineering* — https://sangampandey.info/blog/agentic-engineering-five-pillars
- [R13] Anthropic, *Building effective agents* — https://www.anthropic.com/engineering/building-effective-agents

## Source Track Reference

- ByteByteGo Live, public outline: [Build with Claude Code](https://live.bytebytego.com/courses/claude-code)
