import React from 'react';
import { BadgeCheck, Check, MessageCircle } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionHeader } from '../EditorialSectionHeader';
import { TextRoz, startChat, type StartChat } from './TextRoz';
import { RozNote } from './RozNote';

interface Tier {
  id: string;
  name: string;
  tagline: string;
  price: React.ReactNode;
  priceNote: string;
  includes: string[];
  tradePricing?: boolean;
  note?: string;
  /** A guarantee, shown as a highlighted callout with an icon */
  promise?: { title: string; body: string };
  /** Starts the text chat, with this offer as their first line and what they need already answered */
  cta: { label: string; chat: StartChat };
  featured?: boolean;
}

const TIERS: Tier[] = [
  {
    id: 'event-readiness', name: 'Event Readiness', price: '$195',
    tagline: 'One look for a date that matters.', priceNote: 'per event',
    includes: [
      'A look Roz builds around pieces you already own',
      'Options for any gaps, with costs for your approval',
      'Concierge coordinates orders, returns and alterations after you approve',
    ],
    note: 'Upgrade to the Wardrobe Membership within 30 days and the full $195 counts toward your annual fee.',
    cta: { label: 'Start Event Readiness', chat: { request: 'I’d like Event Readiness for an upcoming event.', answers: { need: 'occasion' } } },
  },
  {
    id: 'trade-pass', name: 'Wardrobe Membership', price: '$2,000',
    tagline: 'Roz plans what you’ll wear throughout the year.', priceNote: 'per year',
    includes: [
      'Get outfits planned around clothes you own for talks, meetings and trips',
      'Roz’s team finds any pieces you need and handles orders, returns and alterations',
    ],
    tradePricing: true,
    note: 'Already paid $195 for Event Readiness? Join within 30 days and pay $1,805 for your first year.',
    cta: { label: 'Ask about the Wardrobe Membership', chat: { request: 'I’m interested in the annual Wardrobe Membership.', answers: { need: 'year' } } },
    featured: true,
  },
];

function TradePricing() {
  const [open, setOpen] = React.useState(false);
  const explanationId = React.useId();

  return (
    <li className="flex items-start text-[15px] leading-relaxed text-sage-100 md:text-sm">
      <Check size={14} className="mr-2 mt-1 shrink-0 text-[#FDD245]" aria-hidden />
      <div className="relative min-w-0">
        We work with retailers to get{' '}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={explanationId}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((value) => !value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false);
          }}
          className="cursor-pointer font-semibold text-white underline decoration-dotted underline-offset-4"
        >
          trade pricing
        </button>
        {' '}and pass the full savings on to you.
        <p id={explanationId} hidden={!open} className="absolute inset-x-0 bottom-full z-10 mb-2 rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-700 shadow-lg html-[data-look='editorial']:border-stone-700 html-[data-look='editorial']:bg-sage-900 html-[data-look='editorial']:text-white">
          Trade pricing is a discount some retailers offer stylists on eligible items. If it’s available for something you buy, we’ll show you the discounted price before you approve the purchase.
        </p>
        <strong className="mt-2 block text-white">The savings could cover your $2,000 annual fee, depending on what you buy.</strong>
      </div>
    </li>
  );
}

