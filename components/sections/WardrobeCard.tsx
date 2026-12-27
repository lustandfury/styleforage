import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import './WardrobeCard.css';
import { OrbitChips, paintOrbit } from './StatusOrbit';
import {
  SAMPLE_MEMBER, SAMPLE_PREVIOUS_SAVINGS, changeMessage, dollars, memberNumber, sampleMember, statusLabel,
  type MemberCardData,
} from './memberCard';
import { useImagePref } from '../../utils/imagePref';

/** The words printed on the card. The retainer pages (/c, /d) avoid "membership": it fell flat in the field (Dec 18). */
type Program = 'membership' | 'retainer';
const WORDS: Record<Program, { program: string; founding: string; member: string; since: string; card: string }> = {
  membership: { program: 'Executive Membership', founding: 'Founding Member', member: 'Member', since: 'Member since', card: 'Membership card only' },
  retainer: { program: 'Evergreen', founding: 'Founding Client', member: 'Client', since: 'Since', card: 'Client card only' },
};
type Words = (typeof WORDS)[Program];
const status = (number: number, words: Words) => (statusLabel(number) === 'Founding Member' ? words.founding : words.member);

/**
 * `finish`: the card's metal. Gunmetal is the original; platinum is a light card; black (the
 * home page) is platinum's thin build in brushed near-black metal, with gloss-black lettering and a gold foil hand.
 * `motion`: 'full' flips the card end over end on its way in; 'subtle' (/d) lets it rise tilted and settle,
 * and pairs with a quiet border (.membership-feature.subtle in the CSS).
 */
