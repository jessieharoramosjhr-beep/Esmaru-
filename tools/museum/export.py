"""From the light Blender worked out to what the game loads: python export.py BAKEDIR TEXDIR OUTDIR
  museum.bin   the faces: per point place (3 int16, 1/600 m), sheet, normal (4 int8), place in the light map (2 uint16), place in its own picture (2 uint16); then the triangles
  museum.json  which faces are which, the glass, what is solid, the floors, the ramps, the lamps, the places
  light-*.jpg  the light: root of light / RANGE, 0 to 255          air.bin  the light in the air for people: six sides for each place
  *.jpg        the surfaces
In the game x is the same, up is y, and north (towards the city) is minus z."""
import sys, os, json, ctypes, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import building, exhibits, scene
from geo import pack, coarser
LAB = os.environ.get('PART') == 'lab'; NAME = 'lab' if LAB else 'museum'      # PART=lab: the lab under it, lab.bin and lab.json
RANGE, UNIT, SHEETS = 2.4, 600, ['lab'] if LAB else ['hall', 'floor']
SIZE = {'lab': 2048, 'hall': 2048, 'floor': 2048}

DEV = {}
def oidn(a):
    """Intel's Open Image Denoise, the one that lies inside Blender, asked as for a picture with a wide range of light"""
    if DEV: L, dv = DEV['L'], DEV['dv']; return run(L, dv, a)
    import importlib.util; d = importlib.util.find_spec('bpy').submodule_search_locations[0]; L = ctypes.CDLL(glob.glob(d + '/**/libOpenImageDenoise.so.2', recursive=True)[0]); P = ctypes.c_void_p
    L.oidnNewDevice.restype = L.oidnNewFilter.restype = P; L.oidnNewDevice.argtypes = [ctypes.c_int]; L.oidnCommitDevice.argtypes = [P]; L.oidnNewFilter.argtypes = [P, ctypes.c_char_p]; L.oidnSetSharedFilterImage.argtypes = [P, ctypes.c_char_p, P, ctypes.c_int] + [ctypes.c_size_t] * 5; L.oidnSetFilterBool.argtypes = [P, ctypes.c_char_p, ctypes.c_bool]; L.oidnCommitFilter.argtypes = L.oidnExecuteFilter.argtypes = [P]; L.oidnGetDeviceError.argtypes = [P, ctypes.POINTER(ctypes.c_char_p)]; L.oidnGetDeviceError.restype = ctypes.c_int
    L.oidnReleaseFilter.argtypes = [P]; dv = L.oidnNewDevice(1); L.oidnCommitDevice(dv); DEV.update(L=L, dv=dv); return run(L, dv, a)
def run(L, dv, a):
    c = np.ascontiguousarray(a[..., :3], np.float32); o = np.zeros_like(c); f = L.oidnNewFilter(dv, b'RT'); h, w = c.shape[:2]
    L.oidnSetSharedFilterImage(f, b'color', c.ctypes.data, 3, w, h, 0, 0, 0); L.oidnSetSharedFilterImage(f, b'output', o.ctypes.data, 3, w, h, 0, 0, 0); L.oidnSetFilterBool(f, b'hdr', True); L.oidnCommitFilter(f); L.oidnExecuteFilter(f); L.oidnReleaseFilter(f); m = ctypes.c_char_p()
    if L.oidnGetDeviceError(dv, ctypes.byref(m)): print('denoise:', m.value); return c
    return o

