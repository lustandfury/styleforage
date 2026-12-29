import React, { useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { SAMPLE_CLIENTS } from '../data/sampleClients';
import { useImagePref } from '../utils/imagePref';
import { ArrowRight, Check, Instagram, MessageCircle } from 'lucide-react';
import { MarbleBackdrop } from '../components/sections/MarbleBackdrop';
import { ClosingComposer, type StartChat } from '../components/sections/TextRoz';
import { RozAvatar } from '../components/ui/RozAvatar';
import { Button } from '../components/ui/Button';
import { SwapPhoto } from '../components/ui/SwapPhoto';
import { ClientProfile } from '../components/variants/ClientProfile';
import { ClothingNote } from '../components/variants/ClothingNote';
import { RozCredits } from '../components/variants/RozCredits';
import { FoundingRate } from '../components/variants/FoundingRate';
import { EvergreenName } from '../components/variants/EvergreenName';
import { PlanLine } from '../components/variants/PlanLine';
import { CHAT_RETAINER, RETAINER, startChat } from '../components/variants/shared';
import {
  CalendarSynced, Foot, Questions, SERVICE_NAV, StickyCta, TopBar, eyebrow, h2, headlineWidth, lede, section, wrap,
  type Faq,
} from '../components/variants/SiteChrome';
import { WIDE_IN_TALL_SIZES } from '../utils/srcSet';
import { cn } from '../utils/cn';

/**
 * The two offers' own pages, for search and answer engines and for anyone sent a link to one offer:
 * /evergreen and /one-event (strategy/landing-pages-and-search.md). They share the home page's frame
 * (components/variants/SiteChrome.tsx) and send every call to action into the same text flow.
 *
 * Each page opens with two short sentences on what the offer is. The price is under them and the place above, once
 * each, so the button shows on a small laptop's first screen. The whole description, for search and AI answers, is in
 * the structured data (RETAINER_SUMMARY, EVENT_SUMMARY). The facts here must match the home page's pricing cards,
 * RETAINER (components/variants/shared.tsx), index.html's structured data and the text assistant
 * (netlify/functions/lib/onboarding.ts): change them together.
 */

const SITE = 'https://styleforage.com';
const BUSINESS_ID = `${SITE}/#business`; // the LocalBusiness in index.html

/* ------------------------------------------------------------------ shared pieces */

const Ticks: React.FC<{ items: React.ReactNode[]; tone?: 'gold' | 'sage'; className?: string }> = ({ items, tone = 'sage', className }) => (
  <ul className={cn('space-y-3 text-[16px] leading-[1.55] text-stone-700', className)}>
    {items.map((item, i) => (
      <li key={i} className="flex gap-3">
        <Check size={18} className={cn('mt-[3px] shrink-0', tone === 'gold' ? 'text-gold-600' : 'text-brand-600')} aria-hidden />
        <span className="text-pretty">{item}</span>
      </li>
    ))}
  </ul>
);

/** The hero: what it is in two short sentences, the price, the way in, and a photo. One event's follows the Women / Men
 *  switch; Evergreen's is Roz, because the person you'd be hiring is what that page sells */
const Hero: React.FC<{
  id: string;
  kicker: string;
  title: string;
  summary: string;
  price: React.ReactNode;
  cta: { label: string; chat: StartChat };
  aside?: React.ReactNode;
  photo: { women: string; men: string; alt: { women: string; men: string }; position?: { women: string; men: string }; landscape?: boolean };
  /** A line under the photo, when it needs saying who's in it */
  caption?: string;
}> = ({ id, kicker, title, summary, price, cta, aside, photo, caption }) => {
  const pref = useImagePref();
  const src = photo[pref];
  return (
    <section id={id} className="relative bg-sand-50 pt-24 pb-14 md:pt-32 md:pb-20" aria-label="Introduction">
      <TopBar nav={SERVICE_NAV} />
      <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14`}>
        <div className="min-w-0">
          <p className={eyebrow}>{kicker}</p>
          <h1 className="mt-4 font-serif text-[clamp(3rem,12vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
            {title}
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-stone-700 md:text-lg">{summary}</p>
          <div className="mt-6">{price}</div>
          <ClothingNote className="mt-3" />
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Button size="xl" onClick={() => startChat(cta.chat)}>
              <MessageCircle size={17} aria-hidden /> {cta.label}
            </Button>
            {aside}
          </div>
          <RozCredits className="mt-6 max-w-[46ch]" />
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
            <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Every message read by a real stylist</li>
            <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Nothing to pay until you decide to go ahead</li>
          </ul>
        </div>
        <div className="mt-12 min-w-0 lg:mt-0">
          <div className="relative mx-auto aspect-[2/3] w-(--tall-photo) max-w-xl overflow-hidden lg:mr-0 shadow-[0_24px_48px_-28px_rgba(28,25,23,0.35)]">
          <SwapPhoto
            src={src}
            sizes={photo.landscape ? WIDE_IN_TALL_SIZES : '(min-width: 1024px) 40vw, 100vw'}
            alt={photo.alt[pref]}
            width={1200}
            height={1500}
            {...{ fetchpriority: 'high' }}
            decoding="async"
            style={{ objectPosition: photo.position?.[pref] ?? 'center' }}
          />
          </div>
          {caption && <p className="mx-auto mt-3 w-(--tall-photo) max-w-xl text-[14px] text-stone-600 lg:mr-0">{caption}</p>}
        </div>
      </div>
    </section>
  );
};

/** What the hero hasn’t said yet, as a definition list: the part answer engines lift most often. The price is just above, with what it doesn't cover, so not here */
const AtAGlance: React.FC<{ facts: [string, string][] }> = ({ facts }) => (
  <section aria-labelledby="glance" className="border-y border-stone-200 bg-white">
    <div className={`${wrap} py-10 md:py-12`}>
      <h2 id="glance" className="sr-only">At a glance</h2>
      <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
        {facts.map(([term, detail]) => (
          <div key={term}>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">{term}</dt>
            <dd className="mt-2 text-[16px] leading-[1.45] text-stone-900">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

/** Numbered steps. A step with `when` starts a group ("Once, at the start", "Every month"): its label sits over the title,
 *  as on the home page's three steps, with more room above it */
const Steps: React.FC<{ steps: { title: string; body: string; when?: string }[] }> = ({ steps }) => (
  <ol className="space-y-7">
    {steps.map((s, i) => (
      <li key={s.title} className={cn('flex gap-5', s.when && i > 0 && '!mt-12')}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-300 font-serif text-[1.1rem] font-semibold text-stone-900" aria-hidden>
          {i + 1}
        </span>
        <div>
          {s.when && <p className="mb-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-600">{s.when}</p>}
          <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{s.title}</h3>
          <p className="mt-1.5 max-w-[52ch] text-[16px] leading-[1.6] text-stone-600">{s.body}</p>
        </div>
      </li>
    ))}
  </ol>
);

/** Roz, briefly, with the publications by name: the page's proof that a real, experienced stylist does the work */
const AboutRoz: React.FC<{ className?: string }> = ({ className = 'bg-sand-50' }) => (
  <section className={cn(section, 'border-t border-stone-200', className)}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
      <div>
        <p className={eyebrow}>About</p>
        <h2 className={`${h2} mt-4`}>The stylist behind <span className="whitespace-nowrap">Style Forage.</span></h2>
      </div>
      <div className="mt-8 md:mt-0">
        <div className="flex items-center gap-4">
          <RozAvatar className="h-16 w-16" />
          <p className="text-[15px] text-stone-600">Roz Costanzo, founder and stylist</p>
        </div>
        <p className="mt-6 max-w-[56ch] font-serif text-[1.25rem] leading-[1.5] text-stone-800">
          Roz was a stylist for Sharp Magazine in Toronto, and did PR for food and fashion brands at boutique agency The
          PR Department. She has also styled for national magazines and written for luxury fashion titles. She started Style Forage
          as a blog more than a decade ago.
        </p>
        <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.6] text-stone-600">
          Now she works with a small circle of clients, so she can learn how you want to come across, remember what’s
          coming up and tell you honestly what works.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium text-stone-900">
          <a href="/#behind" className="inline-flex items-center gap-1.5 text-brand-600 transition-colors duration-200 hover:text-brand-700">
            <span className="link-thread link-thread-rest">More about Roz</span> <ArrowRight size={15} aria-hidden className="link-arrow" />
          </a>
          <a href="https://instagram.com/styleforage" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-brand-600 transition-colors duration-200 hover:text-brand-700">
            <Instagram size={15} aria-hidden /> <span className="link-thread link-thread-rest">@styleforage</span>
          </a>
        </div>
      </div>
    </div>
  </section>
);

const Closing: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <h2 className={`${headlineWidth} font-serif text-[clamp(2.75rem,11vw,5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900`}>
        {title}
      </h2>
      <p className={`${lede} mt-5`}>{body}</p>
      <div className="mt-8">
        <ClosingComposer buttonLabel="Text Style Forage" />
      </div>
    </div>
  </section>
);

/** Title, description, canonical, share tags and the page's structured data */
const Head: React.FC<{ path: string; title: string; shareTitle: string; description: string; name: string; schema: object; faqs: Faq[] }> = ({
  path, title, shareTitle, description, name, schema, faqs,
}) => {
  const url = `${SITE}${path}`;
  const data = [
    { '@context': 'https://schema.org', ...schema, '@id': `${url}#service`, url, provider: { '@id': BUSINESS_ID } },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Style Forage', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={shareTitle} />
      <meta property="og:description" content={description} />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={shareTitle} />
      <meta name="twitter:description" content={description} />
      {data.map((d, i) => <script key={i} type="application/ld+json">{JSON.stringify(d)}</script>)}
    </Helmet>
  );
};

/** Pages open at the top (or at an anchor), like the home page */
const useOpenAtTop = () => {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el) requestAnimationFrame(() => el.scrollIntoView());
    else window.scrollTo(0, 0);
  }, []);
};

