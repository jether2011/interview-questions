/**
 * API origin resolution.
 * - Browser: same-origin /api (edge chain routes it — no CORS at all in prod)
 * - SSR: internal api service. In dev, next.config rewrites proxy to the api.
 */
export function apiBase(): string {
  if (typeof window !== 'undefined') return '/api';
  return process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api';
}
