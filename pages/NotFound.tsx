import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { NOT_FOUND_ART } from './notFoundArt';
import { Foot, SERVICE_NAV, TopBar, eyebrow, lede, wrap } from '../components/variants/SiteChrome';
import { RETAINER } from '../components/variants/shared';

/** Where someone on a dead link most likely meant to go */
const WAYS_ON = [
  { href: '/wardrobe-retainer', title: 'The Wardrobe Retainer', note: `Your wardrobe, looked after every season. $${RETAINER.quarter.toLocaleString()} a quarter.` },
  { href: '/event-styling', title: 'Event Styling', note: `One to three outfits for a date that matters. $${RETAINER.event}.` },
  { href: '/contact', title: 'Contact', note: 'Send Roz a note.' },
];

/** Links that look like the site's xl buttons (Button is for actions; these go somewhere) */
const linkButton = 'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors duration-200';

const AppleAndSerpent: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="28 50 200 200"
    className={className}
    aria-hidden="true"
    focusable="false"
    // Static markup generated in notFoundArt.ts (no user input)
    dangerouslySetInnerHTML={{ __html: NOT_FOUND_ART }}
  />
);

/** Any address the site doesn't have. Netlify serves it with a 404 status (public/_redirects); noindex keeps it out
 *  of search even where a client-side navigation lands here. */
export const NotFound: React.FC = () => (
  <div className="animate-fade-in bg-sand-50 font-sans text-stone-900 antialiased">
    <Helmet>
      <title>Page not found | Style Forage</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <style>{`
      .nf-tongue { transform-box: fill-box; transform-origin: left center; animation: nf-flick 4s ease-in-out infinite; }
      @keyframes nf-flick {
        0%, 70%, 100% { transform: scaleX(0); opacity: 0; }
        74%, 80% { transform: scaleX(1); opacity: 1; }
        77% { transform: scaleX(.7); }
        84% { transform: scaleX(0); opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) { .nf-tongue { animation: none; transform: none; opacity: 1; } }
    `}</style>
    {/* The marketing pages' top bar and footer (components/variants/SiteChrome.tsx). There's no text box here, so the
        menu's Text Style Forage goes to the one at the top of the home page */}
    <TopBar nav={SERVICE_NAV} textHref="/#start" />
    <section className="bg-sand-50 pt-28 pb-20 md:pt-36 md:pb-28">
      <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16`}>
        {/* The bitten apple in the gold snake's coils, between the 4s: the page's picture, so screen readers skip it */}
        <div aria-hidden="true" className="flex items-center justify-center rounded-[24px] bg-sand-200 py-10 font-serif text-[6.5rem] leading-none text-stone-900 sm:text-[8rem] lg:order-2 lg:py-16 lg:text-[9rem]">
          <span>4</span>
          <AppleAndSerpent className="mx-1 h-[1.15em] w-auto -translate-y-[0.1em] md:mx-2" />
          <span>4</span>
        </div>
        <div className="mt-12 lg:order-1 lg:mt-0">
          <p className={eyebrow}>Page not found</p>
          <h1 className="mt-4 max-w-[13ch] font-serif text-[clamp(2.75rem,10vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
            <span className="sr-only">404: </span>Someone took a bite out of this page.
          </h1>
          <p className={`${lede} mt-6 max-w-[40ch]`}>It may have moved, or the link may be old. Here’s where to go instead.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/" className={`${linkButton} bg-brand text-white hover:bg-brand-dark`}>Go to the home page</a>
            {/* No text box here: the home page's, at the top */}
            <a href="/#start" className={`${linkButton} brand-outline-button`}>
              <MessageCircle size={17} aria-hidden /> Text Style Forage
            </a>
          </div>
          <nav aria-labelledby="nf-ways" className="mt-12">
            <h2 id="nf-ways" className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Or go straight to</h2>
            <ul className="mt-3 divide-y divide-stone-200 border-y border-stone-200">
              {WAYS_ON.map((w) => (
                <li key={w.href}>
                  <a href={w.href} className="group flex items-center justify-between gap-6 py-4">
                    <span>
                      <span className="block font-serif text-[1.4rem] font-semibold leading-tight text-stone-900 transition-colors duration-200 group-hover:text-brand-700">{w.title}</span>
                      <span className="mt-1 block text-[15px] leading-[1.5] text-stone-600">{w.note}</span>
                    </span>
                    <ArrowRight size={18} className="shrink-0 text-stone-400 transition-[translate,color] duration-200 group-hover:translate-x-1 group-hover:text-brand-700 motion-reduce:group-hover:translate-x-0" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
    <Foot />
  </div>
);
