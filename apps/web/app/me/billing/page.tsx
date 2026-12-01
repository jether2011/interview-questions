import { cookies } from 'next/headers';
import Link from 'next/link';
import { apiServer } from '../../../lib/api';

export const dynamic = 'force-dynamic';

export default async function BillingPage() {
  const store = await cookies();
  let sub: any = null;
  try {
    sub = await apiServer('/billing/subscription', store.toString());
  } catch {
    sub = null;
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-6 py-10">
      <nav className="text-sm text-lx-muted">
        <Link href="/" className="text-lx-accent2 underline">roadmap</Link> / billing
      </nav>
      <h1 className="text-3xl font-bold text-lx-text">Billing</h1>
      <section className="rounded-2xl border border-lx-line bg-lx-panel p-6">
        {sub ? (
          <>
            <p className="text-lg text-lx-text">
              current plan: <strong className="text-lx-accent">{sub.plan}</strong>
            </p>
            <p className="mt-1 text-sm text-lx-muted">status: {sub.status}</p>
            {sub.cancelAtPeriodEnd && sub.currentPeriodEnd && (
              <p className="mt-1 text-sm text-lx-warn">
                cancels at period end: {new Date(sub.currentPeriodEnd).toDateString()} — full access until then
              </p>
            )}
            {sub.plan === 'free' && (
              <Link href="/pricing" className="mt-4 inline-block rounded-lg bg-lx-accent px-4 py-2 font-bold text-black">
                upgrade
              </Link>
            )}
          </>
        ) : (
          <p className="text-lx-muted">billing state unavailable</p>
        )}
      </section>
    </main>
  );
}
