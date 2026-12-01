'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StudyTopic, StudyQuestion, VisualLesson, LessonStep, RecallRating,
  esc, renderMarkdown, qkey, formatDue, visualFor, focusLabel, lessonForTopic, findCanonicalSections,
  diagramUrl, sourceUrl, mediaUrl, rateRecall, groupName
} from '../../lib/study';
import { nuanceCue, productionCue, relatedSections } from '../../lib/depth';
import { useDiagramAvailable } from '../../lib/use-diagram';
import { RecallState } from '../../lib/api';

export type StudyMode = 'learn' | 'practice' | 'visual' | 'review';

export interface TopicViewProps {
  topic: StudyTopic;
  mode: StudyMode;
  question: number;
  section: number;
  revealed: boolean;
  progress: Record<string, boolean>;
  recall: RecallState[];
  pilotLesson: Partial<VisualLesson> | null;
  lessonStep: number;
  onMode(mode: StudyMode): void;
  onQuestion(index: number): void;
  onSection(index: number): void;
  onReveal(): void;
  onMarkComplete(): void;
  onRated(state: RecallState): void;
  onLessonStep(step: number): void;
  onBack(): void;
  topicStatus: string;
  onCycleStatus(): void;
}

export function TopicView(props: TopicViewProps) {
  const { topic: t, mode } = props;
  const st = props.topicStatus;
  return (
    <section className="lx-topic">
      <div className="lx-topic-head">
        <div>
          <button className="lx-back" onClick={props.onBack}>← Roadmap</button>
          <div className="lx-kicker">{groupName(t)} · {t.id.replaceAll('-', ' ')}</div>
          <h1>{t.title}</h1>
          <p>{t.summary}</p>
        </div>
        <div className="lx-topic-actions">
          <a target="_blank" rel="noreferrer" className="lx-secondary" href={sourceUrl(t.sourcePath)}>Canonical Markdown ↗</a>
          <button className="lx-secondary" onClick={props.onCycleStatus}>
            {st === 'done' ? 'Completed ✓' : st === 'learning' ? 'Learning · mark done' : 'Mark learning'}
          </button>
        </div>
      </div>
      <nav className="lx-modebar" aria-label="Study modes">
        {(['learn', 'practice', 'visual', 'review'] as StudyMode[]).map((m, i) => (
          <button key={m} data-mode={m} className={mode === m ? 'active' : ''} onClick={() => props.onMode(m)}>
            {String(i + 1).padStart(2, '0')} · {m === 'learn' ? 'Content' : m === 'practice' ? 'Q&A practice' : m === 'visual' ? 'Visual model' : 'Review'}
          </button>
        ))}
      </nav>
      {mode === 'learn' && <LearnMode {...props} />}
      {mode === 'practice' && <PracticeMode {...props} />}
      {mode === 'visual' && <VisualMode {...props} />}
      {mode === 'review' && <ReviewMode {...props} />}
    </section>
  );
}

/* ================= 01 · Content ================= */

