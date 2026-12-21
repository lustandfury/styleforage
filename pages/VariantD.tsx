import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RozAvatar } from '../components/ui/RozAvatar';
import { useReducedMotion } from '../components/sections/year/yearData';
import '../components/sections/year/year.css';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { HeroOccasions } from '../components/sections/HeroOccasions';
import { BehindStory } from '../components/variants/BehindStory';
import { CallMock } from '../components/variants/CallMock';
import { Helmet } from 'react-helmet-async';
import { Button } from '../components/ui/Button';
import { srcSetFor } from '../utils/srcSet';
import { CHAT_RETAINER, RETAINER, startChat } from '../components/variants/shared';
import {
  CHECKIN_ASK, CHECKIN_PLAN, Foot, Questions, StickyCta, TopBar, eyebrow, h2, lede, section, useImagePref, wrap,
} from '../components/variants/SiteChrome';

/**
 * Variant D: A's structure and visual system carrying C's positioning (the retainer for long-hours
 * professionals; strategy/icp-long-hours-professionals.md).
 *  - from A: the spacing and type scale, the finished look in the thread, Roz and her crew,
 *    the pricing layout with the flying member card, the sticky phone bar
 *  - from C: "Your life is full by design", the monthly check-in (animated), the way Roz works, Roz herself, retainer pricing
 *    (from $1,500 a quarter, $195 to start), the FAQ and the close; always light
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
  { title: 'A clear sense of how you come across', body: 'It starts with where your work is going and the rooms you’ll be in. What still fits that stays; what doesn’t is replaced as the calendar calls for it.' },
  { title: 'A short check-in each month', body: 'Send a note about what’s ahead. Every decision is made and waiting before the week begins.' },
  { title: 'Tailoring, out of sight', body: 'Hems, fittings and alterations happen in the background. You just find things fitting better.' },
  { title: 'Shopping without the shopping', body: 'When something new is worth having, Style Forage finds it and handles the order and any returns.' },
  { title: 'Right for each room, still you', body: 'A board meeting, a podcast and a client dinner each ask for something different. Each is adapted from the same picture of you, so you’re recognisably yourself in all of them.' },
];

const FAQS = [
  {
    q: 'How much of my time does this take?',
    a: 'Very little. A short check-in each month and a quick yes or no on anything we suggest. The first few weeks take a bit more while we get to know your wardrobe.',
  },
  {
    q: 'Who will I be talking to?',
    a: 'Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but every decision about what you wear, and every question, goes to her.',
  },
  {
    q: 'How does ongoing help work?',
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
    a: `Yes. One event is $${RETAINER.event}. If you continue with ongoing help within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];


/** How long after the page has loaded the hero's marble is fetched (see useMarbleReady) */
const MARBLE_DELAY_MS = 2000;

/**
 * True once the hero's marble (index.css: hero-marble) has downloaded. It is fetched 2 s after the page has loaded,
 * not at load: on a slow phone the load event can fire before the headline's paint is recorded, and a download that
 * starts before that paint is counted against the largest paint (Netlify's Lighthouse dropped from 93 to 82 with the
 * fetch at load, Dec 21). The CSS picks the same file by the same breakpoint.
 */
function useMarbleReady(): boolean {
  const afterLoad = useAfterLoad();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!afterLoad) return;
    let img: HTMLImageElement | null = null;
    const timer = window.setTimeout(() => {
      img = new Image();
      img.onload = () => setReady(true);
      img.src = window.matchMedia('(min-width: 768px)').matches ? '/images/textures/marble-1600.webp' : '/images/textures/marble-900.webp';
    }, MARBLE_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      if (img) img.onload = null;
    };
  }, [afterLoad]);
  return ready;
}

