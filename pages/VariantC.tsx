import React, { useEffect } from 'react';
import { ArrowRight, Check, MessageCircle, Plus } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { CHAT_RETAINER as CHAT_C, RETAINER, VariantHead, startChat, useStickyCta } from '../components/variants/shared';
import { WardrobeCard } from '../components/sections/WardrobeCard';

/**
 * Variant C: the retainer for long-hours professionals (Bertrand's in-person pitch, Dec 18; see
 * strategy/icp-long-hours-professionals.md). Same product, new packaging:
 *  - "Your life is full by design" (the line that held the room) leads, instead of "Your wardrobe, handled"
 *  - Roz as a person you retain, like the gardener or the laundry service, not a membership or a tool
 *  - the service as four rituals: capsule, 90-day check-ins, seasonal alterations, pooled shopping
 *  - test pricing: from $1,500 a quarter, with the $195 single event as the way in. This is a market
 *    test; the response sets the price. The live offers ($2,000/year) are unchanged elsewhere.
 *  - the member card flies in and plugs into the retainer panel, printed as a client card, not a membership
 *  - always light: in Bert's words, light mode "seems to un-SaaSify it" (App.tsx forces it on /c)
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const section = 'py-20 md:py-28';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.5rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

/** The help they already pay for; Roz joins the list. */
const ALREADY = [
  { who: 'The garden', when: 'every other week' },
  { who: 'The laundry', when: 'pickup on Tuesdays' },
  { who: 'Dry cleaning', when: 'as needed' },
];

/** The service, as Roz runs it through the year */
const RITUALS = [
  {
    title: 'A capsule, not a closet full',
    body: 'Roz builds 20 to 30 pieces that all work together, starting with what you own. You buy less and wear more of it.',
  },
  {
    title: 'Your next 90 days, once a month',
    body: 'Share what’s coming: board meetings, weddings, offsites, travel. Roz plans each outfit ahead and texts it the week before, so getting dressed takes thirty seconds.',
  },
  {
    title: 'Alterations, once a season',
    body: 'No courier runs and no tailor on your to-do list. Roz gathers what needs work and handles it in one batch.',
  },
  {
    title: 'The brands you already wear',
    body: 'Theory, Suitsupply, Vince, Frame. Roz’s team finds the right piece and handles orders and returns. Any retailer discount we get goes to you.',
  },
];

/** A sample of what a monthly check-in turns into */
const NINETY = [
  { when: 'Jan 14', what: 'Board meeting', note: 'Navy suit you own, new knit underneath.' },
  { when: 'Feb 2–5', what: 'Offsite, Muskoka', note: 'Packed: one bag, three days, two layers.' },
  { when: 'Feb 21', what: 'A friend’s wedding', note: 'Cocktail attire. The hem is already booked.' },
  { when: 'Mar 10', what: 'Client dinner', note: 'Straight from the office: one swap.' },
];

const FAQS = [
  {
    q: 'How much of my time does this take?',
    a: 'A monthly check-in, about fifteen minutes by text or call, plus a yes or no on anything Roz suggests buying. The first season takes a little longer while she builds your capsule.',
  },
  {
    q: 'Am I texting Roz or a bot?',
    a: 'It’s Roz’s own number. Her AI crew helps with sourcing, orders and scheduling in the same thread, but Roz picks every look and handles anything that needs judgement.',
  },
  {
    q: 'Why a retainer and not a package?',
    a: 'Because your calendar doesn’t come in packages. You keep Roz the way you keep anyone who looks after part of your life: she knows your wardrobe, your schedule and what suits you, and that knowledge builds over time.',
  },
  {
    q: 'Is clothing included?',
    a: 'No. Clothing and alterations are separate, and you approve every cost by text first. Most of your capsule starts with what you already own.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. The retainer works the same way for men and women.',
  },
  {
    q: 'Can I try it before a retainer?',
    a: `Yes. Start with one event for $${RETAINER.event}. If you go on retainer within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];

const TopBar: React.FC = () => (
  <div className="absolute inset-x-0 top-0 z-20">
    <div className={`${wrap} flex h-16 items-center justify-between md:h-20`}>
      <a href="/c" className="font-serif text-[1.35rem] font-semibold uppercase tracking-[0.14em] text-stone-900">
        Style Forage
      </a>
      <nav className="flex items-center gap-6 text-sm font-medium text-stone-700" aria-label="Page">
        <a href="#how" className="hidden hover:text-stone-900 md:inline">How Roz works</a>
        <a href="#services" className="hidden hover:text-stone-900 md:inline">Retainer</a>
        <a href="#questions" className="hidden hover:text-stone-900 md:inline">Questions</a>
        <button
          type="button"
          onClick={() => startChat(CHAT_C.general)}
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
  <section id="c-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-36 md:pb-28" aria-label="Introduction">
    <TopBar />
    <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16`}>
      <div className="min-w-0">
        <p className={eyebrow}>Personal wardrobe care · Toronto</p>
        <h1 className="mt-4 max-w-[12ch] font-serif text-[clamp(3rem,13vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
          Your life is full by design.
        </h1>
        <p className="mt-6 max-w-[36ch] text-[19px] leading-[1.5] text-stone-700 md:text-[21px]">
          Getting dressed shouldn’t take any of it. Roz keeps your wardrobe in step with your calendar, so the right outfit is ready before you need it.
        </p>
        <div className="mt-8 max-w-xl">
          <HeroComposer inputId="c-hero-request" stackOnDesktop buttonLabel="Text Roz" />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />You’re texting Roz herself</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Nothing to pay until she confirms the plan</li>
        </ul>
      </div>

      <figure className="relative mt-12 lg:mt-0">
        <div className="overflow-hidden rounded-[20px] bg-stone-100">
          <img
            src="/images/hero-image.webp"
            alt="A rail of cream, white and sand-coloured clothes on wooden hangers."
            className="aspect-[4/5] w-full object-cover"
            width={1233}
            height={1366}
          />
        </div>
        <figcaption className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-lg backdrop-blur sm:right-auto">
          <img src="/images/roz-avatar.jpg" alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
          <span className="min-w-0 text-[14px] leading-snug">
            <span className="block font-semibold text-stone-900">Your next 90 days are planned</span>
            <span className="text-stone-600">Six outfits ready. Two hems booked for Thursday.</span>
          </span>
        </figcaption>
      </figure>
    </div>
  </section>
);

