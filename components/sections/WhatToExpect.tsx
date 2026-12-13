import React, { useEffect, useRef, useState } from 'react';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { ChatPreview } from './ChatPreview';

const STEPS = [
  {
    title: "Text us what's coming up",
    body: "The date, the place, and what it asks of you. I'll ask a couple of quick things to fill in the rest: your size, what you already love.",
  },
  {
    title: 'Get your first look',
    body: "I'll send you a link to pieces I've hand-picked, built around what you own and in your size.",
  },
  {
    title: 'Keep what you love',
    body: "Order straight from the link, or just reply with what's working. Then I'll plan what's next.",
  },
];

/** "What to expect": three steps beside an example conversation that plays once it scrolls into view. */
export const WhatToExpect: React.FC = () => {
  const chatRef = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);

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
            <EditorialSectionLabel number="01" label="What to expect" className="mb-6 md:mb-8" />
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
            <ChatPreview play={play} />
          </div>
        </div>
      </div>
    </section>
  );
};
