import React, { useState } from 'react';
import { ArrowUpRight, Instagram, Linkedin } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Wordmark } from './FoilMark';
import { ReachMark } from './ReachMark';
import { RETAINER } from './shared';
import './FootOptions.css';

/**
 * The footers still in the running. Preview with ?footer=1, 2 or 12 on any page. Once one is chosen it replaces `Foot` in
 * SiteChrome.tsx, and the rest of this file goes. (The care label, the last text and the card are in git history.)
 *
 *  1  The reach   the logo across the page; the hand comes up from the bottom edge and takes the apples
 *  2  The index   a brand-blue sheet with the pages set as large as headlines, a photo on hover
 *  12 Both        the index, signed off with the reach in white and gold
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12';
const year = new Date().getFullYear();
const EASE = 'ease-[cubic-bezier(0.2,0.8,0.2,1)]';
const wordmarkType = 'font-serif font-semibold uppercase tracking-[0.14em]';

const OFFERS = [
  { href: '/ongoing', label: 'Ongoing' },
  { href: '/one-event', label: 'One event' },
  // The two offers side by side, on the home page
  { href: '/#services', label: 'Compare the two' },
];
const ABOUT = [
  { href: '/#behind', label: 'About Roz' },
  { href: '/#questions', label: 'Questions' },
  { href: '/contact', label: 'Contact' },
];

const SOCIAL = [
  { href: 'https://instagram.com/styleforage', label: 'Instagram', Icon: Instagram, whose: '' },
  { href: 'https://www.linkedin.com/in/roslyn-costanzo-12a12649/', label: 'LinkedIn', Icon: Linkedin, whose: 'Roz’s profile, ' },
];
const Place: React.FC<{ className?: string }> = ({ className }) => (
  <p className={className}>Toronto<span className="hidden md:inline"> &amp; worldwide</span> · © {year}</p>
);

/** Instagram, with Roz's LinkedIn under it: small print, at the very bottom. Side by side on phones, where the strip beside
 *  the wrist is one thumb-sized row tall. */
const Social: React.FC<{ hover: string }> = ({ hover }) => (
  <ul className="flex gap-x-3.5 md:block">
    {SOCIAL.map(({ href, label, Icon, whose }) => (
      <li key={href}>
        <a href={href} target="_blank" rel="noopener noreferrer" className={cn('inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 transition-colors hover:underline md:min-h-[26px]', hover)}>
          <Icon size={13} aria-hidden className="hidden md:block" />{label}<span className="sr-only"> ({whose}opens in a new tab)</span>
        </a>
      </li>
    ))}
  </ul>
);

/* ------------------------------------------------------------------ 1 */

const Mark: React.FC<{ bright?: boolean; className: string }> = ({ bright, className }) => (
  <div className="reach-stage">
    <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'reach-mark block', className)}>
      <ReachMark bright={bright} />
    </a>
  </div>
);

