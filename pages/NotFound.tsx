import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

/** Any address the site doesn't have. Netlify serves it with a 404 status (public/_redirects); noindex keeps it out
 *  of search even where a client-side navigation lands here. */
export const NotFound: React.FC = () => (
  <div className="animate-fade-in">
    <Helmet>
      <title>Page not found | Style Forage</title>
      <meta name="robots" content="noindex" />
    </Helmet>
    <section className="bg-sand-50 py-24 md:py-36 border-t border-stone-100">
      <div className="container mx-auto px-4 max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500">404</p>
        <h1 className="mt-4 font-serif text-3xl md:text-4xl text-stone-900">This page isn’t here.</h1>
        <p className="mt-4 text-stone-600">It may have moved, or the link may be old.</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center min-h-[44px] px-6 rounded-full border-2 border-brand font-medium text-brand hover:bg-brand hover:text-white transition-colors"
        >
          Go to the home page
        </Link>
      </div>
    </section>
  </div>
);
