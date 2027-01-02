"""The lab under the museum (sheets A-04 to A-06, script U33 "1217"), in the same measures as building.py: the stair behind the books lies at x 0 to 8, y 0 to 10, and goes down from z 0.
  B1 -4   one long room of drawers and shallow trays; a man at a desk with his back to her. The way on is past him: the stair behind the secret door ends here, the next one starts beyond the room
  B2 -8   a hallway of numbered steel doors. 1213 to 1216 are shut; 1217 stands open, its bed made
  B3 -12  the hallway dark, one room lit: a metal table, a counter, a clock
White light, no windows, the same pale stone as upstairs; fluted half round columns, brushed steel doors with a small green light, lamps across the ceiling (Jessie's picture of the lab).
Where the sheets and the script differ the script decides: numbered doors on B2, and the trays fill rooms A and B of B1. Nothing here says what it is for.
python lab.py TEXDIR draws the little numbers, the door plates, the clock and the picture on the screen (tags.png)."""
import math, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import building as B, exhibits as X, scene
from geo import Kit, lathe, ballmesh, tube
LV = {'B1': -4.0, 'B2': -8.0, 'B3': -12.0}; RISE, TREAD = B.RISE, .32; WHITE = (.93, .98, 1)
scene.MATS.update({'white': dict(c=(.60, .605, .595), r=.42), 'slat': dict(c=(.58, .585, .58), r=.6, tex='slat', m=1.2), 'cabinet': dict(c=(.36, .385, .38), r=.34), 'labfloor': dict(c=(.37, .375, .365), r=.07), 'tube': dict(c=WHITE, r=1, emit=5.5), 'led': dict(c=(.05, .9, .28), r=1, emit=2.2), 'rubber': dict(c=(.028, .03, .032), r=.7),
 'sheet': dict(c=(.72, .735, .75), r=.95), 'felt': dict(c=(.36, .34, .30), r=1), 'tags': dict(c=(.7, .66, .56), r=.8, own='tags'), 'screen': dict(c=(.2, .25, .3), r=.3, own='tags', emit=.75), 'pale': dict(c=(.84, .84, .82), r=.3)})
OUT = []                                         # where a body can be: for the light in the air

