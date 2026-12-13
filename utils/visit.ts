import { getSavedLook } from './look';

/**
 * A short reference for this visit ("K7Q2"), added to the pre-filled text as "(ref K7Q2)" so a text can be
 * traced back to the visit it came from: what they asked for, their answers, their look, where they came
 * from. No account or extra step (see netlify/functions/lib/visit.ts). One per browser tab session.
 */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const KEY = 'sf-visit';

interface VisitStart {
  ref: string;
  landing: string;
  referrer?: string;
  utm?: Record<string, string>;
}

function makeRef(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

let memory: VisitStart | null = null;

/** This visit: started on the first call, remembered for the tab session */
export function currentVisit(): VisitStart {
  if (memory) return memory;
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return (memory = JSON.parse(saved) as VisitStart);
  } catch {
    /* storage blocked: keep it in memory */
  }
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const k of ['source', 'medium', 'campaign', 'content', 'term']) {
    const v = params.get(`utm_${k}`);
    if (v) utm[k] = v.slice(0, 100);
  }
  const external = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined;
  memory = {
    ref: makeRef(),
    landing: window.location.pathname,
    ...(external && { referrer: external }),
    ...(Object.keys(utm).length && { utm }),
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(memory));
  } catch {
    /* fine */
  }
  return memory;
}

/** Add the reference to the end of a text */
export function withRef(text: string, ref: string): string {
  return /\(ref [A-Z0-9]+\)\s*$/i.test(text) ? text : `${text.trim()} (ref ${ref})`;
}

/**
 * Record what this visit did, just before the text opens. Uses sendBeacon so it survives the page
 * handing over to Messages.
 */
export function recordVisit(details: { request?: string; answers?: Record<string, string | undefined>; device: 'phone' | 'computer' }): string {
  const visit = currentVisit();
  const look = getSavedLook();
  const body = JSON.stringify({ ...visit, ...details, look: look?.look, accent: look?.accent });
  try {
    const sent = navigator.sendBeacon?.('/.netlify/functions/visit', new Blob([body], { type: 'application/json' }));
    if (!sent) throw new Error('no beacon');
  } catch {
    fetch('/.netlify/functions/visit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  }
  return visit.ref;
}
