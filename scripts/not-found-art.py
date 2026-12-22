"""Paints the 404 picture (pages/NotFound.tsx): two gilded 4s set into the serpent-and-apple painting, so the bitten
apple is the 0 between them.

    python3 scripts/not-found-art.py     (needs numpy, scipy, pillow, fonttools and brotli)

The 4s are the site's own serif, given a rounded face, lit from the upper left like the apple, and dimmed and cracked
like the canvas around them. The leaves, the snake and the mossy branch are cut out of the painting by their brightness
(it is near black behind them) and laid back over the 4s with a soft shadow, so the numerals stand among them.
The tongue is lifted out onto its own small picture, so the page can flick it.

Reads design/not-found/serpent-apple.webp; writes public/images/not-found/serpent.webp and tongue.webp. If the tongue's
box (TONGUE) changes, change its numbers in components/notFound.css. Then run scripts/responsive-images.mjs.
"""
import io
import os
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

SRC = 'design/not-found/serpent-apple.webp'
OUT = 'public/images/not-found/'
FONT = 'node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2'
# Each 4: its left edge, top and height, in the painting's pixels
FOURS = [(262, 262, 392), (1034, 262, 392)]
TONGUE = (764, 274, 816, 328)

blur = nd.gaussian_filter
painting = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W = painting.shape[:2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def polygon(*points):
    im = Image.new('L', (W, H))
    ImageDraw.Draw(im).polygon(points, fill=255)
    return np.asarray(im) > 0


# --- the tongue: keep it for its own picture, and paint the dark back in where it was
tx0, ty0, tx1, ty1 = TONGUE
box = np.zeros((H, W), bool)
box[ty0:ty1, tx0:tx1] = True
# Only what is pinker than the dark, the coil behind and the apple's rim, inside the tongue's own outline
outline = polygon((769, 279), (778, 279), (794, 304), (812, 305), (812, 317), (792, 311), (789, 323), (781, 323), (781, 303))
pink = blur(painting[..., 0] - painting[..., 2], 0.5)
strength = np.clip((pink - 30) / 45, 0, 1) * blur(outline.astype(np.float32), 0.8)
hole = nd.binary_dilation(strength > 0.08, iterations=3) & box
clean = painting.copy()
keep = (~hole).astype(np.float32)
for c in range(3):
    # Average of the surroundings, reaching further where the hole is wider
    fill = np.zeros((H, W), np.float32)
    done = np.zeros((H, W), bool)
    for s in (2, 4, 8):
        weight = blur(keep, s)
        ok = (weight > 0.12) & ~done
        fill[ok] = (blur(painting[..., c] * keep, s) / np.maximum(weight, 1e-4))[ok]
        done |= ok
    clean[..., c] = np.where(hole, fill, painting[..., c])
soft = blur(hole.astype(np.float32), 1.0)[..., None]
clean = np.where(hole[..., None], clean, painting * (1 - soft) + clean * soft)

# --- the 4s, as a mask
font = instantiateVariableFont(TTFont(FONT), {'wght': 700})
font.flavor = None
ttf = io.BytesIO()
font.save(ttf)
numerals = Image.new('L', (W, H))
for left, top, height in FOURS:
    ttf.seek(0)
    # Draw large, crop to the ink, and size the ink itself
    big = Image.new('L', (1600, 1600))
    ImageDraw.Draw(big).text((200, 100), '4', font=ImageFont.truetype(ttf, 1200), fill=255)
    glyph = big.crop(big.getbbox())
    glyph = glyph.resize((round(glyph.width * height / glyph.height), height), Image.LANCZOS)
    print('4 at', left, 'to', left + glyph.width)
    numerals.paste(glyph, (left, top), glyph)
# A little heavier than the type, so the hairlines still read on a phone
four = np.clip(blur(nd.grey_dilation(np.asarray(numerals).astype(np.float32), size=(5, 5)), 0.6) / 255, 0, 1)

# --- gilding: carved to a ridge, like a sign-cutter's gilt letter, and lit from the upper left
depth = nd.distance_transform_edt(four > 0.5)
rng = np.random.default_rng(4)
noise = lambda s: blur(rng.standard_normal((H, W)).astype(np.float32), s) * s
face = blur(depth, 1.1) * 0.62 + noise(9) * 0.55 + noise(2.2) * 0.24
gy, gx = np.gradient(face)
nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
light = np.array([-0.62, -0.5, 0.6])
light /= np.linalg.norm(light)
lit = np.clip((-gx * light[0] - gy * light[1] + light[2]) * nz, 0, 1)
# Leaf is a mirror: it catches the light in soft pools, not evenly
lit = np.clip(lit + noise(26) * 0.10 + 0.10 * np.sin((yy + xx * 0.35) / 46), 0, 1)
stops = [0, 0.2, 0.42, 0.62, 0.8, 0.93, 1]
gold = np.stack([np.interp(lit, stops, ramp) for ramp in (
    [58, 88, 126, 168, 204, 230, 250], [32, 50, 77, 110, 143, 178, 216], [9, 14, 22, 36, 56, 88, 146])], -1)
# The painting's own light falls off away from the apple and toward the ground
fall = 1.04 - 0.42 * np.clip((np.hypot((xx - 800) / 640, (yy - 330) / 470)), 0, 1) ** 1.5
# Canvas and cracks: the painting's own fine detail, carried over the gold
grain = painting.mean(2) - blur(painting.mean(2), 2.5)
gold = gold * fall[..., None] + np.clip(grain, -14, 14)[..., None] * 1.1

# --- what stands in front of them
bright = blur(painting.max(2), 0.9)
cut = np.clip((bright - 31) / 13, 0, 1)
front = (
    polygon((150, 285), (200, 255), (330, 250), (400, 280), (470, 350), (490, 450), (440, 440), (330, 385), (225, 340)) |   # the leaf over the left 4
    polygon((285, 650), (300, 600), (375, 595), (395, 560), (455, 555), (460, 590), (520, 595), (510, 640), (450, 670), (W, 640), (W, H), (0, H), (0, 660)) |   # its sprig, and the ground
    polygon((500, 480), (560, 410), (535, 330), (540, 200), (660, 160), (800, 200), (1000, 230), (1090, 330), (1080, 440), (1000, 450), (1000, 510), (1062, 540), (1085, 620), (1030, 720), (520, 660)) |   # the snake and the apple
    polygon((1100, 600), (1105, 500), (1215, 425), (1300, 440), (1330, 520), (1400, 480), (1672, 380), (1672, 760), (1190, 760), (1200, 640), (1000, 700), (1060, 625)))   # the leaves over the right 4
cut = cut * blur(front.astype(np.float32), 1.0)
solid = cut > 0.5
# Drop specks, and fill the dark gaps inside a leaf or a coil
labels, n = nd.label(solid)
sizes = nd.sum(solid, labels, range(1, n + 1))
speck = np.isin(labels, 1 + np.flatnonzero(sizes < 260))
filled = nd.binary_fill_holes(nd.binary_closing(solid & ~speck, iterations=3))
holes, n = nd.label(filled & ~solid)
small = np.isin(holes, 1 + np.flatnonzero(nd.sum(filled & ~solid, holes, range(1, n + 1)) < 900))
near = nd.binary_dilation(solid & ~speck, iterations=3)   # and the faint rims the specks leave behind
cut = np.where(near | small, np.maximum(cut, blur(small.astype(np.float32), 0.7)), 0)
cut = np.where(speck, 0, cut)[..., None]

# The shadow they throw on the gold, down and to the right, away from the light
shade = blur(np.roll(cut[..., 0], (9, 7), (0, 1)), 6)
gold *= (1 - 0.78 * shade)[..., None]
# The 4s darken the air just behind them, so their edges hold against the trees
halo = blur(four, 14)[..., None] * 0.45
behind = clean * (1 - halo)
scene = behind * (1 - four[..., None]) + gold * four[..., None]
scene = scene * (1 - cut) + clean * cut

os.makedirs(OUT, exist_ok=True)
Image.fromarray(np.clip(scene, 0, 255).astype(np.uint8)).save(OUT + 'serpent.webp', quality=80, method=6)
rgba = np.dstack([painting, strength * 255])[ty0:ty1, tx0:tx1]
Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').save(OUT + 'tongue.webp', quality=90, method=6)
