import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { NOT_FOUND_ART } from './notFoundArt';
import { Foot, SERVICE_NAV, TopBar } from '../components/variants/SiteChrome';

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
        bar's Text Style Forage goes to the one at the top of the home page */}
    <TopBar nav={SERVICE_NAV} textHref="/#start" />
    <section className="bg-sand-50 pt-28 pb-16 md:pt-36 md:pb-24">
      <div className="container mx-auto px-4 max-w-xl text-center">
        <h1>
          <span className="sr-only">404: page not found. </span>
          <span aria-hidden="true" className="flex items-center justify-center font-serif text-[7.5rem] md:text-[10rem] leading-none text-stone-900">
            <span>4</span>
            <AppleAndSerpent className="mx-1 md:mx-2 h-[1.15em] w-auto -translate-y-[0.1em]" />
            <span>4</span>
          </span>
        </h1>
        <p className="mt-8 font-serif text-3xl md:text-4xl text-stone-900">Someone took a bite out of this page.</p>
        <p className="mt-4 text-stone-600">It may have moved, or the link may be old.</p>
        <Link
          to="/"
          className="brand-outline-button mt-8 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full font-medium"
        >
          Go to the home page
        </Link>
      </div>
    </section>
    <Foot />
  </div>
);
