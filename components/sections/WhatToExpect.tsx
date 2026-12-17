import React from 'react';
import { EditorialSectionLabel } from '../EditorialSectionLabel';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { useCollectAndSpread } from '../useCollectAndSpread';
import { STEP_TOUCHPOINTS } from './StepTouchpoints';
const STEPS = [
  { title: 'We plan around your calendar', body: 'We get to know your style and what’s coming up, then plan outfits that look amazing on you and suit the occasion.' },
  { title: 'We put each look together', body: 'We start with pieces you own and text you the complete look, with options and prices for anything missing.' },
  { title: 'Concierge handles the details', body: 'Once you approve the look by text, we coordinate orders, returns and alterations in the same thread.' },
];

/** "What to expect" (section 01, right after the hero, whose phone shows the example thread): three steps in a row, each on a card with a folder tab, with a piece of the experience (StepTouchpoints) inside the card under the text. */
export const WhatToExpect: React.FC = () => {
  const listRef = useCollectAndSpread<HTMLOListElement>();

  return (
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
        <ol ref={listRef} className="relative mt-10 md:mt-14 grid gap-6 md:grid-cols-3 md:gap-x-5 md:gap-y-0 lg:gap-x-6">
          {STEPS.map((s, i) => (
            <li key={s.title} data-spread-card className="step-card relative flex flex-col md:grid md:grid-rows-subgrid md:row-span-3">
              {/* Subgrid: tabs, cards and touchpoints line up across the three steps */}
              {/* A folder tab carrying the step number, joined to its card with a soft inward curve */}
              <span className="step-card-tab relative z-[1] inline-flex w-fit self-start items-baseline gap-2 whitespace-nowrap rounded-t-2xl border border-b-0 pl-5 pr-5 pt-2.5 pb-1.5 text-[11px] font-semibold uppercase leading-none tracking-[0.16em] text-stone-700">
                <span>Step</span>
                <span className="font-serif text-stone-900 text-base font-bold normal-case leading-none tracking-normal">{i + 1}</span>
                <span
                  aria-hidden
                  className="step-tab-curve absolute bottom-0 -right-4 w-4 h-4"
                />
              </span>
              {/* The card holds the step text and, below it, a piece of the real experience at this step.
                  Nested subgrid: text and example rows line up across the three cards. */}
              <div className="step-card-body flex-1 flex flex-col md:row-span-2 md:grid md:grid-rows-subgrid md:gap-0 rounded-3xl rounded-tl-none border p-6 md:p-7 shadow-[0_18px_40px_-32px_rgba(28,25,23,0.35)]">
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
};
