/**
 * The visitor's chosen look: three looks Roz put together, each with its own base colours, headline font
 * and statement colour (the accent). The visitor picks the look; the statement colour comes with it, decided
 * in advance (Dec 14: no separate colour picker). Applied as data attributes on <html>; the CSS in index.css
 * re-dresses the whole site from them. Saved in the browser, so the welcome is only shown once.
 * Classic is light and calm; The living room is warm and funky (70s colour, sticker cards, arches);
 * The editorial is the dark mode.
 */

export type LookId = 'classic' | 'living' | 'editorial';
export type AccentId = 'cobalt' | 'copper' | 'emerald' | 'red' | 'tangerine';

export interface Look {
  id: LookId;
  name: string;
  /** Roz's one-liner on the picker */
  line: string;
  /** Roz's take once it's picked */
  take: string;
  /** The look's statement colour, fixed: visitors don't choose it */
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
    line: 'Colour, pattern and a little funk.',
    take: "You're not afraid of colour, or a little fun. My edit: one neutral underneath, so the colour gets the attention.",
    accent: 'tangerine',
    preview: { bg: '#FFC9AE', ink: '#2B1638', font: "'Fraunces', serif", dots: ['#E2552B', '#F2B43C'] },
  },
  {
    id: 'editorial',
    name: 'The editorial',
    line: 'After dark. Black, sharp and a flash of copper.',
    take: 'You like it dark and sharp. My edit: one warm metal, copper or gold, so it never looks severe.',
    accent: 'copper',
    preview: { bg: '#121212', ink: '#F3F0EB', font: "'DM Serif Display', serif", dots: ['#F3F0EB', '#E2854A'] },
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
  { id: 'copper', piece: 'A copper silk shirt', color: '#E2854A' },
  { id: 'emerald', piece: 'Emerald velvet', color: '#1F6B4A' },
  { id: 'red', piece: 'A red Fair Isle knit', color: '#C8202B' },
  { id: 'tangerine', piece: 'A tangerine maxi', color: '#E2552B' },
];

export interface LookChoice {
  look: LookId;
  accent: AccentId;
}

const KEY = 'sf-look';
export const LOOK_EVENT = 'sf-look-change';

/** A look with its fixed statement colour */
export function withAccent(look: LookId): LookChoice {
  return { look, accent: lookById(look).accent };
}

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
    const parsed = JSON.parse(raw) as Partial<LookChoice>;
    // The statement colour always comes from the look (older saves may hold a colour the visitor picked)
    if (parsed.look && LOOKS.some((l) => l.id === parsed.look)) return withAccent(parsed.look);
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
export function chooseLook(picked: LookChoice | LookId, source: 'welcome' | 'menu'): void {
  const choice = withAccent(typeof picked === 'string' ? picked : picked.look);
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
