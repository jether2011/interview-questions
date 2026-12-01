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
 * Imports the "Challenger System Design Path" spreadsheet into the catalog.
 * Source: https://docs.google.com/spreadsheets/d/1Md4_jOWPHvIcd18blZS_PgcE7nIUnUu47aVWW7Qulnw
 * CSV snapshots live in data/system-design-path/ for deterministic re-imports.
 *
 * Mapping:
 *  - Level 1-4 problems -> scenarios (maturity 'outline': title/concepts/refs, no canvas yet)
 *  - Level 0 concepts   -> topic 'system-design-foundations' (sections per tier + references)
 *  - Level 5 mocks      -> topic 'system-design-interview-simulation' (sections per mock brief)
 */

/** minimal RFC4180 parser: quotes, escaped quotes, embedded commas/newlines */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += c;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((cell) => cell.trim().length > 0));
}

function kebab(input: string): string {
  return input
    .toLowerCase()
    .replace(/[()]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 100);
}

const LEVELS: Array<{ file: string; level: number; label: string }> = [
  { file: 'level-1-core.csv', level: 1, label: 'Core Interview Systems' },
  { file: 'level-2-user-facing.csv', level: 2, label: 'User-Facing Distributed Systems' },
  { file: 'level-3-infra.csv', level: 3, label: 'Infra & Scalability' },
  { file: 'level-4-staff.csv', level: 4, label: 'FAANG / Staff-Level' }
];

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: loadConfig().mongoUrl }) }),
    SeedModule
  ]
})
class ImportRunnerModule {}

async function main() {
  const dataDir = resolve(__dirname, '../../../../data/system-design-path');
  const app = await NestFactory.createApplicationContext(ImportRunnerModule, { logger: ['error', 'log'] });
  const content = app.get(ContentService);

  /* ---- levels 1-4: system design problems -> outline scenarios ---- */
  let scenarioCount = 0;
  for (const { file, level, label } of LEVELS) {
    const rows = parseCsv(readFileSync(resolve(dataDir, file), 'utf8'));
    for (const row of rows) {
      const [done, title, concepts, url] = [(row[1] ?? '').trim(), (row[2] ?? '').trim(), (row[3] ?? '').trim(), (row[4] ?? '').trim()];
      if (done.toUpperCase() !== 'FALSE' && done.toUpperCase() !== 'TRUE') continue; // only data rows
      if (!title) continue;
      const slug = kebab(title.replace(/^design\s+(an|a|the)?\s*/i, ''));
      const keyConcepts = concepts.split(/[,;]/).map((c) => c.trim()).filter(Boolean);
      const references = url.startsWith('http')
        ? [{ label: 'System design interview video walkthrough', url }]
        : [];
      // graduation-safe: never clobber interactive geometry — a scenario that
      // already carries nodes (canonical import) keeps nodes/edges/steps/checklist
      // and its maturity; this spreadsheet lane only refreshes outline metadata.
      const existing: any = await content.scenarios.findBySlug({ tenantId: 'admin', isAdmin: true }, slug).catch(() => null);
      const graduated = Array.isArray(existing?.nodes) && existing.nodes.length > 0;
      await content.scenarios.upsertGlobal(slug, {
        title,
        summary: `${label}: practice ${title.toLowerCase()} — key concepts: ${concepts || 'n/a'}.`,
        ...(graduated ? {} : { nodes: [], edges: [], steps: [], checklist: [] }),
        focus: keyConcepts,
        level,
        levelLabel: label,
        keyConcepts,
        references,
        ...(graduated ? {} : { maturity: 'outline' })
      } as any);
      scenarioCount += 1;
      console.log(`  scenario [L${level}] ${slug}${graduated ? ' (geometry preserved)' : ''}`);
    }
  }

  /* ---- level 0: foundational concepts -> topic ---- */
  {
    const rows = parseCsv(readFileSync(resolve(dataDir, 'level-0-foundations.csv'), 'utf8'));
    const sections: Array<{ title: string; body: string }> = [];
    const references: Array<{ label: string; url: string }> = [];
    let tier = 'Foundations';
    let body: string[] = [];
    const flush = () => {
      if (body.length) sections.push({ title: tier, body: body.join('\n') });
      body = [];
    };
    for (const row of rows) {
      const first = (row[0] ?? '') + '|' + (row[1] ?? '');
      if (first.includes('Tier')) {
        flush();
        tier = (row[1] ?? '').replace(/[🔹\s]+/g, ' ').trim() || tier;
        continue;
      }
      const done = (row[1] ?? '').trim();
      if (done !== 'FALSE' && done !== 'TRUE') continue;
      const concept = (row[2] ?? '').trim();
      const why = (row[3] ?? '').trim();
      const url = (row[4] ?? '').trim();
      if (!concept) continue;
      body.push(`### ${concept}\n${why}${url.startsWith('http') ? `\n\n[watch](${url})` : url ? `\n\nreference: ${url}` : ''}`);
      if (url.startsWith('http')) references.push({ label: concept, url });
    }
    flush();
    await content.topics.upsertGlobal('system-design-foundations', {
      title: 'System Design Foundations',
      category: 'System Design',
      summary: 'Non-negotiable foundation concepts for system design interviews — scalability, latency vs throughput, load balancing, databases, caching, CAP, sharding, queues, CDN, WebSockets, estimation.',
      sections,
      references,
      questions: [],
      visuals: [],
      diagramNodes: []
    } as any);
    console.log(`  topic system-design-foundations (${sections.length} sections, ${references.length} refs)`);
  }

  /* ---- level 5: mock interview briefs -> topic ---- */
  {
    const rows = parseCsv(readFileSync(resolve(dataDir, 'level-5-simulation.csv'), 'utf8'));
    const sections: Array<{ title: string; body: string }> = [];
    const references: Array<{ label: string; url: string }> = [];
    for (const row of rows) {
      const done = (row[1] ?? '').trim();
      if (done !== 'FALSE' && done !== 'TRUE') continue;
      const task = (row[2] ?? '').trim();
      const desc = (row[3] ?? '').trim();
      const url = (row[4] ?? '').trim();
      if (!task) continue;
      sections.push({ title: task, body: desc || '(see resource)' });
      if (url.startsWith('http')) references.push({ label: task, url });
    }
    await content.topics.upsertGlobal('system-design-interview-simulation', {
      title: 'System Design Interview Simulation',
      category: 'System Design',
      summary: 'Timed mock interview briefs — practice the full interview arc from Level-1 systems up to staff-level design with increasing depth and operational rigor.',
      sections,
      references,
      questions: [],
      visuals: [],
      diagramNodes: []
    } as any);
    console.log(`  topic system-design-interview-simulation (${sections.length} briefs)`);
  }

  console.log(`import complete: ${scenarioCount} outline scenarios + 2 topics`);
  await app.close();
}

main().catch((err) => {
  console.error('import failed:', err);
  process.exit(1);
});