const textLink = 'inline-flex items-center gap-1.5 text-[15px] font-medium text-brand-600 transition-colors duration-200 hover:text-brand-700';

/* ------------------------------------------------------------------ /evergreen */

const RETAINER_FAQS: Faq[] = [
  {
    q: 'How much does a personal stylist on retainer cost?',
    a: `At Style Forage, Evergreen is $${RETAINER.quarter.toLocaleString()} a quarter, or $${RETAINER.monthly} a month, billed each quarter. That includes the photographer who captures your closet. Clothing, alterations and gifts are separate, and you approve every cost before anything is bought.`,
  },
  {
    q: 'How is Evergreen different from a one-time closet edit?',
    a: 'A closet edit goes through what you own, once. Evergreen starts with a closet edit and keeps going: each month Roz plans what you’ll wear to what’s on your calendar, and we look after the shopping, tailoring and returns.',
  },
  {
    q: 'Is there a minimum commitment?',
    a: 'Evergreen starts with one quarter, which is three months. After that it renews each quarter, and you can cancel any time before the next renewal.',
  },
  {
    q: 'When do I pay?',
    a: 'The first quarter is paid after your call with Roz, once you’ve decided to go ahead, and before the closet edit. After that, it’s billed at the start of each quarter.',
  },
  {
    q: 'How much of my time does it take?',
    a: 'Plan on four or five hours across the first few weeks: a call, a closet edit with Roz and a photographer’s visit. After that it’s about 15 minutes in a typical month, mostly a yes or no by text. A fitting, or a call before a big day, adds a little more.',
  },
  {
    q: 'Do I have to connect my work calendar?',
    a: 'No. If your work calendar is confidential, we’ll build one to coordinate your key events. Roz needs the day, the place and the kind of occasion. Names and details can stay out of it.',
  },
  {
    q: 'Do I have to buy a lot of new clothes?',
    a: 'Only what the next stretch calls for. A turning point, such as a new role or a more public one, often means some change. Roz keeps what still works, spends where it will show, and you approve every cost first.',
  },
  {
    q: 'What if I don’t like what Roz picks?',
    a: 'Tell her, and she’ll suggest something else. Nothing is bought until you say yes, and if a new piece isn’t right when it arrives, we send it back for you.',
  },
  {
    q: 'What happens to the photos of my closet?',
    a: 'Roz plans what you wear from them. Only you, Roz and the people working on your wardrobe can see them, and we don’t use them in marketing unless you’ve said yes in writing. Ask any time and we’ll delete them.',
  },
  {
    q: 'Do you work with clients outside Toronto?',
    a: 'Yes. In Toronto, Roz comes to your home for the closet edit whenever she can. Anywhere else, she does it with you by video. Either way, we send a photographer to capture what you’re keeping, and your monthly plan comes by text.',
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
    q: 'Do you dress men too?',
    a: 'Yes. It works the same way for men and women.',
  },
  {
    q: 'Can I try it first?',
    a: `Yes. Start with one event, $${RETAINER.event}. If you continue with Evergreen within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];

/** For search and AI answers (structured data); the page's own opening is RETAINER_INTRO */
const RETAINER_SUMMARY =
  `Evergreen is ongoing help from Roz, a personal stylist: she works out how you want to come across, then plans what you wear ` +
  `around everything on your calendar. Your wardrobe is edited to match and photographed, and tailoring, shopping and returns are ` +
  `handled. It’s $${RETAINER.quarter.toLocaleString()} a quarter, in person in Toronto and remotely anywhere else. Clothing and alterations are separate.`;

/** Roz at work, the same photo as the home page's "Why" section */
const ROZ_PHOTO = '/images/closet/roz-closet.webp';
const ROZ_ALT = 'Roz going through a full closet, holding up a dark top';

const RETAINER_INTRO =
  'Evergreen is ongoing help from Roz, a personal stylist. She plans what you wear around everything on your calendar, ' +
  'and looks after the tailoring, shopping and returns.';

const RETAINER_INCLUDED = [
  { title: 'How you want to come across', body: 'First, the thinking: where your work is going, the rooms you’ll be in and what you want people to take away. Everything else follows from it.' },
  { title: 'A wardrobe for where you’re headed', body: 'What still suits your work stays. Roz replaces the rest as your calendar calls for it, starting with what people see most.' },
  { title: 'Planned from your calendar', body: 'Connect your calendar once. Each month Roz looks ahead and decides what you’ll wear, well before the week begins.' },
  { title: 'Tailoring and alterations', body: 'We book the fittings and the hems. All you notice is that your clothes fit better.' },
  { title: 'Shopping, orders and returns', body: 'When something new is worth having, Roz finds a few options and sends the links, so you never have to search. Buy it yourself from the link, or we’ll order it for you and handle any returns. Roz has always loved shopping, so leave that part to her.' },
  { title: 'Roz, a text away', body: 'Every decision and every question goes to her. A small team handles sourcing, orders and scheduling behind the scenes.' },
];

const RETAINER_STEPS = [
  { when: 'Once, at the start', title: 'Your first text', body: 'Say what’s coming up. You’ll hear how Roz would approach it before you pay anything.' },
  { title: 'A call, then your closet', body: 'First, a call about your work, where it’s heading and the moments ahead. In Toronto, Roz then comes to your home for a closet edit when she can. Anywhere else, she goes through your closet with you by video.' },
  { title: 'Your virtual closet', body: 'We send a photographer to your home to capture every piece you’re keeping, and AI turns each photo into a clean picture. The pictures and Roz’s notes make your virtual closet. Roz plans from it, and we keep it up to date as pieces come and go. If you ever want to look, it’s on your phone at a private link, with no app to download.' },
  { when: 'Every month', title: 'Roz plans your month', body: 'Connect your calendar once. Each month Roz looks at the next 60 to 90 days and texts you the plan: what each date calls for and what to wear to it, early enough to order a piece or book the tailor.' },
  { title: 'Everything else, handled', body: 'For anything new, Roz finds a few options and sends the links, so you never have to search. Buy it yourself from the link, or we’ll order it for you. We also book the tailor and return anything that isn’t right.' },
  { when: 'When it matters', title: 'A call with Roz before the big days', body: 'Most dates only need a text. Before a board meeting, a talk or an interview, you and Roz go over the outfit on a video call, early enough to change anything.' },
];

/** The home page's monthly plan, still: the client's calendar and the plan Roz sends */
const SampleCheckIn: React.FC = () => {
  const { plan } = SAMPLE_CLIENTS[useImagePref()];
  return (
  <figure>
    <div className="rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7">
    <CalendarSynced />
    <div className="mt-3 flex items-center gap-3 border-b border-stone-100 pb-4">
      <RozAvatar />
      <p className="text-[14px] text-stone-700">Here’s the plan. Everything’s ready before each date.</p>
    </div>
    <ul className="mt-2 divide-y divide-stone-100">
      {plan.map((p) => (
        <li key={p.what} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3.5">
          <span className="text-[13px] font-semibold text-brand-700">{p.when}</span>
          <PlanLine {...p} />
        </li>
      ))}
    </ul>
    </div>
  </figure>
  );
};

export const WardrobeRetainer: React.FC = () => {
  useOpenAtTop();
  const panelRef = useRef<HTMLElement>(null);
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Head
        path="/evergreen/"
        title="Personal Stylist on Retainer in Toronto | Style Forage"
        shareTitle="Dressed for your whole calendar | Style Forage"
        description={`A personal stylist on retainer: Roz plans what you’ll wear around your calendar and looks after the tailoring, shopping and returns. $${RETAINER.quarter.toLocaleString()} a quarter.`}
        name="Evergreen"
        faqs={RETAINER_FAQS}
        schema={{
          '@type': 'Service',
          name: 'Style Forage Evergreen: personal styling and wardrobe management',
          serviceType: 'Personal styling and wardrobe management',
          description: RETAINER_SUMMARY,
          areaServed: [{ '@type': 'City', name: 'Toronto' }, 'Worldwide'],
          offers: {
            '@type': 'Offer',
            price: RETAINER.quarter,
            priceCurrency: 'CAD',
            priceSpecification: { '@type': 'UnitPriceSpecification', price: RETAINER.quarter, priceCurrency: 'CAD', billingDuration: 'P3M', unitText: 'quarter' },
          },
        }}
      />
      <Hero
        id="retainer-hero"
        kicker="Evergreen · Toronto & remote"
        title="Dressed for your whole calendar."
        summary={RETAINER_INTRO}
        price={
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-serif text-[2.75rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-500">a quarter · ${RETAINER.monthly} a month</span>
          </p>
        }
        cta={{ label: 'Ask about Evergreen', chat: CHAT_RETAINER.retainer }}
        aside={<a href="/one-event/" className={textLink}><span className="link-thread link-thread-rest">Or start with one event</span> <ArrowRight size={15} aria-hidden className="link-arrow" /></a>}
        photo={{
          women: ROZ_PHOTO,
          men: ROZ_PHOTO,
          alt: { women: ROZ_ALT, men: ROZ_ALT },
          position: { women: '62% 40%', men: '62% 40%' },
        }}
        caption="Roz Costanzo, your stylist"
      />
      <AtAGlance
        facts={[
          ['Term', 'One quarter to start, then quarter by quarter'],
          ['Where', 'In person in Toronto, remotely anywhere else'],
          ['Your time', 'Four or five hours to start, then about 15 minutes in a typical month'],
        ]}
      />

      <section className={`${section} bg-sand-50`}>
        <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
          <div>
            <p className={eyebrow}>Who it’s for</p>
            <h2 className={`${h2} ${headlineWidth} mt-4`}>For when more people are watching.</h2>
          </div>
          <div className="mt-8 space-y-4 md:mt-2">
            <p className={`${lede} max-w-[52ch]`}>
              A new title, a first podcast, a board seat, a round to raise. How you come across matters more than it used
              to, and your days are already spoken for. You’d rather settle what to wear ahead of time, with
              an expert who knows you, than work it out in front of the closet every morning.
            </p>
            <p className={`${lede} max-w-[52ch]`}>
              You already pay people to look after parts of your life. What you wear is the part everyone sees. Evergreen works the same way
              for men and women, whatever your field.
            </p>
          </div>
        </div>
      </section>

      {/* Roz before the details: she's who you'd be hiring */}
      <AboutRoz className="bg-sand-200" />

      <section className={`${section} border-t border-stone-200 bg-white`}>
        <div className={wrap}>
          <p className={eyebrow}>What’s included</p>
          <h2 className={`${h2} ${headlineWidth} mt-4`}>Everything Evergreen covers.</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {RETAINER_INCLUDED.map((r) => (
              <li key={r.title} className="border-t border-stone-200 pt-5">
                <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{r.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.6] text-stone-600">{r.body}</p>
              </li>
            ))}
            {/* The perk closes the list across the full width, so the grid doesn't end on a lone seventh cell */}
            <li className="border-t border-stone-200 pt-5 sm:col-span-full lg:grid lg:grid-cols-3 lg:gap-x-10">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold-700">A client perk</p>
                <h3 className="mt-2 font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">Preferred pricing at partner brands</h3>
              </div>
              <p className="mt-2 max-w-[60ch] text-[16px] leading-[1.6] text-stone-600 lg:col-span-2 lg:mt-0">
                As Style Forage agrees preferred prices with brands, Evergreen clients get them, passed on in full. Roz
                still chooses what’s right for you first, whoever makes it.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
        <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-20`}>
          <div>
            <p className={eyebrow}>How a quarter works</p>
            <h2 className={`${h2} ${headlineWidth} mt-4`}>A plan each month, before you ask.</h2>
            <div className="mt-12"><Steps steps={RETAINER_STEPS} /></div>
          </div>
          {/* In the steps' order: the virtual closet, then the plan made from it */}
          <div className="mt-14 space-y-10 lg:mt-24"><ClientProfile /><SampleCheckIn /></div>
        </div>
      </section>

      <section id="price" data-variant-pricing className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-50`}>
        <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16`}>
          <div>
            <p className={eyebrow}>Price</p>
            <h2 className={`${h2} mt-4`}>One fee each quarter.</h2>
            <p className={`${lede} mt-5 max-w-[40ch]`}>
              Evergreen starts with one quarter. After that it renews each quarter, and you can cancel any time before the next renewal.
            </p>
          </div>
          {/* The home page's Evergreen panel without the card: the same white marble. Over it, small text is stone-600 or
              gold-700 and links brand-700 (--marble-strength in index.css) */}
          <article ref={panelRef} className="marble-panel relative mt-10 rounded-[20px] border border-stone-200 bg-white p-6 shadow-xl md:mt-0 md:p-10">
            <h3 className="font-serif text-[2.25rem] font-semibold leading-tight md:text-[2.5rem]"><EvergreenName /></h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
              <span className="text-[15px] text-stone-600">a quarter</span>
            </p>
            <p className="mt-2 text-[14px] text-stone-600">That’s ${RETAINER.monthly} a month, billed each quarter.</p>
            <ClothingNote className="mt-3" />
            <FoundingRate className="mt-8" />
            <Ticks
              tone="gold"
              className="mt-6 border-t border-stone-200 pt-6 text-[15px]"
              items={[
                'Your whole closet, photographed and\u00a0on\u00a0file',
                'A plan each month for what’s on your calendar',
                'Arranged for you: finding new pieces, orders, returns and tailoring',
                'Preferred pricing as partner brands sign on, passed on in\u00a0full',
              ]}
            />
            <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.retainer)} className="mt-8">
              <MessageCircle size={17} aria-hidden /> Ask about Evergreen
            </Button>
            <p className="mt-6 text-[14px] leading-[1.55] text-stone-600">
              Not ready for a quarter? Start with <a href="/one-event/" className="link-thread link-thread-rest font-medium text-brand-700 hover:text-brand-800">one event</a> for
              ${RETAINER.event}. Continue within 30 days and all of it counts toward your first quarter.
            </p>
            {/* Last, under everything else */}
            <MarbleBackdrop sectionRef={panelRef} still />
          </article>
        </div>
      </section>

      <Questions faqs={RETAINER_FAQS} className="border-t border-stone-200 bg-white" />
      <Closing title="What’s coming up for you?" body="Send the next date on your calendar. You’ll hear how Roz would approach it before you pay anything." />
      <Foot />
      <StickyCta heroId="retainer-hero" />
    </div>
  );
};

