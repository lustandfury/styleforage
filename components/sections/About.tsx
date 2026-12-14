import React from 'react';
import { ArrowRight } from 'lucide-react';
import { FadeInOnScroll } from '../FadeInOnScroll';
import { EditorialSectionLabel } from '../EditorialSectionLabel';

// Bio: why she founded Style Forage first (what clients connect with), then why she's qualified
const BIO = [
  "I founded Style Forage to give you the kind of wardrobe partner that's usually reserved for people with a team behind them.",
  "Before this, I styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. An art history degree gave me a curator's eye, which I now use on wardrobes that actually work: for real bodies, real schedules and lives that refuse to sit still.",
];

/**
 * Editor-in-Chief: Roz. Text on the left; on wider screens, a full-length photo of her on the right so the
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

          {/* Full-length photo, wider screens only */}
          <img
            src="/images/roz-transparent.webp"
            alt="Roz, lead stylist at Style Forage"
            width={627}
            height={1309}
            loading="lazy"
            className="hidden md:block h-[460px] lg:h-[560px] w-auto object-contain -mb-16 md:-mb-24 drop-shadow-[0_24px_30px_rgba(28,25,23,0.12)]"
          />
        </div>
      </div>
    </FadeInOnScroll>
  </section>
);
