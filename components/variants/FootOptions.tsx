import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useReducedMotion } from '../sections/year/yearData';
import { RozAvatar } from '../ui/RozAvatar';
import { FoilMark, Wordmark } from './FoilMark';
import { RETAINER } from './shared';
import './FootOptions.css';

/**
 * Five footer options for review, each grown from something the site already does. Preview with ?footer=1 to ?footer=5
 * on any page. Once one is chosen it replaces `Foot` in SiteChrome.tsx, and the rest of this file goes.
 *
 *  1 The reach       the logo across the page; the hand comes up from the bottom edge and takes the apples
 *  2 The index       a brand-blue sheet with the pages set as large as headlines, a photo on hover
 *  3 The care label  "personal wardrobe care", as the label sewn inside a garment; the care symbols are the links
 *  4 The last text   the page ends like the service works: Roz texts, and the links are the replies
 *  5 The card        the client card's brushed metal, page-wide: "It's handled."
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12';
const INSTAGRAM = 'https://instagram.com/styleforage';
const year = new Date().getFullYear();
const EASE = 'ease-[cubic-bezier(0.2,0.8,0.2,1)]';
const wordmarkType = 'font-serif font-semibold uppercase tracking-[0.14em]';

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

const external = { href: INSTAGRAM, target: '_blank', rel: 'noopener noreferrer' };
const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

/** True while at least `amount` of the element is on screen, so an entrance replays each time the reader comes back to it. */
function useOnScreen<T extends Element>(amount: number) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio >= amount), { threshold: [0, amount] });
    io.observe(el);
    return () => io.disconnect();
  }, [amount]);
  return [ref, on] as const;
}

/* ------------------------------------------------------------------ 1 */

