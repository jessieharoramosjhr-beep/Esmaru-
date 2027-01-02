"""The museum of Esmaru, to measure: Jessie's plan sheets A-01 to A-03 (2 Jan 2027) as walls, floors, piers, stairs, glass and cases.

x runs from grid A (0) to F (48), y from the sea wall 1 (0) to the city wall 5 (32), z up from the ground floor. The porch of
sheet A-02 lies in front of the sea wall on the second floor (x 18 to 30, y -6 to 0, z 6).
What the sheets do not say (how thick a floor is, where a joint runs, how a rail is fixed) follows docs/research/MUSEUM-2026.md.
One thing is not as drawn: the reading room's west wall has no glass, because the script says it is the only room with no windows.
"""
import math, random
from geo import Kit, flutes

LV = {'G': 0.0, 'L1': 6.0, 'L2': 12.0}; TOP = 18.0
SLAB = .72                                   # floor to the ceiling under it
CLEAR = 6.0 - SLAB                           # 5.28 m from floor to ceiling
GX, GY = (0, 12, 18, 30, 36, 48), (0, 8, 16, 24, 32)
HALF = .55                                   # a pier is 1.1 m
VOID = (12, 8, 36, 24); WELL = (36.4, 12, 41.4, 19.6)
RISE, TREAD = 6 / 36, .35
ROOMS = {  # what the sheets call each place, for the game and its tests: x0, y0, x1, y1
 'G': dict(S=(0, 0, 8, 10), W=(0, 10, 12, 22), C=(0, 22, 8, 32), R=(8, 22, 12, 32), N=(12, 24, 36, 32), Q=(36, 22, 48, 32), H=(12, 10, 36, 24), I=(16, 8, 36, 10), J=(8, 8, 16, 10), K=(8, 0, 16, 8), A=(16, 0, 36, 8), E=(36, 0, 48, 10), T=(36, 10, 44, 22), F=(44, 10, 48, 22)),
 'L1': dict(P=(18, -6, 30, 0), A=(16, 0, 36, 8), K=(8, 0, 16, 8), S=(0, 0, 8, 10), J=(8, 8, 12, 10), W=(0, 10, 12, 22), C=(0, 22, 8, 32), R=(8, 22, 12, 32), N=(12, 24, 36, 32), Q=(36, 22, 48, 32), E=(36, 0, 48, 10), T=(36, 10, 44, 22), F=(44, 10, 48, 22)),
 'L2': dict(A=(16, 0, 36, 8), K=(8, 0, 16, 8), S=(0, 0, 8, 10), J=(8, 8, 12, 10), W=(0, 10, 12, 22), C=(0, 22, 8, 32), R=(8, 22, 12, 32), N=(12, 24, 36, 32), Q=(36, 22, 48, 32), E=(36, 0, 48, 10), T=(36, 10, 44, 22), F=(44, 10, 48, 22)),
}

def minus(rects, hole):
    """floor pieces with a hole cut out"""
    out, (hx0, hy0, hx1, hy1) = [], hole
    for x0, y0, x1, y1 in rects:
        ax0, ay0, ax1, ay1 = max(x0, hx0), max(y0, hy0), min(x1, hx1), min(y1, hy1)
        if ax0 >= ax1 or ay0 >= ay1: out.append((x0, y0, x1, y1)); continue
        if y0 < ay0: out.append((x0, y0, x1, ay0))
        if ay1 < y1: out.append((x0, ay1, x1, y1))
        if x0 < ax0: out.append((x0, ay0, ax0, ay1))
        if ax1 < x1: out.append((ax1, ay0, x1, ay1))
    return out

# --------------------------------------------------------------------------------------------------------- stone that carries
def piers(K):
    for lv, z in LV.items():
        K.zone = lv
        for x in GX:
            for y in GY:
                if y == 16 and x in (18, 30): continue
                z1 = z + 6.0 if (x, y) in VOIDPIERS else z + CLEAR
                top = TOP - SLAB if lv == 'L2' else z1
                # the foot: a plain block a hand wider, then the flutes up to the ceiling
                h = HALF + .07
                K.box(x - h, y - h, z, x + h, y + h, z + .42, 'stone', skip='d', dens=14)
                K.extrude(flutes(x, y, HALF), z + .42, top, 'flute', dens=(44, 9))
                K.solid(x - h, y - h, z, x + h, y + h, top, 'pier')
VOIDPIERS = {(x, y) for x in (12, 18, 30, 36) for y in (8, 24)} | {(12, 16), (36, 16)}