# ------------------------------------------------------------------------------------------------------------------ pictures
S = 2048
def tagbox(n): n -= 1; c, r = n % 32, n // 32; return ((c * 64 + 1) / S, (r * 32 + 1) / S, (c * 64 + 63) / S, (r * 32 + 31) / S)
def platebox(n): i = n - 1205; return ((i % 8 * 256 + 2) / S, (1280 + i // 8 * 96 + 2) / S, (i % 8 * 256 + 254) / S, (1280 + i // 8 * 96 + 94) / S)
CLOCK, SCREEN, LABEL = (0 / S, 1480 / S, 384 / S, 1864 / S), (400 / S, 1480 / S, 1040 / S, 1880 / S), (1060 / S, 1480 / S, 1316 / S, 1544 / S)
def pictures(out):
    from PIL import Image, ImageDraw, ImageFilter; import pictures as Q; im = Image.new('RGB', (S, S), (188, 178, 150)); d = ImageDraw.Draw(im); r = np.random.default_rng(4); f = Q.font('eb-garamond-latin-500-normal', 25)
    for n in range(1, 1217):                                                       # a card tag, written by hand with a pen: no two quite the same
        c, w = (n - 1) % 32 * 64, (n - 1) // 32 * 32; t = r.integers(-9, 9); d.rectangle((c, w, c + 63, w + 31), fill=(206 + t, 196 + t, 168 + t)); d.ellipse((c + 3, w + 13, c + 9, w + 19), fill=(70, 62, 50)); d.text((c + 36 + r.integers(-2, 3), w + 15 + r.integers(-1, 2)), str(n), fill=(38, 34, 44), font=f, anchor='mm')
    f = Q.font('inter-latin-500-normal', 62)
    for n in range(1205, 1221):
        i = n - 1205; c, w = i % 8 * 256, 1280 + i // 8 * 96; d.rectangle((c, w, c + 255, w + 95), fill=(150, 153, 154)); d.rectangle((c + 3, w + 3, c + 252, w + 92), outline=(120, 123, 124), width=2)
        if n < 1218: d.text((c + 128, w + 47), str(n), fill=(24, 26, 28), font=f, anchor='mm')
    d.rectangle((0, 1480, 384, 1864), fill=(214, 216, 214)); cx, cy = 192, 1672; f = Q.font('inter-latin-500-normal', 38); R = 186
    for m in range(60): a = m * math.pi / 30; q = R - (26 if m % 5 == 0 else 13); d.line([(cx + math.sin(a) * q, cy - math.cos(a) * q), (cx + math.sin(a) * (R - 4), cy - math.cos(a) * (R - 4))], fill=(30, 32, 34), width=7 if m % 5 == 0 else 3)
    for h in range(1, 13): a = h * math.pi / 6; d.text((cx + math.sin(a) * (R - 52), cy - math.cos(a) * (R - 52)), str(h), fill=(30, 32, 34), font=f, anchor='mm')
    # on the screen: a braid, very close. Nobody says why
    w, h = 640, 400; y, x = np.mgrid[0:h, 0:w]; u = (x - w / 2) / 120 + .12 * np.sin(y / 90); t = y / 74.; z = np.zeros((h, w)); col = np.zeros((h, w))
    for k in range(3): c = .62 * np.sin(t + k * 2 * math.pi / 3); dep = np.cos(2 * (t + k * 2 * math.pi / 3)) * .5; e = np.clip(1 - ((u - c) / .62) ** 2, 0, 1) ** .5; a = e * (1 + .35 * dep); hair = .5 + .5 * np.sin((u - c) * 46 + np.cos(t + k * 2.09) * 16 + 3 * np.sin(y / 31)); m = a > z; z = np.where(m, a, z); col = np.where(m, e * (.45 + .55 * hair), col)
    v = (18 + 190 * col ** 1.3)[..., None] * np.array((.80, .92, 1.0)) + np.array((6, 10, 16)); v[::3] *= .93; b = Image.fromarray(v.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7)); e = ImageDraw.Draw(b); e.rectangle((0, 0, w, 26), fill=(26, 34, 44)); e.rectangle((0, h - 22, w, h), fill=(20, 28, 38)); f = Q.font('inter-latin-400-normal', 15); e.text((12, 13), '03', fill=(160, 176, 190), font=f, anchor='lm'); e.line((w - 130, h - 42, w - 30, h - 42), fill=(220, 230, 235), width=3); im.paste(b, (400, 1480))
    d.rectangle((1060, 1480, 1315, 1543), fill=(222, 220, 210)); [d.line((1074, 1496 + i * 14, 1074 + [200, 150, 176][i], 1496 + i * 14), fill=(90, 90, 96), width=3) for i in range(3)]; im.save(f'{out}/tags.png')
    # the ceiling: narrow metal slats with a dark gap between them, twelve to 1.2 m
    n = 512; x = (np.arange(n) + .5) / n * 12 % 1; gap = np.clip(1 - np.abs(x - .5) / .07, 0, 1); col = .52 - .40 * gap ** .6 + .012 * np.random.default_rng(2).normal(size=(64, n)).repeat(8, 0); Image.fromarray((np.clip(col, 0, 1)[..., None] * 255).repeat(3, 2).astype(np.uint8)).save(f'{out}/slat.col.png'); e = np.gradient(-gap) * 3; nn = np.stack([np.tile(-e, (n, 1)), np.zeros((n, n)), np.ones((n, n))], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); Image.fromarray(((nn * .5 + .5) * 255).astype(np.uint8)).save(f'{out}/slat.nor.png')

# ------------------------------------------------------------------------------------------------------------------ walls
def room(K, x0, y0, x1, y1, z, h, holes=(), wall='white', floor='labfloor', ceil='slat', base=True):
    """the inside of a room. holes: (side, from, to, how high) where one goes through"""
    OUT.append((x0, y0, x1, y1, z))
    if floor: K.rect_up(x0, y0, x1, y1, z, floor, 24); K.floors.append((x0, y0, x1, y1, z))
    if ceil: K.rect_down(x0, y0, x1, y1, z + h, ceil, 12)
    for s in 'snwe':
        a, b = (x0, x1) if s in 'sn' else (y0, y1); H = sorted(q[1:] for q in holes if q[0] == s)
        def piece(p, q, lo, hi, m, off=0.0, solid=True):
            if q - p < .005: return
            if s == 's': K.quad((q, y0 + off, lo), (p, y0 + off, lo), (p, y0 + off, hi), (q, y0 + off, hi), m, 16)
            if s == 'n': K.quad((p, y1 - off, lo), (q, y1 - off, lo), (q, y1 - off, hi), (p, y1 - off, hi), m, 16)
            if s == 'w': K.quad((x0 + off, p, lo), (x0 + off, q, lo), (x0 + off, q, hi), (x0 + off, p, hi), m, 16)
            if s == 'e': K.quad((x1 - off, q, lo), (x1 - off, p, lo), (x1 - off, p, hi), (x1 - off, q, hi), m, 16)
            if solid: K.solid(*{'s': (p, y0 - .12, lo, q, y0, hi), 'n': (p, y1, lo, q, y1 + .12, hi), 'w': (x0 - .12, p, lo, x0, q, hi), 'e': (x1, p, lo, x1 + .12, q, hi)}[s])
        at = a
        for p, q, t in H + [(b, b, 0)]:
            piece(at, p, z, z + h, wall)
            if p - at > 1.5 and wall == 'white' and h < 5:
                k = max(1, round((p - at) / 1.2)); J = lambda u0, u1, w0, w1: K.box(*{'s': (u0, y0, w0, u1, y0 + .0015, w1), 'n': (u0, y1 - .0015, w0, u1, y1, w1), 'w': (x0, u0, w0, x0 + .0015, u1, w1), 'e': (x1 - .0015, u0, w0, x1, u1, w1)}[s], 'rubber', skip='ud', dens=3)
                for i in range(1, k): u = at + (p - at) * i / k; J(u - .003, u + .003, z + .14, z + h)
            if base and p - at > .02: piece(at, p, z, z + .14, 'steel', .008, False); K.box(*{'s': (at, y0, z + .135, p, y0 + .008, z + .14), 'n': (at, y1 - .008, z + .135, p, y1, z + .14), 'w': (x0, at, z + .135, x0 + .008, p, z + .14), 'e': (x1 - .008, at, z + .135, x1, p, z + .14)}[s], 'steel', dens=3)
            if t: piece(p, q, z + t, z + h, wall)
            at = q
def through(K, axis, c, p, q, z, h, t=.24, mat='steel'):
    """the steel lining of a way through a wall, a little proud of it on both sides. axis: which way one walks"""
    e = t / 2 + .012; w = .05
    f = (lambda u0, u1, z0, z1: K.box(u0, c - e, z0, u1, c + e, z1, mat, dens=12)) if axis == 'y' else (lambda u0, u1, z0, z1: K.box(c - e, u0, z0, c + e, u1, z1, mat, dens=12))
    f(p - .005, p + w, z, z + h); f(q - w, q + .005, z, z + h); f(p - .005, q + .005, z + h - w, z + h + .005); K.floors.append((p, c - .13, q, c + .13, z) if axis == 'y' else (c - .13, p, c + .13, q, z)); a = (p, c - .13, q, c + .13) if axis == 'y' else (c - .13, p, c + .13, q); K.rect_up(*a, z, 'labfloor', 16)
    for u in (p, q - w): K.solid(*((u, c - e, z, u + w, c + e, z + h) if axis == 'y' else (c - e, u, z, c + e, u + w, z + h)))

def leaf(K, hx, hy, z, w, h, turn, number=None, glass=False, zone=None, hand=1):
    """one brushed steel door, hung at hx, hy; turn 0: shut along x. hand -1: hung on its other side. What is on it: a lever on a long plate, a plate with its number"""
    c, s = math.cos(turn), math.sin(turn); old = K.zone; K.zone = zone or old; t = .025
    def q(u0, u1, v0, v1, z0, z1, m, d=14):
        u0, u1 = sorted((u0 * hand, u1 * hand)); C = lambda u, v: (hx + u * c - v * s, hy + u * s + v * c); a, b, e, f = C(u0, v0), C(u1, v0), C(u1, v1), C(u0, v1)
        for (i, j) in ((a, b), (b, e), (e, f), (f, a)): K.quad((*i, z0), (*j, z0), (*j, z1), (*i, z1), m, d)
        K.quad((*a, z1), (*b, z1), (*e, z1), (*f, z1), m, d)
    if glass: q(0, .14, -t, t, z + .01, z + h, 'steel'); q(w - .14, w, -t, t, z + .01, z + h, 'steel'); q(.14, w - .14, -t, t, z + .01, z + .9, 'steel'); q(.14, w - .14, -t, t, z + h - .16, z + h, 'steel')      # its pane is drawn by the game, it turns with the door
    else: q(0, w, -t, t, z + .01, z + h, 'steel')
    for o in (-1, 1): v = (t, t + .008) if o > 0 else (-t - .008, -t); l = (t + .03, t + .052) if o > 0 else (-t - .052, -t - .03); q(w - .115, w - .065, *v, z + .92, z + 1.14, 'pale', 6); q(w - .098, w - .082, *((t, t + .05) if o > 0 else (-t - .05, -t)), z + 1.05, z + 1.07, 'pale', 6); q(w - .21, w - .08, *l, z + 1.05, z + 1.07, 'pale', 6)
    if number:
        b = platebox(number)
        for o in (-1, 1):
            v = (t + .004) * o; C = lambda u: (hx + u * c - v * s, hy + u * s + v * c); m = w / 2 * hand; i, j = (C(m - .15), C(m + .15)) if o < 0 else (C(m + .15), C(m - .15)); P = [(*i, z + 1.56), (*j, z + 1.56), (*j, z + 1.67), (*i, z + 1.67)]; n = np.cross(np.subtract(P[1], P[0]), np.subtract(P[3], P[0])); K.thing(P, [(0, 1, 2), (0, 2, 3)], 'tags', np.tile(n, (4, 1)), [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])])
    K.zone = old
