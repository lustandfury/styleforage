import React, { useEffect, useId, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Instagram, Linkedin, MessageCircle, Menu, Plus, X } from 'lucide-react';
import { RozAvatar } from '../ui/RozAvatar';
import { EdgesToggle, ImagePreferenceToggle } from '../look/LookMenu';
import { Wordmark } from './FoilMark';
import { ReachMark } from './ReachMark';
import { CHAT_RETAINER, startChat, useStickyCta } from './shared';
import './SiteFoot.css';

/**
 * The marketing pages' shared frame and type (the home page, /ongoing, /one-event): the floating top
 * bar, the footer, the floating "Text Style Forage" button, the questions list and the section styles. Moved out of
 * pages/VariantD.tsx so the service pages look and behave exactly like the home page.
 *
 * Every call to action dispatches startChat(); a page must render one composer with `handlesStart`
 * (ClosingComposer does) to receive it.
 */

export const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12';
export const section = 'py-20 md:py-28';
export const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600';
export const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
export const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';

/** The monthly check-in, as an exchange: what the client sends, then the plan Roz texts back. */
export const CHECKIN_ASK = 'Busy stretch coming: board meeting mid-January, the team offsite, a podcast taping and a client dinner.';
export const CHECKIN_PLAN = [
  { when: 'Jan 14', what: 'Board meeting', note: 'Your navy suit, with a new knit underneath.' },
  { when: 'Feb 2–5', what: 'Team offsite', note: 'One bag for three days, packed in layers.' },
  { when: 'Feb 18', what: 'Podcast taping', note: 'On camera from the waist up: a solid knit, no fine stripes.' },
  { when: 'Mar 10', what: 'Client dinner', note: 'Straight from the office, with one easy swap.' },
];

export interface NavItem { id?: string; href?: string; label: string }

/** The home page's bar: its own sections, then other pages */
export const HOME_NAV: NavItem[] = [
  { id: 'how', label: 'How it works' },
  { id: 'behind', label: 'About' },
  { id: 'services', label: 'Price' },
  { id: 'questions', label: 'Questions' },
  // Another page: never marked as the section you're in
  { href: '/contact', label: 'Contact' },
];

