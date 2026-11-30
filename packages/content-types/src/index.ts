import { z } from 'zod';

/**
 * Content contracts for the JInterview Lab platform.
 *
 * These schemas mirror the shapes produced today by the Python generators
 * (app/assets/data.js, design-data.js, visual-lessons.js) and are the same
 * contracts the MongoDB layer will enforce — so the migration seed validates
 * real catalog data against the exact target shape from day one.
 */

// ---------- shared primitives ----------

export const ReferenceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url()
});
export type Reference = z.infer<typeof ReferenceSchema>;

/** Tenancy envelope every persisted document carries in the SaaS (ADR-009 §3). */
export const TenancySchema = z.object({
  scope: z.enum(['global', 'private']),
  ownerId: z.string().nullable(),
  tenantId: z.string().min(1)
});
export type Tenancy = z.infer<typeof TenancySchema>;

export const MediaRefSchema = z.object({
  src: z.string().min(1),
  poster: z.string().min(1).optional(),
  caption: z.string().optional(),
  compositionId: z.string().optional()
});
export type MediaRef = z.infer<typeof MediaRefSchema>;

// ---------- study catalog (data.js) ----------

export const QuestionSchema = z.object({
  category: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  references: z.array(ReferenceSchema),
  focus: z.string().optional()
});
export type Question = z.infer<typeof QuestionSchema>;

export const DeepDiveSectionSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1)
});
export type DeepDiveSection = z.infer<typeof DeepDiveSectionSchema>;

export const DiagramNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().optional(),
  explanation: z.string().optional(),
  type: z.string().optional()
});
export type DiagramNode = z.infer<typeof DiagramNodeSchema>;

export const VisualModelSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  diagram: z.string().min(1),
  nodes: z.array(DiagramNodeSchema)
});
export type VisualModel = z.infer<typeof VisualModelSchema>;

export const TopicSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  summary: z.string(),
  sourcePath: z.string().optional(),
  diagram: z.string().optional(),
  questions: z.array(QuestionSchema),
  sections: z.array(DeepDiveSectionSchema),
  references: z.array(ReferenceSchema).optional(),
  visuals: z.array(VisualModelSchema).optional(),
  diagramNodes: z.array(DiagramNodeSchema).optional()
});
export type Topic = z.infer<typeof TopicSchema>;

export const StudyCatalogSchema = z.object({
  topics: z.array(TopicSchema)
});
export type StudyCatalog = z.infer<typeof StudyCatalogSchema>;

// ---------- system design scenarios (design-data.js) ----------

export const ScenarioNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  sub: z.string().optional(),
  x: z.number(),
  y: z.number(),
  step: z.number().int().nonnegative()
});
export type ScenarioNode = z.infer<typeof ScenarioNodeSchema>;

export const ScenarioEdgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().optional(),
  step: z.number().int().nonnegative().optional()
});
export type ScenarioEdge = z.infer<typeof ScenarioEdgeSchema>;

export const ScenarioStepSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1)
});
export type ScenarioStep = z.infer<typeof ScenarioStepSchema>;

export const ScenarioSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string(),
  questionKey: z.string().optional(),
  nodes: z.array(ScenarioNodeSchema),
  edges: z.array(ScenarioEdgeSchema),
  steps: z.array(ScenarioStepSchema),
  checklist: z.array(z.string()).optional(),
  focus: z.array(z.string()).optional()
});
export type Scenario = z.infer<typeof ScenarioSchema>;

// ---------- visual lessons (visual-lessons.js) ----------

export const LessonStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  focus: z.string().min(1),
  duration: z.number().positive().optional(),
  explanation: z.string().min(1),
  interviewPrompt: z.string().min(1),
  seniorNuance: z.string().min(1),
  productionCheck: z.string().min(1)
});
export type LessonStep = z.infer<typeof LessonStepSchema>;

// Generated lessons encode trade-offs as [decision, advantage, cost] tuples.
export const TradeoffSchema = z.tuple([
  z.string().min(1),
  z.string().min(1),
  z.string().min(1)
]);
export type Tradeoff = z.infer<typeof TradeoffSchema>;

export const VisualLessonSchema = z.object({
  thesis: z.string().min(1),
  appliesTo: z.array(z.string()).optional(),
  media: MediaRefSchema.optional(),
  canonicalSections: z.array(z.string().min(1)),
  steps: z.array(LessonStepSchema).min(1),
  tradeoffs: z.array(TradeoffSchema).optional(),
  failureModes: z.array(z.string()).optional()
});
export type VisualLesson = z.infer<typeof VisualLessonSchema>;

export const VisualLessonCatalogSchema = z.record(z.string(), VisualLessonSchema);
export type VisualLessonCatalog = z.infer<typeof VisualLessonCatalogSchema>;
