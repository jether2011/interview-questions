import { redirect } from 'next/navigation';
import { getSession } from '../../lib/session';
import { DesignLab } from '../../components/design/design-lab';

export const dynamic = 'force-dynamic';

export default async function SystemDesignPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/system-design');
  return <DesignLab />;
}
