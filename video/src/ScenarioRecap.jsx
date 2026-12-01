import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * P7 — data-driven scenario recap. The composition is a pure function of the
 * scenario JSON (nodes/edges/steps) — the same canonical data that drives the
 * interactive canvas, so video and canvas can never diverge. A new scenario
 * needs only its JSON entry and a Composition registration.
 *
 * Structure: branded intro -> one scene per step (progressive architecture
 * reveal mirroring the canvas: nodes/edges with step <= current visible,
 * step-entering elements highlighted) -> branded close with the checklist.
 */

const colors = {
  bg: '#07080a',
  panel: '#0c0f13',
  panel2: '#13171d',
  line: '#242b34',
  text: '#eef1f3',
  muted: '#9aa4ae',
  accent: '#2dd4bf',
  accent2: '#67e8f9',
  nodeFill: '#121b2b',
  nodeLine: '#293b57',
  edge: '#334966',
};

const fade = (frame, start, end) => interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Shell = ({children}) => (
  <AbsoluteFill style={{background: colors.bg, color: colors.text, fontFamily: 'Inter, Arial, sans-serif'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${colors.line}33 1px, transparent 1px), linear-gradient(90deg, ${colors.line}33 1px, transparent 1px)`, backgroundSize: 42, opacity: 0.45}} />
    <div style={{position: 'absolute', width: 720, height: 720, right: -260, top: -310, borderRadius: '50%', background: `radial-gradient(circle, ${colors.accent}2e, transparent 64%)`}} />
    {children}
  </AbsoluteFill>
);

const Brand = () => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
    <Img src={staticFile('brand/jinterview-icon-512.png')} style={{width: 56, height: 56, borderRadius: 14}} />
    <div>
      <div style={{fontSize: 27, fontWeight: 800, letterSpacing: -1}}><span style={{color: colors.accent}}>J</span>Interview Lab</div>
      <div style={{fontSize: 11, letterSpacing: 3, color: colors.muted, textTransform: 'uppercase', marginTop: 4}}>system design recap</div>
    </div>
  </div>
);

/** Progressive architecture panel — same viewBox geometry as the interactive canvas. */
const ArchPanel = ({scenario, step}) => {
  const point = (id) => scenario.nodes.find((n) => n.id === id);
  return (
    <svg viewBox="0 0 1000 560" style={{width: '100%', height: '100%', display: 'block'}}>
      <defs>
        <marker id="v-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.accent2} />
        </marker>
      </defs>
      {scenario.edges
        .filter((e) => e.step <= step && point(e.from) && (point(e.from)?.step ?? 99) <= step && point(e.to) && (point(e.to)?.step ?? 99) <= step)
        .map((e, i) => {
          const a = point(e.from);
          const b = point(e.to);
          const x1 = a.x + 70, y1 = a.y + 30, x2 = b.x + 70, y2 = b.y + 30;
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const active = e.step === step;
          return (
            <g key={'e' + i}>
              <path d={`M${x1} ${y1} Q${mx} ${my - 35} ${x2} ${y2}`} fill="none"
                stroke={active ? colors.accent2 : colors.edge} strokeWidth={active ? 3 : 2} markerEnd="url(#v-arrow)" />
              {e.label ? (
                <text x={mx} y={my - 18} textAnchor="middle" fill={active ? colors.accent2 : '#91a6c1'} style={{font: '11px monospace'}}>
                  {e.label}
                </text>
              ) : null}
            </g>
          );
        })}
      {scenario.nodes
        .filter((n) => n.step <= step)
        .map((n) => {
          const active = n.step === step;
          return (
            <g key={n.id}>
              {active && <rect x={n.x - 4} y={n.y - 4} width="148" height="68" rx="17" fill="none" stroke={colors.accent2} strokeWidth="2.5" opacity="0.5" />}
              <rect x={n.x} y={n.y} width="140" height="60" rx="14" fill={active ? '#12394a' : colors.nodeFill} stroke={active ? colors.accent2 : colors.nodeLine} strokeWidth="1.5" />
              <text x={n.x + 70} y={n.y + 25} textAnchor="middle" fill={colors.text} style={{font: '700 13px Inter, Arial, sans-serif'}}>{n.label}</text>
              <text x={n.x + 70} y={n.y + 44} textAnchor="middle" fill={colors.muted} style={{font: '11px monospace'}}>{n.sub || ''}</text>
            </g>
          );
        })}
    </svg>
  );
};

const Intro = ({scenario}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 18, stiffness: 120}});
  return (
    <Shell>
      <div style={{padding: 70, transform: `translateY(${(1 - enter) * 34}px)`, opacity: enter}}>
        <Brand />
        <div style={{marginTop: 92, maxWidth: 1020, fontSize: 62, lineHeight: 1.04, fontWeight: 800, letterSpacing: -3}}>
          {scenario.title}
        </div>
        <div style={{marginTop: 28, maxWidth: 900, fontSize: 25, lineHeight: 1.45, color: colors.muted}}>
          {scenario.summary}
        </div>
        <div style={{marginTop: 52, display: 'flex', gap: 12}}>
          <span style={{border: `1px solid ${colors.line}`, background: colors.panel, borderRadius: 999, padding: '10px 20px', fontSize: 17, color: colors.accent2}}>
            {scenario.steps.length} build steps
          </span>
          <span style={{border: `1px solid ${colors.line}`, background: colors.panel, borderRadius: 999, padding: '10px 20px', fontSize: 17, color: colors.muted}}>
            {scenario.nodes.length} architecture nodes
          </span>
        </div>
      </div>
    </Shell>
  );
};

const StepScene = ({scenario, index}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = spring({frame, fps: 30, config: {damping: 19, stiffness: 130}});
  const exit = fade(frame, durationInFrames - 10, durationInFrames - 2);
  const opacity = Math.min(enter, 1 - exit * 0.35);
  const st = scenario.steps[index];
  return (
    <Shell>
      <div style={{padding: '34px 48px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', opacity, transform: `translateX(${(1 - enter) * 46}px)`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Brand />
          <div style={{fontSize: 15, color: colors.muted, fontFamily: 'monospace'}}>step {index + 1} / {scenario.steps.length}</div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 26, marginTop: 14, flex: 1, minHeight: 0}}>
          <div style={{border: `1px solid ${colors.line}`, borderRadius: 20, background: '#080c13', overflow: 'hidden'}}>
            <ArchPanel scenario={scenario} step={index} />
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
            <div style={{border: `1px solid ${colors.accent}`, background: `${colors.accent}14`, borderRadius: 18, padding: 22}}>
              <div style={{fontSize: 13, letterSpacing: 2, color: colors.accent, textTransform: 'uppercase', marginBottom: 8}}>step {index + 1}</div>
              <div style={{fontSize: 27, fontWeight: 800, letterSpacing: -1, lineHeight: 1.12}}>{st.title}</div>
            </div>
            <div style={{border: `1px solid ${colors.line}`, background: colors.panel, borderRadius: 18, padding: 22, fontSize: 16.5, lineHeight: 1.5, color: colors.muted, flex: 1}}>
              {st.body}
            </div>
          </div>
        </div>
        <div style={{display: 'flex', gap: 8, marginTop: 14}}>
          {scenario.steps.map((_, i) => <div key={i} style={{height: 6, flex: 1, borderRadius: 99, background: i <= index ? colors.accent : colors.panel2}} />)}
        </div>
      </div>
    </Shell>
  );
};

const Close = ({scenario}) => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 20, stiffness: 110}});
  const items = (scenario.checklist || []).slice(0, 6);
  return (
    <Shell>
      <div style={{padding: 70, opacity: enter, transform: `scale(${0.97 + enter * 0.03})`}}>
        <Brand />
        <div style={{marginTop: 64, fontSize: 52, lineHeight: 1.06, fontWeight: 800, letterSpacing: -2.5, maxWidth: 980}}>
          Now build it yourself, step by step.
        </div>
        {items.length > 0 && (
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14, marginTop: 38, maxWidth: 1060}}>
            {items.map((item, i) => (
              <div key={i} style={{border: `1px solid ${colors.line}`, background: colors.panel, borderRadius: 16, padding: '16px 20px', fontSize: 17, fontWeight: 650, display: 'flex', gap: 12, alignItems: 'center'}}>
                <div style={{width: 10, height: 10, borderRadius: 99, background: colors.accent, flexShrink: 0}} />
                {item}
              </div>
            ))}
          </div>
        )}
        <div style={{marginTop: 38, color: colors.muted, fontSize: 18}}>Continue in the System Design Lab — interactive canvas, whiteboard, and reference diagrams.</div>
      </div>
    </Shell>
  );
};

/** Data-driven recap: intro (2.4s) + per-step scenes (3.2s each) + close (2.4s) at 30fps. */
export const ScenarioRecap = ({scenario}) => {
  const intro = 72;
  const perStep = 96;
  const closeStart = intro + scenario.steps.length * perStep;
  return (
    <>
      <Sequence durationInFrames={intro}><Intro scenario={scenario} /></Sequence>
      {scenario.steps.map((_, index) => (
        <Sequence key={index} from={intro + index * perStep} durationInFrames={perStep}>
          <StepScene scenario={scenario} index={index} />
        </Sequence>
      ))}
      <Sequence from={closeStart} durationInFrames={72}><Close scenario={scenario} /></Sequence>
    </>
  );
};

/** Duration helper — must stay in sync with the composition structure above. */
export const scenarioRecapFrames = (scenario) => 72 + scenario.steps.length * 96 + 72;
