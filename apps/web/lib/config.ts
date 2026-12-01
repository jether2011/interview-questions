/**
 * API origin resolution.
 * - Browser: same-origin /api (edge chain routes it — no CORS at all in prod)
 * - SSR: internal api service. In dev, next.config rewrites proxy to the api.
 */
export function apiInternalOrigin(): string {
  return (process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000').replace(/\/$/, '');
}

export function apiBase(): string {
  if (typeof window !== 'undefined') return '/api';
  return `${apiInternalOrigin()}/api`;
}
