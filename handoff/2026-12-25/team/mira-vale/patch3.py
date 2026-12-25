R='/home/user/Esmaru-/tools/hair/styles/'
def sub(t, a, b, n=1): assert t.count(a) == n, (t.count(a), a); return t.replace(a, b)
UNDER='''

def bed(P, paths, n, inner=6.5, seed=31):
    """hair lying flat on the skin under everything else, as scalp() in groom.py, but no sheet is wider than its distance to the hairline: a broad one laid along the temple
    or the nape shows its square corner on the skin"""
    H, K = P.H, P.K; az = np.linspace(-180, 180, 361)[:-1] * DEG; T = cKDTree(H.on_scalp(direction(az, H.hairline(az)))); X = paths(spread(n, lambda d: angles(d)[1] < H.hairline(angles(d)[0]) - inner * DEG, seed, hi=1.75))
    for x in X:
        k = max(len(x) // 5, 1); a, th = angles(unit(x - P.C)); gap = np.where(th < H.hairline(a), T.query(x)[0], 0); mid = float(np.clip(1.7 * gap[k:len(x) * 3 // 4].min(), .004 * K, .026 * K)); P.lock(x, (min(.45 * mid, 1.1 * gap[0]), mid, .8 * mid), P.rng.choice([0, 1]), 10, 3, bulge=.10, layer=0, side=P.rng.choice([-1, 1]), v=(0, .75))
'''
f=R+'slick-braid.py'; t=open(f).read()
t=sub(t,"\n\ndef begin(P,",UNDER+"\n\ndef begin(P,")
t=sub(t,"scalp(P, o, 130, inner=2.5 if hasattr(P, 'root') else 7, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0]);","under = lambda q: pull(P, flat, q, (g, g), 24, .15)[0]; scalp(P, o, 130, paths=under) if hasattr(P, 'root') else bed(P, under, 230);")
assert t.count("under =")>=1
open(f,'w').write(t)
f=R+'wound-knot.py'; t=open(f).read()
t=sub(t,"\n\ndef begin(P,",UNDER+"\n\ndef begin(P,")
t=sub(t,"scalp(P, o, 130, inner=2.5 if hasattr(P, 'root') else 7, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0], tip=True)","under = lambda q: pull(P, flat, q, (g, g), 24, .15)[0]; scalp(P, o, 130, paths=under, tip=True) if hasattr(P, 'root') else bed(P, under, 230)")
t=sub(t,"plait(P, band, .0112 * K, .0014,","plait(P, band, .0112 * K, .0014 if hasattr(P, 'root') else -.0006,")
open(f,'w').write(t)
f='/home/user/Esmaru-/tools/people/cast/mira-vale.py'; t=open(f).read()
t=sub(t,"look=dict(root=[.120, .116, .109], tip=[.320, .313, .301], grey=.55, white=[.500, .494, .481]","look=dict(root=[.080, .078, .074], tip=[.235, .231, .223], grey=.48, white=[.415, .411, .402]")
t=sub(t,"tones=[.030, .024, .019, .150, .124, .096]","tones=[.024, .019, .015, .128, .107, .084]")
t=sub(t,'''        if wob == .0007 or wide == .42: return
        k, w = (.55, 1.8) if wob == .0010 else (.70, 1.7) if wide >= 1. or not both and wide == .8 else (.9, 1.1); line(q, deep * k, wide * w, both, wob, red * .3, fade)
''','''        if wob == .0007 or wide == .42: return
        k, w = (.55, 1.8) if wob == .0010 else (.70, 1.7) if wide >= 1. or not both and wide == .8 else (.9, 1.1)
        if wide * w < 1.4: line(q, deep * k, wide * w, both, wob, red * .3, fade)
        else: fold(M, K, q, deep * k, wide * w, both, fade)
''')
t=sub(t,"\n\ndef marks(M, K):",'''

def fold(M, K, q, deep, W, both, fade):
    """a wide soft fold. M.cut presses a line in no farther than 6 mm to each side: anything wider than 1.4 ends there in a step, which the light drew as a thin
    hooked scratch beside the mouth. This one runs out to nothing by itself"""
    a = M.a; P = a['P']; on = np.where(a['sk'])[0]
    for sg in ((1, -1) if both else (1,)):
        X = P[M.idx[M.tree.query(q * [sg, 1])[1]]]; t = np.linspace(0, 1, len(X)); f = K.S(0, fade[0], t) * K.S(0, fade[1], 1 - t); D, i = K.cKDTree(X).query(P[on], distance_upper_bound=.018); ok = np.isfinite(D); j, D, k = on[ok], D[ok] * 1000, deep * f[i[ok]] * (1 - a['lip'][on[ok]])
        g = np.exp(-(D / W) ** 2); M.H[j] += k * (.30 * np.exp(-((D - 2.0 * W) / (1.1 * W)) ** 2) - g); M.c[j] += (k * g)[:, None] * [-.10, -.14, -.14]


def marks(M, K):''')
open(f,'w').write(t)
