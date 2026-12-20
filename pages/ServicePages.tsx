import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Check, Instagram, MessageCircle } from 'lucide-react';
import { ClosingComposer, type StartChat } from '../components/sections/TextRoz';
import { RozAvatar } from '../components/ui/RozAvatar';
import { Button } from '../components/ui/Button';
import { CHAT_RETAINER, RETAINER, startChat } from '../components/variants/shared';
import {
  CHECKIN_ASK, CHECKIN_PLAN, Foot, Questions, SERVICE_NAV, StickyCta, TopBar, eyebrow, h2, lede, section, useImagePref, wrap,
  type Faq,
} from '../components/variants/SiteChrome';
import { srcSetFor } from '../utils/srcSet';
import { cn } from '../utils/cn';

/**
 * The two offers' own pages, for search and answer engines and for anyone sent a link to one offer:
 * /wardrobe-retainer and /event-styling (strategy/landing-pages-and-search.md). They share the home page's frame
 * (components/variants/SiteChrome.tsx) and send every call to action into the same text flow.
 *
 * Each page opens with a short paragraph that says what the offer is, who it's for, where and what it costs, so a
 * search snippet or an AI answer can quote it whole. The facts here must match the home page's pricing cards,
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
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

/** The hero: what it is in one paragraph, the price, the way in, and a photo by the Women / Men switch */
const Hero: React.FC<{
  id: string;
  kicker: string;
  title: string;
  summary: string;
  price: React.ReactNode;
  cta: { label: string; chat: StartChat };
  aside?: React.ReactNode;
  photo: { women: string; men: string; alt: { women: string; men: string }; position?: { women: string; men: string } };
}> = ({ id, kicker, title, summary, price, cta, aside, photo }) => {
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
          <p className="mt-6 max-w-[46ch] text-[19px] leading-[1.55] text-stone-700 md:text-[20px]">{summary}</p>
          <div className="mt-7">{price}</div>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Button size="xl" onClick={() => startChat(cta.chat)}>
              <MessageCircle size={17} aria-hidden /> {cta.label}
            </Button>
            {aside}
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-stone-600">
            <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Every message read by a real stylist</li>
            <li className="inline-flex items-center gap-1.5"><Check size={15} className="text-brand-600" aria-hidden />Nothing to pay until your plan is confirmed</li>
          </ul>
        </div>
        <div className="mt-12 min-w-0 lg:mt-0">
          <img
            src={src}
            srcSet={srcSetFor(src)}
            sizes="(min-width: 1024px) 40vw, 100vw"
            alt={photo.alt[pref]}
            width={1200}
            height={1500}
            {...{ fetchpriority: 'high' }}
            decoding="async"
            className="aspect-[4/5] w-full rounded-[20px] object-cover shadow-[0_24px_48px_-28px_rgba(28,25,23,0.35)]"
            style={{ objectPosition: photo.position?.[pref] ?? 'center' }}
          />
        </div>
      </div>
    </section>
  );
};

