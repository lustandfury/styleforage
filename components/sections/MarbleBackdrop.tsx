import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './year/yearData';

/**
 * A white marble behind a section (index.css: marble; textures from scripts/marble-texture.mjs), used by the home
 * page's days in between and, as `still`, by the footer and the Evergreen price panel: the same texture that never crumbles
 * and runs right to the bottom edge. A slab that fills the section and scrolls with it. At rest it is one plain CSS
 * background. As the section comes up the screen it is swapped for its two layers, which together look the same: the
 * clouding, and the veins on a canvas. From where the page says (`past`: on the home page, once the photo has
 * been up for a moment), as it scrolls on, the veins break up into grains, a drifting patch at a time and roughly top to bottom,
 * and each grain flies outward and up and fades; the clouding fades out behind them. It follows the scroll, not a
 * clock, so scrolling back up puts the veins together again. Gone as the section's foot nears the top of the screen.
 *
 * Nothing loads with the page: the texture is fetched when the section comes within a screen of view, and the layers
 * and canvas only when it starts to crumble. With reduced motion it stays the still CSS background.
 */

/** The marble is gone once the section's foot has risen to this far down the screen (a share of its height) */
const END = 0.2;
/** The veins have all broken up by this point of the crumble (0–1); the clouding fades from CLOUD_FROM to 1 */
const VEINS_BY = 0.8;
const CLOUD_FROM = 0.3;
/** How long a grain lives, as a share of the whole crumble */
const LIFE = 0.16;
/** How far a grain travels before it is gone, CSS px (times 0.4–1.4 per grain) */
const TRAVEL = 150;
/** Grain size, CSS px */
const CELL = 3;
/** A cell counts as vein if the vein layer darkens it by more than this */
const VEIN_MIN = 0.035;

const isWide = () => window.matchMedia('(min-width: 768px)').matches;
const stillSrc = () => (isWide() ? '/images/textures/marble-1600.webp' : '/images/textures/marble-900.webp');
const veinsSrc = () => (isWide() ? '/images/textures/marble-veins-1600.webp' : '/images/textures/marble-veins-900.webp');
const cloudSrc = () => (isWide() ? '/images/textures/marble-cloud-1600.webp' : '/images/textures/marble-cloud-900.webp');

/** Small seeded random, so the crumble is the same on every visit */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Smooth value noise on a coarse grid, 0–1 */
const valueNoise = (cols: number, rows: number, scale: number, rand: () => number) => {
  const gw = Math.ceil(cols / scale) + 2;
  const gh = Math.ceil(rows / scale) + 2;
  const grid = Float32Array.from({ length: gw * gh }, rand);
  const s = (t: number) => t * t * (3 - 2 * t);
  return (cx: number, cy: number) => {
    const fx = cx / scale;
    const fy = cy / scale;
    const ix = Math.floor(fx);
    const iy = Math.floor(fy);
    const tx = s(fx - ix);
    const ty = s(fy - iy);
    const g = (x: number, y: number) => grid[y * gw + x];
    const a = g(ix, iy) + (g(ix + 1, iy) - g(ix, iy)) * tx;
    const b = g(ix, iy + 1) + (g(ix + 1, iy + 1) - g(ix, iy + 1)) * tx;
    return a + (b - a) * ty;
  };
};

type Field = {
  width: number;
  height: number;
  dpr: number;
  /** The vein layer drawn as the CSS draws a background (cover, centred), at device pixels */
  base: HTMLCanvasElement;
  /** How many cells are already above the screen when the crumble starts: first in the order, gone at once, no grains */
  unseen: number;
  /** Vein cells in break-up order: when each breaks off (0–VEINS_BY, ascending), where it is, where it flies, its tone */
  at: Float32Array;
  x: Float32Array;
  y: Float32Array;
  dx: Float32Array;
  dy: Float32Array;
  wob: Float32Array;
  /** Index into TONES */
  tone: Uint8Array;
};

