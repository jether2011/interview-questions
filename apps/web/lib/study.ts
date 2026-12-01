/**
 * Shared study-platform library — faithful TypeScript port of the static app
 * logic (app/assets/study.js, design.js) plus SaaS data plumbing.
 */
import { apiClient, TopicDetail, TopicSummary, RecallState, RecallRating } from './api';
import { nuanceCue, productionCue } from './depth';

export type { RecallRating };

/* ---------- types ---------- */

export interface StudyQuestion {
  question: string;
  answer: string;
  category?: string;
  focus?: string;
  visual?: string;
  references?: Array<{ label: string; url: string }>;
}

export interface StudySection {
  title: string;
  body: string;
}

export interface VisualNode {
  id: string;
  label: string;
  sublabel?: string;
  explanation?: string;
  type?: string;
}

export interface TopicVisual {
  id: string;
  title: string;
  diagram?: string;
  nodes?: VisualNode[];
}

export interface StudyTopic {
  id: string;
  slug: string;
  title: string;
  category?: string;
  summary?: string;
  sourcePath?: string;
  diagram?: string;
  scope?: 'GLOBAL' | 'PRIVATE';
  questions: StudyQuestion[];
  sections: StudySection[];
  references?: Array<{ label: string; url: string }>;
  visuals?: TopicVisual[];
  diagramNodes?: VisualNode[];
  enrichment?: {
    marketNotes?: string;
    references: Array<{ label: string; url: string; accessedAt?: string }>;
    enrichedAt: string;
    source: 'manual' | 'agent';
    modelVersion?: string;
  };
}

export interface LessonStep {
  id?: string;
  title: string;
  focus?: string;
  duration?: number;
  explanation?: string;
  interviewPrompt?: string;
  seniorNuance?: string;
  productionCheck?: string;
}

export interface VisualLesson {
  pilot: boolean;
  thesis: string;
  appliesTo: string[];
  media?: { src: string; poster?: string; caption?: string };
  canonicalSections?: string[];
  steps: LessonStep[];
  tradeoffs: string[][];
  failureModes: string[];
}

export interface DesignNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  step: number;
}

export interface DesignEdge {
  from: string;
  to: string;
  label?: string;
  step: number;
}

export interface DesignScenario {
  id: string;
  slug?: string;
  title: string;
  summary?: string;
  questionKey?: string;
  nodes: DesignNode[];
  edges: DesignEdge[];
  steps: Array<{ title: string; body: string }>;
  checklist: string[];
  focus: string[];
  level?: number;
  levelLabel?: string;
  keyConcepts?: string[];
  references?: Array<{ label: string; url: string }>;
  maturity?: 'outline' | 'interactive';
  media?: { mp4?: string; poster?: string; compositionId?: string };
  problemContext?: string;
}

/* ---------- path normalization (static repo layout → public/) ---------- */

