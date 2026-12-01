'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StudyTopic, CatalogData,
  PROGRESS_KEY, STATUS_KEY, RAIL_KEY, THEME_KEY,
  qkey, readJson, writeJson, groupName, TRACK_ORDER, TRACK_INFO, ROADMAPS, trackSlug,
  loadCatalog, loadTopicRecall, loadVisualLesson
} from '../../lib/study';
import { VisualLesson } from '../../lib/study';
import { RecallState } from '../../lib/api';
import { TopicView, StudyMode } from './topic-view';
import { loadServerProgress, progressByKind, putProgress, deleteProgress } from '../../lib/progress';
import { SignOutButton } from '../sign-out-button';
import { StudioLink } from '../studio/studio-link';

type View = 'home' | 'roadmap' | 'topic';

interface AppState {
  view: View;
  topic: number;
  mode: StudyMode;
  question: number;
  section: number;
  search: string;
  revealed: boolean;
  track: string;
}

const modes: StudyMode[] = ['learn', 'practice', 'visual', 'review'];

export function StudyApp() {
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [state, setState] = useState<AppState>({ view: 'home', topic: 0, mode: 'learn', question: 0, section: 0, search: '', revealed: false, track: 'Backend engineering' });
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [topicStatus, setTopicStatus] = useState<Record<string, string>>({});
  const [recall, setRecall] = useState<RecallState[]>([]);
  const [pilot, setPilot] = useState<Partial<VisualLesson> | null>(null);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  /* ----- initial load ----- */
  useEffect(() => {
    const localProgress = readJson(PROGRESS_KEY, {} as Record<string, boolean>);
    const localStatus = readJson(STATUS_KEY, {} as Record<string, string>);
    setProgress(localProgress);
    setTopicStatus(localStatus);
    // server is the cross-device source of truth: merge over local, upload
    // local-only keys once so pre-sync progress migrates instead of vanishing
    loadServerProgress().then((entries) => {
      const qd = progressByKind(entries, 'question-done');
      const ts = progressByKind(entries, 'topic-status');
      const mergedProgress: Record<string, boolean> = { ...localProgress };
      for (const k of qd.keys()) mergedProgress[k] = true;
      for (const k of Object.keys(localProgress)) {
        if (localProgress[k] && !qd.has(k)) putProgress('question-done', k, { done: true });
      }
      const mergedStatus: Record<string, string> = { ...localStatus };
      for (const [k, v] of ts) mergedStatus[k] = String((v as { status?: string }).status || 'done');
      for (const [k, v] of Object.entries(localStatus)) {
        if (!ts.has(k)) putProgress('topic-status', k, { status: v });
      }
      setProgress(mergedProgress);
      writeJson(PROGRESS_KEY, mergedProgress);
      setTopicStatus(mergedStatus);
      writeJson(STATUS_KEY, mergedStatus);
    }).catch(() => undefined);
    const storedRail = typeof window !== 'undefined' ? localStorage.getItem(RAIL_KEY) : null;
    setRailCollapsed(storedRail === null ? window.matchMedia('(max-width: 760px)').matches : storedRail === '1');
    loadCatalog()
      .then((c) => { setCatalog(c); parseHashInto(c.topics); })
      .catch((e) => setLoadError(e.message || 'failed to load catalog'));
    loadVisualLesson('food-delivery-system-design').then(setPilot);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // content-bearing topics: questions drive recall, but section-only topics (foundations,
  // interview simulation) are valid study content and must not be filtered invisible
  const topics = useMemo(() => (catalog?.topics || []).filter((t) => (t.questions?.length || 0) + (t.sections?.length || 0) > 0), [catalog]);

  /* ----- hash routing (verbatim semantics) ----- */
  const parseHashInto = useCallback((list: StudyTopic[]) => {
    const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (!parts.length) { setState((s) => ({ ...s, view: 'home' })); return; }
    if (parts[0] === 'track' && parts[1]) {
      const track = TRACK_ORDER.find((x) => trackSlug(x) === parts[1]);
      if (track) { setState((s) => ({ ...s, view: 'roadmap', track })); return; }
    }
    const ti = list.findIndex((t) => t.id === parts[0] || t.slug === parts[0]);
    if (ti < 0) { setState((s) => ({ ...s, view: 'home' })); return; }
    setState((s) => {
      const next = { ...s, view: 'topic' as View, topic: ti, mode: 'learn' as StudyMode, question: s.question, section: 0, revealed: false };
      if (parts[1] && (modes as string[]).includes(parts[1])) next.mode = parts[1] as StudyMode;
      else if (parts[1] && /^\d+$/.test(parts[1])) { next.mode = 'practice'; next.question = Math.max(0, parseInt(parts[1], 10) - 1); }
      if (parts[2] && /^\d+$/.test(parts[2])) {
        if (next.mode === 'practice' || next.mode === 'visual') next.question = Math.max(0, parseInt(parts[2], 10) - 1);
        if (next.mode === 'learn') next.section = Math.max(0, parseInt(parts[2], 10) - 1);
      }
      const t = list[ti];
      next.question = Math.max(0, Math.min(t.questions.length - 1, next.question));
      next.section = Math.max(0, Math.min((t.sections.length + (t.enrichment ? 1 : 0) || 1) - 1, next.section));
      return next;
    });
  }, []);

  useEffect(() => {
    const onHash = () => { if (topics.length) parseHashInto(topics); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [topics, parseHashInto]);

  // sync hash on state change
  useEffect(() => {
    if (!catalog) return;
    let hash = '#/';
    if (state.view === 'roadmap') hash = '#/track/' + trackSlug(state.track);
    else if (state.view === 'topic') {
      const t = topics[state.topic];
      if (t) {
        hash = '#/' + encodeURIComponent(t.id) + '/' + state.mode;
        if (state.mode === 'practice' || state.mode === 'visual') hash += '/' + (state.question + 1);
        if (state.mode === 'learn') hash += '/' + (state.section + 1);
      }
    }
    if (window.location.hash !== hash) history.replaceState(null, '', hash);
  }, [state, catalog, topics]);

  /* ----- recall loading per topic ----- */
  const currentTopic = state.view === 'topic' ? topics[state.topic] : undefined;
  useEffect(() => {
    if (!currentTopic) return;
    loadTopicRecall(currentTopic.slug).then(setRecall);
  }, [currentTopic]);

  /* ----- derived helpers ----- */
  const counts = useCallback((t: StudyTopic) => {
    const done = t.questions.filter((q) => progress[qkey(t, q)]).length;
    return { done, total: t.questions.length, pct: t.questions.length ? Math.round((done / t.questions.length) * 100) : 0 };
  }, [progress]);

  const effectiveStatus = useCallback((t: StudyTopic) => {
    const c = counts(t);
    return topicStatus[t.id] || (c.total && c.done === c.total ? 'done' : c.done ? 'learning' : '');
  }, [counts, topicStatus]);

  const filteredTopics = useMemo(() => {
    const q = state.search.toLowerCase();
    return topics.map((t, i) => ({ t, i })).filter(({ t }) =>
      !q || t.title.toLowerCase().includes(q) || (t.summary || '').toLowerCase().includes(q) ||
      t.questions.some((x) => x.question.toLowerCase().includes(q) || x.answer.toLowerCase().includes(q) || String(x.category || '').toLowerCase().includes(q))
    );
  }, [topics, state.search]);

  const continueTopic = useCallback(() => {
    const learning = topics.findIndex((t) => effectiveStatus(t) === 'learning' && counts(t).done < counts(t).total);
    if (learning >= 0) return learning;
    const incomplete = topics.findIndex((t) => counts(t).done < counts(t).total);
    return incomplete >= 0 ? incomplete : 0;
  }, [topics, effectiveStatus, counts]);

  /* ----- navigation actions ----- */
  const update = useCallback((patch: Partial<AppState>) => setState((s) => ({ ...s, ...patch })), []);

  const openTopic = useCallback((index: number, mode: StudyMode = 'learn', question = 0) => {
    if (index < 0) return;
    setState((s) => ({ ...s, view: 'topic', topic: index, mode, question, section: 0, revealed: false }));
  }, []);

  const moveQuestion = useCallback((d: number) => {
    const s = stateRef.current;
    const t = topics[s.topic];
    if (!t) return;
    setState((st) => ({ ...st, question: (st.question + d + t.questions.length) % t.questions.length, revealed: false }));
  }, [topics]);

  const moveSection = useCallback((d: number) => {
    const s = stateRef.current;
    const t = topics[s.topic];
    if (!t) return;
    setState((st) => { const n = t.sections.length + (t.enrichment ? 1 : 0); return { ...st, section: (st.section + d + n) % n }; });
  }, [topics]);

  const toggleReveal = useCallback(() => setState((s) => ({ ...s, revealed: !s.revealed })), []);

  const markQuestion = useCallback(() => {
    const s = stateRef.current;
    const t = topics[s.topic];
    if (!t) return;
    const q = t.questions[s.question];
    const k = qkey(t, q);
    setProgress((p) => {
      const next = { ...p };
      if (next[k]) { delete next[k]; deleteProgress('question-done', k); }
      else { next[k] = true; putProgress('question-done', k, { done: true }); }
      writeJson(PROGRESS_KEY, next);
      return next;
    });
  }, [topics]);

  /* ----- keyboard shortcuts (verbatim) ----- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;
      const s = stateRef.current;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); return; }
      if (e.key === 'Escape') {
        if (s.view !== 'home') { setState((st) => ({ ...st, view: 'home' })); }
        return;
      }
      if (s.view !== 'topic') return;
      if (e.key === 'ArrowRight') {
        if (s.mode === 'practice') moveQuestion(1);
        else if (s.mode === 'learn') moveSection(1);
        else if (s.mode === 'visual') window.dispatchEvent(new CustomEvent('lx-lesson', { detail: 1 }));
      }
      if (e.key === 'ArrowLeft') {
        if (s.mode === 'practice') moveQuestion(-1);
        else if (s.mode === 'learn') moveSection(-1);
        else if (s.mode === 'visual') window.dispatchEvent(new CustomEvent('lx-lesson', { detail: -1 }));
      }
      if (e.key === ' ' && s.mode === 'visual') { e.preventDefault(); window.dispatchEvent(new CustomEvent('lx-lesson', { detail: 'play' })); }
      if (e.key.toLowerCase() === 'r' && s.mode === 'practice') toggleReveal();
      if (e.key.toLowerCase() === 'd' && s.mode === 'practice') markQuestion();
      const modeIndex = parseInt(e.key, 10) - 1;
      if (modeIndex >= 0 && modeIndex < modes.length) setState((st) => ({ ...st, mode: modes[modeIndex] }));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [moveQuestion, moveSection, toggleReveal, markQuestion]);

  /* ----- rating / recall ----- */
  const onRated = useCallback((recallState: RecallState) => {
    setRecall((list) => {
      const idx = list.findIndex((r) => r.questionIndex === recallState.questionIndex);
      if (idx >= 0) { const next = [...list]; next[idx] = recallState; return next; }
      return [...list, recallState];
    });
    // rating implies completion (static behavior: scheduleReview sets progress)
    const s = stateRef.current;
    const t = topics[s.topic];
    if (t) {
      const q = t.questions[recallState.questionIndex];
      if (q) {
        setProgress((p) => {
          if (p[qkey(t, q)]) return p;
          const next = { ...p, [qkey(t, q)]: true };
          writeJson(PROGRESS_KEY, next);
          putProgress('question-done', qkey(t, q), { done: true });
          return next;
        });
      }
    }
    loadCatalog(true).then(setCatalog).catch(() => undefined);
  }, [topics]);

  const cycleTopicStatus = useCallback(() => {
    const s = stateRef.current;
    const t = topics[s.topic];
    if (!t) return;
    setTopicStatus((ts) => {
      const st = ts[t.id] || '';
      const next = { ...ts };
      const nv = st === 'learning' ? 'done' : st === 'done' ? '' : 'learning';
      if (!nv) { delete next[t.id]; deleteProgress('topic-status', t.id); }
      else { next[t.id] = nv; putProgress('topic-status', t.id, { status: nv }); }
      writeJson(STATUS_KEY, next);
      return next;
    });
  }, [topics]);

  function toggleTheme() {
    const h = document.documentElement;
    h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, h.dataset.theme);
  }

  function toggleRail() {
    setRailCollapsed((c) => {
      localStorage.setItem(RAIL_KEY, c ? '0' : '1');
      return !c;
    });
  }

  /* ----- loading / error states ----- */
  if (loadError) {
    return <div className="lx-app"><main className="lx-main" style={{ padding: 40 }}><p className="lx-depth-empty">catalog unavailable: {loadError}</p></main></div>;
  }
  if (!catalog) {
    return <div className="lx-app lx-boot"><div className="lx-loading">Loading learning system…</div></div>;
  }

  const topic = currentTopic;

  return (
    <div className={'lx-app' + (railCollapsed ? ' rail-collapsed' : '')}>
      <header className="lx-topbar">
        <button className={'lx-icon lx-rail-toggle' + (!railCollapsed ? ' active' : '')} title="Toggle sidebar" aria-label="Toggle sidebar" onClick={toggleRail}>☰</button>
        <a className="lx-brand" href="#/" onClick={(e) => { e.preventDefault(); update({ view: 'home' }); }}>
          <img className="lx-brand-mark" src="/assets/brand/jinterview-avatar.svg" alt="JInterview Lab avatar mark" />
          <span><b>J</b>Interview Lab</span><small>learning system</small>
        </a>
        <nav className="lx-nav">
          <a className="active" href="/">Roadmap</a>
          <a href="/system-design">System Design Lab</a>
          <a
            href="#/track/the-platform"
            className={state.view === 'roadmap' && state.track === 'The platform' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault();
              update({ view: 'roadmap', track: 'The platform' });
            }}
          >
            Platform
          </a>
        </nav>
        <label className="lx-global-search"><span>⌕</span>
          <input ref={searchRef} type="search" placeholder="Search topics, questions, concepts…" value={state.search} onChange={(e) => update({ search: e.target.value.trim() })} />
        </label>
        <div className="lx-actions">
          <button className="lx-primary" onClick={() => openTopic(continueTopic(), 'learn')}>Continue</button>
          <StudioLink />
          <button className="lx-icon" title="Toggle theme" onClick={toggleTheme}>◐</button>
          <SignOutButton />
        </div>
      </header>
      <div className="lx-shell">
        <aside className="lx-rail">
          <button className="lx-home-button" onClick={() => update({ view: 'home' })}>⌂ Roadmap index</button>
          <div className="lx-rail-groups">
            {Object.entries(
              filteredTopics.reduce<Record<string, Array<{ t: StudyTopic; i: number }>>>((acc, x) => {
                (acc[groupName(x.t)] ||= []).push(x);
                return acc;
              }, {})
            ).map(([name, items]) => (
              <section key={name} className="lx-rail-group">
                <h3>{name}</h3>
                {items.map(({ t, i }) => {
                  const c = counts(t);
                  const st = effectiveStatus(t);
                  return (
                    <button key={t.id} className={'lx-rail-item' + (state.view === 'topic' && i === state.topic ? ' active' : '')} onClick={() => openTopic(i, 'learn')}>
                      <span className={'lx-status-dot ' + st}></span>
                      <span className="lx-rail-title">{t.title}</span>
                      <span className="lx-rail-count">{c.done}/{c.total}</span>
                      <span className="lx-mini-bar"><span style={{ width: c.pct + '%' }}></span></span>
                    </button>
                  );
                })}
              </section>
            ))}
          </div>
          <div className="lx-rail-help"><b>Study loop</b><span>Learn → practice → visualize → review</span><kbd>←</kbd><kbd>→</kbd><span>navigate</span></div>
        </aside>
        <main className="lx-main">
          {state.view === 'home' && (
            <HomeView
              topics={topics} catalog={catalog} counts={counts} effectiveStatus={effectiveStatus}
              filteredTopics={filteredTopics} continueTopic={continueTopic}
              openTopic={openTopic} update={update}
              topicStatus={topicStatus} setTopicStatus={setTopicStatus}
            />
          )}
          {state.view === 'roadmap' && (
            <RoadmapView
              track={state.track} topics={topics} counts={counts} openTopic={openTopic}
              onBack={() => update({ view: 'home' })}
            />
          )}
          {state.view === 'topic' && topic && (
            <TopicView
              topic={topic}
              mode={state.mode}
              question={Math.max(0, Math.min(topic.questions.length - 1, state.question))}
              section={Math.max(0, Math.min((topic.sections.length + (topic.enrichment ? 1 : 0) || 1) - 1, state.section))}
              revealed={state.revealed}
              progress={progress}
              recall={recall}
              pilotLesson={pilot}
              lessonStep={0}
              topicStatus={effectiveStatus(topic)}
              onMode={(m) => update({ mode: m, revealed: false })}
              onQuestion={(i) => update({ question: i, revealed: false })}
              onSection={(i) => update({ section: i })}
              onReveal={toggleReveal}
              onMarkComplete={markQuestion}
              onRated={onRated}
              onLessonStep={() => undefined}
              onBack={() => update({ view: 'home' })}
              onCycleStatus={cycleTopicStatus}
            />
          )}
        </main>
      </div>
    </div>
  );
}

/* ================= home ================= */

function HomeView({ topics, catalog, counts, effectiveStatus, filteredTopics, continueTopic, openTopic, update, topicStatus, setTopicStatus }: {
  topics: StudyTopic[]; catalog: CatalogData;
  counts(t: StudyTopic): { done: number; total: number; pct: number };
  effectiveStatus(t: StudyTopic): string;
  filteredTopics: Array<{ t: StudyTopic; i: number }>;
  continueTopic(): number;
  openTopic(i: number, mode?: StudyMode, question?: number): void;
  update(p: Partial<{ view: 'home' | 'roadmap' | 'topic'; track: string }>): void;
  topicStatus: Record<string, string>;
  setTopicStatus: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}) {
  const totalQ = topics.reduce((a, t) => a + t.questions.length, 0);
  const done = topics.reduce((a, t) => a + counts(t).done, 0);
  const pct = totalQ ? Math.round((done / totalQ) * 100) : 0;
  const due = catalog.due || [];
  const scheduled = due.length;
  const next = topics[continueTopic()];

  function setStatus(t: StudyTopic, status: string) {
    setTopicStatus((ts) => {
      const copy = { ...ts };
      if (copy[t.id] === status) delete copy[t.id]; else copy[t.id] = status;
      writeJson(STATUS_KEY, copy);
      return copy;
    });
  }

  return (
    <section className="lx-home">
      <div className="lx-hero">
        <div>
          <div className="lx-kicker">Public interview preparation roadmap</div>
          <h1>Learn the system, practice the answer, <em>draw the architecture.</em></h1>
          <p>A guided interview rehearsal system for senior backend, distributed systems, system design, blockchain, Kotlin, AI engineering, and company-specific interview preparation.</p>
          <div className="lx-hero-actions">
            <button className="lx-primary large" onClick={() => openTopic(continueTopic(), 'learn')}>Start learning path</button>
            <a className="lx-secondary large" href="/system-design">Open System Design Lab</a>
          </div>
        </div>
        <div className="lx-progress-card">
          <span>{pct}%</span>
          <small>overall completion</small>
          <div className="lx-progress-track"><div style={{ width: pct + '%' }}></div></div>
          <p>{done} of {totalQ} questions completed</p>
        </div>
      </div>
      <div className="lx-orientation-grid">
        <button className="lx-orientation-card" onClick={() => openTopic(continueTopic(), 'learn')}>
          <span className="lx-kicker">Continue</span><b>{next ? next.title : 'Start learning'}</b>
          <p>Resume the recommended next topic in dependency order.</p>
        </button>
        <button className="lx-orientation-card" onClick={() => {
          if (due.length) {
            const first = due[0];
            const ti = topics.findIndex((t) => t.slug === first.topicSlug || t.id === first.topicSlug);
            if (ti >= 0) openTopic(ti, 'practice', first.questionIndex);
            else openTopic(continueTopic(), 'review');
          } else openTopic(continueTopic(), 'review');
        }}>
          <span className="lx-kicker">Due recall</span><b>{String(due.length)}</b>
          <p>{due.length ? 'Spaced-repetition questions are ready now.' : 'No scheduled recall is due right now.'}</p>
        </button>
        <button className="lx-orientation-card" onClick={() => {
          const i = topics.findIndex((t) => t.id === 'food-delivery-system-design');
          openTopic(i >= 0 ? i : continueTopic(), 'visual');
        }}>
          <span className="lx-kicker">Visual lesson</span><b>Food delivery</b>
          <p>Practice the guided architecture explanation pilot.</p>
        </button>
        <button className="lx-orientation-card" onClick={() => { window.location.href = '/system-design#/food-delivery-platform/1'; }}>
          <span className="lx-kicker">System Design Lab</span><b>17 scenarios</b>
          <p>Whiteboard progressive architecture delivery.</p>
        </button>
      </div>
      <div className="lx-metric-grid">
        {[[topics.length, 'interactive topics'], [totalQ, 'interview questions'], [topics.reduce((a, t) => a + t.sections.length, 0), 'deep-dive sections'], [scheduled, 'due recall items']].map(([v, l], i) => (
          <div key={i} className="lx-metric"><b>{v}</b><span>{l}</span></div>
        ))}
      </div>
      <section>
        <div className="lx-section-head">
          <div><span className="lx-kicker">Learning paths</span><h2>Choose a track</h2></div>
          <p>Mark topics as learning or complete. Progress is saved locally in this browser.</p>
        </div>
        <div className="lx-track-grid">
          {TRACK_ORDER.map((name) => {
            const items = topics.filter((t) => groupName(t) === name);
            const q = items.reduce((a, t) => a + t.questions.length, 0);
            const d = items.reduce((a, t) => a + counts(t).done, 0);
            const p = q ? Math.round((d / q) * 100) : 0;
            return (
              <article key={name} className="lx-track-card" onClick={() => update({ view: 'roadmap', track: name })}>
                <span className="lx-kicker">Roadmap</span>
                <h3>{name}</h3>
                <p>{TRACK_INFO[name]}</p>
                <div className="lx-progress-track"><div style={{ width: p + '%' }}></div></div>
                <div className="lx-track-meta"><span>{items.length} topics</span><span>{p}% complete</span></div>
                <button className="lx-secondary lx-roadmap-open">Open guided roadmap →</button>
              </article>
            );
          })}
        </div>
      </section>
      <section>
        <div className="lx-section-head">
          <div><span className="lx-kicker">Roadmap index</span><h2>All topics</h2></div>
          <p>Open a topic, then move through content, questions, visual models, and review.</p>
        </div>
        <div className="lx-topic-grid">
          {filteredTopics.map(({ t, i }) => {
            const c = counts(t);
            const st = effectiveStatus(t);
            return (
              <article key={t.id} className="lx-topic-card" onClick={() => openTopic(i, 'learn')}>
                <div className="lx-card-top">
                  <span className={'lx-badge ' + (t.category || '')}>{groupName(t)}</span>
                  <span className="lx-rail-count">{c.pct}%</span>
                </div>
                <h3>{t.title}</h3>
                <p>{t.summary}</p>
                <div className="lx-topic-progress">
                  <div className="lx-progress-track"><div style={{ width: c.pct + '%' }}></div></div>
                  <small><span>{c.done}/{c.total} questions</span><span>{t.sections.length} sections</span></small>
                </div>
                <div className="lx-topic-actions">
                  {['learning', 'done'].map((s) => (
                    <button
                      key={s}
                      className={'lx-status-btn' + (st === s ? ' active' : '')}
                      onClick={(e) => { e.stopPropagation(); setStatus(t, s); }}
                    >
                      {s === 'learning' ? 'Learning' : 'Done'}
                    </button>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}

/* ================= roadmap ================= */

function RoadmapView({ track, topics, counts, openTopic, onBack }: {
  track: string; topics: StudyTopic[];
  counts(t: StudyTopic): { done: number; total: number; pct: number };
  openTopic(i: number, mode?: StudyMode): void;
  onBack(): void;
}) {
  const stages = ROADMAPS[track] || [];
  const items = topics.filter((t) => groupName(t) === track);
  const q = items.reduce((a, t) => a + t.questions.length, 0);
  const d = items.reduce((a, t) => a + counts(t).done, 0);
  const p = q ? Math.round((d / q) * 100) : 0;

  function nodeProgress(node: { topic?: string }) {
    if (!node.topic) return null;
    const t = topics.find((x) => x.id === node.topic);
    return t ? counts(t) : null;
  }

  function openNode(node: { topic?: string; href?: string; mode?: string }) {
    if (node.href) { window.location.href = node.href; return; }
    if (node.topic) {
      const i = topics.findIndex((x) => x.id === node.topic);
      if (i >= 0) openTopic(i, (node.mode as StudyMode) || 'learn');
    }
  }

  return (
    <section className="lx-roadmap-view">
      <div className="lx-topic-head">
        <div>
          <button className="lx-back" onClick={onBack}>← Roadmap index</button>
          <div className="lx-kicker">Guided roadmap · {track}</div>
          <h1>{track} roadmap</h1>
          <p>{TRACK_INFO[track]} Follow the stages in order, but use the nodes as recall checkpoints rather than passive reading material.</p>
        </div>
        <div className="lx-topic-actions">
          <button className="lx-primary" onClick={() => {
            for (const stage of stages) for (const node of stage.nodes) {
              const pr = nodeProgress(node);
              if (node.href || !pr || pr.done < pr.total) return openNode(node);
            }
          }}>Continue recommended step</button>
        </div>
      </div>
      <div className="lx-metric-grid">
        {[[stages.length, 'roadmap stages'], [stages.reduce((a, x) => a + x.nodes.length, 0), 'checkpoints'], [q, 'questions'], [p + '%', 'track completion']].map(([v, l], i) => (
          <div key={i} className="lx-metric"><b>{v}</b><span>{l}</span></div>
        ))}
      </div>
      <div className="lx-section-head">
        <div><span className="lx-kicker">Guided path</span><h2>Build knowledge in dependency order</h2></div>
        <p>Inspired by roadmap-style progression: foundations first, then production concerns, then senior trade-offs and interview application.</p>
      </div>
      <div className="lx-roadmap-board">
        {stages.map((stage, si) => (
          <section key={si} className="lx-roadmap-stage">
            <div className="lx-roadmap-stage-head">
              <span>{String(si + 1).padStart(2, '0')}</span>
              <div><h3>{stage.title}</h3><p>{stage.outcome}</p></div>
            </div>
            <div className="lx-roadmap-nodes">
              {stage.nodes.map((node, ni) => {
                const pr = nodeProgress(node);
                const pct = pr ? pr.pct : 0;
                const done = pr && pr.total && pr.done === pr.total;
                return (
                  <button key={ni} className={'lx-roadmap-node' + (done ? ' done' : '')} onClick={() => openNode(node)}>
                    <span className="lx-roadmap-check">{done ? '✓' : si + 1 + '.' + (ni + 1)}</span>
                    <b>{node.label}</b>
                    <small>{node.desc}</small>
                    {pr ? (
                      <>
                        <span className="lx-roadmap-progress"><i style={{ width: pct + '%' }}></i></span>
                        <em>{pr.done}/{pr.total} questions</em>
                      </>
                    ) : <em>interactive lab</em>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