def reader(K, x, y, z, side):
    """the small black box beside a door, with its green light. side: which way it looks, s or n"""
    o = -1 if side == 's' else 1; K.box(x - .04, y, z + 1.08, x + .04, y + o * .022, z + 1.24, 'rubber', dens=6); K.box(x - .012, y + o * .022, z + 1.185, x + .012, y + o * .0235, z + 1.205, 'led', dens=4)
def shut(K, x, y, z, side, number=None, w=1.06, h=2.2):
    """a door nobody opens, in the wall at y; side: to which side the hallway lies"""
    o = -1 if side == 's' else 1; f = lambda a, b, u, v, m: K.box(a, y, u, b, y + o * .03, v, m, skip='d', dens=10); f(x - w / 2 - .06, x - w / 2, z, z + h + .06, 'steel'); f(x + w / 2, x + w / 2 + .06, z, z + h + .06, 'steel'); f(x - w / 2, x + w / 2, z + h, z + h + .06, 'steel'); leaf(K, x - w / 2, y + o * .012, z, w, h, 0, number, hand=1); reader(K, x + w / 2 + .22, y, z, side); K.solid(x - w / 2, y, z, x + w / 2, y + o * .06, z + h, 'door')
def column(K, x, y, z, h, r=.33, n=18, half=None):
    """a fluted column, half of it standing out of the wall. half: the side it looks to"""
    P = []; a0, a1 = {'s': (math.pi, 2 * math.pi), 'n': (0, math.pi), None: (0, 2 * math.pi)}[half]; k = (n // 2 if half else n); 
    for i in range(k):
        for j in range(6): t = (i + j / 6) / k; f = 1 - .085 * math.sin(math.pi * j / 6) ** .7 if j else 1; a = a0 + (a1 - a0) * t; P.append((x + math.cos(a) * r * f, y + math.sin(a) * r * f))
    if half: P.append((x + math.cos(a1) * r, y + math.sin(a1) * r))
    K.extrude(P, z + .2, z + h, 'flute', closed=not half, dens=(40, 10)); m = 24; F = [(x + math.cos(a0 + (a1 - a0) * i / m) * (r + .035), y + math.sin(a0 + (a1 - a0) * i / m) * (r + .035)) for i in range(m + (1 if half else 0))]; K.extrude(F, z, z + .2, 'stone', closed=not half, dens=(20, 16), caps='u'); K.solid(x - r * .92, y - (r * .92 if half != 'n' else 0), z, x + r * .92, y + (r * .92 if half != 's' else 0), z + h, 'pier')
def lamp(K, x, y, z, l, rot=0.0, w=13, on=True):
    """a long flat lamp let into the ceiling"""
    a, b = (l / 2, .075) if not rot else (.075, l / 2); K.box(x - a - .02, y - b - .02, z - .012, x + a + .02, y + b + .02, z, 'pale', skip='u', dens=5); K.box(x - a, y - b, z - .016, x + a, y + b, z - .011, 'tube' if on else 'sheet', skip='u', dens=4)
    if on: K.lamps.append(('strip', x, y, z - .02, w, l, rot))

def well(K, x0, x1, zt, holes, low, ceiling=3.2):
    """one storey of stairs, twelve steps and twelve. She comes in on the landing above (y over 6.4) and goes out on the floor below it. holes: of the landing; low: of the floor below"""
    y0, y1, ye = .15, 9.88, 6.4; m = (x0 + x1) / 2; a, b = m - .32, m + .32; L = 11 * TREAD; yl = ye - L; zb = zt - 4; zm = zt - 2
    room(K, x0, y0, x1, y1, zb, 4 + ceiling, [(s, p, q, t + 4) for s, p, q, t in holes] + list(low), floor=None); OUT[-1] = (x0, ye, x1, y1, zb); OUT.append((x0, ye, x1, y1, zt)); OUT.append((x0, y0, x1, yl, zm))
    # a hole of the landing starts at the landing: what is under it is wall again
    for s, p, q, t in holes:
        if s == 'n': K.quad((p, y1, zb), (q, y1, zb), (q, y1, zt), (p, y1, zt), 'white', 16); K.solid(p, y1, zb, q, y1 + .12, zt - .05)
        if s == 'w': K.quad((x0, p, zb), (x0, q, zb), (x0, q, zt), (x0, p, zt), 'white', 16); K.solid(x0 - .12, p, zb, x0, q, zt - .05)
    K.rect_up(x0, ye, x1, y1, zt, 'labfloor', 20); K.floors.append((x0, ye - .02, x1, y1, zt)); K.box(x0, ye, zt - .3, x1, y1, zt, 'slat', skip='unwe', dens=10); K.rect_up(x0, ye, x1, y1, zb, 'labfloor', 20); K.floors.append((x0, ye - .02, x1, y1, zb))
    K.box(x0, y0, zm - .3, x1, yl, zm, 'tread', dens=16, skip='swe', mats={'d': 'slat'}); K.floors.append((x0, y0, x1, yl, zm)); K.solid(x0, y0, zm - .3, x1, yl, zm - .05, 'slab')
    B.TREAD = TREAD; B.flight(K, x0, a, yl, zm, 1, 12); B.flight(K, b, x1, ye, zb, -1, 12); B.TREAD = .35; K.ramps.append((x0, yl, a, ye, zm, zt)); K.ramps.append((b, yl, x1, ye, zm, zb))
    # the wall between the two flights, and what closes the room under them
    K.box(a, yl, zb, b, ye, zt + .98, 'stone', dens=14); K.solid(a, yl, zb, b, ye, zt + .98); K.box(b, ye - .12, zt, x1, ye, zt + .98, 'stone', dens=14); K.solid(b, ye - .12, zt - .3, x1, ye, zt + .98); K.quad((a, ye, zb), (x0, ye, zb), (x0, ye, zt), (a, ye, zt), 'white', 14); K.solid(x0, ye - .1, zb, a, ye, zt - .35)
    for X_, u in ((x0 + .07, 0), (x1 - .07, 1)): f = (lambda y: zm + (y - yl) / L * 2) if not u else (lambda y: zm - (y - yl) / L * 2); K.bar([(X_, yl - .2, f(yl) + .92), (X_, yl, f(yl) + .92), (X_, ye, f(ye) + .92), (X_, ye + .25, f(ye) + .92)], .02, 'steel', 10, 6)
    lamp(K, (x0 + x1) / 2, 8.2, zt + ceiling, 2.4); lamp(K, (x0 + x1) / 2, 2.0, zt + ceiling, 2.4, w=20); lamp(K, (x0 + x1) / 2, 8.2, zt - .3, 2.4, w=11)

def hallway(K, z, south, north, lit=True):
    """H, the hallway: 36 m, its lamps across the ceiling, columns along both walls"""
    room(K, .15, 10.12, 35.85, 13.88, z, 3.0, south + north)
    for i in range(15): lamp(K, 1.5 + i * 2.36, 12, z + 3.0, 2.3, math.pi / 2, 13, lit)

# ------------------------------------------------------------------------------------------------------------------ the trays
def cord(K, pts, r=.0009, mat='cord'): P, I, N = tube(np.array(pts, float), r, 3); K.thing(P, I, 'things', N, X.one(mat, len(P)))
def bead(K, p, r, mat, n=5, sq=.8): P, I, N = ballmesh(r, n); P[:, 2] *= sq; K.thing(P + p, I, 'things', N, X.one(mat, len(P)))
NO = [0, 1188]                                   # the last number given, and where the tables stop: the man at the desk is doing the rest, to 1212. 1213 to 1216 are doors, 1217 is hers
def tag(K, x, y, z, turn, r, n=None):
    """its little number, on a thread"""
    if n is None: NO[0] += 1; n = NO[0]
    b = tagbox((n - 1) % 1216 + 1); c, s = math.cos(turn), math.sin(turn); lift = r.uniform(.001, .005); w, h = .030, .015; Q = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]; P = [(x + u * c - v * s, y + u * s + v * c, z + .0015 + (lift if u > 0 else 0)) for u, v in Q]; K.thing(P, [(0, 1, 2), (0, 2, 3)], 'tags', None, [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])])
    return (x - w / 2 * c, y - w / 2 * s, z + .002)
