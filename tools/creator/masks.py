"""The nine parts of a face as weights on the shared head, one number a point: 1 where the point is that part, 0 where it is somebody else's.

Why: "have the features like eyes, nose, mouth, jaw" (Jessie, 25 Dec 2026). A picked nose must stay the nose of the photo: with the first
weights 40 in 100 of its points were overwritten by mouth and eyes. So every part has a CORE no other part touches, and between two cores
the weights cross over smoothly. What no part covers (back of the head, crown, under the ears) is the head's own shape.

How: a core is where a part's own shapes (tools/leads/base/shape) move the head most and nobody else's do more, inside a fence of face
landmarks. Then for each point the way over the skin to its own core (a) and to the nearest other core (b): weight = smooth(b / (a + b)),
faded out where the part ends into bare head."""
import sys; sys.dont_write_bytecode = True
from kit import *
import heapq
both = lambda *q: ['%s/%s-%s' % (g, s, n) for g, n in (x.split('/') for x in q) for s in 'lr']
# the shapes that say where a part is, how strong a point must feel them to be core (of the strongest), and how far beyond the core the part reaches (mm)
SAY = dict(brows=(['eyebrows/eyebrows-trans-up', 'eyebrows/eyebrows-trans-forward', 'eyebrows/eyebrows-trans-down'], .62, 14), eyes=(both('eyes/eye-scale-incr', 'eyes/eye-height2-incr', 'eyes/eye-height1-incr', 'eyes/eye-bag-incr'), .30, 13),
           nose=(['nose/nose-trans-out', 'nose/nose-scale-vert-incr', 'nose/nose-scale-horiz-incr', 'nose/nose-point-up'], .55, 15), mouth=(['mouth/mouth-trans-out', 'mouth/mouth-scale-horiz-incr', 'mouth/mouth-trans-forward'], .70, 16),
           jaw=(['chin/chin-bones-incr'], .55, 24), chin=(['chin/chin-prominent-incr', 'chin/chin-width-incr', 'chin/chin-height-incr'], .50, 16), cheeks=(both('cheek/cheek-volume-incr', 'cheek/cheek-bones-incr', 'cheek/cheek-trans-down'), .55, 20),
           ears=(both('ears/ear-wing-incr', 'ears/ear-flap-incr'), .06, 18), forehead=(['forehead/forehead-trans-forward', 'forehead/forehead-temple-incr', 'forehead/forehead-scale-vert-incr'], .30, 22))


def fields(R, b):
    out = {}
    for q, (names, _, _) in SAY.items():
        m = np.zeros(NH)
        for n in names: i, D = target(BASE + 'shape/' + n + '.target.gz'); X = np.zeros((len(b.V), 3)); X[i] = D; d = np.linalg.norm(R @ X, axis=1); m = np.maximum(m, d / d.max())
        out[q] = m
    return out


