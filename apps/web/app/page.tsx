export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex items-center gap-4">
        <img
          src="/brand/jinterview-avatar.svg"
          alt="JInterview Lab avatar mark"
          width={64}
          height={64}
          className="rounded-full"
        />
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-lx-accent">
            JInterview Lab
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-lx-text">
            Learning system shell
          </h1>
        </div>
      </header>

      <section className="w-full rounded-2xl border border-lx-line bg-lx-panel p-8">
        <p className="text-lg leading-relaxed text-lx-muted">
          Monorepo foundation story E0-S3: Next.js App Router shell with the
          JInterview Lab brand tokens (dark and light themes), ready for the
          migration epics in <code className="font-mono text-lx-accent2">docs/saas/stories.md</code>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-lg bg-lx-accent px-4 py-2 text-sm font-bold text-black">
            accent action
          </span>
          <span className="rounded-lg border border-lx-line bg-lx-soft px-4 py-2 text-sm font-bold text-lx-text">
            secondary surface
          </span>
          <span className="rounded-lg border border-lx-line px-4 py-2 font-mono text-sm text-lx-accent2">
            mono accent2
          </span>
        </div>
      </section>
    </main>
  );
}
