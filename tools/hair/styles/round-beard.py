"""Round beard: a grown man's beard trimmed with scissors to a round chin, a hand's third long there and half that at the sides, the lip clipped clear of the mouth; grey as far as he has gone.
Made for Fray Tomas, 45, of the company: the settlers' picture gives the friar a full dark beard greying at the sides (docs/concepts/keilan/fifteen-sheet.png). He lets it grow because the old men of the
island listen to a beard, and keeps the lip short for the chalice (docs/research/CREW.md; whether friars did is a guess). It fits any man of thirty and more. This file is also the kit that black-bar-moustache.py
and clipped-grey-beard.py are made with.

It differs from young-beard.py (Mateo) in what a grown man's beard has and his has not: it stands thick on the cheeks as well, it is grey hair by hair (patches of the face first, never an edge),
and it is trimmed: every hair that would grow over the lip or past the outline ends there. The making is young-beard's own (roots, the way each hair bends, what the jaw and a smile do to it).
Two ways to wear it:
  1. a file of its own, <name>-beard-<kind>, for the game's beard maker (BEARDLOOK16, 055zzz6zc): it can come off (shaved), and any hair goes over it. In the cast file:
     BEARD = dict(style='round-beard', ...)      tools/hair/people.py ... <name>+beard      The game has to be told the kind's length (KINDS below, NOTES).
  2. in the same file as his hair, today, without any change to the game: HAIR = dict(style='tonsure', ..., beard=dict(kind='round', ...)): attach() below; some 9,000 points of the hair's 65,000
where: where it grows, the same dict the painted roots use (tools/people/beards.py: x, y, soft, low, part, bare); long: millimetres at the (chin, jaw, side, lip, sideburn, throat); grey: how much of
it is grey, 0 to 1; spots: where it greys first [(x, y, wide, high, share), ...], places on the head every face is made on; full: how many hairs; gather: how far they lean together in soft points;
look: root, tip (the dark hairs), cord (the grey ones), sheen; wide: how broad a tuft, metres; off: how far it stands off the skin at most, metres."""
import importlib.util, os, sys
HERE_ = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, os.path.join(HERE_, *p)) for p in (('..', '..', 'people'), ('..',)) if os.path.join(HERE_, *p) not in sys.path]
from groom import *
from beards import thick as stand, greyness, LINE


