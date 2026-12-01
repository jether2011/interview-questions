'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../../lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiClient('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.status === 409 ? 'email already registered' : err.message);
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6">
      <div className="flex items-center gap-3">
        <img src="/brand/jinterview-avatar.svg" alt="" width={44} height={44} className="rounded-full" />
        <h1 className="text-2xl font-bold text-lx-text">Create account</h1>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4 rounded-2xl border border-lx-line bg-lx-panel p-6">
        <label className="flex flex-col gap-1 text-sm text-lx-muted">
          email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-lx-line bg-lx-soft px-3 py-2 text-lx-text" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-lx-muted">
          password <span className="text-xs">(min 10 characters)</span>
          <input type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-lx-line bg-lx-soft px-3 py-2 text-lx-text" />
        </label>
        {error && <p className="text-sm text-lx-danger">{error}</p>}
        <button type="submit" disabled={loading}
          className="rounded-lg bg-lx-accent px-4 py-2 font-bold text-black disabled:opacity-50">
          {loading ? 'creating…' : 'create account'}
        </button>
        <p className="text-sm text-lx-muted">
          already registered?{' '}
          <Link href="/login" className="text-lx-accent2 underline">sign in</Link>
        </p>
      </form>
    </main>
  );
}
