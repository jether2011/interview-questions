import Link from 'next/link';
import { getSession } from '../lib/session';
import { StudyApp } from '../components/study/study-app';

export const dynamic = 'force-dynamic';

const ADVANTAGES = [
  {
    icon: '🧠', title: 'Spaced repetition that actually schedules',
    body: 'Every answer you rate feeds an SM-2 loop that resurfaces questions exactly when you are about to forget them — not randomly, not cramming.',
    tag: 'memory science'
  },
  {
    icon: '🏗️', title: '32 interactive system design scenarios',
    body: 'From URL shorteners to Uber — each scenario builds node by node like a real interview whiteboard session, with staff-level narration of the trade-offs.',
    tag: 'system design'
  },
  {
    icon: '📐', title: 'Whiteboard + validated architecture diagrams',
    body: 'Sketch your own design on the embedded Excalidraw board, compare against the validated reference architecture — diagrams and video recaps generated from the same data source.',
    tag: 'visual learning'
  },
  {
    icon: '☁️', title: 'Progress that follows you',
    body: 'Question status, scenario completion, checklists and whiteboard sketches persist server-side. Start on your laptop, continue on your phone — nothing is lost.',
    tag: 'cross-device'
  },
  {
    icon: '🤖', title: 'AI-assisted answer review',
    body: 'AI engineering track coverage plus upcoming AI critique of your written answers — learn what the interviewer hears when you speak.',
    tag: 'ai engineering'
  },
  {
    icon: '🎯', title: 'Interview simulation, not trivia',
    body: 'Mock interview scripts with follow-up probes, deep problem context on every scenario — what the interviewer is really testing and where weak answers fail.',
    tag: 'realism'
  }
];

const USE_CASES = [
  {
    title: 'System design interview',
    body: 'A complete L0→L5 path: scaling primitives, core systems, infrastructure, staff-level scenarios, and mock simulation. Each scenario opens with the deep context interviewers expect you to know.',
    examples: 'Uber · payment systems · Google Docs collaboration · object storage'
  },
  {
    title: 'Backend & platform engineering',
    body: 'Java, Spring, microservices, multithreading, databases, messaging — question banks organized by topic with sections that teach before they test.',
    examples: 'JVM internals · isolation levels · Kafka semantics · resilience patterns'
  },
  {
    title: 'AI engineering',
    body: 'The newest track: RAG architectures, agentic loops, evaluation, cost control — the questions AI-product companies actually ask.',
    examples: 'RAG chunking · agent loops · eval harnesses · token economics'
  },
  {
    title: 'Company-specific preparation',
    body: 'Scenario-driven rehearsal modeled on real interview loops — food delivery platforms, distributed systems deep-dives, and domain-specific rounds.',
    examples: 'food delivery · distributed architecture · blockchain & Kotlin tracks'
  }
];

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

        <section className="home-section">
          <div className="home-kicker">why it works</div>
          <h2>Built for retention, not just exposure</h2>
          <p>Most interview prep is a wall of text you read once and forget. JInterview Lab is a rehearsal system — every feature exists to make the knowledge survive until the interview room.</p>
          <div className="home-grid">
            {ADVANTAGES.map((a) => (
              <div className="home-card" key={a.title}>
                <span className="home-card-tag">{a.tag}</span>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="home-kicker">use cases</div>
          <h2>One system, every interview loop</h2>
          <p>Whether the loop is a system design whiteboard round, a backend deep-dive, or the new AI engineering screen — the same learn-practice-draw cycle applies.</p>
          <div className="home-grid">
            {USE_CASES.map((u) => (
              <div className="home-card" key={u.title}>
                <h3>{u.title}</h3>
                <p>{u.body}</p>
                <p style={{ fontSize: 12, opacity: 0.7 }}>{u.examples}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="home-kicker">plans</div>
          <h2>Start free. Go further with AI.</h2>
          <p>The global catalog is free for everyone, forever. The premium tier — with AI-powered answer critique and unlimited private content — is almost ready.</p>
          <div className="plan-grid">
            <div className="plan-card featured">
              <span className="plan-badge">available now</span>
              <h3>Free</h3>
              <div className="plan-price">$0<small>/forever</small></div>
              <ul>
                <li>Full global catalog — 281+ questions across 19 topics</li>
                <li>All 32 interactive system design scenarios</li>
                <li>Spaced repetition practice loop</li>
                <li>Whiteboard, checklists and video recaps</li>
                <li>Cross-device progress sync</li>
              </ul>
              <Link href="/register" className="plan-cta">start free</Link>
            </div>
            <div className="plan-card">
              <span className="plan-badge soon">coming soon</span>
              <h3>Premium</h3>
              <div className="plan-price">$—<small>/month</small></div>
              <ul>
                <li>Everything in Free</li>
                <li>AI answer critique — feedback on your written responses</li>
                <li>AI-generated follow-up drills targeting your weak spots</li>
                <li>Private topics and custom question banks</li>
                <li>Priority access to new scenarios and tracks</li>
              </ul>
              <span className="plan-cta disabled">coming soon</span>
            </div>
          </div>
        </section>

        <section className="home-final-cta">
          <h2>The best interview prep is the one you actually finish.</h2>
          <p>Create your free account — progress starts syncing in the first minute.</p>
          <Link href="/register" className="lx-primary large">Start learning path</Link>
        </section>
      </main>
    </div>
  );
}