/* ------------------------------------------------------------------ /one-event */

const EVENT_FAQS: Faq[] = [
  {
    q: 'How much does a stylist for one event cost?',
    a: `With Style Forage, one event is $${RETAINER.event}. Clothing and alterations are separate, and you approve every cost first.`,
  },
  {
    q: 'How quickly will I get my outfits?',
    a: 'Within 24 to 48 hours of your video call, depending on the event and how much it involves. Two days’ notice is ideal, and more if something may need to be ordered or altered. If it’s today or tomorrow, text anyway: Roz can help in an emergency, mostly with what you already own.',
  },
  {
    q: 'How much of my time does it take?',
    a: 'About an hour in all: a few texts, then a video call of 30 to 45 minutes to go through your closet.',
  },
  {
    q: 'When do I pay?',
    a: 'Once you’ve heard how Roz would approach your date and decided to go ahead, and before your video call.',
  },
  {
    q: 'How many outfits do I get?',
    a: 'One to three, depending on the event. A board meeting may need one outfit; a two-day conference may need three.',
  },
  {
    q: 'Do I have to buy something new?',
    a: 'No. Roz starts with your closet, and suggests new pieces only where they’ll make a difference. For each, she finds a few options and sends the links, with prices, so you never have to search. Buy it yourself from the link, or we’ll order it for you once you say yes.',
  },
  {
    q: 'Does Roz keep anything from the video call?',
    a: 'Notes and screenshots of the pieces you show her, to plan your outfits from. Only she and the people working on your event can see them, and we don’t use them in marketing unless you’ve said yes in writing. Ask any time and we’ll delete them.',
  },
  {
    q: 'Can you help if I’m not in Toronto?',
    a: 'Yes. One event is all online, so it works wherever you are.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. It works the same way for men and women.',
  },
  {
    q: 'Do you help with personal events too, like weddings?',
    a: 'Yes. One event is built for work moments, but a wedding or a milestone dinner works the same way.',
  },
  {
    q: 'What if I need help with more than one event?',
    a: `Evergreen covers everything on your calendar for $${RETAINER.quarter.toLocaleString()} a quarter. If you join within 30 days, your $${RETAINER.event} counts in full toward your first quarter.`,
  },
];

