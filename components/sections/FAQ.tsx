import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionHeader } from '../EditorialSectionHeader';

/**
 * Homepage FAQ: the nine questions that most often stop people from texting (from the personas doc and
 * claude/faq-draft.md), in Roz's voice, ordered by what stops people: time and cost first, then "is this
 * for me", then how it works. Sits right after Membership, where objections peak. The longer list
 * (cancelling, closet photos, gifting a membership, taxes) belongs on Contact or a full FAQ page.
 * Answers are plain strings so they can also go into the FAQPage structured data.
 */
const FAQS: { q: string; a: string }[] = [
  {
    q: 'What does Event Readiness cover?',
    a: 'For $195, I plan a look for one event using what you own, source any missing pieces and send the look for approval. Concierge coordinates orders, returns and alterations in the same thread. We confirm any separate costs before you approve.',
  },
  {
    q: 'Can you get me ready in time?',
    a: 'Text me your event date and what you have in mind. I’ll confirm what we can arrange before you pay.',
  },
  {
    q: 'What if I already paid for one event?',
    a: 'Join within 30 days of paying for Event Readiness and we’ll take the full $195 off your first year of Executive Membership. You’ll pay $1,805.',
  },
  {
    q: 'Do members get discounts on clothes?',
    a: 'If a retailer gives us a discount on a purchase, we pass the full discount on to you. We’ll confirm your price before you approve the order.',
  },
  {
    q: 'Who chooses my look?',
    a: 'I do. My AI crew helps with planning and sourcing. I review your look and you approve it by text.',
  },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
};

export const FAQ: React.FC = () => (
  <section id="faq" className="bg-white pt-16 md:pt-24 pb-12 md:pb-20 scroll-mt-20 border-t border-stone-100">
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
    <FadeInOnScroll>
      <div className="container mx-auto max-w-[1400px] px-4">
        <EditorialSectionHeader
          number="07"
          label="Questions"
          heading="Good questions"
          description="The things people usually ask before they text. Anything else, just ask me."
        />
        <div className="max-w-3xl divide-y divide-stone-200 border-y border-stone-200">
          {FAQS.map(({ q, a }, i) => (
            <details key={q} className="group" open={i === 0} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
              <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden min-h-[44px]">
                <span className="font-serif font-bold text-lg md:text-xl text-stone-900" style={{ fontWeight: 700 }}>
                  {q}
                </span>
                <Plus
                  size={20}
                  className="shrink-0 text-stone-500 transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <p className="pb-6 -mt-1 text-stone-700 text-base leading-relaxed md:text-stone-600 md:font-light max-w-2xl">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
