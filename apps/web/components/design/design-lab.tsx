'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DesignScenario, StudyQuestion,
  DESIGN_PROGRESS_KEY, DESIGN_RAIL_KEY, THEME_KEY,
  esc, readJson, writeJson, loadCatalog, loadScenarios, diagramUrl
} from '../../lib/study';
import { SignOutButton } from '../sign-out-button';
import { useDiagramAvailable } from '../../lib/use-diagram';
import { StudioLink } from '../studio/studio-link';
import { Markdown } from '../markdown';
import { loadServerProgress, progressByKind, putProgress, deleteProgress, putProgressDebounced } from '../../lib/progress';

const DESIGN_CHECKLIST_KEY = 'interview-lab-design-checklist-v1';

type QWithTopic = StudyQuestion & { topic: string };

export function DesignLab() {
  const [scenarios, setScenarios] = useState<Array<DesignScenario & { question: QWithTopic }> | null>(null);
  const [state, setState] = useState({ scenario: 0, step: 0, search: '' });
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [checkState, setCheckState] = useState<Record<string, number[]>>({});
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  /* ----- load ----- */
  useEffect(() => {
    const localProgress = readJson(DESIGN_PROGRESS_KEY, {} as Record<string, boolean>);
    setProgress(localProgress);
    const localChecks = readJson(DESIGN_CHECKLIST_KEY, {} as Record<string, number[]>);
    setCheckState(localChecks);
    loadServerProgress().then((entries) => {
      const sc = progressByKind(entries, 'scenario-complete');
      const cl = progressByKind(entries, 'scenario-checklist');
      const mergedProgress: Record<string, boolean> = { ...localProgress };
      for (const k of sc.keys()) mergedProgress[k] = true;
      for (const k of Object.keys(localProgress)) {
        if (localProgress[k] && !sc.has(k)) putProgress('scenario-complete', k, { done: true });
      }
      const mergedChecks: Record<string, number[]> = { ...localChecks };
      for (const [k, v] of cl) mergedChecks[k] = ((v as { checked?: number[] }).checked || []) as number[];
      for (const [k, v] of Object.entries(localChecks)) {
        if (!cl.has(k) && v.length) putProgress('scenario-checklist', k, { checked: v });
      }
      setProgress(mergedProgress);
      writeJson(DESIGN_PROGRESS_KEY, mergedProgress);
      setCheckState(mergedChecks);
      writeJson(DESIGN_CHECKLIST_KEY, mergedChecks);
    }).catch(() => undefined);
    const storedRail = typeof window !== 'undefined' ? localStorage.getItem(DESIGN_RAIL_KEY) : null;
    setRailCollapsed(storedRail === null ? window.matchMedia('(max-width: 760px)').matches : storedRail === '1');
    Promise.all([loadCatalog(), loadScenarios()]).then(([catalog, raw]) => {
      const allQuestions: QWithTopic[] = catalog.topics.flatMap((t) => (t.questions || []).map((q) => ({ ...q, topic: t.id })));
      const qmatch = (text: string): QWithTopic => {
        text = String(text || '').toLowerCase();
        const exact = allQuestions.find((q) => q.question.toLowerCase() === text);
        if (exact) return exact;
        const sysQuestions = allQuestions.filter((q) => q.topic === 'system-design');
        const match = (q: QWithTopic) => q.question.toLowerCase().includes(text) || text.includes(q.question.toLowerCase());
        return sysQuestions.find(match) || allQuestions.find(match) || sysQuestions[0] || allQuestions[0] || ({ question: '', answer: '', references: [], topic: '' } as QWithTopic);
      };
      const list = raw
        .map((s) => ({ ...s, question: qmatch(s.questionKey || s.title) }))
        .sort((a, b) => {
          const am = a.maturity === 'outline' ? 1 : 0;
          const bm = b.maturity === 'outline' ? 1 : 0;
          if (am !== bm) return am - bm;
          if ((a.level ?? -1) !== (b.level ?? -1)) return (a.level ?? -1) - (b.level ?? -1);
          return a.title.localeCompare(b.title);
        });
      setScenarios(list);
      // initial hash parse
      const m = window.location.hash.match(/^#\/([^/]+)\/(\d+)/);
      const params = new URLSearchParams(window.location.search);
      const initialId = m ? decodeURIComponent(m[1]) : params.get('scenario');
      const si = Math.max(0, list.findIndex((s) => s.id === initialId));
      const st = m ? parseInt(m[2], 10) : parseInt(params.get('step') || '1', 10);
      setState((s) => ({ ...s, scenario: si, step: Math.max(0, st - 1) }));
    });
  }, []);

  const cur = scenarios?.[state.scenario];

  // clamp + hash sync
  useEffect(() => {
    if (!cur) return;
    const clamped = Math.max(0, Math.min(cur.steps.length - 1, state.step));
    if (clamped !== state.step) { setState((s) => ({ ...s, step: clamped })); return; }
    history.replaceState(null, '', '#/' + encodeURIComponent(cur.id) + '/' + (state.step + 1));
  }, [cur, state.step]);

  /* ----- actions ----- */
  const move = useCallback((d: number) => {
    setState((s) => {
      const list = scenarios;
      if (!list) return s;
      const c = list[s.scenario];
      if (!c.steps.length) return s;
      return { ...s, step: (s.step + d + c.steps.length) % c.steps.length };
    });
  }, [scenarios]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key.toLowerCase() === 'c') document.getElementById('completeScenario')?.click();
      if (e.key.toLowerCase() === 'd') document.getElementById('archifyFrame')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [move]);

  function toggleTheme() {
    const h = document.documentElement;
    h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, h.dataset.theme);
  }

  function toggleCheck(i: number) {
    if (!cur) return;
    setCheckState((cs) => {
      const cur0 = new Set(cs[cur.id] || []);
      if (cur0.has(i)) cur0.delete(i); else cur0.add(i);
      const arr = [...cur0].sort((a, b) => a - b);
      const next = { ...cs, [cur.id]: arr };
      writeJson(DESIGN_CHECKLIST_KEY, next);
      if (arr.length) putProgress('scenario-checklist', cur.id, { checked: arr });
      else deleteProgress('scenario-checklist', cur.id);
      return next;
    });
  }

  function toggleComplete() {
    if (!cur) return;
    setProgress((p) => {
      const next = { ...p };
      if (next[cur.id]) { delete next[cur.id]; deleteProgress('scenario-complete', cur.id); }
      else { next[cur.id] = true; putProgress('scenario-complete', cur.id, { done: true }); }
      writeJson(DESIGN_PROGRESS_KEY, next);
      return next;
    });
  }

  if (!scenarios || !cur) {
    return <div className="design-app lx-boot"><div className="lx-loading">Loading System Design Lab…</div></div>;
  }

  const isOutline = cur.maturity === 'outline' || cur.steps.length === 0;
  const step = Math.max(0, Math.min(cur.steps.length - 1, state.step));
  const briefSteps = cur.steps;
  const search = state.search.toLowerCase();
  const filtered = scenarios.filter((s) => !search || s.title.toLowerCase().includes(search) || (s.summary || '').toLowerCase().includes(search));

  return (
    <div className={'design-app' + (railCollapsed ? ' rail-collapsed' : '')}>
      <header className="topbar">
        <button className="icon-btn" title="Toggle sidebar" aria-label="Toggle sidebar" onClick={() => setRailCollapsed((c) => { localStorage.setItem(DESIGN_RAIL_KEY, c ? '0' : '1'); return !c; })}>☰</button>
        <div className="brand">
          <img className="brand-mark" src="/assets/brand/jinterview-avatar.svg" alt="JInterview Lab avatar mark" />
          <span><b>J</b>Interview Lab</span>
        </div>
        <nav className="mode-switch">
          <a href="/">General Topics</a>
          <a className="active" href="/system-design">System Design</a>
        </nav>
        <div className="top-actions">
          <button className="ghost-btn" onClick={() => { if (confirm('Reset system-design progress?')) { setProgress({}); writeJson(DESIGN_PROGRESS_KEY, {}); } }}>Reset progress</button>
          <StudioLink />
          <button className="icon-btn" title="Toggle theme" onClick={toggleTheme}>◐</button>
          <SignOutButton />
        </div>
      </header>
      <aside className="sidebar">
        <div className="search">
          <input type="search" placeholder="Search scenarios…" value={state.search} onChange={(e) => setState((s) => ({ ...s, search: e.target.value.trim() }))} />
        </div>
        <div className="scenario-list">
          {filtered.map((s) => {
            const i = scenarios.indexOf(s);
            return (
              <button key={s.id} className={'scenario' + (i === state.scenario ? ' active' : '')} onClick={() => setState((st) => ({ ...st, scenario: i, step: 0 }))}>
                <h3>{progress[s.id] ? '✓ ' : ''}{s.title}{s.maturity === 'outline' && s.level != null ? <span className="eyebrow" style={{ marginLeft: 6 }}>L{s.level}</span> : null}</h3>
                <p>{s.summary}</p>
              </button>
            );
          })}
        </div>
        <div className="side-footer"><kbd>←</kbd>/<kbd>→</kbd> step · <kbd>C</kbd> complete · <kbd>D</kbd> diagram</div>
      </aside>
      <main className="design-main">
        <section className="hero">
          <div>
            <div className="eyebrow">Interactive system design</div>
            <h1>{cur.title}</h1>
            <p>{cur.summary}</p>
            <div className="stat-row">
              {isOutline ? (
                <>
                  {cur.level != null && <span className="stat"><b>Level {cur.level}</b> {cur.levelLabel || ''}</span>}
                  <span className="stat"><b>outline</b> — interactive walkthrough in production</span>
                </>
              ) : (
                <>
                  <span className="stat"><b>{cur.steps.length}</b> guided steps</span>
                  <span className="stat"><b>{cur.checklist.length}</b> interview checks</span>
                  <span className="stat"><b>{cur.nodes.length}</b> architecture nodes</span>
                </>
              )}
            </div>
          </div>
          <a className="source-link" target="_blank" rel="noreferrer" href={cur.question.topic === 'food-delivery-system-design' ? '/canon/food-delivery-system-design.md' : '/canon/system-design.md'}>Open canonical Markdown ↗</a>
        </section>
        <ProblemContextPanel scenario={cur} />
        <section className="design-layout">
          <article className="panel canvas-panel">
            {!isOutline && (
              <div className="stage-head">
                <div>
                  <div className="eyebrow">Step {step + 1} of {cur.steps.length}</div>
                  <h2>{briefSteps[step]?.title}</h2>
                </div>
                <div className="step-controls">
                  <button className="icon-btn" onClick={() => move(-1)}>←</button>
                  <span className="step-count">{step + 1} / {cur.steps.length}</span>
                  <button className="primary-btn" onClick={() => move(1)}>Next step →</button>
                </div>
              </div>
            )}
            {isOutline && (
              <div className="brief-step" style={{ marginBottom: 18 }}>
                <h4>Key concepts this design must demonstrate</h4>
                <p>{(cur.keyConcepts && cur.keyConcepts.length ? cur.keyConcepts : cur.focus).join(' · ') || '—'}</p>
                <div className="refs">
                  {(cur.references || []).map((r, i) => (
                    <a key={i} className="ref" target="_blank" rel="noreferrer" href={r.url}>{r.label} ↗</a>
                  ))}
                </div>
                <p style={{ marginTop: 10 }}>Use the whiteboard below to practice the full interview arc: clarify requirements, estimate scale, draw the high-level design, then drill into the key concepts.</p>
              </div>
            )}
            {!isOutline && <DesignCanvas scenario={cur} step={step} />}
            <MediaPanel scenario={cur} />
            <ArchifyPanel scenario={cur} step={step} />
            <WhiteboardPanel scenario={cur} />
          </article>
          <aside className="panel brief-panel">
            <div className="question-actions" style={{ justifyContent: 'flex-start' }}>
              <button id="completeScenario" className="primary-btn" onClick={toggleComplete}>Mark scenario complete</button>
              <button className="ghost-btn" onClick={() => setRevealAnswer((r) => !r)}>{revealAnswer ? 'Hide answer preview' : 'Reveal answer preview'}</button>
            </div>
            {revealAnswer && (
              <div className="brief-step">
                <h4>Answer preview</h4>
                <p>{cur.question.answer || ''}</p>
                <div className="refs">
                  {(cur.question.references || []).map((r, i) =>
                    r.url ? <a key={i} className="ref" target="_blank" rel="noreferrer" href={r.url}>{r.label} ↗</a> : <span key={i} className="ref">{r.label}</span>
                  )}
                </div>
              </div>
            )}
            {!isOutline && (
              <>
                <h3>Interview briefing</h3>
                <div>
                  {briefSteps.map((x, i) => (
                    <div key={i} className={'brief-step' + (i === step ? ' active' : '')}>
                      <h4>{i + 1}. {x.title}</h4>
                      <p>{x.body}</p>
                    </div>
                  ))}
                </div>
                <h3 style={{ marginTop: 20 }}>Execution checklist</h3>
                <ul className="checklist interactive">
                  {cur.checklist.map((x, i) => {
                    const checked = (checkState[cur.id] || []).includes(i);
                    return (
                      <li key={i} className={checked ? 'done' : ''}>
                        <label className="check-item">
                          <input type="checkbox" checked={checked} onChange={() => toggleCheck(i)} />
                          <span>{x}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {isOutline && (
              <>
                <h3>Reference walkthrough</h3>
                <div className="brief-step active">
                  <p>Study the reference walkthrough, then rehearse the design on the whiteboard. The interactive step-through for this scenario is being produced.</p>
                  <div className="refs">
                    {(cur.references || []).map((r, i) => (
                      <a key={i} className="ref" target="_blank" rel="noreferrer" href={r.url}>{r.label} ↗</a>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}

/* ---------- progressive SVG canvas (verbatim geometry) + P6 motion ---------- */

/** P6 — accessibility gate: packet/entrance/pulse motion is disabled when the
 *  user prefers reduced motion. SMIL packets are not CSS-controllable, so the
 *  hook gates rendering; keyframe effects are additionally gated in CSS. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** packet count/duration per traffic level; active-step edges run denser + faster */
function trafficProfile(traffic: string | undefined, active: boolean): { count: number; dur: number } {
  const base = traffic === 'low' ? 1 : traffic === 'high' ? 3 : 2;
  if (active) return { count: Math.min(base + 1, 4), dur: 2.6 };
  return { count: Math.max(base - 1, 1), dur: 7 };
}

function DesignCanvas({ scenario, step }: { scenario: DesignScenario; step: number }) {
  const point = useCallback((id: string) => scenario.nodes.find((n) => n.id === id), [scenario]);
  const stepFocus = scenario.focus[step] || '';
  const reducedMotion = useReducedMotion();
  return (
    <svg className="design-canvas" viewBox="0 0 1000 560" role="img" aria-label="System design architecture diagram">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#6ee7f9"></path>
        </marker>
      </defs>
      {scenario.edges
        .filter((e) => e.step <= step && point(e.from) && (point(e.from)?.step ?? 99) <= step && point(e.to) && (point(e.to)?.step ?? 99) <= step)
        .map((e, i) => {
          const a = point(e.from)!;
          const b = point(e.to)!;
          const active = e.step === step;
          const x1 = a.x + 70, y1 = a.y + 30, x2 = b.x + 70, y2 = b.y + 30;
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const d = `M${x1} ${y1} Q${mx} ${my - 35} ${x2} ${y2}`;
          const entering = e.step === step;
          const profile = trafficProfile((e as { traffic?: string }).traffic, active);
          return (
            <g key={'e' + i} className={entering ? 'edge-enter' : ''}>
              <path className={'edge' + (active ? ' active' : '')} markerEnd="url(#arrow)" d={d} />
              <text className="edge-label" x={mx} y={my - 18} textAnchor="middle">{e.label}</text>
              {!reducedMotion &&
                Array.from({ length: profile.count }).map((_, pi) => (
                  <circle key={'p' + pi} className={'edge-packet' + (active ? ' active' : '')} r="3.2">
                    <animateMotion dur={profile.dur + 's'} begin={((profile.dur / profile.count) * pi).toFixed(2) + 's'} repeatCount="indefinite" path={d} />
                  </circle>
                ))}
            </g>
          );
        })}
      {scenario.nodes
        .filter((n) => n.step <= step)
        .map((n) => {
          const active = n.step === step || n.id === stepFocus;
          const entering = n.step === step;
          return (
            <g key={n.id} className={'node' + (active ? ' active' : '') + (entering ? ' node-enter' : '')}>
              {active && !reducedMotion && <rect className="node-halo" x={n.x - 4} y={n.y - 4} width="148" height="68" rx="17"></rect>}
              <rect x={n.x} y={n.y} width="140" height="60" rx="14"></rect>
              <text x={n.x + 70} y={n.y + 25} textAnchor="middle">{n.label}</text>
              <text className="sub" x={n.x + 70} y={n.y + 44} textAnchor="middle">{n.sub}</text>
            </g>
          );
        })}
    </svg>
  );
}

/* ---------- deep problem context (retractable) ---------- */

function ProblemContextPanel({ scenario }: { scenario: DesignScenario }) {
  const [open, setOpen] = useState(false);
  const md = scenario.problemContext;
  if (!md) return null;
  return (
    <div className="problem-context">
      <button className="problem-context-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className={'pc-chevron' + (open ? ' open' : '')}>▸</span>
        <span>
          <strong>Understand the problem deeply</strong>
          <span className="pc-sub"> — what it really is, the scale that shapes it, why it is hard, what the interview tests</span>
        </span>
      </button>
      {open && <Markdown className="problem-context-body">{md}</Markdown>}
    </div>
  );
}

/* ---------- scenario recap video (P7) ---------- */

function MediaPanel({ scenario }: { scenario: DesignScenario }) {
  const [open, setOpen] = useState(false);
  const mp4 = scenario.media?.mp4;
  if (!mp4) return null;
  const src = '/' + mp4.replace(/^\//, '');
  return (
    <div className="media-panel">
      <button className="ghost-btn media-toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Hide recap video' : '▶ Watch the motion recap'}
      </button>
      {open && (
        <video className="scenario-recap" controls preload="metadata" poster={scenario.media?.poster ? '/' + scenario.media.poster.replace(/^\//, '') : undefined} src={src} />
      )}
    </div>
  );
}

/* ---------- archify reference iframe ---------- */

function ArchifyPanel({ scenario, step }: { scenario: DesignScenario; step: number }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const meta = useRef<{ scenario?: string; focus?: string }>({});
  // focus hashes are per-step canvas node ids; outline scenarios carry key-concept
  // strings in `focus` instead, which never match diagram nodes — leave unfocused.
  const interactive = scenario.steps.length > 0;
  const focus = interactive ? scenario.focus[step] || scenario.focus[0] || scenario.nodes[0]?.id || '' : '';
  const base = diagramUrl('../diagrams/system-design-lab-' + scenario.id + '.html');
  const available = useDiagramAvailable(base);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || available !== true) return;
    const hash = 'focus=' + encodeURIComponent(focus);
    if (meta.current.scenario !== scenario.id) {
      meta.current = { scenario: scenario.id, focus };
      frame.src = base + '?embed=1#' + hash;
      return;
    }
    if (meta.current.focus === focus) return;
    meta.current.focus = focus;
    try { frame.contentWindow?.location.replace(base + '?embed=1#' + hash); } catch { frame.src = base + '?embed=1#' + hash; }
  }, [scenario.id, focus, base, available]);

  // convention-based resolution: a missing diagram artifact (404 probe) hides
  // the panel entirely rather than embedding the platform 404 page in the frame.
  if (available === false) return null;

  return (
    <div className="diagram-drawer">
      <div className="stage-head">
        <h2>Archify reference: {scenario.title}</h2>
        <a className="source-link" target="_blank" rel="noreferrer" href={base + '#focus=' + encodeURIComponent(focus)}>Open full screen ↗</a>
      </div>
      <iframe ref={frameRef} id="archifyFrame" className="diagram-frame" title="Scenario architecture reference" />
    </div>
  );
}

/* ---------- excalidraw whiteboard (iframe-isolated, same-origin localStorage) ---------- */

function WhiteboardPanel({ scenario }: { scenario: DesignScenario }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const storageKey = 'interview-lab-excalidraw-system-design-' + scenario.id;
  const src = '/excalidraw-host.html?key=' + encodeURIComponent(storageKey);
  // gate the iframe until server state has been mirrored into localStorage,
  // so the excalidraw host picks up cross-device scenes on first read
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    setSynced(false);
    let cancelled = false;
    loadServerProgress().then((entries) => {
      if (cancelled) return;
      const wb = progressByKind(entries, 'whiteboard');
      const serverScene = wb.get(scenario.id) as { elements?: unknown[] } | undefined;
      const localRaw = localStorage.getItem(storageKey);
      if (serverScene && Array.isArray(serverScene.elements)) {
        // server wins — it is the cross-device source of truth
        localStorage.setItem(storageKey, JSON.stringify(serverScene));
      } else if (localRaw) {
        // migration: local-only scene uploads once instead of being lost
        try {
          const scene = JSON.parse(localRaw);
          if (Array.isArray(scene?.elements) && scene.elements.length) {
            putProgress('whiteboard', scenario.id, scene);
          }
        } catch { /* corrupt local state — ignore */ }
      }
      if (!cancelled) setSynced(true);
    }).catch(() => { if (!cancelled) setSynced(true); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id]);

  // server upload: the excalidraw host postMessages every debounced save
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      const d = e.data;
      if (!d || d.type !== 'lx-excalidraw-save' || d.key !== storageKey) return;
      const scene = d.scene;
      if (!scene || !Array.isArray(scene.elements)) return;
      putProgressDebounced('whiteboard', scenario.id, scene);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id]);

  function clearBoard() {
    if (!confirm('Clear the whiteboard for ' + scenario.title + '? This clears it on every device.')) return;
    localStorage.removeItem(storageKey);
    deleteProgress('whiteboard', scenario.id);
    const frame = frameRef.current;
    if (frame) {
      const cur = frame.src.split('#')[0].split('?')[0];
      frame.src = cur + '?key=' + encodeURIComponent(storageKey) + '&r=' + Date.now();
    }
  }

  return (
    <div className="diagram-drawer">
      <div className="stage-head">
        <h2>Whiteboard practice</h2>
        <div className="question-actions">
          <button className="ghost-btn" onClick={clearBoard}>Clear board</button>
          <a className="source-link" target="_blank" rel="noreferrer" href="https://excalidraw.com">Open Excalidraw ↗</a>
        </div>
      </div>
      {synced && <iframe ref={frameRef} key={scenario.id} src={src} className="lx-excalidraw sd-whiteboard" title="Excalidraw whiteboard" style={{ border: 'none', width: '100%' }} />}
    </div>
  );
}