/** For search and AI answers (structured data); the page's own opening is EVENT_INTRO */
const EVENT_SUMMARY =
  `One event is help from a personal stylist for one moment that matters: a talk, a podcast or video appearance, an ` +
  `interview, a first week in a new role. Roz works out how you want to come across, puts together one to ` +
  `three outfits, from your closet first, and handles any orders, returns and alterations. It’s $${RETAINER.event}, ` +
  `online, and ready within 24 to 48 hours of a quick video call. Clothing and alterations are separate.`;

const EVENT_INTRO =
  'One event is help from a personal stylist for one moment that matters, such as a talk or an interview. Roz works out how ' +
  'you want to come across, then puts together one to three outfits, from your closet first.';

const OCCASIONS = [
  { title: 'Talks and panels', body: 'A keynote, a conference panel, or a talk to your own company.' },
  { title: 'Podcasts and video', body: 'A podcast tour, a YouTube interview, a video series. Roz plans for what the camera sees.' },
  { title: 'Board and investor meetings', body: 'A first board meeting, a fundraising round, the quarterly review.' },
  { title: 'Headshots and profiles', body: 'A company page, a press kit, a profile that needs updating.' },
  { title: 'Awards and black tie', body: 'Awards dinners, charity galas and industry nights, and the dress code nobody can quite explain.' },
  { title: 'Interviews and new roles', body: 'A panel interview, a pitch, or your first week somewhere new.' },
];

