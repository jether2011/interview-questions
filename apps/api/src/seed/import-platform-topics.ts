import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedModule } from './seed.module';
import { ContentService } from '../content/content.service';
import { loadConfig } from '../config';

/**
 * P3 — seeds the "platform meta" topic series: the platform taught as a case
 * study of itself. Five GLOBAL topics, category 'platform'. Idempotent upsert.
 *
 * Sensitivity gate (enforced by construction, reviewed in PR):
 *  - no secrets, env values, credentials, internal IPs, rate-limit parameters
 *  - no docker-internal hostnames in student-facing text; compose service
 *    names (gateway, backend-proxy, web, api) are architecture, not secrets
 *  - ADRs referenced by title only, never copied
 */

interface PlatformTopic {
  slug: string;
  title: string;
  summary: string;
  questions: Array<{ question: string; answer: string; focus?: string }>;
  sections: Array<{ title: string; body: string }>;
  references: Array<{ label: string; url: string }>;
}

const TOPICS: PlatformTopic[] = [
  {
    slug: 'platform-architecture',
    title: 'Platform architecture: the edge chain',
    summary:
      'How a request travels from the browser to the database: gateway, SSR web, backend-proxy, api, MongoDB, Redis — and why each hop exists.',
    questions: [
      {
        question: 'What are the hops of the platform edge chain, in order?',
        answer:
          'Browser → gateway (nginx, the only public port) → either the Next.js web server (pages, SSR) or the backend-proxy (everything under /api/) → the NestJS api → MongoDB and Redis. No client ever talks to the api directly.',
        focus: 'edge chain order'
      },
      {
        question: 'Why does the api sit behind a dedicated backend-proxy instead of being exposed by the gateway directly?',
        answer:
          'Defense in depth with a single door. The backend-proxy is the only service allowed to reach the api, and it only accepts /api/ traffic forwarded from the gateway or the web server SSR. The api trusts exactly one caller, which makes the trust boundary auditable and keeps application secrets off the edge.',
        focus: 'trust boundary'
      },
      {
        question: 'Where is rate limiting applied in this architecture, and why there?',
        answer:
          'At the edge, in nginx, before traffic reaches application code. Edge-level limiting sheds abusive load at the cheapest point in the chain and keeps the api consistent in what it sees. The shape matters — per-client-IP buckets on the public endpoints — the exact parameters are operational detail, not architecture.',
        focus: 'rate limiting shape'
      },
      {
        question: 'Which stores does the api use and what is each one for?',
        answer:
          'MongoDB is the system of record: users, content catalogs, recall state, api keys. Redis is the ephemeral sidecar: session/refresh-token families and rate-limit-adjacent state where expiry and fast lookup matter more than durability.',
        focus: 'data stores'
      },
      {
        question: 'How do the healthchecks reinforce the trust chain?',
        answer:
          'Each proxy exposes its own health endpoint and checks the next hop before forwarding — the gateway can only be healthy if the web server is, the backend-proxy only if the api is. A broken interior link surfaces at the edge immediately instead of as a hanging user request.',
        focus: 'healthchecks'
      }
    ],
    sections: [
      {
        title: 'The request path',
        body: 'Every external request enters through one nginx gateway. Page requests go to the Next.js web server, which server-renders the shell and hydrates the client app. API calls — whether from the browser or from the SSR pass — are forwarded to the backend-proxy, the single door into the NestJS api. The api owns all business rules and talks to MongoDB (system of record) and Redis (ephemeral state). Nothing bypasses this chain: there is no public port on the api, the database, or the cache.'
      },
      {
        title: 'Why a proxy per trust zone',
        body: 'The chain is not one reverse proxy with many routes but a series of small proxies, each enforcing one trust decision. The gateway decides what the internet may ask for. The backend-proxy decides what may reach application code at all. The api trusts only the backend-proxy and validates every credential itself regardless. Compromising one layer does not implicitly compromise the next — each hop is a place where a mistake or an attack stops being transparently forwarded.'
      },
      {
        title: 'What is deliberately not here',
        body: 'No service mesh, no east-west traffic between application services, no public api hostname. For a content platform of this size the operational cost of a mesh buys nothing the proxy chain does not already provide. The architecture optimizes for being explainable in one diagram — which is itself a scalability property, of the team rather than the traffic.'
      }
    ],
    references: [
      { label: 'NGINX reverse proxy documentation', url: 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html' },
      { label: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/' }
    ]
  },
  {
    slug: 'platform-content-lanes',
    title: 'Platform content lanes: curated global vs tenant-private',
    summary:
      'Two content lanes, one catalog: how GLOBAL curated content and PRIVATE tenant content coexist, and how automation writes safely.',
    questions: [
      {
        question: 'What are the two content scopes and who can write each?',
        answer:
          'GLOBAL is the curated catalog every learner sees — written only by platform developers through the admin lane. PRIVATE is tenant-owned content — written by an authenticated user or their automation through the integration lane. Scope is forced structurally by the lane, never chosen by the caller.',
        focus: 'scopes'
      },
      {
        question: 'Why is scope forced by the lane instead of being a request field?',
        answer:
          'Because a writable scope field is a privilege-escalation bug waiting to be submitted. If the integration API accepted scope: GLOBAL, any tenant key could publish into everyone\'s catalog. Forcing the scope server-side per lane makes the wrong thing impossible rather than merely validated against.',
        focus: 'structural enforcement'
      },
      {
        question: 'How does the integration lane authenticate, and what do its scopes mean?',
        answer:
          'With opaque api keys passed in the x-api-key header, minted per user in their account settings. Keys carry read and/or write scopes: read lists and fetches the caller\'s own content, write creates and patches it. Keys can be revoked instantly, and a revoked or unknown key is a 401 — an insufficient scope is a 403.',
        focus: 'api keys'
      },
      {
        question: 'How does multitenancy isolate PRIVATE content?',
        answer:
          'Every content document carries scope plus tenantId and ownerId. Reads merge the GLOBAL catalog with the caller\'s own PRIVATE documents; one tenant\'s private content is invisible to every other tenant. Uniqueness is enforced per (slug, scope, tenant) so a private topic can shadow a global slug without corrupting the shared catalog.',
        focus: 'tenancy'
      },
      {
        question: 'What validation does automation-generated content pass through?',
        answer:
          'The same zod contracts as the human lanes — one schema, one enforcement point. Titles, slug shape, array caps, and for scenarios cross-field geometry: edges must reference real nodes and step indices must stay in bounds. Violations return 422 with per-field issues, so automation can correct and retry deterministically.',
        focus: 'validation'
      }
    ],
    sections: [
      {
        title: 'One catalog, two lanes',
        body: 'The study app renders a merged catalog: the curated GLOBAL content plus whatever the signed-in learner has written privately. Curation quality is a product decision — system design scenarios are developer-produced only — while the private lane exists so a learner can adapt the platform to their own interview target: import notes, draft questions, automate enrichment with an LLM, without waiting for editorial review.'
      },
      {
        title: 'The three write lanes',
        body: 'Admin lane: session-authenticated, CSRF-protected, writes GLOBAL — this is what the studio UI uses. Personal lane: session-authenticated, writes the caller\'s PRIVATE scope — what an in-app editor would use. Integration lane: api-key authenticated, writes the key owner\'s PRIVATE scope — what scheduled automation uses, for example a recurring LLM task that enriches a topic with fresh market research. All three converge on the same zod contracts and the same content service.'
      },
      {
        title: 'Why automation gets its own lane instead of a session',
        body: 'Sessions are for browsers: they rotate, they expire, they are bound to CSRF tokens. Automation needs a credential that is boring — a static key with explicit scopes, revocable in one click, usable from a cron job or an LLM agent without a browser. Keeping the two credential kinds separate means a leaked automation key never implies a hijacked session, and a revoked session never silently kills a pipeline.'
      }
    ],
    references: [
      { label: 'OWASP cheat sheet: multi-tenant data isolation principles', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Multitenant_Architecture_Cheat_Sheet.html' }
    ]
  },
  {
    slug: 'platform-recall-loop',
    title: 'Platform recall loop: server-authoritative scheduling',
    summary:
      'Why spaced repetition state lives on the server, how questions are keyed by content hash, and what the four ratings do.',
    questions: [
      {
        question: 'Why is recall state server-authoritative instead of client-stored?',
        answer:
          'Three reasons: the schedule is the product\'s core promise, so it must survive cache clears and device switches; a client-side schedule is trivially gameable, corrupting the learner\'s own statistics; and server-side state lets the platform answer "what is due today" across all topics in one query, which is what the review surface is built on.',
        focus: 'server authority'
      },
      {
        question: 'How is a question identified across edits and reordering?',
        answer:
          'By a sha256 hash of its normalized question text — not by array index. Reordering questions inside a topic, or inserting new ones, leaves every existing key stable, so recall progress survives content edits. The trade-off: editing a question\'s text creates a new key and starts its schedule fresh, which is the correct semantics — it is arguably a different question.',
        focus: 'content hashing'
      },
      {
        question: 'What do the four ratings mean for the schedule?',
        answer:
          'again — the recall failed; the interval collapses and the card returns soon. hard — recalled with effort; the interval grows slowly. good — the expected case; the interval grows by the standard factor. easy — effortless; the interval grows aggressively. The scheduler adjusts interval and ease per card, so difficult questions cluster and mastered ones fade out.',
        focus: 'ratings'
      },
      {
        question: 'What does the practice loop look like end to end?',
        answer:
          'Learn the question in context, then rate your recall. Ratings write server-side recall state with a due date. The review surface queries everything due across topics, so practice becomes a single daily queue rather than per-topic bookkeeping. Repetition quality — honest rating — is the learner\'s half of the contract; scheduling is the platform\'s.',
        focus: 'study loop'
      },
      {
        question: 'Why hash the normalized text rather than the raw markdown?',
        answer:
          'Normalization — whitespace collapsing, casing, punctuation trimming — makes the key robust to cosmetic edits. A typo fix should not reset a learner\'s schedule; a substantive rewrite should. Where exactly that line sits is a product judgment encoded in what the normalizer strips.',
        focus: 'normalization'
      }
    ],
    sections: [
      {
        title: 'The shape of the loop',
        body: 'Learn → rate → review. Every question in the catalog can enter the loop. Rating writes a recall-state document keyed by (user, question-hash) carrying the current interval, ease, and due date. The review queue is a server query: everything where due <= now, ordered for a mixed session. This is the classic spaced repetition shape — the design decisions are in what is keyed, who owns the schedule, and what edits invalidate progress.'
      },
      {
        title: 'Why not client-side with sync',
        body: 'A client-side scheduler with later sync looks cheaper until you enumerate the failure modes: clock skew rewriting intervals, two devices diverging then merging, private browsing silently losing weeks of progress, a corrupted local store with no recovery path. Server-authoritative state has one failure mode — the server is down — and the platform is unusable then anyway. Simplicity of reasoning is the feature.'
      },
      {
        title: 'What the hash keying buys operations',
        body: 'Content editors can reorder, split, and merge topics freely — recall state follows the text, not the position. The migration cost is zero because there is nothing to migrate: keys are recomputed from content at write time. The recall collection is the only progressive state in the entire content domain, which is what makes the rest of the catalog freely rewritable.'
      }
    ],
    references: [
      { label: 'Spaced repetition research overview (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Spaced_repetition' },
      { label: 'sha256 — NIST secure hash standard', url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final' }
    ]
  },
  {
    slug: 'platform-visual-pipeline',
    title: 'Platform visual pipeline: Archify artifacts and media',
    summary:
      'How interactive diagrams reach the browser: convention-based artifact resolution, graceful absence, canvas geometry in the scenario document, and the media lane.',
    questions: [
      {
        question: 'How does the system design lab find the Archify diagram for a scenario?',
        answer:
          'Purely by convention: /diagrams/system-design-lab-<slug>.html, served as a static public file. There is no database field mapping scenarios to diagrams — if the artifact exists at the conventional path, the panel renders; the coupling is the slug.',
        focus: 'convention over configuration'
      },
      {
        question: 'What happens when a scenario has no diagram artifact yet?',
        answer:
          'Nothing visible — and that is the design. The client probes the conventional URL once per session; if it misses, the panel is not rendered at all. A missing diagram must never appear as a broken iframe or an embedded 404 page, because outline scenarios legitimately have no canvas yet. Absence is a state, not an error.',
        focus: 'graceful absence'
      },
      {
        question: 'Where does the interactive canvas geometry live?',
        answer:
          'In the scenario document itself: nodes, edges, steps, checklist, focus. A scenario graduated from outline to interactive is the same document with real geometry — the canvas is a rendering of data, not a separate artifact. This is what makes the studio editor possible: editing a scenario edits what the canvas draws.',
        focus: 'geometry as data'
      },
      {
        question: 'Why are the Archify artifacts static files rather than generated at request time?',
        answer:
          'Validation cost is paid once, at author time. Each artifact is generated, validated, and browser-checked before it ships; at runtime it is immutable static HTML served straight from the edge chain with zero compute. The artifact pipeline trades runtime flexibility for runtime certainty — the right trade for content that changes less often than it is viewed.',
        focus: 'static artifacts'
      },
      {
        question: 'What is the media lane for per-scenario video?',
        answer:
          'Scenarios carry a media field shaped for rendered video — the Remotion pipeline authors walkthroughs as code, renders them offline, and ships the output as static assets next to the diagrams. Same philosophy as the Archify lane: pay compute at author time, serve immutable artifacts at runtime, degrade gracefully when absent.',
        focus: 'media lane'
      }
    ],
    sections: [
      {
        title: 'Two visual systems, one philosophy',
        body: 'The interactive canvas renders scenario geometry live in the browser — nodes, edges, step-by-step reveals. The Archify artifacts are hand-validated standalone HTML diagrams embedded as references. Both follow the same rule: absence is silent. An outline scenario shows no canvas because it has no geometry and no diagram because it has no artifact, and the UI treats both as normal states of an unfinished scenario rather than failures.'
      },
      {
        title: 'The convention and its enforcement',
        body: 'One line of convention — slug determines path — replaces what would otherwise be a mapping table, a sync job, and a class of stale-reference bugs. The cost is discipline: generators must write to exactly the conventional path, and renames must move artifacts. The probe-once-per-session pattern keeps the cost of absence at a single cheap request per scenario per session.'
      },
      {
        title: 'Why artifacts are validated offline',
        body: 'A generated diagram can fail in ways only visible in a browser — overlapping nodes, clipped labels, broken layout. The pipeline therefore includes a browser-check gate before delivery. Anything served at runtime has already been rendered once by a real engine. Runtime generation would push that risk onto every learner\'s browser, for a benefit — freshness — that reference diagrams do not need.'
      }
    ],
    references: [
      { label: 'Remotion — videos written as React code', url: 'https://www.remotion.dev/' }
    ]
  },
  {
    slug: 'platform-auth-shape',
    title: 'Platform auth shape: rotation, CSRF, scopes',
    summary:
      'The authentication architecture at shape level: refresh-token rotation with theft detection, double-submit CSRF, scoped api keys, role promotion.',
    questions: [
      {
        question: 'How does refresh-token rotation detect theft here?',
        answer:
          'Every refresh rotates: the presented token is invalidated and a new pair issued. If an already-rotated token is ever presented, exactly one party can be legitimate — the real user holds the newest token — so a replayed old token means the family leaked. The response is to kill the entire token family, forcing re-login on every device of that chain.',
        focus: 'theft detection'
      },
      {
        question: 'Why is the CSRF token in a non-httpOnly cookie?',
        answer:
          'That is the double-submit pattern, not a mistake. The session cookie is httpOnly — JavaScript can never read it. The CSRF cookie is readable by the app\'s own JavaScript, which copies it into the X-CSRF-Token header on mutating requests. A cross-site attacker can make the browser send cookies but cannot read the token value to fill the header — the header is the proof the request came from the real app.',
        focus: 'double submit'
      },
      {
        question: 'Sessions vs api keys — why two credential kinds?',
        answer:
          'They answer different questions. A session says "a human logged in from a browser" — it rotates, expires, and is CSRF-bound. An api key says "this automation may act on my content with these scopes" — it is static, scoped, and revocable independently. Keys never carry session privileges and sessions never act as automation credentials; compromise of one kind does not escalate into the other.',
        focus: 'credential kinds'
      },
      {
        question: 'How does a user become an admin?',
        answer:
          'By configuration, not by application. A server-side list of admin emails is checked at login: matching users are promoted to the ADMIN role at that moment. There is no public registration path, no invite flow, no self-service role change — the attack surface for privilege escalation is reduced to "can you control the server environment", which is already game over.',
        focus: 'role promotion'
      },
      {
        question: 'What is deliberately absent from this auth design?',
        answer:
          'No third-party OAuth yet, no password reset email flow in the base shape, no session audience fragmentation per device. Each absence is a cost decision: every auth feature is a permanent security maintenance obligation, and the platform adds them only when a real user need forces the trade. Auth surface area is the one thing you cannot easily remove later.',
        focus: 'minimal surface'
      }
    ],
    sections: [
      {
        title: 'The shape in one paragraph',
        body: 'Login issues a session cookie pair with rotation on every use; rotation reuse kills the token family. Mutations require the double-submit CSRF header. Automation uses scoped api keys minted per user. Admin is a server-configured email list applied at login. Every mutating lane — browser or key — converges on the same authorization checks inside the api; the edge never decides identity, it only forwards it.'
      },
      {
        title: 'Why rotation plus reuse detection is the modern baseline',
        body: 'A static refresh token is a permanent credential that occasionally touches the network — steal it once and you are invisible until expiry. Rotation bounds the theft window to a single use and turns reuse into a detection signal: the legitimate client and the thief will eventually present the same token, and one of them must be wrong. Detection beats prevention here because prevention alone always fails silently.'
      },
      {
        title: 'Reading the decisions',
        body: 'The platform\'s architectural decision records live in the repo — the SaaS transformation ADR (009) covers the trust chain, tenancy, and credential model in full operational detail. These topics teach the shapes; the ADRs record the reasoning. The distinction matters: shapes are safe to teach, operational parameters are not, and the sensitivity gate for this series exists precisely to hold that line.'
      }
    ],
    references: [
      { label: 'OWASP CSRF Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
      { label: 'RFC 9700 — OAuth 2.0 Security Best Current Practice', url: 'https://www.rfc-editor.org/rfc/rfc9700.html' }
    ]
  }
];

async function bootstrap() {
  const config = loadConfig();
  @Module({
    imports: [MongooseModule.forRoot(config.mongoUrl), SeedModule]
  })
  class ImportModule {}

  const app = await NestFactory.createApplicationContext(ImportModule, { logger: ['log', 'warn', 'error'] });
  const content = app.get(ContentService);

  for (const topic of TOPICS) {
    await content.topics.upsertGlobal(topic.slug, {
      title: topic.title,
      category: 'platform',
      summary: topic.summary,
      questions: topic.questions,
      sections: topic.sections,
      references: topic.references,
      visuals: [],
      diagramNodes: []
    } as any);
    console.log(`upserted platform topic: ${topic.slug} (${topic.questions.length} questions, ${topic.sections.length} sections)`);
  }

  await app.close();
  console.log(`platform import complete: ${TOPICS.length} topics`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
