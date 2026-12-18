import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, MessageCircle, Plus } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { CHAT, PRICE, VariantHead, startChat, useStickyCta } from '../components/variants/shared';
import './variantB.css';

/**
 * Variant B: a bold editorial redesign aimed at the two switch-moment sub-ICPs from the Dec 10 call:
 * executives whose bodies have changed (after weight loss) and women going back to work after leave.
 * One idea carries the page, and the pricing: don't rebuild everything at once. Start with the next date
 * ($195 Event Readiness), then rebuild in stages across the year (Executive Membership, $2,000).
 *
 * Palette, type and spacing live in variantB.css (html.vb-on) and the classes below. The message box and the
 * get-ready sheet are the live ones, re-dressed by the palette.
 */

type Moment = 'body' | 'return';

const MOMENTS: Record<
  Moment,
  { tab: string; lead: string; img: string; alt: string; pos: string; caption: string; request: string }
> = {
  body: {
    tab: 'I’ve lost weight',
    lead: 'my first big meeting in my new size',
    img: '/images/special-events-wardrobe.webp',
    alt: 'A woman in a fitted blue velvet gown, smiling in a hotel corridor.',
    pos: 'object-[50%_25%]',
    caption: 'Tailor what’s worth keeping. Replace only what isn’t.',
    request: 'I’ve lost weight and nothing fits. Help me get ready for what’s next.',
  },
  return: {
    tab: 'I’m going back to work',
    lead: 'my first week back',
    img: '/images/new-role-laptop.webp',
    alt: 'A woman in a taupe suit and silk scarf, holding a laptop.',
    pos: 'object-[50%_20%]',
    caption: 'Your first month of outfits, planned before day one.',
    request: 'I’m going back to work after leave. Help me plan my first weeks back.',
  },
};

const wrap = 'mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12';
const muted = 'text-[var(--vb-muted)]';
const h2 = 'vb-display text-[clamp(2.75rem,12vw,5.75rem)] leading-[0.95]';
const accentBtn =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--vb-accent)] px-6 text-[15px] font-semibold text-[var(--vb-on-accent)] transition-colors hover:bg-[var(--vb-accent-hover)]';

const STAGES = [
  {
    n: '01',
    when: 'Now',
    title: 'One look that fits today.',
    body: 'For the date that’s coming: built around what still works, with only the gaps to buy.',
    tag: `Event Readiness · $${PRICE.event}`,
  },
  {
    n: '02',
    when: 'The next few months',
    title: 'Tailor, then add.',
    body: 'Keep what can be altered. Add core pieces as your size and routine settle, not all at once.',
    tag: 'Executive Membership',
  },
  {
    n: '03',
    when: 'The year',
    title: 'A wardrobe for the life you have now.',
    body: 'Talks, trips, dinners, school pickups. Roz plans around your calendar so nothing is bought in a hurry.',
    tag: 'Executive Membership',
  },
];

const FAQS = [
  {
    q: 'What if my size is still changing?',
    a: 'Then we don’t buy it all at once. Roz plans for the next date on your calendar, tailors what’s worth keeping and adds pieces as your size settles.',
  },
  {
    q: 'Do I need to go shopping with you?',
    a: 'No. Roz sends the look by text and the team coordinates orders, returns and alterations. You approve every piece and every cost first.',
  },
  {
    q: 'What does Event Readiness cover?',
    a: `For $${PRICE.event}, Roz plans a look for one event using what you own, sources any missing pieces and sends the look for approval. Orders, returns and alterations are coordinated in the same thread.`,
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
];

const Masthead: React.FC = () => (
  <header className="border-b border-[var(--vb-line)]">
    <div className={`${wrap} flex h-16 items-center justify-between md:h-20`}>
      <a href="/b" className="vb-display text-[1.75rem] leading-none md:text-[2rem]">
        Style Forage
      </a>
      <nav className="flex items-center gap-7 text-[14px] font-medium" aria-label="Page">
        <a href="#stages" className="hidden hover:text-[var(--vb-accent)] md:inline">How it works</a>
        <a href="#pricing" className="hidden hover:text-[var(--vb-accent)] md:inline">Pricing</a>
        <a href="#questions" className="hidden hover:text-[var(--vb-accent)] md:inline">Questions</a>
        <button
          type="button"
          onClick={() => startChat(CHAT.general)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--vb-ink)] px-4 transition-colors hover:bg-[var(--vb-ink)] hover:text-[var(--vb-bg)]"
        >
          Text Roz
        </button>
      </nav>
    </div>
  </header>
);

