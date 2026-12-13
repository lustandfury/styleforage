import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../components/sections/Hero';
import { WhatToExpect } from '../components/sections/WhatToExpect';
import { About } from '../components/sections/About';
import { Team } from '../components/sections/Team';
import { Membership } from '../components/sections/Membership';
import { Testimonials } from '../components/sections/Testimonials';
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
        <title>Style Forage | Never wonder what to wear again · Wardrobe membership in Toronto</title>
        <meta name="description" content="Never wonder what to wear again. Your own style team in Toronto: Roz and her team plan ahead for the talks, trips and changes in your year, hand-pick what you need, and keep you put together." />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content="https://styleforage.com/" />
        <meta property="og:title" content="Style Forage | Never wonder what to wear again · Wardrobe membership in Toronto" />
        <meta property="og:description" content="Never wonder what to wear again. Your own style team in Toronto: Roz and her team plan ahead for the talks, trips and changes in your year, hand-pick what you need, and keep you put together." />
        <meta property="og:image" content="https://styleforage.com/images/meta-image.webp" />
        <meta property="twitter:url" content="https://styleforage.com/" />
        <meta property="twitter:title" content="Style Forage | Never wonder what to wear again · Wardrobe membership in Toronto" />
        <meta property="twitter:description" content="Never wonder what to wear again. Your own style team in Toronto: Roz and her team plan ahead for the talks, trips and changes in your year, hand-pick what you need, and keep you put together." />
        <meta property="twitter:image" content="https://styleforage.com/images/meta-image.webp" />
      </Helmet>

      <Hero />
      <WhatToExpect />

      <div className="relative">
        <About />
        <Team />
        <Membership />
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
