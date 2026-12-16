import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../components/sections/Hero';
import { WhoAreYou } from '../components/sections/WhoAreYou';
import { WhatToExpect } from '../components/sections/WhatToExpect';
import { About } from '../components/sections/About';
import { Team } from '../components/sections/Team';
import { Membership } from '../components/sections/Membership';
import { Testimonials } from '../components/sections/Testimonials';
import { FAQ } from '../components/sections/FAQ';
import { FooterRevealSection } from '../components/sections/FooterRevealSection';
import { FloatingComposer } from '../components/sections/TextRoz';

export const Home: React.FC = () => {
  // On load/refresh, always start at the top so the hero plays from the beginning
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="animate-fade-in">
      <Helmet>
        <title>Style Forage | Your wardrobe handled</title>
        <meta name="description" content="Your wardrobe, handled. Style Forage proactively plans, sources, and manages what you wear for the talks, trips, and milestones ahead—so you can focus on what’s next." />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content="https://styleforage.com/" />
        <meta property="og:title" content="Style Forage | Your wardrobe handled" />
        <meta property="og:description" content="Your wardrobe, handled. Style Forage proactively plans, sources, and manages what you wear for the talks, trips, and milestones ahead—so you can focus on what’s next." />
        <meta property="og:image" content="https://styleforage.com/images/wardrobe-management-social.png" />
        <meta property="twitter:url" content="https://styleforage.com/" />
        <meta property="twitter:title" content="Style Forage | Your wardrobe handled" />
        <meta property="twitter:description" content="Your wardrobe, handled. Style Forage proactively plans, sources, and manages what you wear for the talks, trips, and milestones ahead—so you can focus on what’s next." />
        <meta property="twitter:image" content="https://styleforage.com/images/wardrobe-management-social.png" />
      </Helmet>

      <Hero />
      <WhatToExpect />
      <WhoAreYou />

      <div className="relative">
        <About />
        <Team />
        <Membership />
        <FAQ />
        <section className="bg-sand-50 pb-12 md:pb-32">
          <Testimonials />
        </section>
        {/* Section anchored above footer: letter-by-letter reveal CTA */}
        <FooterRevealSection />
      </div>
      <FloatingComposer />
    </div>
  );
};
