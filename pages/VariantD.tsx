import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { RozAvatar } from '../components/ui/RozAvatar';
import { useReducedMotion } from '../components/sections/year/yearData';
import '../components/sections/year/year.css';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { HeroAsk } from '../components/look/HeroAsk';
import { StickyAsk } from '../components/look/StickyAsk';
import { HeroOccasions, type ExampleName } from '../components/sections/HeroOccasions';
import { MarbleBackdrop } from '../components/sections/MarbleBackdrop';
import { BehindStory } from '../components/variants/BehindStory';
import { cn } from '../utils/cn';
import { FullLifeHeadline } from '../components/variants/FullLifeHeadline';
import { FoundingRate } from '../components/variants/FoundingRate';
import { useScrollDriven } from '../components/useScrollDriven';
import { CallMock } from '../components/variants/CallMock';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { prefFromPath, useImagePref } from '../utils/imagePref';
import { upcomingDay } from '../utils/upcomingDay';
import { Button } from '../components/ui/Button';
import { SwapPhoto } from '../components/ui/SwapPhoto';
import { WIDE_IN_TALL_SIZES } from '../utils/srcSet';
import { CHAT_RETAINER, RETAINER, startChat } from '../components/variants/shared';
import {
  CalendarSynced, CHECKIN_PLAN, Foot, Questions, TopBar, eyebrow, h2, lede, section, wrap,
} from '../components/variants/SiteChrome';

/**
 * Variant D: A's structure and visual system carrying C's positioning (the retainer for long-hours
 * professionals; strategy/icp-long-hours-professionals.md).
 *  - from A: the spacing and type scale, the finished look in the thread, Roz and her crew,
 *    the pricing layout with the flying member card, the sticky phone bar
 *  - from C: "Your life is full by design", the monthly check-in (animated), the way Roz works, Roz herself, retainer pricing
 *    ($1,500 a quarter, $195 to start), the FAQ and the close; always light
 *  - copy takes the research's meaning, not its wording: no lines lifted from the field notes
 *  - from the live home page: the hero cycles through situations (HeroOccasions), each with a text from Roz
 */

// The member card (and GSAP, which flies it in) is far below the fold: it loads in its own chunk after the page
const WardrobeCard = lazy(() => import('../components/sections/WardrobeCard').then((m) => ({ default: m.WardrobeCard })));

/**
 * True once the page has loaded and the browser is idle. The member card waits for it, so its code and styles stay
 * out of the chain of requests the first paint waits on (Dec 21 PageSpeed pass). The card handles being mounted with
 * its place already on or above the screen (a restored scroll, a #services link).
 */
function useAfterLoad(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Safari has no requestIdleCallback: a short timeout stands in
    const w = window as Window & { requestIdleCallback?: Window['requestIdleCallback'] };
    let cancel = () => {};
    const schedule = () => {
      if (w.requestIdleCallback) {
        const id = w.requestIdleCallback(() => setReady(true), { timeout: 2000 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(() => setReady(true), 200);
        cancel = () => window.clearTimeout(id);
      }
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      cancel();
    };
  }, []);
  return ready;
}

const RITUALS = [
  { title: 'A clear sense of how you come across', body: 'We start with where your work is going and the rooms you’ll be in. What still fits that picture stays; what doesn’t is replaced as the calendar calls for it.' },
  { title: 'Planned ahead, every month', body: 'Style Forage looks ahead, so each week’s decisions are made and waiting before the week begins.' },
  { title: 'Tailoring, out of sight', body: 'Hems, fittings and alterations happen in the background. You just find things fitting better.' },
  { title: 'Shopping without the shopping', body: 'When something new is worth having, Style Forage finds it and handles the order and any returns.' },
  { title: 'Right for each room, still you', body: 'A board meeting, a podcast and a client dinner each ask for something different. Each is adapted from the same picture of you, so you’re recognisably yourself in all of them.' },
];

