import React from 'react';
import { RozCrew } from './RozCrew';

/**
 * Layouts for /d's "Behind Style Forage" section, with Roz's own photos, to choose between: ?behind=a…e on /d
 * (no parameter: the current layout). Same copy in each. Delete the losers once one is chosen.
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.25rem] leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600';

const COAT = '/images/roz/roz-blue-coat.webp';
const MIRROR = '/images/roz/roz-mirror.webp';
const MIRROR_CUT = '/images/roz/roz-mirror-cut.webp';
const COAT_CUT = '/images/roz/roz-blue-coat-cut.webp';
const ALT = 'Roz, the stylist behind Style Forage.';

const Copy: React.FC<{ className?: string; crew?: boolean }> = ({ className = '', crew = true }) => (
  <div className={className}>
    <p className={eyebrow}>Behind Style Forage</p>
    <h2 className={`${h2} mt-4`}>Someone who knows your style.</h2>
    <div className={`${lede} mt-6 max-w-[52ch] space-y-4`}>
      <p>
        Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today.
        The stylist behind it is Roz. She styled for national magazines, wrote for luxury fashion titles and ran PR for
        lifestyle brands, and now looks after a small circle of clients. She learns what suits you, remembers what’s
        coming up, and is honest about what works.
      </p>
      <p>A small AI crew takes care of the legwork. The decisions stay with Roz.</p>
    </div>
    {crew && <RozCrew />}
  </div>
);

/** A · Full bleed: the street photo runs to the edge of the page (the right half on desktop) and fades into the copy. */
export const BehindFullBleed: React.FC = () => (
  <section className="relative overflow-hidden border-t border-stone-200 bg-white">
    <div className="relative h-[78vh] min-h-[520px] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[52%]">
      <img src={COAT} alt={ALT} className="h-full w-full object-cover object-[50%_30%]" loading="lazy" />
      <span className="absolute inset-0 bg-gradient-to-t from-white via-white/0 via-30% md:bg-gradient-to-r md:from-white md:via-white/0 md:via-20%" aria-hidden />
    </div>
    <div className={`${wrap} relative -mt-12 pb-20 md:mt-0 md:flex md:min-h-[88vh] md:items-center md:py-28`}>
      <Copy className="md:max-w-[min(34rem,44vw)]" />
    </div>
  </section>
);

/** B · Cut out: Roz on a solid colour field, with her name set large behind her like a magazine cover. */
export const BehindCutout: React.FC = () => (
  <section className="border-t border-stone-200 py-20 md:py-28">
    <div className={`${wrap} grid items-center gap-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16`}>
      <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-[24px] bg-gradient-to-b from-[#efe4d8] to-[#e4d3c2]">
        <span
          className="absolute left-[6%] top-[4%] font-serif text-[9rem] font-semibold leading-none tracking-[-0.04em] text-white/70 md:text-[11rem]"
          aria-hidden
        >
          Roz
        </span>
        <img src={MIRROR_CUT} alt={ALT} className="absolute bottom-0 right-0 h-[94%] w-auto drop-shadow-[0_20px_30px_rgba(60,40,20,0.25)]" loading="lazy" />
        <span className="absolute bottom-4 left-4 rounded-full bg-white/80 px-3 py-1 text-[12px] font-semibold text-stone-700 backdrop-blur">Founder &amp; stylist</span>
      </div>
      <Copy />
    </div>
  </section>
);

/** C · Diptych: both photos side by side, staggered, captioned like a lookbook spread. */
export const BehindDiptych: React.FC = () => (
  <section className="border-t border-stone-200 py-20 md:py-28">
    <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16`}>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <figure className="pt-10 sm:pt-16">
          <img src={COAT} alt={ALT} className="aspect-[9/16] w-full rounded-[18px] object-cover" loading="lazy" />
          <figcaption className="mt-2 text-[12px] text-stone-500">Off duty</figcaption>
        </figure>
        <figure>
          <img src={MIRROR} alt="" className="aspect-[9/16] w-full rounded-[18px] object-cover" loading="lazy" />
          <figcaption className="mt-2 text-[12px] text-stone-500">A Tuesday, getting dressed</figcaption>
        </figure>
      </div>
      <Copy />
    </div>
  </section>
);

/** D · Editorial: one tall photo with a large pull quote, then the story from blog to today. */
export const BehindEditorial: React.FC = () => (
  <section className="border-t border-stone-200 py-20 md:py-28">
    <div className={`${wrap} grid gap-12 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
      <img src={MIRROR} alt={ALT} className="mx-auto aspect-[9/16] w-full max-w-[340px] rounded-[20px] object-cover md:max-w-none" loading="lazy" />
      <div className="md:pt-6">
        <p className={eyebrow}>Behind Style Forage</p>
        <blockquote className="mt-5 border-l-2 border-[#c9ab72] pl-5 font-serif text-[1.9rem] italic leading-[1.2] text-stone-900 md:text-[2.6rem]">
          It started as a blog. It grew into the way a small circle of people get dressed.
        </blockquote>
        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-stone-200 py-6">
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9a7228]">Then</dt>
            <dd className="mt-1 text-[15px] text-stone-700">A style blog, more than a decade ago</dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9a7228]">Now</dt>
            <dd className="mt-1 text-[15px] text-stone-700">Wardrobes kept for a small circle of clients</dd>
          </div>
        </dl>
        <p className={`${lede} mt-8 max-w-[52ch]`}>
          The stylist behind it is Roz. She styled for national magazines, wrote for luxury fashion titles and ran PR
          for lifestyle brands. She learns what suits you, remembers what’s coming up, and is honest about what works.
          A small AI crew takes care of the legwork. The decisions stay with Roz.
        </p>
        <RozCrew />
      </div>
    </div>
  </section>
);

