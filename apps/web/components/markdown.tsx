'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/* ---------- youtube detection ---------- */

function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (u.hostname.endsWith('youtube.com')) {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
      if (m) return m[2];
    }
  } catch { /* not a url */ }
  return null;
}

/** Click-to-load inline player: a lightweight facade until the user asks for the video. */
export function YouTubeEmbed({ id, href }: { id: string; href?: string }) {
  const [play, setPlay] = useState(false);
  const link = href || `https://www.youtube.com/watch?v=${id}`;
  if (!play) {
    return (
      <button type="button" className="yt-facade" onClick={() => setPlay(true)} aria-label="Play video inline">
        <span className="yt-play">▶</span>
        <span className="yt-facade-label">Watch inline <span className="yt-facade-sub">— loads the YouTube player</span></span>
      </button>
    );
  }
  return (
    <span className="yt-frame-wrap">
      <iframe
        className="yt-frame"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title="YouTube video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
      <a className="yt-open" target="_blank" rel="noreferrer" href={link}>Open on YouTube ↗</a>
    </span>
  );
}

/* ---------- mermaid ---------- */

let mermaidReady: Promise<typeof import('mermaid')> | null = null;
function loadMermaid() {
  if (!mermaidReady) {
    mermaidReady = import('mermaid').then((m) => {
      const theme = typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'default' : 'dark';
      m.default.initialize({ startOnLoad: false, theme, securityLevel: 'strict' });
      return m;
    });
  }
  return mermaidReady;
}

let mermaidSeq = 0;

export function MermaidBlock({ source }: { source: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const id = 'mmd-' + (++mermaidSeq) + '-' + Date.now().toString(36);
    loadMermaid().then(async (m) => {
      try {
        const { svg } = await m.default.render(id, source);
        if (!cancelled && ref.current) ref.current.innerHTML = svg;
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message.slice(0, 140) : 'diagram render failed');
      }
    }).catch(() => { if (!cancelled) setError('mermaid failed to load'); });
    return () => { cancelled = true; };
  }, [source]);
  if (error) {
    return (
      <div className="mermaid-error">
        <p>Diagram could not be rendered — source shown instead.</p>
        <pre><code>{source}</code></pre>
      </div>
    );
  }
  return <div className="mermaid-diagram" ref={ref} />;
}

/* ---------- the markdown component ---------- */

function flattenText(children: React.ReactNode): string {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(flattenText).join('');
  if (typeof children === 'object' && 'props' in (children as object)) {
    return flattenText((children as { props: { children?: React.ReactNode } }).props.children);
  }
  return '';
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  const components = useMemo(() => ({
    a(props: React.ComponentProps<'a'>) {
      const href = props.href || '';
      const yt = youtubeId(href);
      if (yt) {
        return (
          <span className="yt-inline">
            <a target="_blank" rel="noreferrer" href={href}>{props.children}</a>
            <YouTubeEmbed id={yt} href={href} />
          </span>
        );
      }
      return <a target="_blank" rel="noreferrer" href={href}>{props.children}</a>;
    },
    code(props: React.ComponentProps<'code'>) {
      const cls = props.className || '';
      const text = flattenText(props.children).replace(/\n$/, '');
      if (/language-mermaid/.test(cls)) return <MermaidBlock source={text} />;
      return <code className={cls}>{props.children}</code>;
    }
  }), []);
  return (
    <div className={className ? className + ' md' : 'md'}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>
    </div>
  );
}