const FAQS = [
  {
    q: 'How much of my time does this take?',
    a: 'Very little. Connect your calendar once, then it’s a quick yes or no on anything we suggest. The first few weeks take a bit more while we get to know your wardrobe.',
  },
  {
    q: 'Who will I be talking to?',
    a: 'Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but every decision about what you wear, and every question, goes to her.',
  },
  {
    q: 'How does Evergreen work?',
    a: 'You pay one fee each quarter and Style Forage looks after everything on your calendar for that stretch. It starts with one quarter; after that, you can cancel any time before it renews. The longer we work together, the better we know what works for you.',
  },
  {
    q: 'Is clothing included?',
    a: 'No. Clothing and alterations are separate, and you approve every cost by text first.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. Everything works the same way for men and women.',
  },
  {
    q: 'Can I start with just one event?',
    a: `Yes. One event is $${RETAINER.event}. If you continue with Evergreen within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];


/** The headline opens on the tagline, then its words follow the slides beside it (HeroOccasions). Gifts are chosen, not
 *  worn */
const OPENING: [verb: string, what: string] = ['dressed', 'for what’s next.'];
const HEADLINES: Record<ExampleName, [verb: string, what: string]> = {
  'New role': ['dressed', 'for the new role.'],
  Keynote: ['dressed', 'for the keynote.'],
  Trip: ['dressed', 'for the work trip.'],
  Gifts: ['chosen', 'client gifts.'],
};

/** Words that fade in when they change; the first ones are left alone, as they arrive with the headline */
const Swap: React.FC<{ children: string }> = ({ children }) => {
  const first = useRef(children);
  const changed = useRef(false);
  if (children !== first.current) changed.current = true;
  return <span key={children} className={changed.current ? 'hero-swap' : undefined}>{children}</span>;
};

const Hero: React.FC = () => {
  const [showing, setShowing] = useState<ExampleName | null>(null);
  const [verb, what] = showing ? HEADLINES[showing] : OPENING;
  return (
  <section id="d-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-32 md:pb-24" aria-label="Introduction">
    <TopBar />
    {/* The headline fades up with the slideshow, then everything else follows
        (index.css: hero-line, hero-with-headline, hero-after). Stacked, the slideshow fades up with the copy above it. */}
    <div className={`${wrap} [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-14`}>
      <div data-hero-copy className="min-w-0">
        <p className={cn(eyebrow, 'hero-after text-stone-600')}>
          {/* Phones: the places on their own line, without the dot */}
          Personal image and wardrobe<span className="max-sm:hidden"> · </span><br className="sm:hidden" />{' '}<span className="whitespace-nowrap">Toronto &amp; Worldwide</span>
        </p>
        {/* Sized so that each line always fits, whichever words it holds */}
        <h1 className="mt-4 font-serif font-semibold tracking-[-0.02em] text-stone-900 text-[min(11.5vw,5.5rem)] lg:text-[min(5.5rem,6.2vw)] leading-[0.98]">
          <span className="hero-line block">Impeccably <Swap>{verb}</Swap></span>{' '}
          <span className="hero-line block text-brand"><Swap>{what}</Swap></span>
        </h1>
        <p className="hero-after mt-6 max-w-[36ch] text-balance text-[17px] leading-[1.6] text-stone-700 md:text-lg">
          Style Forage plans what you’ll wear on the days that matter, so you can focus on everything else.
        </p>
        <div className="hero-after mt-8 max-w-xl">
          <HeroAsk>
            <HeroComposer inputId="d-hero-request" stackOnDesktop buttonLabel="Text Style Forage" leadOccasion="a new role in finance" />
          </HeroAsk>
        </div>
        <ul className="hero-after mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Every message read by a real stylist</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Nothing to pay until your plan is confirmed</li>
        </ul>
      </div>
      {/* The live home page's situations: a photo per occasion, with the text Roz would send, cycling on a timer */}
      <div className="hero-with-headline min-w-0">
        <HeroOccasions order={['New role', 'Keynote', 'Trip', 'Gifts']} slideSeconds={4.55} onSelect={setShowing} />
      </div>
    </div>
  </section>
  );
};

/** Days when what to wear carries more weight, in the reader's own terms */
const MOMENTS = [
  { when: 'A new role', what: 'You got the job. Your closet is still dressed for the last one.' },
  { when: 'On camera', what: 'The photos will be online for years, and you picked the outfit that morning.' },
  { when: 'On the road', what: 'Three cities, two client dinners, one carry-on.' },
];

/** How it works: steps 2 and 3 are shown in full by the two sections that follow (CheckIn, OnACall) */
const STEPS = [
  { title: 'Roz gets to know you', body: 'A call about your work and what’s coming up, then a look through your closet, in person if she can and by photo if not.' },
  { title: 'Your month gets planned', body: 'Connect your calendar once. Each month you hear what to wear to each date, and you say yes or no.' },
  { title: 'The big days get a call', body: 'For a pitch or a panel, you go through your options with Roz on video.' },
];

/**
 * The problem first, then what Style Forage is: the reader needs both before the demos make sense (Dec 23 feedback).
 * Both headings name the same day (utils/upcomingDay.ts): it "still isn't sorted", then with Style Forage it is.
 */
const Why: React.FC = () => {
  const [day] = useState(() => upcomingDay());
  return (
    <section className={`${section} border-t border-stone-200`}>
      <div className={wrap}>
        <p className={eyebrow}>Before a big day</p>
        <h2 className={`${h2} mt-4 max-w-[20ch] text-balance`}>A full closet, and nothing to wear on {day}.</h2>
        <p className={`${lede} mt-5 max-w-[52ch]`}>
          {day} has been on your calendar for months. The deck is done, the flights are booked, and what to wear still isn’t sorted.
        </p>
        <dl className="mt-12 grid divide-y divide-stone-200 border-y border-stone-200 md:mt-16 md:grid-cols-3 md:divide-x md:divide-y-0">
          {MOMENTS.map((m) => (
            <div key={m.when} className="py-6 md:px-8 md:py-8 md:first:pl-0 md:last:pr-0">
              <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">{m.when}</dt>
              <dd className="mt-3 text-balance font-serif text-[1.4rem] font-medium leading-snug text-stone-900">{m.what}</dd>
            </div>
          ))}
        </dl>
        <p className={`${lede} mt-8 max-w-[56ch]`}>
          Shopping on its own won’t fix it. You get more clothes, and the same question next week. What fixes it is someone who knows your closet and your calendar, deciding ahead of time.
        </p>

        <div id="how" className="mt-20 scroll-mt-28 md:mt-28">
          <p className={eyebrow}>How it works</p>
          <h2 className={`${h2} mt-4 max-w-[20ch] text-balance`}>With <span className="whitespace-nowrap">Style Forage,</span> {day} is already sorted.</h2>
          <p className={`${lede} mt-5 max-w-[52ch]`}>
            Roz, the stylist behind Style Forage, knows you, your closet and your calendar, and has your outfits decided before the day arrives. No makeover, and no new hobby.
          </p>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="border-t-2 border-stone-900 pt-5">
                <span className="font-serif text-[1.75rem] font-semibold leading-none text-gold-600" aria-hidden>{i + 1}</span>
                <h3 className="mt-3 font-serif text-[1.5rem] font-semibold leading-tight text-stone-900">{s.title}</h3>
                <p className="mt-2 max-w-[36ch] text-[15px] leading-[1.6] text-stone-600">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className={`${lede} mt-10 max-w-[56ch]`}>
            New pieces, tailoring and returns are taken care of, and you approve each cost first. On the day, you get dressed and go.
          </p>
          <p className="mt-6 text-[15px] text-stone-600">
            Only one date on your mind?{' '}
            <a href="/one-event" className="inline-flex items-center gap-1.5 py-2 font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
              <span className="link-thread link-thread-rest">Start with one event</span>
              <ArrowRight size={14} aria-hidden className="link-arrow" />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

/**
 * How far an element has risen through the viewport, 0–1: 0 as its top edge comes into view, 1 once all of it is on
 * screen (or, when it's taller than the screen, once its top nears the top), so a scroll-played sequence always
 * finishes while it's still easy to read.
 */
const scrollProgress = (el: HTMLElement, from = 0.88): number => {
  const { top, height } = el.getBoundingClientRect();
  const { start, end } = scrollSpan(height, from);
  return Math.min(1, Math.max(0, (start - top) / Math.max(1, start - end)));
};

/** Where `scrollProgress` begins and finishes: the positions of the element's top edge, px. */
const scrollSpan = (height: number, from: number) => {
  const vh = window.innerHeight;
  const start = vh * from; // `from`: where the top edge must reach (fraction of the viewport) before it begins
  return { start, end: Math.max(vh * 0.95 - height, vh * 0.12) };
};

/** Fade-and-rise classes for a scroll-played step: shown once `step` reaches `from`. */
const stepIn = (step: number, from: number) =>
  `transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${step >= from ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'}`;

/**
 * The monthly plan (from /c's check-in), played by scrolling: as the card rises through the viewport the client's
 * calendar shows what's coming, Roz types, her plan fills in line by line, and the client says yes. Scrolling back up rewinds it. It
 * finishes once the whole card is on screen (or, on phones where the card is taller, once its top nears the top),
 * so nobody has to scroll far to see the end. Everything keeps its place from the start, so nothing jumps; reduced
 * motion shows the finished exchange.
 */
const CHECKIN_STEPS = 8;
const CheckIn: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // 0 nothing yet · 1 their calendar · 2 Roz typing · 3 Roz's note · 4–7 each plan line · 8 their reply
  const [step, setStep] = useState(0);
  useScrollDriven(
    reduced,
    () => ref.current && setStep(Math.round(scrollProgress(ref.current) * CHECKIN_STEPS)),
    () => setStep(CHECKIN_STEPS),
  );
  const show = (from: number) => stepIn(step, from);

  return (
    <section id="checkin" className={`${section} scroll-mt-4 bg-sand-200`}>
      <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-20`}>
        <div>
          <p className={eyebrow}>Step 2 · Your monthly plan</p>
          <h2 className={`${h2} mt-4 max-w-[14ch]`}>Your month’s outfits, decided in advance.</h2>
          <p className={`${lede} mt-5 max-w-[44ch]`}>
            No more staring into the closet the night before. Roz texts you the month ahead: what to wear to each date, and what needs a tailor while there’s still time to book one.
          </p>
        </div>
        <div ref={ref} className="mt-12 rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7 lg:mt-0" aria-label="A sample monthly plan from Style Forage">
          <div className={show(1)}>
            <CalendarSynced />
          </div>
          <div className="mt-4 flex items-center gap-3 border-b border-stone-100 pb-4">
            <RozAvatar className={show(2)} />
            <div className="relative min-h-[2.5rem] flex-1">
              {step === 2 && (
                <span className="year-dots absolute left-0 top-1/2 -translate-y-1/2 text-stone-500" aria-hidden><i /><i /><i /></span>
              )}
              <p className={`text-[15px] leading-snug text-stone-800 ${show(3)}`}>
                <span className="font-semibold text-stone-900">Roz:</span> Busy winter ahead. It’s all from your wardrobe, except one new knit.
              </p>
            </div>
          </div>
          <ul className="divide-y divide-stone-100">
            {CHECKIN_PLAN.map((n, i) => (
              <li key={n.when} className={`grid grid-cols-[5.5rem_1fr] gap-3 py-3.5 ${show(4 + i)}`}>
                <span className="text-[13px] font-semibold text-brand-700">{n.when}</span>
                <span>
                  <span className="block text-[15px] font-semibold text-stone-900">{n.what}</span>
                  <span className="block text-[14px] leading-snug text-stone-600">{n.note}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className={`mt-3 flex justify-end ${show(8)}`}>
            <span className="rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] text-white">Perfect. Yes to the knit.</span>
          </div>
        </div>
      </div>
    </section>
  );
};

const OnACall: React.FC = () => (
  <section id="call" className={`${section} border-t border-stone-200`}>
    <div className={`${wrap} grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16`}>
      <div>
        <p className={eyebrow}>Step 3 · The big days</p>
        <h2 className={`${h2} mt-4 text-balance`}>Choose your outfit with Roz on a video call.</h2>
        <p className={`${lede} mt-6 max-w-[30rem]`}>
          Some days need more than a text: a pitch, a panel, a first week. Tell Roz who&rsquo;ll be in the room and hold
          your options up to the camera. You settle on the outfit together.
        </p>
        <ul className="mt-8 space-y-3 text-[15px] text-stone-700">
          {['Start from what you already own', 'See the whole outfit before you commit', 'Missing pieces ordered ahead, delivered before the date'].map((t) => (
            <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold-600" aria-hidden />{t}</li>
          ))}
        </ul>
        <Button
          size="xl"
          onClick={() => startChat({ request: 'I’d like to plan what to wear for something coming up, on a call.', answers: { need: 'occasion' } })}
          className="mt-9"
        >
          Book a call <ArrowRight size={17} aria-hidden />
        </Button>
      </div>
      <div>
        <CallMock />
        <p className="mt-3 text-center text-[12px] text-stone-500">Sample call, for illustration.</p>
      </div>
    </div>
  </section>
);

/** The "better morning" photo, by the Women / Men switch: a client at ease at home, phone in hand. */
const MORNING = {
  women: { src: '/images/morning-women.webp', position: '76% 35%' },
  men: { src: '/images/morning-men.webp', position: '68% 40%' },
};

// What's handled: its list fills in by scrolling. Where the photo and list sit side by side, it follows the photo's foot
// between these two heights (shares of the screen); stacked, the list's own position from LIST_FROM
const NOTE_LANDS = 1.08;
const LIST_DONE = 0.92;
const LIST_FROM = 0.9;
/** How far through that the last item appears (the count is rounded) */
const LIST_FULL = (RITUALS.length - 0.5) / RITUALS.length;

/**
 * Played by scrolling, like the check-in: first today's note lands on the client's phone, then the retainer's list
 * fills in item by item; scrolling up rewinds it. The note lands as the photo's foot reaches the bottom of the screen. Side by side
 * (lg), the list then fills as the photo keeps rising; stacked, it follows its own position, so nothing plays off
 * screen. Reduced motion shows it all.
 */
const Handled: React.FC = () => {
  const morning = MORNING[useImagePref()];
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const figRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [noteIn, setNoteIn] = useState(false);
  const [shown, setShown] = useState(0); // ritual items shown
  useScrollDriven(
    reduced,
    () => {
      if (!figRef.current || !listRef.current) return;
      const vh = window.innerHeight;
      const foot = figRef.current.getBoundingClientRect().bottom;
      // The note lands as the photo's foot (where it sits) reaches the bottom of the screen, while the note itself
      // is coming into view, so it is already playing when the reader gets there
      const land = vh * NOTE_LANDS;
      const note = foot <= land;
      setNoteIn(note);
      if (!note) return setShown(0);
      if (window.matchMedia('(min-width: 1024px)').matches) {
        // Side by side, the list is already in view: it fills in as the photo finishes rising, and is complete by the
        // time the whole photo (and the list beside it) is on screen
        const done = vh * LIST_DONE;
        const p = Math.min(1, Math.max(0, (land - foot) / (land - done)));
        setShown(Math.round(p * RITUALS.length));
      } else {
        // Stacked, the list follows its own position, starting as it comes up the screen and complete once all of
        // it is in view
        setShown(Math.round(scrollProgress(listRef.current, LIST_FROM) * RITUALS.length));
      }
    },
    () => {
      setNoteIn(true);
      setShown(RITUALS.length);
    },
  );
  // The marble behind the section starts to break up as soon as the list's last item is up: how far the page has
  // scrolled past that point, px (negative before it)
  const pastList = () => {
    const figure = figRef.current;
    const list = listRef.current;
    if (!figure || !list) return 0;
    if (window.matchMedia('(min-width: 1024px)').matches) {
      const vh = window.innerHeight;
      return vh * (NOTE_LANDS - LIST_FULL * (NOTE_LANDS - LIST_DONE)) - figure.getBoundingClientRect().bottom;
    }
    const { top, height } = list.getBoundingClientRect();
    const { start, end } = scrollSpan(height, LIST_FROM);
    return start - LIST_FULL * (start - end) - top;
  };
  return (
    <section ref={sectionRef} id="handled" className={`${section} relative scroll-mt-4 border-t border-stone-200`}>
      {/* White marble behind the section, crumbling into grains as it scrolls away (MarbleBackdrop); the content after
          it is positioned, so it stays on top without a stacking context that would trap the fixed top bar */}
      <MarbleBackdrop sectionRef={sectionRef} past={pastList} />
      <div className={`${wrap} relative`}>
        <div className="md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-16">
          {/* As wide as its longest line, so the wash behind it (.marble-hush) leaves the rest of the stone alone */}
          <div className="marble-hush w-fit">
            {/* The deeper brand blue here: the label sits over the marble's veins (see --marble-strength) */}
            <p className={eyebrow.replace('text-brand-600', 'text-brand-700')}>What’s handled</p>
            <FullLifeHeadline className="mt-4 text-[clamp(2.75rem,13vw,4rem)] lg:text-[4.75rem]" />
          </div>
          <p className={`${lede} marble-hush mt-6 md:mt-0`}>
            Getting dressed shouldn&rsquo;t take any more of your time. The decisions are made before you wake up, and by the time you&rsquo;ve poured the coffee, today is already sorted.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          {/* A client's morning, with today's note from Style Forage landing on their phone */}
          <figure ref={figRef} className="relative mx-auto aspect-[2/3] w-(--tall-photo) max-w-xl lg:ml-0">
            <div className="relative h-full overflow-hidden bg-stone-100">
              <SwapPhoto
                src={morning.src}
                sizes={WIDE_IN_TALL_SIZES}
                alt="A Style Forage client at home on a relaxed morning, checking their phone."
                style={{ objectPosition: morning.position }}
                loading="lazy"
              />
            </div>
            <figcaption
              className={`absolute inset-x-4 bottom-4 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[20rem] ${
                noteIn ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[0.97] opacity-0'
              }`}
            >
              <span className="flex gap-3 rounded-2xl border border-white/60 bg-white/85 p-3.5 shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)] backdrop-blur-md">
                <RozAvatar />
                <span className="min-w-0 text-[13px] leading-snug text-stone-700">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-stone-900">Style Forage</span>
                    <span className="text-[11px] text-stone-500">7:12 AM</span>
                  </span>
                  <span className="mt-0.5 block">
                    Investor call on camera at 10: the navy knit, not the striped shirt. Rain later, so take the trench.
                  </span>
                </span>
              </span>
            </figcaption>
          </figure>

          <div className="marble-hush">
          <h3 id="how-list" className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">What Evergreen takes care of</h3>
          <ol ref={listRef} aria-labelledby="how-list" className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {RITUALS.map((r, i) => (
              <li key={r.title} className={`grid grid-cols-[3rem_1fr] gap-4 py-6 ${stepIn(shown, i + 1)}`}>
                <span className="font-serif text-[1.5rem] font-semibold leading-none text-gold-600" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{r.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.6] text-stone-600">{r.body}</p>
                </div>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </div>
    </section>
  );
};

// The card flies in through the runway and plugs into the retainer panel (WardrobeCard needs #services,
// the runway just before it, and the panel wrapped in .membership-feature).
// As the card comes in to land, the panel's hairline edge and contents fade in, then the One event card beside it
// (.land-settle in WardrobeCard.css).
const Pricing: React.FC = () => {
  const showCard = useAfterLoad();
  const panelRef = useRef<HTMLElement>(null);
  return (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>Price</p>
      <h2 className={`${h2} mt-4 max-w-[18ch]`}>Two ways to work with Style Forage.</h2>
      <p className={`${lede} mt-5 max-w-[48ch]`}>
        Evergreen is one fee each quarter for everything on your calendar. Or start with a single event.
      </p>

      <div className="mt-12 grid gap-5 [container-type:inline-size] md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        {/* The Evergreen panel, white marble, with the black Evergreen card. Over the marble: stone-600, gold-700 and
            brand-700 or darker (--marble-strength in index.css) */}
        <div className={`membership-feature platinum quiet land-settle flex`}>
        <article ref={panelRef} className="relative flex w-full flex-col rounded-[20px] border border-stone-200 bg-white p-6 text-stone-900 shadow-xl md:p-10">
          {showCard && <Suspense fallback={null}><WardrobeCard program="retainer" finish="black" /></Suspense>}
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">Evergreen</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">Ongoing wardrobe care for the year.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-600">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">That’s ${RETAINER.monthly} a month, billed each quarter.</p>
          <FoundingRate className="mt-8" />
          <ul className="mt-6 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {[
              'How you want to come across, worked out together',
              'What to wear planned ahead for what’s on your calendar',
              'A wardrobe edited to match: what stays, what goes, what’s missing',
              'Tailoring and alterations taken care of',
              'Shopping, orders and returns handled, with every cost approved by you',
              'Preferred pricing at partner brands, passed on to you in full',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-gold-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.retainer)} className="mt-10">
            <MessageCircle size={17} aria-hidden /> Ask about Evergreen
          </Button>
          <a href="/evergreen" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-700 transition-colors duration-200 hover:text-brand-800">
            <span className="link-thread link-thread-rest">What’s included</span> <ArrowRight size={14} aria-hidden className="link-arrow" />
          </a>
          {/* Last, under everything else */}
          <MarbleBackdrop sectionRef={panelRef} still />
        </article>
        </div>

        <article className="membership-beside flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">One event</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">For one high-visibility moment: a talk, an interview, a first week, a camera.</p>
          <p className="mt-8 flex items-baseline gap-2 text-stone-900">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">Continue with Evergreen within 30 days and the full ${RETAINER.event} counts toward your first quarter.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {['How to come across in that room, decided with you', 'One to three outfits, from your closet first', 'Anything missing priced for your approval, then ordered', 'Online, ready in 24 to 48 hours'].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <Button variant="brand-outline" size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.event)} className="mt-10">
            Start with one event
          </Button>
          <a href="/one-event" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
            <span className="link-thread link-thread-rest">How one event works</span> <ArrowRight size={14} aria-hidden className="link-arrow" />
          </a>
        </article>
      </div>
      <p className="mt-6 max-w-[60ch] text-[14px] leading-[1.55] text-stone-500">
        Clothing and alterations are separate. Style Forage texts you every cost for approval first.
      </p>
    </div>
  </section>
  </>
  );
};


const Closing: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <h2 className="max-w-[15ch] font-serif text-[clamp(2.75rem,11vw,5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
        What’s coming up for you?
      </h2>
      <p className={`${lede} mt-5 max-w-[42ch]`}>Send the date while there’s still time to prepare. You’ll hear how Roz would approach the day before you pay anything.</p>
      <div className="mt-8">
        <ClosingComposer buttonLabel="Text Style Forage" />
      </div>
    </div>
  </section>
);


// Anchors the rest of the site (header, footer, old links) points at on the home page, mapped to this page's sections
const ANCHOR_ALIASES: Record<string, string> = {
  about: 'behind',
  faq: 'questions',
  pricing: 'services',
  testimonials: 'behind',
  start: 'd-hero',
};

// The search title leads with what people search for; the tagline stays the social share title
// /evergreen owns "personal stylist on retainer"; the home page takes the broader search (strategy/landing-pages-and-search.md)
const TITLE = 'Style Forage | Personal Stylist in Toronto';
const SHARE_TITLE = 'Style Forage | Impeccably dressed for what’s next.';
// Search results: keeps "personal stylist" and Toronto for local search
const DESCRIPTION =
  'A personal stylist for professionals with high-visibility moments ahead: how you come across, decided and planned around your calendar. Toronto & worldwide.';
// Link previews: the title matches the words on the share image (public/images/share-home.jpg)
const SHARE_DESCRIPTION = 'Style Forage plans what you’ll wear on the days that matter, so you can focus on everything else.';

/** The questions as FAQPage structured data, so search and answer engines can read them */
const FAQ_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** The home page (/, and /women and /men with that side already chosen; /d redirects here). */
export const VariantD: React.FC = () => {
  // Search engines treat every version as / (canonical), but a shared link keeps its side: Facebook opens og:url
  const shareUrl = `https://styleforage.com/${prefFromPath(useLocation().pathname) ?? ''}`;
  useEffect(() => {
    const target = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return id ? document.getElementById(ANCHOR_ALIASES[id] ?? id) : null;
    };
    const first = target();
    if (first) requestAnimationFrame(() => first.scrollIntoView());
    else window.scrollTo(0, 0);
    // An old anchor followed while the page is open (e.g. /#faq) goes to its section here too
    const onHash = () => target()?.scrollIntoView({ behavior: 'smooth' });
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content={shareUrl} />
        <meta property="og:title" content={SHARE_TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta name="twitter:url" content={shareUrl} />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHARE_DESCRIPTION} />
        <script type="application/ld+json">{FAQ_SCHEMA}</script>
      </Helmet>
      <Hero />
      <Why />
      <CheckIn />
      <OnACall />
      <Handled />
      <BehindStory />
      <Pricing />
      <Questions faqs={FAQS} />
      <Closing />
      <Foot />
      <StickyAsk />
    </div>
  );
};
