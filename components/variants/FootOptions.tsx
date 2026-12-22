import React from 'react';
import { Instagram, MessageCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { RozAvatar } from '../ui/RozAvatar';
import { FoilMark, Wordmark } from './FoilMark';
import { CHAT_RETAINER, startChat } from './shared';

/**
 * Three footer options for review. Preview each with ?footer=a, ?footer=b or ?footer=c on any page.
 * Once one is chosen, it replaces `Foot` in SiteChrome.tsx and the other two (and this file) are deleted.
 */

const wrapClass = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12';
const INSTAGRAM = 'https://instagram.com/styleforage';
const year = new Date().getFullYear();

const OFFERS = [
  { href: '/ongoing', label: 'Ongoing' },
  { href: '/one-event', label: 'One event' },
  { href: '/#services', label: 'Price' },
];
const ABOUT = [
  { href: '/#behind', label: 'About Roz' },
  { href: '/#questions', label: 'Questions' },
  { href: '/contact', label: 'Contact' },
];

const InstagramLink: React.FC<{ className?: string }> = ({ className }) => (
  <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={className}>
    <Instagram size={15} aria-hidden />
    Instagram
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

/** Option A, "Editorial": a light, left-aligned footer. The sign-off and one clear way to text on the left, the links in
 *  three columns on the right, a hairline and the small print underneath. */
export const FootA: React.FC = () => {
  const link = 'inline-flex min-h-[44px] items-center text-[15px] text-stone-700 underline-offset-4 transition-colors hover:text-brand-700 hover:underline md:min-h-[36px]';
  const head = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600';
  return (
    <footer data-variant-footer className="border-t border-stone-200 bg-sand-50 pt-16 pb-8 md:pt-20">
      <div className={`${wrapClass} grid gap-14 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16`}>
        <div>
          <div className="flex items-end gap-5">
            <FoilMark className="h-[88px]" />
            <p className="pb-1 font-serif text-[1.9rem] font-semibold leading-none tracking-[-0.01em] text-stone-900">
              <Wordmark />
            </p>
          </div>
          <p className="mt-6 max-w-[34ch] text-[16px] leading-[1.6] text-stone-600">
            How you come across, decided and planned around your calendar.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <RozAvatar className="h-11 w-11 ring-2 ring-white" />
            <Button type="button" variant="primary" size="lg" className="gap-2" onClick={() => startChat(CHAT_RETAINER.general)}>
              <MessageCircle size={16} aria-hidden />
              Text Style Forage
            </Button>
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
          <div>
            <h2 className={head}>Work together</h2>
            <ul className="mt-3">{OFFERS.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>About</h2>
            <ul className="mt-3">{ABOUT.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>Follow</h2>
            <ul className="mt-3"><li><InstagramLink className={`${link} gap-2`} /></li></ul>
          </div>
        </nav>
      </div>
      <div className={`${wrapClass} mt-14 flex flex-col gap-2 border-t border-stone-200 pt-6 text-[13px] text-stone-500 sm:flex-row sm:justify-between`}>
        <p>Personal wardrobe care · Toronto &amp; worldwide</p>
        <p>© {year} Style Forage</p>
      </div>
    </footer>
  );
};

/** Option B, "Evening": the one dark moment at the foot of the page, in the brand-blue texture the mobile menu already uses.
 *  Centered and quiet: ink wordmark, the foil mark, one row of links, a gold hairline. */
export const FootB: React.FC = () => {
  const link = 'inline-flex min-h-[44px] items-center text-[15px] text-brand-100 underline-offset-4 transition-colors hover:text-white hover:underline';
  return (
    <footer data-variant-footer className="mobile-menu-leather text-white">
      <div className={`${wrapClass} flex flex-col items-center py-16 text-center md:py-20`}>
        <FoilMark className="h-[104px]" />
        <p className="mt-6 font-serif text-[2.25rem] font-semibold leading-none tracking-[-0.01em] text-white">
          <Wordmark tone="ink" />
        </p>
        <p className="mt-4 max-w-[34ch] font-serif text-[1.25rem] italic leading-snug text-brand-100">
          Fewer decisions. Better mornings.
        </p>
        <nav aria-label="Footer" className="mt-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-0">
            {[...OFFERS, ...ABOUT].map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}
            <li><InstagramLink className={`${link} gap-2`} /></li>
          </ul>
        </nav>
        <div className="mt-10 h-px w-24 bg-gold-400" aria-hidden />
        <p className="mt-6 text-[13px] text-brand-200">Personal wardrobe care · Toronto &amp; worldwide · © {year}</p>
      </div>
    </footer>
  );
};

/** Option C, "Slim": the quietest of the three, for when the closing section above has already made the ask.
 *  One row on desktop (wordmark, links, Instagram), stacked on phones, with the foil mark as a small seal. */
export const FootC: React.FC = () => {
  const link = 'inline-flex min-h-[44px] items-center px-3 text-[14px] text-stone-700 transition-colors hover:text-brand-700 hover:underline underline-offset-4 md:min-h-[40px]';
  return (
    <footer data-variant-footer className="border-t border-stone-200 bg-white py-10">
      <div className={`${wrapClass} flex flex-col items-center gap-6 lg:flex-row lg:justify-between`}>
        <div className="flex items-center gap-4">
          <FoilMark className="h-[64px]" />
          <p className="font-serif text-[1.35rem] font-semibold leading-none text-stone-900">
            <Wordmark />
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center justify-center">
            {[...OFFERS, ...ABOUT].map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}
            <li><InstagramLink className={`${link} gap-1.5`} /></li>
          </ul>
        </nav>
        <p className="text-[13px] text-stone-500">Toronto &amp; worldwide · © {year}</p>
      </div>
    </footer>
  );
};
