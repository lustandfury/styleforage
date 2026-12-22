import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { startChat, type StartChat } from '../sections/TextRoz';

/**
 * Shared pieces for the design variants at /a and /b (GTM test, Dec 2026). Both keep the live offers:
 * Event Styling $195 for one event (credited in full toward the first year within 30 days) and
 * Executive Membership $2,000 a year. Both send every call to action into the same text flow as the
 * home page (HeroComposer + GetReadySheet), so a visit from either variant reaches Roz the same way.
 */

export const PRICE = {
  event: 195,
  membership: 2000,
  membershipMonthly: Math.round(2000 / 12), // 167
  afterCredit: 2000 - 195, // 1,805
};

export const CHAT = {
  general: { request: 'Help me get ready for what’s coming up.', scroll: 'after' } satisfies StartChat,
  membership: { request: 'I’m interested in the annual Executive Membership.', answers: { need: 'year' } } satisfies StartChat,
  event: { request: 'I’d like Event Styling for an upcoming event.', answers: { need: 'occasion' } } satisfies StartChat,
};

/**
 * The live offers (home page and /c): Evergreen, $1,500 a quarter, and One event, $195
 * (credited in full toward the first quarter within 30 days). On the page they're named by what they cover, not
 * by the billing model: never "the Wardrobe Retainer" or "Event Styling" (feedback, Dec 20). The text assistant quotes the same figures
 * (netlify/functions/lib/onboarding.ts): change both together.
 */
export const RETAINER = { quarter: 1500, monthly: 500, event: 195 };

// An empty request opens the sheet on "What’s coming up?"; one that already says enough goes to the follow-up
export const CHAT_RETAINER = {
  general: { request: '', scroll: 'after' } satisfies StartChat,
  retainer: { request: 'I’d like ongoing help, for everything on my calendar.', answers: { need: 'year' } } satisfies StartChat,
  event: { request: '', answers: { need: 'occasion' } } satisfies StartChat,
};

/** Variants are a test, not pages to rank: keep them out of search and point canonical at the home page. */
export const VariantHead: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <Helmet>
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="canonical" href="https://styleforage.com/" />
  </Helmet>
);

/**
 * Whether a phone-style sticky "Text Roz" bar should show: once the hero has scrolled away, and not while
 * a message box ([data-text-start]) or the footer is on screen, so it never sits on top of another way in.
 */
export function useStickyCta(heroId: string): boolean {
  const [pastHero, setPastHero] = useState(false);
  const [othersVisible, setOthersVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) {
          setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
        } else if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setOthersVisible(visible.size > 0);
    });
    io.observe(hero);
    const observe = () =>
      document.querySelectorAll('[data-text-start], [data-variant-footer], [data-variant-pricing]').forEach((el) => io.observe(el));
    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.getElementById('main-content') || document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [heroId]);
  return pastHero && !othersVisible;
}

export { startChat };