const Hero: React.FC = () => {
  const marbleReady = useMarbleReady();
  const heroRef = useRef<HTMLElement>(null);
  const slabRef = useRef<HTMLDivElement>(null);
  // As the hero scrolls away the marble slab (pinned to the screen) grows steadily by up to a quarter and fades, slowly
  // at first, to nothing, done by the time 85% of the hero has passed; transform and opacity only. Reduced motion leaves it still.
  useScrollDriven(
    useReducedMotion(),
    () => {
      const el = slabRef.current;
      const hero = heroRef.current;
      if (!el || !hero) return;
      const p = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * 0.85)));
      el.style.transform = `scale(${1 + 0.25 * p})`;
      el.style.opacity = String(1 - p * p);
    },
    () => {},
  );
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const slidesRef = useRef<HTMLDivElement>(null);
  // Stacked (below lg), how far the slideshow starts above its place: just under the headline (index.css: hero-slides-unfold).
  // offsetTop ignores the entrance transforms, so this is the settled layout.
  useLayoutEffect(() => {
    const h1 = h1Ref.current;
    const slides = slidesRef.current;
    if (!h1 || !slides || window.matchMedia('(min-width: 1024px)').matches) return;
    const lift = slides.offsetTop - (h1.offsetTop + h1.offsetHeight) - 28;
    slides.style.setProperty('--hero-lift', `${Math.max(0, lift)}px`);
  }, []);
  return (
  <section ref={heroRef} id="d-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-32 md:pb-24" aria-label="Introduction">
    {/* White marble behind the hero: a screen-high slab pinned while the hero scrolls, spreading and dissolving as it
        goes (index.css: hero-marble); the content after it is positioned, so it stays on top without
        a stacking context that would trap the fixed top bar */}
    <div className={`hero-marble ${marbleReady ? 'is-ready' : ''}`} aria-hidden="true">
      <div ref={slabRef} className="hero-marble-slab" />
    </div>
    <TopBar />
    {/* The headline and the slideshow fade up together first, then everything else (index.css: hero-headline,
        hero-with-headline, hero-after). Stacked, the slideshow starts just under the headline and glides down as the
        intro, message box and checks (hero-after-late) fade in above it. */}
    <div className={`${wrap} relative [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-14`}>
      <div className="min-w-0">
        <p className={`${eyebrow} hero-after`}>Personal image and wardrobe · Toronto</p>
        <h1 ref={h1Ref} className="hero-headline mt-4 max-w-[12ch] font-serif text-[clamp(3rem,13vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
          Your life is full by design.
        </h1>
        <p className="hero-after hero-after-late mt-6 max-w-[36ch] text-[19px] leading-[1.5] text-stone-700 md:text-[21px]">
          Style Forage works out how you want to come across, then plans what you wear around your calendar. You just say yes.
        </p>
        <div className="hero-after hero-after-late mt-8 max-w-xl">
          <HeroComposer inputId="d-hero-request" stackOnDesktop buttonLabel="Text Style Forage" leadOccasion="a new role in finance" />
        </div>
        <ul className="hero-after hero-after-late mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Every message read by a real stylist</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Nothing to pay until your plan is confirmed</li>
        </ul>
      </div>
      {/* The live home page's situations: a photo per occasion, with the text Roz would send, cycling on a timer */}
      <div ref={slidesRef} className="hero-with-headline min-w-0">
        <HeroOccasions order={['New role', 'Keynote', 'Trip', 'Gifts']} slideSeconds={4.55} />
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
  const vh = window.innerHeight;
  const start = vh * from; // `from`: where the top edge must reach (fraction of the viewport) before it begins
  const end = Math.max(vh * 0.95 - height, vh * 0.12);
  return Math.min(1, Math.max(0, (start - top) / Math.max(1, start - end)));
};

/**
 * Runs `update` on mount and then at most once a frame while the page scrolls or resizes. With reduced motion it
 * runs `still` once instead (show the finished state).
 */
