import React from 'react';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { STEP_TOUCHPOINTS } from './StepTouchpoints';
const STEPS = [
  {
    title: 'Start with what’s coming up',
    body: "A keynote, a new role, a board offsite, a long trip. We start with the moment that brought you here and the wardrobe you already have.",
  },
  {
    title: 'Build your Wardrobe Plan',
    body: 'We map your wardrobe, priorities, and the year ahead. Share the dates that matter, and we can plan well before they arrive.',
  },
  {
    title: 'We stay ahead and follow through',
    body: 'We prepare outfits, source considered additions, and coordinate the details as your calendar and needs evolve.',
  },
];

/** "What to expect" (section 01, right after the hero, whose phone shows the example thread): three steps in a row, each on a card with a folder tab, with a piece of the experience (StepTouchpoints) inside the card under the text. */
export const WhatToExpect: React.FC = () => (
  <section id="what-to-expect" className="bg-sand-50 py-16 md:py-24 scroll-mt-24" aria-labelledby="what-to-expect-title">
    <div className="container mx-auto max-w-[1400px] px-4">
      <EditorialSectionLabel number="01" label="What to expect" className="mb-6 md:mb-8" />
      <h2
        id="what-to-expect-title"
        className="font-serif font-bold text-[2.25rem] leading-[1.1] md:text-5xl md:leading-tight text-stone-900 max-w-xl"
        style={{ fontWeight: 700 }}
      >
        Your wardrobe, managed around your life.
      </h2>
      <ol className="mt-10 md:mt-14 grid gap-6 md:grid-cols-3 md:gap-x-5 md:gap-y-0 lg:gap-x-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col md:grid md:grid-rows-subgrid md:row-span-3">
            {/* Subgrid: tabs, cards and touchpoints line up across the three steps */}
            {/* A folder tab carrying the step number, joined to its card with a soft inward curve */}
            <span className="relative self-start rounded-t-2xl bg-white/70 pl-5 pr-5 pt-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-stone-500">
              Step <span className="font-serif text-sage-600 text-base normal-case tracking-normal align-[-1px]">{i + 1}</span>
              <span
                aria-hidden
                className="step-tab-curve absolute bottom-0 -right-4 w-4 h-4"
              />
            </span>
            {/* The card holds the step text and, below it, a piece of the real experience at this step.
                Nested subgrid: text and example rows line up across the three cards. */}
            <div className="flex-1 flex flex-col md:row-span-2 md:grid md:grid-rows-subgrid md:gap-0 rounded-3xl rounded-tl-none bg-white/70 p-6 md:p-7 shadow-[0_18px_40px_-32px_rgba(28,25,23,0.35)]">
              <div>
                <h3 className="font-medium text-stone-900 text-lg leading-snug">{s.title}</h3>
                <p className="mt-2 text-stone-700 text-base leading-relaxed md:text-stone-600">{s.body}</p>
              </div>
              {(() => {
                const Touchpoint = STEP_TOUCHPOINTS[i];
                return (
                  <FadeInOnScroll delay={i * 120} className="mt-6 self-start w-full">
                    <Touchpoint />
                  </FadeInOnScroll>
                );
              })()}
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
