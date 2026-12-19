import React, { useEffect, useId, useState } from 'react';
import { ArrowRight, Check, Menu, MessageCircle, Plus, X } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { HeroOccasions } from '../components/sections/HeroOccasions';
import { WardrobeCard } from '../components/sections/WardrobeCard';
import { ImagePreferenceToggle } from '../components/look/LookMenu';
import { CHAT_RETAINER, RETAINER, VariantHead, startChat, useStickyCta } from '../components/variants/shared';

/**
 * Variant D: A's structure and visual system carrying C's positioning (the retainer for long-hours
 * professionals; strategy/icp-long-hours-professionals.md).
 *  - from A: the spacing and type scale, the sample year, the finished look in the thread, Roz and her crew,
 *    the pricing layout with the flying member card, the sticky phone bar
 *  - from C: "Your life is full by design", "You already have people for this", the four rituals,
 *    Roz as a person rather than a subscription, retainer pricing (from $1,500 a quarter, $195 to start),
 *    the FAQ and the 90-day close; always light
 *  - from the live home page: the hero cycles through situations (HeroOccasions), each with a text from Roz
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const section = 'py-20 md:py-28';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

const ALREADY = [
  { who: 'The garden', when: 'every other week' },
  { who: 'The laundry', when: 'pickup on Tuesdays' },
  { who: 'Dry cleaning', when: 'as needed' },
];

/** A sample year for a long-hours professional. Each note is the kind of call Roz makes ahead of time. */
const YEAR = [
  { month: 'Jan', event: 'Board meeting', note: 'The navy suit you own, with a new knit underneath.' },
  { month: 'Feb', event: 'Offsite', note: 'Three days, smart casual. One bag, two layers.' },
  { month: 'Apr', event: 'Client dinner', note: 'Straight from the office: one swap, not a new outfit.' },
  { month: 'Jun', event: 'A friend’s wedding', note: 'Cocktail attire. The hem is booked a month out.' },
  { month: 'Sep', event: 'Back to the office', note: 'The fall capsule, refreshed with what you already own.' },
  { month: 'Dec', event: 'Holiday parties', note: 'Three nights out, one dress or suit, three ways.' },
];

const RITUALS = [
  { title: 'A capsule, not a closet full', body: '20 to 30 pieces that all work together, starting with what you own. You buy less and wear more of it.' },
  { title: 'Your next 90 days, once a month', body: 'Share what’s coming. Roz plans each outfit and texts it the week before, so getting dressed takes thirty seconds.' },
  { title: 'Alterations, once a season', body: 'No courier runs and no tailor on your to-do list. Roz handles it all in one batch.' },
  { title: 'The brands you already wear', body: 'Theory, Suitsupply, Vince, Frame. Roz’s team finds the piece and handles orders and returns.' },
];

const PIECES = [
  { src: '/images/keynote/reiss.webp', name: 'Cream blazer', note: 'Already yours' },
  { src: '/images/keynote/hm.webp', name: 'Cowl-neck top', note: 'H&M' },
  { src: '/images/keynote/mango.webp', name: 'Pleated trousers', note: 'Mango' },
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
    a: 'Because your calendar doesn’t come in packages. You keep Roz the way you keep anyone who looks after part of your life: she knows your wardrobe, your schedule and what suits you, and that builds over time.',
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
  { href: '#how', label: 'How Roz works' },
  { href: '#services', label: 'Retainer' },
  { href: '#questions', label: 'Questions' },
];

/** Top bar. On phones the links and the Women / Men switch fold into a menu; Text Roz stays in view. */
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
        <a href="/d" className="whitespace-nowrap font-serif text-[1.15rem] font-semibold uppercase tracking-[0.12em] text-stone-900 sm:text-[1.35rem] sm:tracking-[0.14em]">
          Style Forage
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
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-stone-300 px-3.5 text-stone-900 transition-colors hover:border-stone-900 sm:px-4"
          >
            <MessageCircle size={15} aria-hidden />
            Text Roz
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
          <HeroComposer inputId="d-hero-request" stackOnDesktop buttonLabel="Text Roz" leadOccasion="a new role in finance" />
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />You’re texting Roz herself</li>
          <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-sage-600" aria-hidden />Nothing to pay until she confirms the plan</li>
        </ul>
      </div>
      {/* The live home page's situations: a photo per occasion, with the text Roz would send, cycling on a timer */}
      <div className="min-w-0 lg:w-[117.647%] lg:[zoom:0.85]">
        <HeroOccasions order={['New role', 'Trip', 'Keynote', 'Gifts']} />
      </div>
    </div>
  </section>
);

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

const Year: React.FC = () => (
  <section id="year" className={`${section} scroll-mt-4 bg-sand-50`}>
    <div className={wrap}>
      <p className={eyebrow}>Your year with Roz</p>
      <h2 className={`${h2} mt-4 max-w-[16ch]`}>Planned 90 days at a time.</h2>
      <p className={`${lede} mt-5 max-w-[46ch]`}>
        Each month you tell Roz what’s coming, and she starts every look weeks out, so nothing is bought in a hurry. A sample year:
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
  <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
    <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20`}>
      <div>
        <p className={eyebrow}>How Roz works</p>
        <h2 className={`${h2} mt-4 max-w-[14ch]`}>Fewer clothes, better mornings.</h2>
        <ol className="mt-10 space-y-8 md:mt-14">
          {RITUALS.map((r, i) => (
            <li key={r.title} className="grid grid-cols-[2.5rem_1fr] gap-4">
              <span className="font-serif text-[1.75rem] font-semibold leading-none text-sage-600" aria-hidden>{i + 1}</span>
              <div>
                <h3 className="text-[18px] font-semibold text-stone-900">{r.title}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.6] text-stone-600">{r.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* A look, as it arrives in the thread */}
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
            Her AI crew does the legwork, around the clock. Roz is the editor: every look, every purchase and anything out of the ordinary goes through her.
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

// The card flies in through the runway and plugs into the retainer panel (WardrobeCard needs #services,
// the runway just before it, and the panel wrapped in .membership-feature).
const Pricing: React.FC = () => (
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
        {/* The white retainer panel with a platinum card: the all-light look for this audience */}
        <div className="membership-feature platinum flex">
        <article className="relative flex w-full flex-col rounded-[20px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-6 text-stone-900 shadow-xl md:p-10">
          <WardrobeCard program="retainer" finish="platinum" />
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">Roz, on retainer</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">Your wardrobe, looked after every season.</p>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="text-[15px] text-stone-500">from</span>
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-500">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-500">About ${RETAINER.monthly} a month, billed each season.</p>
          <ul className="mt-8 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {[
              'Your capsule, built in the first season from what you own',
              'A monthly check-in on your next 90 days, with outfits planned ahead',
              'Alterations gathered and handled once a season',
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
            Style Forage is Roz’s own business. Founding clients help shape how it works, and keep their first rate for as long as they stay.
          </p>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT_RETAINER.retainer)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-stone-700"
          >
            Ask Roz about a retainer <ArrowRight size={16} aria-hidden />
          </button>
        </article>
        </div>

        <article className="flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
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
  const show = useStickyCta('d-hero');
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
        onClick={() => startChat(CHAT_RETAINER.general)}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-semibold text-white"
      >
        <MessageCircle size={17} aria-hidden />
        Text Roz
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
        description="For long days in tech, finance, law, consulting and medicine: keep Roz on retainer and she keeps your wardrobe in step with your calendar."
      />
      <Hero />
      <Already />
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
