import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedModule } from './seed.module';
import { ContentService } from '../content/content.service';
import { loadConfig } from '../config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * P8 — graduation importer: canonical scenes -> GLOBAL interactive scenarios.
 *
 * Reads data/system-design-scenes.json directly (not the static-app bundle) and
 * upserts every scenario that carries graduation metadata (level/keyConcepts/
 * references) with full geometry and maturity 'interactive'. Fields absent from
 * the canonical entry — notably `media` (P7) — are never touched, because
 * upsertGlobal assigns only the keys it is given.
 *
 * Idempotent; safe to re-run after editing canonical geometry or metadata.
 */

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: loadConfig().mongoUrl }) }),
    SeedModule
  ]
})
class ImportRunnerModule {}

async function main() {
  const scenesPath = resolve(__dirname, '../../../../data/system-design-scenes.json');
  const data = JSON.parse(readFileSync(scenesPath, 'utf8'));
  const app = await NestFactory.createApplicationContext(ImportRunnerModule, { logger: ['error', 'log'] });
  const content = app.get(ContentService);

  let graduated = 0;
  let skipped = 0;
  for (const scenario of data.scenarios ?? []) {
    const complete = (scenario.nodes?.length ?? 0) > 0 && (scenario.edges?.length ?? 0) > 0 && (scenario.steps?.length ?? 0) > 0;
    if (!complete) {
      skipped += 1;
      console.log(`skip ${scenario.id}: incomplete geometry in canonical data`);
      continue;
    }
    await content.scenarios.upsertGlobal(scenario.id, {
      title: scenario.title,
      summary: scenario.summary,
      questionKey: scenario.questionKey,
      nodes: scenario.nodes,
      edges: scenario.edges,
      steps: scenario.steps,
      checklist: scenario.checklist ?? [],
      focus: scenario.focus ?? [],
      maturity: 'interactive',
      ...(scenario.level != null ? { level: scenario.level } : {}),
      ...(scenario.levelLabel ? { levelLabel: scenario.levelLabel } : {}),
      ...(scenario.keyConcepts?.length ? { keyConcepts: scenario.keyConcepts } : {}),
      ...(scenario.references?.length ? { references: scenario.references } : {}),
      ...(scenario.problemContext ? { problemContext: scenario.problemContext } : {})
    } as any);
    graduated += 1;
    console.log(`graduated ${scenario.id}: ${scenario.nodes.length} nodes, ${scenario.steps.length} steps -> interactive`);
  }

  await app.close();
  console.log(`canonical import complete: ${graduated} graduated, ${skipped} skipped`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
