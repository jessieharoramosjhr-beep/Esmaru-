"""Any style of the set (styles/), grown on Lisuna's own head, in her own dark brown. Jessie, 24 Dec 2026: "save any hairstyle,
like, even if I don't end up using it, save it, because what if I wanna reuse it? Like, what if … Lisuna", and "Keep multiple
hairstyles though, so that it could be reused with different characters". Her long hair (lisuna.py, lisuna.bin) is hers and stays
the one she wears; these are what she can be given instead: HAIRSET16 (055zzz7e) puts them on her.
  python tools/hair/lisuna_styles.py <work.npz of tools/leads/lisuna_body.py> <out folder> [style ...]          (all of them if none is named)
Writes <out>/lisuna-<style>.json and .bin (for game/characters/hair) and what the shade needs."""
import json, os, sys, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import groom, lisuna, strips
from groom import *
from people import STYLES, style

HERS = dict(root=[.0095, .0064, .0050], tip=[.0190, .0120, .0084], grey=0)                # the colour of her own hair (lisuna.py)
# what each style is told when it is she who wears it
WEARS = {'tied-back': dict(beard=False), 'loose-long': dict(beard=0), 'temple-plaits': dict(body=.70)}
LOOK = {}
FLAT = {'two-braids': .74, 'wound-knot': .86}                                                # how high the hair may stand off her head, against what the style was made for: hers is heavy and lies down
LOOSE = {'loose-long'}
NOT_HERS = {'drowned'}                                                                       # Oswin's, for one night: it is not a style
# hair that is drawn back. Its locks start higher in front of the ear than the hairline does: what grows below that is too short and fine to reach the tie
DRAWN = {'slick-braid', 'tied-back', 'two-braids', 'wound-knot', 'pinned-braid', 'tight-plait'}
HIGH = [[60, 67], [68, 75], [76, 82], [84, 85], [92, 85], [100, 82], [108, 88], [116, 104]]


class Mesh(strips.Mesh):
    """she is given more fine hair than anyone; where a style then has more points than one drawing can hold, single hairs are left out here and there"""
    def done(s, most=65000):
        over = s.k - most; hair = [i for i, w in enumerate(s.wid) if np.max(w) > 0]; out = set()
        for i in np.random.default_rng(3).permutation(hair):
            if over <= 0: break
            out.add(int(i)); over -= len(s.p[i])
        if out:
            at = np.cumsum([0] + [len(p) for p in s.p]); keep = [i for i in range(len(s.p)) if i not in out]; k = 0; I = []
            for i in keep: I.append(s.I[i] - at[i] + k); k += len(s.p[i])
            for n in ('p', 't', 'n', 'uv', 'wid', 'lock', 'along', 'kind', 'layer', 'half'): setattr(s, n, [getattr(s, n)[i] for i in keep])
            s.I, s.k = I, k; print('   single hairs left out:', len(out), 'of', len(hair))
        return super().done()


