import React from 'react';
import { Quote } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionHeader } from '../EditorialSectionHeader';

// Ordered and labelled by the moment each client was in (not the old service names), so visitors see themselves
const originalTestimonials = [
  {
    id: 2,
    name: "Ellen Bayley",
    role: "Confident again",
    text: "I loved working with Roz because she knows fashion and she knew the right fashion for me. She thrives on helping people look and feel good. Her sweet personality and non-judgemental approach made the wardrobe consultation and in-store shop a delightful experience! My family says I've never looked so beautiful and confident.",
  },
  {
    id: 1,
    name: "Christine Kwok",
    role: "Dressing for life as a mom",
    text: "Working with Roslyn was lovely. Online, she knew exactly what I wanted and sent me a few suggestions. In person, it was like chatting with a girlfriend and she was able to find me pieces that go together nicely as well as work with my existing wardrobe. As a mom herself, Roslyn understands the types of clothes moms need to be in, but she's able to find pieces that are stylish.",
  },
  {
    id: 3,
    name: "Kirsten Almon",
    role: "The best buys first",
    text: "Just had a chance to look at everything and you've totally nailed it! Thank you for all of the info and suggestions – I love that you also noted what would be best buys to begin with. I want it all!!",
  },
  {
    id: 4,
    name: "Lisa Ketchmark",
    role: "A wardrobe within budget",
    text: "I had a great experience shopping with Roz. She was very organized with outfits picked out in multiple stores. She helped me expand my wardrobe, within my budget, and made the experience fun. It was so worth the investment and my closet thanks her.",
  },
  {
    id: 5,
    name: "Amanda Magee",
    role: "Her team's professional image",
    text: "Roslyn came and talked to my team about their professional image and they were very receptive. I have noticed that they have uplevelled their style in the days since her visit. Roslyn is professional, engaging, and truly knows how to connect with a brand's vision.",
  },
];

/**
 * Client Love: every quote readable at once, no auto-rotation. Phones get a swipeable row (the next card
 * peeks in); wider screens get a three-column layout where cards keep their natural height.
 * Replaces the stacked auto-cycling cards, which cross-faded two quotes over each other and clipped
 * longer quotes to the height of the first card.
 */
export const Testimonials: React.FC = () => (
  <section id="testimonials" className="pt-16 md:pt-24 pb-4 relative scroll-mt-20">
    <FadeInOnScroll>
      <div className="container mx-auto px-4 relative z-10">
        <EditorialSectionHeader
          number="07"
          label="Testimonials"
          heading="Client Love"
          description="Real stories from real wardrobes."
        />

        <ul
          className="-mx-4 px-4 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 pb-4 md:mx-0 md:px-0 md:block md:columns-2 lg:columns-3 md:gap-6 md:overflow-visible md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Client testimonials"
        >
          {originalTestimonials.map((t, i) => (
            <li
              key={t.id}
              data-reveal-item
              style={{ '--i': i } as React.CSSProperties}
              className="snap-start shrink-0 w-[85%] sm:w-[60%] md:w-auto md:break-inside-avoid md:mb-6"
            >
              <figure className="relative h-full bg-white rounded-2xl md:rounded-3xl border border-stone-200 p-6 md:p-8 flex flex-col">
                <Quote className="text-sage-500/25 mb-3" size={28} aria-hidden />
                <blockquote className="font-sans text-stone-700 leading-relaxed md:font-light italic text-base md:text-lg flex-grow">
                  "{t.text}"
                </blockquote>
                <figcaption className="pt-5 mt-5 border-t border-stone-100">
                  <span className="block font-serif font-bold text-lg text-stone-900 leading-tight">{t.name}</span>
                  <span className="text-xs text-stone-500 uppercase tracking-[0.2em] font-semibold mt-1 block">{t.role}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="md:hidden text-xs text-stone-500 mt-2" aria-hidden>Swipe for more</p>
      </div>
    </FadeInOnScroll>
  </section>
);
