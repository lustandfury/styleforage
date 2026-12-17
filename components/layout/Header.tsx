import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { Button } from '../ui/Button';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROZ_NUMBER, useTextStart } from '../sections/TextRoz';
import { Menu, X } from 'lucide-react';
import { ImagePreferenceToggle, LookMenuButton, LookMenuPanel } from '../look/LookMenu';

type NavItemBase = {
  id: string;
  label: string;
  description: string;
};
type NavItemAnchor = NavItemBase & { path: string };
type NavItemButton = NavItemBase & { path?: never };
type NavItem = NavItemAnchor | NavItemButton;

const NAV_ITEMS: NavItem[] = [
  { id: 'about', label: 'About', description: 'Meet your stylist' },
  { id: 'services', label: 'Pricing', description: 'Ways to work together' },
  { id: 'faq', label: 'FAQ', description: 'Good questions' },
  { id: 'testimonials', label: 'Testimonials', description: 'What clients say' },
];

const SCROLL_THRESHOLD = 100;
/** Scroll distance (px) over which mobile pill backgrounds fade from transparent to full opacity */
const PILL_FADE_SCROLL = 120;
/** Scroll distance (px) over which original wordmark/Text us fade up and pill versions fade down */
const HEADER_FADE_SCROLL = 120;

