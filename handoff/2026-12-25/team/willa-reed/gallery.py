"""each shape of the base on an old woman's head, at a weight: what every name does"""
import sys, os, glob
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/Esmaru-/tools/people'); sys.path.insert(0, '/home/user/Esmaru-/tools/leads')
import faces; from leadkit import *; from PIL import Image, ImageDraw
b = Base(); Q = b.quads('body')[0]; eyeQ = b.quads('helper-l-eye', 'helper-r-eye')[0]
base = b.V.copy(); faces.macro(base, {'caucasian': .5, 'african': .5}, 0., 74.)
hq = Q[(base[Q][:, :, 1] > 5.9).all(1)]; T0 = np.concatenate([tri(hq), tri(eyeQ)]); isE = np.zeros(len(b.V), bool); isE[np.unique(eyeQ)] = True
def draw(V, W=250, h=1.45, views=(0, -50)):
    N = normals(V, T0); out = []; c = base[np.unique(hq)]; cy = c[:, 1].max() - 1.32; cz = c[:, 2].mean()
    for a in views:
        a = np.radians(a); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); q = (V - [0, cy, cz]) @ R.T; n = N @ R.T; T = T0[np.argsort(q[T0][:, :, 2].mean(1))]; uv = q[:, :2] / (2 * h) + .5; ok = (np.abs(q[T][:, :, :2]).max(2) < h * 1.05).all(1); col = np.where(isE[:, None], [.8, .78, .74], [.66, .46, .34]); im, m = raster(uv, T[ok], W, W, np.concatenate([n, col], 1)); nn = im[..., :3] / np.maximum(np.linalg.norm(im[..., :3], axis=2, keepdims=True), 1e-6); l1 = unit_(np.array([-.55, .55, .65])); l2 = unit_(np.array([.8, .1, .45])); d = np.clip(nn @ l1, 0, 1) * .95 + np.clip(nn @ l2, 0, 1) * .2 + .22 + .12 * nn[..., 1]; o = np.clip(im[..., 3:6] * d[..., None], 0, 1) ** .62; o[~m] = .16; out.append((o * 255).astype('u1'))
    return np.concatenate(out, 1)
unit_ = lambda v: v / np.linalg.norm(v)
names = []
for g in sys.argv[2].split(','):
    for f in sorted(glob.glob(faces.BASE + f'shape/{g}/*.gz')):
        n = os.path.basename(f)[:-10]
        if n.startswith('r-'): continue
        names.append(g + '/' + ('*' + n[2:] if n.startswith('l-') else n))
w = float(sys.argv[3]) if len(sys.argv) > 3 else 1.; cells = [('base 74', draw(base))]
for n in names: V = base.copy(); faces.add(V, n, w); cells.append((n, draw(V)))
cols = 4; H, W = cells[0][1].shape[:2]; R = -(-len(cells) // cols); sheet = Image.new('RGB', (W * cols, H * R)); d = ImageDraw.Draw(sheet)
for i, (n, c) in enumerate(cells): x, y = i % cols * W, i // cols * H; sheet.paste(Image.fromarray(c), (x, y)); d.text((x + 5, y + 4), n, fill=(255, 230, 120))
sheet.save(sys.argv[1], quality=88); print(sheet.size, len(cells))
