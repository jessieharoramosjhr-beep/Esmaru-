"""python facelab.py <out.jpg> <slug (for bones)> <variants.py> [names,] [skin.png]: face shapes side by side with a painted skin on them (no browser)
variants.py holds V = {name: FACE dict}"""
import sys, json, os, runpy; sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/Esmaru-/tools/people'); import bpy; from person import *; from PIL import Image
from scipy.ndimage import map_coordinates as MC, gaussian_filter as GF
S = '/tmp/claude-0/s/205418869059/scratchpad/'; tpl = S + 'work2/' + ('template-bare.npz' if os.environ.get('BARE') else 'template.npz'); t = np.load(tpl, allow_pickle=True); base = Base(); Base.__init__ = lambda s: s.__dict__.update(base.__dict__)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.maximum(c, 0) + .055) / 1.055) ** 2.4); srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
mix = lambda a, b, t: a + (b - a) * t
IRIS = [[.0155, .0082, .0047], [.0430, .0190, .0080]]


def draw(p, tex, W=560, h=.132, views=(0, 35, 90), up=-.012):
    eyes = p.eyes; nh = p.nh; Ps, Ns, Is, UVs, Ks, As = [p.P], [p.N], [p.I], [p.UV], [np.where(np.arange(len(p.P)) < nh, 0., 1.)], [np.clip(np.r_[t['hao'], np.full(len(p.P) - nh, .8)] * 1.1, 0, 1)]
    for x, k in zip(p.x, (3., 4.)): Is.append(x['I'] + sum(map(len, Ps))); Ps.append(x['P']); Ns.append(normals(x['P'], x['I'])); UVs.append(np.zeros((len(x['P']), 2))); Ks.append(np.full(len(x['P']), k)); As.append(np.full(len(x['P']), .2))
    for x, y, zz, r in eyes:
        th, ph = np.meshgrid(np.linspace(0, np.pi, 90), np.linspace(0, 2 * np.pi, 48)); n = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1).reshape(-1, 3); q = np.arange(48 * 90).reshape(48, 90); tt = np.concatenate([np.stack([q[:-1, :-1], q[1:, :-1], q[1:, 1:]], -1).reshape(-1, 3), np.stack([q[:-1, :-1], q[1:, 1:], q[:-1, 1:]], -1).reshape(-1, 3)])
        Is.append(tt + sum(map(len, Ps))); Ps.append(n * r + [x, y, zz]); Ns.append(n); UVs.append(n[:, :2] * r * 1000); Ks.append(np.full(len(n), 2.)); As.append(np.full(len(n), .75))
    P, N, I, U, K, Ao = map(np.concatenate, (Ps, Ns, Is, UVs, Ks, As)); cy = eyes[:, 1].mean() + up; cz = eyes[:, 2].mean() - .06; out = []; T0 = tex.shape[0]
    for a in views:
        a = -np.radians(a); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); q = (P - [0, cy, cz]) @ R.T; n = N @ R.T; q[:, :2] *= (1.25 / (1.25 - q[:, 2:])); o = np.argsort(q[I][:, :, 2].mean(1)); T = I[o]; uv = q[:, :2] / (2 * h) + .5; ok = (np.abs(q[T][:, :, :2]).max(2) < h * 1.15).all(1); im, m = raster(uv, T[ok], W * 2, W * 2, np.concatenate([n, U, K[:, None], Ao[:, None]], 1))
        nn = im[..., :3] / np.maximum(np.linalg.norm(im[..., :3], axis=2, keepdims=True), 1e-6); k = np.round(im[..., 5]); ao = im[..., 6]; col = np.zeros(im.shape[:2] + (3,)) + np.array([.10, .055, .032]); f = (k == 0) & m; uu = im[f][:, 3:5]; col[f] = lin(np.stack([MC(tex[..., c], [(1 - uu[:, 1]) * T0 - .5, uu[:, 0] * T0 - .5], order=1, mode='nearest') for c in range(3)], 1)); b = (k == 1) & m; ref = np.median(col[f], 0); col[b] = ref
        e = (k == 2) & m; rr = np.hypot(im[..., 3], im[..., 4]); eye = np.array([.42, .37, .31]) * (1 - .45 * smoothstep(5.5, 9.5, rr))[..., None]; ir = mix(np.array(IRIS[1]), np.array(IRIS[0]), smoothstep(3.6, 5.9, rr)[..., None]); eye = np.where((rr < 5.9)[..., None], ir, eye); eye = np.where((rr < 2.1)[..., None], .002, eye); col[e] = eye[e]; col[(k == 3) & m] = [.4, .35, .27]; col[(k == 4) & m] = [.2, .05, .045]
        L1 = np.array([-.45, .55, .70]); L1 /= np.linalg.norm(L1); L2 = np.array([.85, .15, .35]); L2 /= np.linalg.norm(L2); H = L1 + [0, 0, 1]; H /= np.linalg.norm(H); d = nn @ L1; key = np.clip((d + .12) / 1.12, 0, 1) * np.clip(ao * 1.35, 0, 1); lit = key[..., None] * np.array([2.7, 2.45, 2.1]) + (np.clip(nn @ L2, 0, 1) * ao * .35)[..., None] * np.array([.8, .9, 1.1]) + ((.42 + .18 * nn[..., 1]) * ao)[..., None] * np.array([.95, .95, 1.])
        fr = np.clip(1 - nn[..., 2], 0, 1) ** 5; spec = (np.clip(nn @ H, 0, 1) ** 26 * .055 + np.clip(nn @ H, 0, 1) ** 8 * .018) * key + fr * .03 * ao; spec = np.where(e, np.clip(nn @ H, 0, 1) ** 400 * 1.5, spec); c = col * lit + spec[..., None]; c = c / (1 + c * .35); c = srgb(np.clip(c * 1.25, 0, 1)); bg = np.linspace(.36, .20, W * 2)[:, None, None] * np.array([1., .95, .88]); c = np.where(m[..., None], c, bg); out.append(np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype('u1')).resize((W, W), Image.LANCZOS)))
    return np.concatenate(out, 1)


if __name__ == '__main__':
    out, slug, vf = sys.argv[1:4]; V = runpy.run_path(vf)['V']; names = sys.argv[4].split(',') if len(sys.argv) > 4 and sys.argv[4] else list(V); tx = sys.argv[5] if len(sys.argv) > 5 else S + 'work2/ivo-reed/skin.png'; tex = np.asarray(Image.open(tx).convert('RGB')).astype(float) / 255; rows = []
    from PIL import ImageDraw
    for n in names: faces.FACES[slug] = V[n]; p = Body(tpl, S + 'people2/' + slug + '.json', slug); r = Image.fromarray(draw(p, tex)); ImageDraw.Draw(r).text((8, 8), n, fill=(255, 255, 255)); rows.append(np.asarray(r))
    Image.fromarray(np.concatenate(rows, 0)).save(out, quality=92)
