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
        s.vl = False                                        # its light is kept in its points, not in the picture of light: pots, clothes, plants, books

class Kit:
    def __init__(s):
        s.groups, s.charts, s.zone, s.sheet = {}, [], 'G', 'hall'
        s.solids, s.floors, s.ramps, s.glass, s.lamps, s.places = [], [], [], [], [], {}
        s.density = 14.0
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

    # ---- a thing with a shape of its own (pots, clothes, books, plants): its light is kept in its points
    def thing(s, P, I, mat, N=None, UV=None, at=(0, 0, 0), turn=0.0, scale=1.0, zone=None):
        P, I = np.array(P, float) * scale, np.array(I, int).reshape(-1, 3)
        if N is None:
            N = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
            for k in range(3): np.add.at(N, I[:, k], f)
        N = np.array(N, float); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); c, q = math.cos(turn), math.sin(turn); R = np.array([[c, -q, 0], [q, c, 0], [0, 0, 1.]]); P, N = P @ R.T + np.array(at, float), N @ R.T
        zone = (zone or s.zone) + '*'; k = (mat, zone); n = 1
        while k in s.groups and len(s.groups[k].P) + len(P) > 64000: n += 1; k = (mat, zone + str(n))
        if k not in s.groups: s.groups[k] = Group(mat, k[1]); s.groups[k].vl = True
        g = s.groups[k]; i = len(g.P); m = len(P); g.P += list(P); g.N += list(N); g.C += [0] * m; g.ST += [(0, 0)] * m; g.UV += [tuple(u) for u in UV] if UV is not None else [(0, 0)] * m; g.I += [tuple(t) for t in (I + i).tolist()]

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

def simplify(P, I, cell):
    """fewer faces: the points of one small cube become one"""
    P, I = np.array(P, float), np.array(I); _, k, c = np.unique(np.floor(P / cell).astype(int), axis=0, return_inverse=True, return_counts=True); k = k.reshape(-1); Q = np.zeros((len(c), 3))
    for a in range(3): Q[:, a] = np.bincount(k, P[:, a]) / c
    T = k[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])]; return Q, T

def coarser(P, N, I, cell):
    """the same for what is far away, without a new point: each small cube (and side it looks to) keeps one of its points"""
    P, N, I = np.array(P, float), np.array(N, float), np.array(I); key = np.concatenate([np.floor(P / cell).astype(int), (np.abs(N) > .5) * np.sign(N).astype(int)], 1); _, f, k = np.unique(key, axis=0, return_index=True, return_inverse=True); T = f[k.reshape(-1)[I]]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])]; return np.unique(T, axis=0) if len(T) else T

def lathe(prof, n=40, wob=0.0, seed=1, uvbox=(0, 0, 1, 1)):
    """a pot, a cup, a foot: an outline turned round. prof: (radius, height) from the middle of the bottom, up the outside, and down the inside. wob: made by hand, never quite round"""
    r = np.random.default_rng(seed); a = np.linspace(0, 2 * math.pi, n + 1); ph = r.random(4) * 6.28; P, UV, I = [], [], []; L = np.r_[0, np.cumsum([math.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]) for i in range(len(prof) - 1)])]; L /= L[-1]
    for i, (q, z) in enumerate(prof):
        w = 1 + wob * (np.sin(2 * a + ph[0]) * .6 + np.sin(3 * a + ph[1] + z * 9) * .4); zz = z + wob * .25 * np.sin(a + ph[2]) * q
        P += list(np.stack([np.cos(a) * q * w, np.sin(a) * q * w, np.broadcast_to(zz, a.shape)], 1)); UV += [(uvbox[0] + (uvbox[2] - uvbox[0]) * t / (2 * math.pi), uvbox[1] + (uvbox[3] - uvbox[1]) * L[i]) for t in a]
    m = n + 1
    for i in range(len(prof) - 1):
        for j in range(n): q = i * m + j; I += [(q, q + 1, q + m + 1), (q, q + m + 1, q + m)]
    P, I = np.array(P), np.array(I); N = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    for k in range(3): np.add.at(N, I[:, k], f)
    for i in range(len(prof)): N[i * m] = N[i * m + n] = N[i * m] + N[i * m + n]                 # the seam closes
    return P, I, N, UV

def ballmesh(r, n=10):
    P, I = [], []
    for i in range(n // 2 + 1):
        t = math.pi * i / (n // 2)
        for j in range(n + 1): p = 2 * math.pi * j / n; P.append((r * math.sin(t) * math.cos(p), r * math.sin(t) * math.sin(p), -r * math.cos(t)))
    m = n + 1
    for i in range(n // 2):
        for j in range(n): q = i * m + j; I += [(q, q + 1, q + m + 1), (q, q + m + 1, q + m)]
    P = np.array(P); return P, np.array(I), P / r

def tube(pts, r, n=8, closed=False):
    """a cord, a branch, a bone: a round line of changing thickness"""
    pts = np.array(pts, float); m = len(pts); r = np.broadcast_to(np.array(r, float), (m,)); P, N, I = [], [], []; u = None
    for i in range(m):
        d = pts[(i + 1) % m if closed else min(i + 1, m - 1)] - pts[i - 1 if closed else max(i - 1, 0)]; d = d / (np.linalg.norm(d) or 1)
        if u is None: u = np.cross(d, (0, 0, 1.)) if abs(d[2]) < .9 else np.cross(d, (1., 0, 0))
        u = u - d * np.dot(u, d); u /= np.linalg.norm(u) or 1; v = np.cross(d, u)
        for j in range(n + 1): t = 2 * math.pi * j / n; w = u * math.cos(t) + v * math.sin(t); P.append(pts[i] + w * r[i]); N.append(w)
    k = n + 1
    for i in range(m if closed else m - 1):
        for j in range(n): q, o = i * k + j, ((i + 1) % m) * k + j; I += [(q, q + 1, o + 1), (q, o + 1, o)]
    return np.array(P), np.array(I), np.array(N)

def boxmesh(x0, y0, z0, x1, y1, z1, uv=None):
    """a small box with sharp edges; uv: where its face to the south (the back of a book) lies in its picture, the other sides take one point of it"""
    P, N, UV, I = [], [], [], []; F = [((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1), (0, -1, 0)), ((x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1), (0, 1, 0)), ((x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (-1, 0, 0)), ((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1), (1, 0, 0)), ((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), (0, 0, 1)), ((x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0), (0, 0, -1))]
    for k, f in enumerate(F):
        q = len(P); P += f[:4]; N += [f[4]] * 4; I += [(q, q + 1, q + 2), (q, q + 2, q + 3)]
        if uv is None: UV += [(0, 0)] * 4
        elif k == 0: UV += [(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])]
        else: c = (uv[4], uv[5]) if k == 4 and len(uv) > 4 else ((uv[0] + uv[2]) / 2, uv[1] + (uv[3] - uv[1]) * .06); UV += [c] * 4
    return P, I, N, UV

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
