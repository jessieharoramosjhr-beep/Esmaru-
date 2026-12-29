"""Shared by the makers in tools/creator: who the givers are, the shared head mesh and its frame, best fits, folds, a plain picture.

Why: Jessie, 25 Dec 2026: "never gives anyone a full character model but instead a random mix of features". Every tool here has to read
our people the same way, and has to be able to run again whenever somebody's face is remade. Nothing in this folder is loaded by the game.

THE FRAME every head in game/characters/parts/ stands in: the game's axes (x: her left is -x, y up, the face looks to -z), metres, the
middle of the head bone at 0, 0, 0, the size of our people's average head. A real head comes into it by its best turn, size and place."""
import glob, json, os, re, sys
import numpy as np, scipy.sparse as sp
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(HERE + '/../..')
for p in ('leads', 'people', 'hair'): sys.path.insert(0, os.path.join(ROOT, 'tools', p))
from leadkit import Base, BASE, target, raster, grow, weld, smooth_normals
from meshkit import smoothstep, Smoother
NH = 13471                                           # points of the shared head: skin, eye sockets, mouth lining. Teeth and tongue come after the body
UNIT = .00002                                        # one step of a packed place, metres
G = np.array([-1., 1., -1.])                         # the makers' axes to the game's
OUT = ROOT + '/game/characters/parts/'

# the givers, by number. ONLY EVER ADD AT THE END: the numbers are in people's saves. The names stay in this folder, never in the game's files.
# waits: not a giver yet, but nobody made may come too close to them either (the check). `of`: the same person at another age
GIVERS = [('g01', 'asha-wren', 'f'), ('g02', 'oren-clay', 'm'), ('g03', 'dara-wren', 'f'), ('g04', 'toma-fen', 'm'), ('g05', 'willa-reed', 'f'), ('g06', 'ivo-reed', 'm'),
          ('g07', 'mira-vale', 'f'), ('g08', 'soren-moss', 'm'), ('g09', 'aulinai', 'f'), ('g10', 'oswin-reed', 'm'), ('g11', 'lisuna', 'f'), ('g12', 'lina-fen', 'f'),      # g12: Jessie, 25 Dec 2026: "Yes, include them"
          ('g13', 'mateo', 'm'), ('g14', 'gil', 'm'), ('g15', 'reaper', 'f'), ('g16', 'weaver', 'f'), ('g17', 'widow', 'f'), ('g18', 'mason', 'm'), ('g19', 'drover', 'm'),
          # Jessie, 28 Dec 2026: "Make sure that all the face models are from our models that we made for our characters in the game, just, like, interchangeable": the crew, the people of the raid, the second ship
          ('g20', 'avela', 'f'), ('g21', 'ralena-sister', 'f'), ('g22', 'ines', 'f'), ('g23', 'arkaitz', 'm'), ('g24', 'battista', 'm'), ('g25', 'diego', 'm'), ('g26', 'fray-tomas', 'm'), ('g27', 'samuel', 'm'), ('g28', 'sisters-husband', 'm'), ('g29', 'raider', 'm'),
          ('g30', 'ndambi', 'f'), ('g31', 'ndasaro-b', 'f'), ('g32', 'ndasaro-c', 'f'), ('g33', 'ndasaro-d', 'f'), ('g34', 'yusuf', 'm'), ('g35', 'granada-b', 'm'), ('g36', 'granada-c', 'm'), ('g37', 'granada-d', 'm'),
          ('g38', 'halen-reed', 'm')]      # Jessie, 25 Dec 2026: "Make sure that anything you build for him or for Gil is added to the character creations"
