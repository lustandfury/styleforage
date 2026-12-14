import React, { useEffect, useRef, useState } from 'react';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { ChatPreview, EXAMPLES, type ExampleId } from './ChatPreview';

const STEPS = [
  {
    title: 'Start with a quick chat',
    body: "Text us, and I'll get to know you: your sizes, what you already love, and what's ahead this year. Your first look comes out of that chat.",
  },
  {
    title: 'Text whenever something comes up',
    body: 'A keynote, a trip, a new role. Because I already know you and your wardrobe, one text is enough.',
  },
  {
    title: 'Get your look, keep what you love',
    body: "I send a link to hand-picked pieces that work with what you own. Order straight from it, or just reply with what's working.",
  },
];

/** "What to expect": three steps beside an example conversation with a member that plays once it scrolls into view. */
export const WhatToExpect: React.FC = () => {
  const chatRef = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);
  const [example, setExample] = useState<ExampleId>('keynote');

  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlay(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="what-to-expect" className="bg-sand-50 py-16 md:py-28 scroll-mt-24" aria-labelledby="what-to-expect-title">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div>
            <EditorialSectionLabel number="02" label="What to expect" className="mb-6 md:mb-8" />
            <h2
              id="what-to-expect-title"
              className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight text-stone-900 max-w-md"
              style={{ fontWeight: 700 }}
            >
              One text, and it's handled.
            </h2>
            <ol className="mt-8 md:mt-10 space-y-6 md:space-y-8 max-w-md">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="font-serif text-sage-600 text-xl leading-none pt-1 w-6 flex-shrink-0" aria-hidden>
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-medium text-stone-900 text-lg leading-snug">{s.title}</h3>
                    <p className="mt-1 text-stone-700 text-base leading-relaxed md:text-stone-600">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div ref={chatRef}>
            {/* Two example threads: an event (the Spotlight) and a trip (the Road Warrior). Switching replays it. */}
            <div className="flex justify-center gap-2 mb-4" role="group" aria-label="Example conversations">
              {(Object.keys(EXAMPLES) as ExampleId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={example === id}
                  onClick={() => setExample(id)}
                  className={`rounded-full border-2 px-4 py-1.5 min-h-[36px] text-sm transition-colors cursor-pointer ${
                    example === id ? 'border-stone-900 bg-white text-stone-900' : 'border-transparent bg-stone-100 text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {EXAMPLES[id].label}
                </button>
              ))}
            </div>
            <ChatPreview key={example} play={play} example={example} />
          </div>
        </div>
      </div>
    </section>
  );
};
