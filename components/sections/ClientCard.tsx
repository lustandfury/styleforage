import React, { useState } from 'react';
import './WardrobeCard.css';
import { changeMessage, dollars, memberNumber, sampleMember, statusLabel, type MemberCardData } from './memberCard';
import { useImagePref } from '../../utils/imagePref';

/** The words printed on the card. The retainer pages (the home page and /c) avoid "membership": it fell flat in the field (Dec 18). */
export type Program = 'membership' | 'retainer';
export const WORDS: Record<Program, { program: string; founding: string; member: string; since: string; card: string }> = {
  membership: { program: 'Executive Membership', founding: 'Founding Member', member: 'Member', since: 'Member since', card: 'Membership card only' },
  retainer: { program: 'Evergreen', founding: 'Founding Client', member: 'Client', since: 'Since', card: 'Client card only' },
};
type Words = (typeof WORDS)[Program];
const status = (number: number, words: Words) => (statusLabel(number) === 'Founding Member' ? words.founding : words.member);

/** The card's metal. Gunmetal is the original; platinum is a light card; black (the home page) is platinum's thin build in
 *  brushed near-black metal, with gloss-black lettering and a gold foil hand. */
export type Finish = 'gunmetal' | 'platinum' | 'black';
export const cardClassFor = (finish: Finish, clean: boolean) =>
  ['wardrobe-card', finish !== 'gunmetal' && 'platinum', finish === 'black' && 'black', clean && 'clean'].filter(Boolean).join(' ');

/** The sample client's card, lying still at the top of the home page's Evergreen panel. It tilts under the pointer and turns
 *  over when clicked; the code on its back opens /eden. WardrobeCard.tsx is the version that flies in. */
export function ClientCard() {
  const member = sampleMember(useImagePref());
  return <CardButton className={cardClassFor('black', true)} member={member} savings={member.savingsThisYear} words={WORDS.retainer} clean />;
}

