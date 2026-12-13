import React from 'react';

interface Bubble {
  from: 'client' | 'assistant' | 'roz';
  text: string;
}

const CONVERSATION: Bubble[] = [
  { from: 'client', text: "I'm speaking at a conference in March. Help?" },
  { from: 'assistant', text: 'Happy to. What does your work ask of you day to day: stage, camera, clients?' },
  { from: 'client', text: 'Stage, then client dinners after.' },
  { from: 'roz', text: "Love it. I'll send you a first look for March 12 tonight, built around your navy suit." },
];

/**
 * An example conversation that plays in on load: shows the service instead of describing it.
 * Bubbles appear one by one (CSS only; skipped for reduced motion).
 */
export const ChatPreview: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const bubbles = compact ? CONVERSATION.filter((_, i) => i !== 2) : CONVERSATION;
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
        {bubbles.map((b, i) => (
          <li
            key={i}
            className={`chat-pop flex flex-col ${b.from === 'client' ? 'items-end' : 'items-start'}`}
            style={{ animationDelay: `${0.6 + i * 0.9}s` }}
          >
            {b.from !== 'client' && (
              <span className="text-[10px] uppercase tracking-[0.15em] text-stone-400 mb-1 px-1">
                {b.from === 'roz' ? 'Roz' : 'Style Forage'}
              </span>
            )}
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
          </li>
        ))}
      </ol>
      <figcaption className="sr-only">
        A client says they are speaking at a conference. Style Forage asks what their work involves, and Roz replies that
        she'll send a first look that evening.
      </figcaption>
    </figure>
  );
};
