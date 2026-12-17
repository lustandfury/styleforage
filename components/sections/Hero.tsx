import React, { useState } from 'react';
import { HeroOccasions } from './HeroOccasions';
import { WardrobeHeadline } from './HeadlineWardrobe';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

export const Hero: React.FC = () => {
  const [leadOccasion, setLeadOccasion] = useState<string | undefined>();

  return (
    <section
      id="start"
      className="relative overflow-hidden bg-sand-100 pt-28 pb-16 md:pt-32 md:pb-24 lg:pt-36"
      aria-label="Start"
    >
      <div className="relative container mx-auto max-w-[1400px] px-4 [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:items-start lg:gap-10 xl:gap-16">
        <div className="min-w-0 lg:pt-8">
          <div className="mb-4">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>
          <WardrobeHeadline
            className="hero-heading-in w-full font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[5cqw] lg:text-[clamp(3.25rem,5.4cqw,4.75rem)]"
            style={{ fontWeight: 900 }}
            parts={['Your', 'wardrobe', 'handled.']}
          />

          <div className="mt-5 w-full md:w-3/4 lg:w-full text-xl leading-snug text-stone-800">
            <p>Style Forage helps founders and executives dress for keynotes, cameras, boardrooms and work trips. Roz leads the styling, building looks around what you own while her team handles the details.</p>
          </div>
          <div className="mt-6 max-w-2xl">
            <HeroComposer leadOccasion={leadOccasion} stackOnDesktop />
            <p className="mt-3 text-sm text-stone-600">Your first text is free. Roz confirms the plan before you pay.</p>
            <a href="#services" className="mt-2 inline-block text-sm underline underline-offset-4">Explore the Wardrobe Membership</a>
          </div>
        </div>
        <HeroOccasions />
      </div>
    </section>
  );
};
