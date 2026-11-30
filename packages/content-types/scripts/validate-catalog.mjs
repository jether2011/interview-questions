#!/usr/bin/env node
/**
 * Validates the real generated catalog against the shared zod contracts.
 * Acceptance for story E0-S2: schemas parse the existing generated catalog
 * without errors (281 questions, 19 topics, 17 scenarios, visual lessons).
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  StudyCatalogSchema,
  ScenarioSchema,
  VisualLessonCatalogSchema
} from '../dist/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

function extractJson(file, globalName) {
  // Generated files are JavaScript (not strict JSON — some use unquoted keys),
  // so evaluate them in a sandboxed context with a window stub.
  const raw = readFileSync(resolve(root, file), 'utf8');
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(raw, sandbox, { filename: file });
  if (!(globalName in sandbox.window)) {
    throw new Error(`${file}: missing window.${globalName} assignment`);
  }
  return sandbox.window[globalName];
}

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.error('FAIL:', msg);
};

// --- study catalog: topics + questions ---
const study = extractJson('app/assets/data.js', 'STUDY_DATA');
const studyResult = StudyCatalogSchema.safeParse(study);
if (!studyResult.success) {
  fail(`study catalog: ${studyResult.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ')}`);
} else {
  const topics = studyResult.data.topics.length;
  const questions = studyResult.data.topics.reduce((a, t) => a + t.questions.length, 0);
  const sections = studyResult.data.topics.reduce((a, t) => a + t.sections.length, 0);
  console.log(`study catalog: ${topics} topics, ${questions} questions, ${sections} sections — valid`);
  if (questions !== 281) fail(`expected 281 questions, got ${questions}`);
  if (topics !== 19) fail(`expected 19 topics, got ${topics}`);
}

// --- design scenarios ---
const designRaw = readFileSync(resolve(root, 'app/assets/design-data.js'), 'utf8');
const globalMatch = designRaw.match(/window\.(DESIGN_SCENARIOS|DESIGN_DATA)/);
const globalName = globalMatch[1];
const design = extractJson('app/assets/design-data.js', globalName);
const scenarios = Array.isArray(design) ? design : design.scenarios ?? Object.values(design);
let scenarioErrors = 0;
for (const sc of scenarios) {
  const r = ScenarioSchema.safeParse(sc);
  if (!r.success) {
    scenarioErrors += 1;
    if (scenarioErrors <= 2) {
      console.error(`scenario ${sc.id}:`, r.error.issues.slice(0, 2).map((i) => `${i.path.join('.')}: ${i.message}`).join(' | '));
    }
  }
}
if (scenarioErrors) fail(`${scenarioErrors}/${scenarios.length} scenarios invalid`);
else console.log(`scenarios: ${scenarios.length} valid`);
if (scenarios.length !== 17) fail(`expected 17 scenarios, got ${scenarios.length}`);

// --- visual lessons ---
const lessons = extractJson('app/assets/visual-lessons.js', 'VISUAL_LESSONS');
const lessonResult = VisualLessonCatalogSchema.safeParse(lessons);
if (!lessonResult.success) {
  fail(`visual lessons: ${lessonResult.error.issues.slice(0, 3).map((i) => `${i.path.join('.')}: ${i.message}`).join(' | ')}`);
} else {
  const count = Object.keys(lessonResult.data).length;
  const steps = Object.values(lessonResult.data).reduce((a, l) => a + l.steps.length, 0);
  console.log(`visual lessons: ${count} lessons, ${steps} steps — valid`);
}

if (failures) {
  console.error(`\nCATALOG VALIDATION FAILED (${failures})`);
  process.exit(1);
}
console.log('\nCATALOG VALIDATION PASSED');
