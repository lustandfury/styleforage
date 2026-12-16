import React, { useState } from 'react';
import { HeroOccasions } from './HeroOccasions';
import { WardrobeHeadline, usePreloadWardrobe } from './HeadlineWardrobe';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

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


      <div className="relative container mx-auto max-w-[1400px] px-4 [container-type:inline-size]">
          <div className="mb-4">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>
          <WardrobeHeadline
            className="hero-heading-in w-full font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[5cqw]"
            style={{ fontWeight: 900 }}
            parts={['Never', 'wonder', 'what', { slot: 4, openDelay: 1850 }, 'to', 'wear', 'again.']}
          />

          <div className="mt-5 w-full text-xl md:text-2xl leading-snug text-stone-800">
            <p className="font-normal">
              A keynote, a trip, a new role, a gift list, we’ve got you covered.
            </p>
            <p className="mt-2 font-normal">
              Text Style Forage what’s coming up, and my team and I will have you ready, all year.
            </p>
            <p className="mt-5 font-medium">
              Text Style Forage and get your first styling idea free!
            </p>
          </div>

          <HeroOccasions>
            <HeroComposer leadOccasion={leadOccasion} />
          </HeroOccasions>
      </div>
    </section>
  );
};
