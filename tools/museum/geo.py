"""The small mesh kit of the museum (tools/museum): flat faces with their own piece of the light map.

Everything is in the plan's own measures: x east, y north (towards the city), z up, in metres, the corner A/1 at 0,0.
A `Chart` is one piece of the light map: a flat face, or the unrolled skin of a pier. It knows how large it is in metres
and how many light points a metre it deserves. `pack` lays them all onto square pictures.
"""
import math
import numpy as np

class Group:
    """all faces of one material in one part of the building"""
    def __init__(s, mat, zone):
        s.mat, s.zone = mat, zone
        s.P, s.N, s.C, s.ST, s.I = [], [], [], [], []      # points, normals, chart number, place in the chart (metres), triangles
        s.UV = []                                           # place in a picture of its own (signs, books), else 0,0

class Kit:
    def __init__(s):
        s.groups, s.charts, s.zone, s.sheet = {}, [], 'G', 'hall'
        s.solids, s.floors, s.ramps, s.glass, s.lamps, s.places = [], [], [], [], [], {}
        s.density = 12.0
    def group(s, mat):
        k = (mat, s.zone)
        if k not in s.groups: s.groups[k] = Group(mat, s.zone)
        return s.groups[k]
    def chart(s, w, h, d=None):
        d = d or s.density; s.charts.append([max(w, .01), max(h, .01), d if isinstance(d, tuple) else (d, d), s.sheet]); return len(s.charts) - 1     # d: light points a metre, across and up

    # ---- one flat four-cornered face, corners against the clock seen from outside
    def quad(s, a, b, c, d, mat, dens=None, uv=None, n=None):
        a, b, c, d = (np.array(q, float) for q in (a, b, c, d))
        if n is None:
            n = np.cross(b - a, d - a); l = np.linalg.norm(n)
            if l < 1e-9: n = np.cross(c - b, a - b); l = np.linalg.norm(n)
            n = n / (l or 1)
        w, h = np.linalg.norm(b - a), np.linalg.norm(d - a)
        g = s.group(mat); k = s.chart(w, h, dens); i = len(g.P)
        w2 = np.linalg.norm(c - d)
        g.P += [a, b, c, d]; g.N += [n] * 4; g.C += [k] * 4
        g.ST += [(0, 0), (w, 0), (w2 if abs(w2 - w) > 1e-6 else w, h), (0, h)]
        g.UV += uv or [(0, 0)] * 4
        g.I += [(i, i + 1, i + 2), (i, i + 2, i + 3)]

    # ---- a flat piece with any outline, seen from above or below (floors with holes are made of several rectangles)
    def rect_up(s, x0, y0, x1, y1, z, mat, dens=None): s.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), mat, dens)
    def rect_down(s, x0, y0, x1, y1, z, mat, dens=None): s.quad((x0, y1, z), (x1, y1, z), (x1, y0, z), (x0, y0, z), mat, dens)

    # ---- a box. skip: which sides nobody sees, out of 'wensdu' (west east north south down up)
    def box(s, x0, y0, z0, x1, y1, z1, mat, skip='', dens=None, mats=None):
        if x1 < x0: x0, x1 = x1, x0
        if y1 < y0: y0, y1 = y1, y0
        if z1 < z0: z0, z1 = z1, z0
        m = lambda k: (mats or {}).get(k, mat)
        if 's' not in skip: s.quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), m('s'), dens)
        if 'n' not in skip: s.quad((x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1), m('n'), dens)
        if 'w' not in skip: s.quad((x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1), m('w'), dens)
        if 'e' not in skip: s.quad((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1), m('e'), dens)
        if 'u' not in skip: s.rect_up(x0, y0, x1, y1, z1, m('u'), dens)
        if 'd' not in skip: s.rect_down(x0, y0, x1, y1, z0, m('d'), dens)
    def solid(s, x0, y0, z0, x1, y1, z1, kind='wall'):
        s.solids.append((min(x0, x1), min(y0, y1), min(z0, z1), max(x0, x1), max(y0, y1), max(z0, z1), kind))
    def block(s, x0, y0, z0, x1, y1, z1, mat, skip='', dens=None, mats=None, kind='wall'):
        s.box(x0, y0, z0, x1, y1, z1, mat, skip, dens, mats); s.solid(x0, y0, z0, x1, y1, z1, kind)

    # ---- an outline going straight up: piers, rails, round plinths. `pts` against the clock; `smooth` where neighbours share their light
    def extrude(s, pts, z0, z1, mat, closed=True, dens=None, sharp=.6, caps='', uv=False):
        pts = [np.array(p, float) for p in pts]; n = len(pts); m = n if closed else n - 1
        L = [np.linalg.norm(pts[(i + 1) % n] - pts[i]) for i in range(m)]
        fn = []
        for i in range(m):
            d = pts[(i + 1) % n] - pts[i]; l = np.linalg.norm(d) or 1; fn.append(np.array([d[1] / l, -d[0] / l]))
        g = s.group(mat); tot = sum(L); k = s.chart(tot, z1 - z0, dens); at = 0
        for i in range(m):
            j = (i + 1) % n
            def nn(side):
                o = (i - 1) if side == 0 else (i + 1)
                if not closed and (o < 0 or o >= m): return fn[i]
                o %= m
                if np.dot(fn[i], fn[o]) < math.cos(sharp): return fn[i]
                v = fn[i] + fn[o]; return v / (np.linalg.norm(v) or 1)
            a, b = nn(0), nn(1); q = len(g.P)
            g.P += [np.array([*pts[i], z0]), np.array([*pts[j], z0]), np.array([*pts[j], z1]), np.array([*pts[i], z1])]
            g.N += [np.array([*a, 0]), np.array([*b, 0]), np.array([*b, 0]), np.array([*a, 0])]
            g.C += [k] * 4; g.ST += [(at, 0), (at + L[i], 0), (at + L[i], z1 - z0), (at, z1 - z0)]
            g.UV += [(0, 0)] * 4; g.I += [(q, q + 1, q + 2), (q, q + 2, q + 3)]; at += L[i]
        for c in caps:
            z = z1 if c == 'u' else z0; x = [p[0] for p in pts]; y = [p[1] for p in pts]; k = s.chart(max(x) - min(x), max(y) - min(y), dens); q = len(g.P); cx, cy = sum(x) / n, sum(y) / n
            up = np.array([0, 0, 1. if c == 'u' else -1.])
            for px, py in [(cx, cy)] + [(p[0], p[1]) for p in pts]:
                g.P.append(np.array([px, py, z])); g.N.append(up); g.C.append(k); g.ST.append((px - min(x), py - min(y))); g.UV.append((0, 0))
            for i in range(n): a, b = q + 1 + i, q + 1 + (i + 1) % n; g.I.append((q, a, b) if c == 'u' else (q, b, a))

    # ---- a bar along any line with a round or square cut: rails, glass shoes
    def bar(s, pts, r, mat, sides=10, dens=None, flat=None):
        pts = [np.array(p, float) for p in pts]; ring = []
        for i, p in enumerate(pts):
            d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]); d /= np.linalg.norm(d)
            u = np.cross(d, (0, 0, 1.)); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-6 else u / np.linalg.norm(u); v = np.cross(u, d)
            rx, rz = (r, r) if flat is None else flat
            ring.append([(p + u * math.cos(t) * rx + v * math.sin(t) * rz, u * math.cos(t) + v * math.sin(t)) for t in [2 * math.pi * k / sides for k in range(sides + 1)]])
        g = s.group(mat); L = sum(np.linalg.norm(pts[i + 1] - pts[i]) for i in range(len(pts) - 1)); w = 2 * math.pi * r; k = s.chart(w, L, dens or 6); at = 0
        for i in range(len(pts) - 1):
            l = np.linalg.norm(pts[i + 1] - pts[i])
            for j in range(sides):
                q = len(g.P); a, b, c, d = ring[i][j], ring[i][j + 1], ring[i + 1][j + 1], ring[i + 1][j]
                g.P += [a[0], b[0], c[0], d[0]]; g.N += [a[1], b[1], c[1], d[1]]; g.C += [k] * 4
                g.ST += [(w * j / sides, at), (w * (j + 1) / sides, at), (w * (j + 1) / sides, at + l), (w * j / sides, at + l)]; g.UV += [(0, 0)] * 4
                n = np.cross(b[0] - a[0], d[0] - a[0]); g.I += [(q, q + 1, q + 2), (q, q + 2, q + 3)] if np.dot(n, a[1]) > 0 else [(q, q + 2, q + 1), (q, q + 3, q + 2)]
            at += l
        for e, o in ((0, -1), (-1, 1)):
            q = len(g.P); c = pts[e]; d = (pts[1] - pts[0]) if e == 0 else (pts[-1] - pts[-2]); d = d / np.linalg.norm(d) * o; k2 = s.chart(2 * r, 2 * r, 4)
            g.P.append(c); g.N.append(d); g.C.append(k2); g.ST.append((r, r)); g.UV.append((0, 0))
            for j in range(sides): g.P.append(ring[e][j][0]); g.N.append(d); g.C.append(k2); t = 2 * math.pi * j / sides; g.ST.append((r + r * math.cos(t), r + r * math.sin(t))); g.UV.append((0, 0))
            for j in range(sides):
                a, b = q + 1 + j, q + 1 + (j + 1) % sides; n = np.cross(g.P[a] - c, g.P[b] - c); g.I.append((q, a, b) if np.dot(n, d) > 0 else (q, b, a))

    # ---- glass: kept by itself, it is drawn last and lets the light through
    def pane(s, a, b, c, d, kind='case'):
        s.glass.append(([tuple(map(float, q)) for q in (a, b, c, d)], kind, s.zone))