def floors(K):
    for lv, z in LV.items():
        K.zone = lv; R = [(0, 0, 48, 32)]
        if lv != 'G': R = minus(minus(R, VOID), WELL)
        if lv == 'L1': R = minus(R, (18 + HALF, 0, 30 - HALF, .34))            # the porch's own stone runs in under the doors
        # cut on the grid, so what is off screen is not in the same piece and the light map keeps square pieces
        cells = [(a, b, c, d) for a, c in zip(GX, GX[1:]) for b, d in zip((0, 8, 16, 24), (8, 16, 24, 32))]
        for cx0, cy0, cx1, cy1 in cells:
            for x0, y0, x1, y1 in R:
                a, b, c, d = max(x0, cx0), max(y0, cy0), min(x1, cx1), min(y1, cy1)
                if a < c - 1e-6 and b < d - 1e-6: K.sheet = 'floor'; K.rect_up(a, b, c, d, z, 'floor', dens=26); K.sheet = 'hall'
        K.floors += [(*r, z) for r in R]
        # the ceiling of this floor: the next slab's underside, or the roof
        zc, C = z + CLEAR, [(0, 0, 48, 32)]
        if lv != 'L2': C = minus(minus(C, VOID), WELL)
        for cx0, cy0, cx1, cy1 in cells:
            for x0, y0, x1, y1 in C:
                a, b, c, d = max(x0, cx0), max(y0, cy0), min(x1, cx1), min(y1, cy1)
                if a < c - 1e-6 and b < d - 1e-6: K.rect_down(a, b, c, d, zc, 'ceil', dens=8)
        if lv != 'G': edge(K, VOID, z, out=True); edge(K, WELL, z, out=True, guard=False)

def edge(K, r, z, out=True, guard=True):
    """the stone band round an opening in a floor, and the glass on top of it"""
    x0, y0, x1, y1 = r; lo, hi = z - SLAB, z + .12 if guard else z
    t = .16
    for (a, b, n) in (((x0, y0), (x1, y0), 'n'), ((x1, y0), (x1, y1), 'w'), ((x1, y1), (x0, y1), 's'), ((x0, y1), (x0, y0), 'e')):
        horizontal = a[1] == b[1]; stops = sorted([p for p in (GX if horizontal else GY) if (min(a[0], b[0]) if horizontal else min(a[1], b[1])) <= p <= (max(a[0], b[0]) if horizontal else max(a[1], b[1]))]) if guard else [min(a[0], b[0]), max(a[0], b[0])] if horizontal else [min(a[1], b[1]), max(a[1], b[1])]
        for p, q in zip(stops, stops[1:]):
            if guard: p, q = p + HALF, q - HALF
            # the front stands a little into the opening, so its edge is real
            if n == 'n': K.box(p, a[1] - .05, lo, q, a[1] + .1, hi, 'stone', dens=14)
            if n == 's': K.box(p, a[1] - .1, lo, q, a[1] + .05, hi, 'stone', dens=14)
            if n == 'w': K.box(a[0] - .1, p, lo, a[0] + .05, q, hi, 'stone', dens=14)
            if n == 'e': K.box(a[0] - .05, p, lo, a[0] + .1, q, hi, 'stone', dens=14)
            if guard:
                if horizontal: rail(K, (p, a[1]), (q, a[1]), z, hi)
                else: rail(K, (a[0], p), (a[0], q), z, hi)

def rail(K, a, b, z, zb, top=1.1, posts=1.5, ends=True):
    """a glass guard: bronze posts, panes between, a flat-topped bronze rail to lean on"""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / posts)); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    K.bar([(a[0], a[1], z + top), (b[0], b[1], z + top)], .034, 'bronze', sides=12, flat=(.036, .026), dens=8)
    for i in range(n + 1):
        if not ends and i in (0, n): continue
        t = min(max(L * i / n, .03), L - .03); x, y = a[0] + ux * t, a[1] + uy * t
        K.box(x - .012 - abs(ux) * .008, y - .012 - abs(uy) * .008, zb, x + .012 + abs(ux) * .008, y + .012 + abs(uy) * .008, z + top - .02, 'bronze', skip='ud', dens=6)
    for i in range(n):
        p, q = L * i / n + .05, L * (i + 1) / n - .05
        K.pane((a[0] + ux * p, a[1] + uy * p, zb + .05), (a[0] + ux * q, a[1] + uy * q, zb + .05), (a[0] + ux * q, a[1] + uy * q, z + top - .06), (a[0] + ux * p, a[1] + uy * p, z + top - .06), 'guard')
    K.solid(min(a[0], b[0]) - .05, min(a[1], b[1]) - .05, z - .3, max(a[0], b[0]) + .05, max(a[1], b[1]) + .05, z + top, 'rail')

