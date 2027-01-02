"""What stands in the museum: the cases at the places of the plan sheets A-01 to A-03, with the real clothes of the game in them, the things of script U32.4, the shop, the books,
desks, seats and plants. Everything that is solid says so. Measures of the cases: docs/research/MUSEUM-2026.md."""
import os, sys, json, math
import numpy as np
from geo import lathe, ballmesh, tube, boxmesh, simplify, Kit
import building as B
from building import LV, CLEAR
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, '../../game/characters'); CC0 = os.environ.get('MUSEUM_CC0', '/tmp/claude-0/s/476766841699/scratchpad/cc0/glb'); TEX = os.environ.get('MUSEUM_TEX', '/tmp/claude-0/s/476766841699/scratchpad/tex')
BOX = json.load(open(f'{TEX}/box.json')) if os.path.exists(f'{TEX}/box.json') else {}
C = {}
def box(k): return BOX.get(k, (0, 0, 1, 1))
def into(uv, k): b = box(k); uv = np.array(uv, float); return np.stack([b[0] + uv[:, 0] * (b[2] - b[0]), b[1] + uv[:, 1] * (b[3] - b[1])], 1)
def one(k, n): b = box(k); return np.tile([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], (n, 1))
def fold(uv): uv = np.abs(np.mod(np.array(uv, float), 2)); return np.where(uv > 1, 2 - uv, uv)       # a picture that goes back and forth, without an edge
def plan(P): P = np.array(P, float); return np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)                 # from the game's measures (up is y) to the plan's; a person faces south
def noise3(P, f, seed, oct=4):
    r = np.random.default_rng(seed); o = 0; a = 1
    for _ in range(oct):
        for _ in range(5): d = r.standard_normal(3); d *= f / np.linalg.norm(d); o = o + a * np.sin(P @ d + r.random() * 6.28) * .45
        f *= 2.1; a *= .5
    return o

# ------------------------------------------------------------------------------------------------ the clothes, as they are in the game
VT = [('p', '<f4', 3), ('n', 'i1', 4), ('uv', '<f4', 2), ('j', 'u1', 4), ('w', 'u1', 4)]
def part(V, I): u, i = np.unique(I, return_inverse=True); return V['p'][u], V['n'][u][:, :3] / 127, V['uv'][u], i.reshape(-1, 3)
def worn(name):
    """points, normals, place in the picture, triangles: in the game's measures"""
    if name in C: return C[name]
    if name in ('lisuna', 'aulinai'):
        if name == 'lisuna': b = open(f'{GAME}/lisuna/clothes.bin', 'rb').read(); I = np.frombuffer(open(f'{GAME}/lisuna/clothes.idx', 'rb').read(), '<u2'); V = np.frombuffer(b, VT)
        else: j = json.load(open(f'{GAME}/people/aulinai-before-dress.json')); b = open(f'{GAME}/people/aulinai-before-dress.bin', 'rb').read(); n = j['points']; V = np.frombuffer(b[:n * 32], VT); I = np.frombuffer(b[n * 32:], '<u2')[:j['near']]
        P, N, UV, T = part(V, I[:len(I) // 3 * 3]); C[name] = [(P, N, into(UV, name), T)]
    else:
        j = json.load(open(f'{GAME}/lisuna/wear.json')); b = open(f'{GAME}/lisuna/wear.bin', 'rb').read(); n = j['points']; V = np.frombuffer(b[:n * 32], VT); I = np.frombuffer(b[n * 32:], '<u2'); L = {'palm': ('palm', 'skirt', 'sash', 'kit'), 'hide': ('hide', 'skirt', 'sash')}[name]; C[name] = []
        for k in L: a, c = j['parts'][k]; P, N, UV, T = part(V, I[a:a + c]); C[name].append((P, N, into(UV, 'wear'), T))
    return C[name]

def bust(who='lisuna', lo=.70, hi=1.405):
    """a dress form: her own body without head, arms and legs, so the clothes lie on it as they lie on her"""
    k = f'bust {who} {lo}'
    if k in C: return C[k]
    if who == 'lisuna': V = np.frombuffer(open(f'{GAME}/lisuna/body.bin', 'rb').read(), VT + [('m', 'i1', 4)]); I = np.frombuffer(open(f'{GAME}/lisuna/body.idx', 'rb').read(), '<u4' if os.path.getsize(f'{GAME}/lisuna/body.idx') == 138882 * 4 else '<u2')
    P, N, T = V['p'].astype(float), V['n'][:, :3] / 127, I.reshape(-1, 3); w = V['w'] / np.maximum(V['w'].sum(1, keepdims=True), 1); arm = np.isin(V['j'], (3, 4, 5, 6, 18, 19, 20, 21)) * w; a = arm.sum(1)
    out = (a > .62) | (P[:, 1] < lo) | (P[:, 1] > hi) | (np.abs(P[:, 0]) > .185); T = T[~out[T].any(1)]; u, i = np.unique(T, return_inverse=True); P, N, T = P[u] - N[u] * .003, N[u], i.reshape(-1, 3); P, T = simplify(P, T, .017); N = np.zeros_like(P); F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for q in range(3): np.add.at(N, T[:, q], F)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    # the holes are closed flat: neck, arms, and below
    key = {}; rep = np.array([key.setdefault(tuple(np.round(p, 4)), q) for q, p in enumerate(P)]); E = {}
    for t in rep[T]:
        for x, y in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): E[(x, y)] = E.get((x, y), 0) + 1
    nxt = {y: x for (x, y) in E if (y, x) not in E}; P, N, T = list(P), list(N), list(T)
    while nxt:
        s = next(iter(nxt)); L = [s]; c = nxt.pop(s)
        while c in nxt and c != s: L.append(c); c = nxt.pop(c)
        if len(L) < 6: continue
        q = np.array([P[x] for x in L]); m = q.mean(0); nn = sum(np.cross(q[i] - m, q[(i + 1) % len(q)] - m) for i in range(len(q))); nn /= np.linalg.norm(nn) or 1; b = len(P); P += [m + nn * .006] + list(q); N += [nn] * (len(q) + 1); T += [(b, b + 1 + i, b + 1 + (i + 1) % len(q)) for i in range(len(q))]
    C[k] = (np.array(P), np.array(N), np.array(T)); return C[k]

def form(K, x, y, z, turn, what, lift=.10, who='lisuna'):
    """a dress form on its foot, in the clothes of the game. turn 0 looks south"""
    P, N, T = bust(who); at = (x, y, z + lift); K.thing(plan(P), T, 'linen', plan(N), at=at, turn=turn)
    for P, N, UV, T in worn(what): K.thing(plan(P), T, 'dress', plan(N), UV, at=at, turn=turn)
    p, i, n = tube([(0, 0, .03), (0, 0, .735 + lift)], .016, 10); K.thing(p, i, 'steel', n, at=(x, y, z)); p, i, n, _ = lathe([(0, 0), (.17, 0), (.17, .012), (.155, .02), (.03, .03), (.016, .05)], 32); K.thing(p, i, 'steel', n, at=(x, y, z))
    # the neck is closed with a turned wooden cap
    p, i, n, _ = lathe([(.0, 0), (.052, 0), (.056, .008), (.05, .02), (.022, .03), (.016, .045), (.02, .055), (.0, .064)], 24); c = math.cos(turn), math.sin(turn); K.thing(p, i, 'walnut', n, at=(x - c[1] * .004, y + c[0] * .004, z + lift + 1.398))

def cape(K, x, y, z, turn, lift=.12):
    """her father's cape: a big one, of whole dark goat hides sewn together, hair side in. It hangs from the shoulders of a form and falls in folds"""
    n, m = 120, 46; r = np.random.default_rng(5); P, UV = [], []; A = np.linspace(-2.62, 2.62, n)                                   # open at the front (south)
    for j in range(m):
        v = j / (m - 1); h = 1.50 - .04 * (1 - v) - v * 1.02; s = min(1, v / .20); s = s * s * (3 - 2 * s)
        for a in A:
            w = .075 + (.205 - .075) * s + .085 * max(0, v - .2); d = .070 + (.115 - .070) * s + .10 * max(0, v - .2); g = max(0, v - .14); f = g * (.030 * math.sin(a * 7 + 1.2 * math.sin(a * 2)) + .020 * math.sin(a * 13 + 2)) + g * g * .02 * math.sin(a * 5 - 1)
            hem = .05 * math.sin(a * 2.3 + 1) + .018 * math.sin(a * 9) + .008 * math.sin(a * 23); q = (w + f, d + f); sh = 0 if v < .14 else .0; y0 = h - max(0, v - .75) * hem * 2; drop = -.045 * s * abs(math.sin(a)) * (1 if v < .5 else 1)
            P.append((math.sin(a) * q[0], y0 + drop, -math.cos(a) * q[1] * (-1 if False else 1) + .0)); UV.append((a * .55, v * 1.35))
    P = np.array(P); P[:, 2] *= 1; I = []
    for j in range(m - 1):
        for i in range(n - 1): q = j * n + i; I += [(q, q + 1, q + n + 1), (q, q + n + 1, q + n)]
    I = np.array(I); N = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]])
    for k in range(3): np.add.at(N, I[:, k], f)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    if (N * P * (1, 0, 1)).sum() < 0: N, I = -N, I[:, ::-1]
    at = (x, y, z + lift); uv = into(fold(UV), 'darkhide'); K.thing(plan(P), I, 'things', plan(N), uv, at=at, turn=turn); K.thing(plan(P - N * .005), I[:, ::-1], 'things', plan(-N), into(fold(np.array(UV) * 1.7), 'bark'), at=at, turn=turn)
    # the seams: gut thread over the edges of the hides, and the thong that ties it
    for a in (-1.55, -.5, .55, 1.6):
        k = int((a + 2.62) / 5.24 * (n - 1))
        for j in range(4, m - 1, 2):
            p = P[j * n + k] + N[j * n + k] * .003; q = P[j * n + k + 2] + N[j * n + k + 2] * .003 + (0, -.008, 0); t, i, nn = tube([p, (p + q) / 2 + N[j * n + k] * .002, q], .0016, 4); K.thing(plan(t), i, 'things', plan(nn), one('bone', len(t)), at=at, turn=turn)
    p, q = P[3 * n], P[3 * n + n - 1]; t, i, nn = tube([p, (p * .6 + q * .4) + (0, -.02, .03), (p * .4 + q * .6) + (0, -.02, .03), q], .004, 6); K.thing(plan(t), i, 'things', plan(nn), one('cord', len(t)), at=at, turn=turn)
    P, N, T = bust(); K.thing(plan(P * (1.05, 1.03, 1.05)), T, 'linen', plan(N), at=at, turn=turn); p, i, n = tube([(0, 0, .03), (0, 0, .75 + lift)], .018, 10); K.thing(p, i, 'steel', n, at=(x, y, z)); p, i, n, _ = lathe([(0, 0), (.19, 0), (.19, .012), (.17, .02), (.03, .03), (.018, .05)], 32); K.thing(p, i, 'steel', n, at=(x, y, z))

