'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../../lib/api';

function passwordStrength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 10) score++;
  if (pw.length >= 16) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  const labels = ['too weak', 'weak', 'fair', 'good', 'strong', 'excellent'];
  return { score, label: labels[Math.min(score, 5)] };
}

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const strength = passwordStrength(password);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiClient('/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) });
      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.status === 409 ? 'this email is already registered — try signing in' : err.message);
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
        <h1>Create your account</h1>
        <p className="auth-sub">Free forever for the global catalog. Your progress syncs everywhere.</p>
        <form onSubmit={submit} className="auth-form">
          <label>
            email
            <input type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com" autoComplete="email" />
          </label>
          <label>
            password <span className="auth-hint">min 10 characters</span>
            <span className="auth-password">
              <input type={showPassword ? 'text' : 'password'} required minLength={10} value={password}
                onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
              <button type="button" className="auth-eye" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'hide password' : 'show password'}>
                {showPassword ? 'hide' : 'show'}
              </button>
            </span>
          </label>
          {password && (
            <div className="auth-strength" aria-live="polite">
              <div className="auth-strength-bar">
                <span style={{ width: `${(strength.score / 5) * 100}%` }} data-score={strength.score} />
              </div>
              <small>{strength.label}</small>
            </div>
          )}
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" disabled={loading} className="auth-submit">
            {loading ? 'creating…' : 'create account'}
          </button>
        </form>
        <div className="auth-links">
          <span>already registered? <Link href="/login">sign in</Link></span>
        </div>
      </div>
      <aside className="auth-aside">
        <h2>Everything you need to walk in prepared.</h2>
        <ul>
          <li><b>Free tier</b> — full question catalog, scenarios, whiteboard, cross-device progress</li>
          <li><b>AI-assisted review</b> on the roadmap — answer critique and drill generation</li>
          <li><b>No credit card</b> — start in 20 seconds</li>
        </ul>
      </aside>
    </main>
  );
}