class Lisuna(Person):
    """her head, neck, shoulders and dress, with everything a style asks of a Person (groom.py). Her working file is laid out in its own way: no
    head count, joints or skull in it; those are in game/characters/lisuna/lead.json"""
    def __init__(s, work, name):
        z = np.load(work, allow_pickle=True); J = s.J = json.load(open(lisuna.ROOT + 'game/characters/lisuna/lead.json')); s.slug, s.name, s.age = 'lisuna-' + name, 'Lisuna', 18
        s.O = np.array(J['origins'], float); s.H = lisuna.head(work); s.H.body = None; s.K = s.H.K; s.C = s.H.C; s.headH = s.K * .1992; s.o = s.O[2] * FLIP
        P, N, I, part = z['P'], z['N'], z['I'], z['part']; face = I[(part[I] == 0).all(1)]; s.skull = P[face]; s.lie = P[I[np.isin(part[I], [0, 1]).all(1)]]
        s.shade, s.W, s.Q = (P, N), z['W'], P; s.face = dict(P=P, N=N, I=face, jaw=z['F'].reshape(-1, 6, 3)[:, list(z['names']).index('jaw')], at=P); s.jaw = None      # her face is the one every face is made on (tools/people)
        s.F = Fall(s.H); s.M, s.far, s.G, s.rng, s.loose = Mesh(), Mesh(), [], np.random.default_rng(sum(map(ord, name))), {}; s.dim, s.flat = {}, FLAT.get(name, 1.)
        true = s.H.line.copy(); s.edge = lambda az: np.interp(np.abs(az) / DEG, true[:, 0], true[:, 1]) * DEG
        if name in DRAWN: a = np.arange(181.); s.H.line = np.stack([a, np.minimum(np.interp(a, true[:, 0], true[:, 1]), np.interp(a, *np.array(HIGH).T, left=200, right=200)) - np.interp(a, [0, 55, 72, 100, 130, 180], [3., 2.5, 1., .5, 1.5, 2.])], 1)

    def root(s, x, reach=.012):
        """a lock grows out of the skin: carry its first centimetre down to it"""
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; m = max(int((L < reach).sum()), 1); _, n, h = s.H.lift(x[:m], 0.); y = x.copy()
        if h[0] < .008: y[:m] -= n * ((h - .0003) * (1 - S(0, reach, L[:m])))[:, None]
        return y

    def lock(s, x, width, col, rows=20, across=5, near=True, far=True, **k):
        """near the hairline no lock starts as a slab: it leaves the skin as a few hairs, and is itself a finger's breadth on"""
        v = x[0] - s.C; r = np.linalg.norm(v); az, th = angles(v[None]); behind = float((s.edge(az) - th)[0]) / DEG
        if -.004 < r - s.H.rad(v[None] / r)[0] < .007 and -4 < behind < 18 and k.get('v', (0,))[0] < .02:
            f = float(S(18, 7, behind)); x = s.root(x); width = (width[0] * (1 - .72 * f), width[1], width[2])
            if col == 4: col = int(s.rng.integers(2))        # that part of the picture is the middle of a lock: it has no roots
        return super().lock(x, width, col, rows, across, near, far, **k)


def cut(x, L):
    """the first L metres of a curve"""
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; L = min(L, s[-1]); t = np.linspace(0, L, 14); return np.stack([np.interp(t, s, x[:, c]) for c in range(3)], 1)


