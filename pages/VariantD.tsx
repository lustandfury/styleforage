import React, { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from '../components/sections/year/yearData';
import '../components/sections/year/year.css';
import { ArrowRight, Check, Menu, MessageCircle, Plus, X } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { HeroOccasions } from '../components/sections/HeroOccasions';
import { BehindStory } from '../components/variants/BehindStory';
import { BEHIND_LAYOUTS, BehindVideo, type BehindLayout } from '../components/variants/BehindVideo';
import { FoilMark, Wordmark } from '../components/variants/FoilMark';
import { CallMock } from '../components/variants/CallMock';
import { WardrobeCard } from '../components/sections/WardrobeCard';
import { ImagePreferenceToggle } from '../components/look/LookMenu';
import { CHAT_RETAINER, RETAINER, VariantHead, startChat, useStickyCta } from '../components/variants/shared';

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

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const section = 'py-20 md:py-28';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

/** The monthly check-in, as an exchange: what the client sends, then the plan Roz texts back. */
const CHECKIN_ASK = 'Busy stretch coming: board meeting mid-January, the team offsite, Sam’s wedding and a client dinner.';
const CHECKIN_PLAN = [
  { when: 'Jan 14', what: 'Board meeting', note: 'Your navy suit, with a new knit underneath.' },
  { when: 'Feb 2–5', what: 'Team offsite', note: 'One bag for three days, packed in layers.' },
  { when: 'Feb 21', what: 'Sam’s wedding', note: 'Cocktail attire. The hem is already booked.' },
  { when: 'Mar 10', what: 'Client dinner', note: 'Straight from the office, with one easy swap.' },
];
const RITUALS = [
  { title: 'A wardrobe that works together', body: 'Style Forage starts with what you own and fills only the gaps, so every piece earns its place.' },
  { title: 'A short check-in each month', body: 'Send a note about what’s ahead. Your outfits are planned and waiting before the week begins.' },
  { title: 'Tailoring, out of sight', body: 'Hems, fittings and alterations happen in the background. You just find things fitting better.' },
  { title: 'Shopping without the shopping', body: 'When something new is worth having, Style Forage finds it and handles the order and any returns.' },
  { title: 'Current, and still you', body: 'Style Forage keeps an eye on what’s new and brings in only what suits you, so your style keeps evolving while staying on trend.' },
];

const FAQS = [
  {
    q: 'How much of my time does this take?',
    a: 'Very little. A short check-in each month and a quick yes or no on anything we suggest. The first few weeks take a bit more while we get to know your wardrobe.',
  },
  {
    q: 'Who will I be talking to?',
    a: 'Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but your looks and your questions go to her.',
  },
  {
    q: 'How does the retainer work?',
    a: 'You pay one fee each season and Style Forage looks after your wardrobe for that whole stretch. The longer we work with you, the better we know what suits you.',
  },
  {
    q: 'Is clothing included?',
    a: 'No. Clothing and alterations are separate, and you approve every cost by text first. If a retailer gives us a discount on a purchase, the full discount is yours.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. The retainer works the same way for men and women.',
  },
  {
    q: 'Can I try it before a retainer?',
    a: `Yes. Start with Event Styling for one event, $${RETAINER.event}. If you go on retainer within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];

const NAV = [
  { href: '#how', label: 'How it works' },
  { href: '#services', label: 'Retainer' },
  { href: '#questions', label: 'Questions' },
];

/** Top bar. On phones the links and the Women / Men switch fold into a menu; Text Style Forage stays in view. */
const TopBar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  return (
    <div className="absolute inset-x-0 top-0 z-30">
      <div className={`${wrap} flex h-16 items-center justify-between md:h-20`}>
        <a href="/d" aria-label="Style Forage" className="font-serif text-[1.15rem] font-semibold uppercase tracking-[0.14em] text-stone-900 sm:text-[1.35rem]">
          <Wordmark />
        </a>
        <nav className="flex items-center gap-2 text-sm font-medium text-stone-700 md:gap-6" aria-label="Page">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="hidden hover:text-stone-900 md:inline">{n.label}</a>
          ))}
          {/* Women / Men imagery: the site's own switch, shared with the home page */}
          <ImagePreferenceToggle className="hidden md:grid" small />
          <button
            type="button"
            onClick={() => startChat(CHAT_RETAINER.general)}
            className="hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-stone-300 px-4 text-stone-900 transition-colors hover:border-stone-900 md:inline-flex"
          >
            {/* Desktop only: on phones the hero's composer and the floating button carry the text-us */}
            <MessageCircle size={15} aria-hidden />
            Text Style Forage
          </button>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 grid h-11 w-11 place-items-center rounded-full text-stone-900 md:hidden"
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </nav>
      </div>
      <div
        id={menuId}
        hidden={!open}
        className="mx-4 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl md:hidden"
      >
        <ul>
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} onClick={() => setOpen(false)} className="flex min-h-[48px] items-center rounded-xl px-4 text-[16px] font-medium text-stone-900 hover:bg-stone-50">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-1 border-t border-stone-100 px-4 pt-4 pb-2">
          <p className="mb-2 text-[13px] text-stone-500">Show photos of</p>
          <ImagePreferenceToggle className="" />
        </div>
      </div>
    </div>
  );
};

const Hero: React.FC = () => (
  <section id="d-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-32 md:pb-24" aria-label="Introduction">
    <TopBar />
    <div className={`${wrap} [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-14`}>
      <div className="min-w-0">
        <p className={eyebrow}>Personal wardrobe care · Toronto</p>
        <h1 className="mt-4 max-w-[12ch] font-serif text-[clamp(3rem,13vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
          Your life is full by design.
        </h1>
        <p className="mt-6 max-w-[36ch] text-[19px] leading-[1.5] text-stone-700 md:text-[21px]">
          Style Forage keeps your wardrobe in step with your calendar, so the right outfit is ready before you need it.
        </p>
        <div className="mt-8 max-w-xl">
          <HeroComposer inputId="d-hero-request" stackOnDesktop buttonLabel="Text Style Forage" leadOccasion="a new role in finance" />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Every message read by a real stylist</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Nothing to pay until your plan is confirmed</li>
        </ul>
      </div>
      {/* The live home page's situations: a photo per occasion, with the text Roz would send, cycling on a timer */}
      <div className="min-w-0 lg:w-[117.647%] lg:[zoom:0.85]">
        <HeroOccasions order={['New role', 'Trip', 'Keynote', 'Gifts']} slideSeconds={4.55} />
      </div>
    </div>
  </section>
);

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
            A quick note about the weeks ahead becomes a plan: what to wear, what to pack, what needs a tailor.
          </p>
        </div>
        <div ref={ref} className="mt-12 rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7 lg:mt-0" aria-label="A sample check-in with Style Forage">
          <div className={`flex justify-end ${show(1)}`}>
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] leading-snug text-white">{CHECKIN_ASK}</p>
          </div>
          <div className="mt-4 flex items-center gap-3 border-b border-stone-100 pb-4">
            <img src="/images/roz-avatar.jpg" alt="" className={`h-9 w-9 shrink-0 rounded-full object-cover ${show(2)}`} />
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
                <span className="text-[13px] font-semibold text-sage-700">{n.when}</span>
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
        <h2 className={`${h2} mt-4`}>Hop on a call. Leave with the outfit.</h2>
        <p className={`${lede} mt-6 max-w-[30rem]`}>
          For the evenings that matter, plan it with Style Forage face to face. Hold things up to the camera, we pull
          what&rsquo;s missing, and anything you need is ordered in time to arrive before the day.
        </p>
        <ul className="mt-8 space-y-3 text-[15px] text-stone-700">
          {['Start from what you already own', 'See the full look before you commit', 'Missing pieces ordered ahead, delivered before the date'].map((t) => (
            <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-[#9a7228]" aria-hidden />{t}</li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => startChat({ request: 'I’d like to plan an outfit with you on a call.', answers: { need: 'occasion' } })}
          className="mt-9 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-stone-700"
        >
          Book a call <ArrowRight size={17} aria-hidden />
        </button>
      </div>
      <div>
        <CallMock />
        <p className="mt-3 text-center text-[12px] text-stone-400">Sample call, for illustration.</p>
      </div>
    </div>
  </section>
);

/** The "better morning" photo, by the Women / Men switch: a client at ease at home, phone in hand. */
const MORNING = {
  women: { src: '/images/morning-women.webp', position: '76% 35%' },
  men: { src: '/images/morning-men.webp', position: '68% 40%' },
};
const useImagePref = (): 'women' | 'men' => {
  const [pref, setPref] = useState<'women' | 'men'>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });
  useEffect(() => {
    const update = (e: Event) => setPref((e as CustomEvent).detail === 'men' ? 'men' : 'women');
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);
  return pref;
};

/**
 * Played by scrolling, like the check-in: first today's note lands on the client's phone, then the retainer's list
 * fills in item by item; scrolling up rewinds it. The note waits for the photo's foot to be on screen. Side by side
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
      // The note lands once the photo's foot (where it sits) is on screen
      const note = foot <= vh * 0.95;
      setNoteIn(note);
      if (!note) return setShown(0);
      if (window.matchMedia('(min-width: 1024px)').matches) {
        // Side by side, the list is already in view: it fills in over the next stretch, as the photo keeps rising
        const p = Math.min(1, Math.max(0, (vh * 0.95 - foot) / (vh * 0.4)));
        setShown(Math.round(p * RITUALS.length));
      } else {
        // Stacked, the list follows its own position
        setShown(Math.round(scrollProgress(listRef.current, 0.6) * RITUALS.length));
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
            <h2 className="mt-4 max-w-[14ch] font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]">Fewer clothes, better mornings.</h2>
          </div>
          <p className={`${lede} mt-6 md:mt-0`}>
            The thinking happens before you wake up. By the time you&rsquo;ve poured the coffee, today is already sorted.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
          {/* A client's morning, with today's note from Style Forage landing on their phone */}
          <figure ref={figRef} className="relative">
            <div className="overflow-hidden rounded-[24px] bg-stone-100">
              <img
                src={morning.src}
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
                <img src="/images/roz-avatar.jpg" alt="" className="h-9 w-9 shrink-0 rounded-full object-cover" />
                <span className="min-w-0 text-[13px] leading-snug text-stone-700">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-stone-900">Style Forage</span>
                    <span className="text-[11px] text-stone-400">7:12 AM</span>
                  </span>
                  <span className="mt-0.5 block">
                    Brunch at 11: the cream knit and your white trainers. Rain later, so bring the new trench we picked last week.
                  </span>
                </span>
              </span>
            </figcaption>
          </figure>

          <div>
          <h3 id="how-list" className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">What the retainer takes care of</h3>
          <ol ref={listRef} aria-labelledby="how-list" className="mt-4 divide-y divide-stone-200 border-y border-stone-200">
            {RITUALS.map((r, i) => (
              <li key={r.title} className={`grid grid-cols-[3rem_1fr] gap-4 py-6 ${stepIn(shown, i + 1)}`}>
                <span className="font-serif text-[1.5rem] font-semibold leading-none text-[#9a7228]" aria-hidden>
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
// How the card marks its arrival, in place of the gold trace: three options to choose between, on /d with
// ?land=glint|polish|settle (default glint). A small picker under the panel flips between them. Remove once chosen.
const LANDINGS = { glint: 'Glint', polish: 'Polish', settle: 'Settle' } as const;
type Landing = keyof typeof LANDINGS;
const useLanding = () => {
  const [land, setLand] = useState<Landing>(() => {
    const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('land');
    return q && q in LANDINGS ? (q as Landing) : 'glint';
  });
  const choose = (k: Landing) => {
    const url = new URL(window.location.href);
    url.searchParams.set('land', k);
    // Reload so the card flies in again with the new landing
    window.location.replace(url.toString());
  };
  return [land, choose, typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('land')] as const;
};

/**
 * Roz's section: the cut-out photo (live) or, on /d?behind=reel|band|centre|card, one of the video layouts being
 * considered, with a picker to flip between them. Remove once one is chosen.
 */
const Behind: React.FC = () => {
  const [layout, setLayout] = useState<BehindLayout | null>(() => {
    const q = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('behind');
    return q && q in BEHIND_LAYOUTS ? (q as BehindLayout) : null;
  });
  if (!layout) return <BehindStory />;
  const choose = (k: BehindLayout) => {
    const url = new URL(window.location.href);
    url.searchParams.set('behind', k);
    window.history.replaceState(null, '', url.toString());
    setLayout(k);
  };
  const picker = (
    <div className="mt-10 flex justify-center">
      <div className="flex gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-lg">
        <span className="px-3 py-1.5 text-[12px] text-stone-500">Video layout</span>
        {(Object.keys(BEHIND_LAYOUTS) as BehindLayout[]).map((k) => (
          <button key={k} type="button" onClick={() => choose(k)} aria-pressed={layout === k}
            className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${layout === k ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
            {BEHIND_LAYOUTS[k]}
          </button>
        ))}
      </div>
    </div>
  );
  return <BehindVideo layout={layout} picker={picker} />;
};

const Pricing: React.FC = () => {
  const [land, choose, picking] = useLanding();
  return (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>The retainer</p>
      <h2 className={`${h2} mt-4 max-w-[18ch]`}>Keep Style Forage on retainer.</h2>
      <p className={`${lede} mt-5 max-w-[48ch]`}>
        One simple fee each season covers it all. If you’d like to try us first, start with a single event.
      </p>

      <div className="mt-12 grid gap-5 [container-type:inline-size] md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        {/* The white retainer panel with a platinum card: the all-light look for this audience */}
        <div className={`membership-feature platinum quiet land-${land} flex`}>
        <article className="relative flex w-full flex-col rounded-[20px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-6 text-stone-900 shadow-xl md:p-10">
          <WardrobeCard program="retainer" finish="platinum" />
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">The Wardrobe Retainer</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">Your wardrobe, looked after every season.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="text-[15px] text-stone-500">from</span>
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-500">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-500">That’s ${RETAINER.monthly} a month, billed each season.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {[
              'A wardrobe edited and built around what you own',
              'Outfits planned ahead for what’s on your calendar',
              'Tailoring and alterations taken care of',
              'Shopping, orders and returns handled, with every cost approved by you',
              'Any retailer discount we get on your purchases is passed on in full',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-[#9a7228]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 rounded-xl border border-stone-200 bg-white p-4 text-[14px] leading-[1.55] text-stone-600">
            <span className="block font-semibold text-stone-900">Founding clients</span>
            The first clients help shape how Style Forage grows, and keep their starting rate for as long as they stay.
          </p>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT_RETAINER.retainer)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-stone-700"
          >
            Ask about a retainer <ArrowRight size={16} aria-hidden />
          </button>
        </article>
        </div>

        <article className="membership-beside flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Start here</p>
          <h3 className="mt-3 font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">Event Styling</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">One finished look for a date that matters, mostly from what you own.</p>
          <p className="mt-8 flex items-baseline gap-2 text-stone-900">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">Go on retainer within 30 days and the full ${RETAINER.event} counts toward your first quarter.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {['A look built around pieces you own', 'Options for any gaps, priced for your approval', 'Orders, returns and alterations handled'].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-sage-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT_RETAINER.event)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Start with one event
          </button>
        </article>
      </div>
      <p className="mt-6 max-w-[60ch] text-[14px] leading-[1.55] text-stone-500">
        Clothing and alterations are separate. Style Forage texts you every cost for approval first.
      </p>
      {picking && (
        <div className="mt-8 flex justify-center">
          <div className="flex gap-1 rounded-full border border-stone-200 bg-white p-1 shadow-lg">
            <span className="px-3 py-1.5 text-[12px] text-stone-500">Card landing</span>
            {(Object.keys(LANDINGS) as Landing[]).map((k) => (
              <button key={k} type="button" onClick={() => choose(k)} aria-pressed={land === k}
                className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${land === k ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
                {LANDINGS[k]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  </section>
  </>
  );
};

const Questions: React.FC = () => (
  <section id="questions" className={`${section} scroll-mt-4 bg-sand-50`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
      <div>
        <p className={eyebrow}>Questions</p>
        <h2 className={`${h2} mt-4`}>Before you text.</h2>
      </div>
      <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200 md:mt-0">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group">
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <span className="text-[17px] font-semibold leading-snug text-stone-900">{q}</span>
              <Plus size={20} className="shrink-0 text-stone-500 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden />
            </summary>
            <p className="max-w-[60ch] pb-6 text-[16px] leading-[1.6] text-stone-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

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

const Foot: React.FC = () => (
  <footer data-variant-footer className="border-t border-stone-200 bg-sand-50 py-14">
    {/* Signed off with the card's mark in gold foil, over the wordmark */}
    <div className={`${wrap} flex flex-col items-center text-center text-[13px] text-stone-500`}>
      <FoilMark className="h-[96px]" />
      <p className="mt-5 font-serif text-[1.1rem] font-semibold uppercase tracking-[0.14em] text-stone-900">Style Forage</p>
      <p className="mt-2">Personal wardrobe care · Toronto &amp; worldwide · © {new Date().getFullYear()}</p>
    </div>
  </footer>
);

/** Phone-only bar once the hero is gone: one tap into the same text flow. */
/** The floating "Text Style Forage" button, with Roz's photo, like the home page's: just the pill, no bar behind it. Shows once the hero has
 *  scrolled away, and steps aside while another way to text (pricing, the closing box, the footer) is on screen. */
const StickyCta: React.FC = () => {
  const show = useStickyCta('d-hero');
  return (
    <div
      className={`pointer-events-none fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[24rem] transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
      aria-hidden={!show || undefined}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => startChat(CHAT_RETAINER.general)}
        className={`flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand pl-2.5 pr-6 text-[16px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(31,95,214,0.55)] transition-transform hover:-translate-y-0.5 ${show ? 'pointer-events-auto' : ''}`}
      >
        <img src="/images/roz-avatar.jpg" alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/80" />
        Text Style Forage
      </button>
    </div>
  );
};

export const VariantD: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <VariantHead
        title="Style Forage | Your life is full by design"
        description="For long days in tech, finance, law, consulting and medicine: keep Style Forage on retainer and your wardrobe stays in step with your calendar."
      />
      <Hero />
      <CheckIn />
      <OnACall />
      <How />
      <Behind />
      <Pricing />
      <Questions />
      <Closing />
      <Foot />
      <StickyCta />
    </div>
  );
};
