def old_beard(P, long=1., locks=640, under=420, singles=900, seed=71):
    """a beard left to grow: hair close to the skin on the cheeks, longer down the jaw, longest from the chin, where it hangs in soft locks that gather to
    points; the moustache is parted under the nose and falls past the corners of the mouth. White hair shows every strip that is too wide or too solid, so
    each is narrow and cut from the end of the loose locks of the picture, where hairs lie apart and stop one by one"""
    H, K, r = P.H, P.K, np.random.default_rng(seed); X, N, I, J, A = (P.face[k] for k in ('P', 'N', 'I', 'jaw', 'at')); g = beard_area(A); t = X[I]; area = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; near = np.where(A[:, 1] < 1.49)[0]; near = near[A[near, 2] > -.03]; tree = cKDTree(X[near]); chin = J[np.argmin(((A - [0, 1.412, .068]) ** 2).sum(1))]; P.jaw = chin; P.farloose = getattr(P, 'farloose', {})
    lip = lambda a: (a[..., 1] > 1.4475) & (np.abs(a[..., 0]) < .034) & (a[..., 2] > .03)
    def roots(m, least=0., even=True, more=0.):
        p = area * (g * (g > least))[I].mean(1) * (1 + more * lip(A[I].mean(1))); i = r.choice(len(I), m * (14 if even else 1), p=p / p.sum()); w = r.dirichlet([1, 1, 1], len(i)); q, at, n, j = ((w[:, :, None] * v[I[i]]).sum(1) for v in (X, A, N, J)); d = beard_area(at).clip(.05, 1); out = np.arange(len(q))
        if even:
            out = [0]; far = np.linalg.norm(q - q[0], axis=1) * d ** .5
            for _ in range(m - 1): k = int(np.argmax(far)); out.append(k); far = np.minimum(far, np.linalg.norm(q - q[k], axis=1) * d ** .5)
        return list(zip(q[out], at[out], unit(n[out]), j[out], d[out]))
    def length(a):                                             # how long the hair is where it grows (metres): cheek, jaw, chin, under the chin, lip
        x, y = abs(a[0]), a[1]; mid = np.exp(-(x / .030) ** 2)
        return K * long * (.020 + .30 * min(x, .030) if lip(a) else float(np.interp(y, [1.375, 1.395, 1.412, 1.432, 1.452, 1.475, 1.50], [.026, .040 + .012 * mid, .046 + .022 * mid, .036 + .022 * mid, .021, .014, .010])))
    def way(q, a, nn, L, m, off, lift=1.):
        x, y, _ = a; sg = np.sign(x) or 1.; up = lip(a); chinny = np.exp(-(x / .028) ** 2) * (y < 1.438); v = np.array([sg * (.45 + 14 * abs(x)), -1., .12]) if up else np.array([-x * 2., -1., .22 + .50 * chinny + .25 * (y < 1.41)]); v = unit(v); v = unit(v - nn * (v @ nn) * .85 + nn * (.10 if up else .22) * lift * r.uniform(.5, 1.4) + r.normal(0, .10, 3)); c = [q - nn * .0006]
        down = unit(np.array([sg * .10 if up else -x * 3.2, -1., .04 if up else .10 + .10 * chinny]))
        for i in range(1, m): v = unit(mix(v, down, (2.2 if up else 1.3) / m)); e = c[-1] + v * L / (m - 1); k = near[tree.query(e)[1]]; h = (e - X[k]) @ N[k]; c.append(e + N[k] * max(0, off * min(1, 3 * i / m) - h) if h < .02 else e)
        return np.array(c)
    def carry(l0, f0, j): k = (1, float(np.clip((j @ chin) / (chin @ chin), 0, 1.1))); P.loose.update({l: k for l in range(l0, P.M.nl)}); P.farloose.update({l: k for l in range(f0, P.far.nl)})
    def wave(c, a, L, amp, lam, own): s = np.linspace(0, 1, len(c))[:, None]; T = unit(np.gradient(c, axis=0)); e = unit(np.array([a[0] * 6, .1, 1.])); e = unit(e - T * (T @ e)[:, None]); B = np.cross(T, e); ph = (2.4 * value_noise(np.array([a[0] * 90 + 50, a[1] * 70]), seed + 3)).sum() + own * r.uniform(-1, 1) + TAU * s * L / (lam * K); return c + (B * np.sin(ph) + e * np.cos(ph) * .5) * amp * K * S(.12, .75, s), e
    for q, a, nn, j, d in roots(under, .20): L = min(length(a) * .8, .022 * K); c = way(q, a, nn, L, 5, .0006, .5); w = K * r.uniform(.8, 1.2); l0, f0 = P.M.nl, P.far.nl; P.lock(c, (.0050 * w, .0066 * w, .0044 * w), r.choice([2, 0, 1]), 3, 2, layer=1, side=r.choice([-1, 1]), v=(r.uniform(.40, .55), .97), roll=r.normal(0, .25), far=True, out=np.broadcast_to(nn, c.shape), smooth=0, mass=.92); carry(l0, f0, j)
    ways = []
    for q, a, nn, j, d in roots(locks, .05, more=.8): L = length(a) * r.uniform(.72, 1.18) * d ** .2; ways.append([q, a, nn, j, L, way(q, a, nn, L, 13, .0014 + .0022 * r.random())])
    ends = np.array([w[5][-1] for w in ways]); heavy = np.array([w[4] > .028 * K for w in ways]); c_ = np.where(heavy)[0]; hub = [c_[0]]
    for _ in range(min(34, len(c_) - 1)): hub.append(c_[int(np.argmax(np.linalg.norm(ends[c_][:, None] - ends[hub][None], axis=2).min(1)))])       # the points it gathers to
    for (q, a, nn, j, L, c), big in zip(ways, heavy):
        s = np.linspace(0, 1, len(c))[:, None]
        if big: i = hub[int(np.argmin(np.linalg.norm(ends[hub] - c[-1], axis=1)))]; v = ends[i] - c[-1]; c = c + v * min(1, .015 * K / (np.linalg.norm(v) + 1e-6)) * r.uniform(.25, .9) * s ** 1.6
        c, e = wave(c, a, L, .0021 if big else .0008, .036 if big else .018, .9); w = K * r.uniform(.7, 1.35); l0, f0 = P.M.nl, P.far.nl; o = unit(nn * .55 + e * .45)
        if big: P.lock(c, (.0040 * w, .0062 * w, .0022 * w), r.choice([2, 3], p=[.6, .4]), 8, 2, layer=3 + L / K * 20, side=r.choice([-1, 1]), v=(r.uniform(.05, .35), .985), roll=r.normal(0, .5), far=r.random() < .70, out=o, smooth=0, mass=.75, bias=0)
        else: P.lock(c, (.0030 * w, .0044 * w, .0026 * w), r.choice([2, 3], p=[.7, .3]), 4, 2, layer=4 + L / K * 20, side=r.choice([-1, 1]), v=(r.uniform(.50, .66), .985), roll=r.normal(0, .5), far=r.random() < .55, out=np.broadcast_to(nn, c.shape), smooth=0, mass=.90, bias=0)
        carry(l0, f0, j)
    tips = cKDTree(np.array([w[0] for w in ways])); t = np.linspace(0, 1, 13)[:, None]
    for q, a, nn, j, d in roots(singles, 0., even=False, more=1.1):
        L = length(a) * r.uniform(.6, 1.22) * d ** .3; c = way(q, a, nn, L, 13, .0012 + .0030 * r.random(), 1.3); far, k = tips.query(q); y = ways[k][5] - ways[k][0] + q; c = c + (y - c + (ways[k][0] - q) * .6) * (r.uniform(.1, .8) * t ** 1.3 * (far < .009)); c, e = wave(c, a, L, .0009 + .0016 * r.random() * (L > .02), .026, 2.); m = 4 if L < .018 * K else 6; l0, f0 = P.M.nl, P.far.nl; wire(P.M, c, r.uniform(.000028, .000046), m, H=H, layer=9, out=np.broadcast_to(unit(nn + e * .5).mean(0), (m, 3))); carry(l0, f0, j)
