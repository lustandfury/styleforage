import React, { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../utils/cn';
import { SAMPLE_CLIENTS } from '../../data/sampleClients';
import { srcSetFor } from '../../utils/srcSet';
import { useImagePref } from '../../utils/imagePref';
import { bigDay, type BigDay } from '../../utils/bigDay';
import { useReducedMotion } from '../sections/year/yearData';
import '../sections/year/year.css';
import { FlatLay } from '../ui/FlatLay';
import { RozAvatar } from '../ui/RozAvatar';
import { scrollProgress, useScrollDriven } from '../useScrollDriven';
import { eyebrow, h2, lede } from './SiteChrome';
import { RETAINER } from './shared';

/** The problem's stakes, as moments the reader will recognise: state the pain, never a judgment of them */
const MOMENTS = [
  { when: 'On camera', what: 'The photos will be online for years, and you picked the outfit that morning.' },
  { when: 'On the road', what: 'Three cities, two client dinners, one\u00a0carry-on.' },
  // The days nobody can plan for: why the closet has to be ready, and not just the calendar
  { when: 'Short notice', what: 'A quiet day, until a client asks if you’re free for dinner tonight.' },
  { when: 'A new role', what: 'You got the job. Your closet is still dressed for the last one.' },
];

/** How it works, at a glance: titles only, as each step has its own section straight after (FirstCall, CheckIn, OnACall in VariantD) */
const STEPS = ['Roz gets to know you', 'Your month gets planned', 'The big days get a call'];

const RAIL = '/images/closet/packed-rail.webp';
const ROZ = '/images/closet/roz-closet.webp';

// The photo runs to the edge of the screen; the words keep to `wrap`'s left or right edge at every width.
// 100% is the text column (55% of the page), so 100% / 0.55 is the page.
const TEXT = 'px-5 pb-20 pt-12 sm:px-8 md:pb-28 md:pt-16 lg:pt-28';
const TEXT_LEFT = `${TEXT} lg:pr-14 xl:pr-[4.5rem] lg:pl-[calc(2.5rem+max(0px,(100%/0.55-1200px)/2))] xl:pl-[calc(2.5rem+max(0px,(100%/0.55-1360px)/2))] 2xl:pl-[calc(3rem+max(0px,(100%/0.55-1440px)/2))]`;
const TEXT_RIGHT = `${TEXT} lg:pl-14 xl:pl-[4.5rem] lg:pr-[calc(2.5rem+max(0px,(100%/0.55-1200px)/2))] xl:pr-[calc(2.5rem+max(0px,(100%/0.55-1360px)/2))] 2xl:pr-[calc(3rem+max(0px,(100%/0.55-1440px)/2))]`;
const heading = `${h2} mt-4 text-balance`;

/** The texts over a photo, played by scrolling (both ways): how many of `steps` have landed. Reduced motion shows them all. */
function useTexts(steps: number) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  useScrollDriven(reduced, () => ref.current && setStep(Math.round(scrollProgress(ref.current) * steps)), () => setStep(steps));
  return { ref, step };
}

/** A text popping in from its own corner: the client's from the right, Roz's from the left */
const pop = (shown: boolean, side: 'left' | 'right') =>
  cn(
    'transition-[opacity,transform] duration-[450ms] ease-[cubic-bezier(0.2,0.9,0.25,1.15)] motion-reduce:transition-none',
    side === 'right' ? 'origin-bottom-right' : 'origin-bottom-left',
    shown ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2.5 scale-[0.92] opacity-0',
  );
const SENT = 'ml-auto w-fit max-w-[17rem] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[15px] leading-snug text-white shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)]';
const NOTE = 'rounded-2xl border border-white/60 bg-white/85 shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)] backdrop-blur-md';

/** Late at night, and no one to ask: three texts that go unanswered until the next photo */
const LateTexts: React.FC<{ day: BigDay }> = ({ day }) => {
  const [first, second] = SAMPLE_CLIENTS[useImagePref()].late;
  const { ref, step } = useTexts(3);
  return (
    <div ref={ref} role="group" aria-label="Sample texts from a client" className="absolute inset-x-4 bottom-5 space-y-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[20rem] lg:bottom-[14%] lg:right-10">
      <p className={cn('ml-auto w-fit rounded-full bg-white/85 px-2.5 py-1 text-[12px] font-medium text-stone-700 backdrop-blur-md', pop(step >= 1, 'right'))}>11:40 PM</p>
      <p className={cn(SENT, pop(step >= 1, 'right'))}>{first}</p>
      <p className={cn(SENT, pop(step >= 2, 'right'))}>{second}</p>
      <p className={cn(SENT, pop(step >= 3, 'right'))}>What do I wear {day.when}?</p>
    </div>
  );
};

/**
 * The problem first, then what Style Forage is: the reader needs both before the demos make sense (Dec 23 feedback).
 * Both headings name the same day (utils/bigDay.ts): it "still isn't sorted", then with Style Forage it is.
 * Two facing photos carry the turn: a client's late texts over a packed rail in black and white, then Roz's answer over
 * her own photo, which turns to colour as the answer lands.
 */
