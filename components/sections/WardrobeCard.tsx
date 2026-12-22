import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import './WardrobeCard.css';
import { OrbitChips, paintOrbit } from './StatusOrbit';
import {
  SAMPLE_MEMBER, SAMPLE_PREVIOUS_SAVINGS, changeMessage, dollars, memberNumber, sampleMember, statusLabel,
  type ImagePreference, type MemberCardData,
} from './memberCard';

const IMAGE_PREF_KEY = 'sf-image-preference';
const IMAGE_PREF_EVENT = 'sf-image-preference-change';

/** The visitor's Women / Men imagery choice, kept in step with the toggle. */
function useImagePreference(): ImagePreference {
  const [preference, setPreference] = useState<ImagePreference>(() => {
    try { return localStorage.getItem(IMAGE_PREF_KEY) === 'men' ? 'men' : 'women'; } catch { return 'women'; }
  });
  useEffect(() => {
    const update = (event: Event) => setPreference((event as CustomEvent<ImagePreference>).detail === 'men' ? 'men' : 'women');
    window.addEventListener(IMAGE_PREF_EVENT, update);
    return () => window.removeEventListener(IMAGE_PREF_EVENT, update);
  }, []);
  return preference;
}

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
 * home page) is platinum's thin build in matte graphite, with gloss-black lettering and a gold foil hand.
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
  const member = sampleMember(useImagePreference());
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
        if (top >= height || end <= 80) {
          hide();
          return;
        }
        // Give the preceding section time to leave before the card begins to rise.
        const entryDelay = height * 0.45;
        const progress = gsap.utils.clamp(0, 1, (height - top - entryDelay) / (height + end - top - 80 - entryDelay));
        entrance.progress(progress);
        // The flying copy has docked over the card in view: the update can land.
        if (pose.dock > 0.97 && landingInView(element)) land.current();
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
        ? "It's handled. Show card front"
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
                <span className="label">Opens your lookbook</span>
              </span>
            </span>
            {clean ? (
            <span className="back-fields">
              <span className="field">
                <span className="label">Reach us</span>
                <span className="value">Text or call Style Forage</span>
              </span>
              <span className="field">
                <span className="label">Next up</span>
                <span className="value">Board meeting, look planned</span>
              </span>
              <span className="field">
                <span className="label">This season</span>
                <span className="value">Winter plan ready</span>
              </span>
              <span className="field">
                <span className="label">Renewal</span>
                <span className="value">{member.renews}{statusLabel(member.number) === 'Founding Member' && ', at the founding rate'}</span>
              </span>
            </span>
            ) : (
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
            )}
            <span className="terms">{words.card}. No payment value.</span>
          </span>
        </span>
      </span>
  );
}

/** A sample QR mark in gold, with no ground or quiet zone (finder squares and a fixed scatter), standing in for the pass's lookbook code. */
const QR_SIZE = 21;
const QR_CELLS = (() => {
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= QR_SIZE - 7 && y < 7) || (x < 7 && y >= QR_SIZE - 7);
  const cells: [number, number][] = [];
  let seed = 7;
  for (let y = 0; y < QR_SIZE; y++) {
    for (let x = 0; x < QR_SIZE; x++) {
      seed = (seed * 9301 + 49297) % 233280;
      if (finder(x, y) || (x === 7 || y === 7) && (x < 8 && y < 8 || x > QR_SIZE - 9 && y < 8 || x < 8 && y > QR_SIZE - 9)) continue;
      if (seed / 233280 < 0.48) cells.push([x, y]);
    }
  }
  return cells;
})();

const QR_FINDERS = [[0, 0], [QR_SIZE - 7, 0], [0, QR_SIZE - 7]];
/** The mark as an image: drawn in gold through it as a mask, and on the platinum card with the foil stamped through it */
const QR_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${QR_SIZE} ${QR_SIZE}' shape-rendering='crispEdges'>` +
    QR_FINDERS.map(([x, y]) => `<path fill-rule='evenodd' d='M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z'/><rect x='${x + 2}' y='${y + 2}' width='3' height='3'/>`).join('') +
    QR_CELLS.map(([x, y]) => `<rect x='${x}' y='${y}' width='1' height='1'/>`).join('') +
    '</svg>',
)}")`;

function QrMark() {
  return (
    // .qr-foil lays out as if absent except on the platinum card, where it carries the foil (see the CSS). The code
    // itself is one masked box, not an SVG of some 200 squares: those were most of the home page's DOM (Dec 21)
    <span className="qr-foil" style={{ '--qr-mask': QR_MASK } as React.CSSProperties}>
      <span className="qr" aria-hidden="true" />
    </span>
  );
}