# ---------- the tools a style works with, finer where it is her: she is seen from closer, and longer, than anyone ----------
def soft_line(P, o, paths, n=170, span=100, inside=(-.6, 1.3), seed=41):
    """where her hair begins, hair by hair: hardly any at the edge, more with every millimetre behind it, until they lie over the roots of the locks"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); a = np.arange(-span, span + 1.) * DEG; deep = (P.edge(a) - H.hairline(a)) / DEG + 7.2; n = span * 8; az = r.choice(a, n, p=deep / deep.sum()) + r.uniform(-.5, .5, n) * DEG; e = -.7 + (np.interp(az, a, deep) + .7) * r.random(n) ** .95; th = P.edge(az) - e * DEG; low = (th > 84 * DEG) & (np.abs(az) < 104 * DEG); az, th = az[~low], th[~low]
    for x in paths(direction(az, th)): wire(P.M, P.root(cut(x, r.uniform(.020, .046) * K)), r.uniform(.000030, .000050), 4, H=H, layer=8)


def fall(P, az, th, L, guide=None, first=(0, .3, .6), w=(.0035, .0075, .0018), hairs=9, wide=.0045, strips=1, rows=20, **k):
    """a strand come loose, as hairs that keep company and not as a ribbon: half the width in locks, twice the single hairs"""
    return groom.fall(P, az, th, L, guide, first, w=(w[0] * .35, w[1] * .55, w[2] * .5), hairs=int(hairs * 1.6) + 3, wide=wide * 1.1, strips=strips, rows=max(int(rows * .8), 11), **k)


def pull(P, o, roots, gathers, *a, **k):
    """and at the nape it lies down: her neck starts close under her hair, and what grows there is short on its way to the tie"""
    out = groom.pull(P, dict(o, thick=o['thick'] * [1, P.flat]) if P.flat != 1 else o, roots, gathers, *a, **k); X = out[0]
    for i, x in enumerate(X):
        v = x - P.C; m = np.linalg.norm(v, axis=1); u = v / m[:, None]; az, th = angles(u); low = S(98, 118, np.abs(az) / DEG); r = P.H.rad(u); off = m - r; to = np.arccos(np.clip(np.max(u @ np.asarray(gathers).T, 1), -1, 1)) / DEG
        free = .0013 + .34 * P.K * .1 * np.maximum(P.edge(az) - th, 0) * 1.25 + .012 * S(22, 6, to); X[i] = P.C + u * (r + mix(off, np.minimum(off, free), low))[:, None]
    return out


def braid(M, H, x, W, out, *a, **k): return groom.braid(M, H, x, W, out, *a, **{**k, 'rows': min(k.get('rows', 96), 112)})


def edge_hairs(P, o, n=420, long=(.006, .020), back=.35, span=180, half=(.000014, .000026)):
    line, P.H.line = P.H.line, np.array([[a, P.edge(a * DEG) / DEG] for a in range(181)])
    try: groom.edge_hairs(P, o, int(n * 1.25), long, back, span, half)
    finally: P.H.line = line
    if P.slug[7:] in DRAWN: sideburns(P)


def sideburns(P, n=230, seed=43):
    """the short fine hair before the ear, that no tie reaches: it lies on the skin, back and down, and thins out toward the face"""
    H, K, r = P.H, P.K, np.random.default_rng(seed)
    for sd in (-1, 1):
        az = r.uniform(60, 96, n); lo = H.hairline(az * DEG) / DEG - 4; hi = P.edge(az * DEG) / DEG + .6 + 1.6 * value_noise(az / 5 + 11 * sd, seed); u = r.random(n) ** 1.55; p = H.on_scalp(direction(sd * az * DEG, (lo + (hi - lo) * u) * DEG)); _, nn, h = H.lift(p, 0.); p = p - nn * (h - .0002)[:, None]; l0 = P.M.nl
        for i in range(n):
            f = S(68, 92, az[i]); v = unit(np.array([sd * .1, -.16 - .55 * f, -1.]) + r.normal(0, .13, 3)); L = K * r.uniform(.014, .030) * (1 - .55 * u[i]); q = [p[i]]; m = 6; top = r.uniform(.3, 1)
            for j in range(1, m): e = q[-1] + v * L / (m - 1); _, nx, hx = H.lift(e[None], 0.); q.append(e - nx[0] * (hx[0] - .0004 - .0011 * np.sin(np.pi * j / m) * top)); v = unit(v + np.array([0, -.05, -.02]))
            wire(P.M, np.array(q), r.uniform(.000018, .000034) * (1 - .3 * u[i]), 5, H=H, layer=9)
        P.dim.update({l: .5 for l in range(l0, P.M.nl)})


def lay(P, x, off, start=.12):
    """a braid hangs from the farthest thing it has to clear, down her own back or chest, whoever's body its way was drawn for"""
    y = x.copy(); sg = 1. if y[-1, 2] > 0 else -1.; body = P.F.f if sg > 0 else P.F.b; k = int(np.argmax(y[:, 1] < P.o[1] - .045)) or len(y); step = np.linalg.norm(np.diff(y, axis=0), axis=1); lim = P.F.at(body, y) * sg + off; z0, y0 = y[k - 1, 2] * sg, y[k - 1, 1]
    if k < len(y):
        crest = k + int(np.argmax(lim[k:] - np.maximum(0, y[k, 1] - y[k:, 1]) * .25)); z = y[:, 2] * sg
        for i in range(k, len(y)): z[i] = max(lim[i], z0 + (lim[crest] - z0) * S(0, 1, (y0 - y[i, 1]) / max(y0 - y[crest, 1], .01))) if i <= crest else max(lim[i], z[i - 1] - .10 * step[i - 1])
        y[:, 2] = z * sg; y[k:-1] = gaussian_filter1d(y, 1.5, axis=0, mode='nearest')[k:-1]
    return groom.lay(P, y, off, start)