export function diagramUrl(path?: string): string {
  if (!path) return '';
  return '/diagrams/' + path.replace(/^(\.\.\/)+diagrams\//, '').replace(/^diagrams\//, '');
}

export function sourceUrl(path?: string): string {
  if (!path) return '#';
  return '/canon/' + path.replace(/^(\.\.\/)+/, '');
}

export function mediaUrl(path?: string): string {
  if (!path) return '';
  return '/' + path.replace(/^assets\//, 'assets/').replace(/^\//, '');
}

/* ---------- grouping / tracks (verbatim port) ---------- */

export function groupName(t: { category?: string }): string {
  return t.category === 'ai'
    ? 'AI engineering'
    : t.category === 'design'
      ? 'System design'
      : t.category === 'company'
        ? 'Company interview prep'
        : t.category === 'platform'
          ? 'The platform'
          : 'Backend engineering';
}

export const TRACK_ORDER = ['Backend engineering', 'AI engineering', 'System design', 'Company interview prep', 'The platform'];

export const TRACK_INFO: Record<string, string> = {
  'Backend engineering': 'Java, Kotlin, Spring, microservices, distributed systems, data, messaging, Kubernetes, and blockchain.',
  'AI engineering': 'LLM systems, production AI, cost control, agentic engineering, and AI product architecture.',
  'System design': 'A dedicated visual lab for progressive architecture scenarios and interview delivery.',
  'Company interview prep':
    'Food-delivery marketplace technical concepts and system design patterns reported or inferred from public iFood, Uber Eats, and DoorDash evidence.',
  'The platform': 'JInterview Lab taught as a case study of itself: edge chain, content lanes, recall scheduling, visual pipeline, and auth shape.'
};

export interface RoadmapNode {
  label: string;
  desc: string;
  topic?: string;
  href?: string;
  mode?: string;
}

export interface RoadmapStage {
  title: string;
  outcome: string;
  nodes: RoadmapNode[];
}

export const ROADMAPS: Record<string, RoadmapStage[]> = {
  'Backend engineering': [
    {
      title: 'Language foundations',
      outcome: 'Reason precisely about the JVM, object model, collections, and concurrency before framework magic.',
      nodes: [
        { label: 'Java object model', desc: 'Collections, exceptions, streams, and language behavior.', topic: 'java-fundamentals' },
        { label: 'Concurrency control', desc: 'Memory model, race conditions, pools, virtual threads, and contention.', topic: 'java-multithreading' },
        { label: 'Kotlin production style', desc: 'Null safety, coroutines, structured concurrency, and interop.', topic: 'kotlin-language' }
      ]
    },
    {
      title: 'Application engineering',
      outcome: 'Build testable services with explicit boundaries and operational discipline.',
      nodes: [
        { label: 'Spring service design', desc: 'DI, transactions, security, data access, testing, and deployment.', topic: 'spring-boot' },
        { label: 'Design trade-offs', desc: 'SOLID and patterns as communication tools, not decoration.', topic: 'design-patterns-solid' }
      ]
    },
    {
      title: 'Data and messaging',
      outcome: 'Protect correctness before optimizing throughput.',
      nodes: [
        { label: 'Database correctness', desc: 'Indexes, transactions, isolation, replication, and caching.', topic: 'database-caching' },
        { label: 'Event-driven integration', desc: 'Delivery semantics, ordering, outbox, schema evolution, and replay.', topic: 'messaging-event-driven' }
      ]
    },
    {
      title: 'Distributed production',
      outcome: 'Explain resilience, consistency, deployment, and scaling as trade-offs.',
      nodes: [
        { label: 'Microservice boundaries', desc: 'Gateway, discovery, sagas, CQRS, resilience, and observability.', topic: 'microservices-patterns' },
        { label: 'Distributed systems', desc: 'Consensus, replication, consistency, and failure containment.', topic: 'distributed-systems-architecture' },
        { label: 'Kubernetes operations', desc: 'Workloads, probes, resources, HPA, rollout, and debugging.', topic: 'docker-kubernetes' }
      ]
    },
    {
      title: 'Specialized depth',
      outcome: 'Add a differentiating domain without skipping production fundamentals.',
      nodes: [{ label: 'Blockchain integration', desc: 'EVM transactions, gas, reverts, contract security, and tests.', topic: 'solidity-blockchain' }]
    }
  ],
  'AI engineering': [
    {
      title: 'AI foundations',
      outcome: 'Understand model capabilities, adaptation, retrieval, agents, and evaluation.',
      nodes: [{ label: 'LLM system fundamentals', desc: 'Tokens, adaptation, RAG, agents, reasoning, and evaluation.', topic: 'ai-engineering-foundations' }]
    },
    {
      title: 'Production architecture',
      outcome: 'Turn a model demo into an observable, secure, operable product capability.',
      nodes: [{ label: 'Production AI systems', desc: 'Serving, pipelines, evaluation, security, monitoring, and governance.', topic: 'production-ai-systems' }]
    },
    {
      title: 'Cost and control loops',
      outcome: 'Make quality, latency, and token cost measurable engineering constraints.',
      nodes: [{ label: 'AI cost optimization', desc: 'Telemetry, caching, routing, context control, and cost loops.', topic: 'ai-cost-optimization' }]
    },
    {
      title: 'Agentic delivery',
      outcome: 'Use agents safely with memory, validation, isolation, and explicit verification.',
      nodes: [
        { label: 'Agentic engineering', desc: 'Skills, MCP, hooks, worktrees, validation, and parallel agents.', topic: 'agentic-engineering-claude-code' },
        { label: 'AI product capstone', desc: 'Decompose and verify a YouTube-like AI product end to end.', topic: 'ai-product-engineering-youtube' }
      ]
    }
  ],
  'System design': [
    {
      title: 'Level 0 — Foundations',
      outcome: 'The non-negotiable concept bar: scalability, latency vs throughput, SQL vs NoSQL, CAP, sharding, queues, CDN, WebSockets, estimation.',
      nodes: [
        { label: 'Foundations Tier 0-2', desc: 'Seventeen mandatory concepts in three tiers — the absolute minimum bar before any design problem.', topic: 'system-design-foundations' },
        { label: 'Design fundamentals Q&A', desc: 'CAP/PACELC, scaling, caching, sharding, API design, and estimation in interview answer form.', topic: 'system-design' }
      ]
    },
    {
      title: 'Scaling primitives',
      outcome: 'Master the reusable building blocks before end-to-end designs.',
      nodes: [
        { label: 'Scaling path', desc: 'DNS, CDN, load balancing, stateless services, cache, and database scaling.', href: '/system-design#/scaling-path/1' },
        { label: 'Data placement', desc: 'Replication, failover, sharding, consistent hashing, and unique IDs.', href: '/system-design#/sharding-consistent-hashing/1' },
        { label: 'Events and realtime', desc: 'Queues, delivery semantics, WebSockets, fan-out, and observability.', href: '/system-design#/message-queues-events/1' }
      ]
    },
    {
      title: 'Level 1 — Core interview systems',
      outcome: 'The must-know designs: small surface, deep trade-offs, correct fundamentals.',
      nodes: [
        { label: 'URL shortener', desc: 'Write/read paths, keys, cache, analytics, and abuse controls.', href: '/system-design#/url-shortener/1' },
        { label: 'Rate limiter', desc: 'Token bucket vs sliding window, distributed enforcement, and precision.', href: '/system-design#/rate-limiter/1' },
        { label: 'Cache system', desc: 'Cache-aside, invalidation discipline, hot keys, and failure behavior.', href: '/system-design#/cache-system/1' },
        { label: 'Notification system', desc: 'Priority queues, providers, retries, templates, and delivery status.', href: '/system-design#/notification-system/1' },
        { label: 'API gateway', desc: 'Auth, routing, throttling, and the edge of every large system.', href: '/system-design#/api-gateway/1' }
      ]
    },
    {
      title: 'Level 2 — User-facing systems',
      outcome: 'Read/write asymmetry, fan-out, freshness, and the latency users actually feel.',
      nodes: [
        { label: 'News feed', desc: 'Fan-out on write vs read, ranking, pagination, and celebrity edge cases.', href: '/system-design#/news-feed/1' },
        { label: 'Real-time messaging', desc: 'WebSocket fan-out, ordering, delivery state, and offline catch-up.', href: '/system-design#/chat-system/1' },
        { label: 'File storage', desc: 'Chunked resumable upload, dedup, metadata/blob separation, and sync.', href: '/system-design#/file-storage-system/1' },
        { label: 'Search system', desc: 'Inverted index, document partitioning, ranking stages, and freshness.', href: '/system-design#/search-system/1' },
        { label: 'Video streaming', desc: 'Transcode pipeline, adaptive bitrate, CDN delivery, and QoE metrics.', href: '/system-design#/video-streaming-platform/1' }
      ]
    },
    {
      title: 'Level 3 — Infrastructure and scalability',
      outcome: 'High-signal infrastructure: correctness primitives and operational truth.',
      nodes: [
        { label: 'Distributed queue', desc: 'Partitioned log, delivery semantics, consumer groups, and replay.', href: '/system-design#/distributed-queue/1' },
        { label: 'Distributed locking', desc: 'Mutual exclusion, leases, fencing tokens, and herd avoidance.', href: '/system-design#/distributed-locking-system/1' },
        { label: 'Feature flags', desc: 'Local evaluation, deterministic bucketing, propagation, and kill switches.', href: '/system-design#/feature-flag-system/1' },
        { label: 'Logging and metrics', desc: 'Ingest firehose, hot/cold tiers, cardinality discipline, and cost control.', href: '/system-design#/logging-metrics-system/1' }
      ]
    },
    {
      title: 'Level 4 — Staff-level systems',
      outcome: 'Drive the discussion: global scale, consistency reasoning, risk, and justification.',
      nodes: [
        { label: 'Payment system', desc: 'Double-entry ledger, idempotency, FSM, and reconciliation.', href: '/system-design#/payment-system/1' },
        { label: 'Real-time collaboration', desc: 'OT vs CRDT, operation ordering, snapshots, and presence.', href: '/system-design#/google-docs-real-time-collaboration/1' },
        { label: 'Ride hailing', desc: 'Geo indexing, matching cascades, surge control loops, and marketplace health.', href: '/system-design#/uber/1' },
        { label: 'Object storage', desc: 'Erasure coding, placement, durability math, and multipart semantics.', href: '/system-design#/cloud-object-store-s3/1' },
        { label: 'Recommendation system', desc: 'Candidate generation vs ranking, feature stores, and feedback loops.', href: '/system-design#/recommendation-system/1' },
        { label: 'Global analytics', desc: 'Event firehose, effectively-once, columnar scans, and privacy erasure.', href: '/system-design#/global-analytics-platform/1' }
      ]
    },
    {
      title: 'Level 5 — Interview simulation',
      outcome: 'Deliver under time pressure: four mocks of escalating difficulty plus weak-spot review.',
      nodes: [
        { label: 'Mock interview path', desc: 'Timed 45-60 minute simulations from Level-1 clarity to Level-4 staff driving.', topic: 'system-design-interview-simulation' },
        { label: 'Food delivery marketplace', desc: 'The capstone: geo, real-time operations, payments, and optimization composed.', href: '/system-design#/food-delivery-platform/1' }
      ]
    }
  ],
  'Company interview prep': [
    {
      title: 'Evidence and concepts',
      outcome: 'Know what is publicly evidenced versus inferred before memorizing answers.',
      nodes: [{ label: 'Technical evidence', desc: 'iFood process signals, backend concepts, data, messaging, cloud, APIs, and production depth.', topic: 'food-delivery-technical-interview' }]
    },
    {
      title: 'Marketplace architecture',
      outcome: 'Build the ordering, discovery, dispatch, payment, and reliability mental model.',
      nodes: [{ label: 'System design evidence', desc: 'Ordering, search, dispatch, ETA, tracking, payments, experimentation, and scale.', topic: 'food-delivery-system-design' }]
    },
    {
      title: 'Mock delivery',
      outcome: 'Practice the live architecture review under time pressure.',
      nodes: [
        { label: 'Guided food-delivery design', desc: 'Draw and defend the progressive marketplace architecture.', href: '/system-design#/food-delivery-platform/1' },
        { label: 'Mixed recall rehearsal', desc: 'Return to both question banks and answer without notes.', topic: 'food-delivery-system-design', mode: 'review' }
      ]
    }
  ],
  'The platform': [
    {
      title: 'Read the architecture',
      outcome: 'Explain the edge chain and the trust boundaries as one coherent diagram.',
      nodes: [
        { label: 'Edge chain', desc: 'Gateway, SSR web, backend-proxy, api, stores — and why each hop exists.', topic: 'platform-architecture' },
        { label: 'Auth shape', desc: 'Rotation with theft detection, double-submit CSRF, scoped keys, role promotion.', topic: 'platform-auth-shape' }
      ]
    },
    {
      title: 'Understand the content system',
      outcome: 'Reason about scopes, lanes, and tenancy as structural enforcement rather than validation.',
      nodes: [
        { label: 'Content lanes', desc: 'GLOBAL curated vs PRIVATE tenant content, three write lanes, one contract.', topic: 'platform-content-lanes' },
        { label: 'Visual pipeline', desc: 'Convention-based artifacts, graceful absence, geometry as data, media lane.', topic: 'platform-visual-pipeline' }
      ]
    },
    {
      title: 'Feel the loop as a user',
      outcome: 'Connect the recall design decisions to the daily study experience.',
      nodes: [
        { label: 'Recall loop', desc: 'Server-authoritative scheduling, content-hashed keys, the four ratings.', topic: 'platform-recall-loop', mode: 'learn' },
        { label: 'Review the platform itself', desc: 'Rate the meta series like any other topic.', topic: 'platform-architecture', mode: 'review' }
      ]
    }
  ]
};

export function trackSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/* ---------- markdown renderer (verbatim port of renderMarkdown/inline) ---------- */

export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}

export function inline(s: string): string {
  let out = esc(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
  return out;
}

function row(line: string): string[] {
  return line.trim().replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
}

export function renderMarkdown(md: string): string {
  const lines = String(md || '').split(/\r?\n/);
  let out = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i++; }
      i++;
      if (lang === 'mermaid') out += '<blockquote>Mermaid source retained. Use the Visual model mode for the interactive Archify artifact.</blockquote>';
      out += '<pre><code>' + esc(code.join('\n')) + '</code></pre>';
      continue;
    }
    if (/^###\s+/.test(line)) { out += '<h3>' + inline(line.replace(/^###\s+/, '')) + '</h3>'; i++; continue; }
    if (/^##\s+/.test(line)) { out += '<h2>' + inline(line.replace(/^##\s+/, '')) + '</h2>'; i++; continue; }
    if (/^>\s?/.test(line)) {
      const qs: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) { qs.push(lines[i].replace(/^>\s?/, '')); i++; }
      out += '<blockquote>' + inline(qs.join(' ')) + '</blockquote>';
      continue;
    }
    if (line.trim().startsWith('|') && lines[i + 1] && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const head = row(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(row(lines[i])); i++; }
      out += '<table><thead><tr>' + head.map((x) => '<th>' + inline(x) + '</th>').join('') + '</tr></thead><tbody>' +
        rows.map((r) => '<tr>' + r.map((x) => '<td>' + inline(x) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      out += '<ul>';
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { out += '<li>' + inline(lines[i].replace(/^\s*[-*]\s+/, '')) + '</li>'; i++; }
      out += '</ul>';
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      out += '<ol>';
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { out += '<li>' + inline(lines[i].replace(/^\s*\d+\.\s+/, '')) + '</li>'; i++; }
      out += '</ol>';
      continue;
    }
    if (/^---\s*$/.test(line)) { i++; continue; }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|###|##|>|\s*[-*]\s+|\s*\d+\.\s+|---|\|)/.test(lines[i])) { para.push(lines[i]); i++; }
    if (para.length) out += '<p>' + inline(para.join(' ')) + '</p>';
  }
  return out;
}

/* ---------- progress keys / local storage (same keys as static app) ---------- */

export const PROGRESS_KEY = 'interview-lab-progress-v1';
export const STATUS_KEY = 'interview-lab-topic-status-v2';
export const RAIL_KEY = 'interview-lab-rail-collapsed-v1';
export const THEME_KEY = 'jinterview-theme-v1';
export const DESIGN_PROGRESS_KEY = 'interview-lab-design-progress-v1';
export const DESIGN_RAIL_KEY = 'interview-lab-design-rail-collapsed-v1';

export function qkey(t: { id: string }, q: { question: string }): string {
  return t.id + '::' + q.question;
}

export function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; }
}