# ------------------------------------------------------------------------------------------------- the glass between the piers
def window(K, a, b, z, out, step=1.5, sill=.0, transom=3.3, mat='frame'):
    """one bay of glass between two piers. out: which way is outdoors (unit step). Frames of dark bronze, one bar across."""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L; n = max(1, round(L / step)); hi = CLEAR
    def bar(t0, t1, z0, z1, deep=.07):
        x0, y0, x1, y1 = a[0] + ux * t0, a[1] + uy * t0, a[0] + ux * t1, a[1] + uy * t1
        K.box(min(x0, x1) - abs(uy) * deep, min(y0, y1) - abs(ux) * deep, z0, max(x0, x1) + abs(uy) * deep, max(y0, y1) + abs(ux) * deep, z1, mat, dens=6)
    bar(0, L, z, z + .09); bar(0, L, z + hi - .09, z + hi); bar(0, L, z + transom - .03, z + transom + .03, .05)
    for i in range(n + 1):
        t = min(max(L * i / n, .035), L - .035); bar(t - .03, t + .03, z + .09, z + hi - .09)
    for i in range(n):
        p, q = L * i / n + .03, L * (i + 1) / n - .03
        for z0, z1 in ((z + .09, z + transom - .03), (z + transom + .03, z + hi - .09)):
            K.pane((a[0] + ux * p, a[1] + uy * p, z0), (a[0] + ux * q, a[1] + uy * q, z0), (a[0] + ux * q, a[1] + uy * q, z1), (a[0] + ux * p, a[1] + uy * p, z1), 'window')
    K.solid(min(a[0], b[0]) - abs(uy) * .08, min(a[1], b[1]) - abs(ux) * .08, z, max(a[0], b[0]) + abs(uy) * .08, max(a[1], b[1]) + abs(ux) * .08, z + hi, 'window')

def spandrel(K, a, b, z0, z1, out):
    """the stone band outside a floor's edge"""
    x0, y0, x1, y1 = min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])
    if out[1]: K.box(x0, y0 + min(0, out[1] * .32), z0, x1, y1 + max(0, out[1] * .32), z1, 'stone', dens=9); 
    else: K.box(x0 + min(0, out[0] * .32), y0, z0, x1 + max(0, out[0] * .32), y1, z1, 'stone', dens=9)

def shell(K):
    for lv, z in LV.items():
        K.zone = lv
        # the sea side: closed in front of S, glass from x 8 on; the porch's own doors on the second floor
        wall(K, (0, 0), (8, 0), z, .3, 'stone', face='both', dens=10)
        bays = [(8.15, 12 - HALF), (12 + HALF, 18 - HALF), (18 + HALF, 30 - HALF), (30 + HALF, 36 - HALF), (36 + HALF, 48 - HALF)]
        for p, q in bays:
            if lv == 'L1' and p > 18 and p < 19: portal(K, p, q, z); continue
            window(K, (p, 0), (q, 0), z, (0, -1))
        # the city side: closed in front of C; the street doors in the middle of the ground floor
        wall(K, (0, 32), (8, 32), z, .3, 'stone', face='both', dens=10)
        for p, q in bays:
            if lv == 'G' and p > 18 and p < 19: street(K, p, q, z); continue
            window(K, (p, 32), (q, 32), z, (0, 1))
        # east: glass by the lounge and the quiet room, closed behind the lifts
        window(K, (48, HALF), (48, 8 - HALF), z, (1, 0)); window(K, (48, 8 + HALF), (48, 10), z, (1, 0), step=1.45); window(K, (48, 22), (48, 24 - HALF), z, (1, 0), step=1.45); window(K, (48, 24 + HALF), (48, 32 - HALF), z, (1, 0))
        wall(K, (48, 10), (48, 22), z, .3, 'stone', face='both', dens=8)
        # west: closed all the way on the ground floor (the reading room has no windows); glass in the middle above it
        if lv == 'G': wall(K, (0, 0), (0, 32), z, .3, 'plaster', face='both', dens=9, out='stone')
        else:
            wall(K, (0, 0), (0, 10), z, .3, 'plaster', face='both', dens=9, out='stone'); wall(K, (0, 22), (0, 32), z, .3, 'plaster', face='both', dens=9, out='stone')
            window(K, (0, 10.15), (0, 16 - HALF), z, (-1, 0)); window(K, (0, 16 + HALF), (0, 21.85), z, (-1, 0))
        for a, b, o in (((0, 0), (48, 0), (0, -1)), ((0, 32), (48, 32), (0, 1)), ((48, 0), (48, 32), (1, 0)), ((0, 0), (0, 32), (-1, 0))): spandrel(K, a, b, z + CLEAR, z + (6.9 if lv == 'L2' else 5.985), o)
    K.zone = 'L2'; K.rect_up(-.3, -.3, 48.3, 32.3, TOP + .2, 'ceil', dens=1)

