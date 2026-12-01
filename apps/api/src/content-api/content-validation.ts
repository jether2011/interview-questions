import { z } from 'zod';

const referenceSchema = z.object({ label: z.string().max(200), url: z.string().url().max(2000) });

export const questionInputSchema = z.object({
  question: z.string().min(3).max(2000),
  answer: z.string().min(1).max(50000),
  category: z.string().max(120).optional(),
  focus: z.string().max(120).optional(),
  references: z.array(referenceSchema).max(20).optional()
});

export const sectionInputSchema = z.object({
  title: z.string().min(1).max(300),
  body: z.string().max(100000)
});

export const enrichmentReferenceSchema = referenceSchema.extend({
  accessedAt: z.string().max(40).optional()
});

/**
 * P5 — per-topic market enrichment. Quality bar enforced structurally: references
 * are required (min 1) so an unsourced payload is a 422, and every marketNotes
 * payload must declare provenance (manual vs agent + model version).
 */
export const enrichmentSchema = z.object({
  marketNotes: z.string().max(50000).optional(),
  references: z.array(enrichmentReferenceSchema).min(1).max(30),
  enrichedAt: z.string().min(4).max(40),
  source: z.enum(['manual', 'agent']),
  modelVersion: z.string().max(120).optional()
});

export const topicInputSchema = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]{1,120}$/, 'slug must be lowercase-kebab'),
  title: z.string().min(2).max(200),
  category: z.string().max(120).optional(),
  summary: z.string().max(5000).optional(),
  sourcePath: z.string().max(500).optional(),
  diagram: z.string().max(500).optional(),
  questions: z.array(questionInputSchema).max(500).default([]),
  sections: z.array(sectionInputSchema).max(200).default([]),
  references: z.array(referenceSchema).max(50).default([]),
  visuals: z.array(z.record(z.string(), z.unknown())).max(50).default([]),
  diagramNodes: z.array(z.record(z.string(), z.unknown())).max(300).default([]),
  enrichment: enrichmentSchema.optional()
});

export const topicPatchSchema = topicInputSchema.partial().omit({ slug: true });

export type TopicInput = z.infer<typeof topicInputSchema>;
export type TopicPatch = z.infer<typeof topicPatchSchema>;

/* ---------- scenarios (system design lab) ---------- */

const VIEWPORT_BOUND = 10000;

export const scenarioNodeSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-z0-9][a-z0-9-]*$/, 'node id must be lowercase-kebab'),
  label: z.string().min(1).max(120),
  sub: z.string().max(160).optional(),
  note: z.string().max(500).optional(),
  type: z.string().max(60).optional(),
  x: z.number().finite().min(-VIEWPORT_BOUND).max(VIEWPORT_BOUND),
  y: z.number().finite().min(-VIEWPORT_BOUND).max(VIEWPORT_BOUND),
  step: z.number().int().min(0).max(200)
});

export const scenarioEdgeSchema = z.object({
  from: z.string().min(1).max(80),
  to: z.string().min(1).max(80),
  step: z.number().int().min(0).max(200),
  label: z.string().max(160).optional(),
  traffic: z.enum(['low', 'med', 'high']).optional()
});

export const scenarioStepSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().max(20000)
});

export const scenarioMediaSchema = z.object({
  mp4: z.string().max(500).optional(),
  poster: z.string().max(500).optional(),
  compositionId: z.string().max(200).optional()
});

export const scenarioInputSchema = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]{1,120}$/, 'slug must be lowercase-kebab'),
  title: z.string().min(2).max(200),
  summary: z.string().max(5000).optional(),
  questionKey: z.string().max(300).optional(),
  level: z.number().int().min(0).max(5).optional(),
  levelLabel: z.string().max(120).optional(),
  keyConcepts: z.array(z.string().min(1).max(300)).max(30).default([]),
  references: z.array(referenceSchema).max(20).default([]),
  focus: z.array(z.string().min(1).max(120)).max(40).default([]),
  nodes: z.array(scenarioNodeSchema).max(120).default([]),
  edges: z.array(scenarioEdgeSchema).max(200).default([]),
  steps: z.array(scenarioStepSchema).max(30).default([]),
  checklist: z.array(z.string().min(1).max(500)).max(40).default([]),
  maturity: z.enum(['outline', 'interactive']).optional(),
  media: scenarioMediaSchema.optional(),
  problemContext: z.string().max(8000).optional()
});

export const scenarioPatchSchema = scenarioInputSchema.partial().omit({ slug: true });

export type ScenarioInput = z.infer<typeof scenarioInputSchema>;
export type ScenarioPatch = z.infer<typeof scenarioPatchSchema>;

export interface ScenarioGeometryDoc {
  nodes?: Array<{ id: string; step: number }>;
  edges?: Array<{ from: string; to: string; step: number }>;
  steps?: unknown[];
}

/**
 * Cross-field geometry rules that zod cannot express per-field:
 * unique node ids, edge endpoints referencing real nodes, step indexes within
 * the bounds of the steps array. Run against the EFFECTIVE document (POST
 * payload as-is; PATCH merged onto the stored doc) — violations are 422.
 */
export function scenarioGeometryIssues(doc: ScenarioGeometryDoc): string[] {
  const issues: string[] = [];
  const nodes = doc.nodes ?? [];
  const edges = doc.edges ?? [];
  const stepCount = doc.steps?.length ?? 0;

  const ids = new Set<string>();
  for (const n of nodes) {
    if (ids.has(n.id)) issues.push(`duplicate node id '${n.id}'`);
    ids.add(n.id);
  }
  for (const [i, e] of edges.entries()) {
    if (!ids.has(e.from)) issues.push(`edges[${i}].from references unknown node '${e.from}'`);
    if (!ids.has(e.to)) issues.push(`edges[${i}].to references unknown node '${e.to}'`);
  }
  if ((nodes.length > 0 || edges.length > 0) && stepCount === 0) {
    issues.push('geometry present but steps is empty — step indexes have no bound');
    return issues;
  }
  for (const n of nodes) {
    if (n.step >= stepCount) issues.push(`node '${n.id}' step ${n.step} out of bounds (${stepCount} steps)`);
  }
  for (const [i, e] of edges.entries()) {
    if (e.step >= stepCount) issues.push(`edges[${i}] step ${e.step} out of bounds (${stepCount} steps)`);
  }
  return issues;
}