def jewel(K, kind, x, y, z, k, r):
    """one piece. The forms are the ones in the cases upstairs and on her people: shell, bone, clay beads, plaited palm, a knot in a cord. k: its size"""
    a = r.uniform(-.25, .25)
    if kind == 'shell':
        P, I, N = ballmesh(1, 10 if k > 1.5 else 8); P = P * (.017 * k, .026 * k, .0045 * k); P[:, 0] *= 1 - .42 * np.clip(P[:, 1] / (.026 * k), 0, 1); c, s = math.cos(a), math.sin(a); P = np.stack([P[:, 0] * c - P[:, 1] * s, P[:, 0] * s + P[:, 1] * c, P[:, 2] + .005 * k], 1); K.thing(P + (x, y, z), I, 'things', None, X.one('shell', len(P))); q = [(x - s * .024 * k, y + c * .024 * k, z + .006)]
        for i in range(4): q.append((q[-1][0] - s * .016 + r.uniform(-.006, .006), q[-1][1] + .015, z + .003))
        cord(K, q); [bead(K, p, .0042 * k, ('bead', 'bone', 'clay')[i % 3], 5 if k < 1.5 else 9) for i, p in enumerate(q[1:4])]; return (x, y - .03 * k)
    if kind == 'beads':
        n = int(11 + 4 * k); R = .024 * k; q = [(x + math.cos(t) * R * (1 + .12 * math.sin(3 * t + a * 9)), y + math.sin(t) * R * 1.25 * (1 + .1 * math.cos(2 * t + a * 7)), z + .004 * k) for t in np.linspace(.3, 2 * math.pi - .2, n)]; cord(K, q); m = [('bead', 'bone'), ('clay', 'clay', 'bone'), ('bone', 'shell'), ('bead', 'bead', 'red')][r.integers(4)]; [bead(K, p, .0056 * k * r.uniform(.85, 1.1), m[i % len(m)], 8 if k > 1.5 else 5) for i, p in enumerate(q)]; return (x, y - R * 1.35)
    if kind == 'plait':
        R = .031 * k; n = 20 if k < 1.4 else 40
        for w in range(3): t = np.linspace(0, 2 * math.pi, n + 1)[:-1]; f = 7; q = np.stack([x + np.cos(t) * (R + .0035 * k * np.sin(f * t + w * 2.094)), y + np.sin(t) * (R + .0035 * k * np.sin(f * t + w * 2.094)), z + .008 * k + .0055 * k * np.sin(2 * f * t / 2 + w * 2.094 + 1.57)], 1); P, I, N = tube(q, .0038 * k, 4, True); K.thing(P, I, 'things', N, X.one(('goat', 'bark', 'goat')[w], len(P)))
        return (x, y - R * 1.1)
    if kind == 'pin': l = .05 * k; c, s = math.cos(a + 1.57), math.sin(a + 1.57); t = np.linspace(-1, 1, 7); q = np.stack([x + c * t * l / 2, y + s * t * l / 2, z + .003 + 0 * t], 1); P, I, N = tube(q, np.array([.0012, .0026, .003, .003, .0034, .0042, .003]) * k ** .5, 6); K.thing(P, I, 'things', N, X.one('bone', len(P))); return (x, y - l * .55)
    P, I, N, _ = lathe([(.0055 * k, .002), (.012 * k, 0), (.0135 * k, .002), (.012 * k, .004), (.0055 * k, .003), (.0055 * k, .002)], 14); K.thing(P + (x, y, z), I, 'things', N, X.one(('clay', 'bone', 'shell')[r.integers(3)], len(P))); return (x, y - .016 * k)
def tray(K, x, y, z, w, d, kind, size, r, first=None):
    """a shallow steel tray lined with felt, its pieces in rows, all of one sort and nearly one size, each with its number. size .6 to 1.5"""
    e = .004; h = .028; K.box(x - w / 2, y - d / 2, z, x + w / 2, y + d / 2, z + .006, 'felt', skip='d', dens=12)
    for a in ((x - w / 2, y - d / 2, x + w / 2, y - d / 2 + e), (x - w / 2, y + d / 2 - e, x + w / 2, y + d / 2), (x - w / 2, y - d / 2, x - w / 2 + e, y + d / 2), (x + w / 2 - e, y - d / 2, x + w / 2, y + d / 2)): K.box(a[0], a[1], z, a[2], a[3], z + h, 'steel', skip='d', dens=4)
    sx, sy = {'shell': (.074, .150), 'beads': (.094, .132), 'plait': (.112, .136), 'pin': (.062, .118), 'ring': (.066, .090)}[kind]; sx *= .55 + .5 * size; sy *= .62 + .42 * size; nx, ny = max(1, int((w - .03) / sx)), max(1, int((d - .03) / sy))
    for j in range(ny):
        for i in range(nx):
            if r.random() < .11 or NO[0] >= NO[1]: continue                                       # one is out
            px, py = x - w / 2 + (i + .5) * w / nx + r.uniform(-.003, .003), y + d / 2 - (j + .5) * d / ny + sy * .16; u, v = jewel(K, kind, px, py, z + .006, size * r.uniform(.93, 1.07), r); t = r.uniform(-.5, .5); g = tag(K, u + r.uniform(-.006, .006) + .004, v - .014, z + .006, t, r, None if first is None else first + j * nx + i); cord(K, [(u, v + .004, z + .009), ((u + g[0]) / 2, (v + g[1]) / 2 - .002, z + .008), g], .0006)
