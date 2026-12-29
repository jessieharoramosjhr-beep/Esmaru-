"""A finished person made larger as a whole: taller, a grown man's breadth, muscles, a worked neck, without making the person again (half a minute instead of an hour).

  python tools/people/grow.py <slug> <dump.json> <dump-out.json> <body.npz> <out.npz> [more pairs: the bare body]      LIGHT=1: the light baked into the skin is made anew below the head

The cast file's module (cast/halen-reed.py, Jessie, 29 Dec 2026: "His body looks like a kid", "Make him as tall as you could reasonably make him", "make sure the neck [...] it's kind of muscular without it looking like fat") gives:
  strength(P) how much of the strong state is his own body from now on; neck(P, I, UV, part, giver) the neck, taken from a body with a good one (NECK_FROM=<that body.npz>, graft.py); tall(P, limbs, joints) the size, limbs_of(weights), tall_joints(joints);
  HIGH the heights before and after; GIRTH what the dump's own measures are multiplied by.
Everything goes with it: joints, eyes, teeth and tongue, skull, seam, the fat, thin and strong states, the dump of bones. JOINTS HOLD MINUS FOR FORWARD, THE SKIN PLUS: tall() turns them itself. Always start from the body as it was. Afterwards paint_body, pack.py,
tools/hair/body.py, the clothes (tools/wear/carry.py, or cut them again), tools/astc/press.py; then look at hands, mouth and neck."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from scipy.spatial import cKDTree


def normals(X, I, inv, n):
    f = np.cross(X[I[:, 1]] - X[I[:, 0]], X[I[:, 2]] - X[I[:, 0]]); N = np.zeros((n, 3)); [np.add.at(N, inv[I[:, k]], f) for k in range(3)]; return (N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None])[inv]


def grow(g, src, out, light):
    import mateo_body; unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1), 1e-12)[:, None]
    z = dict(np.load(src, allow_pickle=True)); P0 = z['P'].astype(float); O = z['O'].astype(float); I = z['I']; w = g['limbs_of'](z['W']); K = g['strength'](P0); P = P0 + K[:, None] * z['L_strong'] if 'L_strong' in z else P0.copy(); nh = int(z['nh']); sk = np.ones(len(P), bool); sk[:nh] = z['part'][:nh] == 0
    Q = g['tall'](P, w, O); line = lambda X: X; inv = np.unique(np.round(P0, 5), axis=0, return_inverse=True)[1].ravel(); n = inv.max() + 1; c = np.bincount(inv, minlength=n); M = np.zeros((n, 3)); np.add.at(M, inv, Q); Q = (M / c[:, None])[inv]          # places that lay on each other stay on each other
    b4 = Q; Q = g['upright'](Q) if 'upright' in g else Q; hb = g.get('HEAD_BACK', 0.)          # a straight back, the head over the shoulders
    if 'neck' in g: Q = g['neck'](Q, I, z['UV'], z['part'], dict(np.load(os.environ['NECK_FROM'], allow_pickle=True)), was=b4);           # a real body's neck in its place (graft.py)
    near = cKDTree(b4); line = lambda X: X + (Q - b4)[near.query(X)[1]]          # the line round the neck, where head and body meet, goes along
    N = z['N'] + normals(Q, I, inv, n) - normals(P0, I, inv, n); up = g['HIGH'][-1][1] - g['HIGH'][-1][0]; new = dict(z); new['P'], new['N'], new['O'] = Q.astype(z['P'].dtype), unit(N).astype(z['N'].dtype), g['tall_joints'](O).astype(z['O'].dtype)
    for k in ('x_teeth_P', 'x_tongue_P', 'eyes', 'skull'):
        if k in z: v = z[k].copy(); v[..., 1] += up; v[..., 2] -= hb; new[k] = v
    q = z['seam'].astype(float); new['seam'] = line(g['tall'](q, np.zeros((2, len(q))), O)).astype(z['seam'].dtype); own = 1 - K[:, None]
    for k in ('L_fat', 'L_thin', 'L_strong'):
        if k in z: new[k] = (g['tall'](P + z[k] * (own if k == 'L_strong' else 1.), w, O) - g['tall'](P, w, O)).astype(z[k].dtype)
    if light: head = P[:, 1] > 1.50; mateo_body.light(new); new['ao'] = np.where(head, z['ao'], new['ao']).astype(z['ao'].dtype); new['cone'] = np.where(head[:, None], z['cone'], new['cone']).astype(z['cone'].dtype)
    np.savez_compressed(out, **new); print(out, 'crown %.4f' % Q[:, 1].max(), 'moved most %.1f mm' % (np.linalg.norm(Q - P0, axis=1).max() * 1000)); return O


def bones(g, src, out, O):
    J = json.load(open(src)); O0 = np.array(J['O'], float); G = np.array([-1, 1, -1.]) if O0[13][2] * O[13][2] < 0 else np.ones(3); O1 = g['tall_joints'](O0 * G) * G; J['O'] = O1.tolist(); D = J['D']; r = lambda a, b, k=1: float((O1[a][k] - O1[b][k]) / (O0[a][k] - O0[b][k])); more = g['GIRTH']['H']
    D.update(legLen=float(O1[0][1]), torso=D['torso'] + float((O1[13][1] - O1[0][1]) - (O0[13][1] - O0[0][1])) - .075 * D['H'] * (more - 1) / 1.75, neck=D['neck'] + float((O1[2][1] - O1[13][1]) - (O0[2][1] - O0[13][1])))
    for k, f in dict(thigh=r(9, 10), shin=r(10, 24), ua=r(5, 6), fa=r(6, 21), shX=float(O1[5][0] / O0[5][0]), hipX=float(O1[9][0] / O0[9][0]), **g['GIRTH']).items():
        if k in D: D[k] = [v * q for v, q in zip(D[k], f)] if isinstance(f, (tuple, list)) else D[k] * f
    json.dump(J, open(out, 'w')); print({k: round(v, 4) for k, v in D.items() if isinstance(v, float)})


if __name__ == '__main__':
    from cast import CAST
    slug, dump, dout, *pairs = sys.argv[1:]; g = CAST[slug].touch.__globals__
    for src, out in zip(pairs[::2], pairs[1::2]): O = grow(g, src, out, os.environ.get('LIGHT') == '1')
    bones(g, dump, dout, O)
