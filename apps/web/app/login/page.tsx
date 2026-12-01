'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../../lib/api';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const resetOk = params.get('reset') === 'ok';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiClient('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      router.push(params.get('next') ?? '/');
      router.refresh();
    } catch (err: any) {
      setError(err.status === 401 ? 'invalid email or password' : err.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <Link href="/" className="auth-brand">
          <img src="/assets/brand/jinterview-avatar.svg" alt="" width={40} height={40} />
          <span><b>J</b>Interview Lab</span>
        </Link>
        <h1>Welcome back</h1>
        <p className="auth-sub">Your progress is synced across devices — pick up where you left off.</p>
        {resetOk && <p className="auth-success">password reset — sign in with your new password</p>}
        <form onSubmit={submit} className="auth-form">
          <label>
            email
            <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com" autoComplete="email" />
          </label>
          <label>
            password
            <span className="auth-password">
              <input type={showPassword ? 'text' : 'password'} required value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              <button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'hide password' : 'show password'}>
                {showPassword ? 'hide' : 'show'}
              </button>
            </span>
          </label>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" disabled={loading} className="auth-submit">
            {loading ? 'signing in…' : 'sign in'}
          </button>
        </form>
        <div className="auth-links">
          <Link href="/forgot-password">forgot password?</Link>
          <span>no account? <Link href="/register">create one</Link></span>
        </div>
      </div>
      <aside className="auth-aside">
        <h2>Rehearse the interview before the interview.</h2>
        <ul>
          <li><b>281+ questions</b> with spaced repetition that remembers what you forgot</li>
          <li><b>32 system design scenarios</b> you step through node by node</li>
          <li><b>Progress in the cloud</b> — continue on any device</li>
        </ul>
      </aside>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