KINDS = ['shell', 'beads', 'plait', 'pin', 'ring']
def steeltable(K, x0, y0, x1, y1, z, h=.9, shelf=True, kind='table'):
    K.box(x0, y0, z + h - .035, x1, y1, z + h, 'steel', dens=22); [K.extrude([(a + .018 * math.cos(t), b + .018 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 11)[:-1]], z, z + h - .035, 'steel', dens=8) for a in (x0 + .05, x1 - .05) for b in (y0 + .05, y1 - .05)]
    if shelf: K.box(x0 + .03, y0 + .03, z + .22, x1 - .03, y1 - .03, z + .24, 'steel', dens=10)
    K.solid(x0, y0, z, x1, y1, z + h, kind)
def drawers(K, x0, x1, y, z, h, face, d=.62, rows=12, cols=None):
    """painted steel cabinets of shallow drawers, a card in each. face: to which side they open, s or n. y: their back"""
    o = -1 if face == 's' else 1; f = y + o * d; K.box(x0, min(y, f), z + .08, x1, max(y, f), z + h, 'cabinet', skip='d' + ('n' if face == 's' else 's'), dens=12); K.box(x0 + .02, min(y, f - o * .05), z, x1 - .02, max(y, f - o * .05), z + .08, 'rubber', skip='ud', dens=6); K.solid(x0, min(y, f), z, x1, max(y, f), z + h, 'case'); n = cols or max(1, round((x1 - x0) / .72)); w = (x1 - x0) / n; q = (h - .10) / rows; b = LABEL
    for i in range(n):
        for j in range(rows):
            a, c = x0 + i * w + .006, z + .09 + j * q; K.box(a, f, c, a + w - .012, f + o * .012, c + q - .008, 'cabinet', skip='s' if face == 'n' else 'n', dens=9); m = a + w / 2 - .006; u = c + q * .5; K.box(m - .055, f + o * .012, u - .016, m + .055, f + o * .020, u - .010, 'steel', dens=3); g = f + o * .0128; Q = [(m - .04, g, u - .004), (m + .04, g, u - .004), (m + .04, g, u + .020), (m - .04, g, u + .020)]; Q = Q if face == 's' else [Q[1], Q[0], Q[3], Q[2]]; K.thing(Q, [(0, 1, 2), (0, 2, 3)], 'tags', np.tile((0, o, 0.), (4, 1)), [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])])