/**
 * Grain tones: 32 steps from white towards the darkest vein grey (multiplied over the clouding). Stops at 85%, so a
 * grain over the darkest clouding is no darker than the darkest vein and the copy keeps its contrast.
 */
const TONES = Array.from({ length: 32 }, (_, i) => {
  const d = (i / 31) * 0.85;
  const t = (c: number) => Math.round(255 - d * (255 - c));
  return `rgb(${t(120)},${t(116)},${t(112)})`;
});

/** `fold`: how much of the section's top is off the screen when the crumble starts, px */
const buildField = (veins: HTMLImageElement, width: number, height: number, fold: number): Field => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4_200_000 / (width * height)));
  const W = Math.round(width * dpr);
  const H = Math.round(height * dpr);
  const base = document.createElement('canvas');
  base.width = W;
  base.height = H;
  const bctx = base.getContext('2d')!;
  // Cover and centre, as the CSS background does
  const cover = (w: number, h: number) => {
    const s = Math.max(w / veins.naturalWidth, h / veins.naturalHeight);
    const dw = veins.naturalWidth * s;
    const dh = veins.naturalHeight * s;
    return [(w - dw) / 2, (h - dh) / 2, dw, dh] as const;
  };
  bctx.drawImage(veins, ...cover(W, H));

  // How dark the vein layer is in each 3px cell: the layer drawn at a pixel per cell (from the source, which is
  // smaller and quicker to shrink than the screen-sized copy)
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const small = document.createElement('canvas');
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext('2d', { willReadFrequently: true })!;
  sctx.drawImage(veins, ...cover(width / CELL, height / CELL));
  const px = sctx.getImageData(0, 0, cols, rows).data;

  const rand = rng(1337);
  const patches = valueNoise(cols, rows, 40, rand);
  const grain = valueNoise(cols, rows, 6, rand);
  // Drifting patches, roughly top to bottom of what the reader can still see, with ragged edges; bucketed (a counting
  // sort), so no comparison sort. Bucket 0 is what is already off the top of the screen
  const BUCKETS = 2048;
  const cells: number[] = [];
  const bucketOf: number[] = [];
  const counts = new Int32Array(BUCKETS + 1);
  let unseen = 0;
  const foldRow = Math.min(fold, height * 0.75) / CELL;
  for (let i = 0; i < cols * rows; i++) {
    if (1 - px[i * 4 + 1] / 255 < VEIN_MIN) continue;
    const cx = i % cols;
    const cy = (i / cols) | 0;
    const score = 0.5 * patches(cx, cy) + 0.3 * ((cy - foldRow) / (rows - foldRow)) + 0.12 * grain(cx, cy) + 0.08 * rand();
    const bucket = cy < foldRow ? 0 : Math.min(BUCKETS - 1, Math.max(1, Math.floor(score * BUCKETS)));
    if (!bucket) unseen++;
    cells.push(i);
    bucketOf.push(bucket);
    counts[bucket + 1]++;
  }
  for (let b = 1; b <= BUCKETS; b++) counts[b] += counts[b - 1];
  const n = cells.length;
  const idx = new Int32Array(n);
  for (let k = 0; k < n; k++) idx[counts[bucketOf[k]]++] = k;
  const at = new Float32Array(n);
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const dx = new Float32Array(n);
  const dy = new Float32Array(n);
  const wob = new Float32Array(n);
  const tone = new Uint8Array(n);
  const ox = width / 2;
  const oy = height * 0.45;
  for (let k = 0; k < n; k++) {
    const i = cells[idx[k]];
    // Never 0, so the marble is whole until the crumble has begun
    at[k] = 1e-5 + (k < unseen ? 0 : ((k - unseen) / (n - unseen)) * VEINS_BY);
    x[k] = (i % cols) * CELL;
    y[k] = ((i / cols) | 0) * CELL;
    // Outward from the middle, turned a little at random, and lifting
    const ang = Math.atan2(y[k] - oy, x[k] - ox) + (rand() - 0.5) * 1.6;
    const dist = TRAVEL * (0.4 + rand());
    dx[k] = Math.cos(ang) * dist;
    dy[k] = Math.sin(ang) * dist * 0.7 - TRAVEL * 0.55;
    wob[k] = rand() * Math.PI * 2;
    // A grain is the cell's vein, a little stronger so it still reads once it is small (a multiply tone)
    tone[k] = Math.round(Math.min(1, (1 - px[i * 4 + 1] / 255) * 2.8) * 31);
  }
  return { width, height, dpr, base, unseen, at, x, y, dx, dy, wob, tone };
};