/** The card as a button: it follows the pointer, and turns over on a click */
export function CardButton({ cardRef, className, member, savings, words, clean, children }: {
  cardRef?: React.Ref<HTMLButtonElement>; className: string; member: MemberCardData; savings: number; words: Words; clean: boolean; children?: React.ReactNode;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <>
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter id="wardrobe-card-inset" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="blur" />
          <feOffset in="blur" dx="1" dy="1" result="offset" />
          <feComposite in="SourceAlpha" in2="offset" operator="out" result="innerEdge" />
          <feFlood floodColor="#000" floodOpacity="0.65" result="shade" />
          <feComposite in="shade" in2="innerEdge" operator="in" result="innerShadow" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="innerShadow" /></feMerge>
        </filter>
      </defs>
    </svg>
    <button
      ref={cardRef}
      type="button"
      className={className}
      aria-label={flipped
        ? `It's handled.${clean ? ' Reach us any time.' : ''} Show card front`
        : `Style Forage ${words.program} card, ${member.name}, ${status(member.number, words)} ${memberNumber(member.number)}${clean ? '' : `, ${changeMessage(member.savingsThisYear)}`}. Turn the card over`}
      aria-pressed={flipped}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
        event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 8}deg`);
        // The light follows the pointer, so the metal and the gold foil catch it as the card tilts
        event.currentTarget.style.setProperty('--card-reflection', `${Math.round(10 + x * 70)}%`);
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--tilt-x');
        event.currentTarget.style.removeProperty('--tilt-y');
        event.currentTarget.style.removeProperty('--card-reflection');
      }}
      onClick={() => setFlipped(value => !value)}
      onKeyDown={event => { if (event.key === 'Escape') setFlipped(false); }}
    >
      <CardFaces member={member} savings={savings} words={words} clean={clean} />
      {children}
    </button>
    {/* Turned over, the code is also a link to where it points, for anyone who can't scan their own screen. It lies over
        the card rather than in it, because a button can't hold a link */}
    {clean && flipped && <a href="/eden" rel="nofollow" className="card-code" aria-label="Open the QR code’s link" />}
    </>
  );
}

export function CardFaces({ member, savings, words, clean = false }: { member: MemberCardData; savings: number; words: Words; clean?: boolean }) {
  return (
      <span className="plate" aria-hidden="true">
        <span className="rotor">
          <i className="edge" /><i className="edge" />
          {/* The card's thickness, as card-shaped layers between the faces (platinum card; children 3-6, see the CSS) */}
          <i className="slice" /><i className="slice" /><i className="slice" /><i className="slice" />
          <span className="face">
            <span className="line">
              <span className="card-brand">
                <span className="logo">Style Forage</span>
                {clean ? <span className="program">{words.program}</span> : (
                  <svg viewBox="0 0 160 16" fill="currentColor">
                    <text y="12" fontSize="12" textLength="160" lengthAdjust="spacingAndGlyphs">{words.program}</text>
                  </svg>
                )}
              </span>
              {!clean && (
                <span className="field end">
                  <span className="label">{status(member.number, words)}</span>
                  <span className="value number gold-text">{memberNumber(member.number)}</span>
                </span>
              )}
            </span>
            {!clean && (
              <span className="field savings">
                <span className="label">Savings this year</span>
                <span className="value amount gold-text">{dollars(savings)}</span>
              </span>
            )}
            <span className="medallion"><img src="/images/illustrations/pick-the-ripe-apple.svg" alt="" width={329} height={693} /></span>
            <span className="line">
              {clean ? (
                // On the clean card the status and number sit just below the holder's name
                <span className="holder">
                  <span className="value name">{member.name}</span>
                  <span className="field">
                    <span className="label">{status(member.number, words)}</span>
                    <span className="value number gold-text">{memberNumber(member.number)}</span>
                  </span>
                </span>
              ) : (
                <span className="value name">{member.name}</span>
              )}
              <span className="field end">
                <span className="label">{words.since}</span>
                <span className="value">{member.memberSince}</span>
              </span>
            </span>
          </span>
          <span className="face back">
            <span className="back-head">
              <span className="message">It's handled</span>
              <span className="lookbook">
                <QrMark />
                <span className="label">{clean ? 'Reach us any time' : 'Opens your lookbook'}</span>
              </span>
            </span>
            {/* The clean card's back is only the line, the code and how to reach us */}
            {!clean && (
              <>
            <span className="back-fields">
              <span className="field">
                <span className="label">Renewal</span>
                <span className="value">{member.renews}{statusLabel(member.number) === 'Founding Member' && ', at the founding rate'}</span>
              </span>
              <span className="field">
                <span className="label">Lifetime trade savings</span>
                <span className="value">{dollars(member.lifetimeSavings)}</span>
              </span>
              <span className="field">
                <span className="label">What counts</span>
                <span className="value">Eligible purchases, defined in writing</span>
              </span>
              <span className="field">
                <span className="label">Your Concierge</span>
                <span className="value">Text the Style Forage thread</span>
              </span>
            </span>
            <span className="terms">{words.card}. No payment value.</span>
              </>
            )}
          </span>
        </span>
      </span>
  );
}

/**
 * The card's QR code: https://styleforage.com/eden, the Easter egg (pages/Eden.tsx). A real code (29 modules, error
 * correction M), one hex number per row, most significant bit first. To point it elsewhere, generate a new one (for
 * example with the `qrcode` npm package) and scan it before shipping.
 */
const QR_SIZE = 29;
const QR_ROWS = '1fcfef7f 104cf141 1754a35d 175b6e5d 175d3f5d 10590941 1fd5557f 00115200 17c3187c 02b1e7f1 0f52f010 18a1a32a 004e6a0c 13a836f1 0c50013c 180a55c2 0af6182c 1722e7f5 11edf154 111da372 12ca69f7 001d3d1f 1fc40b5c 105a5712 175615f5 17546e2c 1755f87e 104eedaa 1fd222dc'.split(' ');
const QR_PATH = QR_ROWS.flatMap((row, y) =>
  Array.from(parseInt(row, 16).toString(2).padStart(QR_SIZE, '0'), (bit, x) => (bit === '1' ? `M${x} ${y}h1v1h-1z` : '')),
).join('');
const mask = (viewBox: string, path: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}' shape-rendering='crispEdges'><path fill-rule='evenodd' d='${path}'/></svg>`,
  )}")`;
/** The code itself, for a light card */
const QR_MASK = mask(`0 0 ${QR_SIZE} ${QR_SIZE}`, QR_PATH);
/** A plate with the code cut out of it and a quiet edge, for the black card: gold with dark squares. Gold squares on
 *  black would be a reversed code, which some phones won't read. */
const QR_EDGE = 3;
const QR_FULL = QR_SIZE + 2 * QR_EDGE;
const QR_PLATE = mask(`-${QR_EDGE} -${QR_EDGE} ${QR_FULL} ${QR_FULL}`, `M-${QR_EDGE} -${QR_EDGE}h${QR_FULL}v${QR_FULL}h-${QR_FULL}z${QR_PATH}`);

function QrMark() {
  return (
    // .qr-foil lays out as if absent except on the platinum card, where it carries the foil (see the CSS). The code
    // itself is one masked box, not an SVG of some 400 squares: those were most of the home page's DOM (Dec 21)
    <span className="qr-foil" style={{ '--qr-mask': QR_MASK, '--qr-plate': QR_PLATE } as React.CSSProperties}>
      <span className="qr" aria-hidden="true" />
    </span>
  );
}
