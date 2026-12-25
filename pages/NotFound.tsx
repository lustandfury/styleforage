import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Foot, SERVICE_NAV, TopBar, wrap } from '../components/variants/SiteChrome';
import { RETAINER } from '../components/variants/shared';
import { cn } from '../utils/cn';
import { srcSetFor } from '../utils/srcSet';
import '../components/notFound.css';

const PAINTING = '/images/not-found/serpent.webp';

/** Where someone on a dead link most likely meant to go */
const WAYS_ON = [
  { href: '/evergreen/', title: 'Evergreen', note: `Everything on your calendar, planned ahead. $${RETAINER.quarter.toLocaleString()} a quarter.` },
  { href: '/one-event/', title: 'One event', note: `One to three outfits for a date that matters. $${RETAINER.event}.` },
  { href: '/contact/', title: 'Contact', note: 'Send Roz a note.' },
];

/** Links that look like the site's xl buttons (Button is for actions; these go somewhere) */
const linkButton = 'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white transition-colors duration-200 focus-visible:outline-white!';

/** Any address the site doesn't have. Netlify serves it with a 404 status (public/_redirects); noindex keeps it out
 *  of search even where a client-side navigation lands here.
 *
 *  The painting says 404 itself: two gilded 4s stand among its leaves, and the bitten apple in the snake's coils is the
 *  0 (scripts/not-found-art.py, components/notFound.css). */
export const NotFound: React.FC = () => (
  <div className="font-sans antialiased">
    <Helmet>
      <title>Page not found | Style Forage</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    {/* The marketing pages' top bar and footer (components/variants/SiteChrome.tsx). There's no text box here, so the
        menu's Text Style Forage goes to the one at the top of the home page */}
    <TopBar nav={SERVICE_NAV} textHref="/#start" onDark />
    <section className="nf relative overflow-hidden text-white">
      <div className="nf-painting">
        <img
          src={PAINTING}
          srcSet={srcSetFor(PAINTING)}
          sizes="(min-width: 1024px) 100vw, (min-width: 640px) 124vw, 148vw"
          width={1672}
          height={941}
          fetchPriority="high"
          alt="An old master painting of a garden at dusk. A golden snake coils around a red apple with a bite taken out of it, and a gilded 4 stands in the leaves on either side, so together they read 404."
          className="block h-full w-full"
        />
        <img src="/images/not-found/tongue.webp" width={52} height={54} alt="" className="nf-tongue" />
      </div>
      <div className={cn(wrap, 'nf-words relative pb-16 text-center md:pb-20')}>
        <div className="nf-rise">
          <h1 className="mx-auto max-w-[14ch] text-balance font-serif text-[clamp(2.6rem,11vw,3.75rem)] font-semibold leading-[1] tracking-[-0.02em] sm:max-w-none lg:text-[clamp(2.75rem,min(4.6vw,7.6svh),4.75rem)]">
            <span className="sr-only">404: </span>Someone took a bite out of this page.
          </h1>
          <p className="mx-auto mt-4 max-w-[34ch] text-balance text-[17px] leading-[1.6] text-white/85 sm:max-w-none md:text-lg">
            It may have moved, or the link may be old. Here’s where to go instead.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="/" className={cn(linkButton, 'bg-brand hover:bg-brand-dark')}>Go to the home page</a>
            {/* No text box here: the home page's, at the top */}
            <a href="/#start" className={cn(linkButton, 'border-[1.5px] border-white/60 hover:border-white hover:bg-white/10')}>
              <MessageCircle size={17} aria-hidden /> Text Style Forage
            </a>
          </div>
        </div>
        <nav aria-labelledby="nf-ways" className="mt-14 text-left md:mt-16">
          <h2 id="nf-ways" className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/70">Or go straight to</h2>
          <ul className="mt-4 divide-y divide-white/20 border-y border-white/20 md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
            {WAYS_ON.map((w) => (
              <li key={w.href} className="md:px-7 md:first:pl-0 md:last:pr-0">
                <a href={w.href} className="group flex h-full items-start justify-between gap-6 py-5 focus-visible:outline-white!">
                  <span>
                    <span className="block font-serif text-[1.5rem] font-semibold leading-tight transition-colors duration-200 group-hover:text-brand-300">{w.title}</span>
                    <span className="mt-1 block text-balance text-[15px] leading-[1.5] text-white/75">{w.note}</span>
                  </span>
                  <ArrowRight size={18} className="mt-1.5 shrink-0 text-white/60 transition-[translate,color] duration-200 group-hover:translate-x-1 group-hover:text-brand-300 motion-reduce:group-hover:translate-x-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
    <Foot />
  </div>
);