TORSO = [[1, -.05, 1.20, .035, .05, 1.20, .035, .105], [1, -.05, 1.27, .030, .05, 1.27, .030, .075], [1, -.05, 1.09, .028, .05, 1.09, .028, .10]]; BACK = [[1, -.05, 1.24, -.05, .05, 1.24, -.05, .105], [1, -.04, 1.34, -.045, .04, 1.34, -.045, .062], [1, -.05, 1.11, -.03, .05, 1.11, -.03, .10]]; SIDES = [[2, 0, 1.41, -.03, 0, 1.36, -.03, .062], [1, -.14, 1.31, -.03, -.14, 1.31, -.03, .072], [1, .14, 1.31, -.03, .14, 1.31, -.03, .072]]       # her chest, back, neck and shoulders


def rests(P, path, nrm, bit, off, heights, R=.055):
    """what a braid lies on: the few places it touches when she stands still, and, for when she turns her head and it slides across her, the whole chest or back"""
    fore = path[np.argmin(np.abs(path[:, 1] - 1.22)), 2] > 0; out = groom.rests(P, path, nrm, bit, off, heights, R)
    for b, ax, ay, az, bx, by, bz, rad in (TORSO if fore else BACK) + SIDES: out.append([b, -ax, ay, -az, -bx, by, -bz, round(rad + off, 4), 1 << bit, .03])
    return out


def write(P, out, look, hold=1, coll=None, nb=None, **pic):
    """long hair left loose rests on her as her own does: on the same few rounds of chest, back and shoulders (lisuna.py), and not on what a braid would touch"""
    if P.slug[7:] in LOOSE:
        G = (np.array(P.G) * FLIP); mask = lambda t: sum(1 << i for i in range(1, len(G)) if t(G[i][-1, 2])); front, back = mask(lambda z: z < 0), mask(lambda z: z >= 0)
        coll = [[*c[:8], {62: back, 65: front}.get(c[8], front | back)] for c in lisuna.COLL] + [[1, sd * .05, 1.35, .02, sd * .14, 1.32, .01, .062, front | back] for sd in (-1, 1)]       # and the slope from her neck to her shoulder: straight hair lies on it
    return groom.write(P, out, look, hold, coll, nb, **pic)


def openness(P):
    """as strips.py has it, but the finest hairs, which lie in the open and would each shine by themselves, are lit as the rest of her hair is"""
    base = strips.openness
    def f(M, *a, **k):
        r = base(M, *a, **k); oc = r[0] if isinstance(r, tuple) else r
        if M is P.M and P.dim: t = np.ones(M.nl); t[list(P.dim)] = list(P.dim.values()); oc *= t[M.L]
        return r
    return f


def grow(work, out, name):
    P = Lisuna(work, name); P.out = out; g = style(name); g.__globals__.update(soft_line=soft_line, edge_hairs=edge_hairs, rests=rests, fall=fall, pull=pull, lay=lay, braid=braid, write=write); was, groom.openness = groom.openness, openness(P)
    try: g(P, {**HERS, **LOOK.get(name, {})}, **WEARS.get(name, {}))
    finally: groom.openness = was
    return P


if __name__ == '__main__':
    work, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
    for k in sys.argv[3:] or [s for s in STYLES if s not in NOT_HERS]: t = time.time(); grow(work, out, k); print(k, round(time.time() - t, 1), 's')
