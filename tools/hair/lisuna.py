"""Lisuna's hair: long, dark, heavy waves, parted above her left eye, close to the top of her head, down both sides of her
face and over the front of her shoulders, longer down her back.
From docs/concepts/lisuna/portrait.png, Jessie's words of 23 Dec 2026 ("her hair is long, it should frame her face a lot
better and be a litter flatter in the top") and the Reference Art Brief ("It lies close to the top of her head, parts, and
falls down both sides of her face and over her shoulders").
  python tools/hair/lisuna.py <work.npz of tools/leads/lisuna_body.py> <out folder>"""
import os, sys, json, time
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); ROOT = os.path.normpath(HERE + '/../..') + '/'
from drape import *
from strips import *

LINE = [[0, 50], [12, 49.5], [25, 50], [38, 53], [50, 59], [60, 67], [68, 78], [76, 92], [84, 99], [92, 95], [100, 84], [108, 90], [116, 106], [124, 120], [145, 136], [180, 141]]   # hairline, by angle from the face
PART = (.0165, .009)          # the parting: how far to her left, at the hairline and at the crown


def head(work):
    z = np.load(work, allow_pickle=True); P, N, I, part = z['P'], z['N'], z['I'], z['part']; C = np.array([0, 1.502, -.0143])
    J = json.load(open(ROOT + 'game/characters/lisuna/lead.json')); c = J['parts']['clothes']; raw = np.fromfile(ROOT + 'game/characters/lisuna/clothes.bin', np.uint8).reshape(c['vertices'], c['stride']); G = np.array([-1., 1., -1.])
    cp = raw[:, :12].copy().view('<f4').astype(float) * G; ci = np.fromfile(ROOT + 'game/characters/lisuna/clothes.idx', '<u2').reshape(-1, 3)
    tris = P[I[(part[I] == 0).all(1)]]; tris = tris[(tris[..., 1] > 1.36).all(1)]; b = P[I[np.isin(part[I], [0, 1]).all(1)]]; b = np.concatenate([b, cp[ci]]); b = b[(b[..., 1] > .90).all(1) & (np.abs(b[..., 0]) < .25).all(1)]; return Head(C, tris, LINE, Head.cover(b), K=.982)


def groom(H, log=print):
    K, C = H.K, H.C; A = H.on_scalp(direction(np.array([PART[0] / .078]), np.array([49 * DEG])))[0]; B = H.on_scalp(unit(np.array([[PART[1], .094, -.034]])))[0]
    o = groom.o = dict(part=(A, B), thick=np.array([[0, .0012], [.02, .0045], [.05, .0092], [.09, .0160], [.14, .0225], [.6, .0225]]), front=(.05, .85), back=.95, side_back=.06, down=.85)
    side = lambda d: np.where(d[:, 0] * .1 * K > np.interp(d[:, 2] * .1, [-.034, .078], [PART[1], PART[0]]), 1., -1.)
    inside = lambda m: (lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - m * DEG)
    # roots: along the parting, over the scalp, and near the hairline
    r1 = []                                                                            # two rows laid away from the parting
    for sd in (-1, 1):
        t = np.linspace(.0, 1, 13) if sd > 0 else np.linspace(.03, 1.04, 13); q = A + (B - A) * t[:, None]; q[:, 0] += sd * .0012; r1.append(unit(q - C))
    r1 = np.concatenate(r1); r2 = spread(104, inside(5), 11, hi=1.80); far = np.array([np.linalg.norm(r1 - d, axis=1).min() for d in r2]) > .10; r2 = r2[far]
    root = np.concatenate([r1, r2]); sd = np.concatenate([np.repeat([-1., 1.], 13), side(r2)]); n = len(root); M = 96; L = .56
    X, d0, h = trace(H, root, sd, o, np.full(n, L), M)
    y0 = C[1] - .036 * K; low = np.array([min(np.argmax(x[:, 1] < y0) or M - 1, M - 1) for x in X]); pe = X[np.arange(n), low]; phi = np.abs(np.arctan2(pe[:, 0], pe[:, 2] - C[2])) / DEG; sg = np.where(pe[:, 0] < 0, -1., 1.)
    front = phi < 95; out = 1 - np.clip(d0 / (.17 * K), 0, 1)                            # out: 1 for hair from the parting, which lies on top
    # each lock's own place across the chest or the back, side by side in the order they left the head, so none pile up or cross
    at = np.zeros(n); full = np.where(sg > 0, phi, 360 - phi)
    for m, a, b in ((front & (sg > 0), .052, .121), (front & (sg < 0), -.052, -.121), (~front, .127, -.127)): i = np.where(m)[0]; i = i[np.argsort(phi[i] if a * b > 0 else full[i])]; at[i] = np.linspace(a, b, len(i))
    def place(k, y):
        if not front[k]: return at[k]
        t = S(C[1] - .10, C[1] - .19, y); return at[k] * t + sg[k] * (.067 + .20 * (abs(at[k]) - .052)) * (1 - t)      # close to the cheek, then out over the collarbone
    rank = np.random.default_rng(8).random(n); off = np.where(front, 1, -1) * (.0075 + .010 * out + np.where(front, .020, .012) * rank)
    X = hang(H, X, Fall(H), place, off, y0, C[1] - np.where(front, .13, .15) * K if False else C[1] - .135 * K)
    var = value_noise(phi / 9 + 7 * sg, 3); tip = np.where(front, 1.236, 1.112) + .016 * var + .02 * (1 - out) * np.where(front, 1, .6); cut = []
    for x, y in zip(X, tip): k = np.argmax(x[:, 1] < y) or M; cut.append(x[:max(k, 12)])
    return o, cut, dict(root=root, side=sd, phi=phi, sg=sg, front=front, d0=d0, out=out, rank=rank, y0=y0)


