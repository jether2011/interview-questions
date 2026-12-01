import Link from 'next/link';
import { cookies } from 'next/headers';
import { apiServer, RecallState } from '../../lib/api';

export const dynamic = 'force-dynamic';

export default async function PracticeHomePage() {
  const store = await cookies();
  let due: RecallState[] = [];
  let loadError = '';
  try {
    due = await apiServer<RecallState[]>('/me/practice/due', store.toString());
  } catch (err: any) {
    loadError = err.message ?? 'failed to load recall queue';
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-10">
      <nav className="text-sm text-lx-muted">
        <Link href="/" className="text-lx-accent2 underline">roadmap</Link> / practice
      </nav>
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-lx-accent">spaced repetition</p>
        <h1 className="mt-1 text-3xl font-bold text-lx-text">Due recall</h1>
        <p className="mt-2 text-lx-muted">Answer aloud first. Reveal second. Rate honestly — the schedule depends on it.</p>
      </header>

      {loadError && (
        <p className="rounded-lg border border-lx-danger/40 bg-lx-danger/10 px-4 py-2 text-sm text-lx-danger">
          recall queue unavailable: {loadError}
        </p>
      )}

      {!loadError && due.length === 0 && (
        <section className="rounded-xl border border-lx-line bg-lx-panel p-6">
          <h2 className="font-bold text-lx-text">No recall is due right now</h2>
          <p className="mt-2 text-sm text-lx-muted">Open a topic and rate a few questions to build your review queue.</p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        {due.map((item) => (
          <Link
            key={`${item.topicSlug}:${item.questionKey}`}
            href={`/topics/${item.topicSlug}/practice?q=${item.questionIndex}`}
            className="rounded-xl border border-lx-line bg-lx-panel p-4 transition-colors hover:border-lx-accent"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-lx-accent2">{item.topicSlug}</span>
              <span className="font-mono text-xs text-lx-danger">due now</span>
            </div>
            <h2 className="mt-2 font-bold text-lx-text">{item.question}</h2>
            <p className="mt-1 text-sm text-lx-muted">
              last rating {item.lastRating} · {item.reps} repetitions{item.lapses ? ` · ${item.lapses} lapses` : ''}
            </p>
          </Link>
        ))}
      </section>
    </main>
  );
}
