import React from 'react';
import { RozCrew } from './RozCrew';
import { FoilMark } from './FoilMark';

/**
 * /d's "Behind Style Forage": Roz cut out of her blue-coat street photo and floated right, with the story set in an
 * editorial serif that flows around her outline (CSS shape-outside reads the cut-out's transparency), opening on a
 * drop cap, like a magazine profile.
 */

const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const cut = '/images/roz/roz-blue-coat-cut.webp';

export const BehindStory: React.FC = () => (
  <section id="behind" className="border-t border-stone-200 py-20 md:py-28">
    <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
      <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
      <h2 className="mt-4 text-center font-serif text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] text-stone-900 md:text-[4.25rem]">
        Someone who knows your style.
      </h2>
      {/* The card's mark, in its foil, as the section's ornament: the same hand turns up on the card just below */}
      <div className="mt-6 flex items-center justify-center gap-5" aria-hidden>
        <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#c9aa52]" />
        <FoilMark className="h-[92px] md:h-[104px]" />
        <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#c9aa52]" />
      </div>

      <div className="mt-10 font-serif text-[1.2rem] leading-[1.5] text-stone-800 md:mt-14 md:text-[1.6rem] md:leading-[1.45]">
        <img
          src={cut}
          alt="Roz, the stylist behind Style Forage."
          className="float-right ml-2 h-[440px] w-auto md:h-[560px]"
          style={{
            shapeOutside: `url(${cut})`, shapeImageThreshold: 0.25, shapeMargin: '14px',
          }}
          loading="lazy"
        />
        <p className="first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.2rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-[#9a7228] md:first-letter:text-[5.4rem]">
          Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today.
          The stylist behind it is Roz.
        </p>
        <p className="mt-4">
          She styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she
          looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is honest
          about what works.
        </p>
        <p className="mt-4 italic text-stone-600">
          A small AI crew takes care of the legwork. The decisions stay with Roz.
        </p>
      </div>
      <div className="clear-both pt-2">
        <RozCrew />
      </div>
    </div>
  </section>
);
