'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../../lib/api';

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError('passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await apiClient('/auth/password-reset/confirm', { method: 'POST', body: JSON.stringify({ token, password }) });
      router.push('/login?reset=ok');
    } catch (err: any) {
      setError(err.status === 401 ? 'this reset link is invalid or expired — request a new one' : err.message);
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <h1>Invalid reset link</h1>
          <p className="auth-sub">This link is missing its token. Request a fresh reset link.</p>
          <p className="auth-alt"><Link href="/forgot-password">request reset link</Link></p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <Link href="/" className="auth-brand">
          <img src="/assets/brand/jinterview-avatar.svg" alt="" width={40} height={40} />
          <span><b>J</b>Interview Lab</span>
        </Link>
        <h1>Choose a new password</h1>
        <p className="auth-sub">Minimum 10 characters. All your existing sessions will be signed out.</p>
        <form onSubmit={submit} className="auth-form">
          <label>
            new password
            <input type="password" required minLength={10} autoFocus value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </label>
          <label>
            confirm password
            <input type="password" required minLength={10} value={confirm}
              onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </label>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" disabled={loading} className="auth-submit">
            {loading ? 'resetting…' : 'reset password'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return <Suspense><ResetForm /></Suspense>;
}