/** The reframe that worked in the room: Roz joins the help they already retain. */
const Already: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-center md:gap-16`}>
      <div>
        <p className={eyebrow}>For long days in tech, finance, law, consulting and medicine</p>
        <h2 className={`${h2} mt-4 max-w-[15ch]`}>You already have people for this.</h2>
        <p className={`${lede} mt-5 max-w-[46ch]`}>
          The garden, the laundry, the dry cleaning: you handed them off years ago. Your wardrobe still runs on spare evenings. Roz takes it over, the same way.
        </p>
      </div>
      <ul className="mt-10 space-y-3 md:mt-0">
        {ALREADY.map((a) => (
          <li key={a.who} className="flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white/70 px-5 py-4">
            <span className="text-[15px] text-stone-700">{a.who}</span>
            <span className="text-[13px] text-stone-500">{a.when}</span>
          </li>
        ))}
        <li className="flex items-center justify-between gap-4 rounded-2xl border border-sage-600 bg-white px-5 py-4 shadow-sm">
          <span className="flex items-center gap-3 text-[15px] font-semibold text-stone-900">
            <img src="/images/roz-avatar.jpg" alt="" className="h-8 w-8 rounded-full object-cover" />
            Your wardrobe: Roz
          </span>
          <span className="shrink-0 text-[13px] font-semibold text-sage-700">once a month</span>
        </li>
      </ul>
    </div>
  </section>
);

const How: React.FC = () => (
  <section id="how" className={`${section} scroll-mt-4 bg-sand-50`}>
    <div className={wrap}>
      <p className={eyebrow}>How Roz works</p>
      <h2 className={`${h2} mt-4 max-w-[16ch]`}>Fewer clothes, better mornings.</h2>
      <ol className="mt-12 grid gap-x-10 gap-y-10 md:mt-16 md:grid-cols-2">
        {RITUALS.map((r, i) => (
          <li key={r.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
            <span className="font-serif text-[1.75rem] font-semibold leading-none text-sage-600" aria-hidden>{i + 1}</span>
            <div>
              <h3 className="text-[18px] font-semibold text-stone-900">{r.title}</h3>
              <p className="mt-1.5 max-w-[48ch] text-[16px] leading-[1.6] text-stone-600">{r.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

/** A monthly check-in, as it comes back from Roz */
const Ninety: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-20`}>
      <div>
        <p className={eyebrow}>The monthly check-in</p>
        <h2 className={`${h2} mt-4 max-w-[14ch]`}>Tell Roz what’s coming. She handles the rest.</h2>
        <p className={`${lede} mt-5 max-w-[44ch]`}>
          One message about your next 90 days becomes a plan: what to wear, what to pack, what needs a tailor. Here’s a sample.
        </p>
      </div>
      <div className="mt-12 rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7 lg:mt-0">
        <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
          <img src="/images/roz-avatar.jpg" alt="" className="h-9 w-9 rounded-full object-cover" />
          <p className="text-[15px] leading-snug text-stone-800">
            <span className="font-semibold text-stone-900">Roz:</span> Here’s your winter. Everything’s from your capsule except one knit.
          </p>
        </div>
        <ul className="divide-y divide-stone-100">
          {NINETY.map((n) => (
            <li key={n.when} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5">
              <span className="text-[13px] font-semibold text-sage-700">{n.when}</span>
              <span>
                <span className="block text-[15px] font-semibold text-stone-900">{n.what}</span>
                <span className="block text-[14px] leading-snug text-stone-600">{n.note}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end">
          <span className="rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] text-white">Perfect. Yes to the knit.</span>
        </div>
      </div>
    </div>
  </section>
);

const Roz: React.FC = () => (
  <section className={`${section} bg-sand-50`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:items-center md:gap-16`}>
      <div className="mx-auto max-w-[320px] overflow-hidden rounded-[20px] bg-stone-100 md:max-w-none">
        <img src="/images/roz.webp" alt="Roz, founder of Style Forage." className="aspect-[4/5] w-full object-cover" loading="lazy" />
      </div>
      <div className="mt-10 md:mt-0">
        <p className={eyebrow}>Your stylist</p>
        <h2 className={`${h2} mt-4`}>A person, not a subscription.</h2>
        <div className={`${lede} mt-6 max-w-[52ch] space-y-4`}>
          <p>
            Roz styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she looks after a small circle of clients the way a friend with great taste would: she remembers your calendar, knows what suits you and tells you the truth in the fitting room.
          </p>
          <p>
            Her AI crew does the legwork, sourcing pieces and chasing orders and returns. Roz is the editor: every look, every purchase and anything out of the ordinary goes through her.
          </p>
        </div>
      </div>
    </div>
  </section>
);

// The card flies in through the runway and plugs into the retainer panel (WardrobeCard needs #services,
// the runway just before it, and the panel wrapped in .membership-feature).
const Retainer: React.FC = () => (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>The retainer</p>
      <h2 className={`${h2} mt-4 max-w-[18ch]`}>Keep Roz on retainer.</h2>
      <p className={`${lede} mt-5 max-w-[48ch]`}>
        Like everyone else who keeps your life running, Roz works on a simple retainer, billed each season. Want to try her first? Start with one event.
      </p>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        <div className="membership-feature flex">
        <article className="relative flex w-full flex-col rounded-[20px] border border-sage-700 bg-sage-900 velvet-texture p-6 text-white shadow-xl md:p-10">
          <WardrobeCard program="retainer" />
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">Roz, on retainer</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-white/80">Your wardrobe, looked after every season.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="text-[15px] text-white/75">from</span>
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-white/75">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-white/70">That’s ${RETAINER.monthly} a month, billed each season.</p>
          <ul className="mt-8 space-y-3 border-t border-white/15 pt-6 text-[15px] leading-[1.5]">
            {[
              'Your capsule, built in the first season from what you own',
              'A monthly check-in on your next 90 days, with outfits planned ahead',
              'Alterations gathered and handled once a season',
              'Shopping, orders and returns handled, with every cost approved by you',
              'Roz’s own number, for anything that comes up',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-[#FDD245]" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 rounded-xl border border-white/20 bg-white/10 p-4 text-[14px] leading-[1.55] text-white/90">
            <span className="block font-semibold text-white">Founding clients</span>
            Style Forage is Roz’s own business. Founding clients help shape how it works, and keep their first rate for as long as they stay.
          </p>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT_C.retainer)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-6 text-[15px] font-semibold text-[#111113] transition-colors hover:bg-[#ECEFEA]"
          >
            Ask Roz about a retainer <ArrowRight size={16} aria-hidden />
          </button>
        </article>
        </div>

        <article className="flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Start here</p>
          <h3 className="mt-3 font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">One event</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">A finished look for a date that matters, mostly from what you own.</p>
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
            onClick={() => startChat(CHAT_C.event)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Start with one event
          </button>
        </article>
      </div>
      <p className="mt-6 max-w-[60ch] text-[14px] leading-[1.55] text-stone-500">
        Clothing and alterations are separate. Roz texts you every cost for approval first.
      </p>
    </div>
  </section>
  </>
);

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
        What do your next 90 days look like?
      </h2>
      <p className={`${lede} mt-5 max-w-[42ch]`}>Tell Roz. She’ll tell you how she’d handle them, before you pay anything.</p>
      <div className="mt-8">
        <ClosingComposer buttonLabel="Text Roz" />
      </div>
    </div>
  </section>
);

const Foot: React.FC = () => (
  <footer data-variant-footer className="border-t border-stone-200 bg-sand-50 py-10">
    <div className={`${wrap} flex flex-col gap-3 text-[13px] text-stone-500 md:flex-row md:items-center md:justify-between`}>
      <p className="font-serif text-[1.1rem] font-semibold uppercase tracking-[0.14em] text-stone-900">Style Forage</p>
      <p>Personal wardrobe care · Toronto &amp; worldwide · © {new Date().getFullYear()}</p>
    </div>
  </footer>
);

/** Phone-only bar once the hero is gone: one tap into the same text flow. */
const StickyCta: React.FC = () => {
  const show = useStickyCta('c-hero');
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
        onClick={() => startChat(CHAT_C.general)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-white"
      >
        <MessageCircle size={17} aria-hidden />
        Text Roz
      </button>
    </div>
  );
};

export const VariantC: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <VariantHead
        title="Style Forage | Your life is full by design"
        description="For long days in tech, finance, law, consulting and medicine: keep Roz on retainer and she keeps your wardrobe in step with your calendar."
      />
      <Hero />
      <Already />
      <How />
      <Ninety />
      <Roz />
      <Retainer />
      <Questions />
      <Closing />
      <Foot />
      <StickyCta />
    </div>
  );
};