/** The service pages' bar: the two offers, Roz and Contact (all other pages, so none is a section you're in) */
export const SERVICE_NAV: NavItem[] = [
  { href: '/ongoing', label: 'Ongoing' },
  { href: '/one-event', label: 'One event' },
  { href: '/#behind', label: 'About Roz' },
  { href: '/contact', label: 'Contact' },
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
 *  are, and the link for the section you're reading is marked. Below 1280px the links and the Women / Men switch fold
 *  into a menu (from tablet width, Text Style Forage stays in the bar at the top of the page). */
/** `textHref`: for a page with no text box of its own (the 404), "Text Style Forage" goes to the home page's instead */
export const TopBar: React.FC<{ nav?: NavItem[]; textHref?: string }> = ({ nav = HOME_NAV, textHref }) => {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const { floating, active, progress } = useTopBarScroll(nav);
  // The page you're on, without a trailing slash (/contact/ and /contact are the same page)
  const currentPath = useLocation().pathname.replace(/(.)\/$/, '$1');
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  const ease = 'duration-300 ease-out motion-reduce:transition-none';
  return (
    <header className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-[padding] ${ease} ${floating ? 'px-3 pt-3 sm:px-5' : ''}`}>
      <div
        className={`pointer-events-auto relative mx-auto flex items-center justify-between transition-[max-width,height,padding,background-color,box-shadow] ${ease} ${
          floating
            ? 'h-14 max-w-[1120px] rounded-full bg-[#FBF9F5]/85 pl-5 pr-2 shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_40px_-20px_rgb(0_0_0/0.35)] ring-1 ring-black/[0.06] backdrop-blur-xl sm:pl-6'
            : 'h-16 max-w-[1200px] rounded-full px-5 sm:px-8 md:h-20 lg:px-10 xl:max-w-[1360px] 2xl:max-w-[1440px] 2xl:px-12'
        }`}
      >
        {/* How far down the page you are */}
        <span aria-hidden className={`pointer-events-none absolute inset-x-7 bottom-[2px] h-[2px] overflow-hidden rounded-full transition-opacity ${ease} ${floating ? 'opacity-100' : 'opacity-0'}`}>
          <span className="absolute inset-0 bg-stone-900 opacity-[0.08]" />
          <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${progress * 100}%` }} />
        </span>
        <a href="/" className={`font-serif font-semibold uppercase tracking-[0.14em] text-stone-900 transition-[font-size] ${ease} ${floating ? 'text-[1.05rem] sm:text-[1.15rem]' : 'text-[1.15rem] sm:text-[1.35rem]'}`}>
          {/* The hand reaches for the apples on hover only while the bar sits at the top of the page: on the small
              floating pill it crowds the bar, so there it stays down */}
          <Wordmark hand={floating ? false : undefined} />
        </a>
        <nav className="flex items-center gap-2 text-sm font-medium text-stone-700" aria-label="Page">
          <ul className="mr-2 hidden items-center gap-0.5 xl:flex">
            {nav.map((n) => (
              <li key={n.label}>
                <a href={n.href ?? `#${n.id}`} aria-current={n.id && active === n.id ? 'location' : n.href === currentPath ? 'page' : undefined}
                  className={`block whitespace-nowrap rounded-full px-3 py-2 transition-colors duration-200 ${(n.id && active === n.id) || n.href === currentPath ? 'bg-stone-900/[0.06] text-stone-900' : 'hover:bg-stone-900/[0.05] hover:text-stone-900'}`}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          {/* Women / Men imagery: the site's own switch, shared with the home page */}
          <ImagePreferenceToggle className="hidden xl:grid" small />
          {/* Photo edges, Soft or Sharp (utils/edges.ts) */}
          <EdgesToggle className="hidden xl:grid" small />
          {/* At the top of the page only, from tablet width up: once you scroll, the floating button (StickyCta) takes over */}
          {textHref ? (
            <a href={textHref} className={`hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-stone-300 px-4 text-stone-900 transition-colors hover:border-stone-900 md:ml-1 ${floating ? '' : 'md:inline-flex'}`}>
              <MessageCircle size={15} aria-hidden />
              Text Style Forage
            </a>
          ) : (
            <button
              type="button"
              onClick={() => startChat(CHAT_RETAINER.general)}
              className={`hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-stone-300 px-4 text-stone-900 transition-colors hover:border-stone-900 md:ml-1 ${floating ? '' : 'md:inline-flex'}`}
            >
              <MessageCircle size={15} aria-hidden />
              Text Style Forage
            </button>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className={`grid h-11 w-11 place-items-center rounded-full text-stone-900 xl:hidden ${floating ? '-mr-1' : '-mr-2'}`}
          >
            {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
          </button>
        </nav>
      </div>
      <div
        id={menuId}
        hidden={!open}
        className={`pointer-events-auto mt-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl md:ml-auto md:max-w-sm xl:hidden ${floating ? 'md:mr-0' : 'mx-4 md:mr-8'}`}
      >
        <ul>
          {nav.map((n) => (
            <li key={n.label}>
              <a href={n.href ?? `#${n.id}`} onClick={() => setOpen(false)} aria-current={n.id && active === n.id ? 'location' : n.href === currentPath ? 'page' : undefined}
                className={`flex min-h-[48px] items-center rounded-xl px-4 text-[16px] font-medium text-stone-900 hover:bg-stone-50 ${(n.id && active === n.id) || n.href === currentPath ? 'bg-stone-50' : ''}`}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-1 border-t border-stone-100 px-4 pt-4 pb-2">
          <p className="mb-2 text-[13px] text-stone-500">Show photos of</p>
          <ImagePreferenceToggle className="" />
          <p className="mt-4 mb-2 text-[13px] text-stone-500">Photo edges</p>
          <EdgesToggle />
        </div>
      </div>
    </header>
  );
};

export const useImagePref = (): 'women' | 'men' => {
  const [pref, setPref] = useState<'women' | 'men'>(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });
  useEffect(() => {
    const update = (e: Event) => setPref((e as CustomEvent).detail === 'men' ? 'men' : 'women');
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);
  return pref;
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
    title: 'Get it handled',
    links: [
      { href: '/ongoing', label: 'Ongoing' },
      { href: '/one-event', label: 'One event' },
      // The two offers side by side, with their prices, on the home page
      { href: '/#services', label: 'Compare the two' },
    ],
  },
  {
    title: 'Get to know us',
    links: [
      { href: '/#behind', label: 'About Roz' },
      { href: '/#questions', label: 'Questions' },
      { href: '/contact', label: 'Contact' },
    ],
  },
];
const FOOT_SOCIAL = [
  { href: 'https://instagram.com/styleforage', label: 'Instagram', Icon: Instagram, whose: '' },
  { href: 'https://www.linkedin.com/in/roslyn-costanzo-12a12649/', label: 'LinkedIn', Icon: Linkedin, whose: 'Roz’s profile, ' },
];

/** The footer: the links, then the wordmark across the page as the last thing on it, its hand rising from the page's
 *  bottom edge to take the fruit (ReachMark), with the small print either side of the wrist. */
export const Foot: React.FC = () => (
  <footer data-variant-footer className="overflow-hidden border-t border-stone-200 bg-sand-50 pt-14 md:pt-20">
    <div className={wrap}>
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
                        href={l.href}
                        className="inline-flex min-h-[44px] items-center text-[16px] text-stone-700 transition-colors duration-200 hover:text-brand-600 active:text-brand-700 lg:pointer-fine:min-h-[34px]"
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
          <div className="foot-print text-[13px] text-stone-500">
            <p>Toronto<span className="hidden md:inline"> &amp; worldwide</span> · © {new Date().getFullYear()}</p>
            {/* Side by side on phones, where the strip beside the wrist is one row tall */}
            <ul className="flex gap-x-3.5 md:block">
              {FOOT_SOCIAL.map(({ href, label, Icon, whose }) => (
                <li key={href}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 transition-colors duration-200 hover:text-brand-600 active:text-brand-700 md:pointer-fine:min-h-[26px]"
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
