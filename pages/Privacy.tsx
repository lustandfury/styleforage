import React from 'react';
import { Helmet } from 'react-helmet-async';
import { ClosingComposer } from '../components/sections/TextRoz';
import { Foot, SERVICE_NAV, TopBar, eyebrow, lede, wrap } from '../components/variants/SiteChrome';

const TITLE = 'Privacy | Style Forage';
const DESCRIPTION = 'What Style Forage keeps about you, what it’s for, who sees it, and how to have it deleted.';
/** Change this with the words below, and keep them true: say only what happens today (docs/writing-style.md) */
const UPDATED = 'December 29, 2026';

const link = 'link-thread link-thread-rest font-medium text-brand-700 hover:text-brand-800';

/** Kept short on purpose while the business is new. Photos come first, since they're what people ask about */
const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Photos of your closet',
    body: (
      <>
        <p>With Evergreen, a photographer captures your closet. With one event, Roz takes notes and screenshots on the video call.</p>
        <p>We use both to plan what you wear. Only you, Roz and the people working on your wardrobe can see them, and we don’t use them in marketing unless you’ve said yes in writing. Ask any time and we’ll delete them.</p>
      </>
    ),
  },
  {
    title: 'What we keep',
    body: (
      <ul className="list-disc space-y-2 pl-5 marker:text-stone-400">
        <li>When you text us: your number, your name and the conversation. If you ask us from the website to text you, also when you agreed to it and your internet (IP) address.</li>
        <li>When you use the contact form: what you put in it.</li>
        <li>When you become a client: your sizes, what you like and don’t, Roz’s notes, your pictures, and the calendar you connect, or the one we build with your key events if yours is confidential.</li>
        <li>When you pay: a record of the payment. Stripe takes your card details, and we never see the full number.</li>
        <li>When you visit the site: Google Analytics uses cookies to count visits. If you tap to text us, we also save what you typed or chose, how you found us, and whether you’re on a phone or a computer.</li>
      </ul>
    ),
  },
  {
    title: 'What it’s for',
    body: (
      <>
        <p>Planning what you wear, replying to you, and running Style Forage. We don’t sell it.</p>
        <p>AI helps write our texts, find clothes and turn closet photos into clean pictures. Roz makes the decisions.</p>
      </>
    ),
  },
  {
    title: 'Who else handles it',
    body: (
      <p>The companies we use for hosting, texting, payments, website statistics and AI, so they can do that work for us. Some of them store information outside Canada, including in the United States.</p>
    ),
  },
  {
    title: 'Seeing it, fixing it or deleting it',
    body: (
      <>
        <p>
          <a href="#ask" className={link}>Text Roz</a> or <a href="/contact/" className={link}>send a note</a> any time, and we’ll show you what we have, correct it or delete it. We may have to keep payment records for tax, and the companies that carry our texts may keep their own copies for a while.
        </p>
        <p>Otherwise we keep your information while we’re working together or in touch, and for as long after that as we need it.</p>
      </>
    ),
  },
  {
    title: 'Questions and changes',
    body: <p>Roz looks after privacy at Style Forage, so questions go to her. We’re new, and this page will change as we learn. The date at the top says when it last changed.</p>,
  },
];

export const Privacy: React.FC = () => (
  <div className="bg-white font-sans text-stone-900 antialiased">
    <Helmet>
      <title>{TITLE}</title>
      <meta name="description" content={DESCRIPTION} />
      <link rel="canonical" href="https://styleforage.com/privacy/" />
      <meta property="og:url" content="https://styleforage.com/privacy/" />
      <meta property="og:title" content={TITLE} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta name="twitter:url" content="https://styleforage.com/privacy/" />
      <meta name="twitter:title" content={TITLE} />
      <meta name="twitter:description" content={DESCRIPTION} />
    </Helmet>
    <TopBar nav={SERVICE_NAV} />
    <article className="pb-20 pt-28 md:pb-28 md:pt-36">
      <div className={wrap}>
        <p className={eyebrow}>Privacy</p>
        <h1 className="mt-4 font-serif text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.01em] text-stone-900 md:text-[4.5rem]">
          What we keep, and{'\u00a0'}why.
        </h1>
        <p className={`${lede} mt-6 max-w-[48ch] text-pretty`}>To plan what you wear, Roz has to know you. Here’s what we keep about you, who sees it, and how to have it deleted.</p>
        <p className="mt-4 text-[14px] text-stone-600">Updated {UPDATED}</p>
        <div className="mt-12 divide-y divide-stone-200 border-t border-stone-200 md:mt-16">
          {SECTIONS.map(({ title, body }) => (
            <section key={title} className="gap-x-16 py-8 md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:py-10">
              <h2 className="text-balance font-serif text-[1.65rem] font-semibold leading-tight text-stone-900">{title}</h2>
              <div className="mt-3 max-w-[62ch] space-y-3 text-pretty text-[16px] leading-[1.6] text-stone-700 md:mt-0.5">{body}</div>
            </section>
          ))}
        </div>
      </div>
    </article>
    {/* The text box the menu's "Text Style Forage" opens, as on every other page; here it's also how to ask */}
    <section id="ask" className="scroll-mt-24 border-t border-stone-200 bg-sand-200 py-16 md:py-24">
      <div className={wrap}>
        <h2 className="font-serif text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-stone-900 md:text-[3rem]">Ask Roz.</h2>
        <p className={`${lede} mt-4 max-w-[44ch]`}>About your information, or about what’s coming up.</p>
        <div className="mt-8"><ClosingComposer buttonLabel="Text Style Forage" /></div>
      </div>
    </section>
    <Foot />
  </div>
);
