import type { HandlerEvent } from '@netlify/functions';
import { getStorage } from './storage';

/**
 * Website visits, so a text can be traced back to the visit it came from.
 *
 * When someone taps "Text Style Forage", the site records what they did (what they asked for, their three
 * answers, the look they picked, where they came from) under a short reference, and adds "(ref K7Q2)" to
 * the end of the pre-filled text. When the text arrives, the reference links the conversation to the visit.
 * No account, no extra step. Nothing personal is stored here: no name, number or address.
 */

/** Unambiguous letters and digits (no 0/O, 1/I/L) */
export const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const REF_PATTERN = /\bref\s*[:#]?\s*([A-HJKMNP-Z2-9]{4,6})\b/i;

export interface Visit {
  ref: string;
  at: string;
  /** What they asked for in the request box */
  request?: string;
  /** Their quick answers, by question: date, priority, clothes (earlier versions: who, when, need, piece) */
  answers?: Record<string, string>;
  /** The theme they picked (light or dark), or none if they follow the device */
  look?: string;
  accent?: string;
  /** The page they landed on, the site that sent them (host only), and any campaign tags */
  landing?: string;
  referrer?: string;
  utm?: Record<string, string>;
  /** Phone or computer */
  device?: 'phone' | 'computer';
}

const key = (ref: string) => `onboarding/visit/${ref.toUpperCase()}`;
const store = (event: HandlerEvent) => getStorage('cms-editorial', event);

export function isRef(value: unknown): value is string {
  return typeof value === 'string' && new RegExp(`^[${REF_ALPHABET}]{4,6}$`).test(value.toUpperCase());
}

/** Find a "(ref K7Q2)" in a text */
export function parseRef(text: string): string | null {
  const m = text.match(REF_PATTERN);
  return m ? m[1].toUpperCase() : null;
}

const clip = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : undefined);
const word = (v: unknown) => (typeof v === 'string' && /^[\w-]{1,32}$/.test(v) ? v : undefined);

/** Keep only the fields we expect, at sensible lengths */
export function cleanVisit(body: Record<string, unknown>): Visit | null {
  if (!isRef(body.ref)) return null;
  const pick = (obj: unknown, keys: string[], n: number) => {
    if (!obj || typeof obj !== 'object') return undefined;
    const out: Record<string, string> = {};
    for (const k of keys) {
      const v = clip((obj as Record<string, unknown>)[k], n);
      if (v) out[k] = v;
    }
    return Object.keys(out).length ? out : undefined;
  };
  let referrer: string | undefined;
  try {
    referrer = typeof body.referrer === 'string' && body.referrer ? new URL(body.referrer).hostname.slice(0, 100) : undefined;
  } catch {
    referrer = undefined;
  }
  return {
    ref: (body.ref as string).toUpperCase(),
    at: new Date().toISOString(),
    request: clip(body.request, 500),
    answers: pick(body.answers, ['who', 'when', 'need', 'date', 'priority', 'piece', 'clothes'], 60),
    look: word(body.look),
    accent: word(body.accent),
    landing: clip(body.landing, 200),
    referrer,
    utm: pick(body.utm, ['source', 'medium', 'campaign', 'content', 'term'], 100),
    device: body.device === 'phone' || body.device === 'computer' ? body.device : undefined,
  };
}

export async function saveVisit(event: HandlerEvent, visit: Visit): Promise<void> {
  await store(event).setJSON(key(visit.ref), visit);
}

export async function getVisit(event: HandlerEvent, ref: string): Promise<Visit | null> {
  if (!isRef(ref)) return null;
  return (await store(event).get(key(ref), { type: 'json' })) as Visit | null;
}

export async function deleteVisit(event: HandlerEvent, ref: string): Promise<void> {
  if (isRef(ref)) await store(event).delete(key(ref));
}

/** If a text carries a reference, return the visit it came from */
export async function visitFromText(event: HandlerEvent, text: string): Promise<Visit | null> {
  const ref = parseRef(text);
  if (!ref) return null;
  return (await getVisit(event, ref).catch(() => null)) || { ref, at: new Date().toISOString() };
}