/** First position in the ascending `at` whose value is at least v */
const lowerBound = (at: Float32Array, v: number) => {
  let lo = 0;
  let hi = at.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (at[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};

const loadImage = (src: string) => {
  const img = new Image();
  img.src = src;
  return img.decode().then(() => img);
};

export const MarbleBackdrop: React.FC<{
  sectionRef: React.RefObject<HTMLElement | null>;
  still?: boolean;
  /** How far the page has scrolled past where the crumble starts, px; without it, past the section's top */
  past?: () => number;
}> = ({ sectionRef, still = false, past }) => {
  const reduced = useReducedMotion();
  const pastRef = useRef(past);
  pastRef.current = past;
  const [ready, setReady] = useState(false);
  const slabRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);
  const veinCanvas = useRef<HTMLCanvasElement>(null);
  const dustCanvas = useRef<HTMLCanvasElement>(null);

  // Fetch the still texture once the section is within a screen of view; .is-ready (set once it has loaded) shows it.
  // The CSS picks the same file by the same breakpoint.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setReady(true);
      return;
    }
    let img: HTMLImageElement | null = null;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      img = new Image();
      img.onload = () => setReady(true);
      img.src = stillSrc();
    }, { rootMargin: '100% 0px' });
    io.observe(section);
    return () => {
      io.disconnect();
      if (img) img.onload = null;
    };
  }, [sectionRef]);

  useEffect(() => {
    const slab = slabRef.current;
    const cloud = cloudRef.current;
    const veinsEl = veinCanvas.current;
    const dust = dustCanvas.current;
    if (still || !ready || reduced || !slab || !cloud || !veinsEl || !dust) return;
    const vctx = veinsEl.getContext('2d');
    const dctx = dust.getContext('2d');
    if (!vctx || !dctx) return;

    let field: Field | null = null;
    let veinsImg: HTMLImageElement | null = null;
    let started = false;
    let cancelled = false;
    let gone = 0; // how many vein cells (in break-up order) are cut out of the vein canvas
    let frame = 0;
    let dustShown = false;
    let cloudShown = -1;

    const section = sectionRef.current;
    if (!section) return;
    /** How far through the crumble the scroll is, 0–1 */
    const progress = () => {
      const { top, bottom } = section.getBoundingClientRect();
      const scrolled = pastRef.current?.() ?? -top;
      // What there is left to scroll, from the start, before the section's foot is near the top of the screen
      const span = bottom + scrolled - window.innerHeight * END;
      return Math.min(1, Math.max(0, scrolled / Math.max(1, span)));
    };

    const paint = () => {
      frame = 0;
      if (!field) return;
      const f = field;
      const p = progress();

      const c = Math.min(1, Math.max(0, (p - CLOUD_FROM) / (1 - CLOUD_FROM)));
      const cloudOpacity = Math.round((1 - c * c * (3 - 2 * c)) * 1000) / 1000;
      if (cloudOpacity !== cloudShown) {
        cloud.style.opacity = String(cloudOpacity);
        cloudShown = cloudOpacity;
      }

      // The veins: cut out every cell that has broken off. Scrolling back redraws them whole first.
      const target = lowerBound(f.at, p + 1e-6);
      if (target < gone) {
        vctx.globalCompositeOperation = 'copy';
        vctx.drawImage(f.base, 0, 0);
        gone = 0;
      }
      if (target > gone) {
        vctx.globalCompositeOperation = 'destination-out';
        vctx.fillStyle = '#000';
        const s = CELL * f.dpr;
        vctx.beginPath();
        for (let k = gone; k < target; k++) vctx.rect(f.x[k] * f.dpr, f.y[k] * f.dpr, s, s);
        vctx.fill();
        gone = target;
      }

      // The grains: each cell that broke off within the last LIFE flies out, shrinks and fades
      if (dustShown) dctx.clearRect(0, 0, dust.width, dust.height);
      dustShown = false;
      const from = Math.max(f.unseen, lowerBound(f.at, p - LIFE));
      for (let k = from; k < target; k++) {
        const age = (p - f.at[k]) / LIFE;
        if (age <= 0 || age >= 1) continue;
        const ease = 1 - (1 - age) * (1 - age);
        // Born about twice the cell it came from, so the break-up reads at a glance; it shrinks as it goes
        const size = CELL * f.dpr * (2 - 1.2 * age);
        const wobble = Math.sin(f.wob[k] + age * 7) * 8 * age;
        dctx.globalAlpha = 1 - age * age;
        dctx.fillStyle = TONES[f.tone[k]];
        dctx.fillRect((f.x[k] + f.dx[k] * ease + wobble) * f.dpr, (f.y[k] + f.dy[k] * ease) * f.dpr, size, size);
        dustShown = true;
      }
      dctx.globalAlpha = 1;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const build = () => {
      if (!veinsImg || cancelled) return;
      const width = slab.clientWidth;
      const height = slab.clientHeight;
      if (!width || !height) return;
      if (field && field.width === width && field.height === height) return;
      // Where the section's top will be as the crumble starts: where it is now, less however far there is still to go
      const top = section.getBoundingClientRect().top;
      const startTop = top + (pastRef.current?.() ?? -top);
      // In three short tasks rather than one long one, so a frame can be drawn in between
      const next = buildField(veinsImg, width, height, Math.max(0, -startTop));
      window.setTimeout(() => {
        if (cancelled) return;
        for (const el of [veinsEl, dust]) {
          el.width = Math.round(width * next.dpr);
          el.height = Math.round(height * next.dpr);
        }
        window.setTimeout(() => {
          if (cancelled) return;
          vctx.globalCompositeOperation = 'copy';
          vctx.drawImage(next.base, 0, 0);
          field = next;
          gone = 0;
          dustShown = false;
          paint();
          slab.classList.add('is-live');
        });
      });
    };

    const start = () => {
      if (started) return;
      started = true;
      // Both layers decoded before the swap, so the swap shows no change
      Promise.all([loadImage(veinsSrc()), loadImage(cloudSrc())]).then(([v]) => {
        if (cancelled) return;
        veinsImg = v;
        cloud.style.backgroundImage = `url('${cloudSrc()}')`;
        build();
      }, () => { /* stays the CSS background */ });
    };

    // Built as the section comes up the screen, ahead of the crumble
    const near = () => section.getBoundingClientRect().top < window.innerHeight * 0.9;
    const onScroll = () => {
      if (field) schedule();
      else if (near()) start();
    };
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { build(); schedule(); }, 150);
    };

    if (near()) start();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
      if (frame) cancelAnimationFrame(frame);
      slab.classList.remove('is-live');
    };
  }, [still, ready, reduced, sectionRef]);

  return (
    <div className={`marble ${still ? 'marble-still' : ''} ${ready ? 'is-ready' : ''}`} aria-hidden="true">
      <div ref={slabRef} className="marble-slab">
        {!still && (
          <>
            <div ref={cloudRef} className="marble-layer" />
            <canvas ref={veinCanvas} className="marble-layer marble-veins" />
            <canvas ref={dustCanvas} className="marble-layer marble-veins" />
          </>
        )}
      </div>
    </div>
  );
};
