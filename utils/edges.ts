import { useEffect, useState } from 'react';

/**
 * Photo edges, the site's one theme option: 'soft' (rounded photos, the default) or 'sharp' (square-cut photos
 * in tall 2:3 magazine crops). The choice is kept in localStorage ('sf-edges') and marked on <html> as data-edges="sharp";
 * index.html marks it before first paint, so a saved choice never flashes the other style. `?edges=sharp` (or
 * `?edges=soft`) in the address picks it too, for sharing a look. index.css squares off every `.photo-frame`;
 * the crops use Tailwind's `sharp:` variant and `--tall-photo`, both in index.css.
 */
export type Edges = 'soft' | 'sharp';

const KEY = 'sf-edges';
export const EDGES_EVENT = 'sf-edges-change';

export function readEdges(): Edges {
  return document.documentElement.dataset.edges === 'sharp' ? 'sharp' : 'soft';
}

export function setEdges(next: Edges): void {
  if (next === 'sharp') document.documentElement.dataset.edges = 'sharp';
  else delete document.documentElement.dataset.edges;
  try {
    if (next === 'sharp') localStorage.setItem(KEY, 'sharp');
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: keep it for this visit */
  }
  window.dispatchEvent(new CustomEvent(EDGES_EVENT, { detail: next }));
}

/** The current photo edges, following the switch. */
export function useEdges(): Edges {
  const [edges, setLocal] = useState<Edges>(readEdges);
  useEffect(() => {
    const sync = () => setLocal(readEdges());
    window.addEventListener(EDGES_EVENT, sync);
    return () => window.removeEventListener(EDGES_EVENT, sync);
  }, []);
  return edges;
}
