#!/usr/bin/env python3
"""Takes Jessie's title picture apart so that the game can move it (HH.titleShore16, source/main/055zzzzzzzm-title-shore.js).

    python3 tools/title/living_picture.py PICTURE.png game/images/title [--check DIR]

1. The lettering comes out: every letter is filled with ground taken from close by and blended in.
2. Her hair is lifted off the picture: the sky, the sea and her back go on behind it, so it can move on its own.
3. A small map says what every spot is: sea, leaves, skirt, hair and how far a spot of hair is from her head.

Needs numpy, scipy and opencv-python-headless. Writes shore.jpg, hair.webp, map.png."""
import sys, os, numpy as np, cv2
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]; chk = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
I = cv2.imread(src).astype(np.float32); H, W = I.shape[:2]; assert (W, H) == (1672, 941), (W, H)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def poly(pts, soft=0):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0); return cv2.GaussianBlur(m, (0, 0), soft) if soft else m

# ---- 1. the lettering
BOX = [(1130, 165, 1545, 272), (1165, 276, 1510, 318), (1132, 378, 1372, 424), (1172, 426, 1446, 458), (1170, 482, 1334, 530), (1176, 580, 1296, 612), (1176, 626, 1332, 662), (1176, 672, 1350, 708), (1330, 848, 1612, 880)]
V = I.max(2); ink = np.zeros((H, W), bool)
for x0, y0, x1, y1 in BOX:
    v = V[y0:y1, x0:x1]; med = cv2.medianBlur(np.clip(v, 0, 255).astype(np.uint8), 41).astype(np.float32); ink[y0:y1, x0:x1] |= v > np.maximum(med + 38, 88)
