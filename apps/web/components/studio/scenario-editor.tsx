'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../../lib/api';
import { SignOutButton } from '../sign-out-button';

export interface ScenarioNode {
  id: string;
  label: string;
  sub?: string;
  note?: string;
  type?: string;
  x: number;
  y: number;
  step: number;
}

export interface ScenarioEdge {
  from: string;
  to: string;
  step: number;
  label?: string;
}

export interface ScenarioDoc {
  slug: string;
  title: string;
  scope?: 'GLOBAL' | 'PRIVATE';
  summary?: string;
  questionKey?: string;
  level?: number;
  levelLabel?: string;
  keyConcepts?: string[];
  references?: Array<{ label: string; url: string }>;
  focus?: string[];
  nodes?: ScenarioNode[];
  edges?: ScenarioEdge[];
  steps?: Array<{ title: string; body: string }>;
  checklist?: string[];
  maturity?: 'outline' | 'interactive';
  media?: { mp4?: string; poster?: string; compositionId?: string };
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'var(--panel2)',
  border: '1px solid var(--line)',
  borderRadius: 8,
  color: 'var(--text)',
  padding: '7px 10px',
  fontSize: 13,
  fontFamily: 'inherit'
};

const cellStyle: React.CSSProperties = { padding: '4px 6px', verticalAlign: 'top' };
const labelStyle: React.CSSProperties = { display: 'block', color: 'var(--muted)', fontSize: 12, marginBottom: 4 };

function lines(text: string): string[] {
  return text.split('\n').map((x) => x.trim()).filter(Boolean);
}

/**
 * Studio scenario editor (admin-only, developer-produced curation lane).
 * Saves the complete effective document — PATCH replaces arrays wholesale,
 * so the editor always submits the full draft. Node/edge geometry is edited
 * as a table in v1; the server rejects broken geometry with 422 either way.
 */
