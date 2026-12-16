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
  note?: string;
  /** A guarantee, shown as a highlighted callout with an icon */
  promise?: { title: string; body: string };
  /** Starts the text chat, with this offer as their first line and what they need already answered */
  cta: { label: string; chat: StartChat };
  featured?: boolean;
}

const TIERS: Tier[] = [
  {
    id: 'event-edit',
    name: 'The Event Edit',
    tagline: 'One occasion or trip, handled. A good way to start.',
    price: <>$95</>,
    priceNote: 'one time · ready in 3 business days',
    includes: [
      'One or two complete outfits',
      'Built mostly from what you already own',
      'A few pieces to fill gaps, with the size to order',
      'Delivered to your private lookbook cart, ready to purchase',
      'Need it sooner? Rush in 48 hours for $140',
    ],
    note: 'Credited in full toward membership if you join within 30 days.',
    cta: { label: 'Start my Event Edit', chat: { request: "I'd like an Event Edit for something coming up.", answers: { need: 'occasion' } } },
  },
  {
    id: 'membership',
    name: 'Membership',
    tagline: 'Always put together, all year. Hand-picked for everything on your calendar.',
    price: <>$300</>,
    priceNote: 'per month, billed quarterly ($900) or $3,000 a year: two months free',
    includes: [
      'Starts with your Wardrobe Plan: a closet edit and a map of your next 12 months',
      'Prep for everything on your plan: talks, interviews, galas, and a packing plan for every trip',
      'Sizes changing? We go in stages, so you never buy it all twice',
      'A curated selection each season, ready to order',
      'Every pick comes with the why, so you learn what works on you',
      'Text me anytime, wherever you are. Replies within one business day',
      'A quarterly check-in as life and your calendar change',
      'Gifts for the people you love, too',
    ],
    promise: { title: 'The 30-day promise', body: "If your first month isn't right, I'll make it right, or refund your membership fee in full. Clothes you buy are covered by each store's own return policy." },
    cta: { label: 'Start your membership', chat: { request: "I'd like to start a membership.", answers: { need: 'year' } } },
    featured: true,
  },
  {
    id: 'concierge',
    name: 'Concierge',
    tagline: 'For leaders whose work puts them on stage, on camera, or on the road.',
    price: <>From $1,000</>,
    priceNote: 'per month, billed quarterly ($3,000) or $10,000 a year · limited to 5 clients',
    includes: [
      'Everything in Membership',
      'An in-person wardrobe visit every quarter, with fittings',
      'An accompanied shopping half-day each season',
      'A packing plan and on-the-road support for every trip',
      'Priority 48-hour turnaround, rushes included',
      'In person in Toronto; travel elsewhere at cost',
    ],
    note: "The 30-day promise applies here too.",
    cta: { label: "Let's talk", chat: { request: "I'd like to talk about Concierge.", answers: { need: 'year' } } },
  },
];

const TierCard: React.FC<{ tier: Tier }> = ({ tier }) => {
  const dark = !!tier.featured;
  return (
    <article
      id={`tier-${tier.id}`}
      className={`relative flex flex-col h-full p-6 md:p-8 rounded-sm border ${
        dark
          ? 'bg-sage-900 leather-texture border-sage-700 text-white md:-my-4 md:py-12 shadow-xl'
          : 'bg-white border-stone-100'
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
        className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 min-h-[44px] text-sm font-medium transition-colors cursor-pointer ${
          dark
            ? 'bg-white text-stone-900 hover:bg-sage-100'
            : 'border border-stone-300 text-stone-900 hover:border-stone-900'
        }`}
      >
        <MessageCircle size={16} aria-hidden />
        {tier.cta.label}
      </button>
    </article>
  );
};

/**
 * Membership: the primary offer. Three tiers, with membership featured, plus
 * how Roz is paid (no markup on clothes) as the trust line.
 */
export const Membership: React.FC = () => (
  <section id="services" className="bg-sand-50 pt-20 md:pt-32 pb-12 md:pb-16 scroll-mt-20 border-t border-stone-100">
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <EditorialSectionHeader
          number="05"
          label="Membership"
          heading="A wardrobe partner, not a shopping trip"
          description="Most people don't need a stylist. But most people aren't you. When your life keeps changing (a new role, a changing body, a calendar full of moments that matter), the real question is what staying ready should cost you in time and money. Less than you'd think: I'll keep you ready all year, planned ahead, sourced for you, a text away."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 lg:gap-8 items-stretch md:pt-4">
          {TIERS.map((tier, i) => (
            <div key={tier.id} data-reveal-item style={{ '--i': i } as React.CSSProperties} className="h-full">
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
              "Your membership is my fee. I don't mark up clothes or earn more when you buy more.",
              "You order straight from the store. Some retailers pay me a small referral fee, and it never changes your price.",
              "And sometimes the best advice is to wear what you already own.",
            ]}
          />
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
