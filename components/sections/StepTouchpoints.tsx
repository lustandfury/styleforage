import React from 'react';
import { Check, Link2 } from 'lucide-react';

/**
 * Inside each "What to expect" card, under the step text: a small piece of the real experience at that step.
 * 1 the first chat, 2 a text when something comes up, 3 the lookbook link.
 * Always a white iPhone Messages look, whatever the visitor's look: the client's texts in iMessage blue,
 * Roz's in Messages grey. So these use fixed hex colours, never the stone / white / sage scales the looks
 * re-dress (and not #e9e9eb, which the editorial look darkens for the hero phone).
 */
const ios: React.CSSProperties = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Inter, sans-serif',
  colorScheme: 'light',
};
const surface = 'rounded-[18px] bg-[#FFFFFF] text-[#000000] ring-1 ring-black/[0.07] shadow-[0_14px_32px_-24px_rgba(28,25,23,0.4)]';
const label = 'mb-2 pl-1 text-[10.5px] font-medium uppercase tracking-[0.16em] text-stone-400';
const inBubble = 'self-start max-w-[82%] rounded-[18px] rounded-bl-[6px] bg-[#E9E9EA] px-3 py-1.5 text-[#000000]';
const outBubble = 'self-end max-w-[82%] rounded-[18px] rounded-br-[6px] bg-[#0A84FF] px-3 py-1.5 text-[#FFFFFF]';
const meta = 'text-[11px] text-[#8E8E93]';

const Avatar: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <img src="/images/roz-avatar.jpg" alt="" width={size} height={size} style={{ width: size, height: size }} className="rounded-full object-cover shrink-0" />
);

/** A Messages header: Roz's photo and name, centred like iOS */
const ThreadHeader: React.FC = () => (
  <div className="flex flex-col items-center gap-0.5 pb-2.5 mb-2.5 border-b border-[#E5E5EA]">
    <Avatar size={28} />
    <span className="text-[11px] text-[#000000]">Roz</span>
  </div>
);

/** Step 1: getting to know you, in a text thread */
const FirstChat: React.FC = () => (
  <div>
    <p className={label}>The first chat</p>
    <div className={`${surface} p-3`} style={ios}>
      <ThreadHeader />
      <p className={`${meta} text-center mb-1.5`}>Today 10:14 AM</p>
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
    <div className={`${surface} p-3`} style={ios}>
      <ThreadHeader />
      <div className="flex flex-col gap-1.5 text-[13px] leading-snug">
        <p className={`${meta} text-center`}>Today 9:41 AM</p>
        <p className={outBubble}>Keynote on the 12th. Sharp, not stiff.</p>
        <p className={`${meta} text-center mt-1`}>9:52 AM</p>
        <p className={inBubble}>On it. You already own the jacket. Looks to you by Thursday.</p>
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
    <div className={`${surface} p-3`} style={ios}>
      <div className="flex items-center gap-2 mb-2.5">
        <span className="grid place-items-center w-6 h-6 rounded-full bg-[#E5F0FF] text-[#0A84FF] shrink-0">
          <Link2 className="w-3.5 h-3.5" aria-hidden />
        </span>
        <span className="text-[13px] font-medium text-[#000000]">Your keynote look</span>
        <span className={`ml-auto ${meta}`}>3 pieces</span>
      </div>
      <ul className="grid grid-cols-3 gap-1.5">
        {PIECES.map((p) => (
          <li key={p.name} className="relative">
            <img src={p.img} alt="" width={120} height={120} loading="lazy" className="w-full aspect-square object-cover rounded-lg bg-[#F2F2F7]" />
            {p.yours && (
              <span className="absolute left-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-[#FFFFFF]/90 px-1.5 py-0.5 text-[9.5px] font-medium text-[#1C1C1E]">
                <Check className="w-2.5 h-2.5" strokeWidth={3} aria-hidden /> Yours
              </span>
            )}
            <span className="mt-1 block truncate text-[11px] text-[#8E8E93]">{p.name}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 flex gap-1.5 text-[12px]">
        <span className="flex-1 text-center rounded-full bg-[#0A84FF] text-[#FFFFFF] py-1.5 font-medium">Order 2 pieces</span>
        <span className="flex-1 text-center rounded-full bg-[#F2F2F7] text-[#0A84FF] py-1.5">Swap the shoes</span>
      </div>
    </div>
  </div>
);

export const STEP_TOUCHPOINTS = [FirstChat, OneText, Lookbook];