export function writeJson(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full — non-fatal */ }
}

/* ---------- recall formatting (verbatim) ---------- */

export function formatDue(ts: number): string {
  const diff = ts - Date.now();
  if (diff <= 0) return 'due now';
  const mins = Math.round(diff / 60000);
  if (mins < 60) return 'in ' + mins + 'm';
  const hours = Math.round(mins / 60);
  if (hours < 48) return 'in ' + hours + 'h';
  return 'in ' + Math.round(hours / 24) + 'd';
}

/* ---------- visual lesson derivation (verbatim port) ---------- */

export function visualFor(t: StudyTopic, q?: StudyQuestion): TopicVisual {
  const visuals = t.visuals || [];
  const id = (q && q.visual) || 'default';
  return (
    visuals.find((v) => v.id === id) ||
    visuals.find((v) => v.id === 'default') ||
    visuals[0] || { id: 'default', title: t.title + ' visual model', diagram: t.diagram, nodes: t.diagramNodes || [] }
  );
}

export function focusLabel(visual: TopicVisual, focus?: string): string {
  const n = (visual.nodes || []).find((x) => x.id === focus);
  return n ? n.label : '';
}

export function lessonForTopic(t: StudyTopic, currentQuestion: number, pilot?: Partial<VisualLesson> | null): VisualLesson {
  if (pilot && pilot.steps && pilot.steps.length) return { ...(pilot as VisualLesson), pilot: true };
  const visual = visualFor(t, t.questions[currentQuestion] || t.questions[0]);
  const focused = t.questions.filter((q) => q.focus).slice(0, 6);
  const source = focused.length ? focused : t.questions.slice(0, 5);
  return {
    pilot: false,
    thesis:
      'Use the diagram as an explanation sequence: establish the boundary, follow the main path, identify ownership, then close with failure modes and production evidence.',
    appliesTo: [t.title, 'interview whiteboarding', 'architecture explanation'],
    steps: source.map((q, i) => ({
      id: 'question-' + i,
      title: 'Explain: ' + q.question,
      focus: q.focus || ((visual.nodes || [])[0] || ({} as VisualNode)).id || '',
      duration: 6,
      explanation: q.answer,
      interviewPrompt: q.question,
      seniorNuance: nuanceCue(q.answer),
      productionCheck: productionCue(q.question + ' ' + q.answer + ' ' + (q.category || ''))
    })),
    tradeoffs: [
      ['Correctness boundary', 'Makes ownership and failure behavior explicit', 'Requires discipline before scaling or optimization'],
      ['Focused visual explanation', 'Helps the interviewer follow the architecture', 'Must still be backed by concrete production trade-offs'],
      ['Canonical depth', 'Connects recall to auditable source material', 'Requires active review rather than passive reading']
    ],
    failureModes: [
      'The diagram is shown without a clear ordering of responsibilities',
      'A scaling answer skips correctness and failure boundaries',
      'Production metrics are not connected to the claimed design'
    ],
    canonicalSections: (t.sections || []).slice(0, 4).map((s) => s.title)
  };
}