def b1(K):
    z = LV['B1']; K.zone = 'B1:S'; well(K, .15, 7.88, 0.0, [('n', 3, 5, 2.45)], [('n', 3, 5, 2.3)], 2.9); through(K, 'y', 10.0, 3, 5, z, 2.3); K.places['back'] = dict(x=4, y=9.2, z=0)
    K.zone = 'B1:H'; hallway(K, z, [('s', 3, 5, 2.3), ('s', 12, 14, 2.3)], []); through(K, 'y', 10.0, 12, 14, z, 2.3)
    for x in (6, 18, 30): shut(K, x, 13.88, z, 's')
    for x in (23, 32): shut(K, x, 10.12, z, 'n')
    for x in (2, 10, 14, 22, 26, 34): column(K, x, 13.88, z, 3.0, half='s')
    for x in (8.4, 16.4, 20, 27.4): column(K, x, 10.12, z, 3.0, half='n')
    # A and B, one long room
    K.zone = 'B1:A'; h = 3.2; room(K, 8.12, .15, 27.88, 9.88, z, h, [('n', 12, 14, 2.3), ('e', 7.2, 8.7, 2.3)]); through(K, 'x', 28.0, 7.2, 8.7, z, 2.3); r = np.random.default_rng(1217); NO[:] = 0, 1188
    for i in range(6):
        for y in (2.2, 5.1, 8.2): lamp(K, 9.9 + i * 3.25, y, z + h, 1.9, 0, 14)
    drawers(K, 8.5, 21.1, .15, z, 2.0, 'n'); drawers(K, 14.6, 26.6, 9.88, z, 1.24, 's', rows=7, d=.55); t = z + .9
    K.zone = 'B1:trays'
    for i in range(4):
        for j, y in enumerate((3.05, 6.0)):
            x = 9.2 + i * 2.95; K.zone = f'B1:T{i}{j}'; steeltable(K, x, y - .56, x + 2.35, y + .56, z)
            for a in range(4):
                for b in range(2): tray(K, x + .30 + a * .583, y - .275 + b * .55, t, .54, .50, KINDS[(i + j * 2 + (a // 3)) % 5], .66 + .22 * a + .05 * b, r)
    K.zone = 'B1:T9'
    for a in range(13): tray(K, 15.2 + a * .9, 9.58, z + 1.24, .54, .50, KINDS[(a // 3 + 1) % 5], .8 + .3 * (a % 3), r) if a not in (4, 9) else None
    # a shelf between her and the desk: whoever turns round sees only this
    K.zone = 'B1:A'; x0, x1, y0, y1 = 20.9, 21.4, 4.6, 7.0
    for a, b in ((x0, y0), (x1 - .04, y0), (x0, y1 - .04), (x1 - .04, y1 - .04), (x0, 5.78), (x1 - .04, 5.78)): K.box(a, b, z, a + .04, b + .04, z + 2.05, 'steel', dens=5)
    for k in range(5): K.box(x0, y0, z + .12 + k * .47, x1, y1, z + .145 + k * .47, 'steel', dens=12)
    for k in range(4):
        at = y0 + .07
        while at < y1 - .36: w = r.uniform(.26, .40); q = r.uniform(.20, .36); K.box(x0 + .05, at, z + .145 + k * .47, x1 - .05, at + w, z + .145 + k * .47 + q, 'felt' if r.random() < .55 else 'cabinet', skip='d', dens=12); at += w + r.uniform(.02, .07)
    K.solid(x0, y0, z, x1, y1, z + 2.05, 'shelf')
    # the man's desk: he looks at the wall, she passes behind him
    K.zone = 'B1:desk'; NO[1] = 1212; x0, x1, y0, y1 = 22.7, 25.1, 3.1, 3.95; steeltable(K, x0, y0, x1, y1, z, .76, False, 'desk'); K.box(x1 - .5, y0 + .04, z + .1, x1 - .05, y1 - .04, z + .72, 'cabinet', dens=10); tray(K, 23.75, 3.5, z + .76, .44, .50, 'shell', 1.25, r); tray(K, 24.6, 3.5, z + .76, .44, .50, 'plait', .9, r)
    K.extrude([(23.1 + .09 * math.cos(q), 3.25 + .09 * math.sin(q)) for q in np.linspace(0, 2 * math.pi, 21)[:-1]], z + .76, z + .78, 'rubber', dens=8, caps='u'); K.bar([(23.1, 3.25, z + .78), (23.12, 3.26, z + 1.2), (23.4, 3.36, z + 1.34)], .008, 'steel', 8, 6); K.box(23.34, 3.30, z + 1.315, 23.74, 3.42, z + 1.335, 'rubber', dens=8); K.box(23.36, 3.32, z + 1.311, 23.72, 3.40, z + 1.316, 'tube', dens=3); K.lamps.append(('strip', 23.54, 3.36, z + 1.31, 2.2, .36, 0))
    K.places['man'] = dict(x=23.75, y=4.42, z=z, face='s', sit=.46); stool(K, 23.75, 4.42, z); K.places['exit1'] = dict(x=28, y=7.95, z=z)

def stool(K, x, y, z, h=.46):
    P, I, N, _ = lathe([(0, h - .03), (.19, h - .03), (.205, h - .012), (.20, h + .028), (.17, h + .036), (0, h + .034)], 28); K.thing(P, I, 'rubber', N, at=(x, y, z)); P, I, N, _ = lathe([(.022, .07), (.022, h - .03)], 12); K.thing(P, I, 'steel', N, at=(x, y, z))
    for i in range(5): a = i * 2 * math.pi / 5 + .3; K.bar([(x, y, z + .085), (x + .24 * math.cos(a), y + .24 * math.sin(a), z + .065)], .013, 'steel', 6, 5); P, I, N = ballmesh(.026, 7); K.thing(P, I, 'rubber', N, at=(x + .25 * math.cos(a), y + .25 * math.sin(a), z + .028))
    K.solid(x - .2, y - .2, z, x + .2, y + .2, z + h, 'chair')

def b2(K):
    z = LV['B2']; K.zone = 'B2:C'; well(K, 28.12, 35.85, LV['B1'], [('w', 7.2, 8.7, 2.3)], [('n', 31, 33, 2.3)]); through(K, 'y', 10.0, 31, 33, z, 2.3)
    K.zone = 'B2:H'; hallway(K, z, [('s', 3, 5, 2.3), ('s', 31, 33, 2.3)], [('n', 12.42, 13.58, 2.2)]); through(K, 'y', 10.0, 3, 5, z, 2.3); through(K, 'y', 14.0, 12.42, 13.58, z, 2.2)
    for n, x in ((1213, 29), (1214, 25), (1215, 21), (1216, 17)): shut(K, x, 13.88, z, 's', n)
    for x in (9, 5): shut(K, x, 13.88, z, 's', 1218)                            # the next ones have no number yet
    for n, x in ((1208, 10), (1209, 14), (1210, 18), (1211, 22), (1212, 26)): shut(K, x, 10.12, z, 'n', n)
    for x in (3, 7, 11, 15, 19, 23, 27, 31, 34.6): column(K, x, 13.88, z, 3.0, half='s')
    for x in (1.6, 7.4, 12, 16, 20, 24, 28.6, 34.8): column(K, x, 10.12, z, 3.0, half='n')
    # the open room. The bed is made, and nobody has ever slept in it
    K.zone = 'B2:R'; x0, y0, x1, y1 = 11.3, 14.12, 14.7, 18.4; h = 2.8; room(K, x0, y0, x1, y1, z, h, [('s', 12.42, 13.58, 2.2)]); lamp(K, 13, 16.4, z + h, 1.3, 0, 11); leaf(K, 12.47, 14.06, z, 1.06, 2.14, 1.92, 1217); reader(K, 13.58 + .22, 13.88, z, 's'); K.places['room'] = dict(x=14.1, y=15.2, z=z); K.places['bed'] = dict(x=11.95, y=17.2, z=z); K.solid(12.1, 14.1, z, 12.47, 15.05, z + 2.1, 'door')
    bed(K, 11.42, 16.2, 12.36, 18.3, z); steeltable(K, 12.75, 17.9, 13.2, 18.34, z, .62); K.box(14.62, 16.6, z + 1.62, 14.7, 17.0, z + 1.66, 'steel', dens=5); [K.box(14.60, 16.66 + i * .1, z + 1.56, 14.64, 16.68 + i * .1, z + 1.63, 'steel', dens=3) for i in range(3)]
    P, I, N = ballmesh(.07, 12); P[:, 2] = np.minimum(P[:, 2], .01); K.thing(P, I, 'rubber', N, at=(14.3, 18.0, z + h))

def bed(K, x0, y0, x1, y1, z):
    """a narrow steel bed: mattress, a sheet pulled tight, a blanket turned down once, one pillow without a dent. Its head is to the north"""
    for a in (x0 + .03, x1 - .03):
        for b in (y0 + .04, y1 - .04): K.bar([(a, b, z), (a, b, z + (.95 if b > (y0 + y1) / 2 else .72))], .017, 'pale', 8, 6)
        K.bar([(a, y0 + .04, z + .34), (a, y1 - .04, z + .34)], .017, 'pale', 8, 6)
    for b, t in ((y0 + .04, .72), (y1 - .04, .95)): [K.bar([(x0 + .03, b, z + q), (x1 - .03, b, z + q)], .014, 'pale', 8, 6) for q in (t, t - .2)]
    w, l = (x1 - x0) / 2 - .05, (y1 - y0) / 2 - .07; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; n, m = 26, 46; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m)); r = np.random.default_rng(3)
    def cloth(su, sv, top, drop, mat, dy=0.0, wr=.002):
        a = np.sign(u) * np.minimum(np.abs(u) * (su + drop), su); b = v * sv; dz = np.maximum(np.abs(u) * (su + drop) - su, 0); P = np.stack([a + np.sign(u) * np.minimum(dz, .02), b, top - dz - .035 * np.clip((np.abs(u) * (su + drop) - su + .05) / .05, 0, 1) ** 2 * .5], -1).reshape(-1, 3); P += X.noise3(P, 7, 5, 3)[:, None] * (wr, 0, wr * 1.5); i = np.arange(n * (m - 1)).reshape(m - 1, n)[:, :-1].reshape(-1); I = np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]); K.thing(P, I, mat, at=(cx, cy + dy, z))
    K.box(x0 + .06, y0 + .08, z + .36, x1 - .06, y1 - .08, z + .52, 'sheet', dens=14); cloth(w, l, .535, .15, 'sheet'); cloth(w + .006, l * .72, .55, .20, 'cabinet', -l * .27); cloth(w + .010, .13, .562, .20, 'sheet', l * .45 - .03)
    P, I, N = ballmesh(1, 20); P = np.sign(P) * np.abs(P) ** (.42, .5, .8) * (.30, .19, .065); P[:, 2] += .595 - .02 * np.cos(P[:, 0] * 9); K.thing(P, I, 'sheet', None, at=(cx, y1 - .36, z)); K.solid(x0, y0, z, x1, y1, z + .7, 'bed')

def b3(K):
    z = LV['B3']; K.zone = 'B3:S'; well(K, .15, 7.88, LV['B2'], [('n', 3, 5, 2.3)], [('n', 3, 5, 2.3)]); through(K, 'y', 10.0, 3, 5, z, 2.3)
    K.zone = 'B3:H'; hallway(K, z, [('s', 3, 5, 2.3)], [('n', 17, 19, 2.3)], lit=False); through(K, 'y', 14.0, 17, 19, z, 2.3)
    for x in (6, 30): shut(K, x, 13.88, z, 's')
    for x in (13, 23, 32): shut(K, x, 10.12, z, 'n')
    for x in (2, 10, 14, 22, 26, 34): column(K, x, 13.88, z, 3.0, half='s')
    for x in (8.4, 16.4, 20, 27.4): column(K, x, 10.12, z, 3.0, half='n')
    # E, the one room with its light on
    K.zone = 'B3:E'; x0, y0, x1, y1 = 12.12, 14.12, 23.88, 23.85; h = 3.2; room(K, x0, y0, x1, y1, z, h, [('s', 17, 19, 2.3)])
    for x in (14.2, 18, 21.8):
        for y in (16.0, 19.0, 22.0): lamp(K, x, y, z + h, 1.9, 0, 15, y == 19 or (x, y) == (18, 22))       # most of them are off: the light is where the work is
    for a, hd in ((17.05, 1), (18.95, -1)): leaf(K, a, 14.0, z, .94, 2.24, 0, None, True, 'B3:leaf' + ('L' if hd > 0 else 'R'), hd)
    K.places['lit'] = dict(kind='swing', x=18, y=14.0, z=z, w=.94)
    for x in (14.2, 21.8): column(K, x, 23.85, z, h, half='s')
    # the metal table: her head lies to the west, held still
    K.zone = 'B3:table'; cx, cy = 18.3, 18.9; L, W = 1.98, .68; t = z + .88; K.box(cx - L / 2, cy - W / 2, t - .04, cx + L / 2, cy + W / 2, t, 'steel', dens=40); [K.box(cx - L / 2, cy + s * W / 2 - .012, t, cx + L / 2, cy + s * W / 2 + .012, t + .022, 'steel', dens=8) for s in (-1, 1)]; K.box(cx - .34, cy - .16, z + .10, cx + .34, cy + .16, t - .04, 'pale', skip='ud', dens=10); K.box(cx - .62, cy - .26, z, cx + .62, cy + .26, z + .10, 'pale', skip='d', dens=10); K.solid(cx - L / 2, cy - W / 2, z, cx + L / 2, cy + W / 2, t, 'table')
    hx = cx - L / 2 + .17                                                      # two padded arms and a band over the brow
    for s in (-1, 1): K.bar([(hx, cy + s * .20, t), (hx, cy + s * .20, t + .13)], .011, 'steel', 8, 8); P, I, N = ballmesh(1, 12); P = np.sign(P) * np.abs(P) ** .6 * (.055, .018, .05); K.thing(P, I, 'rubber', None, at=(hx, cy + s * .125, t + .11)); K.bar([(hx, cy + s * .20, t + .11), (hx, cy + s * .14, t + .11)], .007, 'steel', 8, 8)
    for x in (cx - .38, cx + .05, cx + .62): [K.box(x - .025, cy + s * (W / 2 + .014), t - .09, x + .025, cy + s * (W / 2 + .02), t + .03, 'rubber', dens=6) for s in (-1, 1)]
    K.places['table'] = dict(x=cx, y=cy, z=t, head=hx); K.places['scientist'] = dict(x=hx + .12, y=cy + .62, z=z, face='s')
    # the lamp over it, on its arm
    K.zone = 'B3:lamp'; P, I, N, _ = lathe([(0, .07), (.10, .065), (.25, .03), (.27, 0), (.255, -.004), (0, -.004)], 36); K.thing(P, I, 'pale', N, at=(hx - .05, cy + .1, z + 1.98)); P, I, N, _ = lathe([(.235, -.006), (0, -.008)], 36); K.thing(P, I, 'tube', N, at=(hx - .05, cy + .1, z + 1.98)); K.bar([(hx - .05, cy + .1, z + 2.04), (hx - .05, cy + .1, z + 2.2), (hx - .3, cy + .7, z + 2.5), (hx - .3, cy + .7, z + h)], .022, 'pale', 10, 6); K.lamps.append(('strip', hx - .05, cy + .1, z + 1.96, 13, .4, 0))
    # along the north wall: a counter, what one looks through, a screen, cabinets with glass doors
    K.zone = 'B3:counter'; y = 23.85; K.box(14.8, y - .68, z + .9, 21.2, y, z + .94, 'steel', dens=20); drawers(K, 14.82, 21.18, y, z, .9, 's', .62, 4, 8); K.solid(14.8, y - .68, z, 21.2, y, z + .94, 'case'); c = z + .94; micro(K, 16.3, y - .36, c, .5)
    K.box(17.35, y - .30, c, 17.65, y - .14, c + .012, 'rubber', dens=8); K.box(17.48, y - .24, c + .01, 17.52, y - .2, c + .16, 'rubber', dens=6); K.box(17.2, y - .255, c + .12, 17.8, y - .225, c + .50, 'rubber', dens=8); b = SCREEN; K.thing([(17.212, y - .2565, c + .132), (17.788, y - .2565, c + .132), (17.788, y - .2565, c + .488), (17.212, y - .2565, c + .488)], [(0, 1, 2), (0, 2, 3)], 'screen', np.tile((0, -1., 0), (4, 1)), [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])]); K.lamps.append(('case', 17.5, y - .4, c + .32, .5)); K.box(17.25, y - .55, c, 17.7, y - .4, c + .018, 'rubber', dens=8)
    for i in range(7): bottle(K, 18.5 + i * .11, y - .22 - .05 * (i % 2), c, .8 + .25 * (i % 3), i)
    for X_ in (12.5, 22.1): glasscase(K, X_, y, z)
    K.box(18.2, y - .03, z + 2.28, 18.62, y, z + 2.70, 'rubber', dens=6); b = CLOCK; q = y - .032; K.thing([(18.22, q, z + 2.30), (18.60, q, z + 2.30), (18.60, q, z + 2.68), (18.22, q, z + 2.68)], [(0, 1, 2), (0, 2, 3)], 'tags', np.tile((0, -1., 0), (4, 1)), [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])]); K.places['clock'] = dict(x=18.41, y=q - .003, z=z + 2.49, r=.17)
    # nearest the door: a steel table, three trays, three numbers. 1214, 1215, 1216
    K.zone = 'B3:near'; steeltable(K, 15.0, 15.5, 16.5, 16.1, z, .9); r = np.random.default_rng(7)
    for i, (k, n) in enumerate((('shell', 1214), ('beads', 1215), ('plait', 1216))): bigtray(K, 15.28 + i * .47, 15.8, z + .9, k, n, r)
    steeltable(K, 19.9, 18.3, 20.5, 19.3, z, .86); K.zone = 'B3:tools'; t = z + .86
    for i in range(3): bottle(K, 20.05 + i * .09, 18.55, t, .62, i + 2)
    K.box(20.0, 18.75, t, 20.4, 19.15, t + .012, 'steel', dens=10); stool(K, 17.6, 20.3, z)

