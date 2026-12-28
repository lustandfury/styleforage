import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { RozAvatar } from '../components/ui/RozAvatar';
import { useReducedMotion } from '../components/sections/year/yearData';
import '../components/sections/year/year.css';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { HeroComposer, ClosingComposer } from '../components/sections/TextRoz';
import { HeroAsk } from '../components/look/HeroAsk';
import { StickyAsk } from '../components/look/StickyAsk';
import { HeroOccasions, type ExampleName } from '../components/sections/HeroOccasions';
import { MarbleBackdrop } from '../components/sections/MarbleBackdrop';
import { BehindStory } from '../components/variants/BehindStory';
import { Why } from '../components/variants/Why';
import { OneDate } from '../components/variants/OneDate';
import { SAMPLE_CLIENTS } from '../data/sampleClients';
import { cn } from '../utils/cn';
import { FullLifeHeadline } from '../components/variants/FullLifeHeadline';
import { ClientQuote } from '../components/variants/ClientQuote';
import { RozCredits } from '../components/variants/RozCredits';
import { ClothingNote } from '../components/variants/ClothingNote';
import { EvergreenName } from '../components/variants/EvergreenName';
import { FoundingRate } from '../components/variants/FoundingRate';
import { useScrollDriven } from '../components/useScrollDriven';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { prefFromPath, useImagePref } from '../utils/imagePref';
import { Button } from '../components/ui/Button';
import { SwapPhoto } from '../components/ui/SwapPhoto';
import { WIDE_IN_TALL_SIZES } from '../utils/srcSet';
import { CHAT_RETAINER, RETAINER, startChat } from '../components/variants/shared';
import {
  Foot, Questions, TopBar, eyebrow, h2, headlineWidth, lede, section, wrap,
} from '../components/variants/SiteChrome';

/**
 * Variant D: A's structure and visual system carrying C's positioning (the retainer for long-hours
 * professionals; strategy/icp-long-hours-professionals.md).
 *  - from A: the spacing and type scale, the finished look in the thread, the pricing layout with the client card, the
 *    sticky phone bar
 *  - from C: "Your life is full by design", the way Roz works, Roz herself, retainer pricing
 *    ($1,500 a quarter, $195 to start), the FAQ and the close; always light
 *  - copy takes the research's meaning, not its wording: no lines lifted from the field notes
 *  - from the live home page: the hero cycles through situations (HeroOccasions), each with a text from Roz
 */

// The client card (GSAP and all) is far below the fold: it loads in its own chunk after the page
const WardrobeCard = lazy(() => import('../components/sections/WardrobeCard').then((m) => ({ default: m.WardrobeCard })));

/**
 * True once the page has loaded and the browser is idle. The client card waits for it, so its code and styles stay
 * out of the chain of requests the first paint waits on (Dec 21 PageSpeed pass). Its place is held (.client-card-space).
 */
function useAfterLoad(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Safari has no requestIdleCallback: a short timeout stands in
    const w = window as Window & { requestIdleCallback?: Window['requestIdleCallback'] };
    let cancel = () => {};
    const schedule = () => {
      if (w.requestIdleCallback) {
        const id = w.requestIdleCallback(() => setReady(true), { timeout: 2000 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(() => setReady(true), 200);
        cancel = () => window.clearTimeout(id);
      }
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      cancel();
    };
  }, []);
  return ready;
}

const FAQS = [
  {
    q: 'How much of my time does this take?',
    a: 'With Evergreen, plan on four or five hours across the first few weeks: a call, a closet edit with Roz and a photographer’s visit. After that it’s about 15 minutes in a typical month, mostly a yes or no by text. A fitting, or a call before a big day, adds a little more. One event takes about an hour in all.',
  },
  {
    q: 'Do I have to connect my work calendar?',
    a: 'No. If your work calendar is confidential, connect a separate one with only the dates you want planned. Roz needs the day, the place and the kind of occasion. Names and details can stay out of it.',
  },
  {
    q: 'Who will I be talking to?',
    a: 'Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but every decision about what you wear, and every question, goes to her.',
  },
  {
    q: 'How soon will I hear back?',
    a: 'The first reply usually comes within minutes, from Style Forage’s AI assistant, which asks what’s coming up. Roz reads every message and picks up the conversation herself, by the next working day at the latest. If it’s urgent, say so, and she’s told right away, evenings and weekends included.',
  },
  {
    q: 'What if I don’t like what Roz picks?',
    a: 'Tell her, and she’ll suggest something else. Nothing is bought until you say yes, and if a new piece isn’t right when it arrives, we send it back for you.',
  },
  {
    q: 'When do I pay?',
    a: `Only once you’ve heard how Roz would approach your date and decided to go ahead. One event is $${RETAINER.event}, paid before your video call. Evergreen is $${RETAINER.quarter.toLocaleString()} at the start of each quarter, and the first payment comes after your call with Roz, before the closet edit. You can cancel any time before the next quarter.`,
  },
  {
    q: 'Is clothing included?',
    a: 'No. Clothing and alterations are separate, and you approve every cost by text first.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. Everything works the same way for men and women.',
  },
];

