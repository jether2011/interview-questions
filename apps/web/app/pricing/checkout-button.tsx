'use client';

import { useState } from 'react';
import { apiClient } from '../../lib/api';

export default function CheckoutButton({ planKey }: { planKey: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function checkout() {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient<{ checkoutUrl: string }>('/billing/checkout', {
        method: 'POST',
        body: JSON.stringify({ planKey, baseUrl: window.location.origin })
      });
      window.location.href = res.checkoutUrl;
    } catch (err: any) {
      setError(err.message ?? 'checkout unavailable');
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={checkout}
        disabled={loading}
        className="w-full rounded-lg bg-lx-accent px-4 py-2 font-bold text-black disabled:opacity-50"
      >
        {loading ? 'redirecting…' : `upgrade to ${planKey}`}
      </button>
      {error && <p className="mt-2 text-xs text-lx-danger">{error}</p>}
    </div>
  );
}
