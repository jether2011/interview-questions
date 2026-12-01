import { Injectable } from '@nestjs/common';
import { ContentService } from '../content/content.service';
import { extractStudyCatalog, extractScenarios, extractVisualLessons } from './catalog-extractor';

export interface SeedResult {
  topics: number;
  questions: number;
  sections: number;
  scenarios: number;
  visualLessons: number;
}

/**
 * E3-S3 — migration seed: generated static catalog → global-scope MongoDB
 * documents. Idempotent: upsert by slug, safe to re-run.
 */
@Injectable()
export class SeedService {
  constructor(private readonly content: ContentService) {}

  async run(webRoot: string): Promise<SeedResult> {
    const study = extractStudyCatalog(webRoot);
    const scenariosRaw = extractScenarios(webRoot) as any;
    const scenarios: any[] = Array.isArray(scenariosRaw) ? scenariosRaw : (scenariosRaw.scenarios ?? []);
    const lessons = extractVisualLessons(webRoot);

    let topics = 0, questions = 0, sections = 0;

    const topicEntries: Array<[string, any]> = Object.entries(study.topics ?? study);
    for (const [key, topic] of topicEntries) {
      const slug = topic.id ?? key;
      await this.content.topics.upsertGlobal(slug, {
        title: topic.title,
        category: topic.category,
        summary: topic.summary,
        sourcePath: topic.sourcePath,
        diagram: topic.diagram,
        questions: topic.questions ?? [],
        sections: topic.sections ?? [],
        references: topic.references ?? [],
        visuals: topic.visuals ?? [],
        diagramNodes: topic.diagramNodes ?? []
      } as any);
      topics += 1;
      questions += (topic.questions ?? []).length;
      sections += (topic.sections ?? []).length;
    }

    let scenarioCount = 0;
    for (const scenario of scenarios) {
      await this.content.scenarios.upsertGlobal(scenario.id, {
        title: scenario.title,
        summary: scenario.summary,
        questionKey: scenario.questionKey,
        nodes: scenario.nodes ?? [],
        edges: scenario.edges ?? [],
        steps: scenario.steps ?? [],
        checklist: scenario.checklist ?? [],
        focus: scenario.focus ?? []
      } as any);
      scenarioCount += 1;
    }

    let lessonCount = 0;
    for (const [key, lesson] of Object.entries<any>(lessons)) {
      await this.content.visualLessons.upsertGlobal(key, {
        appliesTo: lesson.appliesTo ?? [],
        thesis: lesson.thesis,
        media: lesson.media,
        canonicalSections: lesson.canonicalSections ?? [],
        steps: lesson.steps ?? [],
        tradeoffs: lesson.tradeoffs ?? [],
        failureModes: lesson.failureModes ?? []
      } as any);
      lessonCount += 1;
    }

    return { topics, questions, sections, scenarios: scenarioCount, visualLessons: lessonCount };
  }
}
