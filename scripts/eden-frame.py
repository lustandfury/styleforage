"""Carves the gilded frame around the painting on /eden (pages/Eden.tsx) and weaves the damask wall behind it.

    python3 scripts/eden-frame.py        (needs numpy, scipy and pillow)

The frame is a height map (mouldings, carved leaves, beads) lit from above and coloured as worn gilding, with
a see-through opening of exactly 9:16. If you change PAD, M, W or H, change the numbers in components/eden.css too.
Writes public/images/eden/frame.webp and public/images/eden/damask.svg.
"""
import math
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur

W, H = 720, 1280      # the opening
M = 170               # width of the moulding
PAD = 34              # room for carving that breaks past the outer edge
TW, TH = W + 2 * (M + PAD), H + 2 * (M + PAD)
OUT = 'public/images/eden/'
rng = np.random.default_rng(7)

yy, xx = np.mgrid[0:TH, 0:TW].astype(np.float32)
# distance in from the outer edge (t) and position along the side from its middle (s)
dx = np.minimum(xx - PAD, TW - 1 - PAD - xx)
dy = np.minimum(yy - PAD, TH - 1 - PAD - yy)
t = np.minimum(dx, dy)
horizontal = dy < dx
s = np.where(horizontal, xx - (TW - 1) / 2, yy - (TH - 1) / 2)
side = np.where(horizontal, W + 2 * M, H + 2 * M)

# --- the mouldings, outside to inside
prof_t = [0, 5, 12, 20, 30, 48, 66, 74, 80, 96, 112, 122, 127, 145, 150, 158, 170]
prof_h = [0, 16, 20, 19, 33, 45, 40, 30, 26, 14, 12, 18, 24, 24, 17, 15, 4]
h = np.interp(t, prof_t, prof_h).astype(np.float32)
h = blur(h, 1.2)

def repeat(n_target):
    """phase 0..1 along the side, a whole number of repeats, mirrored about the middle"""
    n = np.round(side / 2 / n_target)
    return (np.abs(s) / (side / 2) * n) % 1

# leaf tips along the crest, gadroons in the cove, a row of beads by the painting
p = repeat(46)
q = (t - 22) / 50
inb = (q > 0) & (q < 1)
w = np.sqrt(np.clip(1 - (2 * q - 1) ** 2, 0, 1)) * (.40 + .08 * np.cos(q * 6 * math.pi))
v = np.abs(p - .5 - .12 * (q - .5))
leaf = np.sqrt(np.clip(1 - (v / np.maximum(w, 1e-3)) ** 2, 0, 1))
leaf *= 1 - .35 * np.exp(-(v / .035) ** 2) - .12 * (np.cos((v * 9 + q * 3) * 2 * math.pi) > .55)
h += np.where(inb, leaf * 11, 0)
p = repeat(17)
q = (t - 82) / 36
g = np.sqrt(np.clip(1 - ((p - .5) / .46) ** 2, 0, 1)) * np.sqrt(np.clip(np.sin(np.clip(q, 0, 1) * math.pi), 0, 1))
h += g * 7
p = repeat(15)
b = np.clip(1 - ((p - .5) * 15 / 6.6) ** 2 - ((t - 136) / 6.6) ** 2, 0, 1)
h += np.sqrt(b) * 9

# --- carving stamped on top
carve = np.zeros_like(h)

def window(cx, cy, r):
    return (slice(max(0, int(cy - r)), min(TH, int(cy + r) + 1)), slice(max(0, int(cx - r)), min(TW, int(cx + r) + 1)))

def stamp(win, z):
    carve[win] = np.maximum(carve[win], z)

def acanthus(x, y, ang, length, width, height, curl=0.0):
    """a lobed, veined leaf from (x, y), pointing along ang (radians)"""
    win = window(x + math.cos(ang) * length / 2, y + math.sin(ang) * length / 2, length * .75 + width)
    X, Y = xx[win] - x, yy[win] - y
    u = (X * math.cos(ang) + Y * math.sin(ang)) / length
    v = (-X * math.sin(ang) + Y * math.cos(ang)) - curl * length * np.clip(u, 0, 1) ** 2
    ok = (u > 0) & (u < 1)
    uc = np.clip(u, 0, 1)
    lobes = .74 + .26 * np.abs(np.sin((uc * 4.6 + np.abs(v) / width * .55) * math.pi)) ** .7
    half = width * np.clip(np.sin(np.pi * uc ** .72), 0, 1) ** .8 * lobes + 1e-3
    r = np.abs(v) / half
    z = np.sqrt(np.clip(1 - r ** 2.4, 0, 1))
    veins = .16 * (np.cos((uc * 9.2 - np.abs(v) / width * 1.6) * 2 * math.pi) * .5 + .5) * np.clip(r * 2, 0, 1)
    z = z * (1 - veins) - .34 * np.exp(-(v / (width * .07)) ** 2) * (1 - uc)
    stamp(win, np.where(ok & (r < 1), (6 + np.clip(z, 0, 1) * height * (.55 + .65 * np.sin(np.pi * uc ** .8))), 0))

