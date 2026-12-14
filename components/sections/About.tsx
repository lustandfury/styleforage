import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';

// Bio: why she founded Style Forage first (what clients connect with), then why she's qualified
const BIO = [
  "I founded Style Forage to give you the kind of wardrobe partner that's usually reserved for people with a team behind them.",
  "Before this, I styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. An art history degree gave me a curator's eye, which I now use on wardrobes that actually work: for real bodies, real schedules and lives that refuse to sit still.",
];

/** Roz's crew, shown as the updates a member sees: the roles are her process, not extra staff */
const CREW = [
  { role: 'Forager', when: 'just now', text: 'Found 14 options for the Milan dinners. 3 in your size.', dot: 'bg-emerald-700', pos: 'left-0 top-[8%]' },
  { role: 'Planner', text: 'Milan in 3 weeks. Packing plan started.', dot: 'bg-orange-700', pos: '-right-6 top-[34%]' },
  { role: 'Concierge', text: 'Blazer back from tailoring Thursday.', dot: 'bg-blue-700', pos: 'left-0 top-[60%]' },
  { role: 'Roz', text: 'Approved. Sending your look now.', dot: 'bg-stone-900', pos: '-right-6 bottom-0' },
];

/**
 * Editor-in-Chief: Roz. Text on the left; on wider screens, a photo of her at work with her crew's updates around it, on the right so the
 * section isn't a narrow column beside empty space. Paragraphs rise in one after another with the section
 * (a word-by-word reveal used to hold the bio back for over a second).
 */
export const About: React.FC = () => (
  <section id="about" className="py-16 md:py-24 bg-stone-50 md:bg-transparent relative overflow-hidden scroll-mt-20">
    <FadeInOnScroll>
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-[1fr_auto] gap-10 lg:gap-20 items-end">
          <div className="max-w-xl">
            <EditorialSectionLabel number="03" label="Editor-in-Chief" className="mb-6 md:mb-8" />
            {/* Her name with her photo, the same avatar she texts from (phones; the full photo replaces it on wider screens) */}
            <div className="flex items-center gap-4 md:gap-5 mb-6 md:mb-8">
              <img
                src="/images/roz-avatar.jpg"
                alt=""
                aria-hidden="true"
                width={80}
                height={80}
                loading="lazy"
                className="md:hidden w-16 h-16 shrink-0 rounded-full object-cover ring-1 ring-black/10"
              />
              <h2 className="font-serif font-bold text-4xl md:text-5xl lg:text-6xl text-stone-900 leading-[1.1] md:leading-tight" style={{ fontWeight: 700 }}>
                Roz
              </h2>
            </div>
            <div className="pl-4 md:pl-6 relative">
              {/* Left editorial rule */}
              <div className="absolute left-0 top-0 bottom-0 w-px bg-stone-200" />
              <div className="space-y-4 md:space-y-5 text-stone-700 text-base md:text-lg leading-relaxed md:text-stone-600 md:font-light">
                {BIO.map((para, i) => (
                  <p key={i} data-reveal-item style={{ '--i': i } as React.CSSProperties}>
                    {para}
                  </p>
                ))}
              </div>
              <div className="mt-6 md:mt-8" data-reveal-item style={{ '--i': BIO.length } as React.CSSProperties}>
                <a
                  href="https://www.instagram.com/styleforage/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center py-2 font-medium cursor-pointer"
                >
                  <span className="bg-clip-text text-transparent ig-sheen">Follow @styleforage on Instagram</span>
                  <ArrowRight size={16} className="ml-2 text-[#C13584] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </a>
              </div>
            </div>
          </div>

          {/* Roz at work, with the crew as quiet status cards around her (wider screens only) */}
          <div className="hidden md:block relative w-[400px] lg:w-[520px] pb-6">
            <img
              src="/images/Roz-closet.avif"
              alt="Roz choosing pieces from a client's closet"
              width={1458}
              height={1964}
              loading="lazy"
              className="ml-auto w-[300px] lg:w-[380px] aspect-[1458/1964] object-cover rounded-[28px] shadow-[0_24px_40px_-24px_rgba(28,25,23,0.35)]"
            />
            {CREW.map((c, i) => (
              <div
                key={c.role}
                data-reveal-item
                style={{ '--i': i + 2 } as React.CSSProperties}
                className={`absolute ${c.pos} flex gap-2.5 items-start max-w-[250px] rounded-2xl bg-white/95 backdrop-blur px-3.5 py-3 text-[13px] leading-snug text-stone-800 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_18px_40px_-18px_rgba(0,0,0,0.35)]`}
              >
                <span className={`grid h-[26px] w-[26px] shrink-0 place-items-center rounded-lg text-white text-xs font-semibold ${c.dot}`}>
                  {c.role[0]}
                </span>
                <span>
                  <span className="block text-[11px] tracking-wide text-stone-500 uppercase">{c.role}{c.when ? ` · ${c.when}` : ''}</span>
                  {c.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
