import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getSession } from '../../../lib/session';
import { apiServer } from '../../../lib/api';
import { SignOutButton } from '../../../components/sign-out-button';

export const dynamic = 'force-dynamic';

interface ScenarioRow {
  slug: string;
  title: string;
  scope: 'GLOBAL' | 'PRIVATE';
  maturity?: string;
  level?: number;
  levelLabel?: string;
  steps?: unknown[];
}

/**
 * Studio scenario index — admin-only curation surface for GLOBAL scenarios.
 * System design scenarios are developer-produced (product governance); this is
 * where outline scenarios are graduated into interactive experiences.
 */
export default async function StudioScenariosPage() {
  const session = await getSession();
  if (!session) redirect('/login?next=/studio/scenarios');
  if (session.role !== 'ADMIN') redirect('/');

  const store = await cookies();
  const docs = await apiServer<ScenarioRow[]>('/catalog/scenarios', store.toString());
  const rows = (docs || [])
    .filter((d) => d.scope === 'GLOBAL')
    .sort((a, b) => {
      const am = a.maturity === 'outline' ? 0 : 1;
      const bm = b.maturity === 'outline' ? 0 : 1;
      if (am !== bm) return am - bm;
      if ((a.level ?? 99) !== (b.level ?? 99)) return (a.level ?? 99) - (b.level ?? 99);
      return a.title.localeCompare(b.title);
    });

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px 80px' }}>
      <header className="topbar" style={{ margin: '-24px -20px 24px', gridColumn: 'auto' }}>
        <div className="brand">
          <img className="brand-mark" src="/assets/brand/jinterview-avatar.svg" alt="JInterview Lab avatar mark" />
          <span><b>J</b>Interview Lab — Studio</span>
        </div>
        <nav className="mode-switch">
          <a href="/">General Topics</a>
          <a href="/system-design">System Design</a>
        </nav>
        <div className="top-actions">
          <SignOutButton />
        </div>
      </header>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">Developer curation</div>
          <h1 style={{ margin: '6px 0 4px' }}>System design scenarios</h1>
          <p style={{ color: 'var(--muted)', margin: 0 }}>
            GLOBAL scenarios only — outline first for graduation work. Writes are audit-logged; geometry is validated server-side.
          </p>
        </div>
        <a className="primary-btn" href="/studio/scenarios/new" style={{ textDecoration: 'none' }}>+ New scenario</a>
      </div>

      <div className="panel" style={{ marginTop: 20, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)', borderBottom: '1px solid var(--line)' }}>
              <th style={{ padding: '10px 14px' }}>Scenario</th>
              <th style={{ padding: '10px 14px' }}>Level</th>
              <th style={{ padding: '10px 14px' }}>Maturity</th>
              <th style={{ padding: '10px 14px' }}>Steps</th>
              <th style={{ padding: '10px 14px' }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.slug} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: '10px 14px' }}>
                  <b>{s.title}</b>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>{s.slug}</div>
                </td>
                <td style={{ padding: '10px 14px' }}>{s.level != null ? `L${s.level}` : '—'}</td>
                <td style={{ padding: '10px 14px' }}>
                  <span className="eyebrow">{s.maturity || 'interactive'}</span>
                </td>
                <td style={{ padding: '10px 14px' }}>{(s.steps || []).length}</td>
                <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                  <a className="ghost-btn" href={'/studio/scenarios/' + encodeURIComponent(s.slug)} style={{ textDecoration: 'none' }}>Edit</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