def own(name):
    """a private copy of another style's file: what is changed in it here changes for nobody else"""
    s = importlib.util.spec_from_file_location('own_' + name.replace('-', '_'), f'{HERE_}/{name}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


Y = own('young-beard'); moustache, off_lip, wob = Y.moustache, Y.off_lip, Y.wob
KINDS = dict(round=dict(most=34., least=20.))      # millimetres: how long the hairs in the file are at the most, and how short the game may cut them
LOOK = dict(root=[.0180, .0112, .0072], tip=[.0430, .0262, .0165], cord=[.250, .228, .195], sheen=[.50, .46, .42])
SPOTS = [(.0520, 1.4480, .0150, .0220, .40), (.0400, 1.4180, .0140, .0120, .40), (.0190, 1.4020, .0110, .0090, .44), (0., 1.4010, .0180, .0070, .30), (0., 1.4540, .0300, .0060, .10), (.0640, 1.4850, .0100, .0200, .34)]      # nearly half grey at the sides and at the chin's edges, darkest round the mouth
SET = dict(round=dict(cards=1420, crows=4, wires=1250, wrows=4, width=.0042, wild=.21, off=(.0012, .0075), wave=(.0009, .024)))


def lengths(at, long):
    """how long he has left it at each place, metres"""
    chin, jaw, side, lip, burn, throat = np.asarray(long, float) / 1000; x, y, z = at.T; ax = np.abs(x); mid = np.exp(-(ax / .0215) ** 2.4); low = mid * chin + (1 - mid) * jaw
    Y_ = np.array([1.384, 1.398, 1.416, 1.436, 1.470, 1.500, 1.60]); V = np.stack([0 * y + throat, low * .96, low, side * (1 + .10 * mid), 0 * y + side * .92, 0 * y + burn, 0 * y + burn], 1); i = np.clip(np.searchsorted(Y_, y) - 1, 0, 5); t = np.clip((y - Y_[i]) / (Y_[i + 1] - Y_[i]), 0, 1); j = np.arange(len(at)); L = mix(V[j, i], V[j, i + 1], t); return np.where(moustache(at), lip, L)


def outline(at, x, L):
    """0 and less: here a hair is cut. at: where a point of it is on the shared head. It may lie on the edge of the lip and never on the lip"""
    z = at[..., 2]; return off_lip(np.abs(at[..., 0]), at[..., 1], np.where(z < .035, 0, z)) + .0002


def hairs_of(P, kind, seed, where, long, grey, spots, full, gather, o, field=None, edge=None, zone=None, trim=(.80, 1.04)):
    """every hair of the beard, cut to length: a list of two (tufts, single hairs) with places by row, and all the game wants to know of each"""
    H, K, r = P.H, P.K, np.random.default_rng(seed + sum(map(ord, kind))); A = P.face['at']; mine = Y.under_jaw(P.face); far = lambda q: S(.0005, .010, Y.EDGE[0].query(q)[0] + wob(q, .0085) * .002); b = {**LINE, **where}
    thick = lambda q, *_: (stand(*q.T, b) if zone is None else zone(q)) * far(q) * S(-.0002, .0012, off_lip(np.abs(q[:, 0]), q[:, 1], q[:, 2])) * (1 + .12 * wob(q, .0085)).clip(0, 1.2); Y.thick = lambda q, shape='': thick(q).clip(0, 1)
    P.dens = np.where(mine, Y.thick(A), 0); P.chin = P.face['P'][np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; X, N = P.shade; k = (X[:, 1] > P.chin[1] - .20) & (X[:, 2] > P.chin[2] - .12) & (X[:, 1] < P.chin[1] + .12) & (np.abs(X[:, 0]) < .13); P.wall = X[k], N[k], cKDTree(X[k]); P.tip = {}
    face = cKDTree(P.face['P'][mine]); Am = A[mine]; Xm = P.face['P'][mine]
    def on_shared(c): d, j = face.query(c.reshape(-1, 3), k=4); w = 1 / (d + 1e-4); w = w / w.sum(1, keepdims=True); off = c.reshape(-1, 3) - (Xm[j] * w[..., None]).sum(1); return ((Am[j] * w[..., None]).sum(1) + off).reshape(c.shape)
    fuller = lambda q: (1 + .7 * moustache(q) + .35 * np.exp(-(q[:, 0] / .026) ** 2) * (q[:, 1] < 1.424)) / 2.; parts = []
    for part, n, rows in (('cards', o['cards'], o['crows']), ('wires', o['wires'], o['wrows'])):
        card = part == 'cards'; q, at, nn, d, tri, w = Y.roots(P, int(n * full), '', r, card, fuller, .06 if card else .010); n = len(q); L = lengths(at, long) * K * r.uniform(*trim, n) * (.62 + .38 * d ** .5) * (1 if card else r.uniform(.72, 1.10, n))
        c = (field or Y.field)(P, q, at, nn, kind, r, 24, L, o['wild'] * (1 if card else 1.35), r.uniform(*o['off'], n) * K * np.clip(L / K / .020, .25, 1)); c = Y.wavy(c, at, L, r, o['wave'][0] * K, o['wave'][1] * K); parts.append([part, rows, q, at, nn, d, tri, w, L, 0 * L, c])
    if gather:
        L, c = parts[0][8], parts[0][10]; heavy = np.where(L > .011 * K)[0]; ends = c[:, -1]; hub = [heavy[0]]; dist = np.linalg.norm(ends[heavy] - ends[hub[0]], axis=1)
        for _ in range(96): k = heavy[int(np.argmax(dist))]; hub.append(k); dist = np.minimum(dist, np.linalg.norm(ends[heavy] - ends[k], axis=1))
        T = cKDTree(ends[hub]); s = np.linspace(0, 1, 24)[None, :, None]
        for p in parts: c, L = p[10], p[8]; f, j = T.query(c[:, -1]); v = ends[np.array(hub)[j]] - c[:, -1]; k = gather * np.minimum(1, .0060 * K / np.maximum(f, 1e-6)) * np.clip((L / K - .009) / .010, 0, 1) * (r.uniform(.3, 1., len(L)) if p[0] == 'cards' else r.uniform(-.3, .9, len(L))); p[10] = c + (v * k[:, None])[:, None] * s ** 1.8
    tri, w = (np.concatenate([p[i] for p in parts]) for i in (6, 7)); C, ga, gb, gm = Y.carried(P, tri, w); at0 = 0; out = []
    for part, rows, q, at, nn, d, tri, w, L, stop, c in parts:
        n = len(q); e = (edge or outline)(on_shared(c), c, L) + r.normal(0, .00035, n)[:, None]; e[:, :3] = 1.; hit = np.where((e < 0).any(1), np.argmax(e < 0, 1), 24)      # the scissors: a hair ends where it would cross the outline
        for i in np.where(hit < 24)[0]: c[i] = np.stack([np.interp(np.linspace(0, hit[i] - .5, 24), np.arange(24), c[i, :, k]) for k in range(3)], 1)
        y, L = Y.even_way(c, rows); g = slice(at0, at0 + n); at0 += n; pale = r.random(n) < np.clip((.55 if part == 'cards' else 1.6) * grey * greyness(*at.T, spots) * (1 + .5 * wob(at, .0065, 2)), 0, 1); long_ = L > .0016 * K; s = dict(part=part, y=y, nn=nn, L=L, stop=stop, ga=ga[g], gb=gb[g], gm=gm[g], warm=pale, lock=r.uniform(-1, 1, n), roll=r.normal(0, .5 if part == 'cards' else 0, n).clip(-1.4, 1.4), at=at, d=d, area=np.argmax([*Y.areas(at), np.full(n, .5)], 0), tri=tri, w=w)
        if part == 'cards': s['wide'] = o['width'] * K * r.uniform(.60, 1.30, n) * (.42 + .58 * d); s['tuft'] = r.integers(16, size=n); s['flip'] = r.integers(2, size=n)
        else: s['wide'] = r.uniform(.000036, .000062, n) * K; s['tuft'] = s['flip'] = np.zeros(n, int)
        out.append({k: v[long_] for k, v in s.items() if k != 'part'} | dict(part=part))
    return out, C


def grow(P, look={}, kind='round', name=None, where={}, long=(29., 16., 13., 9., 8., 12.), grey=1., spots=SPOTS, full=1., gather=.55, seed=171, kinds=KINDS, set_=SET, base=LOOK, **opt):
    """a file of its own, for the game's beard maker"""
    how = {k: opt.pop(k) for k in ('field', 'edge', 'zone', 'trim') if k in opt}; o = dict(set_[kind], **{k: v for k, v in opt.items() if k in set_[kind]}); out, C = hairs_of(P, kind, seed, where, long, grey, spots, full, gather, o, **how); M = Mesh(); s, w_ = out; Y.KINDS.update(kinds)
    for i in range(len(s['L'])): strip(M, P.H, s['y'][i], (s['wide'][i], s['wide'][i], s['wide'][i] * .8), 3, o['crows'], 2, bulge=0, roll=s['roll'][i], out=np.broadcast_to(s['nn'][i], (o['crows'], 3)), smooth=0, mass=.88, bias=0)
    M.done(); oc, ow = openness(M, P.H, cell=.003, reach=.030, extra=(w_['y'].reshape(-1, 3), np.repeat(w_['nn'][:, None], w_['y'].shape[1], 1).reshape(-1, 3))); s['oc'] = oc.reshape(len(s['L']), -1, 2).mean(2); w_['oc'] = ow.reshape(len(w_['L']), -1); Y.save(P, out, C, kind, {**base, **look}, name)


def attach(P, b, base=LOOK, kinds=KINDS, set_=SET, cells=None, **how):
    """the same hairs put into the file of the hair on his head, carried by the jaw (guide 1). b: this beard's options, `kind` among them, share: how many of its hairs, and grey_hairs: how many single ones make a grey tuft. Call it after still(P), before
    write(). The dark hairs take the colour of the head's hair, the grey ones look's `cord`; cells: which pieces of the hair's own picture to use, by length (nap.py's if not given)"""
    import growth as G_, nap as N_
    b = dict(b); kind = b.pop('kind', next(iter(kinds))); share = b.pop('share', .60); grey_hairs = b.pop('grey_hairs', 2); b.pop('style', None); b.pop('look', None); d = dict(where={}, long=(29., 16., 13., 9., 8., 12.), grey=1., spots=SPOTS, full=1., gather=.55, seed=171); d.update({k: v for k, v in b.items() if k in d}); d['full'] *= share; o = dict(set_[kind], **{k: v for k, v in b.items() if k in set_[kind]}); out, _ = hairs_of(P, kind, d['seed'], d['where'], d['long'], d['grey'], d['spots'], d['full'], d['gather'], o, **how)
    J = P.face['jaw']; A = P.face['at']; P.jaw = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; chin = P.jaw; r = np.random.default_rng(3); M, F = P.M, P.far; P.G = [P.G[0], P.G[0] + [0, .001, 0]] if len(P.G) < 2 else P.G; k = P.K; cells = cells or (lambda l: N_.STUB if l < .0095 * k else N_.WISP + N_.FEW[:2] if l < .017 * k else N_.WISP + N_.TUFT)
    def single(y, n, half, kd, L):
        y = resample(y, (4 if kd == CORD else 3) if L > .009 * k else 3 if L > .006 * k else 2)[0]; t = np.linspace(0, 1, len(y)); T = unit(np.gradient(y, axis=0))
        if kd == CORD and len(y) > 2: B = np.cross(T, np.broadcast_to(n, T.shape)); y = y + (B * r.normal(0, .075) + n * r.normal(0, .05)) * L * (np.sin(t * np.pi) + r.normal(0, .5) * np.sin(t * TAU))[:, None] + B * r.normal(0, .10) * L * (t ** 2)[:, None]; T = unit(np.gradient(y, axis=0))      # a grey hair is wiry: it bends its own way
        N = unit(n - T * (T @ n)[:, None]); M.add(np.repeat(y[:, None], 2, 1), np.repeat(T[:, None], 2, 1), np.repeat(N[:, None], 2, 1), np.broadcast_to(np.array([0., 1.]), (len(y), 2)), np.repeat(t[:, None], 2, 1), t[:, None] * .8, grid(len(y), 2), wid=(half * (1 - (.6 if kd != CORD else .82) * t ** 2.2))[:, None], kind=kd, layer=8)
    for s in out:
        j = (J[s['tri']] * s['w'][..., None]).sum(1); share_ = np.clip((j @ chin) / (chin @ chin), 0, 1.1); card = s['part'] == 'cards'
        for i in range(len(s['L'])):
            l0, f0, L, n = M.nl, F.nl, s['L'][i], s['nn'][i]; kd = CORD if s['warm'][i] else HAIR
            if card and s['warm'][i]:                                                     # in a hair's own picture whatever takes the cord's colour is drawn solid, so a grey tuft is made of single grey hairs
                y = resample(s['y'][i], 3 if L > .007 * k else 2)[0]; t = np.linspace(0, 1, len(y)); T = unit(np.gradient(y, axis=0)); B = np.cross(T, np.broadcast_to(n, T.shape)); lean = r.normal(0, .0016 * k)
                for u in r.uniform(-.9, .9, grey_hairs): e = r.uniform(.6, 1.05); single(y[0] + (y - y[0]) * e + B * (u * s['wide'][i] * .9 + lean * 2 * u * t)[:, None] + n * (r.uniform(-.0008, .0016) * k * t)[:, None], n, r.uniform(.000026, .000040) * k, kd, L)
                if i % 2 == 0: G_.card(F, y[[0, -1]], s['wide'][i] * .5, r.choice(cells(L)), n, mass=.88, mirror=r.random() < .5, layer=3, roll=s['roll'][i], far=.75)
            elif card:
                y = s['y'][i]; y = y if L > .012 * k else y[[0, -1]] if L < .006 * k else resample(y, 3)[0]; c = r.choice(cells(L)); h = s['wide'][i] * (.50 if L > .0095 * k else .32); w = dict(mass=.88, mirror=r.random() < .5, layer=3, roll=s['roll'][i], far=.75); G_.card(M, y, h, c, n, thin=np.interp(np.linspace(0, 1, len(y)), [0, .4, 1], [.8, 1., .45]) if len(y) > 2 else None, **w); M.kind[-1][:] = kd
                if i % 5 < 3: G_.card(F, y[[0, -1]] if len(y) < 4 else resample(y, 3)[0], h * 1.5, c, n, **w); F.kind[-1][:] = kd
            else: single(s['y'][i], n, s['wide'][i] * (.58 if s['warm'][i] else 1.05), kd, L)
            g = (1, float(share_[i])); P.loose.update({l: g for l in range(l0, M.nl)}); P.farloose.update({l: g for l in range(f0, F.nl)})
    print('  beard in the hair file: tufts', len(out[0]['L']), 'hairs', len(out[1]['L']), 'points so far', M.k)


def picture(face, UV, path): print('   ', os.path.basename(path), 'left as it is: that picture is everybody\'s; this beard\'s roots are painted into his own skin (tools/people/beards.py)')
