"""Quick pictures without the game: python tools/wear/view.py <set> drape|place      (sun, shadow and sky light; no weave)"""
import numpy as np, os, sys
from PIL import Image
import cut
from body import Body, IDLE, SEW

SUN = (.55, .75, .6)
def shot(P, N, col, T, yaw=0, at=(0, .92, 0), high=1.95, size=(440, 760), sun=SUN, aa=3, pitch=0, air=None):
    a, b = np.radians(yaw), np.radians(pitch); F = -np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)]); R = np.array([np.cos(a), 0, -np.sin(a)]); U = np.cross(R, F); d = 4.; at = np.array(at, float); cam = np.r_[at - F * d, R, U, F, high / 2 / d]; W, H = size
    s = np.array(sun, float); s = s / np.linalg.norm(s); L = R * s[0] + np.array([0, 1, 0]) * s[1] - np.array([F[0], 0, F[2]]) * s[2]; out = np.zeros((H, W, 3), np.float32); air = sky(P, N, T) if air is None else air; cut.C('q_picture', W, H, cut.f8(cam), len(P), cut.f8(P), cut.f8(N), cut.f8(col), cut.f8(air), len(T), cut.i4(T), cut.f8(L), aa, out); return out


sky = lambda P, N, T: cut.open_air(P + N * 5e-4, N, P, T, .30, 24)


def join(L):
    """several (points, triangles, colour) as one"""
    P, N, C, T, n = [], [], [], [], 0
    for p, t, c in L: P.append(p); N.append(cut.normals(p, t)); C.append(np.broadcast_to(c, (len(p), 3))); T.append(np.asarray(t) + n); n += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(C), np.concatenate(T)


def sheet(L, views, path, **o):
    P, N, C, T = join(L); o.setdefault('air', sky(P, N, T)); im = np.concatenate([shot(P, N, C, T, **{**o, **v}) for v in views], 1); Image.fromarray((im * 255).clip(0, 255).astype(np.uint8)).save(path, quality=92); return path


SKIN = np.array([.33, .19, .115])
def drape(name, kind='drape', views=None, tag='', **o):
    M = cut.load(name); B = Body(M.WHO); st = cut.Set(name, B); M.cut(st, B); z = np.load(f'{cut.WORK}/{name}/{kind}.npz'); X, T, pc = z['X'], z['T'], z['pc']; dye = np.array([p.cloth.dye for p in st.pieces])[pc]; pose = SEW if kind in ('place', 'sewn', 'hangs') else IDLE
    if kind == 'drape': x = X; of = z['of']; n = cut.normals(np.stack([np.bincount(of, X[:, k]) / np.bincount(of) for k in range(3)], 1), of[T])[of]
    L = [(B.put(pose), B.T, SKIN), (X, T, dye)]; return sheet(L, views or [dict(yaw=0), dict(yaw=35), dict(yaw=90), dict(yaw=180)], f'{cut.WORK}/{name}/{kind}{tag}.jpg', **o)


if __name__ == '__main__': print(drape(sys.argv[1], *(sys.argv[2:3] or ['drape'])))
