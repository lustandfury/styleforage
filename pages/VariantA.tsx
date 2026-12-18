import React, { useEffect } from 'react';
import { ArrowRight, Check, MessageCircle, Plus } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { WardrobeCard } from '../components/sections/WardrobeCard';
import { CHAT, PRICE, VariantHead, startChat, useStickyCta } from '../components/variants/shared';

/**
 * Variant A: a close refinement of the live home page for the core ICP, executives and founders who are
 * on stage, on camera and across the table (Dec 10 call). Same typefaces, same brand blue for the one
 * primary action, same sage for the membership card. What changes:
 *  - one spacing scale (20px phone gutters, 80/128px section rhythm) and one type scale
 *  - fewer things competing in the hero: eyebrow, headline, one sentence, the message box
 *  - the year as a calendar of appearances, so the membership is something you can see
 *  - pricing led by the membership, with $195 as the low-risk first step
 *  - a page about half as long on a phone, and a sticky "Text Roz" bar once the hero is gone
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const section = 'py-20 md:py-28';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

/** Sample year for an on-camera executive. Each note is the kind of call Roz makes ahead of time. */
const YEAR = [
  { month: 'Jan', event: 'Board offsite', note: 'Three days, smart casual. Packed around one jacket.' },
  { month: 'Mar', event: 'Keynote, Toronto', note: 'A colour that reads from the back row and on the livestream.' },
  { month: 'Apr', event: 'Investor dinner', note: 'Straight from the office: one change, not a new outfit.' },
  { month: 'Jun', event: 'Conference week', note: 'Carry-on only. Five days from eight pieces.' },
  { month: 'Sep', event: 'Podcast taping', note: 'Camera-ready from the waist up, no logos, no noise.' },
  { month: 'Nov', event: 'TV interview', note: 'Solid colours. Fine stripes flicker on camera.' },
];

const STEPS = [
  { title: 'Text Roz what’s coming', body: 'A date, a city, a feeling you want in the room. That’s all she needs to start.' },
  { title: 'Roz builds the look', body: 'Starting with what you own, she sends one complete look, with prices for anything missing.' },
  { title: 'Concierge handles the rest', body: 'Approve by text. Orders, returns and tailoring are coordinated in the same thread.' },
];

const FAQS = [
  {
    q: 'I don’t have time for this. How much of mine does it take?',
    a: 'A few texts. You tell Roz what’s coming, approve a look, and the team handles orders, returns and alterations. No store visits required.',
  },
  {
    q: 'What does Event Readiness cover?',
    a: `For $${PRICE.event}, Roz plans a look for one event using what you own, sources any missing pieces and sends the look for approval. Concierge coordinates orders, returns and alterations in the same thread. We confirm any separate costs before you approve.`,
  },
  {
    q: 'What if I already paid for one event?',
    a: `Join within 30 days of paying for Event Readiness and the full $${PRICE.event} comes off your first year of Executive Membership. You pay $${PRICE.afterCredit.toLocaleString()}.`,
  },
  {
    q: 'Is clothing included?',
    a: 'No. Clothing and alterations are separate, and you approve every cost by text first. If a retailer gives us a discount on a purchase, the full discount is yours.',
  },
  {
    q: 'Who chooses my look?',
    a: 'Roz does. Her AI crew helps with planning and sourcing; she reviews every look and you approve it by text.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. Executive Membership works the same way for men and women.',
  },
];

const PIECES = [
  { src: '/images/keynote/reiss.webp', name: 'Cream blazer', note: 'Already yours' },
  { src: '/images/keynote/hm.webp', name: 'Cowl-neck top', note: 'H&M' },
  { src: '/images/keynote/mango.webp', name: 'Pleated trousers', note: 'Mango' },
];