def bigtray(K, x, y, z, kind, n, r):
    w, d = .42, .44; e = .004; K.box(x - w / 2, y - d / 2, z, x + w / 2, y + d / 2, z + .006, 'felt', skip='d', dens=20)
    for a in ((x - w / 2, y - d / 2, x + w / 2, y - d / 2 + e), (x - w / 2, y + d / 2 - e, x + w / 2, y + d / 2), (x - w / 2, y - d / 2, x - w / 2 + e, y + d / 2), (x + w / 2 - e, y - d / 2, x + w / 2, y + d / 2)): K.box(a[0], a[1], z, a[2], a[3], z + .045, 'steel', skip='d', dens=5)
    for i in range({'shell': 3, 'beads': 2, 'plait': 2}[kind]): m = {'shell': 3, 'beads': 2, 'plait': 2}[kind]; jewel(K, kind, x + (i - (m - 1) / 2) * .36 / m, y + .05, z + .006, 1.7 if kind != 'plait' else 1.5, r)
    b = tagbox(n); w = .085; h = .042; P = [(x - w / 2, y - d / 2 - .002, z + .002), (x + w / 2, y - d / 2 + .01, z + .002), (x + w / 2 - .004, y - d / 2 + .01 + h * .3, z + .002 + h * .9), (x - w / 2 - .004, y - d / 2 - .002 + h * .3, z + .002 + h * .9)]; P = [(a, q - .02, c) for a, q, c in P]; K.thing(P, [(0, 1, 2), (0, 2, 3)], 'tags', None, [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])]); cord(K, [(x, y + .01, z + .012), (x + .01, y - d / 2 + .004, z + .047), (x - w / 2 + .008, y - d / 2 - .012, z + .03)], .0012)