def ways(M, P, seeds):
    """the way over the skin from a set of points to every point (Dijkstra on the edges), metres"""
    p = P[M.f]; E = M.S.E; L = np.linalg.norm(p[E[:, 0]] - p[E[:, 1]], axis=1); W = sp.coo_matrix((np.r_[L, L], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(M.n, M.n)).tocsr(); from scipy.sparse.csgraph import dijkstra
    return dijkstra(W, indices=np.unique(M.inv[seeds]), min_only=True)


def marks(P, part, E):
    """landmarks of a head in the frame, metres: eye line, lip line, tip of the nose, chin, corner of the mouth, top"""
    s = part == 0; mid = s & (np.abs(P[:, 0]) < .004) & (P[:, 2] < -.05); eye = E[:, 1].mean(); tip = P[mid & (P[:, 1] < eye) & (P[:, 1] > eye - .07)][:, 2].argmin(); tip = np.where(mid & (P[:, 1] < eye) & (P[:, 1] > eye - .07))[0][tip]; m = part == 3
    return dict(eye=eye, eyeX=np.abs(E[:, 0]).mean(), tipY=P[tip, 1], tipZ=P[tip, 2], top=P[s, 1].max(), chin=P[s & (P[:, 2] < P[tip, 2] + .035) & (np.abs(P[:, 0]) < .02), 1].min())


def cores(P, part, E, F, line):
    """where each part is itself. line: (the y of the lips' line, the x of a mouth corner)"""
    k = marks(P, part, E); y, ax, z = P[:, 1], np.abs(P[:, 0]), P[:, 2]; ey, ex, ty = k['eye'], k['eyeX'], k['tipY']; ly, lx = line; ch = k['chin']; s = part == 0; print({a: round(float(v), 4) for a, v in k.items()}, 'lips', round(ly, 4), round(lx, 4)); C = {}
    base = ty - .010                                 # just under the nose, where the groove of the lip begins
    d = np.min([np.linalg.norm(P - e[:3], axis=1) - e[3] for e in E], 0)
    C['eyes'] = (part == 2) | s & (d < .0045) & (y < ey + .0125) & (y > ey - .013)
    C['nose'] = s & (F['nose'] > .55) & (y < ey + .003) & (y > base - .001) & (ax < np.interp(y, [base, ty, ey - .012, ey], [.019, .021, .012, .0095])) & (z < -.05)
    C['mouth'] = (part == 3) | s & (y < base - .007) & (y > ly - (base - ly) * .62) & (ax < lx * 1.12) & (z < -.05)
    C['chin'] = s & (y < ly - .016) & (ax < .021) & (z < k['tipZ'] + .040) & (y > ch - .004)
    C['brows'] = s & (y > ey + .0185) & (y < ey + .0300) & (ax < .046) & (ax > .006) & (z < -.05)
    C['forehead'] = s & (y > ey + .044) & (y < ey + .086) & (ax < .055) & (z < -.03)
    C['cheeks'] = s & (y < ey - .021) & (y > ly + .008) & (ax > np.interp(y, [ly, ty, ey - .02], [.040, .034, .030])) & (ax < .062) & (z < -.028)
    C['ears'] = s & (F['ears'] > .05) & (ax > .058)
    C['jaw'] = s & (F['jaw'] > .30) & (y < ly - .010) & (y > ch - .006) & (ax > .038) & (z > -.085) & (z < .02)
    return C


def seam(M, part):
    """the open edge where the head meets the neck, as points of the shared head"""
    e = np.sort(M.T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1); u, c = np.unique(e, axis=0, return_counts=True); r = np.unique(u[c == 1]); k = np.zeros(M.n, bool); k[r] = True; k &= part[M.f] == 0; return np.where(k[M.inv])[0]


def make(P, I, part, E, R, b, line):
    M = Mesh(P, I); rim = seam(M, part); low = rim[P[rim, 1] < line[0]]; print('neck seam', len(low), 'points'); neck = smoothstep(.006, .028, ways(M, P, low)); F = fields(R, b); C = cores(P, part, E, F, line); q = REGIONS; N = np.stack([C[r] for r in q]); over = N.sum(0) > 1
    if over.any(): print('two cores at', int(over.sum()), 'points'); N[:, over] = False
    D = np.stack([ways(M, P, np.where(c)[0]) for c in N]); W = []
    for i, r in enumerate(q):
        a = D[i]; o = np.min(np.delete(D, i, 0), 0); a, o = np.minimum(a, 9.), np.minimum(o, 9.); t = o / (a + o + 1e-9); reach = SAY[r][2] / 1000; w = smoothstep(.12, .88, t) * (1 - smoothstep(.15 * reach, reach, a)); w[a == 0] = 1; W.append(w * neck)
    W = np.stack(W); L = M.S
    for _ in range(4): W = np.stack([L.run(w[:, None], ((D[i] > 0) & (np.min(np.delete(D, i, 0), 0) > 0)) * neck, 3, .6)[:, 0] for i, w in enumerate(W)])
    W = W.clip(0, 1); W = W[:, M.inv]; core = N; core = core & (neck[M.inv] >= 1)[None]; print('points in each core', {r: int(c.sum()) for r, c in zip(q, core)}); return dict(zip(q, W)), dict(zip(q, core))
