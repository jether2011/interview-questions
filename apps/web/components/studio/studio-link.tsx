'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '../../lib/api';

/**
 * Studio entry point — rendered only for ADMIN users. The session role is
 * authoritative server-side on every studio route; this is purely navigation.
 */
export function StudioLink() {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    apiClient<{ role: string }>('/auth/me')
      .then((me) => setAdmin(me.role === 'ADMIN'))
      .catch(() => setAdmin(false));
  }, []);
  if (!admin) return null;
  return (
    <a className="ghost-btn" href="/studio/scenarios" style={{ textDecoration: 'none' }}>
      Studio
    </a>
  );
}
