import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroOccasions } from './HeroOccasions';
import { WardrobeHeadline } from './HeadlineWardrobe';
import { HeroComposer } from './TextRoz';
import { OccasionCountdown } from './OccasionCountdown';

export const Hero: React.FC = () => {
  const [leadOccasion, setLeadOccasion] = useState<string | undefined>();
  // Preview: /?hero=bubble shows one text from Roz over the photo instead of the full sample thread
  const overlay = new URLSearchParams(useLocation().search).get('hero') === 'bubble' ? 'bubble' : 'thread';

  return (
    <section
      id="start"
      className="relative overflow-hidden bg-sand-100 pt-28 pb-16 md:pt-32 md:pb-24 lg:pt-36"
      aria-label="Start"
    >
      <div className="relative container mx-auto max-w-[1400px] px-4 [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-10 lg:pr-8 xl:gap-16 xl:pr-12">
        <div className="min-w-0 lg:pt-8">
          <div className="mb-4">
            <OccasionCountdown onOccasion={(o) => setLeadOccasion(o.phrase)} />
          </div>
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-sage-600">Private wardrobe management <span aria-hidden="true">|</span> Toronto &amp; Worldwide</p>
          <WardrobeHeadline
            className="hero-heading-in w-full font-serif font-black text-stone-900 leading-[1.02] tracking-tight text-[clamp(2.6rem,12.5vw,4.4rem)] md:text-[5cqw] lg:text-[clamp(3.25rem,5.4cqw,4.75rem)]"
            style={{ fontWeight: 900 }}
            parts={['Your', 'wardrobe', 'handled.']}
          />

          <div className="mt-5 w-full md:w-3/4 lg:w-full text-xl leading-snug text-stone-800">
            <p>Style Forage helps leaders in the spotlight show up with confidence for keynotes, cameras, boardrooms and the moments that matter most.</p>
            <p className="mt-4">Dress to impress, without the stress.</p>
          </div>
          <div className="mt-6 max-w-2xl">
            <HeroComposer leadOccasion={leadOccasion} stackOnDesktop />
            <div className="mt-4 text-sm">
              <p className="font-semibold text-stone-900">Your first text is free.</p>
              <p className="text-stone-600">Roz confirms the plan before you pay.</p>
              <a href="#services" className="mt-3 inline-block font-semibold text-sage-600 hover:underline underline-offset-4">Need more than a one-off event? Explore our Executive Membership <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </div>
        <div className="min-w-0 lg:w-[117.647%] lg:[zoom:0.85]">
          <HeroOccasions overlay={overlay} />
        </div>
      </div>
    </section>
  );
};
