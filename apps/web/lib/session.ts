import { cookies } from 'next/headers';
import { apiServer } from './api';

export interface Session {
  id: string;
  role: 'USER' | 'ADMIN';
  tenantId: string;
}

/** Resolve the session server-side; null when unauthenticated/expired. */
export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const header = store.toString();
  if (!header.includes('jt_access')) return null;
  try {
    return await apiServer<Session>('/auth/me', header);
  } catch {
    return null;
  }
}
