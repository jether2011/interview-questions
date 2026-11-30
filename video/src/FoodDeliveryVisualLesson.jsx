import {AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const colors = {
  bg: '#07080a',
  panel: '#0c0f13',
  panel2: '#13171d',
  line: '#242b34',
  text: '#eef1f3',
  muted: '#9aa4ae',
  accent: '#ff6a2b',
  signal: '#5eead4',
};

const steps = [
  ['01', 'Bound the marketplace', 'Customer demand, restaurant supply, and courier logistics have different truth boundaries.'],
  ['02', 'Protect the order write', 'The order service owns validated state transitions and idempotent client retries.'],
  ['03', 'Decouple with events', 'Acceptance, projections, payment orchestration, dispatch, and notification fan out asynchronously.'],
  ['04', 'Optimize dispatch', 'Courier assignment balances preparation time, travel time, batching, utilization, and lateness.'],
  ['05', 'Close the loop', 'Tracking, ETA feedback, reconciliation, funnel metrics, and SLOs prove the design in production.'],
];

const fade = (frame, start, end) => interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const Shell = ({children}) => (
  <AbsoluteFill style={{background: colors.bg, color: colors.text, fontFamily: 'Inter, Arial, sans-serif'}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${colors.line}33 1px, transparent 1px), linear-gradient(90deg, ${colors.line}33 1px, transparent 1px)`, backgroundSize: 42, opacity: 0.45}} />
    <div style={{position: 'absolute', width: 720, height: 720, right: -260, top: -310, borderRadius: '50%', background: `radial-gradient(circle, ${colors.accent}30, transparent 64%)`}} />
    {children}
  </AbsoluteFill>
);

const Brand = () => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
    <Img src={staticFile('brand/jinterview-icon-512.png')} style={{width: 74, height: 74, borderRadius: 18}} />
    <div>
      <div style={{fontSize: 34, fontWeight: 800, letterSpacing: -1.2}}><span style={{color: colors.accent}}>J</span>Interview Lab</div>
      <div style={{fontSize: 13, letterSpacing: 3, color: colors.muted, textTransform: 'uppercase', marginTop: 5}}>guided visual lesson</div>
    </div>
  </div>
);

const Intro = () => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 18, stiffness: 120}});
  return (
    <Shell>
      <div style={{padding: 76, transform: `translateY(${(1 - enter) * 34}px)`, opacity: enter}}>
        <Brand />
        <div style={{marginTop: 105, maxWidth: 1000, fontSize: 69, lineHeight: 1.02, fontWeight: 800, letterSpacing: -3.5}}>
          Food delivery is not one synchronous order flow.
        </div>
        <div style={{marginTop: 30, maxWidth: 880, fontSize: 27, lineHeight: 1.45, color: colors.muted}}>
          It is a three-sided marketplace with separate correctness, payment, dispatch, and real-time tracking boundaries.
        </div>
      </div>
    </Shell>
  );
};

const StepScene = ({index, number, title, body}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = spring({frame, fps: 30, config: {damping: 19, stiffness: 130}});
  const exit = fade(frame, durationInFrames - 12, durationInFrames - 2);
  const opacity = Math.min(enter, 1 - exit * 0.4);
  return (
    <Shell>
      <div style={{padding: 66, opacity, transform: `translateX(${(1 - enter) * 60}px)`}}>
        <Brand />
        <div style={{display: 'grid', gridTemplateColumns: '220px 1fr', gap: 42, marginTop: 82, alignItems: 'start'}}>
          <div style={{fontSize: 132, lineHeight: 1, fontWeight: 900, color: colors.accent, letterSpacing: -8}}>{number}</div>
          <div>
            <div style={{fontSize: 50, lineHeight: 1.05, fontWeight: 800, letterSpacing: -2.3}}>{title}</div>
            <div style={{fontSize: 27, lineHeight: 1.45, color: colors.muted, marginTop: 24, maxWidth: 850}}>{body}</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 66, right: 66, bottom: 62, display: 'flex', gap: 10}}>
          {steps.map((_, i) => <div key={i} style={{height: 7, flex: 1, borderRadius: 99, background: i <= index ? colors.accent : colors.panel2}} />)}
        </div>
      </div>
    </Shell>
  );
};

const Close = () => {
  const frame = useCurrentFrame();
  const enter = spring({frame, fps: 30, config: {damping: 20, stiffness: 110}});
  return (
    <Shell>
      <div style={{padding: 76, opacity: enter, transform: `scale(${0.96 + enter * 0.04})`}}>
        <Brand />
        <div style={{marginTop: 92, fontSize: 61, lineHeight: 1.05, fontWeight: 800, letterSpacing: -3, maxWidth: 920}}>
          Senior answers connect architecture to production evidence.
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 46, maxWidth: 1080}}>
          {['Order-state correctness', 'Dispatch and ETA quality', 'Payment reconciliation'].map((item) => (
            <div key={item} style={{border: `1px solid ${colors.line}`, background: colors.panel, borderRadius: 18, padding: 24, fontSize: 22, fontWeight: 750}}>
              <div style={{width: 12, height: 12, borderRadius: 99, background: colors.signal, marginBottom: 18}} />
              {item}
            </div>
          ))}
        </div>
        <div style={{marginTop: 44, color: colors.muted, fontSize: 20}}>Continue inside the interactive visual lesson.</div>
      </div>
    </Shell>
  );
};

export const FoodDeliveryVisualLesson = () => {
  return (
    <>
      <Sequence durationInFrames={84}><Intro /></Sequence>
      {steps.map(([number, title, body], index) => (
        <Sequence key={number} from={84 + index * 48} durationInFrames={48}>
          <StepScene index={index} number={number} title={title} body={body} />
        </Sequence>
      ))}
      <Sequence from={324} durationInFrames={36}><Close /></Sequence>
    </>
  );
};
