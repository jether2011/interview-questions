import { readFileSync } from 'node:fs';

/**
 * Extracts the generated catalogs. The files are JS object literals (not strict
 * JSON — unquoted keys), so they are evaluated in a minimal sandbox, same
 * approach as the E0-S2 contract validator.
 */
export function extractJsObject(filePath: string, globalName?: string): unknown {
  const source = readFileSync(filePath, 'utf8');
  const sandbox: Record<string, unknown> = {};
  const names = globalName ? [globalName] : [];
  const fn = new Function(
    'window',
    `${source}; return ${names.length ? `window.${names[0]}` : 'typeof STUDY_DATA !== "undefined" ? STUDY_DATA : (typeof DESIGN_SCENARIOS !== "undefined" ? DESIGN_SCENARIOS : VISUAL_LESSONS)'};`
  );
  return fn(sandbox);
}

export function extractStudyCatalog(webRoot: string): Record<string, any> {
  const source = readFileSync(`${webRoot}/app/assets/data.js`, 'utf8');
  const fn = new Function('window', `${source}; return window.STUDY_DATA;`);
  return fn({});
}

export function extractScenarios(webRoot: string): any[] {
  const source = readFileSync(`${webRoot}/app/assets/design-data.js`, 'utf8');
  const fn = new Function('window', `${source}; return window.DESIGN_SCENARIOS;`);
  return fn({});
}

export function extractVisualLessons(webRoot: string): Record<string, any> {
  const source = readFileSync(`${webRoot}/app/assets/visual-lessons.js`, 'utf8');
  const fn = new Function(
    'window',
    `${source}; return typeof VISUAL_LESSONS !== "undefined" ? VISUAL_LESSONS : window.VISUAL_LESSONS;`
  );
  return fn({});
}
