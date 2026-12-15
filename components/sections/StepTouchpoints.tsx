import React from 'react';
import { Check, Link2 } from 'lucide-react';

/**
 * Inside each "What to expect" card, under the step text: a small piece of the real experience at that step.
 * 1 the first chat, 2 a text when something comes up, 3 the lookbook link. Colours come from the
 * stone / white / sage scales so they follow the visitor's look (bg-white/85 and bg-stone-100/70, not bg-white or bg-stone-50,
 * keep the living room's sticker outline off them).
 */
const surface = 'rounded-2xl bg-white/85 ring-1 ring-black/[0.05] shadow-[0_14px_32px_-24px_rgba(28,25,23,0.4)]';
const label = 'mb-2 pl-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-stone-400';
const inBubble = 'self-start max-w-[85%] rounded-2xl rounded-bl-md bg-stone-100 px-3 py-1.5 text-stone-800';
const outBubble = 'self-end max-w-[85%] rounded-2xl rounded-br-md bg-stone-900 px-3 py-1.5 text-white';

const Avatar: React.FC = () => (
  <img src="/images/roz-avatar.jpg" alt="" width={24} height={24} className="w-6 h-6 rounded-full object-cover shrink-0" />
);

/** Step 1: getting to know you, in a text thread */
const FirstChat: React.FC = () => (
  <div>
    <p className={label}>The first chat</p>
    <div className={`${surface} p-3`}>
      <div className="flex items-center gap-2 pb-2.5 mb-2.5 border-b border-stone-100">
        <Avatar />
        <span className="text-[13px] font-medium text-stone-900">Roz</span>
        <span className="ml-auto text-[11px] text-stone-400">Today</span>
      </div>
      <div className="flex flex-col gap-1.5 text-[13px] leading-snug">
        <p className={inBubble}>What's coming up for you this year?</p>
        <p className={outBubble}>Board offsite in March, my sister's wedding in June.</p>
        <p className={inBubble}>Perfect. Your sizes next, then I'll start your plan.</p>
      </div>
    </div>
  </div>
);

/** Step 2: one text, answered */
const OneText: React.FC = () => (
  <div>
    <p className={label}>When something comes up</p>
    <div className={`${surface} p-3 flex flex-col gap-2`}>
      <div className="rounded-xl bg-stone-100/70 px-3 py-2 text-[13px] leading-snug">
        <span className="flex items-center justify-between text-[11px] text-stone-400">
          <span className="uppercase tracking-wide">You</span>
          <span>9:41 AM</span>
        </span>
        <span className="text-stone-800">Keynote on the 12th. Sharp, not stiff.</span>
      </div>
      <div className="flex items-start gap-2 rounded-xl bg-stone-100/70 px-3 py-2 text-[13px] leading-snug">
        <Avatar />
        <span className="flex-1">
          <span className="flex items-center justify-between text-[11px] text-stone-400">
            <span className="uppercase tracking-wide">Roz</span>
            <span>9:52 AM</span>
          </span>
          <span className="text-stone-800">On it. You already own the jacket. Looks to you by Thursday.</span>
        </span>
      </div>
    </div>
  </div>
);

/** Step 3: the lookbook link, ready to order from */
const P = '/images/hero-items';
const PIECES = [
  { img: `${P}/black-sheath-dress.webp`, name: 'Sheath dress', yours: false },
  { img: `${P}/camel-coat.webp`, name: 'Camel coat', yours: true },
  { img: `${P}/block-heels.webp`, name: 'Block heels', yours: false },
];
const Lookbook: React.FC = () => (
  <div>
    <p className={label}>Your lookbook</p>
    <div className={`${surface} p-3`}>
      <div className="flex items-center gap-2 mb-2.5">
        <span className="grid place-items-center w-6 h-6 rounded-full bg-sage-100 text-sage-700 shrink-0">
          <Link2 className="w-3.5 h-3.5" aria-hidden />
        </span>
        <span className="text-[13px] font-medium text-stone-900">Your keynote look</span>
        <span className="ml-auto text-[11px] text-stone-400">3 pieces</span>
      </div>
      <ul className="grid grid-cols-3 gap-1.5">
        {PIECES.map((p) => (
          <li key={p.name} className="relative">
            <img src={p.img} alt="" width={120} height={120} loading="lazy" className="w-full aspect-square object-cover rounded-lg bg-stone-100" />
            {p.yours && (
              <span className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-white/85 px-1.5 py-0.5 text-[9.5px] font-medium text-stone-700">
                <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden /> Yours
              </span>
            )}
            <span className="mt-1 block truncate text-[11px] text-stone-500">{p.name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 flex gap-1.5 text-[12px]">
        <span className="flex-1 text-center rounded-full bg-stone-900 text-white py-1.5 font-medium">Order 2 pieces</span>
        <span className="flex-1 text-center rounded-full bg-stone-100 text-stone-700 py-1.5">Swap the shoes</span>
      </div>
    </div>
  </div>
);

export const STEP_TOUCHPOINTS = [FirstChat, OneText, Lookbook];