def wall(K, a, b, z, t, mat, face='both', dens=None, out=None, h=CLEAR, skirt=True):
    """a closed wall along x or y, t thick, standing on the line"""
    x0, y0, x1, y1 = min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]); k = t / 2
    if y0 == y1: bx = (x0, y0 - k, z, x1, y0 + k, z + h); m = {'s': out, 'n': mat} if (out and y0 == 0) else {'n': out, 's': mat} if (out and y0 == 32) else {}
    else: bx = (x0 - k, y0, z, x0 + k, y1, z + h); m = {'w': out, 'e': mat} if (out and x0 == 0) else {'e': out, 'w': mat} if (out and x0 == 48) else {}
    K.block(*bx, mat, skip='ud', dens=dens or 12, mats={k: v for k, v in m.items() if v})
    if skirt and mat == 'plaster':                   # a stone foot along the wall, as every museum has where the cleaning machine runs
        e = .014; K.box(bx[0] - e, bx[1] - e, z, bx[3] + e, bx[4] + e, z + .14, 'stone', skip='d', dens=8)

def opening(K, a, b, p, q, z, t, mat, hd=2.6, dens=None):
    """a wall along a line with one door-wide gap from p to q (along x or y), closed above it"""
    hor = a[1] == b[1]; lo, hi = (min(a[0], b[0]), max(a[0], b[0])) if hor else (min(a[1], b[1]), max(a[1], b[1])); c = a[1] if hor else a[0]
    P = (lambda u: (u, c)) if hor else (lambda u: (c, u))
    if p > lo: wall(K, P(lo), P(p), z, t, mat, dens=dens)
    if q < hi: wall(K, P(q), P(hi), z, t, mat, dens=dens)
    k = t / 2
    if hd < CLEAR:
        if hor: K.block(p, c - k, z + hd, q, c + k, z + CLEAR, mat, skip='uwe', dens=dens or 12)
        else: K.block(c - k, p, z + hd, c + k, q, z + CLEAR, mat, skip='uns', dens=dens or 12)

# ---------------------------------------------------------------------------------- where the cave was: the doors from the porch
PORTAL = dict(x0=19.5, x1=28.5, h=3.75, y=.34, leaf=2.25)
def portal(K, p, q, z):
    """the deep stone frame of Jessie's picture: lights in its underside, the name over it, four tall panes, the middle two slide"""
    x0, x1, h, y = PORTAL['x0'], PORTAL['x1'], PORTAL['h'], PORTAL['y']
    f, bk = -.62, .62                                                          # its front and back: it stands out from the wall
    K.block(p, f, z, x0, bk, z + CLEAR + .5, 'stone', skip='d', dens=18); K.block(x1, f, z, q, bk, z + CLEAR + .5, 'stone', skip='d', dens=18)
    K.block(x0, f, z + h, x1, bk, z + CLEAR + .5, 'stone', skip='we', dens=18)
    K.box(p - .0, f - .14, z + CLEAR + .1, q + .0, f, z + CLEAR + .5, 'stone', skip='n', dens=14); K.box(p, f - .07, z + CLEAR - .08, q, f, z + CLEAR + .1, 'stone', skip='nu', dens=14)   # two steps of a cornice
    for i in range(5): K.lamps.append(('can', x0 + .9 + i * (x1 - x0 - 1.8) / 4, -.24, z + h, 60)); K.lamps.append(('can', x0 + .9 + i * (x1 - x0 - 1.8) / 4, .5, z + h, 40))
    # the track and the two fixed panes; the two that slide are made by the game (they move), and stand closed in the light map
    K.box(x0, y - .06, z + h - .1, x1, y + .06, z + h, 'frame', skip='u', dens=6); K.box(x0, y - .016, z, x1, y + .016, z + .004, 'steel', skip='d', dens=6)
    w = PORTAL['leaf']
    for a, b in ((x0, x0 + w), (x1 - w, x1)):
        K.box(a, y + .012, z + .012, b, y + .045, z + .1, 'steel', dens=6); K.pane((a + .01, y + .03, z + .1), (b - .01, y + .03, z + .1), (b - .01, y + .03, z + h - .1), (a + .01, y + .03, z + h - .1), 'door'); K.solid(a, y - .05, z, b, y + .09, z + h, 'window')
    K.places['doors'] = dict(kind='slide', x=(x0 + x1) / 2, y=y, z=z, w=w, h=h - .1)
    K.places['name'] = dict(x=(p + q) / 2, y=f, z=z + h + .62, text='MUSEO DE ESMARU', size=.46, width=x1 - x0 - 1.3)

