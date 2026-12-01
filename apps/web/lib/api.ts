import { apiBase } from './config';

export interface TopicSummary {
  slug: string;
  title: string;
  category?: string;
  summary?: string;
  scope: 'GLOBAL' | 'PRIVATE';
  questionCount: number;
  sectionCount: number;
}

export interface TopicDetail extends TopicSummary {
  questions: Array<{
    question: string;
    answer: string;
    category?: string;
    focus?: string;
    references?: Array<{ label: string; url: string }>;
  }>;
  sections: Array<{ title: string; body: string }>;
}

export type RecallRating = 'again' | 'hard' | 'good' | 'easy';

export interface RecallState {
  topicSlug: string;
  questionIndex: number;
  questionKey: string;
  question: string;
  lastRating: RecallRating;
  intervalMs: number;
  dueAt: string;
  reps: number;
  lapses: number;
  updatedAt: string;
}

/** Browser-side calls — cookies ride along automatically (same-origin). */
export async function apiClient<T>(path: string, init: RequestInit = {}): Promise<T> {
  const csrf = typeof document !== 'undefined'
    ? document.cookie.split('; ').find((c) => c.startsWith('jt_csrf='))?.split('=')[1]
    : undefined;
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...(csrf && !['GET', 'HEAD'].includes((init.method ?? 'GET').toUpperCase())
        ? { 'x-csrf-token': decodeURIComponent(csrf) }
        : {}),
      ...(init.headers ?? {})
    }
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw Object.assign(new Error(body.message ?? `request failed: ${res.status}`), { status: res.status, body });
  }
  return res.json();
}

/** SSR calls — the session cookie must be forwarded explicitly. */
export async function apiServer<T>(path: string, cookieHeader: string | null): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    headers: { cookie: cookieHeader ?? '' },
    cache: 'no-store'
  });
  if (!res.ok) {
    throw Object.assign(new Error(`api ${res.status}`), { status: res.status });
  }
  return res.json();
}
