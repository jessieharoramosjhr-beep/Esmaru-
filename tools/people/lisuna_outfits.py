"""Lisuna's closet:   python tools/people/lisuna_outfits.py   ->  game/characters/lisuna/wear.{bin,json,jpg}

Jessie, 25 Dec 2026, with two pictures (docs/concepts/lisuna/outfits/): "Make these two outfits for lisuna, have her start out in the second one until she learns how to change
in gameplay"; "swap the tops and skirts"; "preserve her outfit she has now and allow it to still be work in the closet, with the top and skirt also interchangeable".

Everything is cut on her own body (dress.py measures it) and kept as pieces that go on and off alone:
  lining   a hide wrap round the hips under every short skirt, and a soft layer under both new tops: her own skin's shape a few millimetres out, moving exactly with it, so she is
           covered in every pose (Jessie: "As short as the picture find ways to cover up in certain positions tho")
  palm     the second picture: green palm leaves folded over each other and crossed in front, plaited straps and edge
  hide     the first picture: one piece of spotted goat hide with the hair on, over the left shoulder on a plaited strap, laced at the sides, patterned band
  skirt    plaited palm, wrapped so that it crosses in front, patterned band, cut ends hanging
  sash     dark hide wound round and knotted at her right hip
  kit      the bone knife's sheath and the coil of plaited rope;  knife: its handle, there when the knife is
  drop     red beads and a wooden drop on a cord with two bone tubes
  oldtop, oldflap, oldskirt, oldsash   the outfit she has had until now (clothes.*), taken apart where the sash hides the join. Nothing about it is changed. Its top hangs on below the
           sash as a flap over the hip, and there is no skirt under that flap, so the flap goes with either of the two
  sash2    the same dark sash wound over that join, for her old skirt under one of the new tops
Axes: the game's own (she looks down -z, y up, metres), rest pose. Bytes a point (32): place 3 f32, normal 3 i8, openness i8, picture 2 f32, joints 4 u8, weights 4 u8.
[G] every measure in here. Materials: docs/CLOTHING.md.
"""
import numpy as np, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dress as D
from scipy.spatial import cKDTree
from PIL import Image, ImageFilter

G = D.G + 'lisuna/'; rng = np.random.default_rng(1495); PI = np.pi; ss = D.S; AT = 2048; K = 2048 / 1.0            # texels a metre at full size
B = D.body('lisuna'); J0 = json.load(open(G + 'lead.json'))
full = dict(B); raw = open(G + 'lead.bin', 'rb').read(); k = J0['blocks']['skinI']; full['T'] = np.frombuffer(raw[k[0]:k[0] + k[1]], 'u2').reshape(-1, 3).astype(int)
arm = (B['W'] * np.isin(B['J'], D.ARMS)).sum(1); SK = D.Skin(B, ~(arm > .5)[B['T']].any(1)); ALL = D.Skin(full)

# ---------- the body as cloth sees it: how far out, at every height and all the way round. f = 0 in front, going to her LEFT (-x) ----------
YS = np.arange(.50, 1.345, .01); FS = np.arange(-180, 181, 3.)
def _r(y):
    c, r = D.outline(D.section(B, y)); th = np.radians(180. - FS)              # dress.py's angle: 0 behind, 90 her right
    return c[1], np.interp(th % (2 * PI), np.r_[D.TH, 2 * PI], np.r_[r, r[0]])
_t = [_r(y) for y in YS]; CZ = np.array([a for a, _ in _t]); RR = np.array([b for _, b in _t]); CZ = np.convolve(np.pad(CZ, 3, 'edge'), np.ones(7) / 7, 'valid')
RR = np.array([np.interp(FS, FS, r) for r in RR])
def rad(f, y):
    f = (np.asarray(f, float) + 180) % 360 - 180; i = np.clip((np.asarray(y, float) - YS[0]) / .01, 0, len(YS) - 1.001); j = (f + 180) / 3; a, b = i.astype(int), np.clip(j.astype(int), 0, len(FS) - 2); u, v = i - a, j - b
    return (RR[a, b] * (1 - v) + RR[a, b + 1] * v) * (1 - u) + (RR[a + 1, b] * (1 - v) + RR[a + 1, b + 1] * v) * u
def pt(f, y, off=0., r=None):
    q = np.radians(f); r = (rad(f, y) if r is None else r) + off; return np.stack([-np.sin(q) * r, np.broadcast_to(y, np.shape(r)).astype(float), np.interp(y, YS, CZ) - np.cos(q) * r], -1)
def fx(x, y):   # the angle in front where the cloth is x to her left
    g = np.arange(-88, 88.5, 1.); return np.interp(x, np.sin(np.radians(g)) * rad(g, np.full(g.shape, float(y))), g)


class M:
    """a piece being made"""
    def __init__(s): s.P, s.U, s.T, s.W, s.n = [], [], [], [], 0
    def add(s, P, U, T, W=None): s.P.append(P); s.U.append(U); s.T.append(np.asarray(T) + s.n); s.W.append(W); s.n += len(P); return s
    def grid(s, P, box, wrap=False, W=None, flip=False, uv=None):
        """P: rows x columns x 3; box: (x0, y0, x1, y1) in the picture, rows go down it"""
        R, C = P.shape[:2]; a, b = np.meshgrid(np.linspace(0, 1, C), np.linspace(0, 1, R)); U = np.stack([box[0] + (box[2] - box[0]) * a, box[1] + (box[3] - box[1]) * b], -1) / AT if uv is None else uv
        i = np.arange(R * C).reshape(R, C); q = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); T = np.r_[q[:, [0, 1, 2]], q[:, [0, 2, 3]]]; T = T[:, ::-1] if flip else T
        return s.add(P.reshape(-1, 3), U.reshape(-1, 2), T, W)
    def done(s):
        P = np.concatenate(s.P); return dict(P=P, UV=np.concatenate(s.U), T=np.concatenate(s.T), own=s.W, len=[len(p) for p in s.P])


def frames(p):
    t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12; return t
def tube(m, p, r, box, out, sides=8, flat=1., bumps=0, W=None):
    """a cord along points p; out: which way is away from the body at each of them. bumps: how many plaits show in its outline"""
    t = frames(p); o = out - (out * t).sum(1)[:, None] * t; o /= np.linalg.norm(o, axis=1)[:, None] + 1e-12; s = np.cross(t, o); a = np.linspace(0, 2 * PI, sides + 1); n = len(p); r = np.broadcast_to(r, n)
    q = np.linspace(0, bumps * 2 * PI, n)[:, None]; w = r[:, None] * (1 + (.16 * np.cos(q + 2 * a) if bumps else 0)); P = p[:, None] + o[:, None] * (np.cos(a) * w * flat)[..., None] + s[:, None] * (np.sin(a) * w)[..., None]
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; x0, y0, x1, y1 = box; per = (x1 - x0) / K
    # the picture of a cord is one length of it: start again at the end of it, going back
    u = (L / per) % 2; u = np.where(u > 1, 2 - u, u); v = np.linspace(0, 1, sides + 1); U = np.stack(np.broadcast_arrays(x0 + (x1 - x0) * u[:, None], y0 + (y1 - y0) * v[None]), -1) / AT
    return m.grid(P, None, uv=U, W=W, flip=True)
def string(way, n, off, it=260, keep=.0, skin=None):
    """a cord pulled tight over her: it shortens and stays outside the skin"""
    way = np.array(way, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(way, axis=0), axis=1))]; s = np.linspace(0, L[-1], n); p = np.stack([np.interp(s, L, way[:, i]) for i in range(3)], 1); a = p.copy(); S = skin or ALL
    for _ in range(it):
        q = p.copy(); q[1:-1] += .5 * ((p[:-2] + p[2:]) / 2 - p[1:-1]); q[1:-1, 0] += keep * (a[1:-1, 0] - q[1:-1, 0]); g, nn, d, _ = S.gap(q); q[1:-1] += (nn * np.maximum(0, off - g)[:, None] * (d < .08)[:, None])[1:-1]; p = q
    return p, S.gap(p)[1]