def flutes(x, y, half, n=5, deep=.045, land=.25, steps=7, sides='snew'):
    """the outline of a square pier with round flutes, against the clock"""
    out = []
    def side(ax, ay, dx, dy, nx, ny, cut):
        L = 2 * half; edge = L * .07; w = (L - 2 * edge) / n
        pts = [(0, 0)]
        if cut:
            for i in range(n):
                a = edge + i * w + w * land / 2; b = edge + (i + 1) * w - w * land / 2
                for k in range(steps + 1): t = k / steps; pts.append((a + (b - a) * (.5 - .5 * math.cos(math.pi * t)), -deep * math.sin(math.pi * t) ** .8 if 0 < k < steps else 0))
        for u, v in pts: out.append((ax + dx * u + nx * v, ay + dy * u + ny * v))
    side(x - half, y - half, 1, 0, 0, -1, 's' in sides); side(x + half, y - half, 0, 1, 1, 0, 'e' in sides)
    side(x + half, y + half, -1, 0, 0, 1, 'n' in sides); side(x - half, y + half, 0, -1, -1, 0, 'w' in sides)
    return out

def pack(charts, sheets):
    """charts onto pictures. sheets: {name: size}. gives for each chart (sheet, x, y, points a metre along, up) in points"""
    PAD, where, used = 2, [None] * len(charts), {}
    for name, size in sheets.items():
        ids = [i for i, c in enumerate(charts) if c[3] == name]
        if not ids: continue
        scale = 1.0
        while True:
            items = []
            for i in ids:
                w, h, d, _ = charts[i]; pw, ph = max(1, math.ceil(w * d[0] * scale)), max(1, math.ceil(h * d[1] * scale))
                items.append((ph + 2 * PAD, pw + 2 * PAD, i))
            items.sort(reverse=True); sky = [(0, 0, size)]; ok = True; res = {}
            for ph, pw, i in items:
                best = None
                for k in range(len(sky)):
                    x = sky[k][0]
                    if x + pw > size: continue
                    y, w, m = 0, pw, k
                    while w > 0 and m < len(sky): y = max(y, sky[m][1]); w -= sky[m][2]; m += 1
                    if w > 0 or y + ph > size: continue
                    if best is None or (y, x) < best[:2]: best = (y, x, k)
                if best is None: ok = False; break
                y, x, k = best; res[i] = (x, y, pw, ph); new = [(x, y + ph, pw)]; out = []
                for (sx, sy, sw) in sky:
                    if sx + sw <= x or sx >= x + pw: out.append((sx, sy, sw)); continue
                    if sx < x: out.append((sx, sy, x - sx))
                    if sx + sw > x + pw: out.append((x + pw, sy, sx + sw - x - pw))
                out += new; out.sort(); sky = []
                for q in out:
                    if sky and sky[-1][1] == q[1] and sky[-1][0] + sky[-1][2] == q[0]: sky[-1] = (sky[-1][0], q[1], sky[-1][2] + q[2])
                    else: sky.append(q)
            if ok: break
            scale *= .95
        used[name] = scale
        for i, (x, y, pw, ph) in res.items():
            w, h, d, _ = charts[i]; where[i] = (name, x + PAD, y + PAD, (pw - 2 * PAD) / w, (ph - 2 * PAD) / h)
    return where, used
