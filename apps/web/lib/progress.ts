'use client';

import { apiClient } from './api';

/**
 * Server-backed study progress with localStorage as the instant-write mirror.
 *
 * The server is the source of truth across devices; localStorage stays as the
 * synchronous cache the UI reads before the first fetch resolves. On first
 * load per session, server state is merged over local state — and any key that
 * exists only locally is uploaded once (migration of pre-sync progress).
 */

export type ProgressKind = 'question-done' | 'topic-status' | 'scenario-complete' | 'scenario-checklist' | 'whiteboard';

export interface ProgressEntry {
  kind: ProgressKind;
  key: string;
  value: Record<string, unknown>;
  updatedAt?: string;
}

let allPromise: Promise<ProgressEntry[]> | null = null;

export function loadServerProgress(force = false): Promise<ProgressEntry[]> {
  if (allPromise && !force) return allPromise;
  allPromise = apiClient<ProgressEntry[]>('/me/progress').catch(() => [] as ProgressEntry[]);
  return allPromise;
}

export function progressByKind(entries: ProgressEntry[], kind: ProgressKind): Map<string, Record<string, unknown>> {
  const map = new Map<string, Record<string, unknown>>();
  for (const e of entries) if (e.kind === kind) map.set(e.key, e.value || {});
  return map;
}

export function putProgress(kind: ProgressKind, key: string, value: Record<string, unknown>): void {
  apiClient(`/me/progress/${kind}/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: JSON.stringify({ value })
  }).catch(() => undefined);
}

export function deleteProgress(kind: ProgressKind, key: string): void {
  apiClient(`/me/progress/${kind}/${encodeURIComponent(key)}`, { method: 'DELETE' }).catch(() => undefined);
}

const uploadTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** debounced variant for high-frequency state (whiteboard scenes) */
export function putProgressDebounced(kind: ProgressKind, key: string, value: Record<string, unknown>, ms = 2000): void {
  const id = kind + ':' + key;
  const existing = uploadTimers.get(id);
  if (existing) clearTimeout(existing);
  uploadTimers.set(id, setTimeout(() => {
    uploadTimers.delete(id);
    putProgress(kind, key, value);
  }, ms));
}
