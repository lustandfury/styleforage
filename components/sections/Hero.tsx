import React, { useState } from 'react';
import { HeroOccasions } from './HeroOccasions';
import { WardrobeHeadline, usePreloadWardrobe } from './HeadlineWardrobe';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

/**
 * Hero: light, text-first and mobile-first, and about the outcome (how it works, including the AI,
 * is explained further down in Team). The call to action is a message box: an example request
 * types itself out, and "Get my first look" opens a text conversation. Below it, a slideshow of occasions,
 * each with the shortlist the team is building for it.
 */
export const Hero: React.FC = () => {
  const [leadOccasion, setLeadOccasion] = useState<string | undefined>();
  usePreloadWardrobe();


  return (
    <section
      id="start"
      className="relative overflow-hidden bg-sand-100 pt-28 pb-16 md:pt-32 md:pb-24 lg:pt-36"
      aria-label="Start"
    >
      {/* Soft paper grain so the cream isn't flat */}
      <div aria-hidden className="absolute inset-0 opacity-[0.35] mix-blend-multiply pointer-events-none hero-paper" />


      <div className="relative container mx-auto px-4 lg:px-10 xl:px-16 lg:grid lg:grid-cols-2 lg:gap-12 xl:gap-16 lg:items-center">
        {/* Desktop: a 50/50 split, words on the left and the occasions slideshow on the right. Tablets and phones stack, centred. */}
        <div className="space-y-6 md:space-y-8 max-w-3xl md:mx-auto md:text-center lg:max-w-none lg:mx-0 lg:text-left">
          {/* Countdown to the next dress-up moment of the year; that occasion is also the first one the box types */}
          <div className="md:flex md:justify-center lg:justify-start">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>

          {/* One style throughout; on wider screens it breaks after "wonder" (the headline runs wider than the text below so line two fits the tile), on phones it breaks into three even lines: Never wonder / what [tile] to / wear again.
              One clothing tile slots in after "what" (like Mobbin's app icons); the text reads the same without them. */}
          <WardrobeHeadline
            className="hero-heading-in md:-mx-40 lg:mx-0 font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-balance text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[clamp(4rem,6.2vw,6rem)] lg:text-[clamp(3.6rem,5vw,5.4rem)]"
            style={{ fontWeight: 900 }}
            parts={['Never', 'wonder', 'br', 'brm', 'what', { slot: 4, openDelay: 1850 }, 'to', 'brm', 'wear', 'again.']}
          />

          <p className="text-stone-700 text-[17px] md:text-xl md:text-stone-600 md:font-light leading-relaxed max-w-xl md:mx-auto lg:mx-0 text-pretty">
            A keynote, a trip, a new role, a gift list. Text Style Forage what's coming up, and my team and I will have you ready, all year. We pick the freshest styles, ready to order and sent to your door.
          </p>

          <div className="max-w-xl md:mx-auto lg:mx-0 md:text-left">
            <HeroComposer leadOccasion={leadOccasion} />
          </div>
        </div>

        {/* One slide per occasion: a photo and the shortlist the team is building for it */}
        <div className="mt-12 md:mt-16 lg:mt-0">
          <HeroOccasions />
        </div>
      </div>
    </section>
  );
};
