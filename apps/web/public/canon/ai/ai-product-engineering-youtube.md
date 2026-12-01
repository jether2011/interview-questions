# AI Product Engineering: Rebuild YouTube with AI

> Scope: original study notes organized from the public topic outline of ByteByteGo's **Rebuild YouTube with AI** course. This module connects product architecture, full-stack implementation, embeddings, generated media, deployment, and agent-directed development.

## How to Use This in an Interview

This is both a product-system-design and AI-engineering track. Structure answers as:

1. **Product surfaces** — home, watch, channel, search, shorts, subscriptions, upload/admin.
2. **System boundaries** — web app, database, storage/CDN, generated content pipeline, embeddings/search, analytics.
3. **MVP decomposition** — smallest verifiable slices, not a monolithic “build YouTube” request.
4. **AI workflow** — plan, implement, run, inspect, recover, commit.
5. **Production reality** — cost, latency, moderation, scale, observability, testing.

## Visual Map

Interactive Archify artifact: [AI video product architecture](../diagrams/ai-video-product-architecture.html)

```mermaid
flowchart LR
    User[Viewer / creator] --> Web[Next.js web app]
    Web --> Auth[Auth service]
    Web --> DB[(PostgreSQL + pgvector)]
    Web --> CDN[Image/video CDN]
    Upload[Upload flow] --> Storage[Media storage + CDN]
    Gen[GenAI content pipeline] --> Storage
    Gen --> DB
    Media[Video/image metadata] --> Embed[Multimodal embeddings]
    Embed --> DB
    DB --> Search[Search + related videos]
    Search --> Web
    Web --> Analytics[Watch-time analytics]
```

## Interview Question Bank

| Question | Answer preview | References |
|---|---|---|
| How would you scope a YouTube clone MVP? | Start with a small set of surfaces: home feed, watch page, channel page, search, upload, and basic auth. Defer ads, live streaming, full recommendations, monetization, and large-scale transcoding. | [R1], [R2] |
| Why use Next.js/React for this MVP? | They provide fast product iteration, server/client rendering options, a large ecosystem, and straightforward deployment. Real YouTube uses different internal systems, but the MVP optimizes learning and shipping speed. | [R2], [R3] |
| How decompose work for AI coding agents? | Create small, independently verifiable tasks with explicit acceptance criteria, file ownership, and validation commands. Each task should produce a reviewable diff and a runnable check. | [R4], [R5] |
| What is the AI-assisted implementation loop? | Plan → implement → run → inspect diff/behavior → fix or rollback → commit. Every successful increment is captured in git so recovery is cheap. | [R4], [R5] |
| Rollback vs fix forward? | Roll back when the current direction corrupts architecture or debugging cost exceeds restart cost; fix forward when the defect is localized and evidence shows a clear repair path. | [R4] |
| Why Postgres for the product database? | It supports relational modeling, transactions, JSON, full-text search, extensions, and pgvector for embeddings—useful for an MVP that wants fewer moving parts. | [R6], [R7] |
| Prisma vs Drizzle vs Kysely vs TypeORM? | They differ in typing, schema ownership, migration workflow, abstraction level, and operational transparency. The interview answer should justify trade-offs rather than name a default. | [R8], [R9] |
| What belongs in a video data model? | Users, channels, videos, media assets, upload status, visibility, thumbnails, durations, view events, likes, subscriptions, comments, and embedding vectors. Keep generated pipeline state separate from published content state. | [R6], [R7] |
| Why separate user and channel? | A user is an identity; a channel is a public content-owning surface. Separating them supports multiple channels per user and cleaner authorization/branding semantics. | [R1], [R2] |
| What is the generated content pipeline? | Use an LLM to plan concepts, generate consistent keyframes/images, generate or assemble video, store artifacts, write metadata, then index embeddings for discovery. Every artifact needs cost, provenance, and status tracking. | [R10], [R11] |
| Why use multimodal embeddings? | They place text, images, and sometimes video-related representations in a shared vector space, enabling semantic search and related-content retrieval across modalities. | [R12], [R13] |
| What is pgvector? | A PostgreSQL extension that adds vector storage and similarity search, allowing embeddings to live beside relational metadata in an MVP. | [R7] |
| How implement search with embeddings? | Embed the query at request time, perform nearest-neighbor search over indexed content vectors, join results to metadata/permissions, rank or blend with lexical signals, and return explainable results. | [R7], [R12] |
| How implement related videos? | Use a video's embedding or aggregated multimodal representation to find nearest neighbors, then mix in freshness, channel diversity, popularity, and user signals. Pure nearest neighbors are only a baseline. | [R7], [R14] |
| Why are real recommenders different? | Production recommenders use multi-stage retrieval/ranking, user history, contextual features, exploration, feedback loops, and explicit objectives—not just static nearest neighbors. | [R14], [R15] |
| How use likes as recommendation signals? | Aggregate embeddings of liked videos into a user taste vector or cluster profile, then retrieve nearby candidates. This is a simple personalization baseline but vulnerable to sparse and noisy signals. | [R14], [R15] |
| Why use a CDN for media? | Media objects are large and latency-sensitive. A CDN caches them near users, reduces origin bandwidth, and improves startup time. Video-specific services may also handle packaging/streaming. | [R16], [R17] |
| What is the upload pipeline? | Authenticated upload → virus/content validation → object storage → metadata row → processing/transcoding/package → thumbnails → publish/index → CDN invalidation or cache population. | [R16], [R17] |
| Why deploy MVPs on Vercel? | It provides git-connected deployment, environment management, previews, and low operational overhead for Next.js. Alternatives may be better for custom networking, long-running jobs, or cost/control at scale. | [R3], [R18] |
| How test AI-built features? | Combine unit tests, integration tests, contract tests, and browser-driven end-to-end checks. AI-driven Playwright testing can generate or maintain tests, but assertions must still encode real acceptance criteria. | [R19], [R20] |
| What production features are missing from a clone? | Large-scale transcoding, content moderation, copyright systems, ads/monetization, abuse detection, notifications, live streaming, sophisticated recommendations, multi-region resilience, and deep analytics. | [R1], [R15] |
| How track watch time? | Emit heartbeat/progress events from the player, batch them client-side, ingest asynchronously, validate session/user/video, and aggregate in an analytics store or dashboard. | [R15], [R20] |

