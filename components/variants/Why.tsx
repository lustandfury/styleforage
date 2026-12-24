import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { srcSetFor } from '../../utils/srcSet';
import { upcomingDay } from '../../utils/upcomingDay';
import { useReducedMotion } from '../sections/year/yearData';
import { eyebrow, h2, lede } from './SiteChrome';

/** The problem's stakes, as moments the reader will recognise: state the pain, never a judgment of them */
const MOMENTS = [
  { when: 'A new role', what: 'You got the job. Your closet is still dressed for the last one.' },
  { when: 'On camera', what: 'The photos will be online for years, and you picked the outfit that morning.' },
  { when: 'On the road', what: 'Three cities, two client dinners, one carry-on.' },
];

/** How it works: each step is then shown in full by its own section (FirstCall, CheckIn, OnACall in VariantD) */
const STEPS = [
  { title: 'Roz gets to know you', body: 'A call about your work and what’s coming up, then a look through your closet, in person if she can and by photo if not.' },
  { title: 'Your month gets planned', body: 'Connect your calendar once. Each month you hear what to wear to each date, and you say yes or no.' },
  { title: 'The big days get a call', body: 'For a pitch or a panel, you go through your options with Roz on video.' },
];

const RAIL = '/images/closet/packed-rail.webp';
const ROZ = '/images/closet/roz-closet.webp';

// The photo runs to the edge of the screen; the words keep to `wrap`'s left or right edge at every width.
// 100% is the text column (55% of the page), so 100% / 0.55 is the page.
const TEXT = 'px-5 pb-20 pt-12 sm:px-8 md:pb-28 md:pt-16 lg:pt-28';
const TEXT_LEFT = `${TEXT} lg:pr-14 xl:pr-[4.5rem] lg:pl-[calc(2.5rem+max(0px,(100%/0.55-1200px)/2))] xl:pl-[calc(2.5rem+max(0px,(100%/0.55-1360px)/2))] 2xl:pl-[calc(3rem+max(0px,(100%/0.55-1440px)/2))]`;
const TEXT_RIGHT = `${TEXT} lg:pl-14 xl:pl-[4.5rem] lg:pr-[calc(2.5rem+max(0px,(100%/0.55-1200px)/2))] xl:pr-[calc(2.5rem+max(0px,(100%/0.55-1360px)/2))] 2xl:pr-[calc(3rem+max(0px,(100%/0.55-1440px)/2))]`;
const heading = `${h2} mt-4 text-balance xl:text-[4.5rem] xl:leading-[1.02]`;

/** Black and white until it is well on the screen, then colour, once. Already on screen, or reduced motion: just colour. */
function useColourOnArrival(ref: React.RefObject<HTMLElement | null>): boolean {
  const reduced = useReducedMotion();
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || el.getBoundingClientRect().top < window.innerHeight) return;
    setWaiting(true);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setWaiting(false);
      io.disconnect();
    }, { rootMargin: '0px 0px -40% 0px' });
    io.observe(el);
    return () => {
      io.disconnect();
      setWaiting(false);
    };
  }, [reduced, ref]);
  return !waiting;
}

/**
 * The problem first, then what Style Forage is: the reader needs both before the demos make sense (Dec 23 feedback).
 * Both headings name the same day (utils/upcomingDay.ts): it "still isn't sorted", then with Style Forage it is.
 * Two facing photos carry the turn: a packed rail in black and white, then Roz in a full closet, in colour.
 */
