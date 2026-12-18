import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarPlus, Package } from 'lucide-react';
import { useReducedMotion } from './year/yearData';
import './year/year.css';

type Piece = { name: string; image: string };

/**
 * The minimalist hero overlay: one text from Roz over the photo, carrying the thing she'd actually send
 * at that point (an invite, a lookbook, an approval, a delivery), not just advice about an outfit.
 * Each change of occasion shows her typing first, then the message.
 */
export type BubbleKind = 'Keynote' | 'Trip' | 'New role' | 'Gifts';

const Thumbs: React.FC<{ pieces: Piece[]; className?: string }> = ({ pieces, className = '' }) => (
  <span className={`flex -space-x-2 ${className}`} aria-hidden>
    {pieces.map((p) => (
      <img key={p.image} src={p.image} alt="" width={36} height={36} className="h-9 w-9 rounded-lg border-2 border-white bg-stone-100 object-cover" />
    ))}
  </span>
);

/** What Roz sends, by occasion. Links are illustrations, not live. */
function content(kind: BubbleKind, men: boolean, pieces: Piece[]): { text: string; attachment: React.ReactNode } {
  switch (kind) {
    case 'Keynote':
      return {
        text: 'Your keynote is three weeks out. I’ve booked your fitting for the blazer.',
        attachment: (
          <span className="flex items-center gap-3">
            <span className="w-11 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white text-center">
              <span className="block bg-brand py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">Thu</span>
              <span className="block py-0.5 font-serif text-lg font-semibold leading-tight text-stone-900">14</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-stone-900">Fitting with Roz</span>
              <span className="block text-[12px] text-stone-500">4:30 pm · 45 min · Queen St W</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-brand">
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden /> Add
            </span>
          </span>
        ),
      };
    case 'Trip':
      return {
        text: men ? 'Your city trip is packed: two days, one carry-on.' : 'Your weekend is packed: pool, lunch and dinner, one carry-on.',
        attachment: (
          <span className="flex items-center gap-3">
            <Thumbs pieces={pieces.slice(0, 3)} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-stone-900">{men ? 'City trip · 4 looks' : 'Resort weekend · 6 looks'}</span>
              <span className="block text-[12px] text-stone-500">styleforage.com/lookbook</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
          </span>
        ),
      };
    case 'New role':
      return {
        text: men ? 'Your first-day look starts with the overcoat you own. Two pieces to add:' : 'Your first-day look starts with the suit you own. Two pieces to add:',
        attachment: (
          <span className="flex items-center gap-3">
            <Thumbs pieces={pieces.slice(1, 3)} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-stone-900">$284 total</span>
              <span className="block text-[12px] text-stone-500">Arrives Friday</span>
            </span>
            <span className="shrink-0 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-800">Reply YES</span>
          </span>
        ),
      };
    case 'Gifts':
      return {
        text: 'All three gifts are wrapped and on their way, with your cards inside.',
        attachment: (
          <span className="block">
            <span className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sage-50 text-sage-700"><Package className="h-4 w-4" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-stone-900">Arriving Monday</span>
                <span className="block text-[12px] text-stone-500">3 parcels · Track delivery</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
            </span>
            <span className="mt-2.5 flex gap-1" aria-hidden>
              {['Ordered', 'Wrapped', 'Shipped', 'Delivered'].map((s, i) => (
                <span key={s} className={`h-1 flex-1 rounded-full ${i < 3 ? 'bg-sage-500' : 'bg-stone-200'}`} />
              ))}
            </span>
          </span>
        ),
      };
  }
}

export const HeroBubble: React.FC<{ kind: BubbleKind; men: boolean; pieces: Piece[]; occasion: string; className?: string; style?: React.CSSProperties }> = ({
  kind, men, pieces, occasion, className = '', style,
}) => {
  const reduced = useReducedMotion();
  const [typing, setTyping] = useState(!reduced);

  // Roz "types" for a moment each time the occasion changes
  useEffect(() => {
    if (reduced) {
      setTyping(false);
      return;
    }
    setTyping(true);
    const t = setTimeout(() => setTyping(false), 900);
    return () => clearTimeout(t);
  }, [kind, reduced]);

  const { text, attachment } = content(kind, men, pieces);

  return (
    <div className={`pointer-events-none absolute z-[1] ${className}`} style={style}>
      {typing ? (
        <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur" aria-hidden>
          <img src="/images/roz-avatar.jpg" alt="" className="h-6 w-6 rounded-full object-cover" />
          <span className="year-dots text-stone-500"><i /><i /><i /></span>
        </div>
      ) : (
        <figure key={kind} className="occasion-exchange-in w-full rounded-2xl rounded-bl-sm bg-white/95 p-3 shadow-lg backdrop-blur">
          <figcaption className="sr-only">Sample text from Roz · {occasion}</figcaption>
          <div className="flex items-start gap-2.5">
            <img src="/images/roz-avatar.jpg" alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-1.5 text-[12px]">
                <span className="font-semibold text-stone-900">Roz</span>
                <span className="text-stone-400">now</span>
              </p>
              <p className="mt-0.5 text-[14px] leading-snug text-stone-800">{text}</p>
              <div className="mt-2.5 rounded-xl border border-stone-200 bg-stone-50 p-2.5">{attachment}</div>
            </div>
          </div>
        </figure>
      )}
    </div>
  );
};