const EVENT_STEPS = [
  { title: 'Text Roz about the moment', body: 'What it is, when and where, who’ll be there, and what you want people to take away.' },
  { title: 'Show her what you have', body: 'Walk her through your closet on a quick video call. She takes notes and screenshots as you go, then builds from what you already own.' },
  { title: 'Get the plan', body: 'How to come across, and the outfits to match. For anything missing, Roz finds a few options and sends the links, so you never have to search.' },
  { title: 'Wear it', body: 'Everything’s ready before the day. If a new piece isn’t right, we send it back for you.' },
];

export const EventStyling: React.FC = () => {
  useOpenAtTop();
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Head
        path="/one-event/"
        title="A Personal Stylist for One Event | Style Forage"
        shareTitle="Dressed for your next big moment | Style Forage"
        description={`A personal stylist for one big moment: a talk, a podcast, an interview, a first week. How to come across, then the outfits. Online, $${RETAINER.event}.`}
        name="One event"
        faqs={EVENT_FAQS}
        schema={{
          '@type': 'Service',
          name: 'Personal styling for one event',
          serviceType: 'Online personal styling for an event',
          description: EVENT_SUMMARY,
          areaServed: 'Worldwide',
          availableChannel: { '@type': 'ServiceChannel', name: 'Online, by text', serviceUrl: `${SITE}/one-event/` },
          offers: { '@type': 'Offer', price: RETAINER.event, priceCurrency: 'CAD' },
        }}
      />
      <Hero
        id="event-hero"
        kicker="One event · online, anywhere"
        title="Dressed for your next big moment."
        summary={EVENT_INTRO}
        price={
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-serif text-[2.75rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event · ready 24 to 48 hours after your call</span>
          </p>
        }
        cta={{ label: 'Start with one event', chat: CHAT_RETAINER.event }}
        aside={<a href="/evergreen/" className={textLink}><span className="link-thread link-thread-rest">Or see Evergreen</span> <ArrowRight size={15} aria-hidden className="link-arrow" /></a>}
        photo={{
          women: '/images/keynote/outfit.webp',
          men: '/images/keynote/outfit-mens.webp',
          alt: { women: 'A speaker on stage in a tailored ivory blazer', men: 'A speaker at an event in a camel blazer' },
          position: { women: '60% 15%', men: '45% 30%' },
        }}
      />
      <AtAGlance
        facts={[
          ['For', 'Work moments, plus weddings and dinners'],
          ['When to text', 'Two days ahead, or right away if it’s urgent'],
          ['Where', 'Online, wherever you are'],
        ]}
      />

      <section className={`${section} bg-sand-50`}>
        <div className={wrap}>
          <p className={eyebrow}>Good for</p>
          <h2 className={`${h2} ${headlineWidth} mt-4`}>The moments when people are watching.</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {OCCASIONS.map((o) => (
              <li key={o.title} className="border-t border-stone-200 pt-5">
                <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{o.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.6] text-stone-600">{o.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
        <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-20`}>
          <div>
            <p className={eyebrow}>How it works</p>
            <h2 className={`${h2} ${headlineWidth} mt-4`}>From one text to the day itself.</h2>
            <div className="mt-12"><Steps steps={EVENT_STEPS} /></div>
          </div>
          <article id="price" data-variant-pricing className="mt-14 scroll-mt-24 rounded-[20px] border border-stone-200 bg-white p-6 md:p-10 lg:sticky lg:top-28 lg:mt-24">
            <h3 className="font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">One event</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
              <span className="text-[15px] text-stone-500">one event</span>
            </p>
            <ClothingNote className="mt-3" />
            <Ticks
              className="mt-8 border-t border-stone-200 pt-6 text-[15px]"
              items={[
                'How you want to come across, worked out with you',
                'One to three outfits chosen for you, from your closet first',
                'Anything missing found for you, with links to buy',
                'Arranged for you: orders, returns and alterations',
                'Ready 24 to 48 hours after your call',
              ]}
            />
            <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.event)} className="mt-8">
              <MessageCircle size={17} aria-hidden /> Start with one event
            </Button>
            <p className="mt-6 text-[14px] leading-[1.55] text-stone-600">
              Want this for everything on your calendar?{' '}
              <a href="/evergreen/" className="link-thread link-thread-rest font-medium text-brand-600 hover:text-brand-700">Evergreen</a> is
              ${RETAINER.quarter.toLocaleString()} a quarter, and this fee counts toward it in full if you join within 30 days.
            </p>
          </article>
        </div>
      </section>

      <AboutRoz />
      <Questions faqs={EVENT_FAQS} className="border-t border-stone-200 bg-white" />
      <Closing title="What’s coming up?" body="Send the date and the occasion. You’ll hear how Roz would approach it before you pay anything." />
      <Foot />
      <StickyCta heroId="event-hero" />
    </div>
  );
};
