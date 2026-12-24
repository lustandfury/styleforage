/**
 * Carves "design" into public/images/carved-design.webp, the picture its hover reveals (components/variants/
 * CarvedWord.tsx): a V-cut inscription lit from the upper left, as letters are cut in architecture. Each pixel's depth
 * is its distance from the letter's edge, so the two faces of a stroke meet in a ridge and the serifs come to points;
 * the stone inside has the site's marble veins and a little grain.
 * Run by hand after changing the outlines or the look: `npx tsx scripts/carve-headline.mjs` (with CHROME=<path> to use
 * an installed Chrome). Not part of the build.
 */
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { CARVE_BOX, CARVED_LETTERS } from '../components/variants/carvedDesign.ts';

const root = new URL('..', import.meta.url);
const marble = `data:image/webp;base64,${readFileSync(new URL('public/images/textures/marble-1600.webp', root)).toString('base64')}`;
/** The picture's width: three pixels to each CSS pixel at the headline's largest size (3.4em of 76px) */
const WIDTH = 776;

const browser = await puppeteer.launch({ headless: true, args: process.env.CHROME ? ['--no-sandbox'] : [], executablePath: process.env.CHROME });
const page = await browser.newPage();
// Given as text so that tsx leaves the function alone (its helpers don't exist in the page)
const carve = `async ({ letters, box, marble, width }) => {
  const s = (width * 2) / box.width, W = Math.round(box.width * s), H = Math.round(box.height * s); // twice over, then halved
  const stone = new Image(); stone.src = marble; await stone.decode();
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const tx = canvas(W, H).getContext('2d', { willReadFrequently: true });
  tx.drawImage(stone, 0, 0, W, H);
  const tex = tx.getImageData(0, 0, W, H).data;

  const m = canvas(W, H).getContext('2d', { willReadFrequently: true });
  m.setTransform(s, 0, 0, s, -box.x * s, -box.y * s);
  for (const d of letters) m.fill(new Path2D(d));
  const a = m.getImageData(0, 0, W, H).data;
  const alpha = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : a[(y * W + x) * 4 + 3] / 255);

  // each pixel's distance to the nearest point outside the letter (Felzenszwalb and Huttenlocher's transform)
  const pass = (f) => {
    const n = f.length, d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    let k = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let x;
      while (true) { x = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); if (x <= z[k]) k--; else break; }
      v[++k] = q; z[k] = x; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
    return d;
  };
  let dist = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) dist[i] = a[i * 4 + 3] > 127 ? 1e12 : 0;
  for (let x = 0; x < W; x++) {
    const column = new Float64Array(H);
    for (let y = 0; y < H; y++) column[y] = dist[y * W + x];
    const d = pass(column);
    for (let y = 0; y < H; y++) dist[y * W + x] = d[y];
  }
  for (let y = 0; y < H; y++) dist.set(pass(dist.slice(y * W, y * W + W)), y * W);
  dist = dist.map(Math.sqrt);
  const soft = new Float64Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let t = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += dist[(y + j) * W + x + i];
    soft[y * W + x] = t / 9;
  }

  const big = canvas(W, H), bx = big.getContext('2d');
  const img = bx.createImageData(W, H), px = img.data;
  const L = [-0.6, -0.72, 0.5], len = Math.hypot(...L);
  // White marble, matte: neutral greys, never cream, and close enough together not to shine like metal
  const ramp = [[0, [122, 122, 123]], [0.3, [160, 160, 161]], [0.55, [214, 214, 214]], [1, [253, 253, 253]]];
  const tone = (v) => {
    let i = 1; while (i < ramp.length - 1 && v > ramp[i][0]) i++;
    const [a0, c0] = ramp[i - 1], [a1, c1] = ramp[i], t = Math.min(1, Math.max(0, (v - a0) / (a1 - a0)));
    return c0.map((c, k) => c + (c1[k] - c) * t);
  };
  let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, cover = alpha(x, y), grain = (rand() - 0.5) * 16;
    let c = null;
    if (cover > 0) {
      const nx = 1.25 * (soft[i + 1] - soft[i - 1]) / 2, ny = 1.25 * (soft[i + W] - soft[i - W]) / 2;
      const light = Math.max(0, (nx * L[0] + ny * L[1] + L[2]) / (Math.hypot(nx, ny, 1) * len));
      const vein = (tex[i * 4] - 244) * 0.5;
      c = tone(light).map((v) => v + grain + vein);
    }
    // the sharp edge of the cut: it catches light below and to the right, and darkens above and to the left
    const lip = Math.max(0, alpha(x - 3, y - 3) - cover), arris = Math.max(0, alpha(x + 2, y + 2) - cover);
    const under = lip > arris ? [255, 255, 255] : [134, 134, 135];
    const edge = Math.max(lip, arris * 0.45) * (1 - cover);
    const total = cover + edge;
    if (total <= 0) continue;
    for (let k = 0; k < 3; k++) px[i * 4 + k] = ((c ? c[k] * cover : 0) + under[k] * edge) / total;
    px[i * 4 + 3] = total * 255;
  }
  bx.putImageData(img, 0, 0);
  const small = canvas(W / 2, Math.round(H / 2)), sx = small.getContext('2d');
  sx.imageSmoothingQuality = 'high';
  sx.drawImage(big, 0, 0, small.width, small.height);
  return small.toDataURL('image/png');
}`;
const url = await page.evaluate(`(${carve})(${JSON.stringify({ letters: CARVED_LETTERS, box: CARVE_BOX, marble, width: WIDTH })})`);
await browser.close();
const file = new URL('public/images/carved-design.webp', root).pathname;
await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 84, alphaQuality: 90 }).toFile(file);
console.log('wrote', file);