export const FootReach: React.FC = () => {
  const link = 'inline-flex min-h-[44px] items-center gap-2 text-[16px] text-stone-700 underline-offset-[6px] transition-colors hover:text-brand-600 hover:underline lg:min-h-[34px]';
  const title = 'mb-1 font-serif text-[1.4rem] font-semibold leading-tight text-stone-900';
  return (
    <footer data-variant-footer className="overflow-hidden border-t border-stone-200 bg-sand-50 pt-14 md:pt-20">
      <div className={wrap}>
        <div className="[container-type:inline-size]">
          <div className="reach">
            <Mark className="text-stone-900" />
            <nav aria-label="Footer" className="reach-links">
              <div>
                <h2 className={title}>Get it handled</h2>
                <ul className="reach-list">{OFFERS.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
              </div>
              <div className="text-right">
                <h2 className={title}>Get to know us</h2>
                <ul className="reach-list">{ABOUT.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
              </div>
            </nav>
            <div className="reach-print text-[13px] text-stone-500">
              <Place />
              <Social hover="hover:text-brand-600" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ 2 */

const INDEX = [
  { href: '/ongoing', label: 'Ongoing', note: `From $${RETAINER.quarter.toLocaleString('en-US')} a quarter`, img: '/images/morning-women-800w.webp', pos: '50% 40%' },
  { href: '/one-event', label: 'One event', note: `$${RETAINER.event}`, img: '/images/new-role-laptop-800w.webp', pos: '50% 20%' },
  { href: '/#behind', label: 'Roz', note: 'The stylist behind it', img: '/images/roz.webp', pos: '55% 40%' },
  { href: '/contact', label: 'Contact', note: 'Ask anything', img: '/images/call/client-rack.webp', pos: '50% 60%' },
];

/** The pages, as large as headlines. Pointing at one dims the others and brings up its photo. */
const IndexList: React.FC<{ size: string }> = ({ size }) => {
  const [active, setActive] = useState<number | null>(null);
  return (
    <nav aria-label="Footer" className="relative" onMouseLeave={() => setActive(null)}>
      <ul>
        {INDEX.map((l, i) => (
          <li key={l.href} className="border-b border-white/25">
            <a
              href={l.href}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="group flex items-center justify-between gap-6 py-4 focus-visible:outline-white! md:py-5"
            >
              <span
                className={cn(
                  'font-serif font-semibold', size, 'leading-[0.95] tracking-[-0.03em] transition-[translate,opacity] duration-500 motion-reduce:transition-none', EASE,
                  active === i && 'md:translate-x-6', active !== null && active !== i && 'opacity-40',
                )}
              >
                {l.label}
              </span>
              <span className="flex shrink-0 items-center gap-4 text-right text-[14px] font-medium md:text-[16px]">
                <span className="hidden sm:inline">{l.note}</span>
                <ArrowUpRight size={24} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 motion-reduce:transition-none" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      {/* The page you're about to open, on screens with a pointer */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-[24%] hidden w-[250px] items-center lg:flex">
        {INDEX.map((l, i) => (
          <img
            key={l.href} src={l.img} alt="" loading="lazy" decoding="async"
            style={{ objectPosition: l.pos, top: `${((i + 0.5) / INDEX.length) * 100}%` }}
            className={cn(
              'absolute h-[310px] w-[250px] -translate-y-1/2 rounded-[24px] object-cover transition-[opacity,scale,rotate] duration-500 motion-reduce:transition-none', EASE,
              active === i ? 'rotate-[4deg] scale-100 opacity-100' : 'rotate-[-3deg] scale-90 opacity-0',
            )}
          />
        ))}
      </div>
    </nav>
  );
};

const sheet = 'relative z-10 -mt-8 overflow-hidden rounded-t-[32px] bg-brand text-white md:-mt-10 md:rounded-t-[48px]';

export const FootIndex: React.FC = () => {
  const small = 'inline-flex min-h-[44px] lg:min-h-[26px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-white hover:underline';
  return (
    <footer data-variant-footer className={sheet}>
      <div className={cn(wrap, 'pt-10 pb-6 md:pt-16 md:pb-8')}>
        <IndexList size="text-[clamp(3.25rem,10vw,8.5rem)]" />
        <div className="mt-8 flex flex-col gap-x-8 gap-y-2 text-[14px] text-brand-50 md:mt-12 lg:flex-row lg:items-end">
          <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'mr-auto py-2 text-[1.35rem] text-white')}><Wordmark tone="ink" hand={false} /></a>
          <div className="flex gap-x-12">
            <ul className="flex gap-x-7 lg:block">
              <li><a href="/#services" className={small}>What it costs</a></li>
              <li><a href="/#questions" className={small}>Questions</a></li>
            </ul>
          </div>
          <div className="flex items-end justify-between gap-x-12 text-[13px]">
            <Place className="py-3 md:py-1 lg:order-last" />
            <Social hover="hover:text-white" />
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ 1 + 2 */

export const FootBoth: React.FC = () => {
  const small = 'inline-flex min-h-[44px] lg:min-h-[26px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-white hover:underline';
  return (
    <footer data-variant-footer className={sheet}>
      <div className={cn(wrap, 'pt-8 md:pt-12')}>
        <IndexList size="text-[clamp(2.75rem,7vw,6rem)]" />
        <div className="mt-14 [container-type:inline-size] md:mt-20">
          <div className="reach">
            <Mark bright className="text-white" />
            {/* Either side of the wrist */}
            <ul className="reach-minor text-[14px] text-brand-50">
              <li><a href="/#services" className={small}>What it costs</a></li>
              <li><a href="/#questions" className={small}>Questions</a></li>
            </ul>
            <div className="reach-print text-[13px] text-brand-50">
              <Place />
              <Social hover="hover:text-white" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const FOOT_OPTIONS: Record<string, React.FC> = { '1': FootReach, '2': FootIndex, '12': FootBoth };
