import { useEffect, useState } from 'react';

/**
 * Diagram availability probe.
 *
 * Diagram panels resolve by convention (`/diagrams/<artifact>.html`) rather than
 * explicit wiring, so a diagram may not exist yet for a given scenario/topic.
 * Next.js serves the 404 page (text/html, status 404) for missing public files,
 * which an iframe would happily render as a broken embedded page. The probe
 * fetches the candidate URL once per session and caches the verdict, letting
 * callers hide the panel entirely instead of showing visual noise.
 */

const probeCache = new Map<string, Promise<boolean>>();

export function probeDiagram(url: string): Promise<boolean> {
  if (!url) return Promise.resolve(false);
  const hit = probeCache.get(url);
  if (hit) return hit;
  const probe = fetch(url, { cache: 'force-cache' })
    .then((r) => r.ok)
    .catch(() => false);
  probeCache.set(url, probe);
  return probe;
}

/**
 * undefined = still probing, true = diagram exists, false = missing/unreachable.
 * Panels should gate iframe `src` assignment on `true` and hide themselves on `false`.
 */
export function useDiagramAvailable(url: string): boolean | undefined {
  const [available, setAvailable] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setAvailable(undefined);
    probeDiagram(url).then((ok) => {
      if (alive) setAvailable(ok);
    });
    return () => {
      alive = false;
    };
  }, [url]);
  return available;
}
