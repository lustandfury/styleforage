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
      className="relative w-full max-w-sm mx-auto rounded-[2rem] border border-sage-700 bg-black/20 backdrop-blur-sm p-4 md:p-5 shadow-2xl"
      aria-label="Example conversation with Style Forage"
    >
      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-sage-800">
        <div className="w-9 h-9 rounded-full bg-[#FDD245] text-stone-900 font-serif font-bold flex items-center justify-center" aria-hidden>
          R
        </div>
        <div className="leading-tight">
          <p className="text-white text-sm font-medium">Roz · Style Forage</p>
          <p className="text-sage-400 text-xs">with Forager, her AI assistant</p>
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
              <span className="text-[10px] uppercase tracking-[0.15em] text-sage-400 mb-1 px-1">
                {b.from === 'roz' ? 'Roz' : 'Forager · AI'}
              </span>
            )}
            <span
              className={`max-w-[85%] px-3.5 py-2 text-sm leading-snug rounded-2xl ${
                b.from === 'client'
                  ? 'bg-[#2f7ef6] text-white rounded-br-md'
                  : b.from === 'roz'
                    ? 'bg-white text-stone-900 rounded-bl-md'
                    : 'bg-sage-800 text-sage-100 rounded-bl-md'
              }`}
            >
              {b.text}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="sr-only">
        A client says they are speaking at a conference. Roz's AI assistant asks what their work involves, and Roz replies
        that she'll send a first look that evening.
      </figcaption>
    </figure>
  );
};
