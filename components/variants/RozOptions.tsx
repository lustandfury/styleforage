import React from 'react';
import { Check } from 'lucide-react';

/**
 * Options for /d's "Roz" section, to choose between. Pick one on the page with ?roz=a|b|c|d
 * (no parameter shows the current version). Delete the losers once one is chosen.
 */

const wrap = 'mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10';
const section = 'py-20 md:py-28';
const eyebrow = 'text-[12px] font-semibold uppercase tracking-[0.16em] text-sage-600';
const h2 = 'font-serif font-semibold text-[2.5rem] leading-[1.04] tracking-[-0.01em] text-stone-900 md:text-[3.75rem]';
const lede = 'text-[17px] leading-[1.6] text-stone-600 md:text-lg';
const gold = 'text-[#9a7228]';

const Portrait: React.FC<{ src?: string; className?: string }> = ({ src = '/images/roz.webp', className = '' }) => (
  <div className={`overflow-hidden rounded-[20px] bg-stone-100 ${className}`}>
    <img src={src} alt="Roz, founder of Style Forage." className="h-full w-full object-cover" loading="lazy" />
  </div>
);

const BIO =
  'Roz styled for national magazines, wrote for luxury fashion titles and ran PR for lifestyle brands. Today she looks after a small circle of clients.';

