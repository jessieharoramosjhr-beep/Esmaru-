"""quick look: his mesh from any side, in clay, in a second"""
import ctypes, os, subprocess, numpy as np
from PIL import Image, ImageDraw
ME = os.environ.get('SHOULDER_WORK', '/tmp/shoulder'); T_ = os.path.dirname(os.path.abspath(__file__)) + '/'; os.makedirs(ME, exist_ok=True)
def lib(nm):
    so = f'{ME}/{nm}.so'; src = T_ + nm + '.cpp'
    if not os.path.exists(so) or os.path.getmtime(so) < os.path.getmtime(src): subprocess.run(['g++', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', so, src], check=True)
    return ctypes.CDLL(so)
L = lib('ras'); pd = np.ctypeslib.ndpointer
L.ras.argtypes = [pd('f8'), pd('i4'), ctypes.c_int, ctypes.c_int, ctypes.c_int, pd('i4'), pd('f4'), pd('f4'), pd('f4')]
G = np.array([-1., 1., -1.])
def ras(P, T, W, H):
    i = np.full(W * H, -1, 'i4'); a = np.zeros(W * H, 'f4'); b = np.zeros(W * H, 'f4'); z = np.full(W * H, -1e9, 'f4'); P = np.ascontiguousarray(P, 'f8'); T = np.ascontiguousarray(T, 'i4'); L.ras(P, T, len(T), W, H, i, a, b, z)
    return i.reshape(H, W), a.reshape(H, W), b.reshape(H, W), z.reshape(H, W)
def nrm(P, T, weld=True):
    if weld: _, f, inv = np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
    else: f = inv = np.arange(len(P))
    Q = P[f]; t = inv[T]; n = np.zeros_like(Q); c = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]])
    for k in range(3): np.add.at(n, t[:, k], c)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-20; return n[inv]
def cam(az, at, wide, W, H, el=0., persp=None):
    """az 0: seen from the front (he faces +z); 90: from his left side; 180 back. at: middle of the picture; wide: metres across the height"""
    a, e = np.radians(az), np.radians(el); f = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); r = np.array([np.cos(a), 0, -np.sin(a)]); u = np.cross(f, r); s = H / wide
    def go(P):
        q = P - np.array(at); x, y, z = q @ r, q @ u, q @ f
        if persp: k = persp / (persp - z); x, y = x * k, y * k
        return np.stack([W / 2 + x * s, H / 2 - y * s, z], 1)
    return go, (r, u, f)
def pic(P, T, N=None, az=0, at=(0, .9, 0), wide=1.9, W=500, H=900, el=0., persp=3.2, key=(-.45, .75, .5), col=(.62, .42, .30), amb=.28, bump=None, UV=None, over=None, spec=.10):
    go, (r, u, f) = cam(az, at, wide, W, H, el, persp); Q = go(P); i, a, b, z = ras(Q, T, W, H); m = i >= 0; t = T[i[m]]; w = np.stack([a[m], b[m], 1 - a[m] - b[m]], 1); N = nrm(P, T) if N is None else N; n = (N[t] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    if bump is not None:   # slopes in U,V, the way the game bends its normals
        uv = (UV[t] * w[..., None]).sum(1); S = bump.shape[0]; px = np.clip((uv[:, 0] * S).astype(int), 0, S - 1), np.clip(((1 - uv[:, 1]) * S).astype(int), 0, S - 1); g = bump[px[1], px[0]]; e1, e2 = P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]; d1, d2 = UV[t[:, 1]] - UV[t[:, 0]], UV[t[:, 2]] - UV[t[:, 0]]; det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; det = np.where(np.abs(det) < 1e-14, 1e-14, det)[:, None]; Tu = (e1 * d2[:, 1:2] - e2 * d1[:, 1:2]) / det; Tv = (e2 * d1[:, 0:1] - e1 * d2[:, 0:1]) / det; Tu /= np.linalg.norm(Tu, axis=1, keepdims=True) + 1e-12; Tv /= np.linalg.norm(Tv, axis=1, keepdims=True) + 1e-12; n = n + Tu * g[:, :1] + Tv * g[:, 1:2]; n /= np.linalg.norm(n, axis=1, keepdims=True)
    k = np.array(key[0] * r + key[1] * u + key[2] * f); k /= np.linalg.norm(k); fl = -r * -.6 + f * .8; fl /= np.linalg.norm(fl); h = k + f; h /= np.linalg.norm(h)
    d = np.clip(n @ k, 0, 1) * .85 + amb * (.6 + .4 * (n @ u)) + .10 * np.clip(n @ fl, 0, 1); c = np.array(col)[None] * d[:, None] + spec * np.clip(n @ h, 0, 1)[:, None] ** 22
    if over is not None: o = (over[t] * w[..., None]).sum(1); c = c * (1 - o[:, 3:]) + o[:, :3] * o[:, 3:]
    im = np.full((H, W, 3), .10); im[m] = np.clip(c, 0, 1) ** (1 / 2.2); return (im * 255).astype('u1')
def sheet(L_, names=None, cols=None, path='o.jpg', scale=1.):
    ims = [Image.fromarray(x) if isinstance(x, np.ndarray) else x for x in L_]; h = max(i.height for i in ims); ims = [i if i.height == h else i.resize((int(i.width * h / i.height), h)) for i in ims]; cols = cols or len(ims); rows = [ims[k:k + cols] for k in range(0, len(ims), cols)]; W = max(sum(i.width for i in r) for r in rows); o = Image.new('RGB', (W, h * len(rows))); n = 0
    for y, r in enumerate(rows):
        x = 0
        for i in r:
            o.paste(i, (x, y * h))
            if names: ImageDraw.Draw(o).text((x + 5, y * h + 4), names[n], fill=(255, 255, 160))
            x += i.width; n += 1
    if scale != 1: o = o.resize((int(o.width * scale), int(o.height * scale)), Image.LANCZOS)
    o.save(ME + '/' + path, quality=92)
def load(f=os.environ.get('SHOULDER_NPZ', ME + '/mateo.npz')):
    z = dict(np.load(f, allow_pickle=True)); return z
