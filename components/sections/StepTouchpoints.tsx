import React, { useEffect, useState } from 'react';
import { keynotePieces } from './KeynotePieces';
import { Link2 } from 'lucide-react';
import { mensKeynotePieces } from '../../data/occasionPieces';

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
const surface = 'rounded-[18px] bg-[#FFFFFF] text-[#000000] ring-1 ring-black/[0.07]';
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

/** Step 1: Roz already sees the calendar and offers help with an upcoming event. */
const FirstChat: React.FC = () => (
  <div>
    <p className={label}>Your calendar, at a glance</p>
    <div className={`${surface} p-3`} style={ios}>
      <ThreadHeader />
      <div className="mb-2.5 rounded-xl bg-[#F2F2F7] px-3 py-2 text-[12px] leading-snug text-[#1C1C1E]">
        <span className="block text-[10px] font-semibold uppercase tracking-wide text-[#8E8E93]">Coming up</span>
        <span className="mt-1 block font-medium">Board offsite</span>
        <span className={meta}>March · Toronto</span>
      </div>
      <p className={`${meta} text-center mb-1.5`}>Today 10:14 AM</p>
      <div className="flex flex-col gap-1.5 text-[13px] leading-snug">
        <p className={inBubble}>I see your board offsite in March. Want me to plan a look around something you already own?</p>
        <p className={outBubble}>Yes, I have a blazer I’d like to wear.</p>
      </div>
    </div>
  </div>
);

/** Step 2: one text, answered */
const OneText: React.FC = () => (
  <div>
    <p className={label}>Your approval</p>
    <div className={`${surface} p-3`} style={ios}>
      <ThreadHeader />
      <div className="flex flex-col gap-1.5 text-[13px] leading-snug">
        <p className={`${meta} text-center`}>Today 9:41 AM</p>
        <p className={outBubble}>Yes to the trousers. Can you arrange the hem?</p>
        <p className={`${meta} text-center mt-1`}>9:52 AM</p>
        <p className={inBubble}>Of course. Concierge will text you the fitting times.</p>
      </div>
    </div>
  </div>
);

/** Step 3: the lookbook link, ready to order from */
const Lookbook: React.FC = () => {
  const [men, setMen] = useState(() => {
    try { return localStorage.getItem('sf-image-preference') === 'men'; } catch { return false; }
  });

  useEffect(() => {
    const update = (event: Event) => setMen((event as CustomEvent<'women' | 'men'>).detail === 'men');
    window.addEventListener('sf-image-preference-change', update);
    return () => window.removeEventListener('sf-image-preference-change', update);
  }, []);

  const pieces = men ? mensKeynotePieces : keynotePieces;

  return (<div>
    <p className={label}>Your lookbook</p>
    <div className={`${surface} p-3`} style={ios}>
      <div className="flex items-center gap-2 mb-2.5">
        <span className="grid place-items-center w-6 h-6 rounded-full bg-[#E5F0FF] text-[#0A84FF] shrink-0">
          <Link2 className="w-3.5 h-3.5" aria-hidden />
        </span>
        <span className="text-[13px] font-medium text-[#000000]">Your {men ? 'presentation' : 'keynote'} look</span>
        <span className={`ml-auto ${meta}`}>3 pieces</span>
      </div>
      <ul className="grid grid-cols-3 gap-1.5">
        {pieces.map((piece, index) => (
          <li key={piece.href}>
            <a href={piece.href} target="_blank" rel="noreferrer" className="block rounded-lg text-xs">
              <span className="relative block">
                <img src={piece.image} alt="" loading="lazy" width={120} height={160} className="w-full aspect-[3/4] object-contain rounded-lg bg-[#F2F2F7]" />
                {index === 0 && (
                  <span className="absolute left-1 bottom-1 rounded-full bg-[#FFFFFF] px-1.5 py-0.5 text-[9px] font-semibold text-[#1769AA] shadow-sm">
                    Already yours
                  </span>
                )}
              </span>
              <span className="mt-1 block font-medium text-[#1C1C1E]">{piece.name}</span>
              <span className="text-[#545459]">{piece.retailer}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13px] leading-snug text-[#1C1C1E]"><strong>Roz’s note</strong> · {men ? 'Wear the camel blazer over the rust knit. The chocolate trousers keep the look grounded.' : 'Leave your blazer open so the soft brown neckline shows. Try the wide-leg trousers with your stage shoes before hemming them.'}</p>
    </div>
  </div>);
};

export const STEP_TOUCHPOINTS = [FirstChat, Lookbook, OneText];