const Hero: React.FC = () => {
  const [moment, setMoment] = useState<Moment>('body');
  const m = MOMENTS[moment];
  return (
    <section id="b-hero" aria-label="Introduction">
      <Masthead />
      <div className={`${wrap} pt-10 pb-16 md:pt-14 md:pb-24 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14`}>
        <div className="min-w-0">
          <h1 className="vb-display text-[clamp(3.6rem,17.5vw,6.75rem)] leading-[0.88] lg:text-[5.5rem] xl:text-[6.5rem]">
            Your body changed.{' '}
            <em className="block text-[var(--vb-accent)]">Your calendar didn’t.</em>
          </h1>
          <p className="mt-7 max-w-[36ch] text-[18px] leading-[1.5] md:text-[20px]">
            After weight loss, or on your way back from leave, nothing in the closet feels right, and the next meeting won’t wait. Roz rebuilds your wardrobe one date at a time.
          </p>

          {/* Which moment: swaps the photo and the example in the message box. Read as a quiet segment signal. */}
          <div className="mt-8" role="group" aria-labelledby="b-which">
            <p id="b-which" className={`vb-label ${muted}`}>Which is you?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(MOMENTS) as Moment[]).map((key) => {
                const on = key === moment;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMoment(key)}
                    className={`h-11 rounded-full border px-5 text-[15px] font-medium transition-colors ${
                      on
                        ? 'border-[var(--vb-ink)] bg-[var(--vb-ink)] text-[var(--vb-bg)]'
                        : 'border-[var(--vb-line)] hover:border-[var(--vb-ink)]'
                    }`}
                  >
                    {MOMENTS[key].tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 max-w-xl">
            <HeroComposer key={moment} inputId="b-hero-request" leadOccasion={m.lead} stackOnDesktop />
          </div>
          <p className={`mt-4 text-[14px] ${muted}`}>Your first text is free. Roz confirms the plan before you pay.</p>
        </div>

        {/* Full bleed on a phone, a tall plate beside the text on a computer */}
        <figure className="relative -mx-5 mt-12 sm:-mx-8 lg:mx-0 lg:mt-2 lg:self-start">
          <img
            key={m.img}
            src={m.img}
            alt={m.alt}
            className={`vb-swap aspect-[4/5] w-full object-cover lg:rounded-[4px] ${m.pos}`}
          />
          <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-5 pt-20 pb-5 sm:px-8 lg:rounded-b-[4px] lg:px-6">
            <span className="vb-display block max-w-[18ch] text-[1.75rem] leading-[1.05] text-white md:text-[2rem]">{m.caption}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

const Stages: React.FC = () => (
  <section id="stages" className="vb-grain scroll-mt-4 bg-[var(--vb-deep)] py-20 text-[var(--vb-on-deep)] md:py-32">
    <div className={wrap}>
      <p className="vb-label text-[var(--vb-on-deep-muted)]">The approach</p>
      <h2 className={`${h2} mt-5 max-w-[12ch]`}>
        Don’t rebuild everything <em className="text-[var(--vb-accent-on-deep)]">at once.</em>
      </h2>
      <p className="mt-6 max-w-[44ch] text-[17px] leading-[1.6] text-[var(--vb-on-deep-muted)] md:text-[19px]">
        After weight loss or a baby, your size can keep changing for months. Buy a whole wardrobe in week one and you may buy it twice. Roz works in stages.
      </p>

      <ol className="mt-14 border-t border-[var(--vb-deep-line)] md:mt-20 md:grid md:grid-cols-3 md:border-t-0">
        {STAGES.map((s, i) => (
          <li
            key={s.n}
            className={`border-b border-[var(--vb-deep-line)] py-8 md:border-b-0 md:border-t md:py-0 md:pt-8 ${i > 0 ? 'md:border-l md:pl-8' : ''} md:pr-8`}
          >
            <div className="flex items-baseline justify-between gap-4 md:block">
              <span className="vb-display text-[3.5rem] leading-none text-[var(--vb-accent-on-deep)] md:text-[4.5rem]">{s.n}</span>
              <span className="vb-label text-[var(--vb-on-deep-muted)] md:mt-6 md:block">{s.when}</span>
            </div>
            <h3 className="vb-display mt-5 text-[2rem] leading-[1.05]">{s.title}</h3>
            <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.6] text-[var(--vb-on-deep-muted)]">{s.body}</p>
            <p className="mt-5 inline-block rounded-full border border-[var(--vb-deep-line)] px-3 py-1 text-[13px] font-medium">{s.tag}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const Moments: React.FC = () => (
  <section className="py-20 md:py-32">
    <div className={wrap}>
      <p className={`vb-label ${muted}`}>Two moments, one stylist</p>
      <h2 className={`${h2} mt-5 max-w-[14ch]`}>Start where you are.</h2>
      <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-2 md:gap-10">
        {[
          {
            label: 'After weight loss',
            img: '/images/who-are-you/03-nothing-fits.webp',
            alt: 'A tailor measuring a client’s sleeve.',
            title: 'Nothing fits, and your old sizes are no guide.',
            body: 'Roz starts with what can be tailored, then adds only what the next date on your calendar needs. You approve every piece and every cost.',
            request: MOMENTS.body.request,
          },
          {
            label: 'Back from leave',
            img: '/images/who-are-you/02-stepped-up.webp',
            alt: 'A woman in a cream blazer over a striped shirt.',
            title: 'The first week back sets the tone.',
            body: 'Roz plans your first month of outfits before day one, around what fits and feels like you now. One less thing to think about.',
            request: MOMENTS.return.request,
          },
        ].map((c) => (
          <article key={c.label}>
            <div className="overflow-hidden rounded-[4px] bg-[var(--vb-line)]">
              <img src={c.img} alt={c.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
            <p className="vb-label mt-6 text-[var(--vb-accent)]">{c.label}</p>
            <h3 className="vb-display mt-3 max-w-[18ch] text-[2.25rem] leading-[1.02] md:text-[2.75rem]">{c.title}</h3>
            <p className={`mt-4 max-w-[46ch] text-[17px] leading-[1.6] ${muted}`}>{c.body}</p>
            <button
              type="button"
              onClick={() => startChat({ request: c.request, scroll: 'after' })}
              className="group mt-6 inline-flex min-h-[44px] items-center gap-2 border-b border-[var(--vb-ink)] text-[15px] font-semibold"
            >
              Text Roz about this
              <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </button>
          </article>
        ))}
      </div>
    </div>
  </section>
);

const Roz: React.FC = () => (
  <section className="vb-grain overflow-hidden bg-[var(--vb-deep)] text-[var(--vb-on-deep)]">
    <div className={`${wrap} grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-end md:gap-12`}>
      <div className="order-2 pb-20 md:order-1 md:py-32">
        <p className="vb-label text-[var(--vb-on-deep-muted)]">Your stylist</p>
        <h2 className={`${h2} mt-5 max-w-[13ch]`}>
          A changing body isn’t a problem. <em className="text-[var(--vb-accent-on-deep)]">It’s the brief.</em>
        </h2>
        <div className="mt-7 max-w-[46ch] space-y-4 text-[17px] leading-[1.6] text-[var(--vb-on-deep-muted)]">
          <p>
            Roz styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Now she dresses real bodies on real schedules.
          </p>
          <p>
            Her AI crew does the legwork: sourcing, tracking your calendar, chasing orders and returns. Roz reviews every recommendation before you see it, and nothing is bought until you say yes.
          </p>
        </div>
      </div>
      <div className="order-1 -mx-5 sm:-mx-8 md:order-2 md:mx-0 md:self-end">
        <img
          src="/images/styleforage-black-winter2.webp"
          alt="Roz in a long black coat and sunglasses."
          className="mx-auto h-[440px] w-auto object-contain object-bottom mix-blend-lighten md:h-[640px]"
          loading="lazy"
        />
      </div>
    </div>
  </section>
);

const Pricing: React.FC = () => (
  <section id="pricing" data-variant-pricing className="scroll-mt-4 py-20 md:py-32">
    <div className={wrap}>
      <p className={`vb-label ${muted}`}>Pricing</p>
      <h2 className={`${h2} mt-5 max-w-[14ch]`}>Start with the next date.</h2>
      <p className={`mt-6 max-w-[44ch] text-[17px] leading-[1.6] md:text-[19px] ${muted}`}>
        One event to begin. If you’d like Roz for the whole rebuild, the $195 counts toward your year.
      </p>

      <div className="mt-12 grid items-stretch gap-4 md:mt-16 md:grid-cols-[minmax(0,5fr)_auto_minmax(0,6fr)] md:gap-0">
        <article className="flex flex-col rounded-[4px] border border-[var(--vb-line)] bg-[var(--vb-surface)] p-6 md:p-10">
          <p className="vb-label text-[var(--vb-accent)]">01 · Now</p>
          <h3 className="vb-display mt-4 text-[2.25rem] leading-none">Event Readiness</h3>
          <p className={`mt-3 text-[16px] leading-[1.55] ${muted}`}>One finished look for the date that’s coming.</p>
          <p className="vb-display mt-8 text-[4.5rem] leading-none">${PRICE.event}</p>
          <p className={`mt-1 text-[14px] ${muted}`}>one event</p>
          <ul className="mt-8 space-y-3 border-t border-[var(--vb-line)] pt-6 text-[15px] leading-[1.5]">
            {['A look built around what still fits', 'Options for any gaps, priced for your approval', 'Orders, returns and alterations coordinated'].map((t) => (
              <li key={t} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-[var(--vb-accent)]" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <button type="button" onClick={() => startChat(CHAT.event)} className={`${accentBtn} mt-10 w-full`}>
            Start with one event
          </button>
        </article>

        {/* The credit, as the bridge between the two */}
        <div className="flex items-center justify-center md:px-4">
          <p className="rounded-full border border-[var(--vb-line)] bg-[var(--vb-bg)] px-4 py-2 text-center text-[13px] font-medium md:max-w-[9rem] md:rounded-[4px] md:py-4">
            <ArrowRight size={14} className="mr-1 inline rotate-90 md:rotate-0" aria-hidden />
            Join within 30 days: ${PRICE.afterCredit.toLocaleString()} for year one
          </p>
        </div>

        <article className="vb-grain flex flex-col rounded-[4px] bg-[var(--vb-deep)] p-6 text-[var(--vb-on-deep)] md:p-10">
          <p className="vb-label text-[var(--vb-accent-on-deep)]">02–03 · The rebuild</p>
          <h3 className="vb-display mt-4 text-[2.25rem] leading-none">Executive Membership</h3>
          <p className="mt-3 text-[16px] leading-[1.55] text-[var(--vb-on-deep-muted)]">Roz plans what you’ll wear for every date on your calendar, all year.</p>
          <p className="mt-8 flex items-baseline gap-3">
            <span className="vb-display text-[4.5rem] leading-none">${PRICE.membership.toLocaleString()}</span>
            <span className="text-[14px] text-[var(--vb-on-deep-muted)]">a year</span>
          </p>
          <p className="mt-1 text-[14px] text-[var(--vb-on-deep-muted)]">About ${PRICE.membershipMonthly} a month, billed annually.</p>
          <ul className="mt-8 space-y-3 border-t border-[var(--vb-deep-line)] pt-6 text-[15px] leading-[1.5]">
            {[
              'Outfits planned around what you own, as your size settles',
              'Tailoring, orders and returns handled by Roz’s team',
              'Any retailer discount we get on your purchases is passed on in full',
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-[var(--vb-accent-on-deep)]" aria-hidden />
                {t}
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => startChat(CHAT.membership)}
            className="mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--vb-on-deep)] px-6 text-[15px] font-semibold text-[var(--vb-deep)] transition-opacity hover:opacity-90"
          >
            Ask about membership
          </button>
        </article>
      </div>
      <p className={`mt-6 text-[14px] ${muted}`}>Clothing and alterations are separate. We text you every cost for approval first.</p>
    </div>
  </section>
);

const Questions: React.FC = () => (
  <section id="questions" className="scroll-mt-4 border-t border-[var(--vb-line)] py-20 md:py-32">
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
      <h2 className={`${h2} max-w-[10ch]`}>Fair questions.</h2>
      <div className="mt-10 border-t border-[var(--vb-ink)] md:mt-0">
        {FAQS.map(({ q, a }) => (
          <details key={q} className="group border-b border-[var(--vb-line)]">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <span className="text-[18px] font-semibold leading-snug">{q}</span>
              <Plus size={22} className="shrink-0 text-[var(--vb-accent)] transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden />
            </summary>
            <p className={`max-w-[58ch] pb-6 text-[16px] leading-[1.6] ${muted}`}>{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

const Closing: React.FC = () => (
  <section className="bg-[var(--vb-accent)] py-20 text-[var(--vb-on-accent)] md:py-32">
    <div className={wrap}>
      <h2 className="vb-display max-w-[13ch] text-[clamp(3rem,13vw,7rem)] leading-[0.92]">
        What’s the first date <em>on your calendar?</em>
      </h2>
      <p className="mt-6 max-w-[40ch] text-[18px] leading-[1.5] opacity-90">Tell Roz. She’ll tell you how she’d handle it before you pay anything.</p>
      <div className="mt-10 [&_.bg-brand]:!bg-[var(--vb-ink)] [&_.bg-brand]:!text-[var(--vb-bg)]">
        <ClosingComposer />
      </div>
    </div>
  </section>
);

const Foot: React.FC = () => (
  <footer data-variant-footer className="vb-grain bg-[var(--vb-deep)] py-12 text-[var(--vb-on-deep-muted)]">
    <div className={`${wrap} flex flex-col gap-3 text-[13px] md:flex-row md:items-end md:justify-between`}>
      <p className="vb-display text-[2.5rem] leading-none text-[var(--vb-on-deep)]">Style Forage</p>
      <p>Private wardrobe management · Toronto &amp; worldwide · © {new Date().getFullYear()}</p>
    </div>
  </footer>
);

const StickyCta: React.FC = () => {
  const show = useStickyCta('b-hero');
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300 motion-reduce:transition-none md:hidden ${
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[120%] opacity-0'
      }`}
      aria-hidden={!show || undefined}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => startChat(CHAT.general)}
        className={`${accentBtn} h-14 w-full text-[16px] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)]`}
      >
        <MessageCircle size={18} aria-hidden />
        Text Roz · first text free
      </button>
    </div>
  );
};

export const VariantB: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    html.classList.add('vb-on');
    return () => html.classList.remove('vb-on');
  }, []);
  return (
    <div className="vb antialiased">
      <VariantHead
        title="Style Forage | Your body changed. Your calendar didn’t."
        description="After weight loss or on your way back from leave, Roz rebuilds your wardrobe one date at a time. Start with one event for $195."
      />
      <Hero />
      <Stages />
      <Moments />
      <Roz />
      <Pricing />
      <Questions />
      <Closing />
      <Foot />
      <StickyCta />
    </div>
  );
};
