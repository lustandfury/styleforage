import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

/**
 * Generates the hero's white marble (public/images/textures/marble-1600.webp and marble-900.webp): soft grey clouding,
 * branching hairline veins and a faint diagonal grain, made from seeded noise rather than a photo, so it is ours and
 * comes out the same every run. Veins are the ridges of domain-warped fractal noise, the usual way marble is drawn.
 * Computed here at full precision rather than as a live SVG filter: browsers run those in 8 bits (low-frequency
 * noise comes out in flat steps) and would redraw it on every phone. Run after changing it:
 * `npx tsx scripts/marble-texture.mjs`. Not part of the build. Change SEED for a different slab.
 *
 * It also writes the slab as two layers for the hero's scroll crumble (components/sections/HeroMarble.tsx):
 * marble-cloud-*.webp, the clouding without the veins, and marble-veins-*.webp, the veins alone as a multiply layer
 * (white where there is no vein). Multiplied over the clouding they give marble-*.webp, so swapping the one for the two
 * shows no change. (Multiply rather than a see-through layer: WebP's alpha does not compress lossily, 360 KB.)
 */
const SEED = 1337;
const SIZES = [[1600, 1100, 80], [900, 1100, 78]]; // width, height, WebP quality; the phone copy is a taller crop

let s = SEED;
const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const perm = [...Array(256).keys()];
for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
const P = new Uint8Array(512);
for (let i = 0; i < 512; i++) P[i] = perm[i & 255];
const G = [...Array(256)].map(() => { const a = rnd() * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const g = (i, j, dx, dy) => { const v = G[P[P[(xi + i) & 255] + ((yi + j) & 255)]]; return v[0] * dx + v[1] * dy; };
  const u = fade(xf), v = fade(yf);
  const a = g(0, 0, xf, yf), b = g(1, 0, xf - 1, yf), c = g(0, 1, xf, yf - 1), d = g(1, 1, xf - 1, yf - 1);
  return (a + u * (b - a)) + v * ((c + u * (d - c)) - (a + u * (b - a))); // ~[-0.7, 0.7]
}
const fbm = (x, y, o = 5) => { let t = 0, a = 1, f = 1, n = 0; for (let i = 0; i < o; i++) { t += a * noise(x * f, y * f); n += a; a *= 0.5; f *= 2.03; } return t / n; };

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'textures');
for (const [W, H, quality] of SIZES) {
  const img = Buffer.alloc(W * H * 3);
  const cloudImg = Buffer.alloc(W * H * 3);
  const veinImg = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  // a slight diagonal grain, lower left to upper right, like the slab in the reference
  const x0 = x / 420, y0 = y / 420, u = x0 * 0.94 + y0 * 0.34, v = -x0 * 0.34 + y0 * 0.94;
  const wx = fbm(u + 3.1, v * 1.4 + 1.7, 4), wy = fbm(u - 2.3, v * 1.4 + 4.9, 4);
  const pu = u + 1.15 * wx, pv = v + 1.15 * wy;
  const n1 = fbm(pu * 0.9, pv * 1.25, 7) * 2.2;
  const r1 = 1 - Math.abs(n1);
  const veinA = Math.pow(Math.max(0, r1), 44);
  const haloA = Math.pow(Math.max(0, r1), 7);
  const r2 = 1 - Math.abs(fbm(pu * 2.2 + 7, pv * 2.8 - 3, 6) * 2.2);
  const veinB = Math.pow(Math.max(0, r2), 70);
  const c = fbm(u * 0.7 + 11, v * 0.9 - 5, 7);
  const cloud = Math.max(0, c * 1.5 + 0.12);
  const mottle = Math.max(0, fbm(u * 6 + 40, v * 6 - 9, 4) * 1.6) * cloud;
  const under = Math.min(1, 0.11 * cloud + 0.06 * mottle + 0.05 * haloA); // the clouding
  const shade = Math.min(1, under + 0.40 * veinA + 0.16 * veinB); // 0 = white
  // 0 is white; the darkest vein is a warm grey (about stone-400), so the hero's text keeps its contrast
  const i = (y * W + x) * 3;
  img[i] = Math.round(255 - shade * (255 - 120));
  img[i + 1] = Math.round(255 - shade * (255 - 116));
  img[i + 2] = Math.round(255 - shade * (255 - 112));
  cloudImg[i] = Math.round(255 - under * (255 - 120));
  cloudImg[i + 1] = Math.round(255 - under * (255 - 116));
  cloudImg[i + 2] = Math.round(255 - under * (255 - 112));
  // multiply layer: what the clouding is multiplied by to give the full slab, per channel
  for (let k = 0; k < 3; k++) veinImg[i + k] = Math.min(255, Math.round((255 * img[i + k]) / Math.max(1, cloudImg[i + k])));
  }
  const file = join(root, `marble-${W}.webp`);
  await sharp(img, { raw: { width: W, height: H, channels: 3 } }).webp({ quality, effort: 6 }).toFile(file);
  console.log(`Wrote ${file}`);
  await sharp(cloudImg, { raw: { width: W, height: H, channels: 3 } }).webp({ quality, effort: 6 }).toFile(join(root, `marble-cloud-${W}.webp`));
  await sharp(veinImg, { raw: { width: W, height: H, channels: 3 } }).webp({ quality, effort: 6 }).toFile(join(root, `marble-veins-${W}.webp`));
  console.log(`Wrote marble-cloud-${W}.webp and marble-veins-${W}.webp`);
}