# ------------------------------------------------------------------------------------------------ small things
def mark(K, x, y, z, r, turn=0.0, mat='gold', lay=False, thick=.0012, ring=True):
    """her father's mark, upside down, as in Jessie's pictures: a ring and three strokes from the middle. Jessie has still to choose it: change it here and it changes everywhere"""
    L = [[(0, 0), (0, r * .92)], [(0, 0), (-r * .80, -r * .46)], [(0, 0), (r * .80, -r * .46)]]; R = [(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(0, 2 * math.pi, 29)[:-1]]
    f = (lambda q: (q[0], q[1], 0)) if lay else (lambda q: (q[0], 0, q[1]))
    for l in L: p, i, n = tube([f(q) for q in l], thick * 1.5, 6); K.thing(p, i, 'things', n, one(mat, len(p)), at=(x, y, z), turn=turn)
    if ring: p, i, n = tube([f(q) for q in R], thick * 1.5, 6, True); K.thing(p, i, 'things', n, one(mat, len(p)), at=(x, y, z), turn=turn)

def beads(K, pts, r, mats, at, turn=0.0, every=None, n=6):
    """beads on a cord along a line"""
    pts = np.array(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; t, i, nn = tube(pts, r * .25, 5); K.thing(t, i, 'things', nn, one('cord', len(t)), at=at, turn=turn); s = 0; k = 0; rr = np.random.default_rng(int(L[-1] * 1e4))
    while s < L[-1]:
        q = r * rr.uniform(.8, 1.12); p = [np.interp(s + q, L, pts[:, c]) for c in range(3)]; b, j, m = ballmesh(q, n); b[:, 2] *= .82; K.thing(b + p, j, 'things', m, one(mats[k % len(mats)], len(b)), at=at, turn=turn); s += q * 2.05 if not every else every; k += 1

def necklace(K, x, y, z, turn, size=1.0, mats=('bead', 'bone', 'bead'), pend='mark', h=.30):
    """a velvet neck with a necklace on it"""
    s = size; P, I, N, UV = lathe([(0, 0), (.085, 0), (.088, .01), (.084, .06), (.070, .12), (.046, .17), (.038, .21), (.037, .25), (.034, .262), (0, .266)], 28); P = P * (s * 1.1, s * .74, s); P[:, 1] += P[:, 2] * .22; K.thing(P, I, 'velvet', at=(x, y, z), turn=turn)
    a = np.linspace(-2.5, 2.5, 40); L = [(math.sin(t) * s * (.050 + .030 * (1 - math.cos(t)) * .35 + .012), -math.cos(t) * s * (.045 + .014) + s * .03, s * (.205 - .060 * (1 + math.cos(t)))) for t in a]; L = [(p[0], p[1] + p[2] * .1, p[2]) for p in L]; beads(K, L, .0052 * s, mats, (x, y, z), turn)
    c, q = math.cos(turn), math.sin(turn); px, py, pz = L[20]; py -= .008 * s; w = (x + px * c - py * q, y + px * q + py * c, z + pz - .024 * s)
    if pend == 'mark':
        p, i, n, _ = lathe([(0, -.003), (.0185, -.003), (.0195, 0), (.0185, .003), (0, .003)], 24); p = np.stack([p[:, 0], p[:, 2], p[:, 1]], 1) * s; n = np.stack([n[:, 0], n[:, 2], n[:, 1]], 1); K.thing(p, i[:, ::-1], 'things', n, one('bone', len(p)), at=w, turn=turn); mark(K, w[0] + .0036 * s * q, w[1] - .0036 * s * c, w[2], .0135 * s, turn, 'cord', thick=.0009 * s)
    elif pend == 'drop': p, i, n, _ = lathe([(0, -.024), (.008, -.020), (.0115, -.010), (.007, .004), (.002, .014), (0, .016)], 16); K.thing(p * s, i, 'things', n, one('shell', len(p)), at=w, turn=turn)

def pot(K, x, y, z, h=.34, kind=0, pic='clay', seed=1, turn=0):
    """a pot built up by hand, without a wheel: round below, never quite even"""
    O = [[(0, 0), (.30, .01), (.62, .10), (.90, .30), (1, .52), (.93, .72), (.72, .87), (.60, .94), (.62, 1), (.57, 1), (.54, .94), (.66, .86), (.86, .70), (.92, .5), (.8, .28), (.5, .1), (0, .06)], [(0, 0), (.45, .02), (.82, .22), (.98, .5), (1, .75), (.96, 1), (.90, 1), (.93, .74), (.90, .5), (.74, .25), (.38, .08), (0, .06)], [(0, 0), (.4, .01), (.7, .14), (.86, .4), (.80, .64), (.56, .80), (.42, .88), (.44, 1), (.38, 1), (.36, .88), (.5, .79), (.72, .62), (.78, .4), (.6, .16), (0, .07)]][kind]; w = [.5, .62, .46][kind] * h
    q = []                                                            # rounder: a point between every two
    for i in range(len(O) - 1): q += [O[i], tuple((O[i][k] + O[i + 1][k]) / 2 * (1.0) for k in (0, 1))]
    q.append(O[-1]); q = q if h > .3 else O; P, I, N, UV = lathe([(a * w, b * h) for a, b in q], 48 if h > .3 else 26 if h > .18 else 16, .018, seed); K.thing(P, I, 'pot', N, into(np.stack([fold(np.array(UV)[:, :1] * 2)[:, 0], 1 - np.array(UV)[:, 1] * 1.6 % 1], 1) if pic == 'clay' else np.stack([np.array(UV)[:, 0], (1 - np.array(UV)[:, 1] * 1.55).clip(.01, .99)], 1), pic), at=(x, y, z), turn=turn)

def cup(K, x, y, z, s=1.0, seed=2): P, I, N, UV = lathe([(0, 0), (.022, .001), (.031, .012), (.036, .030), (.037, .052), (.034, .052), (.032, .030), (.026, .014), (0, .009)], 32, .03, seed); K.thing(P * s, I, 'pot', N, into(UV, 'clay'), at=(x, y, z))

def awl(K, x, y, z, turn, l=.13, kind=0):
    """a bone tool, as its bone was: one end with the joint left on for the hand, the other worn to a point"""
    t = np.linspace(0, 1, 14); r = {0: .0085 * (1 - t) ** .75 + .0012, 1: .006 * (1 - t * .55) * np.where(t > .93, .6, 1), 2: .011 - .004 * t}[kind]; r[0] *= .6; r[1] *= 1.25; p, i, n = tube([(l * (q - .5), .006 * math.sin(q * 2.4), .008 + r[k] * .2) for k, q in enumerate(t)], r, 9); p[:, 2] = (p[:, 2] - .008) * .7 + .008; K.thing(p, i, 'things', n, into(fold(np.stack([p[:, 0] * 6, p[:, 1] * 12], 1)), 'bone'), at=(x, y, z), turn=turn)

def rock(K, x, y, z, size, seed, turn=0.0, mat='rock', amp=.16, n=40, carve=0.0):
    """a stone. carve: how deep the lines of the old carving go"""
    P, I, N = ballmesh(1.0, n); d = P.copy(); e = np.sign(P) * np.abs(P) ** .72; e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), .55) ** .55; r = 1 + amp * noise3(P, 1.9, seed, 3) + amp * .28 * noise3(P, 9, seed + 1, 3); P = e * r[:, None]
    if carve: a = np.arctan2(d[:, 1], d[:, 0]); q = np.sin(3 * a + 7 * d[:, 2] + 2.2 * np.sin(2 * a - 4 * d[:, 2]) + 1.4 * noise3(d, 2.2, seed + 5, 2)); P -= d * (carve * np.clip(1 - np.abs(q) * 2.4, 0, 1) ** .7)[:, None]
    P = P * (np.array(size) / 2); P[:, 2] = np.maximum(P[:, 2], -size[2] * .47); m = n + 1
    F = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, I[:, k], F)
    for i in range(n // 2 + 1): N[i * m] = N[i * m + n] = N[i * m] + N[i * m + n]
    N[:m] = N[:m].sum(0); N[-m:] = N[-m:].sum(0); K.thing(P, I, mat, N, at=(x, y, z + size[2] * .47), turn=turn)

def plate(K, x, y, z, turn, key, w=.30, tilt=.6, stand=True):
    """a small sign on its foot: Spanish, then English. turn 0 is read from the south"""
    b = box('sign-' + key); h = w / 2; c, s = math.cos(turn), math.sin(turn); R = lambda u, v, q: (x + u * c - v * s, y + u * s + v * c, z + q); dy, dz = h * math.sin(tilt), h * math.cos(tilt); e = .006; uv = [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])]; n = np.array(R(0, -math.cos(tilt), math.sin(tilt))) - (x, y, z)
    K.quad(R(-w / 2, 0, .02), R(w / 2, 0, .02), R(w / 2, dy, .02 + dz), R(-w / 2, dy, .02 + dz), 'signs', 40, uv, n); q = np.array(n) * -e
    K.quad(*(tuple(np.array(p) + q) for p in (R(-w / 2 - .004, -.002, .016), R(w / 2 + .004, -.002, .016), R(w / 2 + .004, dy + .004, .024 + dz), R(-w / 2 - .004, dy + .004, .024 + dz))), 'steel', 8, None, n)
    if stand: p, i, nn = tube([R(0, dy * .8, 0), R(0, dy * .55, .02 + dz * .5)], .005, 6); K.thing(p, i, 'steel', nn)