/** The headline opens on the tagline, then its words follow the slides beside it (HeroOccasions). Each time the slides come
 *  round, it opens on the tagline again. Gifts are chosen, not worn */
const OPENING: [verb: string, what: string] = ['dressed', 'for what’s next.'];
const HEADLINES: Record<ExampleName, [verb: string, what: string]> = {
  'New role': ['dressed', 'for the new role.'],
  Keynote: ['dressed', 'for the keynote.'],
  Trip: ['dressed', 'for the work trip.'],
  Gifts: ['chosen', 'client gifts.'],
};

/** Words that fade in when they change; the first ones are left alone, as they arrive with the headline */
const Swap: React.FC<{ children: string }> = ({ children }) => {
  const first = useRef(children);
  const changed = useRef(false);
  if (children !== first.current) changed.current = true;
  return <span key={children} className={changed.current ? 'hero-swap' : undefined}>{children}</span>;
};

const Hero: React.FC = () => {
  const [showing, setShowing] = useState<ExampleName | null>(null);
  const [verb, what] = showing ? HEADLINES[showing] : OPENING;
  return (
  <section id="d-hero" className="relative bg-sand-50 pt-24 pb-16 md:pt-32 md:pb-24" aria-label="Introduction">
    <TopBar />
    {/* The headline fades up with the slideshow, then everything else follows
        (index.css: hero-line, hero-with-headline, hero-after). Stacked, the slideshow fades up with the copy above it. */}
    <div className={`${wrap} [container-type:inline-size] lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-14`}>
      {/* Phones: this fills the first screen (6rem is the section's top padding), so the photo starts below it. svh: the
          height with the browser's bars showing. Spare height goes to the two photo buttons first (HeroAsk), then evenly
          above and below the words and the box together, never between them: they read as one piece */}
      <div data-hero-copy className="min-w-0 max-md:flex max-md:min-h-[calc(100svh-6rem)] max-md:flex-col max-md:pb-6">
        <p className={cn(eyebrow, 'hero-after text-balance text-stone-600 max-md:mt-auto max-[374px]:tracking-[0.08em]')}>
          {/* Phones, and the narrow column from 1024px: the places on their own line, without the dot */}
          Personal stylist &amp; image consultant<span className="max-sm:hidden lg:max-xl:hidden"> · </span><br className="sm:max-lg:hidden xl:hidden" />{' '}<span className="whitespace-nowrap">Toronto &amp; Worldwide</span>
        </p>
        {/* Sized so that each line always fits, whichever words it holds */}
        <h1 className="mt-4 font-serif font-semibold tracking-[-0.02em] text-stone-900 text-[min(11.5vw,5.5rem)] lg:text-[min(5.5rem,6.2vw)] leading-[0.98]">
          <span className="hero-line block">Impeccably <Swap>{verb}</Swap></span>{' '}
          <span className="hero-line block text-brand"><Swap>{what}</Swap></span>
        </h1>
        <p className="hero-after mt-6 text-pretty text-[17px] leading-[1.6] text-stone-700 md:text-lg">
          Style Forage plans what you’ll wear on the days that matter, and keeps your closet ready for all the others.
        </p>
        <RozCredits className="hero-after mt-3" />
        <div className="hero-after mt-8 max-md:mb-auto">
          <HeroAsk>
            <HeroComposer inputId="d-hero-request" stackOnDesktop buttonLabel="Text Style Forage" />
            {/* With the message box only: beside "Who are we dressing?" they compete with the two answers */}
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
              <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Every message read by a real stylist</li>
              <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Nothing to pay until you decide to go ahead</li>
            </ul>
          </HeroAsk>
        </div>
      </div>
      {/* The live home page's situations: a photo per occasion, with the text Roz would send, cycling on a timer */}
      <div className="hero-with-headline min-w-0">
        <HeroOccasions order={['Keynote', 'Trip', 'Gifts', 'New role']} slideSeconds={4.55} openingSeconds={3.6} onSelect={setShowing} />
      </div>
    </div>
  </section>
  );
};

