import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import './WardrobeCard.css';

export function WardrobeCard() {
  const stage = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);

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
      </defs>
    </svg>
    <button
      ref={button}
      type="button"
      className="wardrobe-card"
      aria-label={flipped ? "It's handled. Show card front" : 'Turn over the Style Forage membership card'}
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
      <CardFaces />
    </button>
    {createPortal(
      <div ref={stage} className="membership-stage" aria-hidden="true">
        <div className="wardrobe-card"><CardFaces /></div>
      </div>,
      document.body,
    )}
    </>
  );
}

function CardFaces() {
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
            </span>
            <svg className="card-chip" viewBox="0 0 90 80" fill="none" stroke="#493519" strokeWidth="1.6">
              <path d="M0 12H25L31 18V80 M31 18H56 M43 18L52 32H90 M59 32V18L65 12H90
                       M0 32H31 M0 49H37L45 62 M0 69H25L31 63 M33 62H56L63 69H90
                       M59 80V49H90" />
            </svg>
            <span className="medallion"><img src="/images/illustrations/pick-the-ripe-apple.svg" alt="" /></span>
            <span className="line">
              <span>BERTRAND K.</span>
              <span>Privileged Member <span className="gold-text">Nº 001</span></span>
            </span>
          </span>
          <span className="face back">
            <i className="stripe" />
            <span className="message">It's handled</span>
            <span className="credentials">
              <span className="gold-text">MEMBER Nº 001</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M4 9q2 3 0 6 M8 7q3 5 0 10 M12 5q4 7 0 14 M16 3q5 9 0 18" />
              </svg>
            </span>
          </span>
        </span>
      </span>
  );
}