export function findCanonicalSections(t: StudyTopic, names?: string[]): Array<{ s: StudySection; i: number }> {
  const out: Array<{ s: StudySection; i: number }> = [];
  const used = new Set<number>();
  for (const name of names || []) {
    const needle = String(name).toLowerCase();
    const idx = (t.sections || []).findIndex(
      (s, i) => !used.has(i) && (s.title.toLowerCase() === needle || s.title.toLowerCase().includes(needle) || needle.includes(s.title.toLowerCase()))
    );
    if (idx >= 0) { used.add(idx); out.push({ s: t.sections[idx], i: idx }); }
  }
  return out;
}

/* ---------- catalog client loader ---------- */

export interface CatalogData {
  topics: StudyTopic[];
  due: RecallState[];
}

let catalogPromise: Promise<CatalogData> | null = null;

export function loadCatalog(force = false): Promise<CatalogData> {
  if (catalogPromise && !force) return catalogPromise;
  catalogPromise = (async () => {
    const list = await apiClient<TopicSummary[]>('/catalog/topics');
    const details = await Promise.all(
      list.map((t) =>
        apiClient<TopicDetail & { id?: string; sourcePath?: string; diagram?: string; visuals?: TopicVisual[]; diagramNodes?: VisualNode[] }>(
          `/catalog/topics/${encodeURIComponent(t.slug)}`
        ).catch(() => null)
      )
    );
    const topics: StudyTopic[] = [];
    for (const d of details) {
      if (!d) continue;
      const slug = (d as any).slug;
      topics.push({
        ...(d as any),
        id: (d as any).id || slug,
        slug,
        questions: (d.questions as any) || [],
        sections: (d.sections as any) || []
      });
    }
    let due: RecallState[] = [];
    try { due = await apiClient<RecallState[]>('/me/practice/due'); } catch { due = []; }
    return { topics, due };
  })();
  return catalogPromise;
}

