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
    q: 'How quickly can you get me ready?',
    a: "An Event Edit lands in your private lookbook within 3 business days. In a rush? I can do 48 hours for $140. Members text me anytime and hear back within one business day, and because I already know your closet, most looks come together fast.",
  },
  {
    q: 'How much of my time does it take?',
    a: "Barely any. You text me what's coming up, I send a link with a few pieces I've picked, and you keep what you love. Most members spend minutes a month. The one real sit-down is your Wardrobe Plan at the start. It all happens by text, wherever you are; in-person sessions are in Toronto.",
  },
  {
    q: 'How is this different from a personal shopper?',
    a: "A personal shopper gets you through one trip to the store. I plan your year: the trips, the events, the seasons and the changes, so you're ready before you have to think about it. Shopping is part of the job. It just isn't the point.",
  },
  {
    q: 'What does it cost, and can I try it first?',
    a: "Please do try it. Start with an Event Edit ($95) for one occasion, and if you join within 30 days, the whole $95 counts toward your membership. Membership is $300 a month, billed quarterly ($900) or yearly ($3,000, about two months free). No markup on clothes, and no surprises.",
  },
  {
    q: 'My body is changing. Is now the wrong time?',
    a: "Honestly, it's often the best time. We go in stages: a few pieces that work now, and the bigger buys once your size settles, so you never buy your wardrobe twice. No judgement, and no weight talk unless you bring it up.",
  },
  {
    q: 'I just started a new role. Can you help me look the part?',
    a: "That's my favourite kind of brief. We'll build a set of outfits for every kind of day in the new job, and I'll tell you why each piece works, so you're not just following orders.",
  },
  {
    q: 'Is this AI?',
    a: 'Partly, and I\'ll always say so. AI helps with the legwork: searching stores, keeping track of what\'s coming up, drafting messages. I choose every piece and sign off on everything you see.',
  },
  {
    q: 'Can my employer pay for it?',
    a: 'Often, yes. Some companies cover it for a new role, a promotion or from a professional development budget. If you have a lifestyle or wellness spending account, ask whether it includes services like mine. Text "for my company" and I\'ll send an invoice or a one-page summary for HR.',
  },
  {
    q: "What if it isn't right for me?",
    a: "Then tell me. If your first month isn't right, I'll make it right, or refund your membership fee in full. Clothes you buy are covered by each store's own return policy.",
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
          number="06"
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
