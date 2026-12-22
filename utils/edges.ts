/**
 * Photo edges, the site's one theme option: 'soft' (rounded photos, the default) or 'sharp' (square-cut photos, a
 * sharper fashion look). The choice is kept in localStorage ('sf-edges') and marked on <html> as data-edges="sharp";
 * index.html marks it before first paint, so a saved choice never flashes the other style. `?edges=sharp` (or
 * `?edges=soft`) in the address picks it too, for sharing a look. index.css squares off every `.photo-frame`.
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