/** The facts in one place, as a definition list: the part answer engines lift most often */
const AtAGlance: React.FC<{ facts: [string, string][] }> = ({ facts }) => (
  <section aria-labelledby="glance" className="border-y border-stone-200 bg-white">
    <div className={`${wrap} py-10 md:py-12`}>
      <h2 id="glance" className="sr-only">At a glance</h2>
      <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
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

const Steps: React.FC<{ steps: { title: string; body: string }[] }> = ({ steps }) => (
  <ol className="space-y-7">
    {steps.map((s, i) => (
      <li key={s.title} className="flex gap-5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-300 font-serif text-[1.1rem] font-semibold text-stone-900" aria-hidden>
          {i + 1}
        </span>
        <div>
          <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{s.title}</h3>
          <p className="mt-1.5 max-w-[52ch] text-[16px] leading-[1.6] text-stone-600">{s.body}</p>
        </div>
      </li>
    ))}
  </ol>
);

/** Roz, briefly, with the publications by name: the page's proof that a real, experienced stylist does the work */
const AboutRoz: React.FC = () => (
  <section className={`${section} border-t border-stone-200 bg-sand-50`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
      <div>
        <p className={eyebrow}>Behind Style Forage</p>
        <h2 className={`${h2} mt-4`}>Roz, the stylist.</h2>
      </div>
      <div className="mt-8 md:mt-0">
        <div className="flex items-center gap-4">
          <RozAvatar className="h-16 w-16" />
          <p className="text-[15px] text-stone-600">Roz Costanzo, founder and stylist</p>
        </div>
        <p className="mt-6 max-w-[56ch] font-serif text-[1.25rem] leading-[1.5] text-stone-800">
          Style Forage began as a blog more than a decade ago and grew, season by season, into the service it is today.
          Roz has worked for Sharp Magazine, the Huffington Post and Today’s Parent. She has styled for national
          magazines, written for luxury fashion titles and run PR for lifestyle brands.
        </p>
        <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.6] text-stone-600">
          Now she looks after a small circle of clients: she learns what suits you, remembers what’s coming up, and is
          honest about what works.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-medium text-stone-900">
          <a href="/#behind" className="inline-flex items-center gap-1.5 text-brand-600 underline underline-offset-4 hover:text-brand-700">
            More about Roz <ArrowRight size={15} aria-hidden />
          </a>
          <a href="https://instagram.com/styleforage" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-brand-600 underline underline-offset-4 hover:text-brand-700">
            <Instagram size={15} aria-hidden /> @styleforage
          </a>
        </div>
      </div>
    </div>
  </section>
);

const Closing: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <section className={`${section} border-t border-stone-200 bg-sand-200`}>
    <div className={wrap}>
      <h2 className="max-w-[15ch] font-serif text-[clamp(2.75rem,11vw,5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-stone-900">
        {title}
      </h2>
      <p className={`${lede} mt-5 max-w-[42ch]`}>{body}</p>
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

const textLink = 'inline-flex items-center gap-1.5 text-[15px] font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700';

/* ------------------------------------------------------------------ /wardrobe-retainer */

const RETAINER_FAQS: Faq[] = [
  {
    q: 'How much does a personal stylist on retainer cost?',
    a: `At Style Forage, $${RETAINER.quarter.toLocaleString()} a quarter, about $${RETAINER.monthly} a month, billed each season. Clothing and alterations are separate, and you approve every cost before anything is bought.`,
  },
  {
    q: 'Is there a minimum commitment?',
    a: 'The retainer starts with one quarter, three months. After that it renews each season, and you can cancel any time before the next renewal.',
  },
  {
    q: 'How much of my time does it take?',
    a: 'Very little. A short check-in each month and a quick yes or no on anything suggested. The first few weeks take a bit more while we get to know your wardrobe.',
  },
  {
    q: 'Do I have to buy a lot of new clothes?',
    a: 'No. The retainer starts with what you own and fills only real gaps. A wardrobe where everything works together usually means buying less, not more.',
  },
  {
    q: 'Do you work with clients outside Toronto?',
    a: 'Yes. In Toronto, Roz comes to your home for the closet edit whenever she can. Anywhere else, the retainer runs remotely: a call, photos of your wardrobe, and the same monthly check-ins by text.',
  },
  {
    q: 'Who will I be talking to?',
    a: 'Roz, the stylist behind Style Forage. A small team helps behind the scenes with sourcing, orders and scheduling, but your looks and your questions go to her.',
  },
  {
    q: 'Do you dress men too?',
    a: 'Yes. The retainer works the same way for men and women.',
  },
  {
    q: 'Can I try it first?',
    a: `Yes. Start with Event Styling for one event, $${RETAINER.event}. If you go on retainer within 30 days, the full $${RETAINER.event} counts toward your first quarter.`,
  },
];

const RETAINER_SUMMARY =
  `The Wardrobe Retainer keeps a personal stylist looking after your wardrobe all year. Style Forage edits what you own, ` +
  `plans outfits ahead of what’s on your calendar, and takes care of tailoring, shopping, orders and returns. It’s ` +
  `$${RETAINER.quarter.toLocaleString()} a quarter, in person in Toronto and remotely anywhere else.`;

const RETAINER_INCLUDED = [
  { title: 'A wardrobe built around what you own', body: 'We start with your closet, keep what works and fill only the gaps, so every piece goes with the rest.' },
  { title: 'Outfits planned for your calendar', body: 'A short check-in each month. Tell us what’s ahead and your outfits are planned before the week begins.' },
  { title: 'Tailoring, out of sight', body: 'Hems, fittings and alterations are arranged for you. You just find things fitting better.' },
  { title: 'Shopping without the shopping', body: 'When something new is worth having, we find it, order it and handle any returns. You approve every cost by text first.' },
  { title: 'Discounts passed on', body: 'If a retailer gives us a discount on your purchase, the full discount is yours.' },
  { title: 'Roz, a text away', body: 'Your looks and your questions go to her. A small team handles sourcing, orders and scheduling behind the scenes.' },
];

const RETAINER_STEPS = [
  { title: 'Your first text', body: 'Tell Roz what’s coming up. You’ll hear how she’d approach it before you pay anything.' },
  { title: 'A call, then your closet', body: 'It starts with a call. In Toronto, Roz then comes to your home for a closet edit when she can. Anywhere else, you share photos of your wardrobe.' },
  { title: 'A check-in each month', body: 'Send a note about the next 60 to 90 days: a board meeting, an offsite, a wedding, a trip.' },
  { title: 'Outfits before you need them', body: 'Each plan arrives ahead of time, built mostly from what you own.' },
  { title: 'Everything else, handled', body: 'Tailoring, orders and returns happen in the background, with every cost approved by you.' },
];

/** The home page's check-in exchange, still: a client's note and the plan Roz sends back */
const SampleCheckIn: React.FC = () => (
  <figure className="rounded-[20px] border border-stone-200 bg-white p-5 shadow-sm md:p-7">
    <div className="flex justify-end">
      <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-[14px] leading-snug text-white">{CHECKIN_ASK}</p>
    </div>
    <div className="mt-4 flex items-center gap-3 border-b border-stone-100 pb-4">
      <RozAvatar />
      <p className="text-[14px] text-stone-700">Here’s the plan. Everything’s ready before each date.</p>
    </div>
    <ul className="mt-2 divide-y divide-stone-100">
      {CHECKIN_PLAN.map((p) => (
        <li key={p.what} className="grid grid-cols-[4.75rem_1fr] gap-3 py-3 text-[14px]">
          <span className="font-semibold text-stone-500">{p.when}</span>
          <span><span className="font-semibold text-stone-900">{p.what}.</span> <span className="text-stone-600">{p.note}</span></span>
        </li>
      ))}
    </ul>
    <figcaption className="mt-3 text-center text-[12px] text-stone-500">A sample check-in, for illustration.</figcaption>
  </figure>
);

export const WardrobeRetainer: React.FC = () => {
  useOpenAtTop();
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Head
        path="/wardrobe-retainer"
        title="Personal Stylist on Retainer in Toronto | Style Forage"
        shareTitle="The Wardrobe Retainer | Style Forage"
        description={`Keep a personal stylist on retainer. Style Forage plans your outfits around your calendar and handles tailoring, shopping and returns. $${RETAINER.quarter.toLocaleString()} a quarter.`}
        name="The Wardrobe Retainer"
        faqs={RETAINER_FAQS}
        schema={{
          '@type': 'Service',
          name: 'The Wardrobe Retainer',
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
        kicker="Personal stylist on retainer · Toronto & remote"
        title="The Wardrobe Retainer"
        summary={RETAINER_SUMMARY}
        price={
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-serif text-[2.75rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
            <span className="text-[15px] text-stone-500">a quarter · about ${RETAINER.monthly} a month</span>
          </p>
        }
        cta={{ label: 'Ask about a retainer', chat: CHAT_RETAINER.retainer }}
        aside={<a href="/event-styling" className={textLink}>Or start with one event <ArrowRight size={15} aria-hidden /></a>}
        photo={{
          women: '/images/morning-women.webp',
          men: '/images/morning-men.webp',
          alt: { women: 'A client at home in the morning, dressed and ready, checking her phone', men: 'A client at home in the morning, dressed and ready, checking his phone' },
          position: { women: '76% 35%', men: '68% 40%' },
        }}
      />
      <AtAGlance
        facts={[
          ['Price', `$${RETAINER.quarter.toLocaleString()} a quarter, about $${RETAINER.monthly} a month`],
          ['Term', 'One quarter to start, then season by season'],
          ['Where', 'In person in Toronto, remotely anywhere else'],
          ['For', 'Men and women with full calendars'],
          ['Clothing', 'Separate, and you approve every cost'],
        ]}
      />

      <section className={`${section} bg-sand-50`}>
        <div className={`${wrap} md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16`}>
          <div>
            <p className={eyebrow}>Who it’s for</p>
            <h2 className={`${h2} mt-4 max-w-[12ch]`}>For days that are already spoken for.</h2>
          </div>
          <div className="mt-8 space-y-4 md:mt-2">
            <p className={`${lede} max-w-[52ch]`}>
              Client meetings, long shifts, travel, a full calendar at home. You’d rather not spend a Sunday in a fitting
              room or an evening on returns. You already pay people to look after parts of your life, and your wardrobe can
              be one of them.
            </p>
            <p className={`${lede} max-w-[52ch]`}>
              It’s built for people in tech, finance, law, consulting and medicine. The retainer works the same way for men and women.
            </p>
          </div>
        </div>
      </section>

      <section className={`${section} border-t border-stone-200 bg-white`}>
        <div className={wrap}>
          <p className={eyebrow}>What’s included</p>
          <h2 className={`${h2} mt-4 max-w-[16ch]`}>Your wardrobe, looked after every season.</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {RETAINER_INCLUDED.map((r) => (
              <li key={r.title} className="border-t border-stone-200 pt-5">
                <h3 className="font-serif text-[1.4rem] font-semibold leading-tight text-stone-900">{r.title}</h3>
                <p className="mt-2 text-[16px] leading-[1.6] text-stone-600">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="how" className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-200`}>
        <div className={`${wrap} lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-start lg:gap-20`}>
          <div>
            <p className={eyebrow}>How a season works</p>
            <h2 className={`${h2} mt-4 max-w-[14ch]`}>A note each month. The rest is handled.</h2>
            <div className="mt-12"><Steps steps={RETAINER_STEPS} /></div>
          </div>
          <div className="mt-14 lg:sticky lg:top-28 lg:mt-24"><SampleCheckIn /></div>
        </div>
      </section>

      <section id="price" data-variant-pricing className={`${section} scroll-mt-4 border-t border-stone-200 bg-sand-50`}>
        <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16`}>
          <div>
            <p className={eyebrow}>Price</p>
            <h2 className={`${h2} mt-4`}>One fee each season.</h2>
            <p className={`${lede} mt-5 max-w-[40ch]`}>
              The retainer starts with one quarter. After that it renews each season, and you can cancel any time before the next renewal.
            </p>
          </div>
          <article className="mt-10 rounded-[20px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-6 shadow-xl md:mt-0 md:p-10">
            <h3 className="font-serif text-[1.9rem] font-semibold leading-tight">The Wardrobe Retainer</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.quarter.toLocaleString()}</span>
              <span className="text-[15px] text-stone-500">a quarter</span>
            </p>
            <p className="mt-2 text-[14px] text-stone-500">That’s about ${RETAINER.monthly} a month, billed each season.</p>
            <Ticks
              tone="gold"
              className="mt-8 border-t border-stone-200 pt-6 text-[15px]"
              items={[
                'Clothing and alterations are separate, and you approve every cost first',
                'Any retailer discount we get on your purchases is passed on in full',
                'One quarter to start, then cancel any time before renewal',
              ]}
            />
            <p className="mt-8 rounded-xl border border-stone-200 bg-white p-4 text-[14px] leading-[1.55] text-stone-600">
              <span className="block font-semibold text-stone-900">Founding clients</span>
              The first clients help shape how Style Forage grows, and keep their starting rate for as long as they stay.
            </p>
            <Button size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.retainer)} className="mt-8">
              <MessageCircle size={17} aria-hidden /> Ask about a retainer
            </Button>
            <p className="mt-6 text-[14px] leading-[1.55] text-stone-600">
              Not ready for a season? Start with <a href="/event-styling" className="font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700">Event Styling</a> for
              ${RETAINER.event}. Go on retainer within 30 days and the full ${RETAINER.event} counts toward your first quarter.
            </p>
          </article>
        </div>
      </section>

      <AboutRoz />
      <Questions faqs={RETAINER_FAQS} className="border-t border-stone-200 bg-white" />
      <Closing title="What’s coming up for you?" body="Tell Style Forage. You’ll hear how we’d approach it before you pay anything." />
      <Foot />
      <StickyCta heroId="retainer-hero" />
    </div>
  );
};

/* ------------------------------------------------------------------ /event-styling */

const EVENT_FAQS: Faq[] = [
  {
    q: 'How much does a stylist for one event cost?',
    a: `Event Styling with Style Forage is $${RETAINER.event} for one event. Clothing and alterations are extra, and you approve each cost first.`,
  },
  {
    q: 'How quickly will I get my outfits?',
    a: 'Within 24 to 48 hours, depending on the event and how much it involves. Text at least two days ahead, and earlier if something may need to be ordered or altered.',
  },
  {
    q: 'How many outfits do I get?',
    a: 'One to three, depending on the event. A dinner may need one look; a wedding weekend or a conference may need three.',
  },
  {
    q: 'Do I have to buy something new?',
    a: 'No. Your outfits are built mostly from what you own. New pieces are suggested only for real gaps, each with its price, and only bought with your approval.',
  },
  {
    q: 'Can you help if I’m not in Toronto?',
    a: 'Yes. Event Styling is done online, so it works wherever you are.',
  },
  {
    q: 'Do you style men?',
    a: 'Yes. Event Styling works the same way for men and women.',
  },
  {
    q: 'What if I need help with more than one event?',
    a: `The Wardrobe Retainer covers everything on your calendar for $${RETAINER.quarter.toLocaleString()} a quarter. If you join within 30 days, your $${RETAINER.event} counts in full toward your first quarter.`,
  },
];

const EVENT_SUMMARY =
  `Event Styling gets you ready for one date that matters: a wedding, an interview, a talk or a dinner. Roz puts together ` +
  `one to three outfits, mostly from what you already own, suggests pieces for any gaps and handles orders, returns and ` +
  `alterations. It’s $${RETAINER.event} for one event, online, ready in 24 to 48 hours.`;

const OCCASIONS = [
  { title: 'Weddings', body: 'As a guest or in the wedding party, from the ceremony to the after-party.' },
  { title: 'Interviews and new roles', body: 'A pitch, a panel interview, or your first week somewhere new.' },
  { title: 'Talks and panels', body: 'On stage, on camera or on a conference badge.' },
  { title: 'Galas and awards', body: 'Black tie, cocktail, or the dress code nobody can quite explain.' },
  { title: 'Client dinners', body: 'Straight from the office, with one easy swap.' },
  { title: 'Photo shoots', body: 'Headshots, a company page, a profile that needs updating.' },
];

const EVENT_STEPS = [
  { title: 'Text Roz about the event', body: 'What it is, when and where, the dress code and how you’d like to come across.' },
  { title: 'Show her what you have', body: 'Share a few photos of what you own, or talk it through on a quick call, so she builds from your wardrobe.' },
  { title: 'Get your outfits', body: 'One to three looks within 24 to 48 hours, with anything missing priced for your approval.' },
  { title: 'Wear it', body: 'Anything ordered, returned or altered is handled for you.' },
];

export const EventStyling: React.FC = () => {
  useOpenAtTop();
  return (
    <div className="bg-sand-50 font-sans text-stone-900 antialiased">
      <Head
        path="/event-styling"
        title="Event Styling: A Stylist for One Event | Style Forage"
        shareTitle="Event Styling | Style Forage"
        description={`One to three outfits for a wedding, interview, talk or dinner, built mostly from what you own and ready in 24 to 48 hours. Online, $${RETAINER.event}.`}
        name="Event Styling"
        faqs={EVENT_FAQS}
        schema={{
          '@type': 'Service',
          name: 'Event Styling',
          serviceType: 'Online personal styling for an event',
          description: EVENT_SUMMARY,
          areaServed: 'Worldwide',
          availableChannel: { '@type': 'ServiceChannel', name: 'Online, by text', serviceUrl: `${SITE}/event-styling` },
          offers: { '@type': 'Offer', price: RETAINER.event, priceCurrency: 'CAD' },
        }}
      />
      <Hero
        id="event-hero"
        kicker="Online styling for one event · anywhere"
        title="Event Styling"
        summary={EVENT_SUMMARY}
        price={
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-serif text-[2.75rem] font-semibold leading-none">${RETAINER.event}</span>
            <span className="text-[15px] text-stone-500">one event · ready in 24 to 48 hours</span>
          </p>
        }
        cta={{ label: 'Start with one event', chat: CHAT_RETAINER.event }}
        aside={<a href="/wardrobe-retainer" className={textLink}>Or keep Roz on retainer <ArrowRight size={15} aria-hidden /></a>}
        photo={{
          women: '/images/keynote/outfit.webp',
          men: '/images/keynote/outfit-mens.webp',
          alt: { women: 'A speaker on stage in a tailored ivory blazer', men: 'A speaker at an event in a camel blazer' },
          position: { women: '60% 15%', men: '45% 30%' },
        }}
      />
      <AtAGlance
        facts={[
          ['Price', `$${RETAINER.event} for one event`],
          ['You get', 'One to three outfits, depending on the event'],
          ['Ready in', '24 to 48 hours, depending on the event'],
          ['Where', 'Online, wherever you are'],
          ['Clothing', 'Separate, and you approve every cost'],
        ]}
      />

      <section className={`${section} bg-sand-50`}>
        <div className={wrap}>
          <p className={eyebrow}>Good for</p>
          <h2 className={`${h2} mt-4 max-w-[16ch]`}>The dates you want to get right.</h2>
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
            <h2 className={`${h2} mt-4 max-w-[14ch]`}>From one text to a finished look.</h2>
            <div className="mt-12"><Steps steps={EVENT_STEPS} /></div>
          </div>
          <article id="price" data-variant-pricing className="mt-14 scroll-mt-24 rounded-[20px] border border-stone-200 bg-white p-6 md:p-10 lg:sticky lg:top-28 lg:mt-24">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-stone-500">Price</p>
            <h3 className="mt-3 font-serif text-[1.9rem] font-semibold leading-tight text-stone-900">Event Styling</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-[3.25rem] font-semibold leading-none">${RETAINER.event}</span>
              <span className="text-[15px] text-stone-500">one event</span>
            </p>
            <Ticks
              className="mt-8 border-t border-stone-200 pt-6 text-[15px]"
              items={[
                'One to three outfits, built mostly from what you own',
                'Options for any gaps, priced for your approval',
                'Orders, returns and alterations handled',
                'Ready in 24 to 48 hours',
              ]}
            />
            <Button variant="brand-outline" size="xl" fullWidth onClick={() => startChat(CHAT_RETAINER.event)} className="mt-8">
              Start with one event
            </Button>
            <p className="mt-6 text-[14px] leading-[1.55] text-stone-600">
              Clothing and alterations are separate. Want this for everything on your calendar? The{' '}
              <a href="/wardrobe-retainer" className="font-medium text-brand-600 underline underline-offset-4 hover:text-brand-700">Wardrobe Retainer</a> is
              ${RETAINER.quarter.toLocaleString()} a quarter, and your ${RETAINER.event} counts toward it if you join within 30 days.
            </p>
          </article>
        </div>
      </section>

      <AboutRoz />
      <Questions faqs={EVENT_FAQS} className="border-t border-stone-200 bg-white" />
      <Closing title="What’s the occasion?" body="Tell Roz about it. You’ll hear how she’d approach it before you pay anything." />
      <Foot />
      <StickyCta heroId="event-hero" />
    </div>
  );
};
