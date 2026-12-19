import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LookWelcome, shouldWelcome } from './components/look/LookWelcome';
import { applyTheme, getSavedTheme } from './utils/look';
// The indexable pages load with the app, not lazily: their HTML is prerendered (scripts/prerender.mjs) and a lazy
// page would swap that HTML for the Suspense fallback while its code downloads, a blank flash that delays the
// largest paint. Everything else is split into its own chunk.
import { VariantD } from './pages/VariantD';
import { Contact } from './pages/Contact';

// The booking pages (pages/BookingPage) are retired for now: every enquiry starts as a text to Roz from the home page.
const Admin = lazy(() => import('./pages/Admin').then(module => ({ default: module.Admin })));
const Lookbook = lazy(() => import('./pages/Lookbook').then(module => ({ default: module.Lookbook })));
const LookbookLogin = lazy(() => import('./pages/LookbookLogin').then(module => ({ default: module.LookbookLogin })));
const AdminInbox = lazy(() => import('./pages/AdminInbox').then(module => ({ default: module.AdminInbox })));
const LookbookLink = lazy(() => import('./pages/LookbookLink').then(module => ({ default: module.LookbookLink })));
// Design variants for the GTM test (not indexed): /a refines the current system, /b is a bold redesign
// /c: the retainer for long-hours professionals (Dec 18 field research, strategy/icp-long-hours-professionals.md)
const VariantC = lazy(() => import('./pages/VariantC').then(module => ({ default: module.VariantC })));

/** Retired addresses (/d, the home page's working address, and the old pages below): send them, with any query and
 *  anchor, to the home page */
const ToHome: React.FC = () => {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
};
const NotFound = lazy(() => import('./pages/NotFound').then(module => ({ default: module.NotFound })));
const AiStylist = lazy(() => import('./components/AiStylist').then(module => ({ default: module.AiStylist })));

/** Set to true to show the AI Stylist chat on non-booking pages */
const SHOW_AI_CHAT = false;

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  
  React.useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        // Delay slightly for elements that might not be rendered yet
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  
  return null;
};

// Layout component that conditionally renders header/footer based on route
const AppLayout = () => {
  const location = useLocation();
  
  // Check if we're on a booking page - hide nav for focused checkout experience
  const isBookingFlow = location.pathname.startsWith('/book/');
  // Admin and Lookbook pages have their own layouts without main site chrome
  const isAdminPage = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const isLookbookPage = location.pathname === '/lookbook' || location.pathname.startsWith('/lookbook/') || location.pathname.startsWith('/p/');
  const isStandalonePage = isBookingFlow || isAdminPage || isLookbookPage;
  // The home page and /c bring their own header and footer
  const isVariant = /^\/(c|d)?\/?$/.test(location.pathname);
  // The /c test page skips the first-visit welcome (as index.html's pre-paint script does)
  const skipWelcome = /^\/c\/?$/.test(location.pathname);
  // The home page and /c stay light whatever the device says: light mode reads warmer, less like software
  const forceLight = /^\/(c|d)?\/?$/.test(location.pathname);

  // The visitor's theme dresses the main site only; admin, lookbooks and checkout keep the house style
  const [welcoming, setWelcoming] = React.useState(false);
  React.useEffect(() => {
    if (isStandalonePage) {
      delete document.documentElement.dataset.theme;
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    // A saved override wins; otherwise the theme follows the device
    const syncTheme = () => applyTheme(forceLight ? { theme: 'light' } : getSavedTheme(), media.matches, false);
    syncTheme();
    media.addEventListener('change', syncTheme);
    window.addEventListener('sf-theme-change', syncTheme);
    // The welcome stays visually independent of the site theme.
    // First visit: the women / men welcome, on every main-site page including the home page (not the /c test page)
    if (!skipWelcome && (document.documentElement.classList.contains('sf-welcoming') || shouldWelcome())) {
      setWelcoming(true);
    } else {
      document.documentElement.classList.remove('sf-welcoming');
    }
    return () => {
      media.removeEventListener('change', syncTheme);
      window.removeEventListener('sf-theme-change', syncTheme);
    };
  }, [isStandalonePage, skipWelcome, forceLight]);
  
  return (
    <>
    {!isStandalonePage && welcoming && <LookWelcome onDone={() => setWelcoming(false)} />}
    <div className="min-h-screen flex flex-col font-sans text-stone-900" data-site>
      {!isStandalonePage && !isVariant && <Header />}
      {/* pt-20 added to offset the fixed header height, except on home page where hero overlays header */}
      <main
        id="main-content"
        className={`flex-1 min-h-[70vh] ${!isStandalonePage && !isVariant ? 'pt-20' : ''} ${!isStandalonePage ? 'pb-0' : ''}`}
        tabIndex={-1}
      >
        <ErrorBoundary>
          <Suspense fallback={<div className="min-h-[50vh]" aria-hidden="true" />}>
            <Routes>
              <Route path="/" element={<VariantD />} />
              <Route path="/classic" element={<ToHome />} />
              {/* Retired: the old home page, the /a and /b tests (Executive Membership) and the booking pages */}
              <Route path="/a" element={<ToHome />} />
              <Route path="/b" element={<ToHome />} />
              <Route path="/c" element={<VariantC />} />
              <Route path="/d" element={<ToHome />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/book/*" element={<ToHome />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/inbox" element={<AdminInbox />} />
              <Route path="/admin/:slug" element={<Admin />} />
              <Route path="/admin/:slug/:tab" element={<Admin />} />
              <Route path="/lookbook" element={<LookbookLogin />} />
              <Route path="/lookbook/:slug" element={<Lookbook />} />
              <Route path="/p/:token" element={<LookbookLink />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isStandalonePage && !isVariant && <Footer />}
      {SHOW_AI_CHAT && !isStandalonePage && (
        <Suspense fallback={null}>
          <AiStylist />
        </Suspense>
      )}
    </div>
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <AppLayout />
      </Router>
    </ErrorBoundary>
  );
}