export function ScenarioEditor({ initial }: { initial: ScenarioDoc | null }) {
  const router = useRouter();
  const isNew = !initial;
  const [draft, setDraft] = useState<ScenarioDoc>(() => ({
    slug: '',
    title: '',
    summary: '',
    questionKey: '',
    level: undefined,
    levelLabel: '',
    keyConcepts: [],
    references: [],
    focus: [],
    nodes: [],
    edges: [],
    steps: [],
    checklist: [],
    maturity: 'outline',
    media: undefined,
    ...(initial ?? {})
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string[]>([]);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  function set<K extends keyof ScenarioDoc>(key: K, value: ScenarioDoc[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function num(v: string): number | undefined {
    const n = Number(v);
    return v.trim() === '' || Number.isNaN(n) ? undefined : n;
  }

  async function save() {
    setSaving(true);
    setError([]);
    setSavedAt(null);
    const { scope, ...payload } = draft;
    try {
      if (isNew) {
        await apiClient('/admin/content/scenarios', { method: 'POST', body: JSON.stringify(payload) });
        router.replace('/studio/scenarios/' + encodeURIComponent(draft.slug));
        return;
      }
      await apiClient('/admin/content/scenarios/' + encodeURIComponent(draft.slug), { method: 'PATCH', body: JSON.stringify(payload) });
      setSavedAt(new Date().toLocaleTimeString());
    } catch (err) {
      const body = (err as { body?: { message?: string; issues?: unknown } }).body;
      const issues = body?.issues;
      const list = Array.isArray(issues)
        ? issues.map((i) => (typeof i === 'string' ? i : JSON.stringify(i)))
        : [body?.message || (err as Error).message || 'save failed'];
      setError(list);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 20px 80px' }}>
      <header className="topbar" style={{ margin: '-24px -20px 24px', gridColumn: 'auto' }}>
        <div className="brand">
          <img className="brand-mark" src="/assets/brand/jinterview-avatar.svg" alt="JInterview Lab avatar mark" />
          <span><b>J</b>Interview Lab — Studio</span>
        </div>
        <nav className="mode-switch">
          <a href="/studio/scenarios">← Scenarios</a>
          <a href="/system-design">System Design</a>
        </nav>
        <div className="top-actions">
          <SignOutButton />
        </div>
      </header>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <div className="eyebrow">{isNew ? 'New scenario' : 'Edit scenario'}</div>
          <h1 style={{ margin: '6px 0 4px' }}>{isNew ? 'Create scenario' : draft.title || draft.slug}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {savedAt && <span style={{ color: 'var(--accent)', fontSize: 13 }}>saved {savedAt}</span>}
          {!isNew && (
            <a className="ghost-btn" href={'/system-design#/' + encodeURIComponent(draft.slug) + '/1'} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              Preview in lab ↗
            </a>
          )}
          <button className="primary-btn" disabled={saving} onClick={save}>{saving ? 'Saving…' : isNew ? 'Create scenario' : 'Save changes'}</button>
        </div>
      </div>

      {error.length > 0 && (
        <div className="panel" style={{ marginTop: 16, padding: '12px 16px', borderColor: '#f87171' }}>
          <b style={{ color: '#f87171' }}>Save rejected</b>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13 }}>
            {error.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <div className="panel" style={{ marginTop: 20, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Metadata</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div>
            <label style={labelStyle}>slug (immutable after create)</label>
            <input style={inputStyle} value={draft.slug} disabled={!isNew} onChange={(e) => set('slug', e.target.value)} placeholder="rate-limiter" />
          </div>
          <div>
            <label style={labelStyle}>title</label>
            <input style={inputStyle} value={draft.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div>
            <label style={labelStyle}>maturity</label>
            <select style={inputStyle} value={draft.maturity || 'outline'} onChange={(e) => set('maturity', e.target.value as 'outline' | 'interactive')}>
              <option value="outline">outline</option>
              <option value="interactive">interactive</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>level (0-5)</label>
            <input style={inputStyle} type="number" min={0} max={5} value={draft.level ?? ''} onChange={(e) => set('level', num(e.target.value))} />
          </div>
          <div>
            <label style={labelStyle}>level label</label>
            <input style={inputStyle} value={draft.levelLabel || ''} onChange={(e) => set('levelLabel', e.target.value)} placeholder="Core Interview Systems" />
          </div>
          <div>
            <label style={labelStyle}>question key</label>
            <input style={inputStyle} value={draft.questionKey || ''} onChange={(e) => set('questionKey', e.target.value)} placeholder="links the scenario to a Q&A entry" />
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle}>summary</label>
          <textarea style={{ ...inputStyle, minHeight: 64 }} value={draft.summary || ''} onChange={(e) => set('summary', e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
          <div>
            <label style={labelStyle}>key concepts (one per line)</label>
            <textarea
              style={{ ...inputStyle, minHeight: 90, fontFamily: 'var(--mono)', fontSize: 12 }}
              value={(draft.keyConcepts || []).join('\n')}
              onChange={(e) => set('keyConcepts', lines(e.target.value))}
            />
          </div>
          <div>
            <label style={labelStyle}>checklist (one per line)</label>
            <textarea
              style={{ ...inputStyle, minHeight: 90, fontFamily: 'var(--mono)', fontSize: 12 }}
              value={(draft.checklist || []).join('\n')}
              onChange={(e) => set('checklist', lines(e.target.value))}
            />
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle}>focus node ids — per step, comma separated (interactive scenarios only)</label>
          <input
            style={{ ...inputStyle, fontFamily: 'var(--mono)', fontSize: 12 }}
            value={(draft.focus || []).join(', ')}
            onChange={(e) => set('focus', e.target.value.split(',').map((x) => x.trim()).filter(Boolean))}
          />
        </div>
      </div>

      <div className="panel" style={{ marginTop: 20, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>References</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 12 }}>
              <th style={cellStyle}>label</th>
              <th style={cellStyle}>url</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {(draft.references || []).map((r, i) => (
              <tr key={i}>
                <td style={cellStyle}><input style={inputStyle} value={r.label} onChange={(e) => set('references', (draft.references || []).map((x, j) => j === i ? { ...x, label: e.target.value } : x))} /></td>
                <td style={cellStyle}><input style={inputStyle} value={r.url} onChange={(e) => set('references', (draft.references || []).map((x, j) => j === i ? { ...x, url: e.target.value } : x))} /></td>
                <td style={cellStyle}><button className="icon-btn" onClick={() => set('references', (draft.references || []).filter((_, j) => j !== i))}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="ghost-btn" style={{ marginTop: 8 }} onClick={() => set('references', [...(draft.references || []), { label: '', url: '' }])}>+ add reference</button>
      </div>

      <div className="panel" style={{ marginTop: 20, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Steps narration</h2>
        {(draft.steps || []).map((s, i) => (
          <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 12, marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="eyebrow">{String(i + 1).padStart(2, '0')}</span>
              <input style={inputStyle} value={s.title} placeholder="step title" onChange={(e) => set('steps', (draft.steps || []).map((x, j) => j === i ? { ...x, title: e.target.value } : x))} />
              <button className="icon-btn" title="move up" disabled={i === 0} onClick={() => {
                const arr = [...(draft.steps || [])];
                [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
                set('steps', arr);
              }}>↑</button>
              <button className="icon-btn" title="move down" disabled={i === (draft.steps || []).length - 1} onClick={() => {
                const arr = [...(draft.steps || [])];
                [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
                set('steps', arr);
              }}>↓</button>
              <button className="icon-btn" title="remove step" onClick={() => set('steps', (draft.steps || []).filter((_, j) => j !== i))}>✕</button>
            </div>
            <textarea
              style={{ ...inputStyle, marginTop: 8, minHeight: 70 }}
              value={s.body}
              placeholder="interview briefing narration for this step"
              onChange={(e) => set('steps', (draft.steps || []).map((x, j) => j === i ? { ...x, body: e.target.value } : x))}
            />
          </div>
        ))}
        <button className="ghost-btn" onClick={() => set('steps', [...(draft.steps || []), { title: '', body: '' }])}>+ add step</button>
      </div>

      <div className="panel" style={{ marginTop: 20, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Nodes — architecture canvas geometry</h2>
        <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: -6 }}>
          <code>step</code> is the guided step at which the node first appears; x/y are canvas coordinates (viewBox 1000×560).
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 12 }}>
                <th style={cellStyle}>id</th>
                <th style={cellStyle}>label</th>
                <th style={cellStyle}>sub</th>
                <th style={cellStyle}>x</th>
                <th style={cellStyle}>y</th>
                <th style={cellStyle}>step</th>
                <th style={cellStyle}></th>
              </tr>
            </thead>
            <tbody>
              {(draft.nodes || []).map((n, i) => (
                <tr key={i}>
                  <td style={{ ...cellStyle, minWidth: 110 }}><input style={{ ...inputStyle, fontFamily: 'var(--mono)', fontSize: 12 }} value={n.id} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, id: e.target.value } : x))} /></td>
                  <td style={{ ...cellStyle, minWidth: 120 }}><input style={inputStyle} value={n.label} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, label: e.target.value } : x))} /></td>
                  <td style={{ ...cellStyle, minWidth: 110 }}><input style={inputStyle} value={n.sub || ''} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, sub: e.target.value } : x))} /></td>
                  <td style={{ ...cellStyle, width: 76 }}><input style={inputStyle} type="number" value={n.x} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, x: Number(e.target.value) } : x))} /></td>
                  <td style={{ ...cellStyle, width: 76 }}><input style={inputStyle} type="number" value={n.y} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, y: Number(e.target.value) } : x))} /></td>
                  <td style={{ ...cellStyle, width: 70 }}><input style={inputStyle} type="number" min={0} value={n.step} onChange={(e) => set('nodes', (draft.nodes || []).map((x, j) => j === i ? { ...x, step: Number(e.target.value) } : x))} /></td>
                  <td style={cellStyle}><button className="icon-btn" onClick={() => set('nodes', (draft.nodes || []).filter((_, j) => j !== i))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="ghost-btn" style={{ marginTop: 8 }} onClick={() => set('nodes', [...(draft.nodes || []), { id: '', label: '', sub: '', x: 100, y: 100, step: 0 }])}>+ add node</button>

        <h2 style={{ marginTop: 24 }}>Edges</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: 'var(--muted)', fontSize: 12 }}>
                <th style={cellStyle}>from</th>
                <th style={cellStyle}>to</th>
                <th style={cellStyle}>step</th>
                <th style={cellStyle}>label</th>
                <th style={cellStyle}></th>
              </tr>
            </thead>
            <tbody>
              {(draft.edges || []).map((e, i) => (
                <tr key={i}>
                  <td style={{ ...cellStyle, minWidth: 110 }}><input style={{ ...inputStyle, fontFamily: 'var(--mono)', fontSize: 12 }} value={e.from} onChange={(ev) => set('edges', (draft.edges || []).map((x, j) => j === i ? { ...x, from: ev.target.value } : x))} /></td>
                  <td style={{ ...cellStyle, minWidth: 110 }}><input style={{ ...inputStyle, fontFamily: 'var(--mono)', fontSize: 12 }} value={e.to} onChange={(ev) => set('edges', (draft.edges || []).map((x, j) => j === i ? { ...x, to: ev.target.value } : x))} /></td>
                  <td style={{ ...cellStyle, width: 70 }}><input style={inputStyle} type="number" min={0} value={e.step} onChange={(ev) => set('edges', (draft.edges || []).map((x, j) => j === i ? { ...x, step: Number(ev.target.value) } : x))} /></td>
                  <td style={cellStyle}><input style={inputStyle} value={e.label || ''} onChange={(ev) => set('edges', (draft.edges || []).map((x, j) => j === i ? { ...x, label: ev.target.value } : x))} /></td>
                  <td style={cellStyle}><button className="icon-btn" onClick={() => set('edges', (draft.edges || []).filter((_, j) => j !== i))}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="ghost-btn" style={{ marginTop: 8 }} onClick={() => set('edges', [...(draft.edges || []), { from: '', to: '', step: 0, label: '' }])}>+ add edge</button>
      </div>

      <div className="panel" style={{ marginTop: 20, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Media (motion recap video)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          {(['mp4', 'poster', 'compositionId'] as const).map((k) => (
            <div key={k}>
              <label style={labelStyle}>{k}</label>
              <input
                style={inputStyle}
                value={(draft.media as any)?.[k] || ''}
                onChange={(e) => {
                  const media = { ...(draft.media || {}), [k]: e.target.value || undefined };
                  set('media', Object.values(media).some(Boolean) ? media : undefined);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