/** A · Who does what: a clear split between Roz's judgment and the assistants' legwork. */
export const RozSplit: React.FC = () => (
  <section className={`${section} border-t border-stone-200`}>
    <div className={wrap}>
      <div className="md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-end md:gap-16">
        <div>
          <p className={eyebrow}>Your stylist</p>
          <h2 className={`${h2} mt-4`}>Roz has the eye. Her team does the running.</h2>
        </div>
        <p className={`${lede} mt-6 md:mt-0`}>{BIO} Her AI assistants take on the searching and the scheduling, so her time goes to you.</p>
      </div>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-2">
        <div className="flex gap-5 rounded-[20px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-6 md:p-8">
          <Portrait className="h-28 w-24 shrink-0 md:h-36 md:w-28" />
          <div>
            <h3 className="font-serif text-[1.6rem] font-semibold leading-tight">Roz decides</h3>
            <ul className="mt-4 space-y-2.5 text-[15px] text-stone-700">
              {['What suits you, and what doesn’t', 'Every piece before it reaches you', 'Fit, finish and the final say'].map((t) => (
                <li key={t} className="flex gap-2.5"><Check size={17} className={`mt-0.5 shrink-0 ${gold}`} aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-[20px] border border-stone-200 bg-white p-6 md:p-8">
          <h3 className="font-serif text-[1.6rem] font-semibold leading-tight">Her assistants handle</h3>
          <dl className="mt-4 divide-y divide-stone-200 text-[15px]">
            {[
              ['Searching', 'Dozens of stores, in your sizes, checked for stock'],
              ['Remembering', 'Every date you mention, flagged weeks ahead'],
              ['Arranging', 'Orders, returns and tailor drop-offs'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4 py-2.5">
                <dt className="w-28 shrink-0 font-semibold text-stone-900">{k}</dt>
                <dd className="text-stone-600">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  </section>
);

/** B · One request, followed through: the AI shown as steps in a single job, with Roz at the decision. */
export const RozFlow: React.FC = () => {
  const steps = [
    { who: 'You', what: 'Mention a wedding in June.', roz: false },
    { who: 'Assistant', what: 'Logs the date and dress code, and sets a reminder for May.', roz: false },
    { who: 'Assistant', what: 'Shortlists options in your sizes from a dozen stores.', roz: false },
    { who: 'Roz', what: 'Picks the one. Pairs it with what you own.', roz: true },
    { who: 'Assistant', what: 'Orders it and books the tailor.', roz: false },
    { who: 'You', what: 'Get dressed.', roz: false },
  ];
  return (
    <section className={`${section} border-t border-stone-200`}>
      <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16`}>
        <div>
          <p className={eyebrow}>Your stylist</p>
          <h2 className={`${h2} mt-4`}>Someone who knows your style.</h2>
          <p className={`${lede} mt-6`}>{BIO}</p>
          <Portrait className="mt-8 aspect-[16/10] [&>img]:object-[50%_25%]" />
        </div>
        <div className="mt-12 md:mt-0 md:pt-4">
          <p className="text-[15px] font-semibold text-stone-900">How one request gets done</p>
          <p className="mt-1 text-[15px] text-stone-600">AI assistants do the legwork. The call that matters is Roz’s.</p>
          <ol className="relative mt-8 space-y-0">
            {steps.map((s, i) => (
              <li key={i} className="relative flex gap-5 pb-7 last:pb-0">
                {i < steps.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-stone-200" aria-hidden />}
                <span
                  className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                    s.roz ? 'bg-stone-900 text-white ring-4 ring-[#e9dcc3]' : 'border border-stone-300 bg-white text-stone-500'
                  }`}
                >
                  {s.roz ? <img src="/images/roz-avatar.jpg" alt="" className="h-full w-full rounded-full object-cover" /> : i + 1}
                </span>
                <div className={s.roz ? 'rounded-2xl border border-[#e9dcc3] bg-[#fbf8f2] px-4 py-3 -mt-1.5' : ''}>
                  <p className={`text-[12px] font-semibold uppercase tracking-[0.12em] ${s.roz ? gold : 'text-stone-400'}`}>{s.who}</p>
                  <p className={`mt-0.5 ${s.roz ? 'font-serif text-[1.35rem] font-semibold leading-snug text-stone-900' : 'text-[16px] text-stone-700'}`}>{s.what}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

/** C · Just Roz: no AI cast at all. Credentials up front; the tools get one quiet line. */
export const RozPure: React.FC = () => (
  <section className={`${section} border-t border-stone-200`}>
    <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16`}>
      <Portrait className="mx-auto aspect-[4/5] max-w-[340px] md:max-w-none" />
      <div className="mt-10 md:mt-0">
        <p className={eyebrow}>Your stylist</p>
        <h2 className={`${h2} mt-4`}>One stylist. Yours.</h2>
        <p className={`${lede} mt-6 max-w-[48ch]`}>
          Roz learns what suits you, keeps track of what’s coming, and tells you honestly what works. You deal with her and
          only her, from the first message on.
        </p>
        <dl className="mt-10 grid gap-6 border-t border-stone-200 pt-8 sm:grid-cols-3">
          {[
            ['Magazines', 'Styled shoots for national titles'],
            ['Luxury press', 'Wrote on fashion for luxury titles'],
            ['Brands', 'Ran PR for lifestyle labels'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-serif text-[1.4rem] font-semibold text-stone-900">{k}</dt>
              <dd className="mt-1 text-[14px] leading-snug text-stone-600">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[14px] text-stone-500">
          Behind the scenes, AI tools do the searching and scheduling, so more of Roz’s hours go to you.
        </p>
      </div>
    </div>
  </section>
);

/** D · Roz's desk: a product-style card of this week's work, the assistants' drafts waiting on Roz's sign-off. */
export const RozDesk: React.FC = () => {
  const rows = [
    { task: 'Three dresses for the June wedding', by: 'Found by her assistant', state: 'Roz chose one' },
    { task: 'Board meeting on the 14th', by: 'Flagged three weeks out', state: 'Look planned' },
    { task: 'Navy trousers, take up 2 cm', by: 'Tailor booked', state: 'Ready Tuesday' },
    { task: 'Knit for the cottage weekend', by: 'Two options in your size', state: 'Waiting on Roz' },
  ];
  return (
    <section className={`${section} border-t border-stone-200`}>
      <div className={`${wrap} md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16`}>
        <div>
          <p className={eyebrow}>Your stylist</p>
          <h2 className={`${h2} mt-4`}>Someone who knows your style.</h2>
          <p className={`${lede} mt-6`}>{BIO}</p>
          <p className={`${lede} mt-4`}>AI assistants keep the list moving. Nothing reaches you until Roz has looked at it.</p>
        </div>
        <div className="mt-12 rounded-[22px] border border-stone-200 bg-gradient-to-b from-white to-[#f3f5f7] p-5 shadow-[0_30px_60px_-35px_rgba(28,25,23,0.35)] md:mt-0 md:p-7">
          <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
            <img src="/images/roz-avatar.jpg" alt="" className="h-10 w-10 rounded-full object-cover" />
            <div>
              <p className="text-[15px] font-semibold text-stone-900">Your wardrobe · this week</p>
              <p className="text-[13px] text-stone-500">Kept by Roz and her assistants</p>
            </div>
          </div>
          <ul className="divide-y divide-stone-200">
            {rows.map((r) => {
              const waiting = r.state.startsWith('Waiting');
              return (
                <li key={r.task} className="flex items-center gap-4 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-stone-900">{r.task}</p>
                    <p className="mt-0.5 text-[13px] text-stone-500">{r.by}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold ${
                      waiting ? 'border border-stone-300 text-stone-500' : 'bg-[#f4ecdc] text-[#7d5a1c]'
                    }`}
                  >
                    {r.state}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export const ROZ_OPTIONS = { a: RozSplit, b: RozFlow, c: RozPure, d: RozDesk } as const;
export type RozOption = keyof typeof ROZ_OPTIONS;
