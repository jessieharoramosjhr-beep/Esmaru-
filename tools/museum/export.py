"""From the light Blender worked out to what the game loads: python export.py BAKEDIR TEXDIR OUTDIR
  museum.bin   the faces: per point place (3 int16, 1/600 m), sheet, normal (4 int8), place in the light map (2 uint16), place in its own picture (2 uint16); then the triangles
  museum.json  which faces are which, the glass, what is solid, the floors, the ramps, the lamps, the places
  light-*.jpg  the light: root of light / RANGE, 0 to 255          air.bin  the light in the air for people: six sides for each place
  *.jpg        the surfaces
In the game x is the same, up is y, and north (towards the city) is minus z."""
import sys, os, json, ctypes, glob; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import building, scene
from geo import pack
RANGE, UNIT, SHEETS = 2.4, 600, ['hall', 'floor']
SIZE = {'hall': 2048, 'floor': 2048}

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
            if min(W, H) >= 10 and W * H >= 500: q = oidn(np.pad(p, ((E, E), (E, E), (0, 0)), 'edge'))[E:-E, E:-E]
            elif W * H > 4:
                g = np.pad(p, ((1, 1), (1, 1), (0, 0)), 'edge'); q = (g[1:-1, 1:-1] * 2 + g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]) / 6
            else: q = np.broadcast_to(p.mean((0, 1)), p.shape)
        o[y - pad:y + H + pad, x - pad:x + W + pad] = np.pad(q, ((pad, pad), (pad, pad), (0, 0)), 'edge')
    return o

def game(v): v = np.asarray(v, float); return np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)

def main(bakes, tex, out):
    os.makedirs(out, exist_ok=True); K = building.build(); where, used = pack(K.charts, SIZE); J = dict(unit=UNIT, range=RANGE, groups=[], glass=[], solids=[], floors=[], ramps=[], lamps=[], places=K.places, rooms=building.ROOMS, mats={})
    for n in SHEETS:
        p = f'{bakes}/{n}.npy'
        if not os.path.exists(p): print('no light for', n); continue
        a = np.load(p)[..., :3]; S = SIZE[n]; o = smooth(a, [(w, c) for w, c in zip(where, K.charts) if w and w[0] == n]); v = np.sqrt(np.clip(o / RANGE, 0, 1)); im = Image.fromarray((v[::-1] * 255 + np.random.default_rng(1).random(v.shape)).clip(0, 255).astype(np.uint8)); im.save(f'{out}/light-{n}.jpg', quality=93, subsampling=0); im.resize((S // 2, S // 2), Image.LANCZOS).save(f'{out}/light-{n}-1k.jpg', quality=92, subsampling=0); print(n, 'light: middle %.3f, brightest %.2f, past the range %.4f' % (np.median(o[o > 0]), o.max(), (o > RANGE).mean()))
    V, I, at, first = [], [], 0, 0
    for (mat, zone), g in sorted(K.groups.items(), key=lambda q: (q[0][1], q[0][0])):
        P, N, ST, C = game(g.P), game(g.N), np.array(g.ST, float), np.array(g.C); W = np.array([(w[1], w[2], w[3], w[4]) for w in (where[c] for c in C)]); sheet = where[C[0]][0]; S = SIZE[sheet]; lm = (W[:, :2] + ST * W[:, 2:]) / S; lm[:, 1] = 1 - lm[:, 1]
        # triangles of more than 65 thousand points go into several groups
        T = np.array(g.I); n = len(P); v = np.zeros(n, dtype=[('p', '<i2', 3), ('s', '<i2'), ('n', 'i1', 4), ('l', '<u2', 2), ('u', '<u2', 2)]); v['p'] = np.round(P * UNIT); v['n'][:, :3] = np.round(N * 127); v['l'] = np.round(lm.clip(0, 1) * 65535); v['u'] = np.round(np.array(g.UV).clip(0, 1) * 65535); assert n < 65536, (mat, zone, n)
        V.append(v); I.append(T.astype('<u2').reshape(-1)); lo, hi = P.min(0), P.max(0)
        J['groups'].append(dict(m=mat, z=zone, s=SHEETS.index(sheet), v=at, n=int(T.size), i=first, b=[*(round(float(q), 2) for q in lo), *(round(float(q), 2) for q in hi)])); at += n; first += int(T.size)
    V, I = np.concatenate(V), np.concatenate(I); J['points'], J['indices'] = len(V), len(I); open(f'{out}/museum.bin', 'wb').write(V.tobytes() + I.tobytes())
    r = lambda q: [round(float(x), 3) for x in q]; kinds = ['window', 'door', 'guard', 'case']
    for q, k, z in K.glass: J['glass'].append([kinds.index(k), list(building.LV).index(z) if z in building.LV else 1] + [x for p in q for x in r(game(p))])
    J['solids'] = [r(s[:6]) + [s[6]] for s in K.solids]; J['floors'] = [r(f) for f in K.floors]; J['ramps'] = [r(f) for f in K.ramps]; J['lamps'] = [[l[0]] + r(l[1:]) for l in K.lamps]; J['mats'] = {k: dict(c=m['c'], r=m['r'], metal=m.get('metal', 0), tex=m.get('tex'), m=m.get('m', 1), emit=m.get('emit', 0)) for k, m in scene.MATS.items()}; J['sun'] = r(game(scene.SUN)); J['airstep'] = 2.0
    json.dump(J, open(f'{out}/museum.json', 'w'), separators=(',', ':'))
    if os.path.exists(f'{bakes}/probe.npy'):
        a = np.load(f'{bakes}/probe.npy')[..., :3]; import bake; n = len(bake.probes(K)); q = np.zeros((n, 6, 3))
        for i in range(n):
            for k in range(6): j = i * 6 + k; x, y = (j % 96) * 2, (j // 96) * 2; q[i, k] = a[y:y + 2, x:x + 2].mean((0, 1))
        (np.sqrt((q / RANGE).clip(0, 1)) * 255 + .5).astype(np.uint8).tofile(f'{out}/air.bin'); print('air', n)
    for n in ('stone', 'flute', 'floor', 'porch', 'grain', 'walnut'):
        for k, s in (('col', 90), ('nor', 90)):
            p = f'{tex}/{n}.{k}.png'
            if os.path.exists(p): im = Image.open(p).convert('RGB'); im.save(f'{out}/{n}-{k}.jpg', quality=s)
        p = f'{tex}/{n}.rgba.png'
        if os.path.exists(p): Image.open(p).getchannel('A').convert('L').save(f'{out}/{n}-gloss.jpg', quality=88)
    print('points', len(V), 'triangles', len(I) // 3, 'groups', len(J['groups']), {os.path.basename(f): os.path.getsize(f) // 1024 for f in sorted(glob.glob(out + '/*'))})
if __name__ == '__main__': main(*sys.argv[1:])
