import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarCheck, Instagram, Linkedin, Menu, Plus } from 'lucide-react';
import { RozAvatar } from '../ui/RozAvatar';
import { BrandSwitch } from './BrandSwitch';
import { MarbleBackdrop } from '../sections/MarbleBackdrop';
import { cn } from '../../utils/cn';
import { isHomePath } from '../../utils/imagePref';
import { ReachMark } from './ReachMark';
import { MenuOverlay } from './MenuOverlay';
import { CHAT_RETAINER, startChat, useStickyCta } from './shared';
import './SiteFoot.css';

/**
 * The marketing pages' shared frame and type (the home page, /evergreen, /one-event): the floating top
 * bar, the footer, the floating "Text Style Forage" button, the questions list and the section styles. Moved out of
 * pages/VariantD.tsx so the service pages look and behave exactly like the home page.
 *
 * Every call to action dispatches startChat(); a page must render one composer with `handlesStart`
 * (ClosingComposer does) to receive it.
 */

export const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12';
export const section = 'py-16 md:py-28';
export const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600';
export const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
/** A heading's width (Dec 28): the full width on phones, at most half the screen from `md`. Inside a column, the column
 *  sets it. Balanced, so a wider line doesn't leave one word alone. Use it in place of a width in characters */
export const headlineWidth = 'text-balance md:max-w-[50vw]';
export const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

/** Where the monthly plan starts: the client's connected calendar, not a message from them */
export const CalendarSynced: React.FC = () => (
  <p className="flex items-center gap-3 text-[14px] leading-snug text-stone-600">
    {/* As wide as Roz's photo under it, so the two lines of text start together */}
    <span className="grid w-9 shrink-0 place-items-center text-brand-700" aria-hidden><CalendarCheck size={20} /></span>
    Your calendar is connected
  </p>
);

/** The small line under anything invented to show the service: a closet, a plan, a call, the crew's cards */
export const SampleNote: React.FC<{ as?: 'p' | 'figcaption'; className?: string; children: React.ReactNode }> = ({ as: Tag = 'p', className, children }) => (
  <Tag className={cn('mt-3 text-center text-[12px] text-stone-600', className)}>{children}</Tag>
);

/** `note`: the line under the label in the full-screen menu */
export interface NavItem { id?: string; href?: string; label: string; note?: string }

/** The home page's bar: its own sections, then other pages */
export const HOME_NAV: NavItem[] = [
  { id: 'how', label: 'How it works', note: 'From first text to the day itself' },
  { id: 'behind', label: 'About', note: 'Meet Roz' },
  { id: 'services', label: 'Price', note: 'Evergreen or one event' },
  { id: 'questions', label: 'Questions', note: 'Good to know before you text' },
  // Another page: never marked as the section you're in
  { href: '/contact/', label: 'Contact', note: 'Send a note' },
];

/** The service pages' bar: the two offers, Roz and Contact (all other pages, so none is a section you're in) */
export const SERVICE_NAV: NavItem[] = [
  { href: '/evergreen/', label: 'Evergreen', note: 'Every occasion, planned ahead' },
  { href: '/one-event/', label: 'One event', note: 'Ready 24 to 48 hours after a video call' },
  { href: '/#behind', label: 'About Roz', note: 'The stylist behind Style Forage' },
  { href: '/contact/', label: 'Contact', note: 'Send a note' },
];

/** Scroll distance (px) before the bar lifts off the page and becomes the floating pill */
const FLOAT_AT = 100;

/** Which section the reader is in (the last one whose top has passed a line 35% down the screen), how far down the page
 *  they are, and whether the bar should float. */
function useTopBarScroll(nav: NavItem[]) {
  const [state, setState] = useState({ floating: false, active: null as string | null, progress: 0 });
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY;
      const line = window.innerHeight * 0.35;
      let active: string | null = null;
      for (const n of nav) {
        const el = n.id ? document.getElementById(n.id) : null;
        if (el && el.getBoundingClientRect().top <= line) active = n.id;
      }
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, y / scrollable) : 0;
      setState((s) => (s.floating === y > FLOAT_AT && s.active === active && Math.abs(s.progress - progress) < 0.002
        ? s : { floating: y > FLOAT_AT, active, progress }));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [nav]);
  return state;
}

/** Top bar, fixed to the screen. At the top of the page it sits flat on the hero, on the page's own margins; once you
 *  scroll it tightens into a floating pill (the old site's header) with a thin line showing how far down the page you
 *  are, and the link for the section you're reading is marked. The Women / Men switch sits beside the
 *  wordmark at every width (BrandSwitch); below 1280px the links fold into a full-screen menu, MenuOverlay. The bar has no text button: the hero has its own way to text and the floating
 *  button (StickyCta) follows once the hero has scrolled away; the menu keeps its own. */