def locks(H, log=print):
    """the locks as strips and single hairs"""
    o, cut, m = groom(H, log); n = len(cut); X = np.concatenate([even(x[None], 48)[0] for x in cut]); X, ph, amp, full = waves(H, X, m['y0'] + .050, amp=((0, .0014), (.05, .0052), (.11, .0100), (.30, .0118))); X, _, _ = H.lift(X, .0035); r = np.random.default_rng(21); M = Mesh(); F = Mesh()
    t, N, B = frames(H, X, .85); roll = .42 * np.cos(ph) * np.clip(amp / .012, 0, 1) * m['sg'][:, None]
    for k in np.argsort(m['out'] + .5 * m['rank']):
        w = r.uniform(.88, 1.15); col = r.choice([0, 1, 2], p=[.45, .38, .17]) if m['out'][k] + m['rank'][k] * .5 > .5 else r.choice([0, 1]); w = (.0200 * w, .0265 * w, .0075 * w); sd = r.choice([-1, 1]); ly = 1 + m['out'][k] + .5 * m['rank'][k]
        strip(M, H, X[k], w, col, 22, 5, roll=roll[k] + r.normal(0, .06), out=N[k], layer=ly, side=sd); strip(F, H, X[k], (w[0] * 1.15, w[1] * 1.2, w[2] * 1.4), col, 11, 3, roll=roll[k], out=N[k], layer=ly, side=sd)
        if r.random() < .55 and m['out'][k] > .15:                             # a thin wisp that leaves its lock a little lower down
            j = r.integers(12, 26); q = X[k][j:] + N[k][j:] * (.004 + .004 * r.random()) + B[k][j:] * (np.linspace(0, r.normal(0, .010), 48 - j)[:, None] + r.normal(0, .005)); strip(M, H, q, (.004, .012, .004), 3, 14, 3, roll=roll[k][j:], out=N[k][j:], layer=3, side=-sd, v=(.05, .988))
    # under them, hair lying flat on the scalp: what you see down the parting and between locks
    inside = lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - 2.5 * DEG; q = spread(120, inside, 31, hi=1.72); sd = np.where(q[:, 0] * .1 * H.K > np.interp(q[:, 2] * .1, [-.034, .078], [PART[1], PART[0]]), 1., -1.); q[:, 0] += sd * .012; q = unit(q); flat = dict(o, thick=np.array([[0, .0008], [.03, .0018], [.6, .0030]]), skin=.0008); U, _, _ = trace(H, q, sd, flat, np.full(len(q), .105), 24)
    for x in U: strip(M, H, x, (.022, .027, .018), r.choice([0, 1, 0]), 8, 3, bulge=.10, layer=0, side=r.choice([-1, 1]), v=(.0, .30, .99)); strip(F, H, x, (.026, .030, .022), 1, 5, 3, bulge=.10, layer=0, v=(.0, .30, .99))   # they end in points: at the neck nothing covers them (tips.py)
    return M, F, X, N, m