def smooth(a, pieces, pad=2):
    """each piece of the light by itself: the large ones through the denoiser, the small ones softened, and every edge carried over the gap around it. Nothing runs from one piece into the next."""
    o = np.zeros_like(a, dtype=np.float32); E = 12
    for w, c in pieces:
        x, y, W, H = w[1], w[2], max(1, round(c[0] * w[3])), max(1, round(c[1] * w[4])); p = a[y:y + H, x:x + W].astype(np.float32); bad = p.sum(-1) <= 0                     # a point nobody can see: behind a pier, under a block
        if bad.all(): q = p
        else:
            k = 0
            while bad.any() and k < 64:
                s, m = np.zeros_like(p), np.zeros(bad.shape, np.float32); g = np.pad(np.where(bad[..., None], 0, p), ((1, 1), (1, 1), (0, 0))); h = np.pad((~bad).astype(np.float32), 1)
                for dy, dx in ((0, 1), (2, 1), (1, 0), (1, 2)): s += g[dy:dy + H, dx:dx + W]; m += h[dy:dy + H, dx:dx + W]
                new = bad & (m > 0); p[new] = s[new] / m[new][:, None]; bad = bad & ~new; k += 1
            if W * H > 4:
                e, f = max(E, (40 - H + 1) // 2), max(E, (40 - W + 1) // 2); q = oidn(np.pad(p, ((e, e), (f, f), (0, 0)), 'symmetric'))[e:-e, f:-f]   # a narrow strip is laid out mirrored on both sides: then the denoiser sees grain as grain, not as stripes
            else: q = np.broadcast_to(p.mean((0, 1)), p.shape)
        o[y - pad:y + H + pad, x - pad:x + W + pad] = np.pad(q, ((pad, pad), (pad, pad), (0, 0)), 'edge')
    return o

def soften(L, T, P, n=3):
    """the light in the points of a thing: what cannot be seen takes it from its neighbours, and all of it is evened out a little along the faces"""
    L = np.array(L, float); _, k = np.unique(np.round(P, 4), axis=0, return_inverse=True); k = k.reshape(-1); m = k.max() + 1; c = np.bincount(k); ok = (L.sum(1) > 1e-5).astype(float); w = np.maximum(np.bincount(k, ok), 1e-9); Q = np.stack([np.bincount(k, L[:, a] * ok) for a in range(3)], 1) / w[:, None]; good = np.bincount(k, ok) > 0; E = np.unique(np.sort(np.concatenate([k[T[:, [0, 1]]], k[T[:, [1, 2]]], k[T[:, [2, 0]]]]), axis=1), axis=0)
    for q in range(n + 5):
        g = good.astype(float); s = np.stack([np.bincount(E[:, 0], Q[E[:, 1], a] * g[E[:, 1]], m) + np.bincount(E[:, 1], Q[E[:, 0], a] * g[E[:, 0]], m) for a in range(3)], 1); d = np.bincount(E[:, 0], g[E[:, 1]], m) + np.bincount(E[:, 1], g[E[:, 0]], m); new = ~good & (d > 0); Q[new] = s[new] / d[new][:, None]
        if q < n: both = good & (d > 0); Q[both] = Q[both] * .45 + .55 * s[both] / d[both][:, None]
        good |= new
    return Q[k]

THIN = {'books': .004, 'seat': .009, 'rock': .012, 'leaf': .004, 'dress': .005, 'pot': .004, 'pots': .006}
def thin(v, L, T, P, N, UV, cell):
    """points closer together than one sees from where she can stand become one (never over a seam of the picture or an edge)"""
    key = np.concatenate([np.floor(P / cell).astype(int), (np.abs(N) > .45) * np.sign(N).astype(int), np.round(np.array(UV) * 20).astype(int)], 1); _, f, k = np.unique(key, axis=0, return_index=True, return_inverse=True); k = k.reshape(-1); T = k[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])]; return f, T
def game(v): v = np.asarray(v, float); return np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)

def plan():
    if LAB: import lab; return lab
    return building