def tube(points, r0, r1, height):
    """a rounded, tapering scroll along points"""
    n = len(points)
    for i, (x, y) in enumerate(points):
        r = r0 + (r1 - r0) * i / (n - 1)
        win = window(x, y, r + 1)
        d2 = (xx[win] - x) ** 2 + (yy[win] - y) ** 2
        stamp(win, np.where(d2 < r * r, 5 + height * np.sqrt(np.clip(1 - d2 / (r * r), 0, 1)), 0))

def boss(x, y, r, height):
    tube([(x, y), (x, y)], r, r, height)

# corners: a shell of leaves springing from the corner, one long leaf running down each side
for sx in (0, 1):
    for sy in (0, 1):
        ox, oy = (PAD if sx == 0 else TW - 1 - PAD), (PAD if sy == 0 else TH - 1 - PAD)
        ix, iy = (1 if sx == 0 else -1), (1 if sy == 0 else -1)
        A = lambda a: math.atan2(iy * math.sin(a), ix * math.cos(a))
        hand = ix * iy
        cx, cy = ox + ix * 62, oy + iy * 62
        acanthus(cx + ix * 4, cy - iy * 4, A(math.radians(3)), 205, 40, 26, .10 * hand)
        acanthus(cx - ix * 4, cy + iy * 4, A(math.radians(87)), 205, 40, 26, -.10 * hand)
        for deg, ln, wd in ((-32, 82, 22), (122, 82, 22), (-62, 66, 18), (152, 66, 18), (24, 104, 26), (66, 104, 26)):
            acanthus(cx, cy, A(math.radians(deg)), ln, wd, 27)
        acanthus(cx - ix * 12, cy - iy * 12, A(math.radians(45)), 138, 36, 34)
        acanthus(cx + ix * 10, cy + iy * 10, A(math.radians(225)), 84, 30, 32)
        boss(cx, cy, 15, 40)
        for k in range(8):
            boss(cx + 21 * math.cos(k * math.pi / 4), cy + 21 * math.sin(k * math.pi / 4), 5, 34)

# middles: a palmette on each side, larger at the top
def middle(x, y, out, k):
    along = out + math.pi / 2
    for sgn in (1, -1):
        a = along if sgn > 0 else along + math.pi
        acanthus(x + sgn * 8 * math.cos(along), y + sgn * 8 * math.sin(along), a, 175 * k, 30 * k, 24, -.05 * sgn)
    for deg in (-66, 66, -40, 40, -18, 18, 0):
        acanthus(x, y, out + math.radians(deg), (92 - abs(deg) * .35) * k, 17 * k, 30)
        acanthus(x, y, out + math.pi + math.radians(deg * .8), (62 - abs(deg) * .2) * k, 14 * k, 26)
    boss(x, y, 14 * k, 40)

mx, my = (TW - 1) / 2, (TH - 1) / 2
middle(mx, PAD + 62, -math.pi / 2, 1.05)
middle(mx, TH - 1 - PAD - 62, math.pi / 2, .95)
middle(PAD + 60, my, math.pi, .9)
middle(TW - 1 - PAD - 60, my, 0, .9)

# lay the carving over the mouldings; nothing may hang over the painting
opening = (t >= M)
solid = ((t > 0) | (carve > 0)) & ~opening
ground = blur(np.maximum(h, 0), 7) * .62
h = np.where(carve > 0, np.maximum(ground + carve, h * .8), np.maximum(h, 0))
h = np.where(solid, h, 0)
h = blur(h, .8)

# --- light it: a picture light above, a little to the left
gy, gx = np.gradient(h)
nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
nx, ny = -gx * nz, -gy * nz
def light(lx, ly, lz):
    n = math.sqrt(lx * lx + ly * ly + lz * lz)
    return np.clip((nx * lx + ny * ly + nz * lz) / n, 0, 1)
