/**
 * The 404 illustration: a bitten apple resting in the coils of a gold snake, which rears up behind it and flicks its
 * tongue at the stem (the Eden story behind the brand's apple). Engraving-style line art in the page's ink
 * (currentColor) with the wordmark's foil gold. The snake is computed, not hand-plotted: a tapered tube spirals 2.4
 * turns into a pile (shrinking as it climbs), and each stretch is drawn behind or in front of the apple by which side
 * of the coil it is on; then the neck rises in an S to the head. Each stretch gets a shadow band away from the light,
 * scale bands, dorsal diamonds and a highlight, its lines cut out of the gold (page colour) like gold leaf; the eye is a faceted ruby in a gold bezel with four beads. Drawn in 0 0 240 260; the artwork itself sits in 28 50 200 200.
 */
const INK = 'currentColor';
// The snake is gold leaf: its lines are cut out of the gold, showing the page behind
const KO = 'style="stroke:var(--color-sand-50)"';
const PAPER_FILL = 'style="fill:var(--color-sand-50)"';
const f = (n: number) => Math.round(n * 10) / 10;
const cx = 120;
// Spiral: a decreases (clockwise on screen), from front-left to the right side, 2.6 turns
const TURNS = 2.4, A1 = -4 * Math.PI, A0 = A1 + TURNS * 2 * Math.PI;
const N = 900;
type Pt = { x: number; y: number; w: number; front: boolean };
type NPt = Pt & { nx: number; ny: number; tx: number; ty: number };
const pts: Pt[] = [];
for (let i = 0; i <= N; i++) {
  const u = i / N, a = A0 + (A1 - A0) * u;
  const r = 94 - 28 * u, ry = 25 - 8 * u, cy = 214 - 46 * u;
  const taper = Math.min(1, u / 0.13);
  const w = (1.5 + (19 - 1.5) * Math.sin(taper * Math.PI / 2)) * (1 - 0.18 * u);
  pts.push({ x: cx + r * Math.cos(a), y: cy + ry * Math.sin(a), w, front: Math.sin(a) > -0.04 });
}
// Neck: from the end of the spiral, up the right side and over toward the apple
const E = pts[N];
const bez = (p0: number, p1: number, p2: number, p3: number, t: number) => { const m = 1 - t; return m*m*m*p0 + 3*m*m*t*p1 + 3*m*t*t*p2 + t*t*t*p3; };
const NP = [[E.x, E.y], [E.x + 30, E.y - 40], [E.x + 32, 44], [E.x - 12, 60]];
const neck: Pt[] = [];
for (let i = 1; i <= 160; i++) {
  const t = i / 160;
  neck.push({ x: bez(NP[0][0], NP[1][0], NP[2][0], NP[3][0], t), y: bez(NP[0][1], NP[1][1], NP[2][1], NP[3][1], t), w: E.w - (E.w - 11) * t, front: true });
}
function normals(arr: Pt[]): NPt[] {
  return arr.map((p, i) => {
    const a = arr[Math.max(0, i - 1)], b = arr[Math.min(arr.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    return { ...p, nx: -dy / l, ny: dx / l, tx: dx / l, ty: dy / l };
  });
}
const all = normals([...pts, ...neck]);
// split into runs of same front/back
const runs: { front: boolean; pts: NPt[] }[] = []; let cur: { front: boolean; pts: NPt[] } | null = null;
all.forEach((p, i) => { if (!cur || cur.front !== p.front) { if (cur) cur.pts.push(p); cur = { front: p.front, pts: [p] }; runs.push(cur); } else cur.pts.push(p); });
const off = (p: NPt, k: number): [number, number] => [p.x + p.nx * p.w / 2 * k, p.y + p.ny * p.w / 2 * k];
const line = (arr: [number, number][]) => 'M' + arr.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
// light from upper left: the shaded side is the one whose normal faces away
const L = [-0.25, -0.97];
function tube(run: { pts: NPt[] }) {
  const P = run.pts; let s = '';
  const left = P.map((p) => off(p, 1)), right = P.map((p) => off(p, -1));
  s += `<path d="${line([...left, ...right.reverse()])} Z" fill="url(#nf-gold)"/>`;
  // shadow band on the side away from the light
  const sh = P.map((p) => { const d = p.nx * L[0] + p.ny * L[1]; return { p, k: d > 0 ? -1 : 1 }; });
  const shOuter = sh.map(({ p, k }) => off(p, k)), shInner = sh.map(({ p, k }) => off(p, k * 0.15));
  s += `<path d="${line([...shOuter, ...shInner.reverse()])} Z" fill="#7a5f20" opacity=".45"/>`;
  // scale bands across the tube
  let acc = 0; const bands: string[] = [];
  for (let i = 1; i < P.length; i++) {
    acc += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
    if (acc >= 3.6 && P[i].w > 4) { acc = 0; const [ax, ay] = off(P[i], 0.92), [bx, by] = off(P[i], -0.92); bands.push(`M${f(ax)} ${f(ay)} L${f(bx)} ${f(by)}`); }
  }
  s += `<path d="${bands.join('')}" ${KO} stroke-width=".4" opacity=".75"/>`;
  // dorsal diamonds
  acc = 0; const dia: string[] = [];
  for (let i = 1; i < P.length; i++) {
    acc += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
    const p = P[i];
    if (acc >= 11 && p.w > 8) {
      acc = 0; const h = p.w * 0.32, l = 4.2;
      const q = (u: number, v: number) => `${f(p.x + p.tx * u + p.nx * v)} ${f(p.y + p.ty * u + p.ny * v)}`;
      dia.push(`M${q(-l, 0)} L${q(0, h)} L${q(l, 0)} L${q(0, -h)} Z`);
    }
  }
  s += `<path d="${dia.join('')}" fill="#8a6c25" fill-opacity=".35" ${KO} stroke-width=".55"/>`;
  // highlight
  const hl = P.filter((p) => p.w > 5).map((p) => { const d = p.nx * L[0] + p.ny * L[1]; return off(p, d > 0 ? 0.48 : -0.48); });
  if (hl.length > 2) s += `<path d="${line(hl)}" stroke="#fbf0c4" stroke-width=".9" opacity=".6"/>`;
  // edges (no caps across cut ends)
  s += `<path d="${line(left)}" ${KO} stroke-width="1.6"/><path d="${line(P.map((p) => off(p, -1)))}" ${KO} stroke-width="1.6"/>`;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
}
// Apple
const APPLE = 'M120 94 C101 76 60 80 57 122 C54 160 80 196 104 196 C112 196 115 192 120 192 C125 192 128 196 136 196 C156 196 178 170 182 142 A23 23 0 0 1 177 98 C171 78 139 76 120 94 Z';
let hatch = '', cross = '';
for (let i = -8; i < 40; i++) { const x = 40 + i * 3.6; cross += `M${x} 70 L${x + 60} 210 `; }
for (let i = -12; i < 30; i++) { const x = 30 + i * 4.2; hatch += `M${x} 210 L${x + 70} 70 `; }
let contour=''; for (let i=0;i<9;i++){ const k=i*3.2; contour+=`M${152-k*0.3} ${188-k} C${168-k} ${178-k} ${178-k*0.8} ${160-k} ${180-k*0.6} ${142-k*1.2} `; }
const apple = `
<path d="${APPLE}" ${PAPER_FILL}/>
<g clip-path="url(#nf-apl)" stroke="${INK}" fill="none" stroke-linecap="round">
  <path d="${hatch}" stroke-width=".55" opacity=".85" mask="url(#nf-shade)"/>
  <path d="${cross}" stroke-width=".45" opacity=".75" mask="url(#nf-shade2)"/>
  <path d="M64 168 C90 186 150 186 178 162" stroke-width="5" opacity=".08"/>
  <path d="M84 110 C80 124 82 140 88 150" stroke-width="1" opacity=".7"/>
  <path d="M116 100 C118 104 120 104 124 100" stroke-width="1.2"/>
</g>
<path d="M76 114 C78 104 86 98 94 97" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".9"/>
<path d="${APPLE}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M120 97 C119 86 118 76 113 66" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
<path d="M123 76 C112 58 90 54 76 58 C84 74 106 82 123 76 Z" ${PAPER_FILL} stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M120 74 C108 68 94 63 80 59 M110 70 L106 62 M100 67 L94 59 M92 64 L86 58 M110 70 L102 74 M100 67 L91 70 M92 64 L84 66" stroke="${INK}" stroke-width=".7" fill="none" stroke-linecap="round"/>`;
// Head at the neck's end, pointing along its tangent
const H = all[all.length - 1];
const ang = Math.atan2(H.ty, H.tx) * 180 / Math.PI;
const head = `<g transform="translate(${f(H.x)} ${f(H.y)}) rotate(${f(ang)}) scale(1.25 ${Math.cos(ang * Math.PI / 180) < 0 ? -1.25 : 1.25})">
  <path class="nf-tongue" d="M23.5 1 L32 1 L36 -2.6 M32 1 L36 4.4" stroke="#9e1c22" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-5 -4.3 C0 -5.6 3 -8.6 8.5 -9 C14.5 -9.2 20.5 -5.4 24 0 C20.5 4.8 14.5 7.3 8.5 7.3 C3 7.1 0 5.6 -5 4.3 Z" fill="url(#nf-gold)" ${KO} stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M-5 4.3 C0 5.6 3 7.1 8.5 7.3 C14.5 7.3 20.5 4.8 24 0 C18 3 10 4 -5 2 Z" fill="#7a5f20" opacity=".45"/>
  <path d="M4 4.6 C10 3.8 17 3 23.4 1.2" ${KO} stroke-width=".8" fill="none" stroke-linecap="round"/>
  <path d="M5 -8.4 C8 -6.4 11.5 -6.4 15.5 -7.6 M8.5 -9.2 L9.4 -6.6 M17.5 -6.6 C18.6 -4.8 19 -3.6 18.6 -2.4 M1.5 -6.4 C.5 -3 .5 1 1.5 5" ${KO} stroke-width=".5" fill="none" opacity=".65" stroke-linecap="round"/>
  <path d="M0 -6.8 l2.2 -.8 M-1 6.4 l2.2 .6" ${KO} stroke-width=".4" opacity=".5"/>
  <g transform="translate(13.2 -3.3)">
    <ellipse rx="3.5" ry="3.1" style="fill:var(--color-sand-50)"/>
    <ellipse rx="3" ry="2.6" fill="url(#nf-gold)"/>
    <circle cx="-2.9" cy="0" r=".45" fill="#f1de9a"/><circle cx="2.9" cy="0" r=".45" fill="#f1de9a"/><circle cx="0" cy="-2.55" r=".45" fill="#f1de9a"/><circle cx="0" cy="2.55" r=".45" fill="#f1de9a"/>
    <ellipse rx="2.35" ry="2.05" fill="url(#nf-ruby)" stroke="#3d040c" stroke-width=".25"/>
    <path d="M-.9 -.8 L.9 -.8 L1.25 0 L.9 .8 L-.9 .8 L-1.25 0 Z" fill="#e0283c" stroke="#ff8f9b" stroke-width=".18" opacity=".95"/>
    <path d="M-.9 -.8 L-1.65 -1.5 M.9 -.8 L1.65 -1.5 M1.25 0 L2.35 0 M.9 .8 L1.65 1.5 M-.9 .8 L-1.65 1.5 M-1.25 0 L-2.35 0 M0 -.8 L0 -2.05 M0 .8 L0 2.05" stroke="#ff8f9b" stroke-width=".16" opacity=".7"/>
    <path d="M-1.25 0 L-.9 -.8 L0 -.8 L-.4 -1.9 Z" fill="#ffc2c8" opacity=".55"/>
    <ellipse cx=".75" cy="-.95" rx=".55" ry=".32" fill="#fff" opacity=".95" transform="rotate(-25 .75 -.95)"/>
    <circle cx="-.9" cy=".9" r=".18" fill="#fff" opacity=".7"/>
  </g>
  
  <path d="M9.6 -7.2 C12 -8.6 15 -8.4 17.2 -6.4" ${KO} stroke-width=".9" fill="none" stroke-linecap="round"/>
  <path d="M21 -2.2 c.6 -.3 1.1 -.2 1.4 .2" ${KO} stroke-width=".7" fill="none" stroke-linecap="round"/>
</g>`;
const back = runs.filter((r) => !r.front).map(tube).join('');
const front = runs.filter((r) => r.front).map(tube).join('');
export const NOT_FOUND_ART = `<defs>
<linearGradient id="nf-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6c25"/><stop offset=".35" stop-color="#c9aa52"/><stop offset=".5" stop-color="#e9d38c"/><stop offset=".65" stop-color="#c2a24c"/><stop offset="1" stop-color="#7a5f20"/></linearGradient>
<clipPath id="nf-apl"><path d="${APPLE}"/></clipPath>
<radialGradient id="nf-sg" cx=".32" cy=".28" r=".85"><stop offset=".38" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
<radialGradient id="nf-ruby" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ff5a6c"/><stop offset=".45" stop-color="#c8102e"/><stop offset=".85" stop-color="#7a0718"/><stop offset="1" stop-color="#4a0410"/></radialGradient>
<radialGradient id="nf-sg2" cx=".28" cy=".22" r=".9"><stop offset=".52" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
<mask id="nf-shade2"><rect x="0" y="0" width="240" height="260" fill="url(#nf-sg2)"/></mask>
<mask id="nf-shade"><rect x="0" y="0" width="240" height="260" fill="url(#nf-sg)"/></mask>
</defs>
${back}${apple}${front}${head}`;