def street(K, p, q, z):
    """the city doors: a dark bronze porch of glass in the glass wall, two sliding leaves of 2 m (sheet A-01)"""
    c = 24; w = 2.0
    window(K, (p, 32), (c - 2 * w - .1, 32), z, (0, 1)); window(K, (c + 2 * w + .1, 32), (q, 32), z, (0, 1))
    K.block(c - 2 * w - .1, 31.84, z, c - 2 * w, 32.16, z + CLEAR, 'frame', dens=6); K.block(c + 2 * w, 31.84, z, c + 2 * w + .1, 32.16, z + CLEAR, 'frame', dens=6)
    K.block(c - 2 * w, 31.84, z + 2.9, c + 2 * w, 32.16, z + 3.2, 'frame', dens=6)
    for i in range(4): a = c - 2 * w + i * w; K.pane((a + .03, 32, z + 3.2), (a + w - .03, 32, z + 3.2), (a + w - .03, 32, z + CLEAR - .09), (a + .03, 32, z + CLEAR - .09), 'window'); K.box(a - .03, 31.95, z + 3.2, a + .03, 32.05, z + CLEAR, 'frame', dens=6)
    for a in (c - 2 * w, c + w): K.pane((a, 32.04, z + .1), (a + w, 32.04, z + .1), (a + w, 32.04, z + 2.9), (a, 32.04, z + 2.9), 'door'); K.box(a, 32.0, z + .01, a + w, 32.08, z + .1, 'frame', dens=6); K.solid(a, 31.9, z, a + w, 32.1, z + 2.9, 'window')
    K.places['street'] = dict(kind='slide', x=c, y=31.96, z=z, w=w, h=2.9)
    for i in range(4): K.lamps.append(('can', c - 3 + i * 2, 31.2, z + CLEAR, 30))

# ------------------------------------------------------------------------------------------------------------------ the sea porch
def porch(K):
    K.zone = 'porch'; z = LV['L1']; x0, x1, y0, y1 = 18, 30, -6, 0
    K.sheet = 'floor'
    for a, b in ((18, 24), (24, 30)): K.rect_up(a, y0, b, -.32, z, 'porch', dens=36)
    K.rect_up(18 + HALF, -.32, 30 - HALF, .34, z, 'porch', dens=36); K.sheet = 'hall'
    K.floors.append((18, y0, 30, .4, z))
    # its edge: a stone band with a shadow gap, lower than the floor is wide
    K.box(x0 - .12, y0 - .12, z - .62, x1 + .12, y0 + .02, z + .14, 'stone', dens=14); K.box(x0 - .12, y0 + .02, z - .62, x0 + .02, -.32, z + .14, 'stone', dens=14); K.box(x1 - .02, y0 + .02, z - .62, x1 + .12, -.32, z + .14, 'stone', dens=14)
    K.rect_down(x0, y0, x1, -.3, z - .5, 'ceil', dens=10)
    rail(K, (x0 + .0, y0 - .05), (x1 - .0, y0 - .05), z, z + .14); rail(K, (x0 - .05, y0), (x0 - .05, -.7), z, z + .14); rail(K, (x1 + .05, y0), (x1 + .05, -.7), z, z + .14)
    # three stone planters along the rail (sheet A-02), and under them the three posts that carry it (sheet A-01)
    for x in (18.62, 24, 29.38):
        planter(K, x, -5.38, z, .42, .62); K.zone = 'G'
        K.box(x - .5, -6.0, 0, x + .5, -5.0, .42, 'stone', skip='d', dens=10); K.extrude(flutes(x, -5.5, .42, n=4), .42, z - .62, 'flute', dens=(44, 8)); K.zone = 'porch'
    # the two poles, on round bronze feet; the American one is higher and its flag bigger (script U32.2)
    for x, h in ((19.05, 9.4), (20.25, 6.5)):
        K.extrude([(x + .2 * math.cos(t), -4.75 + .2 * math.sin(t)) for t in [2 * math.pi * i / 20 for i in range(20)]], z, z + .05, 'steel', caps='u', dens=10)
        taper(K, x, -4.75, z + .05, z + h, .058, .034, 'steel'); ball(K, x, -4.75, z + h + .05, .07, 'brass'); K.solid(x - .09, -4.84, z, x + .09, -4.66, z + h, 'pole')
    K.places['flagBig'] = dict(x=19.05, y=-4.75, z=z + 9.3, w=2.85, h=1.5); K.places['flagSmall'] = dict(x=20.25, y=-4.75, z=z + 6.4, w=1.8, h=1.08)
    K.places['start'] = dict(x=24, y=-2.2, z=z, face='s')