def fine(M, H, X, N, B, m, n_edge=430, n_fly=170):
    """single hairs: short soft ones along the hairline and the parting, and long ones that have left their locks"""
    r = np.random.default_rng(77); C, K = H.C, H.K; o = groom.o
    az = r.uniform(-92, 92, n_edge) * DEG; th = H.hairline(az) + r.normal(-1.6, 1.9, n_edge) * DEG; d = direction(az, th); p = H.on_scalp(d); sd = np.where(d[:, 0] * .1 * K > PART[0], 1., -1.); f, nn = comb(H, p, sd, o)
    for i in range(n_edge):
        L = r.uniform(.006, .020) * (1.5 if abs(az[i]) > .75 else 1); w = unit(f[i] + np.cross(nn[i], f[i]) * r.normal(0, .22) + (np.array([0, 0, -1.]) * .35 + UP * .10)); q = [p[i] + nn[i] * .0002]; k = 7; hk = r.uniform(.2, .8)
        for j in range(1, k): t = j / (k - 1); v = q[-1] + w * L / (k - 1); u = unit(v - C); hgt = .0005 + .0022 * np.sin(np.pi * min(t * .9, 1)) * hk; q.append(C + u * (H.rad(u[None])[0] + hgt)); w = unit(w * .7 + comb(H, v[None], sd[i:i + 1], o)[0][0] * .5)
        wire(M, np.array(q), r.uniform(.000014, .000026), 6, H=H, layer=9)
    for i in range(n_fly):
        k = r.integers(len(X)) if r.random() < .5 else r.choice(np.where(m['out'] > .45)[0]); j0 = r.integers(0, 14); j1 = r.integers(30, 48); t = np.linspace(0, 1, j1 - j0)[:, None]; q = X[k][j0:j1] + N[k][j0:j1] * (.0035 + .010 * r.random() * np.sin(np.pi * t * r.uniform(.5, 1.1))) + B[k][j0:j1] * (r.normal(0, .007) + r.normal(0, .012) * t + .004 * np.sin(t * r.uniform(6, 14) + r.uniform(0, 6)))
        wire(M, q, r.uniform(.000030, .000045), 12, H=H, out=unit(N[k][j0:j1][np.linspace(0, j1 - j0 - 1, 12).astype(int)]), layer=9)


def guide_curves(X, m, y0, k=6):
    """seven simulated strands: the mean of the locks in each part of the fall, from the ear down"""
    full = np.where(m['sg'] > 0, m['phi'], 360 - m['phi']); f = m['front']; L = f & (m['sg'] > 0); R = f & (m['sg'] < 0); q = np.quantile(full[~f], np.linspace(0, 1, 6)); sets = [R] + [(~f) & (full >= a) & (full <= b) for a, b in zip(q[:-1][::-1], q[1:][::-1])] + [L]; out = []
    for s in sets:
        c = []
        for x in X[s]: i = max(int(np.argmax(x[:, 1] < y0 + .03)), 0); c.append(resample(x[i:], k)[0])
        out.append(np.mean(c, 0))
    return np.array(out)                                                   # from her right front, round the back, to her left front


# what hair lies on, for the simulation: bone, segment, largest radius, which strands (bit by strand). In the game's axes
COLL = [[2, 0, 1.53, .01, 0, 1.53, .01, .105, 127], [2, 0, 1.41, .01, 0, 1.41, .01, .075, 127], [1, -.05, 1.27, .05, .05, 1.27, .05, .15, 62], [1, -.05, 1.14, .06, .05, 1.14, .06, .15, 62], [1, -.14, 1.31, 0, -.14, 1.31, 0, .075, 127], [1, .14, 1.31, 0, .14, 1.31, 0, .075, 127], [1, -.05, 1.22, -.03, .05, 1.22, -.03, .12, 65]]


if __name__ == '__main__':
    t0 = time.time(); H = head(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); M, F, X, N, m = locks(H); _, _, B = frames(H, X, .85); fine(M, H, X, N, B, m); M.done(); F.done(); print('locks', len(X), 'in front', int(m['front'].sum()), 'points', len(M.P), 'triangles', len(M.I), 'far', len(F.P), round(time.time() - t0, 1), 's')
    G = guide_curves(X, m, m['y0']); view(out + '/drape.jpg', H, [(X, (90, 66, 52)), (G, (220, 40, 40))])
    z = np.load(sys.argv[1], allow_pickle=True); hd = np.isin(z['part'], [0, 1]) & (z['P'][:, 1] > 1.15); oc, sh = openness(M, H, extra=(z['P'][hd], z['N'][hd])); of = openness(F, H); print('open', np.percentile(oc, [2, 25, 50, 75, 98]).round(2), 'shade on skin', np.percentile(sh, [2, 25, 50, 75]).round(2), round(time.time() - t0, 1), 's')
    shade = np.ones(len(z['P'])); shade[hd] = sh; np.save(out + '/shade.npy', shade.astype('f4'))
    J = json.load(open(ROOT + 'game/characters/lisuna/lead.json')); n = pack(out, 'lisuna', M, oc, guides(M, G), G, dict(origin=J['origins'][2], coll=COLL, look=dict(root=[.0095, .0064, .0050], tip=[.0190, .0120, .0084], grey=0)), far=(F, of, guides(F, G))); print('bytes', n, round(time.time() - t0, 1), 's')