export const Why: React.FC = () => {
  const [day] = useState(() => upcomingDay());
  const rozRef = useRef<HTMLImageElement>(null);
  const inColour = useColourOnArrival(rozRef);
  return (
    <>
      <section className="border-t border-stone-200 bg-sand-50 lg:grid lg:grid-cols-[55%_45%]">
        <div className="relative aspect-[8/9] sm:aspect-[3/2] lg:order-2 lg:aspect-auto">
          <img
            src={RAIL}
            srcSet={srcSetFor(RAIL)}
            sizes="(min-width: 1024px) 68rem, 108vw"
            width={1200}
            height={1280}
            alt="A hand going through a packed rail of striped shirts, in black and white"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[40%_40%]"
          />
        </div>
        <div className={TEXT_LEFT}>
          <p className={eyebrow}>Before a big day</p>
          <h2 className={heading}>A full closet, and nothing to wear on {day}.</h2>
          <p className={`${lede} mt-5 max-w-[48ch] text-pretty`}>
            {day} has been on your calendar for months. The deck is done, the flights are booked, and what to wear still isn’t sorted.
          </p>
          <dl className="mt-9 divide-y divide-stone-300 border-y border-stone-300 lg:mt-12">
            {MOMENTS.map((m) => (
              <div key={m.when} className="grid gap-2 py-[1.375rem] sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline sm:gap-6">
                <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">{m.when}</dt>
                <dd className="text-balance font-serif text-[1.5rem] font-semibold leading-[1.22] text-stone-900 xl:text-[1.6875rem]">{m.what}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-[44ch] text-pretty font-serif text-[1.5625rem] font-medium leading-[1.3] text-stone-900 lg:mt-11 xl:text-[1.875rem]">
            Shopping on its own won’t fix it. You get more clothes, and the same question next week. What fixes it is someone who knows your closet and your calendar, deciding ahead of time.
          </p>
        </div>
      </section>

      <section className="bg-white lg:grid lg:grid-cols-[45%_55%]">
        <div className="relative aspect-[3/4] sm:aspect-[5/4] lg:aspect-auto">
          <img
            ref={rozRef}
            src={ROZ}
            srcSet={srcSetFor(ROZ)}
            sizes="(min-width: 1024px) 58rem, 100vw"
            width={1400}
            height={1886}
            alt="Roz going through a full closet, holding up a dark top"
            loading="lazy"
            decoding="async"
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-[60%_40%] sm:object-[50%_34%] lg:object-[100%_50%]',
              inColour ? 'transition-[filter] duration-[1400ms] ease-out' : 'grayscale',
            )}
          />
        </div>
        <div id="how" className={cn(TEXT_RIGHT, 'scroll-mt-10 md:scroll-mt-6 lg:scroll-mt-0')}>
          <p className={eyebrow}>How it works</p>
          <h2 className={heading}>With <span className="whitespace-nowrap">Style Forage,</span> {day} is already sorted.</h2>
          <p className={`${lede} mt-5 max-w-[48ch] text-pretty`}>
            Roz, the stylist behind Style Forage, knows you, your closet and your calendar, and has your outfits decided before the day arrives. No makeover, and no new hobby.
          </p>
          <ol className="mt-9 divide-y divide-stone-300 border-y border-stone-300 lg:mt-12">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[3.25rem_minmax(0,1fr)] py-6 md:grid-cols-[6rem_minmax(0,1fr)]">
                <span className="font-serif text-[3.25rem] font-semibold leading-[0.8] text-gold-600 md:text-[5.25rem]" aria-hidden>{i + 1}</span>
                <div>
                  <h3 className="font-serif text-[1.625rem] font-semibold leading-[1.1] text-stone-900 md:text-[1.875rem]">{s.title}</h3>
                  <p className="mt-2 max-w-[46ch] text-pretty text-[16px] leading-[1.6] text-stone-600">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className={`${lede} mt-7 max-w-[52ch] text-pretty`}>
            New pieces, tailoring and returns are taken care of, and you approve each cost first. On the day, you get dressed and go.
          </p>
          <p className="mt-4 text-[15px] text-stone-600">
            Only one date on your mind?{' '}
            <a href="/one-event" className="inline-flex items-center gap-1.5 whitespace-nowrap py-2 font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
              <span className="link-thread link-thread-rest">Start with one event</span>
              <ArrowRight size={14} aria-hidden className="link-arrow" />
            </a>
          </p>
        </div>
      </section>
    </>
  );
};
