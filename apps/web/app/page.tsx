import Link from 'next/link';
import { getSession } from '../lib/session';
import { StudyApp } from '../components/study/study-app';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const session = await getSession();

  if (session) return <StudyApp />;

  return (
    <div className="lx-app">
      <header className="lx-topbar">
        <a className="lx-brand" href="/">
          <img className="lx-brand-mark" src="/assets/brand/jinterview-avatar.svg" alt="JInterview Lab avatar mark" />
          <span><b>J</b>Interview Lab</span><small>learning system</small>
        </a>
        <div className="lx-actions" style={{ marginLeft: 'auto' }}>
          <Link href="/login" className="lx-secondary">sign in</Link>
          <Link href="/register" className="lx-primary">start</Link>
        </div>
      </header>
      <main className="lx-main" style={{ overflow: 'auto' }}>
        <section className="lx-home">
          <div className="lx-hero">
            <div>
              <div className="lx-kicker">Public interview preparation roadmap</div>
              <h1>Learn the system, practice the answer, <em>draw the architecture.</em></h1>
              <p>A guided interview rehearsal system for senior backend, distributed systems, system design, blockchain, Kotlin, AI engineering, and company-specific interview preparation.</p>
              <div className="lx-hero-actions">
                <Link href="/register" className="lx-primary large">Start learning path</Link>
                <Link href="/login" className="lx-secondary large">Sign in</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
