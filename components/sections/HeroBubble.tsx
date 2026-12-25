import React, { useEffect, useRef, useState } from 'react';
import { RozAvatar } from '../ui/RozAvatar';
import { ArrowUpRight, CalendarPlus, Package } from 'lucide-react';
import { useReducedMotion } from './year/yearData';
import './year/year.css';

type Piece = { name: string; image: string };

/**
 * The minimalist hero overlay: one text from Roz over the photo, carrying the thing she'd actually send
 * at that point (an invite, a lookbook, an approval, a delivery), not just advice about an outfit.
 * On each change of occasion the message on screen fades out, then she types for a moment, then the next one arrives.
 */
export type BubbleKind = 'Keynote' | 'Trip' | 'New role' | 'Gifts';

const Thumbs: React.FC<{ pieces: Piece[]; className?: string }> = ({ pieces, className = '' }) => (
  <span className={`flex -space-x-2 ${className}`} aria-hidden>
    {pieces.map((p) => (
      <img key={p.image} src={p.image} alt="" width={36} height={36} className="h-9 w-9 rounded-lg border-2 border-white bg-stone-100 object-cover" />
    ))}
  </span>
);

/** What Roz sends, by occasion. Links are illustrations, not live. She names pieces she knows they own; a brand only goes on
 *  something the photo and thumbnails don't show, as those are other makers' */
function content(kind: BubbleKind, men: boolean, pieces: Piece[]): { text: string; attachment: React.ReactNode } {
  switch (kind) {
    case 'Keynote':
      return {
        text: `Keynote in three weeks: I’ve booked the hem on your brown trousers. Bring the ${men ? 'Suitsupply loafers' : 'Vince heels'}.`,
        attachment: (
          <span className="flex items-center gap-3">
            <span className="w-11 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white text-center">
              <span className="block bg-brand py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">Thu</span>
              <span className="block py-0.5 font-serif text-lg font-semibold leading-tight text-stone-900">14</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-stone-900">Fitting with Roz</span>
              <span className="block text-[12px] text-stone-500">4:30 PM<span className="max-[359px]:hidden"> · 45 min</span><span className="max-sm:hidden"> · Queen St W</span></span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-brand">
              <CalendarPlus className="h-3.5 w-3.5" aria-hidden /> Add
            </span>
          </span>
        ),
      };
    case 'Trip':
      return {
        text: 'New York is packed in one carry-on. No Frame jeans this time: the client dinner is dressy.',
        attachment: (
          <span className="flex items-center gap-3">
            <Thumbs pieces={pieces.slice(0, 3)} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-stone-900">{men ? 'New York · 4 outfits' : 'New York · 5 outfits'}</span>
              <span className="block truncate text-[12px] text-stone-500">Your lookbook</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
          </span>
        ),
      };
    case 'New role':
      return {
        text: `Day one: ${men ? 'the grey overcoat and your Theory trousers' : 'the taupe blazer and your Vince loafers'}. Two pieces to add:`,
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
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><Package className="h-4 w-4" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-stone-900">Arriving Monday</span>
                <span className="block text-[12px] text-stone-500">3 parcels · Track delivery</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
            </span>
            <span className="mt-2.5 flex gap-1" aria-hidden>
              {['Ordered', 'Wrapped', 'Shipped', 'Delivered'].map((s, i) => (
                <span key={s} className={`h-1 flex-1 rounded-full ${i < 3 ? 'bg-brand-500' : 'bg-stone-200'}`} />
              ))}
            </span>
          </span>
        ),
      };
  }
}

/** Matches `occasion-exchange-out` in the CSS */
const FADE_OUT_MS = 300;
const TYPING_MS = 900;

export const HeroBubble: React.FC<{ kind: BubbleKind; men: boolean; pieces: Piece[]; occasion: string; className?: string; style?: React.CSSProperties }> = ({
  kind, men, pieces, occasion, className = '', style,
}) => {
  const reduced = useReducedMotion();
  // The occasion whose message is on screen (null while she types). It trails `kind` for the length of the fade out.
  const [showing, setShowing] = useState<BubbleKind | null>(null);
  const shown = reduced ? kind : showing;
  const leaving = shown !== null && shown !== kind;

  useEffect(() => {
    if (reduced) {
      setShowing(kind);
      return;
    }
    if (showing === kind) return; // back to the message that was leaving: it fades back in
    const fade = showing ? FADE_OUT_MS : 0;
    const clear = setTimeout(() => setShowing(null), fade);
    const send = setTimeout(() => setShowing(kind), fade + TYPING_MS);
    return () => {
      clearTimeout(clear);
      clearTimeout(send);
    };
    // Only a new occasion starts the sequence; `showing` changes as part of it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, reduced]);

  // A leaving message keeps what it said: the props already belong to the next occasion
  const latest = useRef({ men, pieces, occasion });
  useEffect(() => {
    if (!leaving) latest.current = { men, pieces, occasion };
  });
  const message = leaving ? latest.current : { men, pieces, occasion };
  const { text, attachment } = content(shown ?? kind, message.men, message.pieces);

  return (
    <div className={`pointer-events-none absolute z-[1] ${className}`} style={style}>
      {shown === null ? (
        <div className="occasion-typing-in inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white/95 px-3 py-2.5 shadow-lg backdrop-blur" aria-hidden>
          <RozAvatar className="h-6 w-6" />
          <span className="year-dots text-stone-500"><i /><i /><i /></span>
        </div>
      ) : (
        <figure key={`${shown}-${message.men}`} aria-hidden={leaving || undefined} className={`${leaving ? 'occasion-exchange-out' : 'occasion-exchange-in'} w-full rounded-2xl rounded-bl-sm bg-white/95 p-3 shadow-lg backdrop-blur`}>
          <figcaption className="sr-only">Sample text from Roz · {message.occasion}</figcaption>
          <div className="flex items-start gap-2.5">
            <RozAvatar className="h-7 w-7" />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-1.5 text-[12px]">
                <span className="font-semibold text-stone-900">Roz</span>
                <span className="text-stone-400">now</span>
              </p>
              <p className="mt-0.5 text-pretty text-[14px] leading-snug text-stone-800">{text}</p>
              <div className="mt-2.5 rounded-xl border border-stone-200 bg-stone-50 p-2.5">{attachment}</div>
            </div>
          </div>
        </figure>
      )}
    </div>
  );
};
