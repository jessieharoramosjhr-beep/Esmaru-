F='/home/user/Esmaru-/tools/hair/styles/loose-long.py'; s=open(F).read()
def rep(a,b):
    global s; assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
# beard: tufts of separate hairs (strip 6) wherever the hair is short, narrow roots on the long ones
rep("def old_beard(P, long=1., locks=640, under=420, singles=900, seed=71):","def old_beard(P, long=1., locks=700, under=460, singles=1200, seed=71):")
rep("each is narrow and cut from the end of the loose locks of the picture, where hairs lie apart and stop one by one","the short ones are the picture's tufts of separate hairs, and the long ones leave the skin narrow and widen on the way")
rep("(.020 + .30 * min(x, .030) if lip(a)","(.0135 + .42 * min(x, .030) if lip(a)")
rep("P.lock(c, (.0050 * w, .0066 * w, .0044 * w), r.choice([2, 0, 1]), 3, 2, layer=1, side=r.choice([-1, 1]), v=(r.uniform(.40, .55), .97), roll=r.normal(0, .25)","P.lock(c, (.0022 * w, .0056 * w, .0048 * w), 6, 4, 2, layer=1, side=r.choice([-1, 1]), v=(.03, .88), roll=r.normal(0, .25)")
rep("P.lock(c, (.0040 * w, .0062 * w, .0022 * w)","P.lock(c, (.0012 * w, .0062 * w, .0022 * w)")
rep("P.lock(c, (.0030 * w, .0044 * w, .0026 * w), r.choice([2, 3], p=[.7, .3]), 4, 2, layer=4 + L / K * 20, side=r.choice([-1, 1]), v=(r.uniform(.50, .66), .985)","P.lock(c, (.0014 * w, .0050 * w, .0036 * w), 6, 5, 2, layer=4 + L / K * 20, side=r.choice([-1, 1]), v=(.03, .97)")
# the parting: every lock starts narrow, and tufts of single hairs lie over the starts
rep("P.lock(X[k], (.0088 * w, .0112 * w, .0026 * w)","P.lock(X[k], ((.0026 if k < 2 * n1 else .0040) * w, .0112 * w, .0026 * w)")
rep("P.lock(q, (.0032 * K, .0066 * K, .0020 * K)","P.lock(q, (.0012 * K, .0066 * K, .0020 * K)")
rep("P.lock(x, (.0062 * w, .0078 * w, .0040 * w)","P.lock(x, (.0022 * w, .0078 * w, .0040 * w)")
rep("    stray(P, list(X), 30,","""    for s in (-1, 1):                                          # along the parting: tufts and single hairs rooted unevenly in it, over the starts of the locks, so it has no edge
        m = many(64); t = (np.arange(m) + r.uniform(0, 1, m)) / m * 1.04 - .01; q = A + (B - A) * t[:, None]; q[:, 0] += s * np.abs(r.normal(.0002, .0022, m)); q = unit(q - C); Y = trace(H, q, np.full(m, float(s)), dict(o, thick=o['thick'] * [1, 1.1], skin=.0010), np.full(m, .075 * K), 24)[0]
        for x in Y: w = r.uniform(.75, 1.3) * K; e = max(int(24 * r.uniform(.45, 1.)), 8); P.lock(x[:e], (.0024 * w, .0064 * w, .0036 * w), 6, 9, 2, roll=r.normal(0, .2), layer=8, side=r.choice([-1, 1]), v=(0, .985), far=False)
        hairs(P, list(Y), 60, width=.005, out=(.0002, .0020), wander=.005, rows=6)
    stray(P, list(X), 30,""")
open(F,'w').write(s)
F='/home/user/Esmaru-/tools/people/cast/soren-moss.py'; s=open(F).read()
a=s.index("    # across the brow from temple"); b=s.index("    for sg in (-1, 1):\n        M.line(cv((sg * .0112")
s=s[:a]+'''    folds(M, K)
'''+s[b:]
rep("def marks(M, K):",'''def folds(M, K):
    """five long folds across the brow, temple to temple. A crease laid by nearest points steps where the forehead leans back, so these are measured along
    the skin instead: how far above or below its own line a point lies. Each is a wide soft hollow with a thin crease at the bottom, and the skin
    stands a little between them; deep in one place and shallow in another, never cut off"""
    a = M.a; x, y, N = a['x'], a['y'], a['N']; r = np.random.default_rng(86); on = np.where(a['sk'] & (y > 1.530) & (y < 1.585) & (a['z'] > .02))[0]; X, Y = x[on], y[on]
    lean = 1 / np.clip(N[on, 2] / np.hypot(N[on, 1], N[on, 2]), .35, 1); keep = a['clear'][on]
    for h, dip, d, L, off in ((1.5385, .0012, .42, .034, .004), (1.5440, .0016, .85, .043, -.003), (1.5497, .0015, 1., .047, .002), (1.5552, .0012, .90, .046, -.002), (1.5602, .0008, .60, .040, .005)):
        u = (X - off) / L; p = r.uniform(0, 6.28, 4); sway = .00055 * np.sin(u * 2.6 + p[0]) + .00028 * np.sin(u * 6.1 + p[1]); D = (Y - (h - dip * np.exp(-(X / .012) ** 2) - .0034 * np.abs(u) ** 2.6 + sway)) * lean * 1000
        k = d * (1 - K.S(.55, 1.08, np.abs(u))) * (.80 + .16 * np.sin(u * 4.3 + p[2]) + .10 * np.sin(u * 9.7 + p[3])) * keep; wide, thin = np.exp(-(D / 1.75) ** 2), np.exp(-((D + .15) / .55) ** 2); swell = np.exp(-((np.abs(D) - 3.2) / 1.7) ** 2)
        M.H[on] += k * (-.34 * wide - .17 * thin + .10 * swell); M.c[on] += (k * (.35 * wide + .55 * thin))[:, None] * [-.10, -.165, -.17]


def marks(M, K):''')
rep("1.4960 - k * .0040)), .20, .6, both=False)          # beside","1.4960 - k * .0040)), .08, .7, both=False)          # beside")
open(F,'w').write(s)