export const Why: React.FC = () => {
  const [day] = useState(() => bigDay());
  const client = SAMPLE_CLIENTS[useImagePref()];
  // 0 nothing yet · 1 their last text again · 2 Roz typing · 3 her answer, and the colour · 4 the outfit card
  const { ref: answerRef, step: answer } = useTexts(4);
  return (
    <>
      <section className="border-t border-stone-200 bg-sand-50 lg:grid lg:grid-cols-[55%_45%]">
        <div className="relative aspect-[4/5] sm:aspect-[3/2] lg:order-2 lg:aspect-auto">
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
          <LateTexts day={day} />
        </div>
        <div className={TEXT_LEFT}>
          <p className={eyebrow}>Before a big day</p>
          <h2 className={heading}>A full closet, and nothing to wear {day.when}.</h2>
          <p className={`${lede} mt-5 max-w-[48ch] text-pretty`}>
            {day.name === 'tomorrow' ? 'Tomorrow' : day.name} has been on your calendar for months. The deck is done, the flights are booked, and what to wear still isn’t sorted.
          </p>
          <dl className="mt-12 divide-y divide-stone-200 border-y border-stone-200 md:mt-16">
            {MOMENTS.map((m) => (
              <div key={m.when} className="grid gap-2 py-[1.375rem] sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-baseline sm:gap-6">
                <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">{m.when}</dt>
                <dd className="text-pretty font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{m.what}</dd>
              </div>
            ))}
          </dl>
          {/* The turn from the problem to hiring someone: a headline, so a skimmer catches it, but smaller than the section's own */}
          <h3 className="mt-10 text-balance font-serif text-[1.9rem] font-semibold leading-tight text-stone-900 md:mt-12">
            Another shopping trip gives you more clothes, but not necessarily an outfit.
          </h3>
          <p className={`${lede} mt-4 max-w-[48ch] text-pretty`}>
            Getting the outfit right means knowing what suits you, what’s in style, what each date on your calendar calls for, and where to shop. That’s a job in itself, best left to an expert who knows you.
          </p>
        </div>
      </section>

      <section className="bg-white lg:grid lg:grid-cols-[45%_55%]">
        <div className="relative aspect-[4/7] max-[359px]:aspect-[1/2] sm:aspect-[5/4] lg:aspect-auto">
          <img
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
              'transition-[filter] duration-[1400ms] ease-out motion-reduce:transition-none',
              answer < 3 && 'grayscale',
            )}
          />
          <div ref={answerRef} role="group" aria-label="Sample answer from Roz" className="absolute inset-x-4 bottom-5 space-y-2 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[21rem] lg:bottom-[12%] lg:left-10">
            <p className={cn(SENT, pop(answer >= 1, 'right'))}>What do I wear {day.when}?</p>
            <div className="relative">
              {answer === 2 && (
                <span className={cn(NOTE, 'absolute left-0 top-0 flex items-center gap-3 p-3 pr-4 text-stone-600')} aria-hidden>
                  <RozAvatar />
                  <span className="year-dots"><i /><i /><i /></span>
                </span>
              )}
              <div className={cn(NOTE, 'flex gap-3 p-3.5', pop(answer >= 3, 'left'))}>
                <RozAvatar />
                <div className="min-w-0 flex-1 text-[15px] leading-snug text-stone-800">
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-semibold text-stone-900">Roz</span>
                    <span className="text-[12px] text-stone-600">7:05 AM</span>
                  </p>
                  <p className="mt-0.5 text-pretty">{client.answer}</p>
                </div>
              </div>
            </div>
            <div className={cn('rounded-2xl bg-white p-3.5 shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)]', pop(answer >= 4, 'left'))}>
              <p className="font-serif text-[1.25rem] font-semibold leading-none text-stone-900">{day.weekday}, sorted.</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
                {client.outfit.map((piece) => (
                  <li key={piece.name} className="flex items-center gap-2.5">
                    <FlatLay piece={piece.piece} className="w-12 shrink-0 rounded-lg bg-stone-100 max-[359px]:w-10" />
                    <span className="min-w-0 leading-tight">
                      <span className="block text-[13px] font-semibold text-stone-900">{piece.name}</span>
                      <span className="mt-0.5 block text-[12px] text-stone-600">{piece.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div id="how" className={cn(TEXT_RIGHT, 'scroll-mt-10 md:scroll-mt-6 lg:scroll-mt-0')}>
          <p className={eyebrow}>How it works</p>
          <h2 className={heading}>With <span className="whitespace-nowrap">Style Forage,</span> {day.name} is already sorted.</h2>
          <p className={`${lede} mt-5 max-w-[48ch] text-pretty`}>
            Roz, the stylist behind Style Forage, has worked for Sharp Magazine, the Huffington Post and Today’s Parent. She knows you, your closet and your calendar, and has your outfits decided before the day arrives.
          </p>
          <ol className="mt-12 divide-y divide-stone-200 border-y border-stone-200 md:mt-16">
            {STEPS.map((title, i) => (
              <li key={title} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline pb-5 pt-3 md:grid-cols-[4.5rem_minmax(0,1fr)] md:pb-6 md:pt-3">
                <span className="font-serif text-[2.5rem] font-semibold leading-none text-gold-600 md:text-[3.25rem]" aria-hidden>{i + 1}</span>
                <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900 md:text-[1.9rem]">{title}</h3>
              </li>
            ))}
          </ol>
          <p className={`${lede} mt-7 max-w-[52ch] text-pretty`}>
            New pieces, tailoring and returns are taken care of, and you approve each cost first. On the day, you get dressed and go.
          </p>
          <p className="mt-4 text-[15px] text-stone-600">
            Only one date on your mind?{' '}
            <a href="/one-event/" className="inline-flex items-center gap-1.5 whitespace-nowrap py-2 font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
              <span className="link-thread link-thread-rest">Start with one event, ${RETAINER.event}</span>
              <ArrowRight size={14} aria-hidden className="link-arrow" />
            </a>
          </p>
        </div>
      </section>
    </>
  );
};
