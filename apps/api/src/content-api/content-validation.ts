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
  diagramNodes: z.array(z.record(z.string(), z.unknown())).max(300).default([])
});

export const topicPatchSchema = topicInputSchema.partial().omit({ slug: true });

export type TopicInput = z.infer<typeof topicInputSchema>;
export type TopicPatch = z.infer<typeof topicPatchSchema>;