def strip(m, mid, wide, box, out, curl=.0, cols=5, W=None):
    """a ribbon along mid; wide: half its width there; curl: how far its middle rises"""
    t = frames(mid); o = out - (out * t).sum(1)[:, None] * t; o /= np.linalg.norm(o, axis=1)[:, None] + 1e-12; s = np.cross(o, t); v = np.linspace(-1, 1, cols); P = mid[:, None] + s[:, None] * (v * np.broadcast_to(wide, len(mid))[:, None])[..., None] + o[:, None] * (np.broadcast_to(curl, len(mid))[:, None] * (1 - v ** 2))[..., None]
    x0, y0, x1, y1 = box; a = np.linspace(0, 1, len(mid)); U = np.stack(np.broadcast_arrays(x0 + (x1 - x0) * a[:, None], y0 + (y1 - y0) * (v[None] + 1) / 2), -1) / AT; return m.grid(P, None, uv=U, W=W)
def lathe(m, c, up, prof, box, sides=12, front=(0, 0, -1), sq=(1, 1), W=None):
    """turned round its own axis: prof = (along, radius)"""
    up = np.array(up, float); up /= np.linalg.norm(up); f = np.array(front, float); f -= up * (f @ up); f /= np.linalg.norm(f); s = np.cross(up, f); a = np.linspace(0, 2 * PI, sides + 1); pr = np.array(prof, float)
    P = np.array(c, float) + up * pr[:, 0][:, None, None] + (f * (np.cos(a) * sq[0])[:, None] + s * (np.sin(a) * sq[1])[:, None])[None] * pr[:, 1][:, None, None]; return m.grid(P, box, W=W)


# ---------- the picture ----------
BOX = dict(weave=(0, 0, 860, 640), band=(0, 660, 860, 760), bind=(0, 780, 860, 804), leaf=[(0, 830 + i * 128, 520, 950 + i * 128) for i in range(4)], sash=(540, 830, 1200, 1010), tail=(540, 1030, 960, 1170), braid=(0, 1360, 492, 1424), thong=(0, 1440, 492, 1460),
           lining=(540, 1190, 960, 1330), front=(900, 0, 1460, 420), back=(1480, 0, 2040, 420), top=(900, 440, 1700, 484), sheath=(1220, 520, 1400, 940), bone=(1420, 520, 1560, 760), boneT=(1580, 520, 1660, 640), bead=(1680, 520, 1760, 600), wood=(1780, 520, 1960, 760), strands=(1420, 780, 1960, 940),
           soft=(980, 1030, 1200, 1330), knob=(1220, 960, 1400, 1140), fur=(1420, 960, 1960, 1040))
sz = lambda b: (int(b[3] - b[1]), int(b[2] - b[0]))
lin = lambda a, b, t: np.asarray(a) * (1 - np.asarray(t)[..., None]) + np.asarray(b) * np.asarray(t)[..., None]
def nz(h, w, fy, fx_, seed, oct=3, tile=False):
    """soft noise, h x w, fy and fx_ spots along each side"""
    from scipy.ndimage import map_coordinates; g = np.random.default_rng(seed); o = np.zeros((h, w)); s = 0
    for k in range(oct):
        a, b = max(2, int(round(fy * 2 ** k))), max(2, int(round(fx_ * 2 ** k))); t = g.random((a, b)); y, x = np.mgrid[:h, :w]; o += map_coordinates(t, [y * a / h, x * b / w], order=3, mode='grid-wrap') / 2 ** k; s += 1 / 2 ** k
    return np.clip(o / s, 0, 1)
def hairs(h, w, n, ln, seed, down=1., spread=.35):
    """how lit every point is by short hairs lying one way: 0..1, .5 the same"""
    from PIL import ImageDraw; g = np.random.default_rng(seed); im = Image.new('L', (w * 2, h * 2), 128); d = ImageDraw.Draw(im); X, Y = g.random(n) * w * 2, g.random(n) * h * 2; a = g.normal(PI / 2 * down, spread, n) + (nz(64, 64, 4, 4, seed + 1)[(Y / h / 2 * 63).astype(int), (X / w / 2 * 63).astype(int)] - .5) * 2.2; l = ln * 2 * g.uniform(.5, 1.3, n); c = np.clip(g.normal(128, 58, n), 20, 245)
    for x, y, q, L, v in zip(X, Y, a, l, c): d.line([(x, y), (x + np.cos(q) * L, y + np.sin(q) * L)], fill=int(v), width=2)
    return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float) / 255