PEOPLE = dict(dict.fromkeys(('g13', 'g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g22', 'g23', 'g24', 'g25', 'g26', 'g27', 'g29'), 'castilian'), **dict.fromkeys(('g30', 'g31', 'g32', 'g33'), 'boats'), **dict.fromkeys(('g34', 'g35', 'g36', 'g37'), 'granada'))      # whose people a giver is of; everybody else is one of the islanders
MEAN = 12                                           # the first so many made the mean head, and with it the frame of every made face; later givers join it and move nobody
HAND = ('g38',)                                      # their part carries the last hand on the finished head too: face() in their own file (tools/people/sculpt.py, person.py). NOT YET: g13, g22 to g27, whose files have one as well: without it their features lie 1.1 to 2.5 mm (mean) from the people in the game (measured 29 Dec 2026). Add them here and make their parts and photos again together with the customization (row 15 of the work sheet)
ASIS = ('g38',)                                      # already in their twenties: nothing is taken off them
WAIT = []                                            # somebody of the cast whose features nobody may pick (yet): name them here
SAME = {'ralena-young': 'mira-vale', 'aulinai-before': 'aulinai'}
REGIONS = ['brows', 'eyes', 'nose', 'mouth', 'jaw', 'chin', 'cheeks', 'ears', 'forehead']
ORDER = ['forehead', 'cheeks', 'jaw', 'ears', 'chin', 'brows', 'eyes', 'nose', 'mouth']      # the order the parts are laid on the head
VERT = np.dtype([('p', '<f4', 3), ('n', 'i1', 3), ('a', 'i1'), ('uv', '<u2', 2), ('j', 'u1', 4), ('w', 'u1', 4), ('e', 'i1', 12), ('k', 'u1', 4), ('s', 'i1', 4)])
HAIR = np.dtype([('p', '<f4', 3), ('t', 'i1', 3), ('s', 'i1'), ('e', 'i1', 12), ('w', 'u1'), ('l', 'u1'), ('c', 'u1'), ('a', 'u1')])
EYE = np.dtype([('p', '<f4', 3), ('a', 'u1'), ('s', 'u1'), ('_', 'u1', 2)])
AXES = [('blink', (1, 2)), ('jaw', (1, 2)), ('smile', (0, 1, 2)), ('browUp', (1,)), ('browIn', (0, 1)), ('pucker', (0, 2))]      # which way each expression's bytes go
FIELD = np.repeat(np.arange(6), [2, 2, 3, 1, 2, 2])
lin = lambda c: np.where(c <= .04045, np.asarray(c) / 12.92, ((np.asarray(c) + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, np.asarray(c) * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)


def cast():
    """everyone's own file (tools/people/cast). CAST_MORE: another cast folder, for people whose files are not in this checkout yet; there the newest wins"""
    import cast as c; more = os.environ.get('CAST_MORE')
    for f in glob.glob(HERE + '/made/*.py'): n = os.path.basename(f)[:-3]; c.CAST[n] = c._load(f)[1]      # made up for the creator only: nobody in the story, no model of their own in the game
    for f in sorted(glob.glob(more + '/*.py')) if more else ():
        if f.endswith('__init__.py'): continue
        n = os.path.basename(f)[:-3]; mine = f'{ROOT}/tools/people/cast/{n}.py'
        if not os.path.exists(mine) or open(mine).read() != open(f).read(): c.CAST[n] = c._load(f)[1]
    return c.CAST


def rows(z, k): d, i, p, sh = z[k]; return sp.csr_matrix((d.astype(float), i.astype(int), p.astype(int)), shape=tuple(int(q) for q in sh))


def packed(folder, n):
    """one of our people as the game has them: .json and the blocks of the .bin"""
    J = json.load(open(f'{folder}/{n}.json')); b = open(f'{folder}/{n}.bin', 'rb').read(); g = lambda k, t: np.frombuffer(b[J['blocks'][k][0]:sum(J['blocks'][k])], t); O = np.array(J['origins'][2], float)
    V = g('skin', VERT); I = g('skinI', '<u2')[:J['n']].astype(int).reshape(-1, 3); F = g('farI', '<u2')[:J['far']].astype(int).reshape(-1, 3); E = np.array(J['eyes']) - np.r_[O, 0]
    return dict(J=J, V=V, P=V['p'][:NH].astype(float) - O, I=I, F=F, E=E, eye=g('eye', EYE), eyeI=g('eyeI', '<u2')[:J['eyeIndices']], hair=g('hair', HAIR), hairI=g('hairI', '<u2')[:J['fine']['indices']], O=O)


def people(folder): return sorted(os.path.basename(f)[:-5] for f in glob.glob(folder + '/*.json') if '"origins"' in open(f).read())      # clothes and spare heads in the same folder are nobody


def sim(X, Y, w):
    """the best turn, size and place from X onto Y under weights. Returns the map, its size, its angle in degrees"""
    w = w / w.sum(); a = (w[:, None] * X).sum(0); c = (w[:, None] * Y).sum(0); A, B = X - a, Y - c; U, sv, Vt = np.linalg.svd((A * w[:, None]).T @ B); D = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); Q = U @ D @ Vt; s = (sv * np.diag(D)).sum() / (w[:, None] * A * A).sum()
    f = lambda P: (P - a) @ Q * s + c; f.Q, f.s, f.a, f.c = Q, s, a, c; return f, s, np.degrees(np.arccos(np.clip((np.trace(Q) - 1) / 2, -1, 1)))


def rms(P, Q):
    """how far two faces are apart, in mm, after the best turn, size and place"""
    a = P - P.mean(0); c = Q - Q.mean(0); u, sv, vt = np.linalg.svd(a.T @ c); D = np.array([1, 1, np.sign(np.linalg.det(u @ vt))]); s = (sv * D).sum() / (a * a).sum(); return np.sqrt(max(((c ** 2).sum() - s * s * (a * a).sum()) / len(a), 0)) * 1000


class Mesh:
    """the shared head without its texture seams, for smoothing, normals and folds"""
    def __init__(s, P, I): s.f, s.inv = weld(P, 2e-5); T = s.inv[I]; s.T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; s.n = len(s.f); s.S = Smoother(s.n, s.T)
    def tri(s, P): p = P[s.f]; return np.cross(p[s.T[:, 1]] - p[s.T[:, 0]], p[s.T[:, 2]] - p[s.T[:, 0]])
    def folds(s, P):
        n = s.tri(P); v = np.zeros((s.n, 3)); [np.add.at(v, s.T[:, k], n) for k in range(3)]; v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-15; u = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-15); return (u * v[s.T].mean(1)).sum(1) < .2
    def smooth(s, w, k, lam=.6): q = np.full(s.n, -1e9); np.maximum.at(q, s.inv, w); return s.S.run(q[:, None], np.ones(s.n), k, lam)[:, 0][s.inv]