const TierCard: React.FC<{ tier: Tier }> = ({ tier }) => {
  const dark = !!tier.featured;
  return (
    <article
      id={`tier-${tier.id}`}
      className={`relative flex flex-col h-full p-6 md:p-8 rounded-sm border ${
        dark
          ? 'bg-sage-900 velvet-texture border-sage-700 text-white shadow-xl'
          : 'bg-white border-stone-200'
      }`}
    >
      {dark && (
        <span className="absolute top-0 left-6 md:left-8 -translate-y-1/2 inline-flex items-center px-2.5 py-1 text-xs font-sans uppercase tracking-[0.15em] bg-[#FDD245] text-stone-900">
          Recommended
        </span>
      )}
      <h3
        className={`font-serif font-bold text-2xl md:text-3xl mb-2 ${dark ? 'text-white' : 'text-stone-900'}`}
        style={{ fontWeight: 700 }}
      >
        {tier.name}
      </h3>
      <p className={`text-[15px] md:text-base leading-relaxed mb-6 ${dark ? 'text-sage-200 md:text-sage-300' : 'text-stone-600 md:text-stone-500'}`}>{tier.tagline}</p>

      <div className={`pb-6 mb-6 border-b ${dark ? 'border-sage-700' : 'border-stone-100'}`}>
        <div className={`font-serif font-bold text-3xl md:text-4xl ${dark ? 'text-white' : 'text-stone-900'}`}>{tier.price}</div>
        <p className={`mt-1 text-xs tracking-wide ${dark ? 'text-sage-300' : 'text-stone-500'}`}>{tier.priceNote}</p>
      </div>

      <ul className="space-y-2.5 mb-6">
        {tier.includes.map((item) => (
          <li key={item} className={`flex items-start text-[15px] md:text-sm ${dark ? 'text-sage-100' : 'text-stone-700 md:text-stone-600'}`}>
            <Check size={14} className={`mr-2 flex-shrink-0 mt-1 ${dark ? 'text-[#FDD245]' : 'text-sage-500'}`} aria-hidden />
            <span>{item}</span>
          </li>
        ))}
        {tier.tradePricing && <TradePricing />}
      </ul>

      {tier.note && <p className={`text-[13px] md:text-xs italic mb-6 ${dark ? 'text-sage-200 md:text-sage-300' : 'text-stone-500'}`}>{tier.note}</p>}

      {tier.promise && (
        <div
          id="promise"
          className={`scroll-mt-28 flex items-start gap-3 rounded-xl border p-4 mb-6 ${
            dark ? 'bg-white/10 border-white/20' : 'bg-sand-50 border-stone-200'
          }`}
        >
          <span
            className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${dark ? 'bg-white text-stone-900' : 'bg-brand text-white'}`}
            aria-hidden
          >
            <BadgeCheck size={20} />
          </span>
          <p className="text-sm leading-snug">
            <span className={`block font-semibold ${dark ? 'text-white' : 'text-stone-900'}`}>{tier.promise.title}</span>
            <span className={dark ? 'text-sage-100' : 'text-stone-600'}>{tier.promise.body}</span>
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => startChat(tier.cta.chat)}
        className={`mt-auto px-6 py-3 text-sm ${
          dark
            ? 'site-outline-button mt-2 w-full border-sage-500 text-white hover:border-white'
            : 'site-outline-button'
        }`}
      >
        <MessageCircle size={16} aria-hidden />
        {tier.cta.label}
      </button>
    </article>
  );
};

/**
 * Pricing for one event and the annual membership, with a note on separate costs.
 */
export const Membership: React.FC = () => (
  <section id="services" className="bg-sand-50 pt-20 md:pt-32 pb-12 md:pb-16 scroll-mt-20 border-t border-stone-100">
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <EditorialSectionHeader
          number="05"
          label="Pricing"
          heading="Wardrobe help for the year"
          description="With a Wardrobe Membership, Roz plans outfits for the dates on your calendar all year. Event Readiness covers one event."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 lg:gap-8 items-stretch md:pt-4">
          {TIERS.map((tier, i) => (
            <div key={tier.id} data-reveal-item style={{ '--i': i } as React.CSSProperties} className={tier.featured ? undefined : 'md:my-3'}>
              <TierCard tier={tier} />
            </div>
          ))}
        </div>

        {/* Chat-first start (shows once texting is configured) */}
        <div className="mt-12 md:mt-16">
          <TextRoz />
        </div>

        {/* Trust line: how Roz is paid (the counter-position), as a run of texts from Roz like the "Who are you?" note.
            The 30-day promise lives on the membership card only, so it's stated once. */}
        <div className="mt-12 md:mt-16 grid md:grid-cols-[9rem_1fr] gap-x-10 gap-y-4 md:gap-y-10 items-start max-w-4xl">
          <span className="text-stone-500 font-sans text-xs uppercase tracking-[0.2em] md:tracking-[0.3em] md:pt-1">How I'm paid</span>
          <RozNote
            className="max-w-xl"
            ask="So how do you get paid?"
            text={[
              "Event Readiness covers my work for one event. Clothing is a separate purchase.",
              "Before you approve a purchase or alteration, we’ll confirm the costs with you by text.",
            ]}
          />
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
