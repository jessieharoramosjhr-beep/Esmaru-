"""person.py with one step more: the small folds left in the neck where the two meshes meet are laid flat (see unfold). Same arguments as person.py."""
import sys, numpy as np
sys.path[:0] = ['/home/user/Esmaru-/tools/people', '/home/user/Esmaru-/tools/leads']
import person
from person import *


def unfold(s):
    """under the jaw a few small triangles of the two meshes lie folded over each other (a dark slit in the side of the throat): the skin round
    each fold is drawn even between what lies about it, which lays it flat. Only the neck; nothing else moves"""
    f, inv = weld(s.P); T = inv[s.I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; t = s.t; q = np.zeros(len(s.P)); q[:s.nh] = (1 - smoothstep(.004, .030, lev(t['hP'], YH))) * (np.round(t['hpart']) == 0); q[s.nh:][t['pi'] >= t['nb']] = 1.
    w = np.zeros(len(f)); np.maximum.at(w, inv, q); P = s.P[f]; neck = w > .2; m = Smoother(len(f), T); hit = np.zeros(len(f), bool)
    for _ in range(3):
        n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-15; vn = np.zeros_like(P)
        E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); o = np.tile(np.arange(len(T)), 3); E.sort(1); k = np.lexsort(E.T); same = (E[k[1:]] == E[k[:-1]]).all(1); a, b = o[k[1:]][same], o[k[:-1]][same]; bad = (n[a] * n[b]).sum(1) < .75; v = np.unique(np.concatenate([T[a[bad]], T[b[bad]]])) if bad.any() else np.zeros(0, int); v = v[neck[v]]
        if not len(v): break
        hit[v] = 1; d = np.sqrt(((P[:, None] - P[hit][None]) ** 2).sum(-1)).min(1); P = m.run(P, (1 - smoothstep(.003, .011, d)) * neck, 300, .8)
    print('folds laid flat at', int(hit.sum()), 'points'); s.P = P[inv]


old = Body.soften
def soften(s): old(s); unfold(s)
Body.soften = soften; person.Body = Body
if __name__ == '__main__':
    src = open('/home/user/Esmaru-/tools/people/person.py').read(); main = src[src.index("if __name__ == '__main__':"):]; exec(compile(main, 'person-main', 'exec'))