export const FootReach: React.FC = () => {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.55);
  const link = 'inline-flex min-h-[44px] items-center gap-2 text-[16px] font-medium text-stone-900 underline-offset-[6px] transition-colors hover:text-brand-600 hover:underline lg:min-h-[38px]';
  return (
    <footer data-variant-footer className="overflow-hidden border-t border-stone-200 bg-sand-50 pt-14 md:pt-24">
      <div className={wrap}>
        <div ref={ref} className="[container-type:inline-size]">
          <div className="reach">
          {/* The hand hangs 1.5em below the letters, so the box ends where the page cuts the wrist */}
          <div className="reach-stage">
            <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'reach-mark block text-stone-900')}>
              <Wordmark hand={on} />
            </a>
          </div>
          <nav aria-label="Footer" className="reach-links">
            <ul className="reach-list">{OFFERS.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
            <ul className="reach-list text-right">{ABOUT.map((l) => <li key={l.href}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
          </nav>
          <div className="reach-print text-[13px] text-stone-500">
            <p>Toronto &amp; worldwide<br className="lg:hidden" /><span className="hidden lg:inline"> · </span>© {year}</p>
            <a {...external} className="inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-brand-600 hover:underline lg:min-h-0">
              <Instagram size={14} aria-hidden />Instagram<NewTab />
            </a>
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

export const FootIndex: React.FC = () => {
  const [active, setActive] = useState<number | null>(null);
  const small = 'inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-white hover:underline';
  return (
    <footer data-variant-footer className="relative z-10 -mt-8 overflow-hidden rounded-t-[32px] bg-brand text-white md:-mt-10 md:rounded-t-[48px]">
      <div className={cn(wrap, 'pt-10 pb-6 md:pt-16 md:pb-8')}>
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
                      'font-serif text-[clamp(3.25rem,10vw,8.5rem)] font-semibold leading-[0.95] tracking-[-0.03em] transition-[translate,opacity] duration-500 motion-reduce:transition-none', EASE,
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
        <div className="mt-8 flex flex-col gap-x-8 gap-y-2 text-[14px] text-brand-50 md:mt-12 lg:flex-row lg:items-center">
          <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'mr-auto py-2 text-[1.35rem] text-white')}><Wordmark tone="ink" hand={false} /></a>
          <div className="flex flex-wrap gap-x-7">
            <a href="/#services" className={small}>Price</a>
            <a href="/#questions" className={small}>Questions</a>
            <a {...external} className={small}><Instagram size={15} aria-hidden />Instagram<NewTab /></a>
          </div>
          <p>Toronto &amp; worldwide · © {year}</p>
        </div>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ 3 */

/** Laundry-care symbols, drawn as on a real label: tub, iron, professional care, bleach triangle, line dry. */
const Care: React.FC<{ d: React.ReactNode }> = ({ d }) => (
  <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="h-14 w-16 md:h-[72px] md:w-[82px]">{d}</svg>
);
const letter = { fill: 'currentColor', stroke: 'none', textAnchor: 'middle' as const, fontFamily: 'var(--font-sans)', fontWeight: 600 };
const CARE = [
  { href: '/ongoing', label: 'Ongoing', note: 'Full care, all quarter',
    d: <><path d="M5 14l7 34h40l7-34" /><path d="M7 21c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 13 0" /><text x="32" y="42" fontSize="15" {...letter}>90</text></> },
  { href: '/one-event', label: 'One event', note: 'Press once, wear well',
    d: <><path d="M6 46c1-14 9-21 22-21h22l6 21z" /><path d="M18 12h30l3 13" /><circle cx="35" cy="36" r="2.6" fill="currentColor" stroke="none" /></> },
  { href: '/#behind', label: 'About Roz', note: 'By hand only',
    d: <><circle cx="32" cy="28" r="22" /><text x="32" y="36.5" fontSize="24" {...letter}>R</text></> },
  { href: '/#questions', label: 'Questions', note: 'Safe to ask',
    d: <><path d="M32 6l26 44H6z" /><text x="32" y="44" fontSize="22" {...letter}>?</text></> },
  { href: '/contact', label: 'Contact', note: 'Drop us a line',
    d: <><rect x="10" y="6" width="44" height="44" /><path d="M10 6c6 18 38 18 44 0" /></> },
];

export const FootCare: React.FC = () => {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.2);
  const link = 'inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-brand-600 hover:underline';
  return (
    <footer data-variant-footer className="care-cloth overflow-hidden px-4 pb-10 sm:px-8 md:pb-16">
      <div ref={ref} className={cn('care-label relative mx-auto max-w-[1080px] text-stone-900', on && 'is-on')}>
        <div className="flex flex-col items-center px-5 pt-14 pb-8 text-center sm:px-10 md:pt-20 md:pb-10">
          <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'text-[1.5rem] md:text-[1.9rem]')}><Wordmark /></a>
          <p className="mt-8 font-serif text-[clamp(3.5rem,13vw,9rem)] font-semibold leading-[0.88] tracking-[-0.03em]">100% handled.</p>
          <p className="mt-5 text-[16px] leading-[1.6] text-stone-600">Personal wardrobe care. Made in Toronto, worn worldwide.</p>
          <nav aria-label="Footer" className="mt-10 w-full border-y border-stone-300 md:mt-14">
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
              {CARE.map((c) => (
                <li key={c.href} className="last:max-sm:col-span-2">
                  <a href={c.href} className="group flex h-full flex-col items-center gap-3 px-2 py-6 transition-colors hover:text-brand-600 md:py-9">
                    <span className={cn('transition-[translate] duration-300 group-hover:-translate-y-1 motion-reduce:transition-none', EASE)}><Care d={c.d} /></span>
                    <span>
                      <span className="block text-[16px] font-semibold underline-offset-4 group-hover:underline">{c.label}</span>
                      <span className="mt-0.5 block text-[13px] text-stone-600">{c.note}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-x-8 text-[13px] text-stone-600 md:justify-between">
            <a href="/#services" className={link}>Price</a>
            <p className="order-last w-full py-2 md:order-none md:w-auto">© {year} Style Forage</p>
            <a {...external} className={link}><Instagram size={14} aria-hidden />Instagram<NewTab /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ 4 */

const REPLIES = [
  { href: '/ongoing', label: 'I need ongoing help' },
  { href: '/one-event', label: 'Just one event' },
  { href: '/#services', label: 'What does it cost?' },
  { href: '/#behind', label: 'Who’s Roz?' },
  { href: '/#questions', label: 'I have questions' },
  { href: '/contact', label: 'Contact' },
];

/** The time in Toronto, filled in after load so the prerendered page never carries a stale one. */
const TorontoTime: React.FC = () => {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hour: 'numeric', minute: '2-digit' }).format(new Date()));
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{time ? `${time} in Toronto` : 'Toronto'}</span>;
};

export const FootThread: React.FC = () => {
  const [ref, on] = useOnScreen<HTMLDivElement>(0.35);
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(false);
  useEffect(() => {
    if (!on || typed) return;
    const t = setTimeout(() => setTyped(true), reduced ? 0 : 1100);
    return () => clearTimeout(t);
  }, [on, typed, reduced]);
  const small = 'inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 transition-colors hover:text-brand-600 hover:underline';
  return (
    <footer data-variant-footer className="border-t border-stone-200 bg-sand-50 pt-16 md:pt-24">
      <div ref={ref} className={wrap}>
        <p className="text-center text-[13px] text-stone-500"><TorontoTime /></p>
        <div className="mt-8 flex items-end gap-3 md:gap-5">
          <RozAvatar className="h-10 w-10 md:h-16 md:w-16" />
          <div className="relative rounded-[28px] rounded-bl-[6px] bg-stone-100 px-6 py-5 md:rounded-[48px] md:rounded-bl-[8px] md:px-12 md:py-9">
            <p className={cn('font-serif text-[clamp(2.5rem,8vw,6.5rem)] font-semibold leading-[0.96] tracking-[-0.02em] text-stone-900 transition-opacity duration-500', !typed && 'opacity-0')}>
              That’s us.<br />Where to next?
            </p>
            <span aria-hidden className={cn('absolute inset-0 flex items-center gap-2 px-8 transition-opacity duration-300 md:gap-4 md:px-14', typed && 'opacity-0')}>
              {[0, 1, 2].map((i) => <i key={i} className="thread-dot h-3 w-3 rounded-full bg-stone-400 md:h-6 md:w-6" style={{ animationDelay: `${i * 0.16}s` }} />)}
            </span>
          </div>
        </div>
        <nav aria-label="Footer" className="mt-8 md:mt-10">
          <ul className="ml-auto flex max-w-[860px] flex-wrap justify-end gap-2.5 md:gap-3.5">
            {REPLIES.map((r, i) => (
              <li key={r.href} className={cn('transition-[opacity,translate] duration-500 motion-reduce:transition-none', EASE, !typed && 'translate-y-4 opacity-0')} style={{ transitionDelay: typed ? `${200 + i * 70}ms` : '0ms' }}>
                <a href={r.href} className="flex min-h-[52px] items-center rounded-[26px] border-[1.5px] border-brand-600 px-5 text-[17px] font-medium text-brand-600 transition-[background-color,color,border-radius] duration-200 hover:rounded-br-[6px] hover:bg-brand hover:text-white active:bg-brand-dark md:min-h-[68px] md:rounded-[34px] md:px-8 md:text-[22px]">
                  {r.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-16 flex flex-col items-center gap-x-8 gap-y-1 border-t border-stone-200 py-6 text-[13px] text-stone-500 md:mt-24 md:flex-row">
          <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'py-2 text-[1.15rem] text-stone-900 md:mr-auto')}><Wordmark hand={false} /></a>
          <a {...external} className={small}><Instagram size={14} aria-hidden />Instagram<NewTab /></a>
          <p>Toronto &amp; worldwide · © {year}</p>
        </div>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ 5 */

const FIELDS = [
  { href: '/ongoing', label: 'Ongoing', value: 'Your whole calendar' },
  { href: '/one-event', label: 'One event', value: 'One big day' },
  { href: '/#services', label: 'Price', value: `From $${RETAINER.event}` },
  { href: '/#behind', label: 'Stylist', value: 'Roz' },
  { href: '/#questions', label: 'Questions', value: 'Before you text' },
  { href: '/contact', label: 'Reach us', value: 'Contact' },
];

export const FootCard: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // The light crosses the metal as the card rises up the screen, and follows the pointer once it's over the card
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let frame = 0;
    const set = (v: number) => el.style.setProperty('--glint', `${v}%`);
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const { top, height } = el.getBoundingClientRect();
        set(Math.max(0, Math.min(1, (window.innerHeight - top) / height)) * 90 - 10);
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);
  return (
    <footer data-variant-footer className="bg-sand-50 px-3 pt-3 pb-3 sm:px-5 sm:pb-5">
      <div ref={ref} className="metal-foot relative mx-auto max-w-[1680px] overflow-hidden rounded-[28px] text-stone-900 md:rounded-[40px]">
        <div aria-hidden className="card-hand absolute">
          <FoilMark className="h-full" />
        </div>
        <div className="relative flex flex-col px-6 pt-7 pb-6 sm:px-10 md:min-h-[680px] md:px-14 md:pt-12 md:pb-10">
          <a href="/" aria-label="Style Forage, home" className={cn(wordmarkType, 'self-start text-[1.15rem] md:text-[1.5rem]')}><Wordmark hand={false} /></a>
          <p className="metal-engraved mt-40 font-serif text-[clamp(3.75rem,14vw,12rem)] font-semibold leading-[0.85] tracking-[-0.035em] md:mt-auto">It’s handled.</p>
          <nav aria-label="Footer" className="mt-10 md:mt-14">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-3 lg:grid-cols-6">
              {FIELDS.map((f) => (
                <li key={f.href}>
                  <a href={f.href} className="group block min-h-[44px] border-t border-stone-900/25 pt-3 pb-2 transition-colors hover:border-stone-900">
                    <span className="metal-label block text-[11px] font-semibold uppercase tracking-[0.16em]">{f.label}</span>
                    <span className="mt-1 block font-serif text-[1.3rem] font-semibold leading-tight underline-offset-4 group-hover:underline">{f.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-8 flex items-center justify-between gap-4 text-[13px] text-stone-700">
            <p>Toronto &amp; worldwide · © {year}</p>
            <a {...external} className="inline-flex min-h-[44px] items-center gap-1.5 underline-offset-4 hover:text-stone-900 hover:underline"><Instagram size={14} aria-hidden />Instagram<NewTab /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const FOOT_OPTIONS: Record<string, React.FC> = { '1': FootReach, '2': FootIndex, '3': FootCare, '4': FootThread, '5': FootCard };
