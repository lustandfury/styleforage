import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Hero } from '../components/sections/Hero';
import { About } from '../components/sections/About';
import { ThoughtfulApproach } from '../components/sections/ThoughtfulApproach';
import { Membership } from '../components/sections/Membership';
import { Services } from '../components/sections/Services';
import { Testimonials } from '../components/sections/Testimonials';
import { FooterRevealSection } from '../components/sections/FooterRevealSection';

export const Home: React.FC = () => {
  // On load/refresh, always start at top so hero animation plays from the beginning
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="animate-fade-in">
      <Helmet>
        <title>Style Forage | Wardrobe Membership & Personal Styling in Toronto</title>
        <meta name="description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content="https://styleforage.com/" />
        <meta property="og:title" content="Style Forage | Wardrobe Membership & Personal Styling in Toronto" />
        <meta property="og:description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <meta property="og:image" content="https://styleforage.com/images/meta-image.webp" />
        <meta property="twitter:url" content="https://styleforage.com/" />
        <meta property="twitter:title" content="Style Forage | Wardrobe Membership & Personal Styling in Toronto" />
        <meta property="twitter:description" content="A year-round wardrobe partner in Toronto for busy professionals. Membership plans ahead for your events, sources pieces for you, and keeps you ready for every room that matters." />
        <meta property="twitter:image" content="https://styleforage.com/images/meta-image.webp" />
      </Helmet>

      {/* Hero: fixed, full viewport */}
      <div className="fixed inset-0 z-10 h-screen w-full">
        <Hero />
      </div>

      {/* Spacer so content starts below viewport */}
      <div className="relative z-0 h-screen" aria-hidden="true" />

      {/* Content scrolls over hero */}
      <div className="relative z-20">
        <About />
        <ThoughtfulApproach />
        <Membership />
        <Services />
        {/* Section anchored above footer: letter-by-letter reveal CTA */}
        <FooterRevealSection />
      </div>
    </div>
  );
};