lab, n = nd.label(nd.binary_dilation(ink, iterations=2)); size = nd.sum(ink, lab, range(1, n + 1)); ink = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 3])
hole = nd.binary_dilation(ink, iterations=5); bough = (poly([(700, 0), (700, 90), (1090, 150), (1240, 150), (1330, 165), (1480, 190), (1672, 262), (1672, 0)]) > .5) | (poly([(700, 0), (1130, 0), (1130, 235), (1000, 250), (700, 330)]) > .5)   # never patch with tree or sky
lab, n = nd.label(hole); wide = np.isin(lab, [k for k, q in enumerate(nd.find_objects(lab), 1) if q[1].stop - q[1].start > 70]); lab, n = nd.label(hole & ~wide); lab = np.where(wide, n + 1 + (X // 46).astype(int) + 40 * (Y // 60).astype(int), lab); C = I.copy(); acc = np.zeros_like(I); wac = np.zeros((H, W), np.float32)   # joined letters go piece by piece
for k, sl in enumerate(nd.find_objects(lab), 1):
    if sl is None: continue
    y0, y1, x0, x1 = max(4, sl[0].start - 14), min(H - 4, sl[0].stop + 14), max(4, sl[1].start - 14), min(W - 4, sl[1].stop + 14)
    m = lab[y0:y1, x0:x1] == k; ring = nd.binary_dilation(m, iterations=4) & ~hole[y0:y1, x0:x1]; best = (1e18, 0, 0)
    for dy in range(-150, 151, 3):
        for dx in range(-240, 241, 8):
            a, b = y0 + dy, x0 + dx
            if a < 0 or b < 1090 or a + y1 - y0 > H or b + x1 - x0 > W or abs(dy) + abs(dx) < 12 or hole[a:a + y1 - y0, b:b + x1 - x0][m].any() or bough[a:a + y1 - y0, b:b + x1 - x0][m].any(): continue
            e = ((I[a:a + y1 - y0, b:b + x1 - x0][ring] - I[y0:y1, x0:x1][ring]) ** 2).mean() + abs(dy) * .15 + abs(dx) * .03
            if e < best[0]: best = (e, dy, dx)
    _, dy, dx = best
    if best[0] > 1e17: print('no ground for', k, sl); continue
    S = I[y0 + dy:y1 + dy, x0 + dx:x1 + dx]; D = C[y0:y1, x0:x1]
    off = D - S; w = ring.astype(np.float32); g = lambda q: cv2.GaussianBlur(q, (0, 0), 9)   # carry the difference in light in from the rim
    corr = g(off * w[..., None]) / np.maximum(g(w), 1e-4)[..., None]; a = cv2.GaussianBlur(nd.binary_dilation(m, iterations=3).astype(np.float32), (0, 0), 4)
    acc[y0:y1, x0:x1] += (S + corr) * a[..., None]; wac[y0:y1, x0:x1] += a
a = np.where(hole, 1, cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.6) * (wac > .02))[..., None]; C = I * (1 - a) + acc / np.maximum(wac, 1e-3)[..., None] * a
# the skyline under the first letter's foot: the same trees, a little further down the slope
m = cv2.GaussianBlur(poly([(1112, 186), (1122, 158), (1150, 150), (1172, 160), (1172, 186), (1146, 196)]), (0, 0), 3)[..., None]; C = C * (1 - m) + np.roll(C, (-31, 62), (0, 1)) * m
clean = np.clip(C, 0, 255)

# ---- 2. her hair
zone = poly([(0, 150), (150, 85), (300, 90), (340, 62), (400, 62), (450, 95), (472, 170), (470, 250), (446, 280), (452, 300), (420, 340), (392, 372), (372, 408), (330, 410), (318, 440), (268, 470), (190, 490), (90, 420), (0, 330)], 0)
back = clean.copy()
# what lies behind it: sky, straight across from edge to edge, row by row
hor = 345; lum = lambda q: q @ np.array([.114, .587, .299], np.float32)
def spread(img, known, sig=(4, 9, 20, 45, 110), kx=1, ky=1):
    """goes on with what is known into what is not, nearest first"""
    res = np.zeros_like(img); left = np.ones(img.shape[:2], np.float32)
    for q in sig:
        w = cv2.GaussianBlur(known.astype(np.float32), (0, 0), sigmaX=q * kx, sigmaY=q * ky); c = cv2.GaussianBlur(img * known[..., None].astype(np.float32), (0, 0), sigmaX=q * kx, sigmaY=q * ky) / np.maximum(w, 1e-5)[..., None]; a = left * sm(.02, .25, w); res += c * a[..., None]; left -= a
    return res + c * left[..., None]
bright = lum(clean); calm = np.sqrt(np.maximum(cv2.GaussianBlur(bright ** 2, (0, 0), 2) - cv2.GaussianBlur(bright, (0, 0), 2) ** 2, 0))
seen = (Y < hor - 3) & ((zone < .5) | ((calm < 9) & (bright > 168) & (clean[..., 1] > 160) & (clean[..., 0] > 105))) & (X < 474) | (Y < hor - 3) & (X >= 474) & (X < 540) & (Y < 230); seen = nd.binary_erosion(seen, iterations=1)
sky = clean.copy(); fill = spread(clean[:hor - 3], seen[:hor - 3], (3, 6, 12, 24, 60), 3, .7); grain = clean[:120, 480:700] - cv2.GaussianBlur(clean[:120, 480:700], (0, 0), 3); sky[:hor - 3, :486] = (fill + np.tile(grain, (4, 8, 1))[:hor - 3, :W])[:, :486]; sky[hor - 3:hor - 1] = sky[hor - 4]
# the sea to her left goes on under it
sea = clean.copy(); tile = clean[hor - 5:520, 0:58]; tw = np.concatenate([tile, tile[:, ::-1]], 1); sea[hor - 5:520, 0:460] = np.tile(tw, (1, 4, 1))[:, :460]; sea[hor - 5:hor + 5, 0:460] = cv2.GaussianBlur(sea[hor - 5:hor + 5, 0:460], (0, 0), sigmaX=22, sigmaY=.3)   # one straight horizon
body = poly([(300, 385), (326, 350), (392, 318), (446, 270), (474, 240), (520, 300), (540, 420), (520, 540), (300, 540), (232, 560), (238, 470), (268, 400)], 0) > .5
plate = np.where(Y[..., None] < hor - 5, sky, sea)
dist = np.sqrt((((clean - plate) * np.array([1.25, 1, .8], np.float32)) ** 2).sum(2)); dark = lum(plate) - lum(clean)
al = np.where(Y < hor - 2, sm(9, 58, dist), sm(12, 42, dark) * sm(10, 48, dist)); warm = clean[..., 2] - clean[..., 0]; pw = plate[..., 2] - plate[..., 0]
al = np.maximum(al, sm(34, 70, warm - pw) * (Y > hor - 2) * sm(60, 110, clean[..., 2]))          # strands with the sun in them, before the sea
skinny = lum(clean); ab = sm(74, 44, skinny); al = np.where(body, ab, al); al *= zone; core = nd.binary_erosion(nd.binary_fill_holes(al > .8), iterations=3); al = np.where(core & ~body, 1, al)
al = np.clip(cv2.GaussianBlur(al.astype(np.float32), (0, 0), .55), 0, 1); al[al < .02] = 0
hard = nd.binary_dilation(al > .06, iterations=3); under = np.where((body & ~hard)[..., None], clean, spread(clean, nd.binary_erosion(body & ~hard & (bright > 40), iterations=2), (3, 7, 16, 40)))
m = cv2.GaussianBlur((hard & ~body).astype(np.float32), (0, 0), 1.2)[..., None]; back = np.where(body[..., None], under, clean * (1 - m) + plate * m)
F = clean - back * (1 - al[..., None]); F = np.clip(F, 0, 255)                                      # already multiplied by its cover: back * (1 - a) + F is the picture again

# ---- 3. the map: R sea and which way it runs is worked out in the shader, G leaves, B skirt, A not used; hair: how far from her head
seam = poly([(0, 347), (455, 347), (232, 560), (222, 640), (120, 596), (0, 566)], 1.2) + poly([(536, 347), (716, 347), (722, 386), (830, 404), (960, 432), (1120, 440), (1290, 452), (1470, 455), (1672, 470), (1672, 512), (1560, 560), (1400, 600), (1120, 668), (900, 742), (842, 716), (760, 640), (600, 560), (560, 520)], 1.2)
seam[al > .5] = np.where((Y > hor)[al > .5], 1, seam[al > .5]); seam = np.clip(seam, 0, 1) * (Y > hor - 1); seam = np.where(body, 0, seam); seam = np.clip(cv2.distanceTransform((np.pad(seam, ((0, 0), (30, 30)), mode='edge') > .5).astype(np.uint8), cv2.DIST_L2, 5)[:, 30:-30] / np.clip((Y - hor) * .3, 2, 26), 0, 1)
g = clean; leafy = poly([(738, 0), (738, 70), (830, 100), (930, 95), (1040, 145), (1240, 140), (1290, 110), (1672, 210), (1672, 0)], 10); leaf = leafy * sm(1672, 1300, X) ** .7
skirt = poly([(420, 735), (520, 740), (590, 690), (612, 590), (668, 600), (640, 690), (560, 760), (470, 772)], 5)
anchor = np.array([(392, 78), (420, 130), (436, 190), (438, 240), (430, 285), (408, 330), (384, 360)], np.float32); ln = np.zeros((H, W), np.uint8); cv2.polylines(ln, [anchor.astype(np.int32)], False, 1, 1)
far = np.clip((cv2.distanceTransform(1 - ln, cv2.DIST_L2, 5) - 30) / 330, 0, 1) * (X < 436)
os.makedirs(out, exist_ok=True); cv2.imwrite(f'{out}/shore.jpg', np.clip(back, 0, 255), [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_OPTIMIZE, 1, cv2.IMWRITE_JPEG_PROGRESSIVE, 0])
HX, HY = 512, 512; hair = np.dstack([F, al * 255])[:HY, :HX]; ua = np.maximum(al[:HY, :HX, None], 1e-3); un = np.where(al[:HY, :HX, None] > .004, np.clip(F[:HY, :HX] / ua, 0, 255), 0)
cv2.imwrite(f'{out}/hair.webp', np.dstack([un, al[:HY, :HX] * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
mp = np.dstack([skirt, leaf, seam]) * 255; sml = cv2.resize(mp, (W // 2, H // 2), interpolation=cv2.INTER_AREA); fr = cv2.resize(far * 255, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
cv2.imwrite(f'{out}/map.png', np.dstack([sml, ]).astype(np.uint8)); cv2.imwrite(f'{out}/far.png', fr[:256, :256].astype(np.uint8))
print({f: os.path.getsize(f'{out}/{f}') // 1024 for f in ('shore.jpg', 'hair.webp', 'map.png', 'far.png')}, 'KB')
if chk:
    os.makedirs(chk, exist_ok=True); cv2.imwrite(f'{chk}/clean.png', clean); cv2.imwrite(f'{chk}/back.png', back); g = np.full_like(F, 200); g[..., 1] = 90; cv2.imwrite(f'{chk}/hair.png', (g * (1 - al[..., None]) + F)[:512, :512]); cv2.imwrite(f'{chk}/map.png', mp)
