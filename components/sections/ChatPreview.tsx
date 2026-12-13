import React from 'react';

type Bubble =
  | { from: 'client' | 'assistant' | 'roz'; text: string }
  | { from: 'roz'; link: true };

const CONVERSATION: Bubble[] = [
  { from: 'client', text: "Hi! Help me get ready for a keynote in March. I'm on stage, then client dinners after." },
  { from: 'assistant', text: 'Happy to. What size do you usually wear, and is there anything you love and want to wear again?' },
  { from: 'client', text: 'Usually a 6. I love my navy suit.' },
  { from: 'roz', text: "Perfect. Your first look is ready: built around the navy suit, everything in your size." },
  { from: 'roz', link: true },
];

/** The pieces in the example first look (colour swatches rather than product photos) */
const PIECES = [
  { name: 'Navy suit', note: 'yours', color: '#1f2a44' },
  { name: 'Silk shell', note: 'ivory', color: '#efe7da' },
  { name: 'Block heel', note: 'cognac', color: '#8a4b2a' },
  { name: 'Gold hoops', note: 'small', color: '#c9a24a' },
];

/** A rich link preview, like Messages shows: the first look as a shoppable collection */
const CollectionLink: React.FC = () => (
  <span className="block w-[15.5rem] max-w-[85%] overflow-hidden rounded-2xl rounded-bl-md border border-stone-200 bg-white text-left">
    <span className="grid grid-cols-4 gap-px bg-stone-200" aria-hidden>
      {PIECES.map((p) => (
        <span key={p.name} className="flex flex-col justify-end h-20 p-1.5 bg-sand-50">
          <span className="block h-11 w-full rounded-md" style={{ background: p.color }} />
          <span className="mt-1 text-[9px] leading-tight text-stone-600 truncate">{p.name}</span>
        </span>
      ))}
    </span>
    <span className="block px-3 py-2.5 bg-stone-100">
      <span className="block text-[13px] font-semibold text-stone-900 leading-snug">Your first look · Keynote, March 12</span>
      <span className="block text-[11px] text-stone-500 mt-0.5">styleforage.com · 4 pieces · keep what you love</span>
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
          const showLabel = b.from !== 'client' && CONVERSATION[i - 1]?.from !== b.from;
          return (
            <li
              key={i}
              className={`flex flex-col ${b.from === 'client' ? 'items-end' : 'items-start'} ${play ? 'chat-pop' : 'opacity-0 motion-reduce:opacity-100'}`}
              style={play ? { animationDelay: `${0.3 + i * 1.1}s` } : undefined}
            >
              {showLabel && (
                <span className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-1 px-1">
                  {b.from === 'roz' ? 'Roz' : 'Style Forage assistant'}
                </span>
              )}
              {'link' in b ? (
                <CollectionLink />
              ) : (
                <span
                  className={`max-w-[85%] px-3.5 py-2 text-sm leading-snug rounded-2xl ${
                    b.from === 'client'
                      ? 'bg-[#2f7ef6] text-white rounded-br-md'
                      : b.from === 'roz'
                        ? 'bg-sage-100 text-stone-900 rounded-bl-md'
                        : 'bg-stone-100 text-stone-800 rounded-bl-md'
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
