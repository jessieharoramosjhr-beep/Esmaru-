R='/home/user/Esmaru-/tools/hair/styles/'
EDGE='''

def rooted(P, x, w, col):
    """near the hairline no lock starts as a slab: it leaves the skin as a few hairs and is itself a finger's breadth on (Lisuna's own head does this for her)"""
    if hasattr(P, 'root'): return w, col
    az, th = angles(unit(x[:1] - P.C)); f = float(S(17, 6, (P.H.hairline(az) - th)[0] / DEG)); return (w[0] * (1 - .74 * f), w[1] * (1 - .12 * f), w[2]), int(P.rng.integers(2)) if col == 4 and f > .2 else col


def begin(P, paths, n, seed=47):
    """where the hair begins, hair by hair all the way round, nape and temples too: hardly any at the edge, more with every millimetre behind it, till they lie over the roots
    of the locks. The edge itself wanders; the fine hairs before the ear and at the nape are short, and end where they please"""
    if hasattr(P, 'root'): return
    H, K, r = P.H, P.K, np.random.default_rng(seed); az = r.uniform(-180, 180, n * 2); z = np.abs(az); az = az[(z < 88) | (z > 112)][:n]; z = np.abs(az); e = -.9 + 1.5 * value_noise(az / 7 + 60, seed) + .7 * value_noise(az / 2.3 + 90, seed + 1) + 9.5 * r.random(len(az)) ** .85; low = np.maximum(S(64, 78, z) * S(100, 88, z), S(112, 126, z)); X = paths(direction(az * DEG, H.hairline(az * DEG) - e * DEG))
    for x, k in zip(X, low):
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]; L = min(r.uniform(.022, .052) * (1 - .35 * k) * K, s[-1]); t = np.linspace(0, L, 9); y = np.stack([np.interp(t, s, x[:, c]) for c in range(3)], 1); _, nn, h = H.lift(y, 0.); y = y - nn * np.where(h < .008, (h - .0003) * (1 - S(0, .011, t)), 0)[:, None]
        T = unit(np.gradient(y, axis=0)); B = np.cross(T, nn); y = y + (B * r.normal(0, .0016 + .0016 * k) + nn * r.uniform(0, .0009)) * (t / L)[:, None] ** 1.3; wire(P.M, y, r.uniform(.000028, .000050), 5, H=H, layer=8)
'''
def sub(t, a, b, n=1): assert t.count(a) == n, (t.count(a), a); return t.replace(a, b)
f=R+'slick-braid.py'; t=open(f).read()
t=sub(t,'from groom import *\n','from groom import *\n'+EDGE)
t=sub(t,"P.lock(Y[i], (.0135 * w, .0175 * w, .0064 * w), r.choice([0, 1, 4], p=[.45, .35, .20]), 17, 4,","ww, col = rooted(P, Y[i], (.0135 * w, .0175 * w, .0064 * w), r.choice([0, 1, 4], p=[.45, .35, .20])); P.lock(Y[i], ww, col, 17, 4,")
t=sub(t,"scalp(P, o, 130, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0]);","scalp(P, o, 130, inner=2.5 if hasattr(P, 'root') else 7, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0]);")
t=sub(t,"n=300, span=125, inside=(-.9, 3.0))\n","n=300, span=125, inside=(-.9, 3.0)); begin(P, lambda q: pull(P, flat, q, (g, g), 24, .11)[0], 1250)\n")
open(f,'w').write(t)
f=R+'wound-knot.py'; t=open(f).read()
t=sub(t,'from groom import *\n','from groom import *\n'+EDGE)
t=sub(t,"P.lock(Y[i], (.0150 * w, .0200 * w, .0100 * w), r.choice([0, 1, 4], p=[.5, .42, .08]), 25, 4,","ww, col = rooted(P, Y[i], (.0150 * w, .0200 * w, .0100 * w), r.choice([0, 1, 4], p=[.5, .42, .08])); P.lock(Y[i], ww, col, 25, 4,")
t=sub(t,"top = spread(66,","top = spread(110,"); t=sub(t,"P.lock(x, (.0060 * w, .0095 * w, .0040 * w)","P.lock(x, (.0035 * w, .0060 * w, .0022 * w)")
t=sub(t,"scalp(P, o, 130, paths=lambda q: pull(P, dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0040]]), skin=.0007), q, (g, g), 24, .15)[0], tip=True)","flat = dict(o, thick=np.array([[0, .0008], [.03, .0016], [.6, .0040]]), skin=.0007); scalp(P, o, 130, inner=2.5 if hasattr(P, 'root') else 7, paths=lambda q: pull(P, flat, q, (g, g), 24, .15)[0], tip=True)")
t=sub(t,"n=300, span=118, inside=(-.9, 3.0))\n","n=300, span=118, inside=(-.9, 3.0)); begin(P, lambda q: pull(P, flat, q, (g, g), 24, .11)[0], 620)\n")
t=sub(t,"plait(P, band, .0112 * K, .0030,","plait(P, band, .0112 * K, .0014,")
for a,b in (("strips=2, drop=.29, off=.0024, w=(.0028, .0056, .0014), hairs=11, rows=26,","strips=3, drop=.29, off=.0024, w=(.0013, .0026, .0007), hairs=17, rows=34,"),("strips=2, drop=.30, off=.0024, w=(.0024, .0050, .0012), hairs=10, rows=24,","strips=3, drop=.30, off=.0024, w=(.0012, .0024, .0006), hairs=17, rows=34,")): t=sub(t,a,b)
t=sub(t,"strips=2, drop=.27, off=.0028, w=(.0030, .0066, .0015), hairs=12, rows=26,","strips=3, drop=.27, off=.0028, w=(.0014, .0030, .0007), hairs=17, rows=34,",2)
open(f,'w').write(t)