export const Header: React.FC = () => {
  const location = useLocation();
  const texting = useTextStart();
  const textHref = `sms:${(texting?.enabled && texting.number) || ROZ_NUMBER}`;
  const navigate = useNavigate();
  const [hasScrolledOnce, setHasScrolledOnce] = useState(false);
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  const [activeNav, setActiveNav] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pillBgOpacity, setPillBgOpacity] = useState(0);
  const [headerFadeProgress, setHeaderFadeProgress] = useState(0);
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [aboutSection90InView, setAboutSection90InView] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isNavDark, setIsNavDark] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [pillPosition, setPillPosition] = useState<{ left: number; width: number; top: number; height: number } | null>(null);
  const navItemsContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const showLogoAndCta = !isScrolledDown;
  // About indicator only when About section is 90% in view; other items use activeNav as usual
  const effectiveActiveNav =
    activeNav === 'about' ? (aboutSection90InView ? 'about' : null) : activeNav;
  const selectedNavId =
    hoveredNavId ?? effectiveActiveNav ?? (aboutSection90InView ? 'about' : null);
  const showPillBg = isMobile && hasScrolledOnce;
  // Desktop: white text only over a dark section while the bar is still flat (the floating pill is always light)
  const lightText = isNavDark && !isScrolledDown;

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleNavAction = (item: NavItem) => {
    closeMobileMenu();
    if ('path' in item) {
      navigate(item.path);
    } else {
      scrollToAnchor(item.id);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 0) setHasScrolledOnce(true);
      setIsScrolledDown(currentScrollY > SCROLL_THRESHOLD);
      setPillBgOpacity(Math.min(1, currentScrollY / PILL_FADE_SCROLL));
      setHeaderFadeProgress(Math.min(1, currentScrollY / HEADER_FADE_SCROLL));
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollable > 0 ? Math.min(1, currentScrollY / scrollable) : 0);

      const viewportMid = currentScrollY + window.innerHeight * 0.35;
      const getTop = (id: string) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      };
      // The active link is the last section (in page order) whose top has passed the reading line
      const passed = NAV_ITEMS.filter((n) => !('path' in n))
        .map((n) => ({ id: n.id, top: getTop(n.id) }))
        .filter((n) => n.top !== Infinity && n.top <= viewportMid)
        .sort((x, y) => y.top - x.top);
      setActiveNav(passed[0]?.id ?? null);

      // About section "90% in view": section top is at or above 10% from viewport top
      const aboutEl = document.getElementById('about');
      const vh = window.innerHeight;
      setAboutSection90InView(
        !!aboutEl && aboutEl.getBoundingClientRect().top <= vh * 0.1
      );

      // Detect if nav is over a dark-background section
      const NAV_HEIGHT = 80;
      const darkSections = document.querySelectorAll('[data-nav-theme="dark"]');
      let overDark = false;
      darkSections.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < NAV_HEIGHT && rect.bottom > 0) overDark = true;
      });
      setIsNavDark(overDark);
    };

    const media = window.matchMedia('(max-width: 1023px)');
    const setMobile = () => setIsMobile(media.matches);
    setMobile();
    media.addEventListener('change', setMobile);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      media.removeEventListener('change', setMobile);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Pages load lazily, so re-check the background under the nav once the new page has rendered
  useEffect(() => {
    const timers = [100, 500, 1200].map((t) => window.setTimeout(() => window.dispatchEvent(new Event('scroll')), t));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [location.pathname]);

  const updatePillPosition = () => {
    const container = navItemsContainerRef.current;
    const item = selectedNavId ? itemRefs.current[selectedNavId] : null;
    if (!container || !item) {
      setPillPosition(null);
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    setPillPosition({
      left: itemRect.left - containerRect.left,
      width: itemRect.width,
      top: itemRect.top - containerRect.top,
      height: itemRect.height,
    });
  };

  useLayoutEffect(() => {
    updatePillPosition();
  }, [selectedNavId, isScrolledDown]);

  useEffect(() => {
    const onScrollOrResize = () => updatePillPosition();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [selectedNavId]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileMenu();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const scrollToAnchor = (id: string) => {
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-stone-900 focus:text-white focus:rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
      >
        Skip to main content
      </a>
      <header className="fixed top-0 z-40 w-full">
        {/* Phones and tablets: wordmark and menu button, each on its own soft pill once scrolled */}
        <div className="lg:hidden container mx-auto px-4 h-20 flex items-center justify-between gap-2">
          <span
            className={`inline-block min-w-0 transition-all duration-300 ${hasScrolledOnce ? 'rounded-full px-3 py-2' : ''}`}
            style={showPillBg ? { backgroundColor: `color-mix(in oklab, var(--pill-bg, #ffffff) ${pillBgOpacity * 95}%, transparent)` } : undefined}
          >
            <Link
              to="/"
              className={`font-serif text-xl font-bold tracking-[2px] transition-colors duration-300 cursor-pointer truncate uppercase ${
                isNavDark && !showPillBg ? 'text-white hover:text-white/80' : 'text-stone-900 hover:text-stone-700'
              }`}
              style={{ fontWeight: 700 }}
            >
              STYLE FORAGE
            </Link>
          </span>
          <button
            type="button"
            className={`px-3 py-1.5 rounded-full focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-offset-2 cursor-pointer transition-colors duration-300 touch-manipulation ${
              isNavDark && !showPillBg ? 'text-white hover:bg-white/10' : 'text-stone-700 hover:bg-stone-200/80 hover:text-stone-900'
            }`}
            style={showPillBg ? { backgroundColor: `color-mix(in oklab, var(--pill-bg, #ffffff) ${pillBgOpacity * 95}%, transparent)` } : undefined}
            onClick={() => setIsMobileMenuOpen((open) => !open)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
          </button>
        </div>

        {/* Desktop: one bar that, once you scroll, tightens into a single floating pill (wordmark, links, your look,
            Text us all inside it), with a thin line showing how far down the page you are. Nothing fades in or out,
            so nothing can overlap. */}
        <div className="hidden lg:flex justify-center px-5 pt-3">
          <nav
            aria-label="Main navigation"
            className={`relative flex w-full items-center justify-between rounded-full transition-[max-width,background-color,box-shadow,padding] duration-300 ease-out ${
              isScrolledDown
                ? 'max-w-[1080px] bg-[#FBF9F5]/85 backdrop-blur-xl py-2 pl-6 pr-2 shadow-[0_1px_0_rgb(0_0_0/0.04),0_12px_40px_-20px_rgb(0_0_0/0.35)] ring-1 ring-black/[0.06]'
                : 'max-w-[1400px] bg-transparent py-3 px-6'
            }`}
          >
            {/* How far down the page you are */}
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-x-7 bottom-[2px] h-[2px] overflow-hidden rounded-full transition-opacity duration-300 ${isScrolledDown ? 'opacity-100' : 'opacity-0'}`}
            >
              <span className="absolute inset-0 bg-stone-900 opacity-[0.08]" />
              <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${scrollProgress * 100}%` }} />
            </span>

            <div className="flex items-center min-w-0">
              <Link
                to="/"
                className={`shrink-0 font-serif font-bold tracking-[2px] uppercase whitespace-nowrap transition-[font-size,color] duration-300 cursor-pointer ${
                  isScrolledDown ? 'text-lg' : 'text-2xl'
                } ${lightText ? 'text-white hover:text-white/80' : 'text-stone-900 hover:text-stone-700'}`}
                style={{ fontWeight: 700 }}
              >
                STYLE FORAGE
              </Link>
              <ul className="ml-6 xl:ml-10 flex items-center gap-0.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = 'path' in item ? location.pathname === item.path : effectiveActiveNav === item.id;
                  const cls = `relative block whitespace-nowrap rounded-full px-3 xl:px-3.5 py-2 text-xs font-sans uppercase tracking-[0.12em] cursor-pointer transition-colors duration-200 ${
                    lightText
                      ? isActive ? 'text-white bg-white/15' : 'text-white/75 hover:text-white hover:bg-white/10'
                      : isActive ? 'text-stone-900 bg-stone-900/[0.06]' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-900/[0.05]'
                  }`;
                  return (
                    <li key={item.id}>
                      {'path' in item ? (
                        <Link to={item.path} className={cls}>{item.label}</Link>
                      ) : (
                        <button type="button" onClick={() => scrollToAnchor(item.id)} className={cls}>{item.label}</button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <LookMenuButton onDark={lightText} />
              <a
                href={textHref}
                className={`ml-1 inline-flex items-center whitespace-nowrap rounded-full px-5 h-10 text-sm font-medium cursor-pointer transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-offset-2 ${
                  lightText ? 'bg-white text-stone-900 hover:bg-stone-100' : 'bg-stone-900 text-white hover:bg-stone-700'
                }`}
              >
                Text us
              </a>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile menu: full-screen overlay */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex flex-col overflow-y-auto mobile-menu-leather transition-[opacity,visibility] duration-500 ease-in-out motion-reduce:transition-none ${
          isMobileMenuOpen ? 'visible opacity-100 pointer-events-auto' : 'invisible opacity-0 pointer-events-none'
        }`}
        role="dialog"
        aria-modal
        aria-label="Navigation menu"
        aria-hidden={!isMobileMenuOpen}
      >
        {/* Menu header row: logo + close */}
        <div className="flex items-center justify-between gap-2 px-4 h-20 shrink-0">
          <span className={`inline-block min-w-0 ${hasScrolledOnce ? 'px-3 py-2' : ''}`}>
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="font-serif text-xl font-bold tracking-[2px] text-white uppercase cursor-pointer"
            style={{ fontWeight: 700 }}
          >
            STYLE FORAGE
          </Link>
          </span>
          <button
            type="button"
            onClick={closeMobileMenu}
            className="px-3 py-1.5 rounded-full text-white hover:bg-sage-800 cursor-pointer transition-colors"
            aria-label="Close menu"
          >
            <X size={24} aria-hidden />
          </button>
        </div>

        {/* Nav items — vertically centered, staggered animation */}
        <nav className="flex flex-col px-4 pt-5 md:px-10" aria-label="Main navigation">
          <div className={`transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}>
            <ImagePreferenceToggle dark />
          </div>
          {NAV_ITEMS.map((item, i) => {
            const isActive = 'path' in item ? location.pathname === item.path : activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavAction(item)}
                className={`group w-full flex items-center justify-between py-3 border-b border-sage-700/50 text-left cursor-pointer touch-manipulation transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
                  isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ transitionDelay: isMobileMenuOpen ? `${i * 45 + 60}ms` : '0ms' }}
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-sage-400 shrink-0 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <span className={`font-serif block leading-none transition-colors duration-200 ${isActive ? 'text-white' : 'text-white/80 group-hover:text-white'}`}
                      style={{ fontSize: 'clamp(1.6rem, 6vw, 2.4rem)', fontWeight: 700 }}
                    >{item.label}</span>
                    <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-sage-400 block mt-1">{item.description}</span>
                  </div>
                </div>
                <span className="text-sage-400 text-xl transition-transform duration-300 group-hover:translate-x-1 shrink-0 ml-4" aria-hidden>→</span>
              </button>
            );
          })}
        </nav>

        {/* Change your look (the menu closes so they see the site re-dress) */}
        <div
          className={`px-4 pt-5 shrink-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
            isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: isMobileMenuOpen ? `${NAV_ITEMS.length * 60 + 20}ms` : '0ms' }}
        >
          <LookMenuPanel onChosen={closeMobileMenu} />
        </div>

        {/* Text us — animates in last */}
        <div
          className={`px-4 pb-8 pt-5 shrink-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
            isMobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionDelay: isMobileMenuOpen ? `${NAV_ITEMS.length * 60 + 50}ms` : '0ms' }}
        >
          <a
            href={textHref}
            className="block text-center w-full py-4 font-sans text-xs uppercase tracking-[0.2em] font-medium border border-white/20 text-white hover:bg-white hover:text-sage-900 transition-colors cursor-pointer"
            onClick={closeMobileMenu}
          >
            Text us
          </a>
        </div>
      </div>
    </>
  );
};
