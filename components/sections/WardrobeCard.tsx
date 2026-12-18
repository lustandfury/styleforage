import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import './WardrobeCard.css';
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

export function WardrobeCard() {
  const stage = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);
  const member = sampleMember(useImagePreference());
  const [savings, setSavings] = useState(SAMPLE_PREVIOUS_SAVINGS);
  const [toast, setToast] = useState(false);
  /** Set when the update lands: a gold light runs the card's border, then the border keeps a faint gold shimmer. */
  const [landed, setLanded] = useState(false);
  /** Starts the savings update; called once the card has settled in view. */
  const land = useRef<() => void>(() => {});

  // Once the card has settled in place, an eligible purchase "lands": the change message slides in and the
  // savings figure counts up to the new total, the way the wallet pass updates (PRD R6, R7).
  useEffect(() => {
    const element = button.current!;
    const target = SAMPLE_MEMBER.savingsThisYear;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSavings(target);
      setLanded(true);
      return;
    }
    let started = false;
    let timer = 0;
    land.current = () => { if (!started) run(); };
    const timers: number[] = [];
    const counter = { value: SAMPLE_PREVIOUS_SAVINGS };
    const run = () => {
      started = true;
      observer.disconnect();
      window.removeEventListener('scroll', check);
      setToast(true);
      setLanded(true);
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
    return () => {
      land.current = () => {};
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
      const pricing = element.closest('#services')!;
      const runway = pricing.previousElementSibling!;
      const pose = { lift: 1, pitch: 90, roll: -90, light: 12, dock: 0 };
      const entrance = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
        .to(pose, { lift: 0.18, duration: 1.08, ease: 'power2.out' }, 0)
        .to(pose, { pitch: 174, light: 98, duration: 0.83 }, 0.55)
        .to(pose, { lift: 0, duration: 2.5 }, 1.08)
        .to(pose, { pitch: 270, light: -12, duration: 1.46 }, 1.38)
        .to(pose, { pitch: 360, light: 92, duration: 1.46 }, 2.84)
        .to(pose, { roll: 0, light: 44, dock: 1, duration: 1.35 }, 4.3);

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
        {/* The card's gold, for the border ring, and a soft bloom for the light that runs it. */}
        <linearGradient id="wardrobe-card-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0b3" />
          <stop offset=".38" stopColor="#d9ad4d" />
          <stop offset=".65" stopColor="#8e6826" />
          <stop offset="1" stopColor="#f6d887" />
        </linearGradient>
        <filter id="wardrobe-card-bloom" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation=".8" />
        </filter>
      </defs>
    </svg>
    <button
      ref={button}
      type="button"
      className={`wardrobe-card${landed ? ' is-landed' : ''}`}
      aria-label={flipped
        ? "It's handled. Show card front"
        : `Style Forage Executive Membership card, ${member.name}, ${statusLabel(member.number)} ${memberNumber(member.number)}, ${changeMessage(member.savingsThisYear)}. Turn the card over`}
      aria-pressed={flipped}
      onPointerMove={event => {
        if (event.pointerType !== 'mouse') return;
        const rect = event.currentTarget.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
        event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 8}deg`);
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--tilt-x');
        event.currentTarget.style.removeProperty('--tilt-y');
      }}
      onClick={() => setFlipped(value => !value)}
      onKeyDown={event => { if (event.key === 'Escape') setFlipped(false); }}
    >
      <CardFaces member={member} savings={savings} />
      <SavingsToast shown={toast} />
    </button>
    {createPortal(
      <div ref={stage} className="membership-stage" aria-hidden="true">
        <div className={`wardrobe-card${landed ? ' is-landed' : ''}`}><CardFaces member={member} savings={savings} /><SavingsToast shown={toast} /></div>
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

function CardFaces({ member, savings }: { member: MemberCardData; savings: number }) {
  return (
      <span className="plate" aria-hidden="true">
        <span className="rotor">
          <i className="edge" /><i className="edge" />
          <span className="face">
            <span className="line">
              <span className="card-brand">
                <span className="logo">Style Forage</span>
                <svg viewBox="0 0 160 16" fill="currentColor">
                  <text y="12" fontSize="12" textLength="160" lengthAdjust="spacingAndGlyphs">Executive Membership</text>
                </svg>
              </span>
              <span className="field end">
                <span className="label">{statusLabel(member.number)}</span>
                <span className="value number gold-text">{memberNumber(member.number)}</span>
              </span>
            </span>
            <span className="field savings">
              <span className="label">Savings this year</span>
              <span className="value amount gold-text">{dollars(savings)}</span>
            </span>
            <span className="medallion"><img src="/images/illustrations/pick-the-ripe-apple.svg" alt="" /></span>
            <span className="line">
              <span className="value name">{member.name}</span>
              <span className="field end">
                <span className="label">Member since</span>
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
            <span className="back-fields">
              <span className="field">
                <span className="label">Renewal</span>
                <span className="value">{member.renews}, at the founding rate</span>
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
            <span className="terms">Membership card only. No payment value.</span>
          </span>
          <GoldRing />
          <GoldRing back />
        </span>
      </span>
  );
}

/**
 * The gold border that lights up when the update lands, one per face so it turns with the card. The path
 * length is normalised to 100 so the running light keeps one speed along the long and short sides.
 */
function GoldRing({ back = false }: { back?: boolean }) {
  const edge = { x: 0.7, y: 0.7, width: 163.6, height: 98.6, rx: 6.3, pathLength: 100 };
  return (
    <span className={`gold-ring${back ? ' ring-back' : ''}`}>
    <svg viewBox="0 0 165 100" aria-hidden="true">
      <g className="ring-shimmer">
        <rect {...edge} className="ring-bloom" />
        <rect {...edge} className="ring-gold" />
        <rect {...edge} className="ring-glint" />
      </g>
      <g className="ring-flash">
        <rect {...edge} className="ring-bloom" />
        <rect {...edge} className="ring-head" />
      </g>
    </svg>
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

function QrMark() {
  const finders = [[0, 0], [QR_SIZE - 7, 0], [0, QR_SIZE - 7]];
  return (
    <svg className="qr" viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} shapeRendering="crispEdges" aria-hidden="true">
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <path fillRule="evenodd" d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`} />
          <rect x={x + 2} y={y + 2} width="3" height="3" />
        </g>
      ))}
      {QR_CELLS.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
    </svg>
  );
}