def planter(K, x, y, z, r, h, mat='stone', plant='fern'):
    pts = lambda r: [(x + sx * r, y + sy * r) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    K.box(x - r, y - r, z, x + r, y + r, z + h, mat, skip='du', dens=16); i = r - .06
    K.box(x - r, y - r, z + h, x + r, y - i, z + h + .001, mat, skip='d', dens=16); K.box(x - r, y + i, z + h, x + r, y + r, z + h + .001, mat, skip='d', dens=16); K.box(x - r, y - i, z + h, x - i, y + i, z + h + .001, mat, skip='d', dens=16); K.box(x + i, y - i, z + h, x + r, y + i, z + h + .001, mat, skip='d', dens=16)
    for a, b, c, d in ((x - i, y - i, x + i, y - i), (x + i, y - i, x + i, y + i), (x + i, y + i, x - i, y + i), (x - i, y + i, x - i, y - i)): K.quad((c, d, z + h - .07), (a, b, z + h - .07), (a, b, z + h), (c, d, z + h), mat, 10)
    K.rect_up(x - i, y - i, x + i, y + i, z + h - .07, 'soil', dens=12); K.solid(x - r, y - r, z, x + r, y + r, z + h, 'planter')
    K.places.setdefault('plants', []).append((x, y, z + h - .07, r, plant, K.zone))

def taper(K, x, y, z0, z1, r0, r1, mat, sides=12):
    a = [(x + r0 * math.cos(t), y + r0 * math.sin(t)) for t in [2 * math.pi * i / sides for i in range(sides)]]
    g0 = len(K.group(mat).P); K.extrude(a, z0, z1, mat, dens=6); g = K.group(mat)
    for i in range(g0, len(g.P)):
        if g.P[i][2] > z0 + 1e-6: g.P[i][0] = x + (g.P[i][0] - x) * r1 / r0; g.P[i][1] = y + (g.P[i][1] - y) * r1 / r0
def ball(K, x, y, z, r, mat, n=12):
    for j in range(n // 2):
        t0, t1 = math.pi * j / (n // 2) - math.pi / 2, math.pi * (j + 1) / (n // 2) - math.pi / 2
        for i in range(n):
            a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; P = lambda a, t: (x + r * math.cos(t) * math.cos(a), y + r * math.cos(t) * math.sin(a), z + r * math.sin(t))
            K.quad(P(a, t0), P(b, t0), P(b, t1), P(a, t1), mat, 4)

# --------------------------------------------------------------------------------------------------------------- walls of the plan
def rooms(K):
    for lv, z in LV.items():
        K.zone = lv; W = 'plaster'
        # S: the secret stair below, staff files above. Its door is behind the books on the ground floor, an ordinary one above
        wall(K, (8, .15), (8, 10), z, .24, W); opening(K, (.15, 10), (8.12, 10), 3, 5, z, .24, W, hd=2.45 if lv == 'G' else 2.3)
        # C: conservation, always locked
        wall(K, (.15, 22), (8.12, 22), z, .24, W); opening(K, (8, 22), (8, 31.85), 26.2, 27.6, z, .24, W, hd=2.3)
        door(K, 8, 26.2, 27.6, z, 'x')
        if lv != 'G': door(K, 10, 3, 5, z, 'y')
        # K: two short walls between the shop (trade, maps) and the gallery
        wall(K, (16, .1), (16, 1.5), z, .24, W); wall(K, (16, 6.5), (16, 8 - HALF if lv == 'G' else 7.9), z, .24, W)
        # W: on the ground floor the reading room is half closed towards the court
        if lv == 'G': wall(K, (12, 10), (12, 12), z, .24, W); wall(K, (12, 20), (12, 24 - HALF), z, .24, W)
        # T and F: the public stair, and the service lifts behind a closed wall
        wall(K, (36 + HALF, 22), (41.7, 22), z, .24, W); wall(K, (43.7, 22), (47.85, 22), z, .24, W); wall(K, (43.5, 10), (47.85, 10), z, .24, W); wall(K, (44, 10), (44, 22), z, .24, W)
        if lv == 'G': wall(K, (36, 8 + HALF), (36, 10), z, .24, W)
        lift(K, 45.3, 9.88, z)

def door(K, c, p, q, z, axis):
    """a closed door, flush, with a steel frame and a lever"""
    e = .15
    B = (lambda u0, u1, v0, v1, z0, z1, m: K.box(c + v0, u0, z0, c + v1, u1, z1, m, dens=10)) if axis == 'x' else (lambda u0, u1, v0, v1, z0, z1, m: K.box(u0, c + v0, z0, u1, c + v1, z1, m, dens=10))
    B(p, p + .05, -e, e, z, z + 2.3, 'frame'); B(q - .05, q, -e, e, z, z + 2.3, 'frame'); B(p, q, -e, e, z + 2.25, z + 2.3, 'frame')
    B(p + .05, q - .05, -.03, .03, z + .006, z + 2.25, 'walnut')
    for s in (-1, 1): B(q - .2, q - .17, s * .03, s * .085, z + 1.02, z + 1.05, 'steel'); B(q - .32, q - .17, s * .07, s * .09, z + 1.02, z + 1.045, 'steel'); B(q - .21, q - .16, s * .03, s * .036, z + .98, z + 1.16, 'steel')
    K.solid(*((c - .12, p, z, c + .12, q, z + 2.3) if axis == 'x' else (p, c - .12, z, q, c + .12, z + 2.3)), 'door')

def lift(K, x, y, z):
    """the service lift's closed steel doors in the wall towards the lounge, with its key switch"""
    K.box(x, y - .03, z, x + 1.5, y, z + 2.25, 'frame', skip='n', dens=8); K.box(x + .06, y - .034, z + .01, x + .745, y - .03, z + 2.18, 'steel', skip='n', dens=12); K.box(x + .755, y - .034, z + .01, x + 1.44, y - .03, z + 2.18, 'steel', skip='n', dens=12)
    K.box(x + 1.66, y - .012, z + 1.0, x + 1.76, y, z + 1.2, 'steel', skip='n', dens=10)

# ----------------------------------------------------------------------------------------------------------------- the public stair
def stairs(K):
    for lv in ('G', 'L1'):
        K.zone = lv; z = LV[lv]; x0, x1 = 36.45, 38.8; x2, x3 = 39.0, 41.35; y0 = 12.0; n = 18
        flight(K, x0, x1, y0, z, 1, n); flight(K, x2, x3, y0 + 17 * TREAD, z + 3, -1, n)
        yl = y0 + 17 * TREAD; zl = z + 3                                                           # the landing half way
        K.box(x0, yl, zl - .3, x3, 19.55, zl, 'tread', dens=18, mats={'d': 'ceil'}); K.floors.append((x0, yl, x3, 19.6, zl)); K.solid(x0, yl, zl - .3, x3, 19.55, zl - .02, 'slab')
        K.ramps.append((x0, y0 - TREAD, x1, yl, z, zl)); K.ramps.append((x2, y0 - TREAD, x3, yl, zl + 3, zl))
        # glass and bronze beside it
        sl = RISE / TREAD
        for x, za, zb in ((x0 - .02, z, zl), (x1 + .04, z, zl), (x2 - .04, zl + 3, zl), (x3 + .02, zl + 3, zl)): slope(K, x, y0, yl, za, zb)
        for a, b in (((x0 - .02, yl), (x0 - .02, 19.55)), ((x0, 19.57), (x3, 19.57)), ((x3 + .02, yl), (x3 + .02, 19.55))): rail(K, a, b, zl, zl, posts=1.2)
        # under the lower flight nobody can go: a low stone kerb closes it
        if lv == 'G': K.block(x2 - .05, y0, 0, x3, yl, .12, 'stone', dens=8, kind='kerb')
    for lv in ('L1', 'L2'):                                                                         # the open edge of the well on the floors it arrives at
        K.zone = lv; z = LV[lv]; x0, y0, x1, y1 = WELL
        rail(K, (x1 + .04, 12.05), (x1 + .04, 19.6), z, z); rail(K, (x0, 19.64), (x1, 19.64), z, z)
        if lv == 'L2': rail(K, (36.45, 11.96), (38.85, 11.96), z, z)

def flight(K, x0, x1, y, z, d, n):
    """n risers; d says which way it climbs. Stone steps with a small shadow under each nose"""
    for i in range(n):
        zt = z + (i + 1) * RISE; yb = y + d * i * TREAD; nose = .025
        a, b = (yb - nose, yb + TREAD) if d > 0 else (yb - TREAD, yb + nose)
        if i < n - 1 or True:
            last = i == n - 1
            if not last: K.box(x0, a, zt - .04, x1, b, zt, 'tread', skip='d', dens=22)
            r = yb if d > 0 else yb
            if d > 0: K.quad((x0, r, zt - RISE), (x1, r, zt - RISE), (x1, r, zt - (.04 if not last else 0)), (x0, r, zt - (.04 if not last else 0)), 'tread', 18)
            else: K.quad((x1, r, zt - RISE), (x0, r, zt - RISE), (x0, r, zt - (.04 if not last else 0)), (x1, r, zt - (.04 if not last else 0)), 'tread', 18)
    # its underside and its two sides
    L = (n - 1) * TREAD; H = n * RISE; t = .26; y1 = y + d * L
    lo0, lo1 = z - t, z + H - t - RISE
    q = [(x0, y, lo0), (x1, y, lo0), (x1, y1, lo1), (x0, y1, lo1)]; K.quad(*(q[::-1] if d > 0 else q), 'ceil', 10)
    for x, s in ((x0, -1), (x1, 1)):
        for i in range(n - 1):
            ya, yb2 = y + d * i * TREAD, y + d * (i + 1) * TREAD; zt = z + (i + 1) * RISE; f = lambda v: z - t + (v - y) * d / TREAD * RISE
            q = [(x, ya, f(ya)), (x, yb2, f(yb2)), (x, yb2, zt), (x, ya, zt)]
            if (s > 0) == (d < 0): q = q[::-1]
            K.quad(*q, 'stone', 10)

def slope(K, x, y0, y1, z0, z1, top=.95):
    L = y1 - y0; n = 4; f = lambda y: z0 + (z1 - z0) * (y - y0) / L
    K.bar([(x, y0 - .25, f(y0) + top), (x, y0, f(y0) + top + .0), (x, y1, f(y1) + top), (x, y1 + .1, f(y1) + top)] if z1 > z0 else [(x, y0 - .25, f(y0) + top), (x, y0, f(y0) + top), (x, y1, f(y1) + top), (x, y1 + .1, f(y1) + top)], .026, 'bronze', sides=10, dens=8)
    for i in range(n):
        a, b = y0 + L * i / n + .03, y0 + L * (i + 1) / n - .03; K.pane((x, a, f(a) + .06), (x, b, f(b) + .06), (x, b, f(b) + top - .05), (x, a, f(a) + top - .05), 'guard')
    for i in range(n + 1):
        y = min(max(y0 + L * i / n, y0 + .02), y1 - .02); K.box(x - .012, y - .018, f(y) - .05, x + .012, y + .018, f(y) + top - .02, 'bronze', skip='ud', dens=6)
    K.solid(x - .04, y0, min(z0, z1), x + .04, y1, max(z0, z1) + top, 'stairrail')

# -------------------------------------------------------------------------------------------------------------- lights in the ceilings
def lights(K):
    for lv, z in LV.items():
        K.zone = lv; zc = z + CLEAR
        def row(x0, x1, y, n, w=26):
            for i in range(n): K.lamps.append(('can', x0 + (x1 - x0) * (i + .5) / n, y, zc, w))
        row(16, 36, 2.2, 7); row(16, 36, 5.8, 7); row(8.4, 16, 2.4, 3); row(8.4, 16, 5.6, 3); row(36.6, 47.6, 3, 4); row(36.6, 47.6, 7, 4)
        row(12.6, 35.4, 26.4, 8); row(12.6, 35.4, 29.6, 8); row(36.6, 47.6, 25.5, 4); row(36.6, 47.6, 29, 4); row(8.4, 11.8, 24.5, 1); row(8.4, 11.8, 28, 1)
        row(.8, 11.6, 12.4, 4, 20); row(.8, 11.6, 16, 4, 20); row(.8, 11.6, 19.8, 4, 20); row(41.8, 43.8, 13, 1); row(41.8, 43.8, 18, 1); row(36.6, 43.8, 20.8, 2); row(36.8, 43.6, 11, 2)
        if lv == 'L2':                                                                              # over the court: long slots and cans, as in the picture
            for y in (10.5, 13.5, 16, 18.5, 21.5):
                for x in (13.2, 19.2, 25.2, 31.2): K.lamps.append(('slot', x, y, zc, 46, 3.6))

def build(parts='all'):
    K = Kit(); piers(K); floors(K); shell(K); rooms(K); stairs(K); porch(K); lights(K)
    for p in EXTRA: p(K)
    return K
EXTRA = []

if __name__ == '__main__':
    K = build(); n = sum(len(g.I) for g in K.groups.values()); a = sum(c[0] * c[1] * c[2][0] * c[2][1] for c in K.charts)
    print('groups', len(K.groups), 'triangles', n, 'pieces of light', len(K.charts), 'light points %.2f M' % (a / 1e6), 'panes', len(K.glass), 'solids', len(K.solids), 'lamps', len(K.lamps))
    for k, g in sorted(K.groups.items()): print('  ', k, len(g.I))
