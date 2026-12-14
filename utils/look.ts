/**
 * The visitor's chosen look: three looks Roz put together (base colours and headline font) and
 * a statement colour (the accent). Applied as data attributes on <html>; the CSS in index.css
 * re-dresses the whole site from them. Saved in the browser, so the welcome is only shown once.
 */

export type LookId = 'classic' | 'living' | 'editorial';
export type AccentId = 'cobalt' | 'copper' | 'emerald' | 'red';

export interface Look {
  id: LookId;
  name: string;
  /** Roz's one-liner on the picker */
  line: string;
  /** Roz's take once it's picked */
  take: string;
  accent: AccentId;
  /** For the picker's preview swatch */
  preview: { bg: string; ink: string; font: string; dots: [string, string] };
}

export const LOOKS: Look[] = [
  {
    id: 'classic',
    name: 'Classic with a twist',
    line: 'A calm base, one bold piece. My favourite trick.',
    take: 'You like a calm base, and so do I. My edit: keep it, and let one piece carry real colour.',
    accent: 'cobalt',
    preview: { bg: '#FBF7EF', ink: '#151413', font: "'Libre Baskerville', serif", dots: ['#151413', '#1F5FD6'] },
  },
  {
    id: 'living',
    name: 'The living room',
    line: 'Colour, pattern and a little joy.',
    take: "You're not afraid of colour. My edit: anchor it with one neutral so the colour gets the attention.",
    accent: 'emerald',
    preview: { bg: '#F4C3B5', ink: '#1d1b18', font: "'Fraunces', serif", dots: ['#1F6B4A', '#E2A72E'] },
  },
  {
    id: 'editorial',
    name: 'The editorial',
    line: 'Black, white and sharp as a tack.',
    take: 'You like clean and sharp. My edit: add one texture, tweed or velvet, so it never looks severe.',
    accent: 'copper',
    preview: { bg: '#FFFFFF', ink: '#121212', font: "'DM Serif Display', serif", dots: ['#121212', '#B4531F'] },
  },
];

export interface Accent {
  id: AccentId;
  /** The statement piece it comes from */
  piece: string;
  color: string;
}

export const ACCENTS: Accent[] = [
  { id: 'cobalt', piece: 'A cobalt dress', color: '#1F5FD6' },
  { id: 'copper', piece: 'A copper tweed blazer', color: '#B4531F' },
  { id: 'emerald', piece: 'Emerald velvet', color: '#1F6B4A' },
  { id: 'red', piece: 'A red Fair Isle knit', color: '#C8202B' },
];

export interface LookChoice {
  look: LookId;
  accent: AccentId;
}

const KEY = 'sf-look';
export const LOOK_EVENT = 'sf-look-change';

export function lookById(id: LookId): Look {
  return LOOKS.find((l) => l.id === id) || LOOKS[0];
}
export function accentById(id: AccentId): Accent {
  return ACCENTS.find((a) => a.id === id) || ACCENTS[0];
}

export function getSavedLook(): LookChoice | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LookChoice;
    if (LOOKS.some((l) => l.id === parsed.look) && ACCENTS.some((a) => a.id === parsed.accent)) return parsed;
  } catch {
    /* storage blocked or bad data: treat as not chosen */
  }
  return null;
}

/** Dress the page (with a short, gentle colour transition unless `animate` is false). Doesn't save. */
export function applyLook(choice: LookChoice | null, animate = true): void {
  const html = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (animate && !reduced) {
    html.classList.add('look-transition');
    window.setTimeout(() => html.classList.remove('look-transition'), 700);
  }
  if (choice) {
    html.dataset.look = choice.look;
    html.dataset.accent = choice.accent;
  } else {
    delete html.dataset.look;
    delete html.dataset.accent;
  }
}

/** Save and apply a choice, and tell the page (the toast listens). */
export function chooseLook(choice: LookChoice, source: 'welcome' | 'menu'): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    /* still applied for this visit */
  }
  applyLook(choice, source === 'menu');
  window.dispatchEvent(new CustomEvent(LOOK_EVENT, { detail: { ...choice, source } }));
}

/** Roz's quips when the look changes, cycled so they don't repeat back to back. */
const QUIPS = [
  'Ooh, good choice. Style is a mood, and you get to change yours.',
  'Love that. Rules are for people without a stylist.',
  'Trying things on is the fun part. Keep going.',
  "Look at you, taking control of your look. I'm into it.",
  'Change it as often as you like. I do.',
  "There's no wrong answer here, only new outfits.",
  "Bold move. That's my favourite kind.",
  'Expressing yourself looks good on you.',
  "Now we're talking. What you wear is how you say hello.",
  "Confidence is the best accessory. You've got it on.",
];
const QUIP_KEY = 'sf-quip';

export function nextQuip(): string {
  let i = 0;
  try {
    i = Number(localStorage.getItem(QUIP_KEY)) || 0;
    localStorage.setItem(QUIP_KEY, String((i + 1) % QUIPS.length));
  } catch {
    i = Math.floor(Math.random() * QUIPS.length);
  }
  return QUIPS[i % QUIPS.length];
}
