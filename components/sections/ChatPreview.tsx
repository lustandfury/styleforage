import React from 'react';
import { composeMessage } from './GetReadySheet';

type Bubble =
  | { from: 'client' | 'assistant' | 'roz'; text: string }
  | { from: 'roz'; link: true }
  /** A quiet status line, like "Roz joined" */
  | { from: 'status'; text: string };

/**
 * Mirrors what really happens: the client's first text is exactly what the site's three questions compose,
 * her assistant (openly an AI) checks whether she's free, and Roz joins and replies herself, asking only for
 * what they haven't already said (AI helps her behind the scenes; the site explains that in "Your team").
 */
const FIRST_TEXT = composeMessage('Help me get ready for a keynote in March.', { who: 'stage', when: 'month', need: 'occasion' });

const CONVERSATION: Bubble[] = [
  { from: 'client', text: FIRST_TEXT },
  { from: 'status', text: "Roz's assistant checked if she was free · Roz joined" },
  { from: 'roz', text: "Hi, it's Roz! A keynote next month: love it. Is there a piece you already own and love that we should build around?" },
  { from: 'client', text: 'My black boots. Usually a size 6.' },
  { from: 'roz', text: 'Perfect. Your first look is ready: built around your black boots, everything in your size.' },
  { from: 'roz', link: true },
];

/** The pieces in the example first look */
const PIECES = [
  { name: 'Tailored blazer', image: '/images/first-look/blazer.jpg' },
  { name: 'Silk blouse', image: '/images/first-look/blouse.jpg' },
  { name: 'Your boots', image: '/images/first-look/boots.jpg' },
];

/** A rich link preview, like Messages shows: the first look as a shoppable collection */
const CollectionLink: React.FC = () => (
  <span className="block w-[15.5rem] max-w-[85%] overflow-hidden rounded-2xl rounded-bl-md border border-stone-200 bg-white text-left">
    <span className="grid grid-cols-3 gap-px bg-stone-200" aria-hidden>
      {PIECES.map((p) => (
        <span key={p.name} className="relative block aspect-square bg-sand-100">
          <img src={p.image} alt="" loading="lazy" width={150} height={150} className="absolute inset-0 w-full h-full object-cover" />
          <span className="absolute inset-x-0 bottom-0 px-1.5 pb-1 pt-4 bg-gradient-to-t from-black/60 to-transparent text-[9px] leading-tight text-white truncate">
            {p.name}
          </span>
        </span>
      ))}
    </span>
    <span className="block px-3 py-2.5 bg-[#e9e9eb]">
      <span className="block text-[13px] font-semibold text-stone-900 leading-snug">Your first look · Keynote, March 12</span>
      <span className="block text-[11px] text-stone-500 mt-0.5">styleforage.com · 3 pieces · keep what you love</span>
    </span>
  </span>
);

/**
 * An example conversation: what to expect after texting. It plays (bubbles appear one by one) once
 * `play` turns true, i.e. when it scrolls into view, and ends with the first look as a collection link.
 * Reduced motion shows it all at once.
 */
export const ChatPreview: React.FC<{ play?: boolean }> = ({ play = true }) => {
  return (
    <figure
      className="relative w-full max-w-sm mx-auto rounded-[2rem] border border-stone-200 bg-white p-4 md:p-5 shadow-[0_24px_60px_-24px_rgba(28,25,23,0.25)]"
      aria-label="Example conversation with Style Forage"
    >
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-stone-100">
        <img
          src="/images/roz-avatar.jpg"
          alt=""
          aria-hidden="true"
          width={36}
          height={36}
          className="w-9 h-9 rounded-full object-cover bg-sand-200"
        />
        <div className="leading-tight">
          <p className="text-stone-900 text-sm font-medium">Style Forage</p>
          <p className="text-stone-500 text-xs">Roz and her team</p>
        </div>
      </div>
      <ol className="space-y-2.5">
        {CONVERSATION.map((b, i) => {
          if (b.from === 'status') {
            return (
              <li
                key={i}
                className={`text-center text-[11px] text-stone-500 py-1 ${play ? 'chat-pop' : 'opacity-0 motion-reduce:opacity-100'}`}
                style={play ? { animationDelay: `${0.3 + i * 1.1}s` } : undefined}
              >
                {b.text}
              </li>
            );
          }
          const showLabel = b.from !== 'client' && CONVERSATION[i - 1]?.from !== b.from;
          return (
            <li
              key={i}
              className={`flex flex-col ${b.from === 'client' ? 'items-end' : 'items-start'} ${play ? 'chat-pop' : 'opacity-0 motion-reduce:opacity-100'}`}
              style={play ? { animationDelay: `${0.3 + i * 1.1}s` } : undefined}
            >
              {showLabel && (
                <span className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-1 px-1">
                  {b.from === 'roz' ? 'Roz' : 'Style Forage'}
                </span>
              )}
              {'link' in b ? (
                <CollectionLink />
              ) : (
                <span
                  className={`max-w-[85%] px-3.5 py-2 text-sm leading-snug rounded-2xl ${
                    b.from === 'client' ? 'bg-[#2f7ef6] text-white rounded-br-md' : 'bg-[#e9e9eb] text-stone-900 rounded-bl-md'
                  }`}
                >
                  {b.text}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-3 text-center text-[11px] text-stone-500">An example conversation</figcaption>
    </figure>
  );
};
