import React, { useState } from 'react';
import { HeroPhone } from './HeroPhone';
import { WardrobeSlot, usePreloadWardrobe } from './HeadlineWardrobe';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

/**
 * Hero: light, text-first and mobile-first, and about the outcome (how it works, including the AI,
 * is explained further down in Team). The call to action is a message box: an example request
 * types itself out, and "Get my first look" opens a text conversation. Below it, a phone with an example
 * member thread peeks up from the bottom of the first screen.
 */
export const Hero: React.FC = () => {
  const [leadOccasion, setLeadOccasion] = useState<string | undefined>();
  usePreloadWardrobe();


  return (
    <section
      id="start"
      className="relative overflow-hidden bg-sand-100 pt-28 pb-16 md:pt-32 md:pb-24"
      aria-label="Start"
    >
      {/* Soft paper grain so the cream isn't flat */}
      <div aria-hidden className="absolute inset-0 opacity-[0.35] mix-blend-multiply pointer-events-none hero-paper" />


      <div className="relative container mx-auto px-4">
        <div className="space-y-6 md:space-y-8 max-w-3xl md:mx-auto md:text-center">
          {/* Countdown to the next dress-up moment of the year; that occasion is also the first one the box types */}
          <div className="md:flex md:justify-center">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>

          {/* One style throughout; on wider screens it breaks after "wonder", on phones it wraps evenly */}
          <h1
            className="hero-heading-in font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-balance text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[clamp(4rem,6.2vw,6rem)]"
            style={{ fontWeight: 900 }}
          >
            {/* Clothes slot in between the words (like Mobbin's app icons); the text reads the same without them */}
            Never <WardrobeSlot start={0} openDelay={700} /> wonder
            <br className="hidden md:block" /> what <WardrobeSlot start={4} openDelay={850} phase={0.5} /> to wear again.
          </h1>

          <p className="text-stone-700 text-[17px] md:text-xl md:text-stone-600 md:font-light leading-relaxed max-w-xl md:mx-auto text-pretty">
            A keynote, a new role, clothes that don't fit anymore. Text Style Forage what's coming up, and my team and I will have you ready, all year. We pick the freshest styles, ready to order and sent to your door.
          </p>

          <div className="max-w-xl md:mx-auto md:text-left">
            <HeroComposer leadOccasion={leadOccasion} />
          </div>
        </div>

        {/* A phone with a member's thread, peeking up from the bottom of the first screen (like Alta's hero) */}
        <div className="mt-14 md:mt-20">
          <HeroPhone />
        </div>
      </div>
    </section>
  );
};