/** The "better morning" photo, by the Women / Men switch: a client at ease at home, phone in hand. */
const MORNING = {
  women: { src: '/images/morning-women.webp', position: '76% 35%' },
  men: { src: '/images/morning-men.webp', position: '68% 40%' },
};

/** Today's note lands as the photo's foot (where the note sits) reaches the bottom of the screen, just before the reader gets
 *  there; the marble starts to break up once the whole photo has been up for a moment (shares of the screen) */
const NOTE_LANDS = 1.08;
const MARBLE_BREAKS = 0.8;

/**
 * The days in between the big ones: the headline, and a client's morning with today's note from Style Forage landing on their
 * phone; scrolling up rewinds it, and reduced motion shows it there. What Evergreen takes care of was listed here until
 * Dec 27; the list is on /evergreen, one link away.
 */
const Handled: React.FC = () => {
  const imagePref = useImagePref();
  const morning = MORNING[imagePref];
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const figRef = useRef<HTMLElement>(null);
  const [noteIn, setNoteIn] = useState(false);
  /** How far the photo's foot has risen past a height on the screen, px (negative before it) */
  const past = (share: number) => (figRef.current ? window.innerHeight * share - figRef.current.getBoundingClientRect().bottom : -1);
  useScrollDriven(reduced, () => setNoteIn(past(NOTE_LANDS) >= 0), () => setNoteIn(true));
  return (
    <section ref={sectionRef} id="handled" className={`${section} relative scroll-mt-4 border-t border-stone-200`}>
      {/* White marble behind the section, crumbling into grains as it scrolls away (MarbleBackdrop); the content after
          it is positioned, so it stays on top without a stacking context that would trap the fixed top bar */}
      <MarbleBackdrop sectionRef={sectionRef} past={() => past(MARBLE_BREAKS)} />
      <div className={`${wrap} relative grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-center md:gap-16`}>
        {/* As wide as its longest line, so the wash behind it (.marble-hush) leaves the rest of the stone alone */}
        <div className="marble-hush w-fit">
          {/* The deeper brand blue here: the label sits over the marble's veins (see --marble-strength) */}
          <p className={eyebrow.replace('text-brand-600', 'text-brand-700')}>The days in between</p>
          <FullLifeHeadline className="mt-4 text-[clamp(2.75rem,13vw,4rem)] lg:text-[4.75rem]" />
          <p className={`${lede} mt-6 max-w-[44ch] text-pretty`}>
            Your closet holds only what works, and anything on your calendar is already planned. By the time you&rsquo;ve poured the coffee, you&rsquo;re ready to take on the day.
          </p>
          <a href="/evergreen/" className="mt-5 inline-flex items-center gap-1.5 py-2 text-[15px] font-medium text-brand-700 transition-colors duration-200 hover:text-brand-800">
            <span className="link-thread link-thread-rest">Everything Evergreen covers</span> <ArrowRight size={14} aria-hidden className="link-arrow" />
          </a>
        </div>

        {/* A client's morning, with today's note from Style Forage landing on their phone */}
        <figure ref={figRef} className="relative mx-auto aspect-[2/3] w-(--tall-photo) max-w-xl md:mr-0">
          <div className="relative h-full overflow-hidden bg-stone-100">
            <SwapPhoto
              src={morning.src}
              sizes={WIDE_IN_TALL_SIZES}
              alt="A Style Forage client at home on a relaxed morning, checking their phone."
              style={{ objectPosition: morning.position }}
              loading="lazy"
            />
          </div>
          <figcaption
            className={`absolute inset-x-4 bottom-4 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none lg:inset-x-auto lg:bottom-6 lg:left-6 lg:w-[20rem] ${
              noteIn ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-[0.97] opacity-0'
            }`}
          >
            <span className="flex gap-3 rounded-2xl border border-white/60 bg-white/85 p-3.5 shadow-[0_18px_40px_-20px_rgba(28,25,23,0.5)] backdrop-blur-md">
              <RozAvatar />
              <span className="min-w-0 text-[13px] leading-snug text-stone-700">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-stone-900">Style Forage</span>
                  <span className="text-[11px] text-stone-500">8:40 AM</span>
                </span>
                <span className="mt-0.5 block">
                  {SAMPLE_CLIENTS[imagePref].morning}
                </span>
              </span>
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

// The client card flies in through the runway and lands half over the top of the Evergreen panel (WardrobeCard needs #services
// and .membership-feature). It comes to rest with no effect of its own: Evergreen fades in quickly as it lands, and One event
// follows (.land-settle in WardrobeCard.css). What's in each offer is kept to four lines: the whole list is on the offer's own
// page, linked under the button.
const Pricing: React.FC = () => {
  const showCard = useAfterLoad();
  const panelRef = useRef<HTMLElement>(null);
  return (
  <>
  <div className="membership-runway" aria-hidden="true" />
  <section id="services" data-variant-pricing className={`${section} scroll-mt-4 bg-sand-200`}>
    <div className={wrap}>
      <p className={eyebrow}>Price</p>
      <h2 className={`${h2} ${headlineWidth} mt-4`}>Two ways to work with Style Forage.</h2>

      <div className="mt-10 grid gap-5 [container-type:inline-size] md:mt-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-stretch">
        {/* The Evergreen panel, white marble, with the black Evergreen card. Over the marble: stone-600, gold-700 and
            brand-700 or darker (--marble-strength in index.css) */}
        <div className="membership-feature platinum quiet land-settle flex">
        <article ref={panelRef} className="marble-panel relative flex w-full flex-col rounded-[20px] border border-stone-200 bg-white p-6 text-stone-900 shadow-xl md:p-10">
          {showCard ? <Suspense fallback={<div className="client-card-space" />}><WardrobeCard program="retainer" finish="black" /></Suspense> : <div className="client-card-space" />}
          <h3 className="font-serif text-[2.25rem] font-semibold leading-tight md:text-[2.5rem]"><EvergreenName /></h3>
          <p className="mt-2 text-pretty text-[16px] leading-[1.55] text-stone-600">Everything on your calendar planned ahead, and a closet that works on the days in between.</p>
          <p className="mt-6 flex items-baseline gap-2 md:mt-8">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-600">a quarter</span>
          </p>
          <p className="mt-2 text-[14px] text-stone-600">That’s ${RETAINER.monthly} a month, billed each quarter.</p>
          <ClothingNote className="mt-3" />
          <FoundingRate className="mt-6 md:mt-8" />
          <ul className="mt-6 space-y-3 border-t border-stone-200 pt-6 text-[15px] leading-[1.5] text-stone-700">
            {[
              'How you want to come across, worked out with you',
              'Outfits planned ahead for everything on your calendar',
              'Your closet edited, photographed and\u00a0on\u00a0file',
              'Arranged for you: shopping, orders, returns and tailoring',
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-gold-600" aria-hidden />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.retainer)} className="mt-8 md:mt-10">
            <MessageCircle size={17} aria-hidden /> Ask about Evergreen
          </Button>
          <a href="/evergreen/" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-700 transition-colors duration-200 hover:text-brand-800">
            <span className="link-thread link-thread-rest">What’s included</span> <ArrowRight size={14} aria-hidden className="link-arrow" />
          </a>
          {/* Last, under everything else */}
          <MarbleBackdrop sectionRef={panelRef} still />
        </article>
        </div>

        <article className="membership-beside flex flex-col rounded-[20px] border border-stone-200 bg-white p-6 md:p-10">
          <h3 className="font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">One event</h3>
          <p className="mt-2 text-[16px] leading-[1.55] text-stone-600">For one moment that matters: a talk, a podcast, an interview, a first week.</p>
          <p className="mt-6 flex items-baseline gap-2 text-stone-900 md:mt-8">
            <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event</span>
          </p>
          <ClothingNote className="mt-3" />
          <p className="mt-3 text-[14px] text-stone-600">Continue with Evergreen within 30 days and the full ${RETAINER.event} counts toward your first quarter.</p>
          <ul className="mt-6 space-y-3 border-t border-stone-200 pt-6 text-[15px] md:mt-8 leading-[1.5] text-stone-700">
            {['How you want to come across, worked out with you', 'One to three outfits chosen for you, from your closet first', 'Anything missing priced for your approval, then ordered', 'Online, ready 24 to 48 hours after your video call'].map((item) => (
              <li key={item} className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
                <span className="text-pretty">{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex-1" />
          <Button variant="brand-outline" size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.event)} className="mt-8 md:mt-10">
            Start with one event
          </Button>
          <a href="/one-event/" className="mt-4 inline-flex items-center justify-center gap-1.5 self-center text-[14px] font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700">
            <span className="link-thread link-thread-rest">How one event works</span> <ArrowRight size={14} aria-hidden className="link-arrow" />
          </a>
        </article>
      </div>
      <ClientQuote />
    </div>
  </section>
  </>
  );
};

const Closing: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <h2 className={`${headlineWidth} font-serif text-[clamp(2.75rem,11vw,5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900`}>
        What’s coming up for you?
      </h2>
      <p className={`${lede} mt-5`}>Send the date while there’s still time to prepare. You’ll hear how Roz would approach it before you pay anything.</p>
      <div className="mt-8">
        <ClosingComposer buttonLabel="Text Style Forage" />
      </div>
    </div>
  </section>
);

// Anchors the rest of the site (header, footer, old links) points at on the home page, mapped to this page's sections
const ANCHOR_ALIASES: Record<string, string> = {
  about: 'behind',
  faq: 'questions',
  pricing: 'services',
  testimonials: 'behind',
  start: 'd-hero',
};

// The search title leads with what people search for; the tagline stays the social share title
// /evergreen owns "personal stylist on retainer"; the home page takes the broader search (strategy/landing-pages-and-search.md)
const TITLE = 'Personal Stylist & Image Consultant, Toronto | Style Forage';
const SHARE_TITLE = 'Style Forage | Impeccably dressed for what’s next.';
// Search results: the words people search for come first, then the name. index.html has the same pair
const DESCRIPTION =
  `Personal stylist and image consultant in Toronto. Roz plans what you’ll wear on the days that matter, in person or online. From $${RETAINER.event}.`;
// Link previews: the title matches the words on the share image (public/images/share-home.jpg)
const SHARE_DESCRIPTION = 'Style Forage plans what you’ll wear on the days that matter, and keeps your closet ready for all the others.';

/** The questions as FAQPage structured data, so search and answer engines can read them */
const FAQ_SCHEMA = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** The home page (/, and /women and /men with that side already chosen; /d redirects here). */
export const VariantD: React.FC = () => {
  // Search engines treat every version as / (canonical), but a shared link keeps its side: Facebook opens og:url
  const shareUrl = `https://styleforage.com/${prefFromPath(useLocation().pathname) ?? ''}`;
  useEffect(() => {
    const target = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return id ? document.getElementById(ANCHOR_ALIASES[id] ?? id) : null;
    };
    const first = target();
    if (first) requestAnimationFrame(() => first.scrollIntoView());
    else window.scrollTo(0, 0);
    // An old anchor followed while the page is open (e.g. /#faq) goes to its section here too
    const onHash = () => target()?.scrollIntoView({ behavior: 'smooth' });
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <link rel="canonical" href="https://styleforage.com/" />
        <meta property="og:url" content={shareUrl} />
        <meta property="og:title" content={SHARE_TITLE} />
        <meta property="og:description" content={SHARE_DESCRIPTION} />
        <meta name="twitter:url" content={shareUrl} />
        <meta name="twitter:title" content={SHARE_TITLE} />
        <meta name="twitter:description" content={SHARE_DESCRIPTION} />
        <script type="application/ld+json">{FAQ_SCHEMA}</script>
      </Helmet>
      <Hero />
      <Why />
      <OneDate />
      <Handled />
      <BehindStory />
      <Pricing />
      <Questions faqs={FAQS} />
      <Closing />
      <Foot />
      <StickyAsk />
    </div>
  );
};