/** `textHref`: for a page with no text box of its own (the 404), the menu's "Text Style Forage" goes to the home page's instead.
 *  `onDark`: over a dark picture (the 404) the bar is white until it floats; the floating pill is the same everywhere. */
export const TopBar: React.FC<{ nav?: NavItem[]; textHref?: string; onDark?: boolean }> = ({ nav = HOME_NAV, textHref, onDark = false }) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const { floating, active, progress } = useTopBarScroll(nav);
  // The page you're on, with its trailing slash, as the links have it (/contact/ and /contact are the same page)
  const currentPath = useLocation().pathname.replace(/\/?$/, '/');
  const menuButton = useRef<HTMLButtonElement>(null);
  // Focus goes back to the menu button, unless a link or the text button then takes it somewhere else
  const closeMenu = useCallback(() => {
    setOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  }, []);
  const ease = 'duration-300 ease-out motion-reduce:transition-none';
  const white = onDark && !floating;
  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-[padding] ${ease} ${floating ? 'px-3 pt-3 sm:px-5' : ''}`}>
      <div
        className={`pointer-events-auto relative mx-auto flex items-center justify-between transition-[max-width,height,padding,background-color,box-shadow] ${ease} ${
          floating
            ? 'h-14 max-w-[1120px] rounded-full bg-[#FBF9F5]/85 pl-4 pr-2 shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_40px_-20px_rgb(0_0_0/0.35)] ring-1 ring-black/[0.06] backdrop-blur-xl sm:pl-6'
            : 'h-16 max-w-[1200px] rounded-full px-5 sm:px-8 md:h-20 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12'
        }`}
      >
        {/* How far down the page you are */}
        <span aria-hidden className={`pointer-events-none absolute inset-x-7 bottom-[2px] h-[2px] overflow-hidden rounded-full transition-opacity ${ease} ${floating ? 'opacity-100' : 'opacity-0'}`}>
          <span className="absolute inset-0 bg-stone-900 opacity-[0.08]" />
          <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${progress * 100}%` }} />
        </span>
        {/* The hand reaches for the apples on hover only while the bar sits at the top of the page: on the small
            floating pill it crowds the bar, so there it stays down */}
        <BrandSwitch hand={floating ? false : undefined} floating={floating} dark={white} />
        <nav className={`flex items-center gap-2 text-sm font-medium ${white ? 'text-white/90' : 'text-stone-700'}`} aria-label="Page">
          <ul className="hidden items-center gap-0.5 xl:flex">
            {nav.map((n) => (
              <li key={n.label}>
                <a href={n.href ?? `#${n.id}`} aria-current={n.id && active === n.id ? 'location' : n.href === currentPath ? 'page' : undefined}
                  className={`block whitespace-nowrap rounded-full px-3 py-2 transition-colors duration-200 ${(n.id && active === n.id) || n.href === currentPath ? 'bg-stone-900/[0.06] text-stone-900' : white ? 'hover:bg-white/10 hover:text-white focus-visible:outline-white!' : 'hover:bg-stone-900/[0.05] hover:text-stone-900'}`}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-haspopup="dialog"
            aria-label="Open menu"
            ref={menuButton}
            onClick={() => setOpen(true)}
            className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full transition-colors xl:hidden ${white ? 'text-white hover:bg-white/10 focus-visible:outline-white!' : 'text-stone-900 hover:bg-stone-900/[0.05]'} ${floating ? '-mr-1' : '-mr-2'}`}
          >
            <Menu size={22} aria-hidden />
          </button>
        </nav>
      </div>
      <MenuOverlay
        id={menuId}
        open={open}
        onClose={closeMenu}
        textHref={textHref}
        items={nav.map((n) => ({
          href: n.href ?? `#${n.id}`,
          label: n.label,
          note: n.note,
          current: n.id && active === n.id ? 'location' : n.href === currentPath ? 'page' : undefined,
        }))}
      />
    </header>
  );
};

export interface Faq { q: string; a: string }