def paint():
    im = np.zeros((AT, AT, 3)) + (.36, .27, .18); put = lambda b, a: im.__setitem__((slice(int(b[1]), int(b[3])), slice(int(b[0]), int(b[2]))), np.clip(a, 0, 1))
    # --- plaited palm: flat strands over two, under two, on the slant. Colours read from Jessie's picture
    h, w = sz(BOX['weave']); s = 20 * np.sqrt(2) * .9; n = round(w / s / np.sqrt(2) / 4) * 4; s = w / n / np.sqrt(2); y, x = np.mgrid[:h, :w] + .5; a, b = (x + y) / np.sqrt(2) / s, (x - y) / np.sqrt(2) / s; i, j = np.floor(a).astype(int), np.floor(b).astype(int); fa, fb = a - i, b - j
    over = ((i + j) % 4) < 2                       # this square shows the strand that runs along b
    across = np.where(over, fa, fb); al = np.where(over, b, a); idx = np.where(over, i, j + 500); run = np.where(over, (i + j) % 4 + fb, (i + j) % 4 - 2 + fa) / 2; run = np.where(over, ((j + i) % 4 + 0 * fb), ((i + j) % 4 - 2)); 
    pos = np.where(over, (((i + j) % 4) + fb) / 2, (((i + j) % 4) - 2 + fa) / 2); per = n; hs = lambda q, k: (np.sin((q % per) * 127.1 + k * 311.7) * 43758.5453) % 1; tone = hs(idx, 1); tone2 = hs(idx, 2)
    fibre = nz(1, 4096, 1, 700, 5, 2)[0]; f = fibre[((across * 21 + hs(idx, 3) * 997) * 13).astype(int) % 4096] * .6 + fibre[((across * 9 + hs(idx, 4) * 551) * 31).astype(int) % 4096] * .4
    c = lin((.665, .455, .205), (.800, .610, .325), tone); c = lin(c, (.545, .345, .150), ss(.80, 1., tone2)); c = lin(c, (.735, .580, .330), ss(.0, .16, tone2) * 0 + ss(.88, 1, hs(idx, 7)) * .6)
    round_ = 1 - (2 * across - 1) ** 2; dip = np.clip(np.minimum(pos, 1 - pos) / .16, 0, 1); lum = (.50 + .50 * np.minimum(1, round_ * 2.6) ** .7) * (.44 + .56 * dip ** .7) * (.76 + .46 * f) * (.93 + .14 * nz(h, w, 9, 12, 11)); weave = c * lum[..., None] * 1.04; weave = lin(weave, weave * (.74, .66, .56), ss(.60, .85, nz(h, w, 5, 7, 12)) * .55); put(BOX['weave'], weave)
    # --- the band: dark bark-dyed strands set like bricks, stepped diamonds of red ochre
    h, w = sz(BOX['band']); y, x = np.mgrid[:h, :w] + .5; rows = 11; rh = h / rows; cols = 84; cw = w / cols; r = np.floor(y / rh).astype(int); q = x / cw + (r % 2) * .5; ci = np.floor(q).astype(int) % cols; fy, fx1 = y / rh - r, q - np.floor(q)
    per = 14; u = ((ci + .5 * (r % 2 == 0)) % per) - per / 2 + .25; v = np.abs(r - rows // 2); d1 = np.abs(u) + v * 1.5; red = ((d1 < 6.3) & (d1 > 2.6) | (d1 < 1.2)) & (r > 0) & (r < rows - 1); red |= (np.abs(np.abs(u) - 7) + v * 1.4 < 1.3) & (r > 0) & (r < rows - 1)
    e = np.minimum(1, np.minimum(np.minimum(fy, 1 - fy) / .20, np.minimum(fx1, 1 - fx1) / .11)); t = hs(ci + r * 131, 5); base = lin((.205, .125, .085), (.300, .190, .130), t); c = np.where(red[..., None], lin((.560, .150, .070), (.720, .235, .115), t), base); c = c * ((.34 + .66 * e ** .8) * (.82 + .34 * nz(h, w, 22, 300, 21, 2)))[..., None]; put(BOX['band'], c)
    # --- the same, small, for the neckline of the hide top
    h, w = sz(BOX['top']); y, x = np.mgrid[:h, :w] + .5; rows = 7; rh = h / rows; cols = 120; cw = w / cols; r = np.floor(y / rh).astype(int); q = x / cw + (r % 2) * .5; ci = np.floor(q).astype(int) % cols; fy, fx1 = y / rh - r, q - np.floor(q); step = np.array([1, 2, 3, 4, 5, 4, 3, 2])[(ci // 2) % 8]; red = (np.abs(r - step) < 1) & (r > 0) & (r < rows - 1) | (np.abs(r - (6 - step)) < 1) & (ci // 2 % 8 > 5) & (r > 1) & (r < rows - 1)
    e = np.minimum(1, np.minimum(np.minimum(fy, 1 - fy) / .20, np.minimum(fx1, 1 - fx1) / .12)); t = hs(ci + r * 77, 5); c = np.where(red[..., None], lin((.600, .165, .075), (.745, .255, .130), t), lin((.215, .130, .090), (.305, .190, .130), t)) * ((.36 + .64 * e ** .8) * (.84 + .30 * nz(h, w, 12, 260, 22, 2)))[..., None]; put(BOX['top'], c)
    # --- palm leaves: ribs along them, folded, green, dry and split at the edges and the ends
    for q, bx in enumerate(BOX['leaf']):
        h, w = sz(bx); y, x = np.mgrid[:h, :w] + .5; u, v = x / w, y / h; g = np.random.default_rng(40 + q); wob = (nz(1, w, 1, 5, 41 + q, 2)[0] - .5) * .05; vv = v + wob[None]; ribs = 15 + q; ph = vv * ribs; rib = np.abs((ph % 1) - .5) * 2; fine = nz(h, w, 90, 5, 50 + q, 2); tone = g.random(ribs + 3)[np.clip(ph.astype(int), 0, ribs + 2)]
        c = lin((.205, .245, .100), (.330, .355, .160), tone * .6 + fine * .4); c = c * ((.60 + .40 * rib ** .6) * (.86 + .28 * nz(h, w, 60, 9, 60 + q)))[..., None]; c = lin(c, (.450, .440, .215), ss(.80, 1., rib) * .32)
        edge = np.minimum(v, 1 - v); dry = np.maximum(ss(.12, .0, edge - .07 * (nz(h, w, 3, 14, 70 + q) - .3)), ss(.26, .02, np.minimum(u, 1 - u) + .12 * (nz(h, w, 14, 6, 80 + q) - .5))); streak = ss(.70, .86, nz(h, w, 26, 3, 90 + q, 2)) * .45; dc = lin((.560, .420, .215), (.700, .570, .340), fine) * (.70 + .36 * rib)[..., None]; c = lin(c, dc, np.clip(dry + streak * (1 - dry), 0, 1)); c = lin(c, c * (.45, .32, .20), ss(.80, .93, nz(h, w, 16, 30, 95 + q)) * .8 * (dry > .15)); put(bx, c)
    # --- plaited cord, thong
    h, w = sz(BOX['braid']); y, x = np.mgrid[:h, :w] + .5; N = 10; p, v = x / w * N, y / h * 4; k0 = np.floor(v).astype(int); sg = np.where(k0 % 2 == 0, 1, -1); q = p + sg * (v - k0 - .5) * .62 + (k0 % 2) * .5; f = q % 1; id_ = np.floor(q).astype(int) + k0 * 17; e = 1 - (2 * f - 1) ** 2; along = (v - k0); fib = nz(1, 4096, 1, 900, 101, 2)[0][((f * 17 + hs(id_, 1) * 997) * 11).astype(int) % 4096]
    c = lin((.560, .390, .185), (.720, .540, .290), hs(id_, 2)) * ((.30 + .70 * np.minimum(1, e * 1.7) ** .8) * (.74 + .26 * np.minimum(1, np.minimum(along, 1 - along) / .16)) * (.74 + .48 * fib))[..., None]; put(BOX['braid'], c)
    h, w = sz(BOX['thong']); y, x = np.mgrid[:h, :w] + .5; f = (x / 13 + y / h * 1.6) % 1; put(BOX['thong'], lin((.170, .095, .058), (.330, .200, .125), nz(h, w, 3, 90, 111)) * (.45 + .60 * (1 - (2 * f - 1) ** 2))[..., None])
    h, w = sz(BOX['bind']); y, x = np.mgrid[:h, :w] + .5; f = (x / 16 + y / h * .7) % 1; put(BOX['bind'], lin((.480, .320, .145), (.700, .520, .280), nz(h, w, 3, 160, 112)) * ((.42 + .62 * (1 - (2 * f - 1) ** 2)) * (.6 + .4 * np.sin(PI * y / h)))[..., None])
    # --- hide: suede and grain; scraped side in, worn paler on the folds (the geometry has the folds)
    def suede(b, a_, b_, seed, long=1.):
        h, w = sz(b); g1 = nz(h, w, 6, 9 * long, seed); g2 = nz(h, w, 60, 60, seed + 1); g3 = nz(h, w, h / 3, w / 3 / long, seed + 2, 2); hr = hairs(h, w, h * w // 26, 9, seed + 3, 0., .5); return lin(a_, b_, np.clip(g1 * .7 + g2 * .4 - .05, 0, 1)) * ((.66 + .50 * g3) * (.62 + .76 * hr))[..., None]
    dark, darker = (.300, .195, .150), (.175, .108, .080); put(BOX['sash'], suede(BOX['sash'], darker, dark, 120)); t = suede(BOX['tail'], darker, dark, 130); h, w = t.shape[:2]; v = np.abs(np.linspace(-1, 1, h))[:, None, None]; put(BOX['tail'], t * (1.02 - .30 * ss(.90, 1., v))); put(BOX['lining'], suede(BOX['lining'], (.150, .096, .068), (.235, .152, .108), 140)); put(BOX['soft'], suede(BOX['soft'], (.170, .150, .080), (.250, .215, .115), 150))
    # --- the spotted goat hide, hair on: dark at her right, cream in the middle, tan above and to her left, as in the picture
    for nm, sd, turn in (('front', 160, 1), ('back', 170, -1)):
        h, w = sz(BOX[nm]); y, x = np.mgrid[:h, :w] + .5; u, v = x / w, y / h; u = u if turn > 0 else 1 - u; wb = (nz(h, w, 5, 6, sd, 4) - .5) * .55; hr = hairs(h, w, h * w // 9, 17, sd + 1, 1., .30); hr2 = hairs(h, w, h * w // 30, 26, sd + 2, 1., .4); tuft = nz(h, w, 26, 20, sd + 4, 3); wb = wb + (tuft - .5) * .10 + (hr - .5) * .05
        dk = np.maximum(ss(.10, -.04, (u - .24) + (v - .30) * .55 + wb * .55), ss(.10, -.02, (u - .19) + (v - .72) * -.35 + wb * .6) * .95); cream = np.maximum(ss(-.05, .06, .22 - np.hypot((u - .34) * .9, (v - .78) * 1.25) + wb * .38), ss(-.04, .08, (u - .80) + (.42 - v) * -.22 + wb * .45))
        tan = lin((.425, .255, .130), (.600, .405, .225), nz(h, w, 7, 8, sd + 5)); c = lin(tan, (.770, .655, .480), cream); c = lin(c, (.175, .090, .062), dk); lum = (.52 + .98 * (hr * .62 + hr2 * .38)) * (.86 + .26 * tuft); put(BOX[nm], c * lum[..., None])
    h, w = sz(BOX['fur']); hr = hairs(h, w, h * w // 8, 20, 181, 1., .16); put(BOX['fur'], lin((.420, .270, .150), (.780, .665, .480), nz(h, w, 2, 26, 182)) * (.45 + 1.1 * hr)[..., None])
    # --- knife and rope
    s = suede(BOX['sheath'], (.135, .090, .070), (.265, .180, .135), 190); h, w = s.shape[:2]; y, x = np.mgrid[:h, :w]; st = ((np.abs(x / w - .93) < .035) | (np.abs(x / w - .07) < .035)) & ((y % 26) < 17); s = np.where(st[..., None], np.array((.560, .400, .205)) * (.7 + .5 * nz(h, w, 90, 40, 193))[..., None], s); s = np.where((np.abs(y / h - .13) < .065)[..., None], suede(BOX['sheath'], (.255, .150, .098), (.385, .240, .160), 195), s); s[(np.abs(np.abs(y / h - .13) - .065) < .006)] *= .35; put(BOX['sheath'], s)
    def bone(b, sd):
        h, w = sz(b); c = lin((.700, .575, .375), (.865, .775, .600), nz(h, w, 7, 5, sd)); por = nz(h, w, h / 5, w / 3, sd + 1, 2); return c * (.80 + .28 * por)[..., None] * (1 - .28 * ss(.62, .75, nz(h, w, 30, 4, sd + 2)))[..., None]
    c = bone(BOX['bone'], 200); h, w = c.shape[:2]; y, x = np.mgrid[:h, :w]; z = np.abs(((x / w * 4) % 1) - .5) * 2; cut_ = np.minimum(np.abs((y / h * 5 + z * .5) % 1 - .5), 1); m_ = (cut_ < .055) & (y / h > .12) & (y / h < .72); c = np.where(m_[..., None], c * (.42, .30, .19), c); c[(y / h > .80)] = (lin((.175, .100, .062), (.315, .190, .120), nz(h, w, 60, 8, 204)) * (.5 + .6 * np.abs(np.sin(y / 9.))[..., None]))[(y / h > .80)]; put(BOX['bone'], c); put(BOX['boneT'], bone(BOX['boneT'], 210))
    h, w = sz(BOX['bead']); put(BOX['bead'], lin((.430, .085, .045), (.610, .165, .085), nz(h, w, 5, 5, 220)) * (.86 + .2 * nz(h, w, 30, 30, 221))[..., None]); h, w = sz(BOX['wood']); y, x = np.mgrid[:h, :w]; gr = nz(h, w, 4, 26, 230, 2); put(BOX['wood'], lin((.105, .052, .032), (.300, .160, .092), ss(.25, .8, gr)) * (.85 + .3 * nz(h, w, 9, 90, 231, 2))[..., None])
    h, w = sz(BOX['strands']); st = nz(1, w, 1, 60, 240, 2)[0]; put(BOX['strands'], (lin((.500, .345, .160), (.760, .590, .330), st) * (.72 + .5 * nz(1, w, 1, 250, 241, 2)[0])[..., None])[None] * np.linspace(.78, 1.08, h)[:, None, None])
    b = BOX['knob']; h, w = sz(b); put(b, im[20:20 + h, 30:30 + w] * .96)
    return im


# ---------- the pieces ----------
def lining(lo, hi, off, box, cond):
    """her own skin's net, a little way out: it moves exactly as the skin does"""
    P, N = B['P'], B['N'] / np.linalg.norm(B['N'], axis=1)[:, None]; T = B['T']; ok = (P[:, 1] > lo) & (P[:, 1] < hi) & (arm < .45) & cond(P); t = T[ok[T].all(1)]; u, i = np.unique(t, return_inverse=True); p = P[u] + N[u] * off; f = np.arctan2(-p[:, 0], -(p[:, 2] - .01)) / PI
    x0, y0, x1, y1 = box; U = np.stack([x0 + 4 + (x1 - x0 - 8) * np.abs(f), y0 + 4 + (y1 - y0 - 8) * (hi - p[:, 1]) / (hi - lo)], 1) / AT; m = M(); m.add(p, U, i.reshape(-1, 3), (B['J'][u], B['W'][u])); return m


TOPS = 1.004                                                                       # where the sash's upper edge lies: on her hips, under the navel
HEM = lambda f: .696 + .013 * np.sin(np.radians(f))                                # shorter over her left thigh, as in the picture
EDGE = lambda y: np.interp(y, [.68, .985], [-13., 60.])                            # the slanting edge in front
def skirt():
    m = M(); C, R = 121, 22; s = np.linspace(0, 1, C); rows = np.linspace(0, 1, R); P = np.zeros((R, C, 3)); U = np.zeros((R, C, 2)); F = np.zeros((R, C)); H = np.zeros((R, C)); bx, bb = BOX['weave'], BOX['band']; bh = (bb[3] - bb[1]) / K
    ytop = TOPS - .026
    def at(sv, tv):
        """sv 0..1 along the wrap, tv 0..1 down it"""
        f0 = EDGE(ytop) - 62; f = f0 + (422.) * sv; hem = HEM((f + 180) % 360 - 180) - .008 * ss(.9, 1., sv); y = ytop + (hem - ytop) * tv
        a0, a1 = EDGE(y) - 62, EDGE(y) + 360; f = a0 + (a1 - a0) * sv; hem = HEM((f + 180) % 360 - 180) - .008 * ss(.9, 1., sv); y = ytop + (hem - ytop) * tv
        yb = .815; tuck = ss(TOPS - .078, TOPS - .040, y); r = rad(f, np.maximum(y, yb)) + .0068 - .0040 * tuck; free = np.clip((yb - y) / .13, 0, 1); q = np.radians(f); r = r + free * (.024 + .006 * np.sin(q * 3 + .8) + .004 * np.sin(q * 7 + 2)) + .0010 * np.sin(q * 5)
        lap = ss(.80, .90, sv); r = r + (.0052 * lap - .0012 * (1 - ss(.0, .16, sv))) * (1 - .8 * tuck);   # flat where the sash lies on it
        return pt(f, y, 0., r), f, y, hem
    S_, T_ = np.meshgrid(s, rows); tv = T_ ** .92; P, F, Y, He = at(S_, tv); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[R // 2], axis=0), axis=1))]
    below = Y - He; per = (bx[2] - bx[0]) / K
    # the weave carries on round her: its picture is a tile, begun again where a column of points falls on its edge
    tiles = int(np.ceil(L[-1] / per)); col = np.unique(np.r_[np.round(np.interp(np.arange(tiles + 1) * L[-1] / tiles, L, np.arange(C))).astype(int)])
    for a, b in zip(col[:-1], col[1:]):
        w = np.linspace(0, 1, b - a + 1); bandrow = np.argmin(np.abs(below[:, a] - bh)); i0 = max(2, bandrow)
        top_, bot = P[:i0 + 1, a:b + 1].copy(), None; hb = below[:, a:b + 1]
        # rows of points are moved so that one of them lies exactly on the upper edge of the band
        for part in (0, 1):
            n = 16 if part == 0 else 5; t0 = np.zeros(b - a + 1); H_ = He[0, a:b + 1]; tb = 1 - bh / (ytop - H_); q = np.linspace(0, 1, n)[:, None]; tt = q * tb if part == 0 else tb + q * (1 - tb); PP, _, YY, HH_ = at(np.broadcast_to(s[a:b + 1], tt.shape), tt); hh = YY - HH_
            if part == 0: u = bx[0] + w * (bx[2] - bx[0]); v = bx[3] - (hh - bh) * K * (.9995); v = np.clip(v, bx[1] + 1, bx[3] - 1)
            else: u = bb[0] + w * (bb[2] - bb[0]); v = bb[3] - 1 - hh / bh * (bb[3] - bb[1] - 2)
            m.grid(PP, None, uv=np.stack(np.broadcast_arrays(u, v), -1) / AT)
    # the bound edge of the wrap, and the ends of the palm hanging under the band
    tt = np.linspace(.0, 1., 26); e, f, y, _ = at(np.ones(26), tt); out = np.stack([-np.sin(np.radians(f)), 0 * f, -np.cos(np.radians(f))], 1); tube(m, e + out * .0012, .0034, BOX['bind'], out, 6, .62)
    x0, y0, x1, y1 = BOX['strands']; n = 330; g = np.random.default_rng(8)
    for i in range(n):
        sv = (i + g.uniform(.1, .9)) / n; e, f, y, h = at(np.array([sv, sv + .001]), np.array([.985, .985])); e = e[0]; o = np.array([-np.sin(np.radians(f[0])), 0, -np.cos(np.radians(f[0]))]); sd = np.cross([0, 1, 0], o); ln = g.uniform(.011, .024) * (1.5 if g.random() < .05 else 1); w = g.uniform(.0013, .0027); lean = sd * g.normal(0, .28) + o * g.uniform(-.06, .20); u = x0 + 6 + g.random() * (x1 - x0 - 20)
        t = np.array([0, .5, 1])[:, None]; mid = e + np.array([0, -1, 0]) * ln * t + lean * ln * t ** 1.6 + o * .0006; wd = np.array([1, .9, .15])[:, None] * w; q = np.stack([mid - sd * wd, mid + sd * wd], 1); uv = np.stack([np.stack([np.full(3, u), np.full(3, u + 9)], 1), np.stack([y1 - 8 - t[:, 0] * (y1 - y0 - 16)] * 2, 1)], -1) / AT; m.grid(q, None, uv=uv)
    return m


KNOT = -47.
def oldsash():
    """where the sash of her old outfit runs: its middle, half its height and how far out it stands, all the way round"""
    T = old()['oldsash']; p = OLD['P'][np.unique(T)]; p = p[(p[:, 1] > .955)]; f = np.degrees(np.arctan2(-p[:, 0], -(p[:, 2] - np.interp(p[:, 1], YS, CZ)))); d = np.hypot(p[:, 0], p[:, 2] - np.interp(p[:, 1], YS, CZ)); g = np.arange(-180, 180, 6.); L = []
    for a in g:
        k = np.abs((f - a + 180) % 360 - 180) < 9; L.append([np.percentile(p[k, 1], 4), np.percentile(p[k, 1], 96), np.percentile(d[k] - rad(f[k], p[k, 1]), 92)] if k.sum() > 6 else [np.nan] * 3)
    L = np.array(L); L = np.array([np.interp(np.arange(len(g)), np.flatnonzero(~np.isnan(c)), c[~np.isnan(c)], period=len(g)) for c in L.T]).T; q = np.exp(-np.arange(-4, 5) ** 2 / 6.); q /= q.sum(); L = sum(w * np.roll(L, i, 0) for w, i in zip(q, range(-4, 5))); return g, L
def sash(over=False):
    m = M(); C, R = 120, 15; f = np.linspace(-180, 180, C); v = np.linspace(0, 1, R); F, V = np.meshgrid(f, v); q = np.radians(F); near = np.exp(-(((F - KNOT + 180) % 360 - 180) / 26.) ** 2); H = .058 - .024 * near; mid = TOPS - .030 - .006 * np.cos(q) - .004 * np.sin(2 * q + 1); more = 0.
    if over: g, L = oldsash(); at = lambda c: np.interp(F, g, L[:, c], period=360); mid = (at(0) + at(1)) / 2; H = np.maximum(H, at(1) - at(0) + .014); more = np.maximum(0, at(2) - .004)
    y = mid + H * (.5 - V)
    fold = np.abs(np.sin(PI * (V * 3 + .30 * np.sin(q + 1) + .12 * np.sin(q * 5)))) ** .7; r = .0082 + .0056 * fold + .0014 * np.sin(q * 9 + V * 7) * (V * (1 - V) * 4) + .004 * near; r *= np.clip(np.minimum(V, 1 - V) / .07, .28, 1); P = pt(F, y, r + more * (.12 + .88 * ss(0, .5, V))); m.grid(P, BOX['sash'])   # its upper edge lies on her, not on the skirt under it
    # the knot: the two ends go round each other once; and its two tails
    dy = float(np.interp(KNOT, f, mid[0])) - (TOPS - .034) if over else 0.; far = float(np.interp(KNOT, f, np.max(more * np.ones_like(F), 0))) if over else 0.
    c = pt(np.array(KNOT), np.array(TOPS - .034 + dy), .019 + far); o = np.array([-np.sin(np.radians(KNOT)), 0, -np.cos(np.radians(KNOT))]); s = np.cross([0, 1, 0], o); up = np.array([0, 1., 0]); a, b = np.linspace(0, 2 * PI, 25), np.linspace(.02, PI - .02, 13); A, E = np.meshgrid(a, b)
    d = np.stack([np.sin(E) * np.cos(A), np.cos(E), np.sin(E) * np.sin(A)], -1); rr = 1 + .10 * np.abs(np.sin(A * 1.5 + E * 2.6)) - .06 * np.sin(E * 5 + A); P = c + s * (d[..., 0:1] * .0235) * rr[..., None] + up * (d[..., 1:2] * .0215) * rr[..., None] + o * (d[..., 2:3] * .0165) * rr[..., None]; m.grid(P, BOX['tail'])
    t = np.linspace(-1.15, 1.15, 15); band = c + s * (np.sin(t) * .010 - .004)[:, None] + up * (np.sin(t) * .0245)[:, None] + o * (np.cos(t) * .0205 - .002)[:, None]; strip(m, band, .0105, BOX['tail'], np.tile(o, (15, 1)) + up * np.sin(t)[:, None], .0035)
    for f1, y1, w, sd in ((-62., .800, .0185, 1), (-45., .772, .0165, 2)):
        n = 18; t = np.linspace(0, 1, n); fa = KNOT + (f1 - KNOT) * t ** .8; ya = TOPS - .050 + dy + (y1 - TOPS + .050) * t; r = .0145 + far * 1.25 + .003 * np.sin(t * 6 + sd) + .006 * (1 - t); yb = .815; rr = rad(fa, np.maximum(ya, yb)) + .012 * ss(yb, yb - .13, ya); mid = pt(fa, ya, r, rr); out = np.stack([-np.sin(np.radians(fa)), 0 * fa, -np.cos(np.radians(fa))], 1); wide = w * (.50 + .55 * ss(0, .35, t)) * (1 - ss(.66, 1.0, t) * .93)
        # folded lengthwise: five points across, up and down
        tt = frames(mid); s2 = np.cross(out, tt); vv = np.linspace(-1, 1, 9); z = np.array([0, .8, .1, .9, .25, 1, .1, .7, 0]) * .0052 * (1 - .4 * t[:, None]); P = mid[:, None] + s2[:, None] * (vv * wide[:, None])[..., None] + out[:, None] * z[..., None]; m.grid(P, BOX['tail'])
    return m


# where the tops end, by angle: low at the sides, highest over the breast
YB = 1.132
def ptop(f): a = np.abs(f); return np.where(a < 100, 1.222 + .044 * np.exp(-((a - 36) / 19.) ** 2) + .010 * ss(8, 40, a) - .012 * ss(60, 95, a), 1.220 - .022 * ss(95, 125, a) - .004 * ss(125, 180, a))
def shell(m, top, low, off, box, C=97, R=9, f0=-180, f1=180, uv=None):
    f = np.linspace(f0, f1, C); v = np.linspace(0, 1, R); F, V = np.meshgrid(f, v); Y = top(f) + (low(f) - top(f)) * V; return m.grid(pt(F, Y, off), box, uv=None if uv is None else uv(F, Y, V)), F, Y
OUT = lambda f: np.stack([-np.sin(np.radians(f)), 0 * np.asarray(f, float), -np.cos(np.radians(f))], -1)


def leaf(m, a, b, w, lay, k, bend=.0, t0=0., t1=1., rows=17, tw=0.):
    """one leaf from a to b, both (angle, height), lying over the ones under it"""
    t = np.linspace(0, 1, rows); f = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t + bend * np.sin(PI * t); mid = pt(f, y, .0040 + .0015 * lay); o = OUT(f); wd = w * np.clip(np.sin(PI * np.clip(t * .86 + .07, 0, 1)) * 1.25, .16, 1); tt = frames(mid); s = np.cross(o, tt); cols = 7; v = np.linspace(-1, 1, cols); P = np.zeros((rows, cols, 3))
    for j, q in enumerate(v):   # each point of it lies on her at its own place, so a broad leaf wraps; its two halves fold a little along the middle
        p = mid + s * (q * wd)[:, None]; ff = np.degrees(np.arctan2(-p[:, 0], -(p[:, 2] - np.interp(p[:, 1], YS, CZ)))); P[:, j] = pt(ff, p[:, 1], .0040 + .0015 * lay + .0016 * (1 - abs(q)) + .0022 * ss(.88, 1, t) * lay * .3)
    x0, y0, x1, y1 = BOX['leaf'][k % 4]; A, V = np.meshgrid(v, t); U = np.stack([x0 + 2 + (x1 - x0 - 4) * (t0 + (t1 - t0) * V), y0 + 2 + (y1 - y0 - 4) * (A + 1) / 2], -1) / AT; m.grid(P, None, uv=U)
    return m


def edgecord(m, F, Y, r, off, box='braid', flat=.8, sides=8, per=.024):
    p = pt(F, Y, off); L = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); return tube(m, p, r, BOX[box], OUT(F), sides, flat, int(L / per * 2) if box == 'braid' else 0)
def over(m, f0, y0, f1, y1, r=.0046, x=None):
    """a strap from the front edge over the shoulder to the back edge"""
    a, b = pt(np.array(f0), np.array(y0), .004), pt(np.array(f1), np.array(y1), .004); x = x if x is not None else a[0]; way = [a, [x, 1.33, -.055], [x * 1.02, 1.375, .015], [x * .98, 1.33, .085], b]; p, n = string(way, 74, r * .72 + .0008, 260, .10); L = np.linalg.norm(np.diff(p, axis=0), axis=1).sum(); tube(m, p, r, BOX['braid'], n, 8, .8, int(L / .024 * 2)); return p


def palm():
    m = M(); f = np.linspace(-180, 180, 97); shell(m, lambda f: ptop(f) - .006, lambda f: 0 * f + YB, .0032, BOX['soft'])
    X = lambda px, y: float(fx((px - 628) / 245 * .121, y)); Y = lambda py: 1.263 - (py - 235) / 250 * .131
    # behind: broad leaves laid round her, each over the one below
    for i, (y, w) in enumerate(((1.150, .020), (1.176, .021), (1.200, .018))):
        for j, (a, b) in enumerate(((78, 150), (128, 204), (190, 246), (228, 288))): leaf(m, (a, y + .004 * (j % 2)), (b, y - .003 + .006 * (j % 2)), w, i + (j % 2) * .6, i + j)
    L = [((378, 330), (600, 402), 26, 0), ((376, 372), (590, 392), 24, 1), ((392, 440), (640, 392), 28, .5), ((430, 474), (650, 384), 24, 1), ((398, 292), (610, 392), 32, 2)]
    for i, (a, b, w, l) in enumerate(L):
        for sd in (1, -1):
            pa, pb = [(628 + (q[0] - 628) * sd, q[1]) for q in (a, b)]; ya, yb = Y(pa[1]), Y(pb[1]); leaf(m, (X(pa[0], ya) - 9 * sd, ya), (X(pb[0], yb), yb), w * .00053, l + (.3 if sd < 0 else 0), i + (sd > 0), .003)
    # the two that cross in front, and go on to the straps
    leaf(m, (X(838, Y(238)), Y(243)), (X(432, Y(468)), Y(462)), .0205, 3.2, 2, .004, rows=25); leaf(m, (X(418, Y(238)), Y(243)), (X(826, Y(468)), Y(462)), .0205, 4.6, 0, .004, rows=25)
    edgecord(m, f, 0 * f + YB, .0052, .0060); g = np.linspace(62, 298, 60); edgecord(m, g, ptop((g + 180) % 360 - 180) - .004, .0038, .0062)
    for sd in (1, -1):
        y = np.linspace(YB, float(ptop(80.)), 9); edgecord(m, np.full(9, 80. * sd), y, .0038, .0088); over(m, 37. * sd, 1.258, 146. * sd, 1.200)
    return m


def htop(f): return np.interp((np.asarray(f) + 180) % 360 - 180, [-180, -140, -100, -80, -55, -30, 0, 25, 42, 60, 80, 100, 128, 150, 180], [1.228, 1.212, 1.206, 1.214, 1.238, 1.250, 1.254, 1.268, 1.284, 1.262, 1.226, 1.222, 1.262, 1.252, 1.228])
def hlow(f): q = np.radians(f); return 1.134 + .0035 * np.sin(q * 11) + .0025 * np.sin(q * 23 + 1) + .003 * np.sin(q * 5 + 2)
def hide():
    m = M(); shell(m, lambda f: htop(f) - .006, lambda f: 0 * f + YB + .003, .0030, BOX['lining'])
    for nm, a, b in (('front', -80, 80), ('back', 80, 280)):
        x0, y0, x1, y1 = BOX[nm]; hi, lo = 1.290, 1.126
        shell(m, htop, hlow, .0052, None, 61, 13, a, b, lambda F, Y, V: np.stack([x0 + 3 + (x1 - x0 - 6) * (F - a) / (b - a), y0 + 3 + (y1 - y0 - 6) * (hi - Y) / (hi - lo)], -1) / AT)
        # the patterned band along the neckline
        f = np.linspace(a, b, 61); v = np.linspace(0, 1, 4)[:, None]; P = pt(np.broadcast_to(f, (4, 61)), htop(f) + .0015 - .0165 * v, .0070 - .0012 * np.abs(v * 2 - 1)); m.grid(P, BOX['top'] if a < 0 else (1700, 440, 900, 484)); edgecord(m, f, htop(f) + .0015, .0019, .0068, 'thong', 1., 6)
    # the raw lower edge: tufts of its own hair
    g = np.random.default_rng(12); x0, y0, x1, y1 = BOX['fur']
    for i in range(300):
        f = -180 + 360 * (i + g.random()) / 300; e = pt(np.array(f), np.array(float(hlow(f)) + .004), .0055); o = OUT(np.array(f)); sd = np.cross([0, 1, 0], o); ln = g.uniform(.007, .016); w = g.uniform(.0012, .0028); t = np.array([0, .55, 1])[:, None]; mid = e - np.array([0, 1, 0]) * ln * t + sd * g.normal(0, .3) * ln * t ** 1.5 + o * g.uniform(-.1, .22) * ln * t; q = np.stack([mid - sd * w * (1 - .85 * t), mid + sd * w * (1 - .85 * t)], 1); F = (f + 180) % 360 - 180; dark = F < -52; u = x0 + 6 + g.random() * (x1 - x0 - 24)
        uv = np.stack([np.stack([np.full(3, u), np.full(3, u + 12)], 1), np.stack([y0 + 4 + t[:, 0] * (y1 - y0 - 8)] * 2, 1)], -1) / AT
        if dark: b = BOX['front']; uv = np.stack([np.stack([np.full(3, b[0] + 12 + (i % 9) * 7), np.full(3, b[0] + 22 + (i % 9) * 7)], 1), np.stack([b[1] + 40 + t[:, 0] * 60] * 2, 1)], -1) / AT
        m.grid(q, None, uv=uv)
    # laced at both sides with plaited cord: down one way, back the other
    for sd in (1, -1):
        y0, y1 = 1.142, float(htop(80. * sd)) - .016; n = 5; w = 6.5
        for way in (1, -1):
            t = np.linspace(0, 1, 8 * n + 1); z = np.abs(((t * n) % 2) - 1) * 2 - 1; edgecord(m, 80. * sd + way * w * z, y0 + (y1 - y0) * t, .0027, .0085 + .0018 * way * np.sin(t * n * PI), 'braid', 1., 6)
        edgecord(m, np.full(7, 80. * sd), np.linspace(y0 - .008, y0 + .004, 7), .0040, .0088)
    over(m, 42., 1.281, 134., 1.258, .0056)
    return m


def necklace():
    m = M(); c = pt(np.array(0.), np.array(1.236), .0095); up = np.array([0, .97, .24]); up /= np.linalg.norm(up); base = c - up * .031
    a = np.linspace(0, 1, 16); prof = [(.031 * v, .0125 * np.sin(PI * min(1, v * 1.02) ** .62) ** .9 * (1 - .15 * v) + .0008) for v in a]; lathe(m, base, up, prof, BOX['wood'], 14)
    for i in (0, 1): lathe(m, base + up * (.0325 + i * .0112), up, [(.0055 * (1 - np.cos(t)), .0058 * np.sin(t) + .0004) for t in np.linspace(0, PI, 9)], BOX['bead'], 12)
    top = base + up * .0565; lathe(m, top - up * .0015, up, [(0, .002), (.001, .0038), (.004, .0042), (.0065, .003), (.0075, .0008)], (0, 1440, 60, 1460), 8)
    for sd in (1, -1):
        p, n = string([top + up * .003, [-.030 * sd, 1.300, -.060], [-.058 * sd, 1.352, -.020], [-.056 * sd, 1.375, .030], [-.030 * sd, 1.372, .062], [0, 1.368, .070]], 46, .0016, 300, .02); tube(m, p, .0016, BOX['thong'], n, 6)
        i = 10; d = p[i + 2] - p[i - 2]; lathe(m, p[i] - d / np.linalg.norm(d) * .009 + n[i] * .0012, d, [(0, .0016), (.0006, .0036), (.009, .0032), (.0174, .0036), (.018, .0016)], BOX['boneT'], 9)
    return m


def hang(f, y, off): return pt(np.array(f), np.array(y), off)
def kit(only):
    """the sheath and the coil of rope on her left hip; only='knife': the handle alone"""
    m = M(); f = 43.; o, up = OUT(np.array(f)), np.array([0, 1., 0]); sd = np.cross(up, o); top = hang(f, TOPS - .066, .020); down = -up * .985 + sd * .16 + o * .02; down /= np.linalg.norm(down); wide = np.cross(o, down); wide /= np.linalg.norm(wide); th = np.cross(down, wide)
    if only == 'knife':
        h = top - down * .006; a = np.linspace(0, 2 * PI, 13); t = np.linspace(0, 1, 12); ln = .066; bend = .006 * t ** 2; w = np.interp(t, [0, .15, .5, .85, .97, 1], [.0085, .0092, .0082, .0098, .0085, .001]); P = h - down * (t * ln)[:, None, None] + wide * (np.cos(a) * w[:, None] + bend[:, None])[..., None] + th * (np.sin(a) * w[:, None] * .72)[..., None]; x0, y0, x1, y1 = BOX['bone']; return m.grid(P, (x0, y1, x1, y0), flip=True)
    t = np.linspace(0, 1, 22); ln = .130; w = np.interp(t, [0, .02, .12, .35, .65, .85, .96, 1], [.0165, .0190, .0185, .0180, .0148, .0100, .0045, .0008]); bend = -.012 * t ** 2.2; d_ = np.interp(t, [0, .1, .8, 1], [.0085, .0080, .0050, .0010]); a = np.linspace(0, 2 * PI, 17); ca, sa = np.cos(a), np.sin(a); ca = np.sign(ca) * np.abs(ca) ** .8
    P = top + down * (t * ln)[:, None, None] + wide * (ca * w[:, None] + bend[:, None])[..., None] + th * (sa * d_[:, None])[..., None]; x0, y0, x1, y1 = BOX['sheath']; u = np.where(np.arange(17) <= 8, np.arange(17) / 8, 2 - np.arange(17) / 8); m.grid(P, None, uv=np.stack(np.broadcast_arrays(x0 + 3 + u * (x1 - x0 - 6), (y0 + 3 + t * (y1 - y0 - 6))[:, None]), -1) / AT, flip=True)
    q = np.linspace(0, 1, 13); loop = np.stack([top + down * .012 + o * (.009 + .006 * np.sin(PI * v)) - down * (.062 * v) for v in q]); strip(m, loop, .0085, BOX['tail'], np.tile(o, (13, 1)), .0016)     # the loop over the sash
    # the rope: four turns, tied, a knot worked round its end
    f = 70.; o = OUT(np.array(f)); sd = np.cross(up, o); c = hang(f, TOPS - .108, .021); a = np.linspace(0, 2 * PI, 41)
    for i in range(4):
        rx, ry = .0195 + .0045 * (i % 2) + .0012 * i, .046 + .004 * (i % 3); of = (i - 1.5) * .0052; p = c + sd * (np.sin(a) * rx + (i % 2 - .5) * .003)[:, None] + up * (np.cos(a) * ry - .003 * i)[:, None] + o * (of + .003 * np.sin(a * 2 + i))[:, None]; tube(m, p, .0036, BOX['braid'], np.tile(o, (41, 1)), 7, 1., 20)
    t = np.linspace(-1.9, 1.9, 13); p = c + up * .046 + up * (np.cos(t) * .012)[:, None] + o * (np.sin(t) * .013)[:, None]; tube(m, p, .0042, BOX['thong'], np.tile(sd, (13, 1)), 6); loop = np.stack([c + up * (.040 + .052 * v) + o * (.002 + .007 * np.sin(PI * v)) for v in q]); strip(m, loop, .0080, BOX['tail'], np.tile(o, (13, 1)), .0016)
    lathe(m, c - up * .068 + sd * .004, up, [(.014 * (1 - np.cos(v)), .0145 * np.sin(v) + .0004) for v in np.linspace(0, PI, 11)], BOX['knob'], 14, o)
    return m


# ---------- how each point moves ----------
OLD = D.clothes()
def weights(p, how, tree={}):
    """'skin': as the skin beside it does. 'skirt': as the skirt she has had until now does there, which is known to sit, climb and run well"""
    if how == 'skirt':
        if how not in tree: q = OLD['P']; r = np.hypot(q[:, 0], q[:, 2]); ok = (q[:, 1] < .93) & (q[:, 1] > .45) & (r > .10); tree[how] = (cKDTree(q[ok]), OLD['J'][ok], OLD['W'][ok])
        q = p.copy(); q[:, 1] = np.where(p[:, 1] < .93, p[:, 1], .925)
    else:
        if how not in tree: ok = np.isin(np.arange(len(B['P'])), B['T']); ok &= arm < .85; tree[how] = (cKDTree(B['P'][ok]), B['J'][ok], B['W'][ok])
        q = p
    t, J, W = tree[how]; d, i = t.query(q, k=10); w = 1 / (d + .006) ** 2; w /= w.sum(1)[:, None]; a = np.zeros((len(p), 26)); [np.add.at(a, (np.arange(len(p)), np.minimum(J[i[:, k_]][:, c], 25)), w[:, k_] * W[i[:, k_]][:, c]) for k_ in range(10) for c in range(4)]; return a
def on_thighs(P, T, n=11):
    """a short skirt: every part lies on the thigh beneath it and goes where that goes, and what hangs between the thighs belongs to both, so it spans her lap when she sits or kneels"""
    a = weights(P, 'skin'); of = D.weld(P); k = int(of.max()) + 1; w = np.zeros((k, 26)); c = np.bincount(of, minlength=k)[:, None]; np.add.at(w, of, a); w /= np.maximum(c, 1); e = of[np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])]; e = np.unique(np.sort(e[e[:, 0] != e[:, 1]], 1), axis=0); i, j = np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]]; d = np.maximum(np.bincount(i, minlength=k), 1)[:, None]
    # shins never pull at it: the hem is above the knee
    for s, u in ((8, 7), (10, 9)): w[:, u] += w[:, s]; w[:, s] = 0
    # in front the crease of the hip is high: from there down the cloth is the thighs' own, shared across the middle, so sitting it lies along them instead of staying up on her belly
    c0 = np.zeros((k, 3)); np.add.at(c0, of, P); c0 /= c; y, x = c0[:, 1], c0[:, 0]; go = ss(.875, .815, y) * ss(.035, -.045, c0[:, 2]); left = ss(.050, -.050, x); tr = w.copy(); tr[:, [7, 9]] = 0; w -= tr * go[:, None]; tr = tr.sum(1) * go; w[:, 7] += tr * left; w[:, 9] += tr * (1 - left)
    # sitting, cloth slides on along the thighs by as much as the crease has swallowed: the front of the skirt hangs on two bones of its own (23 and 25, her toes', which no skirt needs), set by CLOTHES16 when it is drawn
    fr = ss(.030, -.055, c0[:, 2]); w[:, 23], w[:, 25] = w[:, 7] * fr, w[:, 9] * fr; w[:, 7] *= 1 - fr; w[:, 9] *= 1 - fr
    mid = np.exp(-(x / .050) ** 2) * ss(.86, .74, y); w[:, 24] = (w[:, 23] + w[:, 25]) * mid; w[:, 23] *= 1 - mid; w[:, 25] *= 1 - mid   # and the middle, which nothing holds up, on a third (24): it sags between her legs
    for _ in range(n): m = np.zeros_like(w); np.add.at(m, i, w[j]); w = .4 * w + .6 * m / d
    return (w / np.maximum(w.sum(1), 1e-9)[:, None])[of]
def pack4(a): i = np.argsort(-a, 1)[:, :4]; w = np.take_along_axis(a, i, 1); w /= w.sum(1)[:, None]; return i, w
def normals(P, T):
    """round where the cloth is round: points in one place share a normal"""
    of = D.weld(P); return D.normals(P, T, of)


def old():
    """the outfit she has had until now, in three parts. The places where it is parted lie under the sash"""
    pic = np.asarray(Image.open(G + 'clothes.jpg').convert('RGB')).astype(float); lab, _, _ = D.parts(pic); px = np.clip((OLD['UV'] * [1024, 1536]).astype(int), 0, [1023, 1535]); v = lab[px[:, 1], px[:, 0]]; T = OLD['T']; vt = np.sort(v[T], 1)[:, 1]; y = OLD['P'][T][:, :, 1].mean(1); sh = (vt == D.SASH) | (vt == D.CORD); wv = (vt == D.WEAVE) | (vt == D.BAND)
    sk = wv & (y < 1.005); tp = ~sk & ~sh | wv & ~sk; c = OLD['P'][T].mean(1); ys = c[sh]; tree = cKDTree(ys[:, [0, 2]] * 1.0); d, i = tree.query(c[:, [0, 2]], k=25); mid = ys[i][:, :, 1].mean(1); flap = tp & (c[:, 1] < mid) & (c[:, 1] < 1.01)
    return dict(oldtop=T[tp & ~flap], oldflap=T[flap], oldskirt=T[sk], oldsash=T[sh])


def make():
    out = {}; back = lambda P: P[:, 2] > -.02
    chest = lambda top: (lambda P: P[:, 1] < top(np.degrees(np.arctan2(-P[:, 0], -(P[:, 2] - .005)))) - .010)
    L = dict(wrap=(lining(.715, .955, .0014, BOX['lining'], lambda P: np.ones(len(P), bool)), 'own'), palmlining=(lining(YB, 1.27, .0018, BOX['soft'], chest(ptop)), 'own'), hidelining=(lining(YB, 1.30, .0018, BOX['lining'], chest(htop)), 'own'),
             palm=(palm(), 'skin'), hide=(hide(), 'skin'), skirt=(skirt(), 'skirt'), sash=(sash(), 'sash'), sash2=(sash(True), 'sash'), kit=(kit(''), 'rigid'), knife=(kit('knife'), 'rigid'), drop=(necklace(), 'drop'))
    for n, (m, how) in L.items():
        q = m.done(); P = q['P']
        if how == 'own': J, W = q['own'][0]; W = W / W.sum(1)[:, None]
        else:
            if how == 'sash': a = weights(P, 'skirt') if n == 'sash2' else on_thighs(P, q['T'], 8); b = weights(P, 'skin'); u = ss(.90, .97, P[:, 1])[:, None]; a = a * (1 - u) + b * u
            elif how == 'rigid': a = np.tile(on_thighs(P, q['T'], 1).mean(0) * .70, (len(P), 1)); a[:, 0] += .30
            elif how == 'drop': a = weights(P, 'skin'); low = P[:, 1] < 1.268; a[low] = a[low & (P[:, 1] > 1.24)].mean(0) if (low & (P[:, 1] > 1.24)).any() else a[low].mean(0)
            elif how == 'skirt': a = on_thighs(P, q['T'])
            else: a = weights(P, how)
            J, W = pack4(a)
        # outside the skin, always: what the plan put inside is moved out
        S_ = SK
        if how in ('skin', 'skirt', 'sash'):
            g, nn, d, _ = S_.gap(P); need = dict(skirt=.0074, sash=.0085).get(how, np.where(np.arange(len(P)) < q['len'][0], .0026, .0050) if n in ('hide', 'palm') else .0022) * (np.where(P[:, 1] > TOPS - .06, .45, 1) if how == 'skirt' else 1) - (.0062 * ss(TOPS - .020, TOPS - .005, P[:, 1]) if n == 'sash' else 0); P = P + nn * np.where(d < .05, np.maximum(0, need - g), 0)[:, None]
        N = normals(P, q['T']); c = P - np.c_[0 * P[:, 0], P[:, 1], np.interp(P[:, 1], YS, CZ)]
        if how in ('skin', 'skirt') and (N * c).sum(1).mean() < 0: N = -N
        out[n] = dict(P=P, N=N, UV=q['UV'], J=J, W=W, T=q['T']); print(f"{n:10} points {len(P):6} triangles {len(q['T']):6}", 'nearest to the skin mm', round(float(S_.gap(P)[0].min() * 1e3), 1))
    return out


if __name__ == '__main__':
    P_ = make(); pic = paint(); Image.fromarray((pic * 255).round().astype('u1')).save(G + 'wear.jpg', quality=90, subsampling=0); Image.fromarray((pic * 255).round().astype('u1')).resize((1024, 1024), Image.LANCZOS).save(G + 'wear-1k.jpg', quality=88)
    V, I, table, n0, i0 = [], [], {}, 0, 0
    for n, q in P_.items():
        a = np.zeros((len(q['P']), 32), 'u1'); a[:, :12] = q['P'].astype('<f4').view('u1').reshape(-1, 12); a[:, 12:15] = np.clip(np.round(q['N'] * 127), -127, 127).astype('i1').view('u1'); a[:, 15] = 127; a[:, 16:24] = q['UV'].astype('<f4').view('u1').reshape(-1, 8); a[:, 24:28] = q['J']; w = np.round(q['W'] * 255).astype(int); w[:, 0] += 255 - w.sum(1); a[:, 28:32] = w; V.append(a); I.append((q['T'] + n0).ravel()); table[n] = [i0, q['T'].size]; n0 += len(a); i0 += q['T'].size
    assert n0 < 65536, n0; o = old(); oi = []; ot = {}; k = 0
    for n, t in o.items(): oi.append(t.ravel()); ot[n] = [k, t.size]; k += t.size
    b = np.concatenate(V).tobytes() + np.concatenate(I).astype('<u2').tobytes() + np.concatenate(oi).astype('<u2').tobytes(); open(G + 'wear.bin', 'wb').write(b); import hashlib
    json.dump(dict(points=n0, indices=int(i0), old=int(k), parts=table, oldparts=ot, rough=.78, pic=hashlib.md5(open(G + 'wear.jpg', 'rb').read()).hexdigest()[:8]), open(G + 'wear.json', 'w')); print('points', n0, 'triangles', i0 // 3, 'bytes', len(b), table, ot)