export function WardrobeCard({ program = 'membership', finish = 'gunmetal', motion = 'full' }: { program?: Program; finish?: 'gunmetal' | 'platinum' | 'black'; motion?: 'full' | 'subtle' } = {}) {
  const words = WORDS[program];
  // The retainer card (/c, /d) is the clean one: hand medallion centred, no savings figure or savings update,
  // since the long-hours client buys time and taste, not trade discounts.
  const clean = program === 'retainer';
  const cardClass = ['wardrobe-card', finish !== 'gunmetal' && 'platinum', finish === 'black' && 'black', clean && 'clean'].filter(Boolean).join(' ');
  const stage = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);
  const member = sampleMember(useImagePref());
  const [savings, setSavings] = useState(SAMPLE_PREVIOUS_SAVINGS);
  const [toast, setToast] = useState(false);
  /** Starts the savings update; called once the card has settled in view. */
  const land = useRef<() => void>(() => {});

  // Once the card has settled in place, an eligible purchase "lands": the change message slides in and the
  // savings figure counts up to the new total, the way the wallet pass updates (PRD R6, R7).
  useEffect(() => {
    const element = button.current!;
    const target = SAMPLE_MEMBER.savingsThisYear;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSavings(target);
      return;
    }
    // The Executive Membership panel waits dimmed, without its border, until the card plugs into it.
    const feature = element.closest<HTMLElement>('.membership-feature');
    // Except /d's, when the reader is already on the price cards as the card loads (a /#services link, a restored
    // scroll position): they're showing, so blanking them to fade them back in would only flash.
    const pricing = element.closest('#services');
    if (feature?.classList.contains('land-settle') && pricing && pricing.getBoundingClientRect().top <= PAST_FLIGHT) {
      feature.dataset.card = 'plugged';
      return () => { delete feature.dataset.card; };
    }
    if (feature) feature.dataset.card = 'waiting';
    let started = false;
    let timer = 0;
    land.current = () => { if (!started) run(); };
    const timers: number[] = [];
    const counter = { value: SAMPLE_PREVIOUS_SAVINGS };
    // Already past it: the page opened (a refresh, a restored scroll position) with the card above the screen, where
    // the fly-in never plays and the in-view check never passes, so the panel would wait forever. Plug it in now.
    const passed = () => { if (element.getBoundingClientRect().top < 0) land.current(); };
    const run = () => {
      started = true;
      if (feature) feature.dataset.card = 'plugged';
      observer.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('scroll', passed);
      if (clean) return;
      setToast(true);
      gsap.to(counter, {
        value: target,
        duration: 1.4,
        delay: 0.35,
        ease: 'power2.out',
        onUpdate: () => setSavings(Math.round(counter.value)),
      });
      timers.push(window.setTimeout(() => setToast(false), 4200));
    };
    // The real card stays hidden while the scroll-driven copy flies in; wait until it is shown and still.
    const check = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (landingInView(element) && element.style.visibility !== 'hidden') land.current();
      }, 600);
    };
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        check();
        window.addEventListener('scroll', check, { passive: true });
      } else {
        window.removeEventListener('scroll', check);
      }
    }, { threshold: 0.6 });
    observer.observe(element);
    window.addEventListener('scroll', passed, { passive: true });
    passed();
    return () => {
      land.current = () => {};
      window.removeEventListener('scroll', passed);
      if (feature) delete feature.dataset.card;
      observer.disconnect();
      window.removeEventListener('scroll', check);
      window.clearTimeout(timer);
      timers.forEach(window.clearTimeout);
      gsap.killTweensOf(counter);
    };
  }, []);

  useLayoutEffect(() => {
    const element = button.current!;
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const overlay = stage.current!;
      const floating = overlay.querySelector<HTMLElement>('.wardrobe-card')!;
      const plate = floating.querySelector<HTMLElement>('.plate')!;
      // The status updates that swirl around the card (StatusOrbit.tsx)
      const chips = Array.from(overlay.querySelectorAll<HTMLElement>('.status-chip'));
      const pricing = element.closest('#services')!;
      const runway = pricing.previousElementSibling!;
      const subtle = motion === 'subtle';
      // /d's panel and the card beside it start to fade in as the flying card nears its place, not once it has stopped,
      // but only with enough of the panel on screen for the order (Evergreen, then One event) to be seen
      const early = element.closest('.membership-feature.land-settle') !== null;
      const panel = element.closest('article');
      const arrive = () => { if (panel && panel.getBoundingClientRect().top < window.innerHeight * 0.85) land.current(); };
      const pose = subtle
        ? { lift: 0.5, pitch: 332, roll: -10, light: 14, dock: 0 }
        : { lift: 1, pitch: 90, roll: -90, light: 12, dock: 0 };
      const entrance = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
      if (subtle) {
        // Rise, tip level as the light passes across the metal, then settle into the panel
        entrance
          .to(pose, { lift: 0, duration: 2.2, ease: 'power2.out' }, 0)
          .to(pose, { pitch: 360, light: 70, duration: 2 }, 0.3)
          .to(pose, { roll: 0, light: 44, dock: 1, duration: 1.6 }, 1.5);
      } else {
        entrance
          .to(pose, { lift: 0.18, duration: 1.08, ease: 'power2.out' }, 0)
          .to(pose, { pitch: 174, light: 98, duration: 0.83 }, 0.55)
          .to(pose, { lift: 0, duration: 2.5 }, 1.08)
          .to(pose, { pitch: 270, light: -12, duration: 1.46 }, 1.38)
          .to(pose, { pitch: 360, light: 92, duration: 1.46 }, 2.84)
          .to(pose, { roll: 0, light: 44, dock: 1, duration: 1.35 }, 4.3);
      }

      // The pricing anchor skips the runway. Measure the real button for a seamless handoff.
      let frame = 0;
      const hide = () => {
        overlay.style.display = '';
        element.style.visibility = '';
      };
      const paint = () => {
        frame = 0;
        const height = window.innerHeight;
        const top = runway.getBoundingClientRect().top;
        const end = pricing.getBoundingClientRect().top;
        if (top >= height || end <= PAST_FLIGHT) {
          hide();
          if (early && end <= PAST_FLIGHT) arrive();
          return;
        }
        // Give the preceding section time to leave before the card begins to rise.
        const entryDelay = height * 0.45;
        const progress = gsap.utils.clamp(0, 1, (height - top - entryDelay) / (height + end - top - PAST_FLIGHT - entryDelay));
        entrance.progress(progress);
        // The flying copy has docked over the card in view: the update can land.
        if (early && pose.dock > 0.85) arrive();
        else if (!early && pose.dock > 0.97 && landingInView(element)) land.current();
        const target = element.getBoundingClientRect();
        const centerX = window.innerWidth / 2;
        const centerY = height / 2;
        const x = (target.left + target.width / 2 - centerX) * pose.dock;
        // Keep the rotating corners clear of the preceding section and the viewport edge.
        const entryY = Math.max(0, top) ** 2 / (2 * height) + pose.lift * height * .59;
        const landingY = target.top + target.height / 2 - centerY;
        const y = gsap.utils.interpolate(entryY, landingY, pose.dock ** 3);
        const width = gsap.utils.interpolate(
          Math.min(height * .58, window.innerWidth * .8, 610),
          target.width,
          pose.dock,
        );
        overlay.style.display = 'grid';
        // Keep the transition inside the runway until the preceding section has scrolled away.
        overlay.style.clipPath = `inset(${Math.max(0, top)}px 0 0)`;
        overlay.style.backgroundColor = `rgb(var(--membership-ground) / ${1 - pose.dock ** 3})`;
        floating.style.width = width + 'px';
        floating.style.transform = `translate3d(${x}px,${y}px,0)`;
        plate.style.transform = `rotateZ(${pose.roll}deg) rotateX(${pose.pitch}deg)`;
        plate.style.setProperty('--sweep', pose.light + '%');
        plate.style.setProperty('--card-reflection', 'var(--sweep)');
        element.style.visibility = 'hidden';
        paintOrbit(chips, progress, x, y, width);
      };
      const queue = () => {
        if (!frame) frame = requestAnimationFrame(paint);
      };
      const resize = new ResizeObserver(queue);
      resize.observe(document.body);
      resize.observe(element);
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      paint();
      return () => {
        window.removeEventListener('scroll', queue);
        window.removeEventListener('resize', queue);
        resize.disconnect();
        cancelAnimationFrame(frame);
        hide();
      };
    });

    return () => {
      media.revert();
    };
  }, []);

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
    <PanelBeam card={button} />
    <button
      ref={button}
      type="button"
      className={cardClass}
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
      {!clean && <SavingsToast shown={toast} />}
    </button>
    {/* Turned over, the code is also a link to where it points, for anyone who can't scan their own screen. It lies over
        the card rather than in it, because a button can't hold a link */}
    {clean && flipped && <a href="/eden" rel="nofollow" className="card-code" aria-label="Open the QR code’s link" />}
    {createPortal(
      <div ref={stage} className="membership-stage" aria-hidden="true">
        <div className={cardClass}><CardFaces member={member} savings={savings} words={words} clean={clean} />{!clean && <SavingsToast shown={toast} />}</div>
        <OrbitChips />
      </div>,
      document.body,
    )}
    </>
  );
}

