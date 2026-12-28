"""One finished body for everyone made in the creator, with the tables that turn it into any other (docs/HEIR-CREATOR.md, plan 4.2; read by MADEDRAW16, 055zzz7g).

What: takes one person of the cast as made by tools/people (their packed file and their working file) and writes game/characters/parts/one.json and
one.bin: the fixed part of every point (picture place, bones, expressions, thinness), the triangles, the finished body as a sum over the game's own
coarse body, the band of the neck, teeth and tongue, the eyeball about its middle, every lash.
Why: a made person's body follows the game's body (height, fat, muscle, hunger, age), and any head sits on any body. No face is taken over: the head
points in here only say where teeth and lashes stand; the face itself comes from MADE16.
  python onebody.py <template.npz> <person.json (dump)> <person.npz (work)> <folder of game/characters/people> <name> <out folder>"""
import hashlib, json, os, sys
import numpy as np, scipy.sparse as sp
sys.dont_write_bytecode = True
TOOLS = os.environ.get('TOOLS', '/tmp/claude-0/s/205418869059/scratchpad/wK/tools'); sys.path.insert(0, TOOLS + '/people'); sys.path.insert(0, TOOLS + '/leads')
import person as pp
from leadkit import clip, weld
NH = 13471; MOUTH = 1765; G = np.array([-1., 1., -1.])


class Stop(Exception): pass


def lineage(tpl, js, who):
    """the person's body made again up to the wrists, to learn which point comes from where; the cut's own points lie between two others"""
    keep = {}; b = pp.Body.__new__(pp.Body); arms0, wr0 = pp.Body.arms, pp.Body.wrists
    def arms(s, W): q = arms0(s, W); keep['W'] = q.copy(); return q
    def wrists(s, cut=.005):
        O, P = s.O, s.P; lim = np.full(len(P), 1.); q = (np.arange(len(P)) >= s.nh) & (s.W[:, [4, 6, 18, 19, 20, 21, *range(26, 56)]].sum(1) > .5); lim[q] = P[q, 1] - (O[19][1] + cut); made = []
        P2, I2, _, ring, used = clip(P, s.I, lim, (), made); keep.update(P=P2, I=I2, ring=ring, used=used, made=made, n0=len(P), O=O.copy(), cut=cut, D=s.J['D']); raise Stop
    pp.Body.arms, pp.Body.wrists = arms, wrists
    try: b.__init__(tpl, js, who)
    except Stop: pass
    finally: pp.Body.arms, pp.Body.wrists = arms0, wr0
    return keep


