"""face shapes side by side, no hair, painted grey light: python face_lab.py out.jpg who variants.py [size]   variants.py holds V = {name: FACE dict}"""
import sys, json, os, time, runpy
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/Esmaru-/tools/people'); import bpy; from person import *; from PIL import Image, ImageDraw
S = '/tmp/claude-0/s/205418869059/scratchpad/'; tpl = S + 'work2/template.npz'; t = np.load(tpl, allow_pickle=True); base = Base(); Base.__init__ = lambda s: s.__dict__.update(base.__dict__)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def draw(p, W=460, h=.135, views=(0, -38, -90)):
    eyes = p.eyes; Ps, Ns, Is, Cs = [p.P], [p.N], [p.I], [np.where((p.part == 2)[:, None], [.6, .3, .25], np.where((p.part == 3)[:, None], [.4, .12, .12], [.66, .46, .34]))]
    ao = np.r_[t['hao'], np.full(len(p.P) - p.nh, .7)]; As = [np.clip(ao * 1.15, 0, 1)]
    for x, c in zip(p.x, ([.95, .9, .8], [.7, .3, .3])): Is.append(x['I'] + sum(map(len, Ps))); Ps.append(x['P']); Ns.append(normals(x['P'], x['I'])); Cs.append(np.tile(c, (len(x['P']), 1))); As.append(np.full(len(x['P']), .2))
    for x, y, zz, r in eyes:
        th, ph = np.meshgrid(np.linspace(0, np.pi, 40), np.linspace(0, 2 * np.pi, 48)); n = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1).reshape(-1, 3); q = np.arange(48 * 40).reshape(48, 40); tt = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)]); Is.append(tt + sum(map(len, Ps))); Ps.append(n * r + [x, y, zz]); Ns.append(n); Cs.append(np.where(n[:, 2:] > .985, [.02, .02, .02], np.where(n[:, 2:] > .875, [.22, .13, .07], [.80, .77, .73]))); As.append(np.full(len(n), .55))
    P, N, I, C, Ao = map(np.concatenate, (Ps, Ns, Is, Cs, As)); cy = eyes[:, 1].mean() - .018; cz = eyes[:, 2].mean() - .05; out = []
    for a in views:
        a = np.radians(a); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); q = (P - [0, cy, cz]) @ R.T; n = N @ R.T; q[:, :2] *= (1.6 / (1.6 - q[:, 2:])); T = I[np.argsort(q[I][:, :, 2].mean(1))]; uv = q[:, :2] / (2 * h) + .5; ok = (np.abs(q[T][:, :, :2]).max(2) < h * 1.1).all(1); im, m = raster(uv, T[ok], W, W, np.concatenate([n, C, Ao[:, None]], 1)); nn = im[..., :3] / np.maximum(np.linalg.norm(im[..., :3], axis=2, keepdims=True), 1e-6); ao = im[..., 6]
        l1 = np.array([-.55, .55, .65]); l1 /= np.linalg.norm(l1); l2 = np.array([.8, .1, .45]); l2 /= np.linalg.norm(l2); d = np.clip(nn @ l1, 0, 1) * .95 * np.clip(ao * 1.5, 0, 1) + np.clip(nn @ l2, 0, 1) * .22 + (.24 + .12 * nn[..., 1]) * ao * 1.4; c = np.clip(im[..., 3:6] * d[..., None], 0, 1) ** .62; c[~m] = .16; out.append((c * 255).astype('u1'))
    return np.concatenate(out, 1)
if __name__ == '__main__':
    out, who, vf = sys.argv[1:4]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 460; V = runpy.run_path(vf)['V']; rows = []
    for nm, f in V.items():
        t0 = time.time(); w = f.get('who', who); src = f.get('dump', w)
        if 'same' in f: pass
        else: faces.FACES[w] = f
        p = Body(tpl, S + 'people2/' + src + '.json', w); im = Image.fromarray(draw(p, W)); ImageDraw.Draw(im).text((8, 8), nm, fill=(255, 230, 120)); rows.append(np.asarray(im)); print(nm, round(time.time() - t0, 1), 's, eyes', p.eyes.round(3).tolist())
    Image.fromarray(np.concatenate(rows, 0)).save(out, quality=92)
