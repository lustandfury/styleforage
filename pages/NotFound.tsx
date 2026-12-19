import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

/**
 * The "0" of 404: the brand's apple, bitten, with a gold snake coiled around it (the Eden story behind the name).
 * Line art in the mark's ink; the snake in the wordmark's foil gold. The body is drawn twice: once whole, behind
 * the apple, then its front coils again clipped to the apple, so it reads as wrapping around it. The tongue flicks
 * now and then (not under reduced motion). Ink and paper follow the light and dark themes.
 */
const APPLE =
  'M100 80 C82 64 44 66 41 110 C38 150 62 194 86 194 C94 194 96 190 100 190 C104 190 106 194 114 194 ' +
  'C136 194 158 160 160 128 A9 9 0 0 0 152 116 A9 9 0 0 0 152 103 A9 9 0 0 0 157 90 ' +
  'C150 66 118 64 100 80 Z';
const BODY =
  'M8 178 C46 184 108 152 168 138 C194 130 192 96 162 82 C130 68 70 96 30 92 ' +
  'C10 90 14 66 34 60 C46 56 54 52 60 44';
const FRONT = ['M8 178 C46 184 108 152 168 138', 'M30 92 C10 90 14 66 34 60 C46 56 54 52 60 44'];

const AppleAndSerpent: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 220" className={className} aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="nf-foil" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#6f561c" />
        <stop offset=".3" stopColor="#c9aa52" />
        <stop offset=".48" stopColor="#f1de9a" />
        <stop offset=".62" stopColor="#c9aa52" />
        <stop offset="1" stopColor="#6f561c" />
      </linearGradient>
      <clipPath id="nf-apple">
        <path d={APPLE} />
      </clipPath>
    </defs>
    <g fill="none" stroke="var(--color-stone-900)" strokeLinecap="round" strokeLinejoin="round">
      {/* The whole snake, behind the apple */}
      <path d={BODY} strokeWidth="13" />
      <path d={BODY} stroke="url(#nf-foil)" strokeWidth="8" />
      {/* The apple, its stem and leaf */}
      <path d={APPLE} fill="var(--color-sand-50)" strokeWidth="4.5" />
      <path d="M100 82 C100 70 102 60 108 52" strokeWidth="4.5" />
      <path d="M106 64 C114 48 134 44 146 48 C138 62 120 68 106 64 Z" fill="var(--color-sand-50)" strokeWidth="4" />
      <path d="M110 62 C120 56 130 52 140 50" strokeWidth="2" />
      {/* The coils that pass in front */}
      <g clipPath="url(#nf-apple)">
        {FRONT.map((d) => (
          <React.Fragment key={d}>
            <path d={d} strokeWidth="13" />
            <path d={d} stroke="url(#nf-foil)" strokeWidth="8" />
          </React.Fragment>
        ))}
      </g>
      {/* Head, eye and tongue */}
      <g transform="translate(-25 -20) scale(1.25)">
      <path d="M64 56 C66 44 78 38 88 42 C96 45 96 53 88 56 C80 59 70 60 64 56 Z" fill="url(#nf-foil)" strokeWidth="3.5" />
      <circle cx="84" cy="47" r="1.8" fill="var(--color-stone-900)" stroke="none" />
      <path className="nf-tongue" d="M94 50 L104 50 M104 50 L110 46 M104 50 L110 54" stroke="#b4232a" strokeWidth="2" />
      </g>
    </g>
  </svg>
);

/** Any address the site doesn't have. Netlify serves it with a 404 status (public/_redirects); noindex keeps it out
 *  of search even where a client-side navigation lands here. */
export const NotFound: React.FC = () => (
  <div className="animate-fade-in">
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
    <section className="bg-sand-50 py-20 md:py-28 border-t border-stone-100">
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
  </div>
);