def main(bakes, tex, out):
    os.makedirs(out, exist_ok=True); K = plan().build(); where, used = pack(K.charts, SIZE); J = dict(unit=UNIT, range=RANGE, groups=[], glass=[], solids=[], floors=[], ramps=[], lamps=[], places=K.places, rooms={} if LAB else building.ROOMS, mats={})
    for n in SHEETS:
        p = f'{bakes}/{n}.npy'
        if not os.path.exists(p): print('no light for', n); continue
        a = np.load(p)[..., :3]; S = SIZE[n]; o = smooth(a, [(w, c) for w, c in zip(where, K.charts) if w and w[0] == n]); v = np.sqrt(np.clip(o / RANGE, 0, 1)); im = Image.fromarray((v[::-1] * 255 + np.random.default_rng(1).random(v.shape)).clip(0, 255).astype(np.uint8)); im.save(f'{out}/light-{n}.jpg', quality=93, subsampling=0); im.resize((S // 2, S // 2), Image.LANCZOS).save(f'{out}/light-{n}-1k.jpg', quality=92, subsampling=0); print(n, 'light: middle %.3f, brightest %.2f, past the range %.4f' % (np.median(o[o > 0]), o.max(), (o > RANGE).mean()))
    V, I, at, first = [], [], 0, 0; T0 = np.load(f'{bakes}/things.npy')[:, :3] if os.path.exists(f'{bakes}/things.npy') else None; vo = {}; o = 0
    for k, g in K.groups.items():
        if g.vl: vo[k] = o; o += len(g.P)                                          # the order bake.py had them in
    if T0 is not None and len(T0) != o: print('the light of the things belongs to another building: bake them again', len(T0), o); T0 = None
    for (mat, zone), g in sorted(K.groups.items(), key=lambda q: (q[0][1], q[0][0])):
        P, N, T = game(g.P), game(g.N), np.array(g.I); n = len(P); lo, hi = P.min(0), P.max(0); mid = (lo + hi) / 2; unit = max(float((hi - lo).max()) / 2 / 32000, 1e-6); assert n < 65536, (mat, zone, n)
        v = np.zeros(n, dtype=[('p', '<i2', 3), ('s', '<i2'), ('n', 'i1', 4), ('l', 'u1', 4), ('u', '<u2', 2)]); v['p'] = np.round((P - mid) / unit); v['n'][:, :3] = np.round(N * 127); v['u'] = np.round(np.array(g.UV).clip(0, 1) * 65535); E = dict(m=mat, z=zone.replace('*', ''), v=at, n=int(T.size), i=first, o=[round(float(q), 4) for q in mid], u=unit, b=[*(round(float(q), 2) for q in lo), *(round(float(q), 2) for q in hi)])
        if g.vl:
            L = T0[vo[(mat, zone)]:][:n] if T0 is not None else np.full((n, 3), .3); L = soften(L, T, P); v['l'][:, :3] = np.round(np.sqrt((L / RANGE).clip(0, 1)) * 255); E['vl'] = 1
        else:
            ST, C = np.array(g.ST, float), np.array(g.C); W = np.array([(w[1], w[2], w[3], w[4]) for w in (where[c] for c in C)]); sheet = where[C[0]][0]; S = SIZE[sheet]; lm = (W[:, :2] + ST * W[:, 2:]) / S; lm[:, 1] = 1 - lm[:, 1]; v['l'] = np.round(lm.clip(0, 1) * 65535).astype('<u2').view('u1').reshape(-1, 4); E['s'] = SHEETS.index(sheet)
        kept = np.arange(n)
        if g.vl and len(T) > 600 and mat not in ('signs', 'guide', 'letter', 'brass', 'steel'):
            f, T = thin(v, None, T, P, N, g.UV, THIN.get(mat, .0032)); v, P, N = v[f], P[f], N[f]; kept = np.asarray(f); n = len(P); E['n'] = int(T.size)
        for m9, z9, a9, b9 in getattr(K, 'taken', []):                                  # what she can take with her: its points, so the game can take them out of the picture
            if (m9, z9) == (mat, zone): w9 = np.where((kept >= a9) & (kept < b9))[0]; J.setdefault('taken', []).append([int(at + w9.min()), int(w9.max() - w9.min() + 1)]) if len(w9) else None
        V.append(v); I.append(T.astype('<u2').reshape(-1)); at += n; first += int(T.size)
        if g.vl and len(T) > 900:                                                  # for what is farther away: fewer triangles of the same points
            for name, cell in (('mid', .016), ('far', .042)):
                Q = coarser(P, N, T, cell); E[name] = [first, int(Q.size)]; I.append(Q.astype('<u2').reshape(-1)); first += int(Q.size)
        J['groups'].append(E)
    V, I = np.concatenate(V), np.concatenate(I); J['points'], J['indices'] = len(V), len(I); open(f'{out}/{NAME}.bin', 'wb').write(V.tobytes() + I.tobytes())
    r = lambda q: [round(float(x), 3) for x in q]; kinds = ['window', 'door', 'guard', 'case']
    for q, k, z in K.glass: J['glass'].append([kinds.index(k), list(plan().LV).index(z.split(':')[0]) if z.split(':')[0] in plan().LV else 1] + [x for p in q for x in r(game(p))])
    J['solids'] = [r(s[:6]) + [s[6]] for s in K.solids]; J['floors'] = [r(f) for f in K.floors]; J['ramps'] = [r(f) for f in K.ramps]; J['lamps'] = [[l[0]] + r(l[1:]) for l in K.lamps]; J['mats'] = {k: dict(c=m['c'], r=m['r'], metal=m.get('metal', 0), tex=m.get('tex'), m=m.get('m', 1), emit=m.get('emit', 0), own=m.get('own')) for k, m in scene.MATS.items()}; J['sun'] = r(game(scene.SUN)); J['airstep'] = 2.0; import bake; J['airat'] = [round(float(v), 2) for q in bake.probes(K) for v in q]      # where each of the small cubes of light hangs (plan: x, y, z)
    json.dump(J, open(f'{out}/{NAME}.json', 'w'), separators=(',', ':'))
    if os.path.exists(f'{bakes}/probe.npy'):
        a = np.load(f'{bakes}/probe.npy')[..., :3]; n = len(bake.probes(K)); q = np.zeros((n, 6, 3))
        for i in range(n):
            for k in range(6): j = i * 6 + k; x, y = (j % 96) * 2, (j // 96) * 2; q[i, k] = a[y:y + 2, x:x + 2].mean((0, 1))
        (np.sqrt((q / RANGE).clip(0, 1)) * 255 + .5).astype(np.uint8).tofile(f'{out}/' + ('lab-air.bin' if LAB else 'air.bin')); print('air', n)
    for n in ('slat',) if LAB else ('stone', 'flute', 'floor', 'porch', 'grain', 'walnut'):
        for k, s in (('col', 90), ('nor', 90)):
            p = f'{tex}/{n}.{k}.png'
            if os.path.exists(p): im = Image.open(p).convert('RGB'); im.save(f'{out}/{n}-{k}.jpg', quality=s)
        p = f'{tex}/{n}.rgba.png'
        if os.path.exists(p): Image.open(p).getchannel('A').convert('L').save(f'{out}/{n}-gloss.jpg', quality=88)
    for n in ('tags',) if LAB else ('dress', 'things', 'signs', 'books', 'flags', 'guide'):
        p = f'{tex}/{n}.png'
        if os.path.exists(p): im = Image.open(p).convert('RGB'); im.save(f'{out}/{n}.jpg', quality=90); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{out}/{n}-1k.jpg', quality=88)
    print('points', len(V), 'triangles', len(I) // 3, 'groups', len(J['groups']), {os.path.basename(f): os.path.getsize(f) // 1024 for f in sorted(glob.glob(out + '/*'))})
if __name__ == '__main__': main(*sys.argv[1:])
