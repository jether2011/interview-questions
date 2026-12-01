'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../lib/api';

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOut() {
    if (pending) return;
    setPending(true);
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } catch {
      // even when the api call fails, fall through — cookies may already be gone
    }
    router.replace('/login');
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={pending}
      className="text-lx-muted underline disabled:opacity-50"
    >
      {pending ? 'signing out…' : 'sign out'}
    </button>
  );
}
