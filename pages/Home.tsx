import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../components/sections/Hero';
import { About } from '../components/sections/About';
import { ThoughtfulApproach } from '../components/sections/ThoughtfulApproach';
import { Membership } from '../components/sections/Membership';
import { Testimonials } from '../components/sections/Testimonials';
import { FooterRevealSection } from '../components/sections/FooterRevealSection';

export const Home: React.FC = () => {
  // On load/refresh, always start at the top so the hero plays from the beginning
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="animate-fade-in">
      <Helmet>
        <title>Style Forage | A wardrobe that keeps up with you · Toronto</title>
        <meta name="description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content="https://styleforage.com/" />
        <meta property="og:title" content="Style Forage | A wardrobe that keeps up with you · Toronto" />
        <meta property="og:description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <meta property="og:image" content="https://styleforage.com/images/meta-image.webp" />
        <meta property="twitter:url" content="https://styleforage.com/" />
        <meta property="twitter:title" content="Style Forage | A wardrobe that keeps up with you · Toronto" />
        <meta property="twitter:description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <meta property="twitter:image" content="https://styleforage.com/images/meta-image.webp" />
      </Helmet>

      <Hero />

      <div className="relative">
        <About />
        <ThoughtfulApproach />
        <Membership />
        <section className="bg-sand-50 pb-20 md:pb-32">
          <div className="container mx-auto px-4">
            <Testimonials />
          </div>
        </section>
        {/* Section anchored above footer: letter-by-letter reveal CTA */}
        <FooterRevealSection />
      </div>
    </div>
  );
};