def draw(P, I, col, w=420, h=520, sc=1900., yaw=0., pitch=0., mid=(0, .075, 0), ball=(), uv=None, img=None, light=(-.45, .55, -.70), bg=.13):
    """a plain picture of a head in the frame above (yaw in degrees: 0 the front, 90 her left side). col: a colour a point, linear light, or a picture through uv"""
    a, b = np.radians(yaw), np.radians(pitch); R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]).T @ np.array([[1, 0, 0], [0, np.cos(b), np.sin(b)], [0, -np.sin(b), np.cos(b)]]); Q = (P - mid) @ R
    n = smooth_normals(Q, I); L = np.array(light) / np.linalg.norm(light); d = (Q - Q.mean(0)); n = n * np.sign((n * d).sum()); lit = np.clip(n @ L * .85 + .15, 0, 1) * .85 + .22
    X = np.stack([w / 2 - Q[:, 0] * sc, h / 2 - Q[:, 1] * sc, -Q[:, 2]], 1); att = np.c_[lit, uv if img is not None else col * lit[:, None]]; out = np.full((h, w, 3), bg); zb = np.full((h, w), -1e9); T = X[I]; lo = np.floor(T[:, :, :2].min(1)).astype(int).clip(0); hi = np.ceil(T[:, :, :2].max(1)).astype(int); e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; det = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
    ok = (np.abs(det) > 1e-9) & (hi[:, 0] >= 0) & (hi[:, 1] >= 0) & (lo[:, 0] < w) & (lo[:, 1] < h)
    for i in np.where(ok)[0]:
        x0, y0 = lo[i]; x1, y1 = min(hi[i, 0], w - 1), min(hi[i, 1], h - 1); gx, gy = np.arange(x0, x1 + 1)[None] - T[i, 0, 0], np.arange(y0, y1 + 1)[:, None] - T[i, 0, 1]; w1 = (gx * e2[i, 1] - gy * e2[i, 0]) / det[i]; w2 = (e1[i, 0] * gy - e1[i, 1] * gx) / det[i]; k = (w1 >= -.01) & (w2 >= -.01) & (w1 + w2 <= 1.01)
        if not k.any(): continue
        z = T[i, 0, 2] + w1 * e1[i, 2] + w2 * e2[i, 2]; k &= z > zb[y0:y1 + 1, x0:x1 + 1]; yy, xx = np.nonzero(k)
        if len(yy): t = I[i]; u, v = w1[k][:, None], w2[k][:, None]; q = att[t[0]] * (1 - u - v) + att[t[1]] * u + att[t[2]] * v; zb[y0 + yy, x0 + xx] = z[k]; out[y0 + yy, x0 + xx] = q[:, 1:] if img is None else img[np.clip((q[:, 2] * img.shape[0]).astype(int), 0, img.shape[0] - 1), np.clip((q[:, 1] * img.shape[1]).astype(int), 0, img.shape[1] - 1)] * q[:, :1]
    gx, gy = np.meshgrid(np.arange(w), np.arange(h))
    for e in ball:      # plain eyeballs
        q = (np.array(e[:3]) - mid) @ R; r = e[3]; d = ((gx - w / 2 + q[0] * sc) ** 2 + (gy - h / 2 + q[1] * sc) ** 2) / (r * sc) ** 2; k = d < 1; z = -q[2] + r * np.sqrt(np.clip(1 - d, 0, 1)); k &= z > zb; zb[k] = z[k]; f = np.array([0, 0, -1.]) @ R; cx, cy = w / 2 - (q[0] + f[0] * r) * sc, h / 2 - (q[1] + f[1] * r) * sc; i = np.hypot(gx - cx, gy - cy) / (r * sc); out[k] = np.where((i < .16)[..., None], .006, np.where((i < .38)[..., None], [.045, .022, .011], [.42, .39, .35]))[k]
    return (np.clip(srgb(out * 1.5), 0, 1) * 255).astype('u1')