---

## YouTube Architecture and Product Decomposition

### Core surfaces

A YouTube-like product is not one page. It is a set of connected surfaces:

- **Home feed**: discovery and personalization.
- **Watch page**: player, metadata, actions, comments, related videos.
- **Channel page**: identity, videos, subscriptions.
- **Search**: query input, filters, ranked results.
- **Shorts feed**: vertical, fast-swipe consumption.
- **Subscriptions**: followed-channel inventory.
- **Upload/admin**: creator and operational workflows.

A good MVP chooses a thin vertical slice through these surfaces. “Build YouTube” is not a task; “render a watch page from database-backed video metadata” is.

### Watch page deep dive

The watch page usually contains:

- video player and adaptive media URL;
- title, channel, description, timestamps;
- like/subscribe/share actions;
- comments or placeholder;
- related-video sidebar;
- view/watch-time instrumentation;
- error and loading states.

This one page touches almost every system: database, CDN, auth, embeddings/recommendations, analytics, and frontend state.

### Real YouTube vs MVP

Real YouTube operates at extreme scale with specialized internal infrastructure, video processing graphs, advanced recommendation systems, abuse defenses, global delivery, and product surfaces built by many teams. The MVP does not reproduce that. It teaches system decomposition, data flow, AI-assisted development, embeddings, and deployment.

Do not claim React is “how YouTube is built.” The course outline explicitly contrasts the MVP with real YouTube systems such as InnerTube and Polymer.

---

## AI-Assisted Coding Foundations

### Task decomposition for agents

Good agent tasks are:

- small enough to verify quickly;
- explicit about files and interfaces;
- constrained by existing conventions;
- testable through a command or browser check;
- independently committable.

Bad task:

> Build the whole YouTube clone.

Good task:

> Implement `/watch/[id]` so it loads a published video by ID, renders title/channel/description, plays the CDN URL, records a mock progress heartbeat, and passes `npm run test:watch`.

### Planning inside vs outside the coding tool

Use external reasoning for broad product decomposition and trade-off exploration. Use the coding tool's plan/execute loop for repository-aware implementation. The important control is a written contract before editing:

- goal;
- non-goals;
- API/data contract;
- affected files;
- validation commands;
- rollback condition.

### Ensemble opinions and verification

Asking multiple models for design opinions can expose blind spots, but consensus is not evidence. Verification comes from running the system, reading diffs, checking tests, and inspecting browser behavior.

### Failure recovery

Rules:

1. Commit every verified increment.
2. Treat uncommitted chaos as disposable.
3. Roll back when architecture drifts or the diff becomes unreadable.
4. Fix forward when the failure is localized and the evidence is clear.
5. Convert every failure into a rule, test, or checklist item.

### Framework choice

The public course outline frames framework selection with four questions. A practical version:

1. Does the framework fit the product's rendering and interaction model?
2. Does the team/agent ecosystem know it well?
3. Does it reduce operational complexity for the target deployment?
4. Will it survive the next product iteration without forcing a rewrite?

React + Next.js is a reasonable MVP choice because of ecosystem, deployment, and velocity—not because it is universally correct.

---

## Database, Generated Data, and Authentication

### From static to dynamic

Static mockups are useful for layout. The transition to a real product requires:

- schema design;
- migrations;
- seed data;
- server data access;
- loading/error states;
- admin CRUD;
- authentication and authorization.

### Simplified schema

```sql
users(id, email, password_hash, created_at)
channels(id, user_id, handle, name, description, created_at)
videos(id, channel_id, title, description, status, duration_seconds,
       media_url, thumbnail_url, visibility, published_at)
video_embeddings(video_id, embedding vector, model, updated_at)
likes(user_id, video_id, created_at)
subscriptions(user_id, channel_id, created_at)
watch_events(id, user_id, video_id, position_seconds, created_at)
```

Interview nuance: generated assets need status and provenance. A video may be `draft`, `processing`, `published`, `failed`, or `blocked`.

### ORM trade-offs

| Tool | Typical strength | Trade-off |
|---|---|---|
| Prisma | schema-first, migrations, generated client | abstraction can hide SQL/runtime behavior |
| Drizzle | TypeScript-first, SQL-close, lightweight | smaller ecosystem than older ORMs |
| Kysely | type-safe SQL builder | more manual schema/migration work |
| TypeORM | mature, decorator/entity style | complexity and runtime abstraction |

Choose based on team preference, type safety, migration discipline, transparency, and operational debugging.

### Generated content pipeline

```mermaid
flowchart TD
    Brief[Content brief] --> Plan[LLM plan: titles, personas, scenes]
    Plan --> Key[Consistent keyframe/base image]
    Key --> Edit[Image edits / variations]
    Edit --> Video[Video generation or assembly]
    Video --> Store[Object storage + CDN]
    Store --> Meta[Postgres metadata]
    Meta --> Embed[Embeddings index]
    Embed --> Discover[Search / feed / related]
```

Cost ladder:

1. text-only metadata generation;
2. image generation;
3. video generation;
4. human review/editing;
5. storage and delivery.

Every generation job should record model, prompt/configuration, cost, seed/version where available, output artifact, and status.

### Authentication and upload

Start with email/password or a managed auth library. Extend later to OAuth providers or magic links. Security basics:

- hash passwords with a modern password hashing function;
- use secure cookies/session handling;
- enforce authorization server-side;
- validate file type/size;
- separate upload initiation from publish authorization;
- scan or moderate content before public release where needed.

Upload flow:

```mermaid
sequenceDiagram
    participant U as Creator
    participant W as Web app
    participant S as Storage/CDN
    participant D as Postgres
    participant P as Processing worker
    U->>W: select video + metadata
    W->>S: upload asset
    W->>D: create video row (status=processing)
    D->>P: enqueue processing
    P->>S: package/transcode/thumbnail
    P->>D: update assets + status=published
    W->>U: show published video
```

---

## Search, Related Videos, and Embeddings

### Discovery modalities

- text query → video;
- video → related videos;
- user taste → candidate videos;
- image/frame → visually similar content;
- multimodal query → mixed media retrieval.

The MVP can start with text/video embeddings and expand.

### Embedding types

- **Text embeddings** represent titles, descriptions, queries.
- **Image embeddings** represent thumbnails/keyframes.
- **Video embeddings** represent temporal visual content, often expensive and complex.
- **Multimodal embeddings** map multiple modalities into a shared space for cross-modal search.

CLIP is a foundational image-text contrastive model. Newer multimodal embedding models may improve quality or coverage, but model choice should be evaluated on your corpus and queries.

### Why pgvector for the MVP

pgvector lets the team store embeddings in PostgreSQL and query them with SQL. Benefits:

- one operational system for metadata and vectors;
- joins with permissions/status/channel data;
- transactions and backups;
- simpler architecture.

Limitations appear at very large scale, high QPS, or specialized indexing requirements. Dedicated vector databases may then be justified.

### Search implementation

1. Generate embeddings offline for titles/descriptions/thumbnails.
2. Store vector, model name, dimension, version.
3. Embed the query at request time.
4. Search nearest neighbors filtered by visibility/permissions.
5. Blend or compare with lexical search.
6. Rank with freshness/popularity/user signals if available.
7. Log clicks and downstream watch time.

Pseudo-SQL:

```sql
SELECT v.id, v.title, v.thumbnail_url,
       e.embedding <=> $1 AS distance
FROM video_embeddings e
JOIN videos v ON v.id = e.video_id
WHERE v.status = 'published' AND v.visibility = 'public'
ORDER BY e.embedding <=> $1
LIMIT 20;
```

Exact operator and index configuration depend on pgvector version and distance type.

### Related videos

Baseline: nearest neighbors of the current video embedding. Improvements:

- exclude same video and duplicates;
- diversify by channel/topic;
- blend popularity and freshness;
- use user watch/like history;
- filter low-quality or unsafe content;
- cache candidate sets.

### Real recommender systems

Production recommenders often use:

1. candidate generation from multiple sources;
2. feature-rich ranking models;
3. contextual re-ranking for diversity/exploration;
4. feedback loops based on impressions, clicks, watch time, satisfaction;
5. safety and policy constraints.

Nearest-neighbor retrieval is a useful educational baseline, not a full recommender.

---

## Deploy, Polish, and Real-World Workflows

### Shipping to production

Vercel deployment flow:

1. Connect repository.
2. Configure environment variables/secrets.
3. Deploy preview branches automatically.
4. Promote production through main branch or configured flow.
5. Monitor logs, analytics, errors, performance.

Vercel is attractive for Next.js because deployment is integrated. Long-running workers, large media processing, custom networking, or cost-sensitive high-volume workloads may need separate infrastructure.

### Team workflows with AI

The course outline mentions Linear + MCP, Slack tasks, cloud agents, and Devin-style workflows. Generalize carefully:

- tickets become scoped implementation briefs;
- agents read tickets through controlled integrations;
- branches/PRs link back to tickets;
- validation evidence is attached;
- humans review and prioritize.

The important concept is work orchestration, not a specific vendor.

### Watch-time tracking

Client sends heartbeat events:

```json
{
  "video_id": "v_123",
  "position_seconds": 42,
  "session_id": "s_abc",
  "event": "progress",
  "ts": "2026-11-27T12:00:00Z"
}
```

Backend considerations:

- batch events to reduce request volume;
- authenticate but tolerate anonymous sessions if product allows;
- deduplicate retries;
- validate monotonic position within reason;
- asynchronously aggregate;
- separate raw events from reporting tables.

### Admin dashboards

Useful operational views:

- uploads by status;
- failed generation/processing jobs;
- watch-time aggregates;
- search queries with no results;
- cost per generated asset;
- moderation queue;
- user/channel management.

### AI-driven testing

Playwright can validate browser behavior. AI can help generate test cases, selectors, or reproduce user flows, but tests still need deterministic assertions:

- page renders expected data;
- upload creates correct status;
- search returns indexed content;
- watch event is emitted;
- unauthorized users cannot access admin actions.

AI-generated tests that merely mirror the implementation are weak tests.

### Advanced topics and missing pieces

A serious YouTube-scale design would add:

- distributed transcoding and packaging;
- adaptive bitrate streaming;
- content moderation and copyright enforcement;
- abuse/spam detection;
- notification systems;
- analytics pipelines;
- ads/monetization;
- multi-region storage/delivery;
- large-scale recommendation feedback loops;
- incident response and cost governance.

---

## Rapid Review Checklist

Be ready to draw:

- the core surfaces and how they connect;
- database schema for users/channels/videos/watch events;
- upload and processing sequence;
- generated media pipeline;
- embedding search and related-video architecture;
- deployment and observability boundaries;
- an agent task decomposition for one feature.

## References

- [R1] ByteByteGo Live public outline — https://live.bytebytego.com/courses/youtube-ai
- [R2] Next.js documentation — https://nextjs.org/docs
- [R3] Vercel documentation — https://vercel.com/docs
- [R4] Anthropic, *Building effective agents* — https://www.anthropic.com/engineering/building-effective-agents
- [R5] Anthropic Claude Code overview — https://docs.anthropic.com/en/docs/claude-code/overview
- [R6] PostgreSQL documentation — https://www.postgresql.org/docs/
- [R7] pgvector repository — https://github.com/pgvector/pgvector
- [R8] Prisma documentation — https://www.prisma.io/docs
- [R9] Drizzle ORM documentation — https://orm.drizzle.team/docs/overview
- [R10] OpenRouter documentation — https://openrouter.ai/docs
- [R11] Cloudflare Stream documentation — https://developers.cloudflare.com/stream/
- [R12] Radford et al., *Learning Transferable Visual Models From Natural Language Supervision* (CLIP) — https://arxiv.org/abs/2103.00020
- [R13] Cohere embeddings documentation — https://docs.cohere.com/docs/embeddings
- [R14] Covington et al., *Deep Neural Networks for YouTube Recommendations* — https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/
- [R15] Google Cloud architecture center, recommendation systems overview — https://docs.cloud.google.com/architecture/genai-product-recommendations
- [R16] Cloudflare CDN documentation — https://developers.cloudflare.com/cache/
- [R17] AWS CloudFront documentation — https://docs.aws.amazon.com/cloudfront/
- [R18] Next.js deployment documentation — https://nextjs.org/docs/app/building-your-application/deploying
- [R19] Playwright documentation — https://playwright.dev/docs/intro
- [R20] OpenTelemetry documentation — https://opentelemetry.io/docs/

## Source Track Reference

- ByteByteGo Live, public outline: [Rebuild YouTube with AI](https://live.bytebytego.com/courses/youtube-ai)
