import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiServer, TopicDetail } from '../../../lib/api';

export const dynamic = 'force-dynamic';

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await cookies();

  let topic: TopicDetail;
  try {
    topic = await apiServer<TopicDetail>(`/catalog/topics/${slug}`, store.toString());
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-6 py-10">
      <nav className="text-sm text-lx-muted">
        <Link href="/" className="text-lx-accent2 underline">roadmap</Link> / {topic.title}
      </nav>
      <header>
        <h1 className="text-3xl font-bold text-lx-text">{topic.title}</h1>
        {topic.summary && <p className="mt-2 text-lx-muted">{topic.summary}</p>}
        <p className="mt-1 font-mono text-xs text-lx-muted">
          {topic.questions.length} questions · {topic.sections.length} deep-dive sections
        </p>
      </header>

      {topic.sections.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-lx-accent2">deep dive</h2>
          {topic.sections.map((s, i) => (
            <article key={i} className="rounded-xl border border-lx-line bg-lx-panel p-5">
              <h3 className="font-bold text-lx-text">{s.title}</h3>
              <div className="prose-invert mt-2 whitespace-pre-wrap text-sm leading-relaxed text-lx-muted">{s.body}</div>
            </article>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-lx-accent">interview questions</h2>
        {topic.questions.map((q, i) => (
          <details key={i} className="rounded-xl border border-lx-line bg-lx-panel p-5">
            <summary className="cursor-pointer font-bold text-lx-text">{q.question}</summary>
            <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-lx-muted">{q.answer}</div>
          </details>
        ))}
      </section>
    </main>
  );
}
