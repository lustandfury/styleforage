import React from 'react';
import { CalendarCheck, Check, MessageCircle, Package, RotateCcw, Ruler, Scissors, Search } from 'lucide-react';

/**
 * The status updates that swirl around the member card on its way in (WardrobeCard's runway): the kind of text a
 * client gets from Style Forage. They orbit the card in 3D as the page scrolls, passing in front of it and behind it,
 * then float up and away before it docks into the panel. Decorative (the stage is aria-hidden) and drawn only with
 * motion allowed, since the stage itself is. Brand blue and gold only.
 */
const UPDATES: { icon: typeof Package; title: string; meta: string; gold?: boolean }[] = [
  { icon: Package, title: 'Coat shipped', meta: 'Camel wool, arrives Friday' },
  { icon: Scissors, title: 'Tailoring ready', meta: 'Navy suit, hemmed' },
  { icon: Check, title: 'You approved $284', meta: 'Two pieces for Monday', gold: true },
  { icon: CalendarCheck, title: 'Outfit planned', meta: 'Board meeting, 9 am' },
  { icon: RotateCcw, title: 'Return done', meta: '$129 back on your card' },
  { icon: Search, title: 'Found them', meta: 'The loafers, back in your size' },
  { icon: Ruler, title: 'Fitting booked', meta: 'Tuesday, 6 pm' },
  { icon: MessageCircle, title: 'Calendar synced', meta: 'Your week is planned', gold: true },
];

/** The chips, drawn into the membership stage beside the flying card; `paintOrbit` places them each frame. */
export const OrbitChips: React.FC = () => (
  <>
    {UPDATES.map(({ icon: Icon, title, meta, gold }) => (
      <div key={title} className="status-chip">
        <span className={`status-chip-icon ${gold ? 'gold' : ''}`}><Icon aria-hidden /></span>
        <span className="min-w-0">
          <span className="status-chip-title">{title}</span>
          <span className="status-chip-meta">{meta}</span>
        </span>
      </div>
    ))}
  </>
);

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const TURN = Math.PI * 2;

/**
 * Place the chips for the card's entrance progress `p` (0–1). `x`, `y`: the card's offset from the screen's centre;
 * `width`: the card's width. Each chip keeps its own seat on a tilted ring (an angle and a height), the ring turns
 * about one and a quarter times over the entrance, and from about halfway each chip in turn lifts, widens its orbit
 * and fades, so they are gone before the card docks (from 0.76).
 */
export function paintOrbit(chips: HTMLElement[], p: number, x: number, y: number, width: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const n = chips.length;
  const chipWidth = chips[0]?.offsetWidth ?? 200;
  const cardHeight = width * 0.63;
  // Wide enough to clear the card's sides on a laptop; on a phone the ring stays on screen and crosses the card
  const radius = Math.min(width * 0.5 + chipWidth * 0.45, vw / 2 - chipWidth * 0.4);
  const spin = p * TURN * 1.25;
  for (let i = 0; i < n; i++) {
    const chip = chips[i];
    const appear = smooth(0.02 + i * 0.012, 0.16 + i * 0.012, p);
    const away = smooth(0.42 + i * 0.03, 0.66 + i * 0.03, p);
    const visible = appear * (1 - away);
    if (visible <= 0.001) {
      chip.style.opacity = '0';
      continue;
    }
    const angle = (i / n) * TURN + spin;
    const depth = Math.cos(angle); // 1: nearest the viewer, -1: behind the card
    // Spirals out as it appears, and wider again as it floats away
    const r = radius * (0.55 + 0.45 * appear) * (1 + 0.5 * away);
    // Each chip's height on the ring: spread above, across and below the card, tilted with the turn
    const seat = ((i * 0.618) % 1) - 0.5;
    const cx = x + Math.sin(angle) * r;
    const cy = y + seat * (cardHeight + chipWidth * 0.5) + depth * cardHeight * 0.12 - away * vh * 0.75;
    const scale = (0.8 + 0.2 * (depth + 1) / 2) * (0.9 + 0.1 * appear);
    chip.style.zIndex = depth > 0 ? '2' : '0';
    chip.style.opacity = String(visible * (0.55 + 0.45 * (depth + 1) / 2));
    chip.style.transform =
      `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%) perspective(900px) rotateY(${-Math.sin(angle) * 32}deg) scale(${scale})`;
  }
}
