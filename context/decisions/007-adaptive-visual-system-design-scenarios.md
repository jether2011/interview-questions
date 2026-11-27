# Decision: Adaptive Visual Models and Expanded System Design Scenarios

## Context

After using the second public iteration, the user identified three product problems:

1. Excalidraw was present in every general topic even though whiteboard practice is primarily needed for system-design interviews.
2. Archify diagrams were static embeds and did not react to the selected question or guided design step.
3. The System Design Lab had only five scenarios, which was not enough coverage for deliberate practice.

The user also pointed to the Archify proof gallery as evidence that Archify can support many visual-model use cases, not only a small fixed set of diagrams.

## Decision

1. **Restrict Excalidraw to the System Design Lab.** General topics now have four modes: Content, Q&A practice, Visual model, and Review. Drawing practice remains available per system-design scenario because whiteboarding is a core system-design interview skill.
2. **Treat visual models as state-dependent references.** The general topic app stores a per-question visual mapping (`diagram` + `focus`) in generated study data. Visual mode deep-links into Archify using `?embed=1#focus=<node-id>` and updates when the selected question changes.
3. **Use a canonical scenario dataset.** System Design Lab scenarios are authored in `data/system-design-scenes.json` and compiled into `app/assets/design-data.js` by `tools/build_design_data.py`.
4. **Generate scenario-specific Archify candidates.** `tools/build_design_archify.py` converts scenario nodes and edges into Archify architecture IR files under `archify/`; final artifacts are validated and published under `diagrams/`.
5. **Synchronize scenario visuals with guided steps.** System Design Lab uses hash-only Archify navigation when the scenario remains unchanged and reloads the iframe when the scenario changes. Each guided step has a stable focus node.
6. **Expand the lab to sixteen scenarios.** Coverage now includes scaling, caching/CDN, sharding/consistent hashing, URL shortener, rate limiter, notification system, chat system, request lifecycle, load balancing, replication/failover, unique IDs, consensus/leader election, queues/events, realtime updates, news feed, and observability.

## Rationale

- Retrieval practice, reading, and review do not require a drawing canvas in every topic; removing it reduces noise.
- System-design interviews explicitly test visual reasoning and whiteboard communication, so Excalidraw is most valuable in the lab.
- Focused Archify links preserve one authoritative artifact per topic/scenario while making the visible detail adapt to learner context.
- A canonical scenario dataset prevents duplication between the interactive node/edge lab, generated app data, and Archify IR.
- Sixteen smaller scenarios support repeated practice across foundational primitives and end-to-end product designs.

## Alternatives Considered

1. **Keep Excalidraw in every topic:** Rejected because it diluted the study flow and did not match the primary use case.
2. **Create one static diagram per topic only:** Rejected because static embeds did not respond to learner context.
3. **Hand-author every scenario HTML artifact:** Rejected because sixteen scenarios would be difficult to keep synchronized with the interactive scene data.
4. **Use the generic scaling diagram for all scenarios:** Rejected because scenario-specific component names and relationships are important for recall.
5. **Introduce a frontend framework:** Rejected again; the static dependency-free architecture remains sufficient.

## Consequences

- Question visual mappings are heuristic for non-system-design topics and should be refined as diagrams become more granular.
- Scenario changes must update `data/system-design-scenes.json`, regenerate `app/assets/design-data.js`, regenerate Archify IR candidates, and finalize changed Archify artifacts.
- Archify focus behavior depends on stable node IDs; renaming nodes is a breaking change for deep links.
- The lab remains client-side and static; progress and whiteboards are local to the browser.

## Status

- **Created**: 2026-11-27
- **Status**: Accepted