/** The fly-in is over once the price section's top is this close to the top of the screen, in px. */
const PAST_FLIGHT = 80;

function landingInView(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return rect.top >= 0 && rect.bottom <= window.innerHeight;
}

/**
 * The light that runs around the Executive Membership panel once the card plugs in. Two beams leave the
 * plug point at the top centre (behind the card), run down either side drawing the gold border, meet at the
 * bottom, and the border settles into a faint gold shimmer. Drawn at the panel's own size, so the beams keep
 * one speed along every side; it sits before the card so the card covers the plug point.
 */
function PanelBeam({ card }: { card: React.RefObject<HTMLButtonElement | null> }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const panel = card.current?.closest('article');
    if (!panel) return;
    const measure = () => setSize({ w: panel.offsetWidth, h: panel.offsetHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    measure();
    return () => observer.disconnect();
  }, [card]);
  if (!size) return <svg className="panel-beam" aria-hidden="true" />;
  const { w, h } = size;
  const s = 0.5;
  const r = 1.5;
  const c = w / 2;
  const right = `M${c} ${s}H${w - s - r}A${r} ${r} 0 0 1 ${w - s} ${s + r}V${h - s - r}A${r} ${r} 0 0 1 ${w - s - r} ${h - s}H${c}`;
  const left = `M${c} ${s}H${s + r}A${r} ${r} 0 0 0 ${s} ${s + r}V${h - s - r}A${r} ${r} 0 0 0 ${s + r} ${h - s}H${c}`;
  const loop = `${right}H${s + r}A${r} ${r} 0 0 1 ${s} ${h - s - r}V${s + r}A${r} ${r} 0 0 1 ${s + r} ${s}Z`;
  const halves = [right, left];
  return (
    <svg className="panel-beam" viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      <defs>
        <linearGradient id="panel-beam-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0" stopColor="#fff0b3" />
          <stop offset=".38" stopColor="#d9ad4d" />
          <stop offset=".65" stopColor="#8e6826" />
          <stop offset="1" stopColor="#f6d887" />
        </linearGradient>
        <filter id="panel-beam-bloom" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <path d={loop} pathLength={100} className="beam-glow" />
      {halves.map(d => <path key={d} d={d} pathLength={100} className="beam-trail" />)}
      <path d={loop} pathLength={100} className="beam-glint" />
      {halves.map(d => <path key={d} d={d} pathLength={100} className="beam-head-bloom" />)}
      {halves.map(d => <path key={d} d={d} pathLength={100} className="beam-head" />)}
    </svg>
  );
}

/** The change message, as it arrives on a phone when the pass's savings update. */
function SavingsToast({ shown }: { shown: boolean }) {
  return (
    <span className={`savings-toast${shown ? ' is-shown' : ''}`} aria-hidden="true">
      <span className="toast-icon" />
      <span className="toast-text">
        <span className="toast-app">Style Forage <span>now</span></span>
        {changeMessage(SAMPLE_MEMBER.savingsThisYear)}
      </span>
    </span>
  );
}

function CardFaces({ member, savings, words, clean = false }: { member: MemberCardData; savings: number; words: Words; clean?: boolean }) {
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