def bottle(K, x, y, z, s, k): P, I, N, _ = lathe([(0, 0), (.028, 0), (.030, .004), (.030, .09), (.026, .104), (.012, .114), (.012, .124), (.014, .124), (.014, .146), (0, .147)] if k % 3 else [(0, 0), (.02, 0), (.021, .003), (.021, .055), (.014, .066), (.006, .07), (.003, .095), (0, .095)], 20); K.thing(P * s, I, 'pale' if k % 2 else 'sheet', N, at=(x, y, z))
def micro(K, x, y, z, turn):
    """a microscope with two eyepieces: foot, arm, stage, turret"""
    c, s = math.cos(turn), math.sin(turn); T = lambda p: (x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, z + p[2])
    def bx(x0, y0, z0, x1, y1, z1, m): from_ = __import__('geo').boxmesh(x0, y0, z0, x1, y1, z1); K.thing(from_[0], from_[1], m, from_[2] if len(from_) > 2 else None, at=(x, y, z), turn=turn)
    bx(-.10, -.13, 0, .10, .12, .035, 'pale'); bx(-.035, .05, .03, .035, .11, .30, 'pale'); bx(-.08, -.09, .13, .08, .05, .145, 'rubber'); bx(-.04, -.06, .26, .04, .11, .33, 'pale')
    P, I, N, _ = lathe([(0, 0), (.012, 0), (.014, .03), (.028, .045), (.03, .06), (0, .06)], 16); K.thing(P, I, 'steel', N, at=T((0, -.02, .20)))
    for o in (-1, 1): K.bar([T((o * .028, -.03, .32)), T((o * .031, -.12, .40))], .015, 'rubber', 12, 8); K.bar([T((o * .04, .08, .10)), T((o * .07, .08, .10))], .022, 'rubber', 14, 8)
def glasscase(K, x0, y, z, w=1.3, d=.42, h=2.0):
    """a steel cabinet with glass doors"""
    x1 = x0 + w; f = y - d; K.box(x0, f, z, x1, y, z + .1, 'cabinet', skip='dn', dens=8); K.box(x0, f, z + h - .05, x1, y, z + h, 'cabinet', skip='n', dens=8); K.box(x0, y - .02, z + .1, x1, y, z + h - .05, 'cabinet', skip='n', dens=10)
    for a in (x0, x0 + w / 2 - .02, x1 - .04): K.box(a, f, z + .1, a + .04, f + .03, z + h - .05, 'cabinet', dens=6)
    for a in (x0, x1 - .02): K.box(a, f, z + .1, a + .02, y, z + h - .05, 'cabinet', dens=8)
    r = np.random.default_rng(int(x0 * 10))
    for k in range(4):
        q = z + .1 + k * .45; K.box(x0 + .02, f + .03, q, x1 - .02, y - .02, q + .015, 'steel', dens=8)
        for i in range(8): (bottle(K, x0 + .13 + i * .15, y - .16 - .08 * (i % 2), q + .015, r.uniform(.9, 1.5), int(r.integers(9))) if r.random() < .75 else None)
    K.pane((x0 + .04, f + .01, z + .1), (x0 + w / 2 - .02, f + .01, z + .1), (x0 + w / 2 - .02, f + .01, z + h - .05), (x0 + .04, f + .01, z + h - .05), 'case'); K.pane((x0 + w / 2 + .02, f + .01, z + .1), (x1 - .04, f + .01, z + .1), (x1 - .04, f + .01, z + h - .05), (x0 + w / 2 + .02, f + .01, z + h - .05), 'case'); K.solid(x0, f, z, x1, y, z + h, 'case')

def build(): K = Kit(); K.density, K.sheet = 14, 'lab'; OUT.clear(); b1(K); b2(K); b3(K); return K
def probes(K):
    """places in the air where somebody can be: every two metres in each room, chest high"""
    L = []
    for x0, y0, x1, y1, z in OUT:
        nx, ny = max(1, round((x1 - x0) / 2)), max(1, round((y1 - y0) / 2)); L += [(x0 + (i + .5) * (x1 - x0) / nx, y0 + (j + .5) * (y1 - y0) / ny, z + 1.25) for j in range(ny) for i in range(nx)]
    return L
if __name__ == '__main__':
    if len(sys.argv) > 1: pictures(sys.argv[1]); sys.exit()
    K = build(); n = sum(len(g.I) for g in K.groups.values()); a = sum(c[0] * c[1] * c[2][0] * c[2][1] for c in K.charts); print('groups', len(K.groups), 'triangles', n, 'light points %.2f M' % (a / 1e6), 'solids', len(K.solids), 'lamps', len(K.lamps), 'numbers', NO[0], 'probes', len(probes(K)))
    for k, g in sorted(K.groups.items(), key=lambda q: -len(q[1].I))[:12]: print('  ', k, len(g.I))