# ------------------------------------------------------------------------------------------------ the cases
def glassbox(K, x0, y0, x1, y1, z0, z1, skip='', post=.007, top=True, rim='frame'):
    e = .004; S = {'s': ((x0, y0), (x1, y0)), 'n': ((x1, y1), (x0, y1)), 'w': ((x0, y1), (x0, y0)), 'e': ((x1, y0), (x1, y1))}
    for k, (a, b) in S.items():
        if k not in skip: K.pane((*a, z0), (*b, z0), (*b, z1), (*a, z1), 'case')
    if top: K.pane((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1), 'case')
    for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1)): K.box(x - post, y - post, z0, x + post, y + post, z1, rim, skip='du', dens=5)
    for a, b, c, d in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)):
        for z in (z0, z1): K.box(a - post, b - post, z - post, c + post, d + post, z + post, rim, dens=5)

def tall(K, x, y, z, w=2.0, d=1.4, face='s', h=2.72, zone=None, panel=True):
    """the high case of the pictures: dark bronze foot, a dark back, glass all round, light from its roof. Gives (x, y, z, turn) of its floor"""
    old = K.zone; K.zone = (zone or old); x0, x1, y0, y1 = x - w / 2, x + w / 2, y - d / 2, y + d / 2; f = .30; b = {'s': (x0 + .02, y1 - .06, x1 - .02, y1 - .02), 'n': (x0 + .02, y0 + .02, x1 - .02, y0 + .06)}[face]
    K.box(x0 + .03, y0 + .03, z, x1 - .03, y1 - .03, z + .05, 'frame', skip='du', dens=8); K.box(x0, y0, z + .05, x1, y1, z + f, 'case', skip='', dens=12, mats={'u': 'linen', 'd': 'frame'}); K.box(x0, y0, z + h - .09, x1, y1, z + h, 'case', dens=8, mats={'d': 'panel'})
    if panel: K.box(*b[:2], z + f, *b[2:], z + h - .09, 'panel', skip='ud', dens=14)
    glassbox(K, x0 + .008, y0 + .008, x1 - .008, y1 - .008, z + f, z + h - .09, top=False, skip={'s': 'n', 'n': 's'}[face] if panel else ''); K.solid(x0, y0, z, x1, y1, z + h, 'case')
    for q in np.linspace(x0 + w * .25, x1 - w * .25, max(2, int(w // .9))): K.lamps.append(('can', q, y + (-.28 if face == 's' else .28) * d / 1.4, z + h - .1, 34)); p, i, n, _ = lathe([(0, 0), (.03, 0), (.034, -.012), (.04, -.012), (.04, .0)], 16); K.thing(p, i, 'emit', at=(q, y + (-.28 if face == 's' else .28) * d / 1.4, z + h - .092))
    K.zone = old; return x, y, z + f, 0 if face == 's' else math.pi

def table(K, x, y, z, w=3.0, d=1.4, h=.92, g=.46, mat='stone', zone=None, bed='green'):
    """the low case: a block of the same stone as the building, a glass box on it, its things on dark cloth"""
    old = K.zone; K.zone = (zone or old); x0, x1, y0, y1 = x - w / 2, x + w / 2, y - d / 2, y + d / 2
    K.box(x0 + .04, y0 + .04, z, x1 - .04, y1 - .04, z + .06, 'frame', skip='du', dens=8); K.box(x0, y0, z + .06, x1, y1, z + h, mat, dens=16, mats={'u': 'velvet'}); glassbox(K, x0 + .02, y0 + .02, x1 - .02, y1 - .02, z + h, z + h + g, rim='brass'); K.solid(x0, y0, z, x1, y1, z + h + g, 'case')
    for q in np.linspace(x0 + .4, x1 - .4, max(2, int(w // .8))): K.lamps.append(('case', q, y, z + h + g - .02, 2.2))
    K.zone = old; return z + h + .001

def tray(K, x, y, z, w, d, mat='linen'): K.box(x - w / 2, y - d / 2, z, x + w / 2, y + d / 2, z + .012, mat, skip='d', dens=14)

# ------------------------------------------------------------------------------------------------ seats, tables, plants, books
def glb(name):
    """an open model (CC0): points, normals, place in its picture, triangles; up is z, in units of its own"""
    if name in C: return C[name]
    import struct
    b = open(f'{CC0}/{name}.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); D = b[28 + n:]; out = []
    def acc(k): a = j['accessors'][k]; v = j['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride'); w = np.dtype(t).itemsize * c; raw = np.frombuffer(D, t, a['count'] * c, o).reshape(-1, c) if not s or s == w else np.stack([np.frombuffer(D, t, c, o + i * s) for i in range(a['count'])]); return raw.astype(float) / (1 if t in ('<f4', '<u4') or not a.get('normalized') else np.iinfo(np.dtype(t)).max) if t != '<u4' else raw
    for m in j['meshes']:
        for p in m['primitives']: A = p['attributes']; out.append((acc(A['POSITION']), acc(A['NORMAL']), acc(A['TEXCOORD_0'])[:, :2], acc(p['indices']).astype(int).reshape(-1, 3), p.get('material', 0)))
    C[name] = out; return out

def seat(K, name, pic, x, y, z, turn, h, solid=None, kind='chair'):
    L = glb(name); lo, hi = np.min([p[0].min(0) for p in L], 0), np.max([p[0].max(0) for p in L], 0); s = h / (hi[1] - lo[1])
    for P, N, UV, T, m in L: K.thing(plan((P - ((lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2)) * s), T, 'seat', plan(N), into(UV % 1.0000001, pic), at=(x, y, z), turn=turn)
    w, d = (hi[0] - lo[0]) * s / 2, (hi[2] - lo[2]) * s / 2; c, q = abs(math.cos(turn)), abs(math.sin(turn)); K.solid(x - w * c - d * q, y - w * q - d * c, z, x + w * c + d * q, y + w * q + d * c, z + h, kind)

def leafblade(L, w, droop, seed=0, n=9, fold_=.25):
    """one long leaf: along x, bending down by its weight"""
    t = np.linspace(0, 1, n); P, I, UV = [], [], []
    for k, q in enumerate(t):
        b = w * math.sin(math.pi * min(1, q * .92 + .08)) ** .7 * (1 - q * .25); a = droop * q; x = L * (math.sin(a) / a if a > 1e-3 else 1) * q; zz = -L * q * (1 - math.cos(a)) / max(a, 1e-3) if a > 1e-3 else 0; P += [(x, -b, zz + b * fold_), (x, 0, zz), (x, b, zz + b * fold_)]; UV += [(0, q), (.5, q), (1, q)]
    for k in range(n - 1): a = k * 3; I += [(a, a + 3, a + 4), (a, a + 4, a + 1), (a + 1, a + 4, a + 5), (a + 1, a + 5, a + 2)]
    return np.array(P), np.array(I), np.array(UV)

def turned(P, az, el, at=(0, 0, 0)): c, s = math.cos(el), math.sin(el); P = np.stack([P[:, 0] * c - P[:, 2] * s, P[:, 1], P[:, 0] * s + P[:, 2] * c], 1); c, s = math.cos(az), math.sin(az); return np.stack([P[:, 0] * c - P[:, 1] * s, P[:, 0] * s + P[:, 1] * c, P[:, 2]], 1) + at

def palm(K, x, y, z, h=2.2, fronds=9, seed=1, L=1.15):
    """a palm in a pot (kentia): slim stems, each with its leaf of many narrow leaflets that bend over"""
    r = np.random.default_rng(seed)
    for k in range(fronds):
        az = k * 2.4 + r.uniform(-.2, .2); el = r.uniform(.95, 1.35) if k > 2 else 1.45; st = h * r.uniform(.45, .62); top = np.array((math.cos(az) * st * math.cos(el), math.sin(az) * st * math.cos(el), st)); l = L * r.uniform(.8, 1.1) * h / 2.2; m = 17; rib = []
        for i in range(m): t = i / (m - 1); e = el - t * r.uniform(1.25, 1.5); rib.append((rib[-1] if rib else top) + (0 if not i else l / (m - 1)) * np.array((math.cos(az) * math.cos(e), math.sin(az) * math.cos(e), math.sin(e))))
        p, i, n = tube([(0, 0, 0), top * (.6, .6, .5), top] + rib[1:], np.r_[.012, .010, .008, np.linspace(.007, .002, m - 1)], 5); K.thing(p, i, 'leaf', n, into(fold(p[:, :2] * 3), 'leaf2'), at=(x, y, z))
        for i in range(1, m):
            for s in (-1, 1): q = .30 * l * math.sin(math.pi * (i / m * .85 + .12)) * r.uniform(.9, 1.1) + .05; P, I, UV = leafblade(q, .016 * h / 2.2 * 1.4, r.uniform(.5, 1.1), n=5); P = turned(P, az + s * (1.05 - i / m * .45), r.uniform(-.05, .3), rib[i]); K.thing(P, I, 'leaf', None, into(UV, 'leaf' if (k + i) % 3 else 'leaf2'), at=(x, y, z))

def bush(K, x, y, z, r0=.45, n=26, seed=1, red=False, w=.028):
    """strap leaves from one heart: an agave or, with red in the middle, a bromeliad"""
    r = np.random.default_rng(seed)
    for k in range(n): t = k / n; P, I, UV = leafblade(r0 * r.uniform(.75, 1.1) * (1 - t * .35), w * r.uniform(.8, 1.2), r.uniform(.4, 1.3) * (1 - t * .6), n=7, fold_=.5); K.thing(turned(P, k * 2.4, .45 + t * .95), I, 'leaf', None, into(UV, 'red' if red and t > .62 else ('leaf' if k % 2 else 'leaf2')), at=(x, y, z))

def stonepot(K, x, y, z, r=.34, h=.62, kind='planter'):
    P, I, N, _ = lathe([(0, 0), (r * .72, 0), (r * .78, .02), (r * .95, h * .45), (r, h * .85), (r * 1.03, h * .9), (r * 1.03, h), (r * .93, h), (r * .92, h - .06), (0, h - .06)], 36); K.thing(P, I, 'pots', N, at=(x, y, z)); P, I, N, _ = lathe([(0, 0), (r * .92, 0)], 24); K.thing(P, I, 'soil', np.tile((0, 0, 1.), (len(P), 1)), at=(x, y, z + h - .055)); K.solid(x - r, y - r, z, x + r, y + r, z + h, kind)

def shelves(K, axis, a0, a1, b, depth, z, h, face, seed=1, rows=7, full=.93, bays=None, gap=None, things=True):
    """a wall of books. axis 'y': along y, its back at x=b; face +1 or -1: to which side it is open. Every book is its own, a few lie or lean"""
    r = np.random.default_rng(seed); n = bays or max(1, round((a1 - a0) / .95)); w = (a1 - a0) / n; t = .028; N = BOX.get('books', 0)
    def W(u0, u1, v0, v1, z0, z1, mat='walnut', skip='', dens=9):       # u along the wall, v out from its back
        v0, v1 = b + face * v0, b + face * v1; K.box(*((v0, u0, z0, v1, u1, z1) if axis == 'y' else (u0, v0, z0, u1, v1, z1)), mat, skip=skip, dens=dens)
    W(a0, a1, 0, .012, z, z + h, 'panel', dens=10); W(a0, a1, .012, depth, z + h - .06, z + h); W(a0, a1, .012, depth - .01, z, z + .10)
    K.solid(*((b, a0, z, b + face * depth, a1, z + h) if axis == 'y' else (a0, b, z, a1, b + face * depth, z + h)), 'shelf'); hh = (h - .16) / rows
    for i in range(n + 1): W(a0 + i * w - t / 2, a0 + i * w + t / 2, .012, depth, z + .10, z + h - .06, skip='ud')
    for i in range(n):
        for j in range(rows):
            u0, u1, zz = a0 + i * w + t / 2, a0 + (i + 1) * w - t / 2, z + .10 + j * hh
            if j: W(u0, u1, .012, depth - .005, zz - .022, zz)
            if not N: continue
            u = u0 + .006; end = u1 - .006 - (r.uniform(.05, .30) if r.random() < .45 else 0)
            if things and r.random() < .06: pot(K, *((b + face * depth * .55, (u0 + u1) / 2) if axis == 'y' else ((u0 + u1) / 2, b + face * depth * .55)), zz, hh * .72, int(r.integers(3)), seed=int(r.integers(99))); continue
            while u < end:
                k = int(r.integers(N)); bw = BOX[f'book{k}w'] / 1000 * r.uniform(1.0, 1.25); bh = min(hh - .05, r.uniform(.60, .93) * (hh - .03)); bd = r.uniform(.60, .80) * depth
                if u + bw > end: break
                q = box(f'book{k}'); pp = box('paper'); P, I, Nn, UV = boxmesh(0, 0, 0, bw, bd, bh, (q[0], q[3], q[2], q[1]))
                # its back looks out of the shelf
                P = np.array(P); Nn = np.array(Nn, float); o = depth - r.uniform(.02, .045)
                if axis == 'y': P = np.stack([b + face * (o - P[:, 1]), u + (P[:, 0] if face > 0 else bw - P[:, 0]), zz + P[:, 2]], 1); Nn = np.stack([-face * Nn[:, 1], Nn[:, 0] * face, Nn[:, 2]], 1)
                else: P = np.stack([u + (bw - P[:, 0] if face > 0 else P[:, 0]), b + face * (o - P[:, 1]), zz + P[:, 2]], 1); Nn = np.stack([-face * Nn[:, 0], -face * Nn[:, 1], Nn[:, 2]], 1)
                I = [i2 for k2, i2 in enumerate(I) if k2 // 2 in (0, 2, 3, 4)]; K.thing(P, I, 'books', Nn, UV); u += bw + .0008

def bench(K, x0, y0, x1, y1, z, h=.45): K.box(x0, y0, z + h - .10, x1, y1, z + h, 'stone', dens=16); K.box(x0 + .14, y0 + .1, z, x0 + .30, y1 - .1, z + h - .1, 'stone', skip='ud', dens=12); K.box(x1 - .30, y0 + .1, z, x1 - .14, y1 - .1, z + h - .1, 'stone', skip='ud', dens=12); K.solid(x0, y0, z, x1, y1, z + h, 'bench')

def desk(K, x0, y0, x1, y1, z, key, h=1.08):
    """a counter: dark wood in a stone slab, lower at one end for a wheelchair"""
    low = x1 - 1.1; K.box(x0, y0, z + .08, low, y1, z + h - .05, 'walnut', skip='ud', dens=12); K.box(x0 - .05, y0 - .06, z + h - .05, low + .02, y1 + .03, z + h, 'stone', dens=16); K.box(low, y0, z + .08, x1, y1, z + .74, 'walnut', skip='ud', dens=12); K.box(low, y0 - .06, z + .74, x1 + .05, y1 + .03, z + .79, 'stone', dens=16); K.box(x0 + .05, y0 + .05, z, x1 - .05, y1 - .05, z + .08, 'frame', skip='ud', dens=8); K.solid(x0 - .05, y0 - .06, z, x1 + .05, y1 + .03, z + h, 'desk')
    b = box('word-' + key); w, hh = .86, .215
    for s, yy in ((1, y0 - .065), (-1, y1 + .035)):
        c = (x0 + low) / 2; e = s * w / 2; K.quad((c - e, yy, z + .68), (c + e, yy, z + .68), (c + e, yy, z + .68 + hh), (c - e, yy, z + .68 + hh), 'signs', 30, [(b[0], b[3]), (b[2], b[3]), (b[2], b[1]), (b[0], b[1])])
    for x in (x0 + 1.0, x0 + 2.6): K.box(x, y0 + .35, z + h, x + .22, y0 + .55, z + h + .012, 'frame', dens=8); K.box(x - .15, y0 + .44, z + h + .09, x + .37, y0 + .462, z + h + .42, 'frame', dens=8); K.box(x + .1, y0 + .44, z + h, x + .13, y0 + .46, z + h + .12, 'frame', dens=6)

def words(K, text, x, y, z, size, turn=0.0, mat='ink', face='inter-latin-600-normal', deep=.004, mid=True, space=0.0):
    import letters; P, I, N, w = letters.words(text, face, size, space, deep, 4 if size < .2 else 6, mid); K.thing(P, I, mat, N, at=(x, y, z), turn=turn); return w

# ------------------------------------------------------------------------------------------------ where everything stands
def porch(K):
    K.zone = 'name'; n = K.places['name']; words(K, n['text'], n['x'], n['y'] - .012, n['z'], n['size'] * 1.28, 0, 'letter', 'cinzel-latin-600-normal', .035, space=.13)
    for x in (n['x'],): pass
    K.zone = 'porchplants'
    for i, x in enumerate((18.62, 24, 29.38)): bush(K, x, -5.38, 6.54, .55, 30, i + 3, red=i == 1, w=.036)
    # the steel bars on the two leaves that slide: the game moves them
    d = K.places['doors']
    for s, k in ((-1, 'leafL'), (1, 'leafR')):
        K.zone = k; x = d['x'] + s * .13; z = d['z']
        for yy in (d['y'] - .075, d['y'] + .035): p, i, n2 = tube([(x, yy, z + .75), (x, yy, z + 2.15)], .019, 14); K.thing(p, i, 'steel', n2); K.thing(*(lambda q: (q[0], q[1], 'steel', q[2]))(ballmesh(.019, 10)), at=(x, yy, z + .75)); K.thing(*(lambda q: (q[0], q[1], 'steel', q[2]))(ballmesh(.019, 10)), at=(x, yy, z + 2.15))
        for q in (.95, 1.95): p, i, n2 = tube([(x, d['y'] - .075, z + q), (x, d['y'] + .035, z + q)], .009, 8); K.thing(p, i, 'steel', n2)
        a, b = (d['x'] - d['w'], d['x']) if s < 0 else (d['x'], d['x'] + d['w']); K.box(a + .01, d['y'] - .05, z + .012, b - .01, d['y'] - .01, z + .09, 'rail', dens=8)

def hall(K):
    K.zone = 'G'; z = 0
    # the two dresses, side by side, straight before whoever comes in
    x, y, f, t = tall(K, 24, 12.9, z, 2.4, 1.8, 's', zone='G:two'); K.zone = 'G:two'; form(K, x - .56, y + .05, f, .10, 'aulinai'); form(K, x + .56, y + .05, f, -.10, 'lisuna'); plate(K, x, y - .62, f, 0, 'dresses', .40)
    for i, (cx, cy, face, what, key, tt) in enumerate(((15, 12.7, 's', 'palm', 'palm', .15), (33, 13.7, 's', 'hide', 'hide', -.15), (18, 16.7, 'n', 'hide', 'hide', .1), (29, 18.7, 'n', 'palm', 'palm', -.1), (15, 20.6, 'n', 'lisuna', 'hide', .1))):
        zn = f'G:form{i}'; x, y, f, t = tall(K, cx, cy, z, face=face, zone=zn); K.zone = zn; form(K, x, y + (.05 if face == 's' else -.05), f, t + tt, what); s = -1 if face == 's' else 1; plate(K, x - s * .62, y + s * .48, f, t, key, .30)
    # the bone piece, by itself in the middle of the long case; ornaments on both sides
    K.zone = 'G:bone'; top = table(K, 23, 20.6, z, 4.0, 1.4, zone='G:bone'); tray(K, 23, 20.6, top, .62, .50, 'linen'); amulet(K, 23, 20.6, top + .012); plate(K, 23, 20.06, top, 0, 'amulet', .30)
    for i, (dx, m, pd) in enumerate(((-1.55, ('bead', 'bone', 'bead'), 'drop'), (-1.0, ('shell', 'shell', 'cord'), 'mark'), (1.0, ('bone', 'bead', 'shell'), 'drop'), (1.55, ('bead', 'bead', 'gold'), 'mark'))): necklace(K, 23 + dx, 20.72, top, .12 * (-1 if dx < 0 else 1), 1.0, m, pd)
    for dx in (-1.28, 1.28): plate(K, 23 + dx, 20.1, top, 0, 'beads', .24)
    K.places['bone'] = dict(x=23, y=20.6, z=top + .02)
    # two small cups
    K.zone = 'G:cups'; top = table(K, 30.5, 11, z, 3.0, 1.0, zone='G:cups'); tray(K, 30.5, 11.05, top, .5, .34); cup(K, 30.43, 11.06, top + .012, 1.0, 2); cup(K, 30.58, 11.02, top + .012, .96, 5); plate(K, 30.5, 10.62, top, 0, 'cups', .28)
    for dx, k in ((-1.0, 1), (1.0, 2)): pot(K, 30.5 + dx, 11.08, top, .26, k, 'clayb' if k == 1 else 'clay', 7 + k); plate(K, 30.5 + dx, 10.62, top, 0, 'pot', .22)
    # the large pots on their stones, and the carved rock, in the gallery towards the sea
    for i, (px, py, k, pic) in enumerate(((20.6, 4.4, 0, 'clayb'), (33.4, 4.4, 2, 'clay'), (34.2, 21.2, 1, 'clay'))):
        zn = f'G:pot{i}'; K.zone = zn; K.box(px - .5, py - .5, z, px + .5, py + .5, .78, 'stone', dens=16); glassbox(K, px - .46, py - .46, px + .46, py + .46, .78, 1.72, rim='brass'); K.solid(px - .5, py - .5, 0, px + .5, py + .5, 1.72, 'case'); pot(K, px, py + .03, .781, .56, k, pic, 20 + i); plate(K, px, py - .38, .781, 0, 'pot', .24); K.lamps.append(('case', px, py, 1.68, 3))
    K.zone = 'G:rock'; K.box(26.1, 3.5, 0, 27.9, 4.9, .55, 'stone', dens=16); K.solid(26.1, 3.5, 0, 27.9, 4.9, .55, 'case'); rock(K, 27, 4.2, .55, (1.05, .82, 2.15), 12, .3, amp=.13, n=110, carve=.085); K.solid(26.5, 3.8, .55, 27.5, 4.6, 2.6, 'stone'); K.quad((26.7, 3.493, .24), (27.3, 3.493, .24), (27.3, 3.493, .46), (26.7, 3.493, .46), 'signs', 40, [(box('sign-rock')[0], box('sign-rock')[3] - .0), (box('sign-rock')[2], box('sign-rock')[3]), (box('sign-rock')[2], box('sign-rock')[1]), (box('sign-rock')[0], box('sign-rock')[1])])
    # desks, seats, plants
    K.zone = 'G:desks'; desk(K, 14, 27, 20, 28.2, 0, 'tickets'); desk(K, 28, 27, 34, 28.2, 0, 'security'); bench(K, 41, 27, 45, 28, 0)
    K.zone = 'G:seats'
    for x, y, t in ((38.3, 2.1, 1.1), (38.4, 3.9, 2.0), (40.6, 2.0, -1.0), (40.6, 3.9, -2.1), (43.2, 2.1, 1.1), (43.3, 3.9, 2.0), (45.5, 2.0, -1.0), (45.5, 3.9, -2.1)): seat(K, 'chair.lounge-midcentury', 'chair', x, y, 0, t, .82)
    for x in (39.45, 44.4): seat(K, 'table.coffee-round', 'coffee', x, 3.0, 0, .3, .42, kind='table')
    for i, (x, y, k) in enumerate(((36.9, .95, 0), (47.1, 6.6, 0), (17.2, 1.2, 0), (34.9, 1.1, 1), (19.3, 1.0, 1), (12.9, 30.9, 0), (35, 30.9, 0), (21.2, 30.9, 1), (26.8, 30.9, 1), (47, 31, 0))):
        K.zone = f'G:plant{i}'; stonepot(K, x, y, 0, .36 if k else .32, .7 if k else .5)
        if k: bush(K, x, y, .66, .52, 34, i, True, .03)
        else: palm(K, x, y, .45, 2.3, 9, i + 1)
    # the words on the walls: the welcome by the city doors, and the big ones over the first room
    K.zone = 'G:words'; words(K, 'Museo Nacional de Esmaru. Bienvenidos.', 24, 27.62 + .62, 0, .01) if False else None
    zz = 6 - .72 + .22
    words(K, 'El pueblo desaparecido', 24, 24 + .0 - .0, 0, .01) if False else None

def boards(K):
    """X01.02 and X01.03, in big letters. They stand on the edge of the floor above the first room, towards whoever comes in from the porch, and by the city doors"""
    K.zone = 'L2'; e = B.VOID; y = e[3] - .125
    K.zone = 'words'
    words(K, 'EL PUEBLO DESAPARECIDO', 24, y, 12 - .50, .34, 0, 'letter', 'cinzel-latin-600-normal', .02, space=.06); words(K, 'THE VANISHED PEOPLE', 24, y, 6 - .50, .34, 0, 'letter', 'cinzel-latin-600-normal', .02, space=.06)

def amulet(K, x, y, z, turn=.25):
    """her father's bone piece: a flat piece of bone, rounded by years of fingers, his mark cut in it, on its old cord"""
    P, I, N = ballmesh(1, 28); P = np.sign(P) * np.abs(P) ** (.8, .8, .9) * (.019, .026, .0042); P[:, 1] += .004 * (P[:, 0] / .019) ** 2; K.thing(P, I, 'things', None, into(fold(np.stack([P[:, 0] * 9, P[:, 1] * 9], 1)), 'bone'), at=(x, y, z + .004), turn=turn)
    mark(K, x, y, z + .0078, .0125, turn, 'cord', True, .0008, ring=False); t = np.linspace(0, 1, 60); L = [(.004 + math.sin(q * 6.0) * .075 * (1 - .2 * q) + .02 * math.sin(q * 15), .026 + .105 * math.sin(q * math.pi) * (.7 + .3 * math.cos(q * 9)), .0025) for q in t]; p, i, n = tube(L, .0014, 6); K.thing(p, i, 'things', n, one('cord', len(p)), at=(x, y, z), turn=turn)

def upper(K):
    # her father's cape: on the balcony she comes in by, seen through the doors from the porch
    z = 6; x, y, f, t = tall(K, 20.9, 4.6, z, 1.9, 1.4, 's', zone='L1:cape'); K.zone = 'L1:cape'; cape(K, x, y + .04, f, .12); plate(K, x + .58, y - .48, f, 0, 'cape', .34)
    for lv, z in (('L1', 6), ('L2', 12)):
        for i, (cx, cy, w, d) in enumerate(((20.5, 27.7, 3, 1.4), (30.5, 27.7, 3, 1.4), (43, 27.5, 4, 1))):
            zn = f'{lv}:t{i}'; K.zone = zn; top = table(K, cx, cy, z, w, d, zone=zn); k = (0 if lv == 'L1' else 3) + i
            if k == 0:
                rock(K, cx, cy + .05, top, (.46, .36, .34), 31, .4, amp=.12, n=64); mark(K, cx - .02, cy - .145, top + .17, .05, .1, 'bark', thick=.002); plate(K, cx + .5, cy - .5, top, 0, 'stone', .28)
            elif k in (1, 5):
                for j in range(3): tray(K, cx - .85 + j * .85, cy, top, .62, .62); [awl(K, cx - .85 + j * .85 + (q % 2 - .5) * .26, cy - .22 + q * .085, top + .012, .1 * math.sin(q * 3 + j), .10 + .05 * ((q * 7 + j) % 3), (q + j) % 3) for q in range(6)]
                plate(K, cx, cy - .6, top, 0, 'tools', .26)
            elif k == 2:
                necklace(K, cx, cy + .05, top, 0, .46, ('bead', 'shell', 'bead'), 'drop'); plate(K, cx, cy - .34, top, 0, 'child', .24)
                for dx in (-1.3, 1.3): necklace(K, cx + dx, cy + .06, top, 0, 1, ('bone', 'bone', 'bead'), 'mark')
            elif k == 3: [pot(K, cx - 1 + j, cy + .05, top, .24 + .05 * (j % 2), j % 3, ('clay', 'clayb')[j % 2], 40 + j) for j in range(3)]; plate(K, cx, cy - .56, top, 0, 'pot', .24)
            elif k == 4: [necklace(K, cx - 1 + j, cy + .05, top, 0, 1, (('bead', 'bone', 'bead'), ('shell', 'cord', 'shell'), ('bone', 'bead', 'gold'))[j], ('drop', 'mark', 'drop')[j]) for j in range(3)]; plate(K, cx, cy - .56, top, 0, 'beads', .24)

def reading(K):
    """the only room without a window. Books from the floor to above a hand's reach on the long wall and on the south wall; the secret door is the middle of the south wall"""
    for lv, z in LV.items():
        K.zone = f'{lv}:books'
        if lv == 'G':
            shelves(K, 'y', 11, 21, .30, .36, z, 3.3, 1, 1, rows=8); shelves(K, 'x', .5, 3.0, 10.14, .34, z, 3.3, 1, 2, rows=8, bays=3); shelves(K, 'x', 5.0, 7.9, 10.14, .34, z, 3.3, 1, 3, rows=8, bays=3)
            K.zone = 'G:secret'; shelves(K, 'x', 3.0, 5.0, 10.14, .34, z, 3.3, 1, 4, rows=8, bays=2, things=False); K.places['bookcase'] = dict(x0=3.0, x1=5.0, y=10.14, d=.34, z=0, h=3.3); K.zone = 'G:read'
            # the long table with its lamps, chairs, and the floor scratched in a curve
            K.box(3, 17, .70, 7, 18.5, .745, 'walnut', dens=18); [K.box(a, b, 0, a + .07, b + .07, .70, 'walnut', skip='ud', dens=8) for a in (3.1, 6.83) for b in (17.1, 18.33)]; K.solid(3, 17, 0, 7, 18.5, .745, 'table')
            for x in (4.1, 5.9):
                p, i, n, _ = lathe([(0, 0), (.09, 0), (.092, .012), (.02, .022), (.012, .03), (.011, .30), (0, .30)], 20); K.thing(p, i, 'brass', n, at=(x, 17.75, .745)); p, i, n, _ = lathe([(.035, .37), (.10, .345), (.13, .28), (.126, .28), (.096, .338), (.03, .362)], 24); K.thing(p, i, 'things', n, one('green', len(p)), at=(x, 17.75, .745)); K.lamps.append(('case', x, 17.75, .745 + .27, 3.5))
            for x, y, t in ((4, 16.55, math.pi), (6, 16.55, math.pi), (4, 18.95, 0), (6, 18.95, 0)): seat(K, 'chair.arm-classic', 'armchair', x, y, 0, t, .86)
        else:
            shelves(K, 'y', 11, 21, .30, .36, z, 2.6, 1, 11 if lv == 'L1' else 21, rows=6); K.zone = f'{lv}:work'; K.box(3, 17, z + .80, 7, 18.5, z + .85, 'walnut', dens=16); [K.box(a, b, z, a + .08, b + .08, z + .80, 'walnut', skip='ud', dens=8) for a in (3.1, 6.82) for b in (17.1, 18.32)]; K.solid(3, 17, z, 7, 18.5, z + .85, 'table')

def shop(K):
    """a whole wall of necklaces with her father's mark on them, upside down, and a mirror"""
    for lv, z in LV.items():
        if lv != 'G': continue
        K.zone = 'G:shop'; b, h = 8.14, 2.7
        K.box(b, 1.0, z, b + .05, 9.0, z + h, 'panel', dens=12, skip='wd'); K.box(b + .05, 1.0, z + .0, b + .42, 9.0, z + .78, 'walnut', dens=12, skip='wd'); K.solid(b, 1, z, b + .42, 9, z + .78, 'shelf'); K.box(b + .05, 1.0, z + h - .12, b + .32, 9.0, z + h, 'walnut', dens=8, skip='w'); [K.lamps.append(('can', b + .24, 1.5 + i, z + h - .13, 16)) for i in range(8)]
        r = np.random.default_rng(3)
        for row in range(4):
            for i in range(44):
                yy = 1.25 + i * .165 + (row % 2) * .08; zz = z + 2.42 - row * .40
                if 7.35 < yy < 8.55 or yy > 8.9: continue
                p, i2, n = tube([(b + .05, yy, zz), (b + .085, yy, zz + .004)], .003, 5); K.thing(p, i2, 'steel', n); q = np.linspace(-1, 1, 9); L = [(b + .078 - .012 * abs(t), yy + t * .030 * (1 - t * t * .0) * (1 if abs(t) < .9 else .6), zz - .17 * (1 - abs(t) ** 1.6)) for t in q]; p, i2, n = tube(L, .0012, 4); K.thing(p, i2, 'things', n, one(('cord', 'green', 'bead')[int(r.integers(3))], len(p))); dd = (b + .07, yy, zz - .195); p, i2, n, _ = lathe([(0, -.0022), (.019, -.0022), (.020, 0), (.019, .0022), (0, .0022)], 18); p = np.stack([p[:, 2], p[:, 0], p[:, 1]], 1); n = np.stack([n[:, 2], n[:, 0], n[:, 1]], 1); K.thing(p, i2, 'things', n, one(('bone', 'gold', 'shell')[int(r.integers(3))], len(p)), at=dd); mark(K, dd[0] + .003, dd[1], dd[2], .014, math.pi / 2, 'cord', thick=.0009)
        K.box(b + .055, 7.45, z + .95, b + .075, 8.45, z + 2.45, 'mirror', dens=6); K.box(b + .05, 7.41, z + .91, b + .07, 8.49, z + 2.49, 'brass', dens=6); q = box('word-luck'); K.quad((b + .33, 3.2, z + 2.585), (b + .33, 4.06, z + 2.585), (b + .33, 4.06, z + 2.80), (b + .33, 3.2, z + 2.80), 'signs', 30, [(q[0], q[3]), (q[2], q[3]), (q[2], q[1]), (q[0], q[1])])
        for y0, y1 in ((3, 3.9), (6, 6.9)):
            K.box(10, y0, .86, 13.5, y1, .90, 'walnut', dens=16); K.box(10.1, y0 + .08, .06, 13.4, y1 - .08, .86, 'walnut', skip='ud', dens=12); K.box(10.16, y0 + .14, 0, 13.34, y1 - .14, .06, 'frame', skip='ud', dens=6); K.solid(10, y0, 0, 13.5, y1, .9, 'table')
            for i in range(5): necklace(K, 10.4 + i * .68, (y0 + y1) / 2 + .16, .90, .1 * (i - 2), .8, (('bead', 'bone'), ('shell', 'gold'), ('bone', 'cord'))[i % 3], 'mark')
            for i in range(7): pot(K, 10.3 + i * .48, y0 + .18, .90, .11 + .03 * (i % 3), i % 3, ('clay', 'clayb')[i % 2], 60 + i)

def relief(K):
    """the carved wall beside the stair: the sea, the mountain and the sun, as an artist of today thinks the old ones did it"""
    K.zone = 'G:relief'; n, m = 150, 76; W, H = 3.6, 1.8; u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m)); x, y = u * W, v * H; h = np.zeros_like(x); S = lambda d, w: np.clip(1 - np.abs(d) / w, 0, 1) ** .6
    for k in range(7): c = .12 + k * .085 + .05 * np.sin(x * 2.2 + k * 1.1) + .03 * np.sin(x * 5 + k); h = np.maximum(h, .030 * S(y - c, .034))
    hill = .78 + .62 * np.exp(-((x - 2.3) / .62) ** 2) + .28 * np.exp(-((x - 1.1) / .45) ** 2); h = np.maximum(h, np.where((y < hill) & (y > .74), .022 + .016 * np.sin((hill - y) * 40), 0)); d = np.hypot(x - .72, y - 1.36); h = np.maximum(h, np.where(d < .19, .035 * np.sqrt(np.clip(1 - (d / .19) ** 2, 0, 1)) + .01, 0)); a = np.arctan2(y - 1.36, x - .72); h = np.maximum(h, np.where((d > .23) & (d < .40), .024 * np.clip(np.cos(a * 14), 0, 1), 0))
    for k, px in enumerate((1.35, 1.62, 2.75, 3.05)): h = np.maximum(h, .04 * np.sqrt(np.clip(1 - ((x - px) / .07) ** 2 - ((y - .92) / .2) ** 2, 0, 1))); h = np.maximum(h, .04 * np.sqrt(np.clip(1 - ((x - px) / .05) ** 2 - ((y - 1.18) / .06) ** 2, 0, 1)))
    P0 = np.stack([x.ravel(), y.ravel(), 0 * x.ravel()], 1); h = h.ravel() + .004 * noise3(P0, 14, 4, 3); e = np.minimum(np.minimum(x, W - x), np.minimum(y, H - y)).ravel(); h = np.where(e < .05, .05, h); P = np.stack([36.85 + x.ravel(), 21.87 - .05 - h, 1.25 + y.ravel()], 1); I = []
    for j in range(m - 1): q = np.arange(n - 1) + j * n; I += list(np.stack([q, q + 1, q + n + 1], 1)) + list(np.stack([q, q + n + 1, q + n], 1))
    K.thing(P, np.array(I), 'rock'); K.box(36.85, 21.77, 1.25, 36.85 + W, 21.88, 1.25 + H, 'stone', skip='ns', dens=10); K.lamps.append(('can', 37.8, 21.2, CLEAR, 40)); K.lamps.append(('can', 39.4, 21.2, CLEAR, 40))

def exhibits(K): porch(K); hall(K); boards(K); upper(K); reading(K); shop(K); relief(K); K.zone = 'G'
if exhibits not in B.EXTRA: B.EXTRA.append(exhibits)