function LearnMode({ topic: t, section, onSection }: TopicViewProps) {
  const enr = t.enrichment;
  const enrichmentActive = Boolean(enr) && section === t.sections.length;
  const s = enrichmentActive ? undefined : t.sections[section];
  const html = useMemo(() => (s ? renderMarkdown(s.body) : ''), [s]);
  const enrHtml = useMemo(() => (enrichmentActive && enr?.marketNotes ? renderMarkdown(enr.marketNotes) : ''), [enrichmentActive, enr]);
  return (
    <section className="lx-mode">
      <div className="lx-learn-layout">
        <aside className="lx-section-nav">
          {t.sections.map((sec, i) => (
            <button key={i} className={i === section ? 'active' : ''} onClick={() => onSection(i)}>
              {String(i + 1).padStart(2, '0')} · {sec.title}
            </button>
          ))}
          {enr && (
            <button className={enrichmentActive ? 'active' : ''} onClick={() => onSection(t.sections.length)}>
              ◈ · Market context
            </button>
          )}
        </aside>
        <article className="lx-article">
          <div>
            {enrichmentActive && enr ? (
              <>
                <h2>Market context</h2>
                <p className="lx-enrichment-meta">
                  <span className={'lx-provenance ' + enr.source}>{enr.source === 'agent' ? 'agent-researched' : 'manual curation'}{enr.modelVersion ? ' · ' + enr.modelVersion : ''}</span>
                  <span className="lx-enrichment-date">last updated {String(enr.enrichedAt).slice(0, 10)}</span>
                </p>
                <div dangerouslySetInnerHTML={{ __html: enrHtml }} />
                {enr.references?.length > 0 && (
                  <div className="lx-enrichment-refs">
                    <h3>Sources</h3>
                    <ul>
                      {enr.references.map((r, i) => (
                        <li key={i}><a href={r.url} target="_blank" rel="noreferrer">{r.label}</a>{r.accessedAt ? <span className="lx-ref-accessed"> · accessed {r.accessedAt.slice(0, 10)}</span> : null}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : s ? (
              <>
                <h2>{s.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </>
            ) : (
              <p>No detailed sections found.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}

/* ================= 02 · Q&A practice ================= */

function questionGroups(t: StudyTopic): Array<{ category: string; items: Array<{ q: StudyQuestion; i: number }> }> {
  const categories: string[] = [];
  for (const q of t.questions) {
    const c = q.category || 'General';
    if (!categories.includes(c)) categories.push(c);
  }
  if (categories.length < 2) return [{ category: '', items: t.questions.map((q, i) => ({ q, i })) }];
  return categories.map((c) => ({ category: c, items: t.questions.map((q, i) => ({ q, i })).filter((x) => (x.q.category || 'General') === c) }));
}

export function QuestionList({ topic: t, current, progress, onPick }: {
  topic: StudyTopic; current: number; progress: Record<string, boolean>; onPick(i: number): void;
}) {
  return (
    <>
      {questionGroups(t).map((g, gi) => (
        <div key={gi}>
          {g.category && <div className="lx-question-group">{g.category}</div>}
          {g.items.map(({ q, i }) => (
            <button key={i} className={'lx-question-item' + (i === current ? ' active' : '')} onClick={() => onPick(i)}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <span className="q">{q.question}</span>
              <span className="done">{progress[qkey(t, q)] ? '✓' : ''}</span>
            </button>
          ))}
        </div>
      ))}
    </>
  );
}

function PracticeMode(props: TopicViewProps) {
  const { topic: t, question, revealed, progress, recall } = props;
  const q = t.questions[question];
  const [mockLeft, setMockLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [ratingBusy, setRatingBusy] = useState(false);

  const stopMock = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setMockLeft(0);
  }, []);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);
  useEffect(() => { stopMock(); }, [question, stopMock]);

  function startMock() {
    if (mockLeft) { stopMock(); return; }
    const deadline = Date.now() + 120000;
    setMockLeft(120000);
    timerRef.current = setInterval(() => {
      const left = deadline - Date.now();
      if (left <= 0) {
        stopMock();
        if (!props.revealed) props.onReveal();
      } else setMockLeft(left);
    }, 500);
  }

  if (!q) return null;
  const done = t.questions.filter((x) => progress[qkey(t, x)]).length;
  const entry = recall.find((r) => r.questionIndex === question);
  const nuance = nuanceCue(q.answer);
  const prod = productionCue(q.question + ' ' + q.answer + ' ' + (q.category || ''));
  const rel = relatedSections(t.sections, q);
  const sec = Math.ceil(mockLeft / 1000);
  const mockLabel = mockLeft ? 'Mock ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') : 'Mock 2:00';

  async function rate(rating: RecallRating) {
    if (ratingBusy) return;
    setRatingBusy(true);
    try {
      const state = await rateRecall(t.slug, question, rating);
      props.onRated(state);
    } catch { /* keep UX silent — rating can be retried */ } finally {
      setRatingBusy(false);
    }
  }

  return (
    <section className="lx-mode">
      <div className="lx-practice-layout">
        <aside className="lx-question-list">
          <header><b>Question bank</b><span>{done}/{t.questions.length} complete</span></header>
          <div>
            <QuestionList topic={t} current={question} progress={progress} onPick={props.onQuestion} />
          </div>
        </aside>
        <article className="lx-practice-card">
          <div className="lx-practice-top">
            <div>
              <span className="lx-kicker">{(q.category && q.category !== 'General' ? q.category + ' · ' : '') + 'Question ' + (question + 1) + ' of ' + t.questions.length}</span>
              <h2>{q.question}</h2>
            </div>
            <div className="lx-card-actions">
              <button className="lx-primary" onClick={props.onReveal}>{revealed ? 'Hide answer' : 'Reveal answer'}</button>
              <button className="lx-secondary" onClick={() => props.onMode('visual')}>Visual focus →</button>
              <button className={'lx-secondary' + (mockLeft ? ' active' : '')} onClick={startMock}>{mockLabel}</button>
              <button className="lx-secondary" onClick={props.onMarkComplete}>{progress[qkey(t, q)] ? 'Completed ✓' : 'Mark complete'}</button>
            </div>
          </div>
          <div className={'lx-answer' + (revealed ? '' : ' hidden')}>
            {!revealed && <button className="lx-primary" onClick={props.onReveal}>Reveal answer preview</button>}
            <div className="lx-answer-content">
              <span>Core answer</span>
              <p>{q.answer}</p>
              <div className="lx-answer-depth">
                <div className="lx-depth-frame">
                  <div>
                    <span className="lx-depth-label">Complete answer frame</span>
                    <ol className="lx-depth-list">
                      <li><b>Senior nuance:</b> {nuance}</li>
                      <li><b>Production close:</b> {prod}</li>
                    </ol>
                  </div>
                  <div>
                    <span className="lx-depth-label">Canonical depth</span>
                    {rel.length ? rel.map((x) => (
                      <button key={x.index} className="lx-depth-link" onClick={() => { props.onSection(x.index); props.onMode('learn'); }}>
                        {x.title} <span>open section →</span>
                      </button>
                    )) : <p className="lx-depth-empty">Use the topic sections to add one concrete example and one failure mode.</p>}
                  </div>
                </div>
              </div>
              <div className="lx-refs">
                {(q.references || []).map((r, i) =>
                  r.url ? <a key={i} target="_blank" rel="noreferrer" href={r.url}>{r.label} ↗</a> : <span key={i}>{r.label}</span>
                )}
              </div>
              {revealed && (
                <div className="lx-review-rating">
                  <span className="lx-depth-label">Recall confidence</span>
                  <div className="lx-rating-row">
                    {(['again', 'hard', 'good', 'easy'] as RecallRating[]).map((r) => (
                      <button key={r} className={'lx-rating ' + r} disabled={ratingBusy} onClick={() => rate(r)}>{r}</button>
                    ))}
                  </div>
                  <small>
                    {entry
                      ? 'Next recall ' + formatDue(new Date(entry.dueAt).getTime()) + ' · ' + entry.reps + ' repetitions'
                      : 'Rate after explaining aloud; this schedules the next recall.'}
                  </small>
                </div>
              )}
            </div>
          </div>
          <div className="lx-practice-nav">
            <button className="lx-secondary" onClick={() => props.onQuestion((question - 1 + t.questions.length) % t.questions.length)}>← Previous</button>
            <button className="lx-primary" onClick={() => props.onQuestion((question + 1) % t.questions.length)}>Next question →</button>
          </div>
        </article>
      </div>
    </section>
  );
}

/* ================= 03 · Visual model ================= */

function VisualMode(props: TopicViewProps) {
  const { topic: t, question, pilotLesson } = props;
  const q = t.questions[question];
  const visual = visualFor(t, q);
  const lesson = useMemo(() => lessonForTopic(t, question, pilotLesson), [t, question, pilotLesson]);

  const [step, setStep] = useState(() => {
    const idx = q && q.focus ? lesson.steps.findIndex((s) => s.focus === q.focus) : -1;
    return idx >= 0 ? idx : 0;
  });
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState(1.2);
  const [panMode, setPanMode] = useState(true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const playTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameMeta = useRef<{ diagram?: string; focus?: string }>({});

  // reset step when question changes (mirrors ensureLessonStep)
  const qRef = useRef(question);
  useEffect(() => {
    if (qRef.current !== question) {
      qRef.current = question;
      const qq = t.questions[question];
      const idx = qq && qq.focus ? lesson.steps.findIndex((s) => s.focus === qq.focus) : -1;
      setStep(idx >= 0 ? idx : 0);
    }
  }, [question, lesson, t]);

  const clamped = Math.max(0, Math.min(lesson.steps.length - 1, step));
  const cur: LessonStep = lesson.steps[clamped] || { title: '', focus: '' };
  const focus = cur.focus || (q && q.focus) || ((visual.nodes || [])[0] || { id: '' }).id || '';

  const moveStep = useCallback((d: number) => {
    setStep((s) => (Math.max(0, Math.min(lesson.steps.length - 1, s)) + d + lesson.steps.length) % lesson.steps.length);
  }, [lesson.steps.length]);

  // playback
  useEffect(() => {
    if (!playing) return;
    const duration = Math.max(3, cur.duration || 6) * 1000;
    playTimer.current = setTimeout(() => moveStep(1), duration);
    return () => { if (playTimer.current) clearTimeout(playTimer.current); };
  }, [playing, clamped, cur.duration, moveStep]);

  // zoom sizing (mirrors sizeVisualCanvas)
  useEffect(() => {
    const viewport = viewportRef.current, canvas = canvasRef.current;
    if (!viewport || !canvas) return;
    const w = Math.max(320, viewport.clientWidth), h = Math.max(360, viewport.clientHeight);
    const first = !canvas.dataset.sized;
    const oldW = canvas.clientWidth || w, oldH = canvas.clientHeight || h;
    const cx = first ? 0.5 : (viewport.scrollLeft + viewport.clientWidth / 2) / oldW;
    const cy = first ? 0.5 : (viewport.scrollTop + viewport.clientHeight / 2) / oldH;
    canvas.style.width = Math.round(w * zoom) + 'px';
    canvas.style.height = Math.round(h * zoom) + 'px';
    canvas.dataset.sized = '1';
    viewport.scrollLeft = Math.max(0, cx * canvas.clientWidth - viewport.clientWidth / 2);
    viewport.scrollTop = Math.max(0, cy * canvas.clientHeight - viewport.clientHeight / 2);
  }, [zoom]);

  // pan wiring
  useEffect(() => {
    const viewport = viewportRef.current, overlay = overlayRef.current;
    if (!viewport || !overlay) return;
    let drag: { x: number; y: number; left: number; top: number } | null = null;
    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
      try { overlay.setPointerCapture(e.pointerId); } catch { /* noop */ }
      overlay.classList.add('dragging');
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      viewport.scrollLeft = drag.left - (e.clientX - drag.x);
      viewport.scrollTop = drag.top - (e.clientY - drag.y);
    };
    const end = () => { drag = null; overlay.classList.remove('dragging'); };
    overlay.addEventListener('pointerdown', down);
    overlay.addEventListener('pointermove', move);
    overlay.addEventListener('pointerup', end);
    overlay.addEventListener('pointercancel', end);
    return () => {
      overlay.removeEventListener('pointerdown', down);
      overlay.removeEventListener('pointermove', move);
      overlay.removeEventListener('pointerup', end);
      overlay.removeEventListener('pointercancel', end);
    };
  }, []);

  // diagram focus sync (mirrors setDiagramFocus)
  const diagram = diagramUrl(visual.diagram || t.diagram);
  // convention-based resolution: probe the artifact once per session; a missing
  // diagram (404) hides the stage instead of embedding the platform 404 page.
  const available = useDiagramAvailable(diagram);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !diagram || available !== true) return;
    const meta = frameMeta.current;
    const hash = focus ? 'focus=' + encodeURIComponent(focus) : '';
    const url = diagram + '?embed=1' + (hash ? '#' + hash : '');
    if (meta.diagram !== diagram) {
      frameMeta.current = { diagram, focus: focus || '' };
      frame.src = url;
      return;
    }
    if (meta.focus === (focus || '')) return;
    frameMeta.current.focus = focus || '';
    if (!hash) return;
    try { frame.contentWindow?.location.replace(diagram + '?embed=1#' + hash); } catch { frame.src = url; }
  }, [diagram, focus, available]);

  // keyboard within visual mode handled globally by study-app; expose step move through custom event
  useEffect(() => {
    const handler = (e: Event) => {
      const d = (e as CustomEvent).detail;
      if (d === 'play') setPlaying((p) => !p);
      else moveStep(d);
    };
    window.addEventListener('lx-lesson', handler);
    return () => window.removeEventListener('lx-lesson', handler);
  }, [moveStep]);

  const rel = findCanonicalSections(t, lesson.canonicalSections);
  const label = focusLabel(visual, focus);

  return (
    <section className="lx-mode">
      <div className="lx-panel-head lx-visual-lesson-head">
        <div>
          <span className="lx-kicker">Guided visual lesson</span>
          <h2>{visual.title || 'Learn how to read the architecture'}</h2>
          <p>
            {(lesson.pilot ? 'Pilot visual lesson' : 'Adaptive visual lesson') + ' · step ' + (clamped + 1) + ' of ' + lesson.steps.length + (label ? ' · focus: ' + label : '')}
          </p>
        </div>
        <a target="_blank" rel="noreferrer" className="lx-secondary" href={diagram + (focus ? '#focus=' + encodeURIComponent(focus) : '')}>Open full screen ↗</a>
      </div>
      <div className="lx-visual-thesis">
        <span className="lx-kicker">Visual thesis</span>
        <p>{lesson.thesis}</p>
        <div className="lx-visual-scope">{(lesson.appliesTo || []).map((x, i) => <span key={i}>{x}</span>)}</div>
      </div>
      <div className="lx-visual-lesson-grid">
        <aside className="lx-visual-steps">
          <header><b>Step-through explanation</b><span>{clamped + 1}/{lesson.steps.length}</span></header>
          <div className="lx-visual-step-list">
            {lesson.steps.map((item, i) => (
              <button key={i} className={'lx-visual-step' + (i === clamped ? ' active' : '') + (i < clamped ? ' done' : '')} onClick={() => setStep(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <b>{item.title}</b>
                <small>{focusLabel(visual, item.focus) || item.focus}</small>
              </button>
            ))}
          </div>
          <div className="lx-visual-question-lens">
            <header><b>Question lens</b><span>{t.questions.length} questions</span></header>
            <div>
              <QuestionList topic={t} current={question} progress={props.progress} onPick={props.onQuestion} />
            </div>
          </div>
        </aside>
        {available !== false && (
          <div className="lx-visual-stage">
            <div className="lx-visual-toolbar">
              <button className="lx-secondary" onClick={() => moveStep(-1)}>← Step</button>
              <button className={'lx-primary' + (playing ? ' active' : '')} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause lesson' : 'Play lesson'}</button>
              <button className="lx-secondary" onClick={() => moveStep(1)}>Next step →</button>
              <span className="lx-toolbar-separator"></span>
              <button className={'lx-secondary' + (panMode ? ' active' : '')} title="Drag the diagram with the mouse" onClick={() => setPanMode((p) => !p)}>
                ✋ Pan mode {panMode ? 'on' : 'off'}
              </button>
              <button className="lx-icon" title="Zoom out" onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}>−</button>
              <span className="lx-zoom-label">{Math.round(zoom * 100)}%</span>
              <button className="lx-icon" title="Zoom in" onClick={() => setZoom((z) => Math.min(2.4, z + 0.15))}>+</button>
              <button className="lx-secondary" onClick={() => setZoom(1.2)}>Reset</button>
              <span className="lx-visual-hint">Use ←/→ for steps; drag the canvas or turn pan off to inspect details.</span>
            </div>
            <div ref={viewportRef} className={'lx-visual-viewport' + (panMode ? ' panning' : '')}>
              <div ref={canvasRef} className="lx-visual-canvas">
                <iframe ref={frameRef} className="lx-diagram" title="Interactive architecture diagram" loading="lazy" />
                <div ref={overlayRef} className="lx-pan-overlay" aria-hidden="true" hidden={!panMode}></div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="lx-visual-detail-grid">
        <article>
          <span className="lx-depth-label">Current step</span>
          <h3>{cur.title}</h3>
          <p>{cur.explanation}</p>
        </article>
        <article>
          <span className="lx-depth-label">Interview prompt</span>
          <p>{cur.interviewPrompt}</p>
          <span className="lx-depth-label">Senior nuance</span>
          <p>{cur.seniorNuance}</p>
        </article>
        <article>
          <span className="lx-depth-label">Production check</span>
          <p>{cur.productionCheck}</p>
        </article>
      </div>
      {lesson.media && (
        <article className="lx-visual-media">
          <div>
            <span className="lx-depth-label">Motion recap</span>
            <h3>Watch the architecture thesis in motion</h3>
            <p>{lesson.media.caption}</p>
          </div>
          <video controls preload="metadata" playsInline src={mediaUrl(lesson.media.src)} poster={lesson.media.poster ? mediaUrl(lesson.media.poster) : undefined} />
        </article>
      )}
      <div className="lx-visual-analysis-grid">
        <article>
          <span className="lx-depth-label">Trade-off table</span>
          <div>
            <table>
              <thead><tr><th>Decision</th><th>Why it helps</th><th>Cost</th></tr></thead>
              <tbody>
                {(lesson.tradeoffs || []).map((r, i) => <tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}
              </tbody>
            </table>
          </div>
        </article>
        <article>
          <span className="lx-depth-label">Failure modes</span>
          <ul>{(lesson.failureModes || []).map((x, i) => <li key={i}>{x}</li>)}</ul>
        </article>
        <article>
          <span className="lx-depth-label">Canonical depth</span>
          <div>
            {rel.length ? rel.map((x) => (
              <button key={x.i} className="lx-depth-link" onClick={() => { props.onSection(x.i); props.onMode('learn'); }}>
                {x.s.title} <span>open canonical section →</span>
              </button>
            )) : <p className="lx-depth-empty">Use the topic sections to connect the visual explanation to canonical depth.</p>}
          </div>
        </article>
      </div>
    </section>
  );
}

/* ================= 04 · Review ================= */

function ReviewMode(props: TopicViewProps) {
  const { topic: t, progress, recall } = props;
  const incomplete = t.questions.map((q, i) => ({ q, i })).filter((x) => !progress[qkey(t, x.q)]);
  const sectionNames = t.sections.slice(0, 5).map((s) => s.title);
  const now = Date.now();
  const topicRefs = recall.map((r) => ({ r, q: t.questions[r.questionIndex], i: r.questionIndex })).filter((x) => x.q);
  const due = topicRefs.filter((x) => new Date(x.r.dueAt).getTime() <= now).sort((a, b) => +new Date(a.r.dueAt) - +new Date(b.r.dueAt));
  const upcoming = topicRefs.filter((x) => new Date(x.r.dueAt).getTime() > now).sort((a, b) => +new Date(a.r.dueAt) - +new Date(b.r.dueAt));
  const seen = new Set<string>();
  const refs = (t.references || []).filter((r) => {
    if (!r.url || seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  }).slice(0, 14);

  function practice(i: number) {
    props.onQuestion(i);
    props.onMode('practice');
  }

  return (
    <section className="lx-mode">
      <div className="lx-review-grid">
        <article className="lx-review-card">
          <span className="lx-kicker">Recall checklist</span>
          <h2>Can you explain these aloud?</h2>
          <ul>
            {sectionNames.map((s, i) => <li key={i}>Explain “{s}” aloud in two minutes.</li>)}
            <li>Draw the complete architecture from memory.</li>
            <li>Name one scaling trade-off, one failure mode, and one measurement signal.</li>
          </ul>
        </article>
        <article className="lx-review-card">
          <span className="lx-kicker">Unfinished rehearsal</span>
          <h2>Question queue</h2>
          <div>
            {incomplete.length ? incomplete.slice(0, 8).map((x) => (
              <div key={x.i} className="lx-queue-item">
                <span>{x.q.question}</span>
                <button onClick={() => practice(x.i)}>Practice →</button>
              </div>
            )) : <p>All questions in this topic are complete. Use spaced repetition to keep recall fresh.</p>}
          </div>
        </article>
        <article className="lx-review-card">
          <span className="lx-kicker">Spaced repetition</span>
          <h2>Due recall</h2>
          <div>
            {due.length ? due.slice(0, 7).map((x) => (
              <div key={x.i} className="lx-queue-item due">
                <span>{x.q.question}</span>
                <button onClick={() => practice(x.i)}>Recall now →</button>
              </div>
            )) : upcoming.length ? (
              <p>Next recall: “{upcoming[0].q.question}” {formatDue(new Date(upcoming[0].r.dueAt).getTime())}.</p>
            ) : (
              <p>No recall scheduled in this topic yet. Reveal an answer in practice mode and rate your recall confidence.</p>
            )}
          </div>
        </article>
        <article className="lx-review-card">
          <span className="lx-kicker">References</span>
          <h2>Primary sources</h2>
          <div className="lx-refs vertical">
            {refs.map((r, i) => <a key={i} target="_blank" rel="noreferrer" href={r.url}>{r.label} ↗</a>)}
          </div>
        </article>
      </div>
    </section>
  );
}