const useScrollDriven = (reduced: boolean, update: () => void, still: () => void) => {
  const fns = useRef({ update, still });
  fns.current = { update, still };
  useEffect(() => {
    if (reduced) {
      fns.current.still();
      return;
    }
    let frame = 0;
    const run = () => {
      frame = 0;
      fns.current.update();
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reduced]);
};

/** Fade-and-rise classes for a scroll-played step: shown once `step` reaches `from`. */
const stepIn = (step: number, from: number) =>
  `transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${step >= from ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'}`;

/**
 * The monthly check-in (from /c), played by scrolling: as the card rises through the viewport the client's message
 * lands, Roz types, her plan fills in line by line, and the client says yes. Scrolling back up rewinds it. It
 * finishes once the whole card is on screen (or, on phones where the card is taller, once its top nears the top),
 * so nobody has to scroll far to see the end. Everything keeps its place from the start, so nothing jumps; reduced
 * motion shows the finished exchange.
 */
const CHECKIN_STEPS = 8;
const CheckIn: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // 0 nothing yet · 1 their message · 2 Roz typing · 3 Roz's note · 4–7 each plan line · 8 their reply
  const [step, setStep] = useState(0);
  useScrollDriven(
    reduced,
    () => ref.current && setStep(Math.round(scrollProgress(ref.current) * CHECKIN_STEPS)),
    () => setStep(CHECKIN_STEPS),
  );
  const show = (from: number) => stepIn(step, from);

  return (
    <section id="checkin" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
      <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-20`}>
        <div>
          <p className={eyebrow}>The monthly check-in</p>
          <h2 className={`${h2} mt-4 max-w-[14ch]`}>Tell Style Forage what’s coming. We handle the rest.</h2>
          <p className={`${lede} mt-5 max-w-[44ch]`}>
            A quick note about the weeks ahead becomes a plan: what each one calls for, what to wear, what needs a tailor.
          </p>
        </div>
        <div ref={ref} className="mt-12 rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7 lg:mt-0" aria-label="A sample check-in with Style Forage">
          <div className={`flex justify-end ${show(1)}`}>
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] leading-snug text-white">{CHECKIN_ASK}</p>
          </div>
          <div className="mt-4 flex items-center gap-3 border-b border-stone-100 pb-4">
            <RozAvatar className={show(2)} />
            <div className="relative min-h-[2.5rem] flex-1">
              {step === 2 && (
                <span className="year-dots absolute left-0 top-1/2 -translate-y-1/2 text-stone-500" aria-hidden><i /><i /><i /></span>
              )}
              <p className={`text-[15px] leading-snug text-stone-800 ${show(3)}`}>
                <span className="font-semibold text-stone-900">Roz:</span> Here’s your winter. All from your wardrobe except one new knit.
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
        <p className={eyebrow}>Plan it together</p>
        <h2 className={`${h2} mt-4`}>Hop on a call. Leave with it decided.</h2>
        <p className={`${lede} mt-6 max-w-[30rem]`}>
          For a pitch, a panel or a first week, talk it through face to face. Say who&rsquo;ll be in the room and hold
          things up to the camera. We decide what works, and anything missing is ordered to arrive before the day.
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

/**
 * Played by scrolling, like the check-in: first today's note lands on the client's phone, then the retainer's list
 * fills in item by item; scrolling up rewinds it. The note lands as the photo's foot reaches the bottom of the screen. Side by side
 * (lg), the list then fills as the photo keeps rising; stacked, it follows its own position, so nothing plays off
 * screen. Reduced motion shows it all.
 */
const How: React.FC = () => {
  const morning = MORNING[useImagePref()];
  const reduced = useReducedMotion();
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
      const land = vh * 1.08;
      const note = foot <= land;
      setNoteIn(note);
      if (!note) return setShown(0);
      if (window.matchMedia('(min-width: 1024px)').matches) {
        // Side by side, the list is already in view: it fills in as the photo finishes rising, and is complete by the
        // time the whole photo (and the list beside it) is on screen
        const done = vh * 0.92;
        const p = Math.min(1, Math.max(0, (land - foot) / (land - done)));
        setShown(Math.round(p * RITUALS.length));
      } else {
        // Stacked, the list follows its own position, starting as it comes up the screen and complete once all of
        // it is in view
        setShown(Math.round(scrollProgress(listRef.current, 0.9) * RITUALS.length));
      }
    },
    () => {
      setNoteIn(true);
      setShown(RITUALS.length);
    },
  );
  return (
    <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200`}>
      <div className={wrap}>
        <div className="md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-16">
          <div>
            <p className={eyebrow}>How it works</p>
            <h2 className="mt-4 max-w-[14ch] font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]">Fewer decisions, better mornings.</h2>
          </div>
          <p className={`${lede} mt-6 md:mt-0`}>
            The decisions are made before you wake up. By the time you&rsquo;ve poured the coffee, today is already sorted.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
          {/* A client's morning, with today's note from Style Forage landing on their phone */}
          <figure ref={figRef} className="relative">
            <div className="overflow-hidden rounded-[24px] bg-stone-100">
              <img
                src={morning.src}
                srcSet={srcSetFor(morning.src)}
                sizes="(min-width: 1024px) 55vw, 100vw"
                alt="A Style Forage client at home on a relaxed morning, checking their phone."
                style={{ objectPosition: morning.position }}
                className="aspect-[4/5] w-full object-cover sm:aspect-[5/4]"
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

          <div>
          <h3 id="how-list" className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">What ongoing help takes care of</h3>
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
// When the card plugs in, the card itself does nothing more: the panel's hairline edge fades in and its contents
// come up in order (.land-settle in WardrobeCard.css).
const Pricing: React.FC = () => {
  const showCard = useAfterLoad();
  return (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>Price</p>
      <h2 className={`${h2} mt-4 max-w-[18ch]`}>Everything on your calendar, or one event.</h2>
      <p className={`${lede} mt-5 max-w-[48ch]`}>
        One fee each quarter covers it all. Or start with a single event.
      </p>

      <div className="mt-12 grid gap-5 [container-type:inline-size] md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        {/* The white retainer panel with a platinum card: the all-light look for this audience */}
        <div className={`membership-feature platinum quiet land-settle flex`}>
        <article className="relative flex w-full flex-col rounded-[20px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-6 text-stone-900 shadow-xl md:p-10">
          {showCard && <Suspense fallback={null}><WardrobeCard program="retainer" finish="platinum" /></Suspense>}
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">Ongoing</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">Your whole calendar, quarter by quarter.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="text-[15px] text-stone-500">from</span>
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-500">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-500">That’s ${RETAINER.monthly} a month, billed each quarter.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {[
              'How you want to come across, worked out together',
              'What to wear planned ahead for what’s on your calendar',
              'A wardrobe edited to match: what stays, what goes, what’s missing',
              'Tailoring and alterations taken care of',
              'Shopping, orders and returns handled, with every cost approved by you',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-gold-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 rounded-xl border border-stone-200 bg-white p-4 text-[14px] leading-[1.55] text-stone-600">
            <span className="block font-semibold text-stone-900">Founding clients</span>
            The first clients help shape how Style Forage grows, and keep their starting rate for as long as they stay.
          </p>
          <div className="flex-1" />
          <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.retainer)} className="mt-10">
            <MessageCircle size={17} aria-hidden /> Ask about ongoing help
          </Button>
          <a href="/ongoing" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700">
            What’s included <ArrowRight size={14} aria-hidden />
          </a>
        </article>
        </div>

        <article className="membership-beside flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Start here</p>
          <h3 className="mt-3 font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">One event</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">For one high-visibility moment: a talk, an interview, a first week, a camera.</p>
          <p className="mt-8 flex items-baseline gap-2 text-stone-900">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">Continue with ongoing help within 30 days and the full ${RETAINER.event} counts toward your first quarter.</p>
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
          <a href="/one-event" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700">
            How one event works <ArrowRight size={14} aria-hidden />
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
      <p className={`${lede} mt-5 max-w-[42ch]`}>Tell Style Forage. You’ll hear how we’d approach it before you pay anything.</p>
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
// /ongoing owns "personal stylist on retainer"; the home page takes the broader search (strategy/landing-pages-and-search.md)
const TITLE = 'Style Forage | Personal Stylist in Toronto';
const SHARE_TITLE = 'Style Forage | Your life is full by design';
// Search results: keeps "personal stylist" and Toronto for local search
const DESCRIPTION =
  'A personal stylist for professionals with high-visibility moments ahead: how you come across, decided and planned around your calendar. Toronto & worldwide.';
// Link previews: matches the share image (public/images/share-home.jpg), its headline and its line
const SHARE_DESCRIPTION = "How you come across, worked out with Roz, then planned around your calendar: the board meeting, the podcast, the new role.";

/** The questions as FAQPage structured data, so search and answer engines can read them */
const FAQ_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** The home page (/; /d redirects here). */
export const VariantD: React.FC = () => {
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
        <meta property="og:url" content="https://styleforage.com/" />
        <meta property="og:title" content={SHARE_TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta name="twitter:url" content="https://styleforage.com/" />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHARE_DESCRIPTION} />
        <script type="application/ld+json">{FAQ_SCHEMA}</script>
      </Helmet>
      <Hero />
      <CheckIn />
      <OnACall />
      <How />
      <BehindStory />
      <Pricing />
      <Questions faqs={FAQS} />
      <Closing />
      <Foot />
      <StickyCta />
    </div>
  );
};