const TopBar: React.FC = () => (
  <div className="absolute inset-x-0 top-0 z-20">
    <div className={`${wrap} flex h-16 items-center justify-between md:h-20`}>
      <a href="/a" className="font-serif text-[1.35rem] font-semibold uppercase tracking-[0.14em] text-stone-900">
        Style Forage
      </a>
      <nav className="flex items-center gap-6 text-sm font-medium text-stone-700" aria-label="Page">
        <a href="#year" className="hidden hover:text-stone-900 md:inline">How it works</a>
        <a href="#services" className="hidden hover:text-stone-900 md:inline">Pricing</a>
        <a href="#questions" className="hidden hover:text-stone-900 md:inline">Questions</a>
        <button
          type="button"
          onClick={() => startChat(CHAT.general)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-stone-300 px-4 text-stone-900 transition-colors hover:border-stone-900"
        >
          <MessageCircle size={15} aria-hidden />
          Text Roz
        </button>
      </nav>
    </div>
  </div>
);

const Hero: React.FC = () => (
  <section id="a-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-36 md:pb-28" aria-label="Introduction">
    <TopBar />
    <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16`}>
      <div className="min-w-0">
        <p className={eyebrow}>For executives and founders</p>
        <h1 className="mt-4 font-serif text-[clamp(3rem,13.5vw,6rem)] font-semibold leading-[0.96] tracking-[-0.02em] text-stone-900">
          Your wardrobe, handled.
        </h1>
        <p className="mt-6 max-w-[34ch] text-[19px] leading-[1.5] text-stone-700 md:text-[21px]">
          Keynotes, investor dinners, board meetings, the camera. Roz plans what you’ll wear for each one, and her team handles the rest.
        </p>
        <div className="mt-8 max-w-xl">
          <HeroComposer inputId="a-hero-request" stackOnDesktop />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Your first text is free</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Roz confirms the plan before you pay</li>
        </ul>
      </div>

      <figure className="relative mt-12 lg:mt-0">
        <div className="overflow-hidden rounded-[20px] bg-stone-100">
          <img
            src="/images/keynote/outfit.webp"
            alt="A speaker on stage in a cream blazer, brown top and wide-leg trousers."
            className="aspect-[4/5] w-full object-cover object-[50%_20%]"
            width={1024}
            height={1280}
          />
        </div>
        <figcaption className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-lg backdrop-blur sm:right-auto">
          <img src="/images/roz-avatar.jpg" alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
          <span className="min-w-0 text-[14px] leading-snug">
            <span className="block font-semibold text-stone-900">Keynote, Toronto · in 3 weeks</span>
            <span className="text-stone-600">Look approved. Hem booked Thursday.</span>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
);

const Year: React.FC = () => (
  <section id="year" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>The membership, in practice</p>
      <h2 className={`${h2} mt-4 max-w-[16ch]`}>Every appearance, planned ahead.</h2>
      <p className={`${lede} mt-5 max-w-[46ch]`}>
        Roz keeps your calendar and starts each look weeks out, so nothing is bought in a hurry. A sample year:
      </p>
    </div>
    {/* Swipes on a phone, a grid from tablet up */}
    <ol className={`${wrap} mt-10 flex snap-x snap-mandatory scroll-px-5 sm:scroll-px-8 gap-3 overflow-x-auto pb-4 [scrollbar-width:none] md:mt-14 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible lg:grid-cols-6`}>
      {YEAR.map((d) => (
        <li key={d.month} className="w-[72%] shrink-0 snap-start rounded-2xl border border-stone-200 bg-white p-5 sm:w-[44%] md:w-auto">
          <p className="font-serif text-[2rem] font-semibold leading-none text-stone-900">{d.month}</p>
          <p className="mt-6 text-[15px] font-semibold text-stone-900">{d.event}</p>
          <p className="mt-2 text-[14px] leading-[1.5] text-stone-600">{d.note}</p>
        </li>
      ))}
    </ol>
  </section>
);

const How: React.FC = () => (
  <section className={`${section} bg-sand-50`}>
    <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20`}>
      <div>
        <p className={eyebrow}>How it works</p>
        <h2 className={`${h2} mt-4 max-w-[14ch]`}>Three texts, one finished look.</h2>
        <ol className="mt-10 space-y-8 md:mt-14">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
              <span className="font-serif text-[1.75rem] font-semibold leading-none text-sage-600" aria-hidden>
                {i + 1}
              </span>
              <div>
                <h3 className="text-[18px] font-semibold text-stone-900">{s.title}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.6] text-stone-600">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* The look, as it arrives in the thread */}
      <div className="mt-12 rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7 lg:mt-0 lg:self-center">
        <div className="flex items-baseline justify-between">
          <p className="text-[15px] font-semibold text-stone-900">Your keynote look</p>
          <p className="text-[13px] text-stone-500">3 pieces</p>
        </div>
        <ul className="mt-4 grid grid-cols-3 gap-2.5">
          {PIECES.map((p) => (
            <li key={p.name}>
              <div className="overflow-hidden rounded-xl bg-stone-100">
                <img src={p.src} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </div>
              <p className="mt-2 text-[13px] font-semibold leading-tight text-stone-900">{p.name}</p>
              <p className="text-[12px] text-stone-500">{p.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-stone-100 pt-4 text-[14px] leading-[1.55] text-stone-700">
          <span className="font-semibold text-stone-900">Roz’s note:</span> wear the blazer open so the neckline shows. Try the trousers with your stage shoes before we hem them.
        </p>
        <div className="mt-4 flex justify-end">
          <span className="rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] text-white">Yes to all three. Book the hem.</span>
        </div>
      </div>
    </div>
  </section>
);

const Roz: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:items-center md:gap-16`}>
      <div className="mx-auto max-w-[320px] overflow-hidden rounded-[20px] bg-stone-100 md:max-w-none">
        <img src="/images/roz.webp" alt="Roz, founder of Style Forage." className="aspect-[4/5] w-full object-cover" loading="lazy" />
      </div>
      <div className="mt-10 md:mt-0">
        <p className={eyebrow}>Your stylist</p>
        <h2 className={`${h2} mt-4`}>Roz signs off on every look.</h2>
        <div className={`${lede} mt-6 max-w-[52ch] space-y-4`}>
          <p>
            Before Style Forage, Roz styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she keeps the wardrobes of people who are too busy to think about theirs.
          </p>
          <p>
            Her AI crew does the legwork around the clock: sourcing pieces, tracking your calendar, chasing orders and returns. Roz reviews every recommendation before you see it.
          </p>
        </div>
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-300 pt-6">
          {[
            ['Forager', 'Sources pieces'],
            ['Planner', 'Keeps your calendar'],
            ['Concierge', 'Orders and tailoring'],
          ].map(([role, job]) => (
            <div key={role}>
              <dt className="font-serif text-[1.25rem] font-semibold text-stone-900">{role}</dt>
              <dd className="mt-1 text-[13px] leading-snug text-stone-600">{job}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

// WardrobeCard (the flying member card) needs its home-page frame: a runway marker just before #services,
// and the featured card wrapped in .membership-feature.
const Pricing: React.FC = () => (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 bg-sand-50`}>
    <div className={wrap}>
      <p className={eyebrow}>Pricing</p>
      <h2 className={`${h2} mt-4 max-w-[20ch]`}>One fee for the year.</h2>
      <p className={`${lede} mt-5 max-w-[46ch]`}>
        No hourly billing and no packages to compare. Not ready to commit? Start with one event and we’ll credit it.
      </p>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        <div className="membership-feature flex">
        <article className="relative flex w-full flex-col rounded-[20px] border border-sage-700 bg-sage-900 velvet-texture p-6 text-white shadow-xl md:p-10">
          <WardrobeCard />
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">Executive Membership</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-white/80">Roz plans what you’ll wear for every date on your calendar, all year.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${PRICE.membership.toLocaleString()}</span>
            <span className="text-[15px] text-white/75">a year</span>
          </p>
          <p className="mt-2 text-[14px] text-white/70">About ${PRICE.membershipMonthly} a month, billed annually.</p>
          <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-[15px] leading-[1.5]">
            {[
              'Outfits planned around what you own, for talks, meetings and trips',
              'Roz’s team finds what’s missing and handles orders, returns and alterations',
              'Any retailer discount we get on your purchases is passed on in full',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-[#FDD245]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT.membership)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-6 text-[15px] font-semibold text-[#111113] transition-colors hover:bg-[#ECEFEA]"
          >
            Ask about membership <ArrowRight size={16} aria-hidden />
          </button>
        </article>
        </div>

        <article className="flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Start here</p>
          <h3 className="mt-3 font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">Event Readiness</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">One finished look for a date that matters.</p>
          <p className="mt-8 flex items-baseline gap-2 text-stone-900">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${PRICE.event}</span>
            <span className="text-[15px] text-stone-500">one event</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">Join within 30 days and the full ${PRICE.event} counts toward your first year.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {['A look built around pieces you own', 'Options for any gaps, priced for your approval', 'Orders, returns and alterations coordinated'].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-sage-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT.event)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Start with one event
          </button>
        </article>
      </div>
      <p className="mt-6 max-w-[60ch] text-[14px] leading-[1.55] text-stone-500">
        Clothing and alterations are separate. We text you every cost for approval first.
      </p>
    </div>
  </section>
  </>
);

const Questions: React.FC = () => (
  <section id="questions" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-50`}>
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
  <section className={`${section} bg-sand-200`}>
    <div className={wrap}>
      <h2 className="max-w-[14ch] font-serif text-[clamp(2.75rem,11vw,5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
        What’s next on your calendar?
      </h2>
      <p className={`${lede} mt-5 max-w-[40ch]`}>Tell Roz the date. She’ll tell you how she’d handle it, before you pay anything.</p>
      <div className="mt-8">
        <ClosingComposer />
      </div>
    </div>
  </section>
);

const Foot: React.FC = () => (
  <footer data-variant-footer className="border-t border-stone-200 bg-sand-50 py-10">
    <div className={`${wrap} flex flex-col gap-3 text-[13px] text-stone-500 md:flex-row md:items-center md:justify-between`}>
      <p className="font-serif text-[1.1rem] font-semibold uppercase tracking-[0.14em] text-stone-900">Style Forage</p>
      <p>Private wardrobe management · Toronto &amp; worldwide · © {new Date().getFullYear()}</p>
    </div>
  </footer>
);

/** Phone-only bar once the hero is gone: one tap into the same text flow. */
const StickyCta: React.FC = () => {
  const show = useStickyCta('a-hero');
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur transition-[opacity,transform] duration-300 motion-reduce:transition-none md:hidden ${
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'
      }`}
      aria-hidden={!show || undefined}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => startChat(CHAT.general)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-white"
      >
        <MessageCircle size={17} aria-hidden />
        Text Roz · first text free
      </button>
    </div>
  );
};

export const VariantA: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <VariantHead
        title="Style Forage | Your wardrobe, handled"
        description="For executives and founders: Roz plans what you’ll wear for every keynote, investor dinner and camera, and her team handles the rest."
      />
      <Hero />
      <Year />
      <How />
      <Roz />
      <Pricing />
      <Questions />
      <Closing />
      <Foot />
      <StickyCta />
    </div>
  );
};