/** Questions as an open-and-close list, with the heading beside it. Visible text, so FAQPage data may repeat it. */
export const Questions: React.FC<{ faqs: Faq[]; title?: string; eyebrowText?: string; id?: string; className?: string }> = ({
  faqs, title = 'Before you text.', eyebrowText = 'Questions', id = 'questions', className = 'bg-sand-50',
}) => (
  <section id={id} className={`${section} scroll-mt-4 ${className}`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
      <div>
        <p className={eyebrow}>{eyebrowText}</p>
        <h2 className={`${h2} mt-4`}>{title}</h2>
      </div>
      <div className="mt-10 divide-y divide-stone-200 border-y border-stone-200 md:mt-0">
        {faqs.map(({ q, a }, i) => (
          // The first answer starts open, to show the list opens; the rest stay closed
          <details key={q} className="group" open={i === 0}>
            <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
              <span className="text-[17px] font-semibold leading-snug text-stone-900">{q}</span>
              <Plus size={20} className="shrink-0 text-stone-500 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden />
            </summary>
            <p className="max-w-[60ch] pb-6 text-[16px] leading-[1.6] text-stone-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

/** The footer's links: the offers, then Style Forage itself. The home page's sections are linked by address (/#behind)
 *  so they work from every page; on the home page they scroll to the section. */
const FOOT_GROUPS = [
  {
    title: 'Work with Roz',
    links: [
      { href: '/evergreen/', label: 'Evergreen' },
      { href: '/one-event/', label: 'One event' },
      // The two offers side by side, with their prices, on the home page
      { href: '/#services', label: 'Compare the two' },
    ],
  },
  {
    title: 'Get to know us',
    links: [
      { href: '/#behind', label: 'About Roz' },
      { href: '/#questions', label: 'Questions' },
      { href: '/contact/', label: 'Contact' },
      { href: '/privacy/', label: 'Privacy' },
    ],
  },
];
const FOOT_SOCIAL = [
  { href: 'https://instagram.com/styleforage', label: 'Instagram', Icon: Instagram, whose: '' },
  { href: 'https://www.linkedin.com/in/roslyn-costanzo-12a12649/', label: 'LinkedIn', Icon: Linkedin, whose: 'Roz’s profile, ' },
];

/** The footer: the links, then the wordmark across the page as the last thing on it, its hand rising from the page's
 *  bottom edge to take the fruit (ReachMark), with the small print either side of the wrist. */
export const Foot: React.FC = () => {
  // On the home page (also at /women and /men) its own sections are plain anchors: they scroll, not reload
  const onHome = isHomePath(useLocation().pathname);
  const footer = useRef<HTMLElement>(null);
  return (
  <footer ref={footer} data-variant-footer className="relative overflow-hidden border-t border-stone-200 bg-sand-50 pt-14 md:pt-20">
    {/* Text over the marble: stone-600 and brand-700 or darker, which keep 4.5:1 over its veins (--marble-strength) */}
    <MarbleBackdrop sectionRef={footer} still />
    <div className={`${wrap} relative`}>
      <div className="[container-type:inline-size]">
        <div className="foot">
          <nav aria-label="Footer" className="foot-links">
            {FOOT_GROUPS.map((g) => (
              <div key={g.title} className="last:text-right">
                <h2 className="mb-1 font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{g.title}</h2>
                <ul className="foot-list">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={onHome ? l.href.replace(/^\/#/, '#') : l.href}
                        className="inline-flex min-h-[44px] items-center text-[16px] text-stone-700 transition-colors duration-200 hover:text-brand-700 active:text-brand-800 lg:pointer-fine:min-h-[34px]"
                      >
                        <span className="link-thread">{l.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="foot-stage">
            <a href="/" aria-label="Style Forage, home" className="foot-mark block font-serif font-semibold uppercase tracking-[0.14em] text-stone-900">
              <ReachMark />
            </a>
          </div>
          <div className="foot-print text-[13px] text-stone-600">
            <p>Toronto<span className="hidden md:inline"> &amp; worldwide</span> · © {new Date().getFullYear()}</p>
            {/* Side by side on phones, where the strip beside the wrist is one row tall */}
            <ul className="flex gap-x-3.5 md:block">
              {FOOT_SOCIAL.map(({ href, label, Icon, whose }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-200 hover:text-brand-700 active:text-brand-800 md:pointer-fine:min-h-[26px]"
                  >
                    <Icon size={13} aria-hidden className="hidden md:block" />
                    <span className="link-thread">{label}</span>
                    <span className="sr-only"> ({whose}opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </footer>
  );
};

/** The floating "Text Style Forage" button, with Roz's photo, like the home page's: just the pill, no bar behind it. Shows once the hero has
 *  scrolled away, and steps aside while another way to text (pricing, the closing box, the footer) is on screen. */
export const StickyCta: React.FC<{ heroId?: string }> = ({ heroId = 'd-hero' }) => {
  const show = useStickyCta(heroId);
  return (
    <div
      className={`pointer-events-none fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[24rem] transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
      aria-hidden={!show || undefined}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => startChat(CHAT_RETAINER.general)}
        className={`flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand pl-2.5 pr-6 text-[16px] font-semibold text-white shadow-[0_10px_30px_-8px_rgba(31,95,214,0.55)] cursor-pointer transition-[translate,background-color] duration-200 hover:-translate-y-0.5 hover:bg-brand-dark active:translate-y-0 motion-reduce:hover:translate-y-0 ${show ? 'pointer-events-auto' : ''}`}
      >
        <RozAvatar className="ring-2 ring-white/80" />
        Text Style Forage
      </button>
    </div>
  );
};
