import Link from 'next/link';
import { cookies } from 'next/headers';
import { apiServer, TopicSummary } from '../lib/api';
import { getSession } from '../lib/session';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await getSession();

  let topics: TopicSummary[] = [];
  let loadError = '';
  if (session) {
    try {
      const store = await cookies();
      topics = await apiServer<TopicSummary[]>('/catalog/topics', store.toString());
    } catch (err: any) {
      loadError = err.message ?? 'failed to load catalog';
    }
  }

  const global = topics.filter((t) => t.scope === 'GLOBAL');
  const mine = topics.filter((t) => t.scope === 'PRIVATE');

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/brand/jinterview-avatar.svg" alt="JInterview Lab avatar" width={48} height={48} className="rounded-full" />
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-lx-accent">JInterview Lab</p>
            <h1 className="text-2xl font-bold text-lx-text">Learning roadmap</h1>
          </div>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          {session ? (
            <>
              <span className="text-lx-muted">{session.role.toLowerCase()}</span>
              <form action="/api/auth/logout" method="post">
                <LogoutButton />
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-lx-accent2 underline">sign in</Link>
              <Link href="/register" className="rounded-lg bg-lx-accent px-3 py-1.5 font-bold text-black">start</Link>
            </>
          )}
        </nav>
      </header>

      {!session && (
        <section className="rounded-2xl border border-lx-line bg-lx-panel p-8">
          <h2 className="text-xl font-bold text-lx-text">Guided interview rehearsal</h2>
          <p className="mt-2 text-lx-muted">
            System design, distributed systems, backend depth — curated global content plus your
            private library. Sign in to access the catalog.
          </p>
        </section>
      )}

      {loadError && (
        <p className="rounded-lg border border-lx-danger/40 bg-lx-danger/10 px-4 py-2 text-sm text-lx-danger">
          catalog unavailable: {loadError}
        </p>
      )}

      {session && (
        <>
          {mine.length > 0 && (
            <section>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-lx-accent2">your private library</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mine.map((t) => <TopicCard key={t.slug} topic={t} />)}
              </div>
            </section>
          )}
          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-lx-accent">global catalog</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {global.map((t) => <TopicCard key={t.slug} topic={t} />)}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

function TopicCard({ topic }: { topic: TopicSummary }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="rounded-xl border border-lx-line bg-lx-panel p-4 transition-colors hover:border-lx-accent"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-lx-text">{topic.title}</h3>
        {topic.scope === 'PRIVATE' && (
          <span className="rounded bg-lx-accent2/15 px-1.5 py-0.5 font-mono text-[10px] text-lx-accent2">private</span>
        )}
      </div>
      {topic.summary && <p className="mt-1 line-clamp-2 text-sm text-lx-muted">{topic.summary}</p>}
      <p className="mt-2 font-mono text-xs text-lx-muted">
        {topic.questionCount} questions · {topic.sectionCount} sections
      </p>
    </Link>
  );
}

function LogoutButton() {
  // plain anchor to keep SSR simple — client enhancement optional
  return (
    <a href="/login" className="text-lx-muted underline">
      sign out
    </a>
  );
}