def main(tpl, js, npz, folder, who, out):
    t = np.load(tpl, allow_pickle=True); k = lineage(tpl, js, who); z = np.load(npz, allow_pickle=True); J = json.load(open(f'{folder}/{who}.json')); raw = open(f'{folder}/{who}.bin', 'rb').read(); blk = lambda n: raw[J['blocks'][n][0]:sum(J['blocks'][n])]
    V = np.frombuffer(blk('skin'), 'u1').reshape(-1, 48); N = len(V); nb = N - NH - MOUTH; F = np.frombuffer(blk('skin'), '<f4').reshape(-1, 12); P = z['P'].astype(float)
    print('points', N, 'of them body', nb, '| made again: off by at most mm', np.abs(k['P'] - P).max() * 1000, '| head against the packed file', np.abs(P[:NH] * G - F[:NH, :3]).max() * 1000)
    # each body point as a sum over the coarse body
    BA = pp.load(t, 'BA').tocsr(); pi, m0 = t['pi'], int(t['nb']); n0 = k['n0']; rows = sp.lil_matrix((n0 - NH, BA.shape[1])); isb = pi < m0; R0 = sp.csr_matrix((n0 - NH, BA.shape[1])); S = sp.coo_matrix((np.ones(isb.sum()), (np.where(isb)[0], pi[isb])), shape=(n0 - NH, BA.shape[0])).tocsr() @ BA
    i, j, w = np.array(k['made']).T; i, j = i.astype(int) - NH, j.astype(int) - NH; S = sp.vstack([S, sp.diags(1 - w) @ S[i] + sp.diags(w) @ S[j]]).tocsr()[k['used'][NH:] - NH]; S.sort_indices(); assert S.shape[0] == nb
    W = k['W']; off = P[NH:] - S @ W; ry = np.r_[np.where(isb, 0, 1), np.zeros(len(i))][k['used'][NH:] - NH] > 0     # ry: a point of the neck strip, which has no coarse body under it
    # the band of the neck: its loose points hang between the rim of the head and the rim of the body like a skin
    from scipy.sparse.linalg import splu
    f, inv = weld(P, 2e-5); T = inv[k['I']]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; n = len(f); kind = np.zeros(n, int); np.bitwise_or.at(kind, inv[:NH], 1); np.bitwise_or.at(kind, inv[NH:][~ry], 2); np.bitwise_or.at(kind, inv[NH:][ry], 4)
    free = np.where(kind == 4)[0]; rim = np.where((kind & 4 > 0) & (kind != 4))[0]; E = np.unique(np.sort(T[:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1), axis=0); X = P[f]; L = 1 / np.linalg.norm(X[E[:, 0]] - X[E[:, 1]], axis=1).clip(1e-4); A = sp.coo_matrix((np.r_[L, L], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), shape=(n, n)).tocsr(); La = (sp.diags(np.asarray(A.sum(1)).ravel()) - A).tocsr()
    H = -splu(sp.csc_matrix(La[free][:, free])).solve(La[free][:, rim].toarray()); top = np.argsort(-H, 1)[:, :12]; hw = np.take_along_axis(H, top, 1); hw /= hw.sum(1, keepdims=True); print('neck: loose points', len(free), 'rim', len(rim), 'of it head', int((kind[rim] & 1 > 0).sum()))
    twin = f[inv]; head_rim = [q for q in range(NH) if kind[inv[q]] & 4]; twinN = np.r_[twin, np.arange(MOUTH) + NH + nb]
    # body points at the same place as a head point: they go with the head
    same = np.where(kind[inv[NH:]] & 1 > 0)[0]; print('body points that are the head\'s own', len(same), 'rows without a coarse body', int(ry.sum()))
    # how the shared band of the body side of the neck is drawn in under a collar etc. is left to the game
    O = np.array(J['origins'], float); eye = np.frombuffer(blk('eye'), [('p', '<f4', 3), ('a', 'u1', 4)]).copy()
    for s in (0, 1): c = np.array(J['eyes'][s]); q = eye['a'][:, 1] == s; eye['p'][q] = (eye['p'][q] - c[:3]) / c[3]
    lash = J['fine']['lash']; HI = np.frombuffer(blk('hairI'), '<u2'); nl = int(HI[:lash].max()) + 1; hair = np.frombuffer(blk('hair'), [('p', '<f4', 3), ('r', 'u1', 20)])[:nl].copy(); hair['p'] -= O[2]
    # each lash hangs on the four points of the lid nearest to its root
    from scipy.sparse.csgraph import connected_components; from scipy.spatial import cKDTree
    LI = HI[:lash].reshape(-1, 3).astype(int); q = np.r_[LI[:, 0], LI[:, 1]], np.r_[LI[:, 1], LI[:, 2]]; lab = connected_components(sp.coo_matrix((np.ones(len(q[0])), q), shape=(nl, nl)), directed=False)[1]; o = np.lexsort((hair['r'][:, 17], lab)); first = o[np.unique(lab[o], return_index=True)[1]]
    dd, ii = cKDTree(F[:NH, :3] - O[2]).query(hair['p'][first], k=4); lw = 1 / (dd + 2e-4) ** 2; lw /= lw.sum(1, keepdims=True); print('lashes', len(first), 'roots off the lid by at most mm', dd[:, 0].max() * 1000)
    fix = V[:, 16:].copy(); part = np.round(V[:, 43] / 20.)
    fix[part <= 1, 26] = 255                                                                          # how much hair shades a point belongs to the style worn, not to the body
    blocks, data = {}, b''
    def put(nm, a, ty):
        nonlocal data; a = np.ascontiguousarray(a); q = a.tobytes(); blocks[nm] = [len(data), int(a.size), ty]; data += q + b'\0' * (-len(q) % 4)
    U = 2e-5; i16 = lambda v: np.round(v / U).astype('<i2')
    put('fix', fix, 'u8'); put('ao', V[:, 15].astype('i1'), 'i8'); put('nrm', V[NH + nb:, 12:15].astype('i1'), 'i8')
    put('idx', np.frombuffer(blk('skinI'), '<u2'), 'u16'); put('far', np.frombuffer(blk('farI'), '<u2'), 'u16'); put('twin', twinN.astype('<u2'), 'u16')
    put('off', (off * G).astype('<f4'), 'f32'); put('ba_ptr', S.indptr.astype('<u4'), 'u32'); put('ba_ind', S.indices.astype('<u2'), 'u16'); put('ba_w', S.data.astype('<f4'), 'f32')
    put('neck_at', f[free].astype('<u2'), 'u16'); put('neck_rim', f[rim][top].astype('<u2'), 'u16'); put('neck_w', hw.astype('<f4'), 'f32'); put('neck0', (P[f[free]] * G - [0, 0, 0]).astype('<f4'), 'f32'); put('rim_ids', f[rim].astype('<u2'), 'u16'); put('rim0', (P[f[rim]] * G).astype('<f4'), 'f32')
    put('mouth', i16(F[NH + nb:, :3] - O[2]), 'i16'); put('head0', i16(F[:NH, :3] - O[2]), 'i16'); put('eye', eye, 'u8'); put('eyeI', np.frombuffer(blk('eyeI'), '<u2'), 'u16'); put('lash', hair, 'u8'); put('lashI', HI[:lash], 'u16'); put('lash_of', lab.astype('<u2'), 'u16'); put('lash_tie', ii.astype('<u2'), 'u16'); put('lash_w', lw.astype('<f4'), 'f32')
    # what arms() needs to bring each wrist onto its joint
    put('ring', z['ring'].astype('<u2'), 'u16'); put('gc', t['gc'].astype('u1'), 'u8'); put('hv', t['hv'].astype('<i2'), 'i16')
    js_ = dict(v=1, unit=U, n=N, nb=nb, head=J['head'], all=J['n'], farHead=J['farHead'], farAll=J['far'], morph=J['morph'], fineMorph=J['fineMorph'], eyeN=J['eyeIndices'], lashN=lash, eyes0=[[*(np.array(e[:3]) - O[2]).round(6).tolist(), e[3]] for e in J['eyes']], eyeM=[*(np.array(J['eyeM'][:3]) - O[2]).round(6).tolist(), J['eyeM'][3]], lipM=[*(np.array(J['lipM'][:3]) - O[2]).round(6).tolist(), J['lipM'][3]], cut=k['cut'], layout='bare' if 'bare' in os.path.basename(tpl) else 'dressed' , blocks=blocks)
    js_['mark'] = hashlib.sha1(data).hexdigest()[:8]; os.makedirs(out, exist_ok=True); open(out + '/one.bin', 'wb').write(data); json.dump(js_, open(out + '/one.json', 'w'), separators=(',', ':')); print('one.bin', len(data) // 1024, 'KB', js_['mark'])
    # proof: put together again from its own parts, it is the body it came from
    Q = (S @ W + off) * G; print('put together again, off by at most mm', np.abs(Q - P[NH:] * G).max() * 1000)


if __name__ == '__main__': main(*sys.argv[1:7])
