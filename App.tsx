import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LookWelcome, shouldWelcome } from './components/look/LookWelcome';
import { applyLightTheme } from './utils/look';
import { prefFromPath, saveImagePref } from './utils/imagePref';
// The indexable pages load with the app, not lazily: their HTML is prerendered (scripts/prerender.mjs) and a lazy
// page would swap that HTML for the Suspense fallback while its code downloads, a blank flash that delays the
// largest paint. Everything else is split into its own chunk.
import { VariantD } from './pages/VariantD';
import { Contact } from './pages/Contact';
import { WardrobeRetainer, EventStyling } from './pages/ServicePages';
import { Privacy } from './pages/Privacy';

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
/** The offer pages' first addresses (Dec 20, renamed the same day): go to the new ones, keeping query and hash */
const MovedTo: React.FC<{ to: string }> = ({ to }) => {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
};

const ToHome: React.FC = () => {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
};
// The Easter egg behind the QR code on the back of the Evergreen card: unlisted, reached only by scanning or clicking it
const Eden = lazy(() => import('./pages/Eden').then(module => ({ default: module.Eden })));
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
  // Every main-site page brings its own top bar and footer (components/variants/SiteChrome.tsx); the old site-wide
  // Header and Footer are gone
  // The welcome covers the page and hides its content, so nobody gets it by default: search engines crawl as first-time
  // visitors, and people arriving from search should land on the page. It opens only on the home page, on links that ask
  // for it (/?welcome); index.html's pre-paint script and scripts/prerender.mjs have the same rule
  const skipWelcome = location.pathname !== '/';
  // /women and /men: remember the side the link asked for, so the other pages follow it
  React.useEffect(() => {
    const asked = prefFromPath(location.pathname);
    if (asked) saveImagePref(asked);
  }, [location.pathname]);
  // The main site is light only; admin, lookbooks and checkout keep the house style
  // index.html's pre-paint script marks a welcome link (sf-welcoming): start on the welcome rather than finding out in
  // an effect, which drew the whole page once before the welcome
  const [welcoming, setWelcoming] = React.useState(() => !isStandalonePage && !skipWelcome && document.documentElement.classList.contains('sf-welcoming'));
  // While the welcome covers the screen, draw it alone first and the (hidden) page a frame later, so the welcome's
  // photos, the largest paint on a welcome link, appear without waiting for the whole home page to render
  const [pageReady, setPageReady] = React.useState(!welcoming);
  React.useEffect(() => {
    if (pageReady) return;
    let timeout: number | undefined;
    const frame = requestAnimationFrame(() => { timeout = window.setTimeout(() => setPageReady(true), 0); });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timeout); };
  }, [pageReady]);
  React.useEffect(() => {
    if (isStandalonePage) {
      delete document.documentElement.dataset.theme;
      return;
    }
    applyLightTheme();
    // The welcome stays visually independent of the site theme.
    // A welcome link (/?welcome): the women / men welcome
    if (!skipWelcome && (document.documentElement.classList.contains('sf-welcoming') || shouldWelcome())) {
      setWelcoming(true);
    } else {
      document.documentElement.classList.remove('sf-welcoming');
      // The welcome's HTML first frame (scripts/prerender.mjs) is not needed on this visit
      document.getElementById('sf-welcome-static')?.remove();
    }
  }, [isStandalonePage, skipWelcome]);
  
  return (
    <>
    {!isStandalonePage && welcoming && <LookWelcome onDone={() => setWelcoming(false)} />}
    <div className="min-h-screen flex flex-col font-sans text-stone-900" data-site>
      <main
        id="main-content"
        className={`flex-1 min-h-[70vh] ${!isStandalonePage ? 'pb-0' : ''}`}
        tabIndex={-1}
      >
        <ErrorBoundary>
          <Suspense fallback={<div className="min-h-[50vh]" aria-hidden="true" />}>
            {pageReady && <Routes>
              <Route path="/" element={<VariantD />} />
              {/* The home page with Women or Men already chosen (utils/imagePref.ts) */}
              <Route path="/women" element={<VariantD />} />
              <Route path="/men" element={<VariantD />} />
              <Route path="/classic" element={<ToHome />} />
              {/* Retired: the old home page, the /a and /b tests (Executive Membership) and the booking pages */}
              <Route path="/a" element={<ToHome />} />
              <Route path="/b" element={<ToHome />} />
              <Route path="/c" element={<VariantC />} />
              <Route path="/d" element={<ToHome />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/evergreen" element={<WardrobeRetainer />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/eden" element={<Eden />} />
              <Route path="/ongoing" element={<MovedTo to="/evergreen/" />} />
              <Route path="/one-event" element={<EventStyling />} />
              <Route path="/wardrobe-retainer" element={<MovedTo to="/evergreen/" />} />
              <Route path="/event-styling" element={<MovedTo to="/one-event/" />} />
              <Route path="/book/*" element={<ToHome />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/inbox" element={<AdminInbox />} />
              <Route path="/admin/:slug" element={<Admin />} />
              <Route path="/admin/:slug/:tab" element={<Admin />} />
              <Route path="/lookbook" element={<LookbookLogin />} />
              <Route path="/lookbook/:slug" element={<Lookbook />} />
              <Route path="/p/:token" element={<LookbookLink />} />
              <Route path="*" element={<NotFound />} />
            </Routes>}
          </Suspense>
        </ErrorBoundary>
      </main>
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
