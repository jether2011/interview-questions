import { cookies } from 'next/headers';
import Link from 'next/link';
import { apiServer } from '../../lib/api';
import { getSession } from '../../lib/session';
import CheckoutButton from './checkout-button';

export const dynamic = 'force-dynamic';

interface Plan {
  key: string;
  name: string;
  priceCents: number;
  currency: string;
  features: string[];
  sortOrder: number;
}

export default async function PricingPage() {
  const session = await getSession();
  let plans: Plan[] = [];
  try {
    const store = await cookies();
    plans = await apiServer<Plan[]>('/billing/plans', store.toString());
  } catch {
    plans = [];
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-6 py-10">
      <nav className="text-sm text-lx-muted">
        <Link href="/" className="text-lx-accent2 underline">roadmap</Link> / pricing
      </nav>
      <header>
        <h1 className="text-3xl font-bold text-lx-text">Plans</h1>
        <p className="mt-2 text-lx-muted">Global catalog is free for everyone. Paid plans unlock private content scale, video renders, and AI.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <section
            key={plan.key}
            className={`flex flex-col gap-4 rounded-2xl border p-6 ${
              plan.key === 'premium' ? 'border-lx-accent bg-lx-panel' : 'border-lx-line bg-lx-panel'
            }`}
          >
            <div>
              <h2 className="text-xl font-bold text-lx-text">{plan.name}</h2>
              <p className="mt-1 text-3xl font-bold text-lx-text">
                ${(plan.priceCents / 100).toFixed(0)}
                <span className="text-sm font-normal text-lx-muted">/mo</span>
              </p>
            </div>
            <ul className="flex flex-col gap-1.5 text-sm text-lx-muted">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className="text-lx-accent2">·</span>{f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-2">
              {session ? (
                <CheckoutButton planKey={plan.key} />
              ) : (
                <Link href={`/register?plan=${plan.key}`}
                  className="block rounded-lg bg-lx-accent px-4 py-2 text-center font-bold text-black">
                  start with {plan.name}
                </Link>
              )}
            </div>
          </section>
        ))}
      </div>

      {plans.length === 0 && (
        <p className="rounded-lg border border-lx-line bg-lx-panel p-4 text-sm text-lx-muted">
          plan catalog unavailable — API offline or plans not seeded.
        </p>
      )}
    </main>
  );
}