/** E · Layered: Roz cut out on a soft platinum panel, with the street photo laid over its corner like a print. */
export const BehindLayered: React.FC = () => (
  <section className="border-t border-stone-200 py-20 md:py-28">
    <div className={`${wrap} grid items-center gap-14 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16`}>
      <div className="relative mx-auto aspect-square w-full max-w-[480px]">
        <div className="absolute inset-y-[4%] left-[18%] right-0 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#eef1f4] to-[#dde3e8]">
          <img src={MIRROR_CUT} alt={ALT} className="absolute bottom-0 right-0 h-[96%] w-auto drop-shadow-[0_24px_30px_rgba(28,25,23,0.3)]" loading="lazy" />
        </div>
        <img
          src={COAT}
          alt=""
          className="absolute bottom-[10%] left-0 w-[40%] -rotate-[4deg] rounded-[14px] border-[6px] border-white object-cover shadow-[0_24px_40px_-20px_rgba(28,25,23,0.45)]"
          style={{ aspectRatio: '9 / 14' }}
          loading="lazy"
        />
      </div>
      <Copy />
    </div>
  </section>
);

/** F · Wrap: Roz cut out and floated, with the story set in an editorial serif that flows around her outline
 *  (CSS shape-outside reads the cut-out's transparency), opening on a drop cap, like a magazine profile. */
const Wrap: React.FC<{ coat?: boolean }> = ({ coat = false }) => {
  const cut = coat ? COAT_CUT : MIRROR_CUT;
  return (
  <section className="border-t border-stone-200 py-20 md:py-28">
    <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
      <p className={`${eyebrow} text-center`}>Behind Style Forage</p>
      <h2 className="mt-4 text-center font-serif text-[2.6rem] font-semibold leading-[1] tracking-[-0.02em] text-stone-900 md:text-[4.25rem]">
        Someone who knows your style.
      </h2>
      <div className="mx-auto mt-4 h-px w-16 bg-[#c9ab72]" aria-hidden />

      <div className="mt-10 font-serif text-[1.2rem] leading-[1.5] text-stone-800 md:mt-14 md:text-[1.6rem] md:leading-[1.45]">
        <img
          src={cut}
          alt={ALT}
          className="float-right ml-2 h-[440px] w-auto md:h-[560px]"
          style={{
            shapeOutside: `url(${cut})`, shapeImageThreshold: 0.25, shapeMargin: '14px',
            // The mirror photo cropped her arm with a straight edge: let it fade out rather than stop
            ...(coat ? {} : { WebkitMaskImage: 'linear-gradient(to left, transparent, #000 12%)', maskImage: 'linear-gradient(to left, transparent, #000 12%)' }),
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
};
export const BehindWrap: React.FC = () => <Wrap />;
/** G · Wrap, with the blue-coat street photo cut out instead. */
export const BehindWrapCoat: React.FC = () => <Wrap coat />;

export const BEHIND_OPTIONS = { a: BehindFullBleed, b: BehindCutout, c: BehindDiptych, d: BehindEditorial, e: BehindLayered, f: BehindWrap, g: BehindWrapCoat } as const;
export type BehindOption = keyof typeof BEHIND_OPTIONS;
export const BEHIND_LABELS: Record<BehindOption | 'now', string> = {
  now: 'Now', a: 'A · Full bleed', b: 'B · Cut-out', c: 'C · Diptych', d: 'D · Editorial', e: 'E · Layered', f: 'F · Wrap', g: 'G · Wrap, coat',
};
