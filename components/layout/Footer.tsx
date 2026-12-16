import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Instagram, MessageCircle } from 'lucide-react';

/** The way in is a text: the footer points to it (no email form while Style Forage is text-first) */
export const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const startTexting = () => {
    if (location.pathname !== '/') {
      navigate('/#start');
      return;
    }
    document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      data-nav-theme="dark"
      className="relative z-30 mobile-menu-leather text-white pt-10 md:pt-12 pb-[max(6rem,calc(5rem+env(safe-area-inset-bottom)))] md:pb-12 border-t border-sage-800"
      role="contentinfo"
    >
      <div className="container mx-auto max-w-[1400px] px-4">
        <div className="grid md:grid-cols-4 gap-8 mb-6 md:mb-8">

          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link
              to="/"
              className="font-serif text-xl md:text-2xl text-white block mb-3 md:mb-4 hover:text-sage-300 transition-colors focus:outline-none"
            >
              Style Forage
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-sage-300">
              Roz and her team. Text us what's coming up, and we'll take it from there.
            </p>
          </div>

          {/* Nav links */}
          <nav aria-label="Footer navigation">
            <h4 className="text-sage-200 font-sans text-xs uppercase tracking-[0.2em] mb-3 md:mb-4">Links</h4>
            <ul className="space-y-3 md:space-y-2 text-[15px] md:text-sm">
              {[
                { to: '/',             label: 'Home' },
                { to: '/#about',       label: 'About' },
                { to: '/#services',    label: 'Membership' },
                { to: '/#faq',         label: 'FAQ' },
                { to: '/#testimonials',label: 'Testimonials' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sage-300 hover:text-white transition-colors focus:text-white focus:outline-none"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get in touch: Instagram, and a text (no email while it's text-first) */}
          <div>
            <h4 className="text-sage-200 font-sans text-xs uppercase tracking-[0.2em] mb-3 md:mb-4">Get in touch</h4>
            <a
              href="https://instagram.com/styleforage"
              aria-label="Follow @styleforage on Instagram"
              className="group inline-flex items-center gap-2 text-sm text-sage-300 hover:text-white mb-5 transition-colors focus:outline-none"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="relative flex items-center gap-2">
                <span className="flex items-center gap-2 transition-opacity duration-300 group-hover:opacity-0">
                  <Instagram size={16} aria-hidden className="shrink-0" />
                  @styleforage
                </span>
                <span
                  className="absolute inset-0 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-clip-text text-transparent"
                  style={{ backgroundImage: 'linear-gradient(to right, #FFDC80, #F77737, #E1306C, #C13584, #833AB4)' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="url(#footer-ig-grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <defs>
                      <linearGradient id="footer-ig-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%"   stopColor="#FFDC80" />
                        <stop offset="25%"  stopColor="#F77737" />
                        <stop offset="50%"  stopColor="#E1306C" />
                        <stop offset="75%"  stopColor="#C13584" />
                        <stop offset="100%" stopColor="#833AB4" />
                      </linearGradient>
                    </defs>
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  @styleforage
                </span>
              </span>
            </a>

            <button
              type="button"
              onClick={startTexting}
              className="flex items-center gap-2 rounded-full bg-white text-stone-900 px-5 h-11 text-sm font-medium hover:bg-sage-100 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              <MessageCircle size={16} aria-hidden />
              Text Style Forage
            </button>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-6 md:pt-8 border-t border-sage-800 text-sage-400 text-xs grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-0 items-center">
          <span className="text-left">© {new Date().getFullYear()} Style Forage. All rights reserved.</span>
          <a href="/sitemap.xml" className="hover:text-sage-200 transition-colors md:text-center order-last md:order-none">Sitemap</a>
          <a href="https://thefaintsignal.com/" target="_blank" rel="noopener noreferrer" className="hover:text-sage-200 transition-colors md:text-right">Made with ❤️ & 🤖 by The Faint Signal</a>
        </div>
      </div>
    </footer>
  );
};