export async function rateRecall(topicSlug: string, questionIndex: number, rating: RecallRating): Promise<RecallState> {
  return apiClient<RecallState>(`/me/practice/topics/${encodeURIComponent(topicSlug)}/rate`, {
    method: 'POST',
    body: JSON.stringify({ questionIndex, rating })
  });
}

export async function loadTopicRecall(topicSlug: string): Promise<RecallState[]> {
  try { return await apiClient<RecallState[]>(`/me/practice/topics/${encodeURIComponent(topicSlug)}/recall`); } catch { return []; }
}

export async function loadScenarios(): Promise<DesignScenario[]> {
  const docs = await apiClient<any[]>('/catalog/scenarios');
  return (docs || []).map((d) => ({
    id: d.slug || d.id,
    title: d.title,
    summary: d.summary,
    questionKey: d.questionKey,
    nodes: d.nodes || [],
    edges: d.edges || [],
    steps: d.steps || [],
    checklist: d.checklist || [],
    focus: d.focus || [],
    level: d.level,
    levelLabel: d.levelLabel,
    keyConcepts: d.keyConcepts || [],
    references: d.references || [],
    maturity: d.maturity || 'interactive',
    media: d.media,
    problemContext: d.problemContext
  }));
}

export async function loadVisualLesson(slug: string): Promise<Partial<VisualLesson> | null> {
  try { return await apiClient<Partial<VisualLesson>>(`/catalog/visual-lessons/${encodeURIComponent(slug)}`); } catch { return null; }
}
