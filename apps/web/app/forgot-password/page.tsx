'use client';

import { useState } from 'react';
import Link from 'next/link';
import { apiClient } from '../../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiClient('/auth/password-reset/request', { method: 'POST', body: JSON.stringify({ email }) });
      setDone(true);
    } catch (err: any) {
      setError(err.message ?? 'something went wrong — try again');
    } finally {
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
        {done ? (
          <div className="auth-done">
            <h1>Check your inbox</h1>
            <p>If an account exists for <b>{email}</b>, a reset link is on its way. It expires in 1 hour.</p>
            <Link href="/login" className="auth-submit" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
              back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1>Forgot your password?</h1>
            <p className="auth-sub">Enter your account email and we will send you a reset link.</p>
            <form onSubmit={submit} className="auth-form">
              <label>
                email
                <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" autoComplete="email" />
              </label>
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" disabled={loading} className="auth-submit">
                {loading ? 'sending…' : 'send reset link'}
              </button>
            </form>
            <p className="auth-alt">remembered it? <Link href="/login">sign in</Link></p>
          </>
        )}
      </div>
    </main>
  );
}
