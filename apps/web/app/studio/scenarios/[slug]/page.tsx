import { redirect, notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { getSession } from '../../../../lib/session';
import { apiServer } from '../../../../lib/api';
import { ScenarioEditor, type ScenarioDoc } from '../../../../components/studio/scenario-editor';

export const dynamic = 'force-dynamic';

export default async function StudioScenarioEditorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getSession();
  if (!session) redirect('/login?next=/studio/scenarios/' + encodeURIComponent(slug));
  if (session.role !== 'ADMIN') redirect('/');

  if (slug === 'new') {
    return <ScenarioEditor initial={null} />;
  }

  const store = await cookies();
  const docs = await apiServer<ScenarioDoc[]>('/catalog/scenarios', store.toString());
  const doc = (docs || []).find((d) => d.slug === slug && d.scope === 'GLOBAL');
  if (!doc) notFound();
  return <ScenarioEditor initial={doc} />;
}