key = light(-.35, -.85, .75)
half = light(-.18, -.44, 1.0)
back = light(.5, .8, .5)
hollow = np.clip((blur(h, 9) - h) / 14, 0, 1)          # grime settles in the hollows
grain = blur(rng.standard_normal(h.shape), 1.1)
cloud = blur(rng.standard_normal(h.shape), 26); cloud /= cloud.std()
tone = .04 + .66 * key ** 1.6 + .10 * back + .42 * half ** 26 + .02 * grain * 3 + .022 * cloud
tone *= 1 - .74 * hollow
tone *= 1.08 - .26 * (yy / TH)                           # the light falls off down the wall
stops = [0, .16, .34, .52, .70, .86, 1.0]
cols = np.array([[20, 11, 4], [62, 36, 12], [122, 80, 28], [176, 128, 52], [215, 172, 84], [242, 212, 134], [255, 243, 204]])
tone = np.clip(tone, 0, 1)
rgb = np.stack([np.interp(tone, stops, cols[:, c]) for c in range(3)], -1)
# worn high points show the red clay under the gold
wear = np.clip((h - blur(h, 6)) / 7, 0, 1) * np.clip(blur(rng.standard_normal(h.shape), 5) * 14 - .5, 0, 1)
rgb = rgb * (1 - .32 * wear[..., None]) + np.array([112, 44, 22]) * (.32 * wear[..., None])
alpha = np.clip(blur(solid.astype(np.float32), .7), 0, 1)
alpha = np.where(opening, 0, alpha)
img = Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
img.save(OUT + 'frame.webp', quality=80, method=6)
print('frame', img.size)

# --- the damask: the period's ogee lattice of leaves, around an apple where the fruit is usually a pomegranate. One tile, half-drop repeat
def leaf_path(x, y, ang, ln, wd):
    c, s_ = math.cos(ang), math.sin(ang)
    P = lambda u, v: f'{x + u * c - v * s_:.1f} {y + u * s_ + v * c:.1f}'
    return f'M{P(0, 0)}C{P(ln * .25, -wd)} {P(ln * .7, -wd * .8)} {P(ln, 0)}C{P(ln * .7, wd * .8)} {P(ln * .25, wd)} {P(0, 0)}Z'

TX, TY = 240, 400
def motif(cx, cy):
    d, line = [], []
    # the ogee, as a run of leaves climbing each side
    for sgn in (1, -1):
        f = lambda k: (cx + sgn * (TX / 2) * math.sin(math.pi * k) ** 1.0 * 1.0, cy + TY / 2 - k * TY)
        N = 15
        for i in range(N):
            k = (i + .3) / N
            x, y = f(k); x2, y2 = f(k + .01)
            a = math.atan2(y2 - y, x2 - x)
            for w_, l_ in ((-.62, 25), (.62, 25)):
                d.append(leaf_path(x, y, a + w_, l_, 7))
        line.append('M' + 'L'.join('%.1f %.1f' % f(k) for k in np.linspace(0, 1, 40)))
    # the apple, its stalk and two leaves, on a spray of foliage
    y0 = cy - 6
    X = lambda v: f'{cx + v:.1f}'
    Y = lambda v: f'{y0 + v:.1f}'
    apple = lambda k: (f'M{X(0)} {Y(-24 * k)}C{X(12 * k)} {Y(-40 * k)} {X(46 * k)} {Y(-38 * k)} {X(45 * k)} {Y(-2 * k)}'
                       f'C{X(44 * k)} {Y(26 * k)} {X(20 * k)} {Y(48 * k)} {X(0)} {Y(38 * k)}'
                       f'C{X(-20 * k)} {Y(48 * k)} {X(-44 * k)} {Y(26 * k)} {X(-45 * k)} {Y(-2 * k)}'
                       f'C{X(-46 * k)} {Y(-38 * k)} {X(-12 * k)} {Y(-40 * k)} {X(0)} {Y(-24 * k)}Z')
    d.append(apple(1))
    d.append(leaf_path(cx, y0 - 26, math.radians(-90), 40, 3))
    d.append(leaf_path(cx + 2, y0 - 38, math.radians(-38), 44, 11))
    d.append(leaf_path(cx - 2, y0 - 38, math.radians(-142), 44, 11))
    for sgn in (1, -1):
        for deg, ln, wd, oy in ((78, 66, 11, 58), (44, 62, 11, 62), (14, 50, 9, 66)):
            d.append(leaf_path(cx, y0 + oy, math.radians(90 - sgn * deg), ln, wd))
    return ''.join(d), ''.join(line), apple(.8)

shapes, lines, inner = '', '', ''
for cx, cy in ((TX / 2, TY / 2), (0, 0), (TX, 0), (0, TY), (TX, TY)):
    a, b_, c_ = motif(cx, cy)
    shapes += a; lines += b_; inner += c_
svg = (f"<svg xmlns='http://www.w3.org/2000/svg' width='{TX}' height='{TY}' viewBox='0 0 {TX} {TY}'>"
       f"<path fill='#2c4f94' fill-opacity='.3' d='{shapes}'/>"
       f"<path fill='none' stroke='#2c4f94' stroke-opacity='.36' stroke-width='3' d='{lines}'/>"
       f"<path fill='none' stroke='#14284f' stroke-width='2.5' d='{inner}'/></svg>")
open(OUT + 'damask.svg', 'w').write(svg)
print('damask', len(svg))
