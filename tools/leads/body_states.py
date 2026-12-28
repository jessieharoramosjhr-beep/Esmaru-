"""Lisuna heavy and Lisuna thin: her own body, at two other weights.
    node tools/people/mateo_body.cjs <mhb.json>;  python tools/leads/body_states.py <mhb.json> <folder with lead.json/lead.bin> <out.npz>;  python tools/leads/body_states.py pack <folder> <out.npz>

Why (Jessie, 28 Dec 2026): "There's different body types in the game for like when you're skinny and when you're fat [...] can you level those up and make sure that they have the realism that
we're going for?", then "make specific fat and skinny models for Lisuna fitting her body type". Plan and sources: docs/plans/BODY-TYPES.md; docs/BODY-SHAPE.md (where fat goes on a woman).

What: her finished skin (lead.bin) stays as it is, point for point. For each of the two weights this finds how far every point goes. Three things add up:
  1. the shared public-domain body her own was drawn on (body_shape.py), mixed once at her weight and once at the other, on her joints: the difference between the two is carried to her skin,
     region by region in her own proportions (hips, thighs and seat take most and give least; her shoulders hardly change): a triangle at every weight;
  2. what that body is too coarse for, by hand: soft folds and pads, or bones that come through;
  3. her face, which that body does not have in fine: cheeks, jaw, under the chin, temples.
Hands, soles, the rings at neck and wrists where other pieces join, lids, lips and teeth stay.
Writes P (her points), fat, thin (metres, the same order as lead.bin's skin), and prints her measures at each weight."""
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import body_shape as B
S = B.S
#        the shared body at the other weight (added to her own mix)
HEAVY = {'uni/female-young-maxmuscle-averageweight': .30, 'uni/female-young-averagemuscle-minweight': 0, 'uni/female-young-averagemuscle-maxweight': .74, 'breast/averagecup-maxfirmness': .35, 'buttocks/buttocks-volume-decr': 0}
THIN = {'uni/female-young-maxmuscle-averageweight': 0, 'uni/female-young-minmuscle-averageweight': .25, 'uni/female-young-averagemuscle-minweight': 1.12, 'breast/averagecup-maxfirmness': .5, 'buttocks/buttocks-volume-decr': .75}
#        her own share of it by height on the trunk: hips and seat, belly, waist, ribs, shoulders; then arms and legs [S: women gain on hips and thighs first and lose there last; G: the numbers]
Y = [.70, .80, .90, .98, 1.045, 1.12, 1.22, 1.30, 1.36]
SHARE = dict(fat=[1.18, 1.22, 1.20, 1.04, .80, .74, .72, .60, .55], thin=[.85, .80, .80, 1.0, .82, 1.0, 1.0, .9, .8]); LIMB = dict(fat=(.84, 1.16), thin=(.98, .90))


#        the tape, in centimetres, round the parts she is measured at (height; now; heavy; thin). Heavy: about 84 kg, a waist still clearly the narrowest place; thin: about 40 kg, at the edge of starving [G; the
#        proportions from her own body, the weights from BODY-SHAPE 5: half of a healthy weight is death]
TAPE = dict(trunk=[(1.18, 100, 69), (1.10, 88, 59), (1.03, 85, 51), (.955, 105, 63), (.87, 117, 80)], leg=[(.70, 68, 39), (.56, 57, 34), (.44, 43, 30), (.33, 43.5, 28), (.20, 30, 20)], arm=[(1.18, 37, 18.5), (1.08, 32, 18), (.97, 28.5, 18.5), (.915, 23.0, 16.2)])


def tape(X, T, lm, O, arm, leg, k):
    """brings every part to the tape above: wider or narrower about its own bone, the same all round"""
    y = X[:, 1]; out = np.zeros_like(X); tr = (lm == 0) | ((lm > 2) & (y > .80)); u = np.array(TAPE['trunk'])[::-1]; f = np.array([u[i, k] / girth(X, T, u[i, 0], lm == 0 if u[i, 0] > .97 else (lm == 0) | (lm > 2)) for i in range(len(u))]); s = np.interp(y, np.r_[.74, u[:, 0], 1.30, 1.36], np.r_[f[0], f, .55 * f[-1] + .45, 1]); tw = np.clip(1 - arm - leg * S(.88, .78, y), 0, 1)
    cz = np.interp(y, [.80, .90, 1.0, 1.10, 1.25], [.012, .020, .012, .008, .015]); out += (np.c_[X[:, 0], 0 * y, X[:, 2] - cz] * (s - 1)[:, None]) * tw[:, None]
    for i, q, nm, w in ((1, B.LEFT, 'arm', arm), (2, B.RIGHT, 'arm', arm), (3, B.LEFT, 'leg', leg * S(.88, .78, y)), (4, B.RIGHT, 'leg', leg * S(.88, .78, y))):
        js = [q['up'], q['el'], q['wr']] if nm == 'arm' else [q['hip'], q['kn'], q['an']]; ys = [O[j][1] for j in js][::-1]; c = np.stack([np.interp(y, ys, [O[j][a] for j in js][::-1]) for a in (0, 2)], 1); u = np.array(TAPE[nm])[::-1]; f = np.array([u[j, k] / girth(X, T, u[j, 0], lm == i) for j in range(len(u))]); end = (.90, 1.24) if nm == 'arm' else (.10, .80)
        s = np.interp(y, np.r_[end[0], u[:, 0], end[1]], np.r_[1 if nm == 'arm' else .5 + .5 * f[0], f, .5 + .5 * f[-1] if nm == 'arm' else f[-1]]); m = (np.sign(X[:, 0]) == np.sign(O[js[0]][0])) & (w > 0); d = (X[:, [0, 2]] - c) * (s - 1)[:, None] * np.clip(w, 0, 1)[:, None]; out[m, 0] += d[m, 0]; out[m, 2] += d[m, 1]
    return out


def body(M, O, mix):
    was = dict(B.MIX); B.MIX.update(mix)
    try: V, T, lab, _ = B.target(M, O)
    finally: B.MIX.clear(); B.MIX.update(was)
    V = B.girths(V, lab, O); ax = np.abs(V[:, 0]); y = V[:, 1]; t = lab == 0      # her hips and waist as shape() gives them
    V[:, 0] *= 1 + np.interp(y, *B.HIPS) * S(.02, .12, ax) * ((lab != 1) & (lab != 2)); return V, T, lab


def spots(P, N, table):
    """pads and hollows laid on the skin, both sides alike: middle, how far it reaches, how thick, how far it sinks"""
    d = np.zeros_like(P); X = P.copy(); X[:, 0] = np.abs(X[:, 0])
    for c, r, much, sag in table: w = np.exp(-.9 * (((X - c) / r) ** 2).sum(1) ** 1.3)[:, None]; d += w * (N * much + np.array([0, -sag, 0]))
    return d


def lines(P, N, table):
    """ridges and grooves along a line: points, width, height"""
    d = np.zeros(len(P)); X = P.copy(); X[:, 0] = np.abs(X[:, 0])
    for pts, s, a in table:
        pts = np.array(pts, float); e = np.full(len(X), 9.)
        for p, q in zip(pts[:-1], pts[1:]): u = q - p; f = np.clip((X - p) @ u / (u @ u), 0, 1)[:, None]; e = np.minimum(e, np.linalg.norm(X - p - f * u, axis=1))
        d += a * np.exp(-(e / s) ** 2)
    return N * d[:, None]


def space(P, table):
    """soft places in space, for the face: whatever lies there goes along (hair, brows, lashes too)"""
    d = np.zeros_like(P); ax = np.abs(P[:, 0]); sg = np.clip(P[:, 0] / .02, -1, 1)
    for c, r, m in table: w = np.exp(-.9 * (((ax - c[0]) / r[0]) ** 2 + ((P[:, 1] - c[1]) / r[1]) ** 2 + ((P[:, 2] - c[2]) / r[2]) ** 2) ** 1.3); d += w[:, None] * np.c_[sg * m[0], np.full(len(P), m[1]), np.full(len(P), m[2])]
    return d


def girth(P, T, y, keep, c=None):
    """tape round a part at height y: the hull of where its triangles cross the height"""
    from scipy.spatial import ConvexHull
    t = P[T[keep[T].all(1)]]; a = []
    for i, j in ((0, 1), (1, 2), (2, 0)):
        u, v = t[:, i], t[:, j]; k = (u[:, 1] - y) * (v[:, 1] - y) < 0; f = ((y - u[k, 1]) / (v[k, 1] - u[k, 1]))[:, None]; a.append((u[k] + f * (v[k] - u[k]))[:, [0, 2]])
    a = np.concatenate(a); return ConvexHull(a).area * 100 if len(a) > 5 else 0.


def volume(P, T): return abs(np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])).sum() / 6)


def main(mhb, folder, out):
    M = json.load(open(mhb)); L, raw, V, I = B.read(folder); O = np.array(L['origins'][:26], float); P = V[:, :12].copy().view('<f4').astype(float); J, W4 = V[:, 20:24].astype(int), V[:, 24:28] / 255.; head = L['parts']['body']['head'] // 3
    r = np.round(P / 2e-5).astype(np.int64); _, first, one = np.unique(r, axis=0, return_index=True, return_inverse=True); one = one.ravel(); X = P[first]; W = np.zeros((len(X), 26)); [np.add.at(W, (np.arange(len(X)), np.minimum(J[first, c], 25)), W4[first, c]) for c in range(4)]
    T = one[I]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; isH = np.zeros(len(X), bool); isH[one[np.unique(I[:head])]] = 1; N = B.normals(X, T)
    if (N[X[:, 1] > .5] * (X[X[:, 1] > .5] - [0, 1, 0])).sum() < 0: N = -N
    A = B.nets(len(X), T); arm = [W[:, [b['up'], b['el'], w, b['wr']]].sum(1) for b, w in ((B.LEFT, 18), (B.RIGHT, 20))]; leg = [W[:, [b['hip'], b['kn'], b['an'], q]].sum(1) for b, q in ((B.LEFT, 23), (B.RIGHT, 25))]; lm = np.argmax(np.stack([np.maximum(1 - sum(arm) - sum(leg), .15), *arm, *leg], 1), 1); armW, legW = sum(arm), sum(leg)
    V0, T0, lab = body(M, O, {}); N0 = B.normals(V0, T0); y = X[:, 1]
    # what stays: from the jaw up (the face has its own table), the wrists' rings, the feet
    wr = armW * S(O[19][1] + .075, O[19][1] + .012, y); still = (1 - np.clip(wr, 0, 1)) * S(.055, .150, y); neck = 1 - S(1.335, 1.400, y); res = dict(P=P)
    trees = [(np.flatnonzero((lab == i) | (lab == 0) | ((lab < 3) & (V0[:, 1] > 1.14)) | ((i == 0) & (V0[:, 1] > .72) & (lab > 2)))) for i in range(5)]; trees = [(k, cKDTree(np.c_[V0[k], N0[k] * .05])) for k in trees]
    print('her now', measures(X, T, lm, O, None))
    for nm, mix in (('fat', HEAVY), ('thin', THIN)):
        D0 = body(M, O, mix)[0] - V0; D = np.zeros_like(X)
        for i, (k, t) in enumerate(trees): m = lm == i; d, j = t.query(np.c_[X[m], N[m] * .05], k=12); w = 1 / (d ** 2 + 6e-5); w /= w.sum(1)[:, None]; D[m] = (D0[k[j]] * w[..., None]).sum(1)
        sh = np.interp(y, Y, SHARE[nm]); la, ll = LIMB[nm]; q = np.clip(armW, 0, 1); sh = sh * (1 - q) + la * q; q = np.clip(legW, 0, 1) * S(.93, .74, y); sh = sh * (1 - q) + ll * q; D *= (sh * still * neck)[:, None]
        for _ in range(40): D = .4 * D + .6 * (A @ D)
        D *= still[:, None]
        for _ in range(3):      # to the tape, evened out each time
            E = tape(X + D, T, lm, O, armW, legW, 1 if nm == 'fat' else 2) * still[:, None]
            for _ in range(25): E = .4 * E + .6 * (A @ E)
            D += E * still[:, None]
        D += HAND[nm](X, N, armW, legW) * still[:, None]; D += space(X, FACE[nm]) * S(1.36, 1.41, y)[:, None]
        for _ in range(3): D = .5 * D + .5 * (A @ D)
        D *= still[:, None]; X2 = X + D; print(nm, {k: round(float(v), 1) for k, v in measures(X2, T, lm, O, (X, volume(X, T))).items()}); res[nm] = D[one]; print('   goes', np.percentile(np.linalg.norm(D, axis=1) * 1e3, [50, 90, 99, 100]).round(1), 'mm; triangles turned inside out', int(((B.normals(X2, T)[T[:, 0]] * np.cross(X2[T[:, 1]] - X2[T[:, 0]], X2[T[:, 2]] - X2[T[:, 0]])).sum(1) * np.sign((N[T[:, 0]] * np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]])).sum(1)) < 0).sum()))
    np.savez_compressed(out, T=I, head=head, **res)


def measures(X, T, lm, O, was):
    tr = (lm == 0) | (lm > 2); ys = np.arange(.98, 1.10, .01); w = min(girth(X, T, y, lm == 0) for y in ys); h = max(girth(X, T, y, tr) for y in np.arange(.80, .94, .01)); f = lambda y, i: round(girth(X, T, y, lm == i), 1)
    d = dict(waist=round(w, 1), hips=round(h, 1), belly=round(girth(X, T, .955, tr), 1), chest=round(girth(X, T, 1.18, lm == 0), 1), thigh=max(f(y, 3) for y in (.66, .68, .70, .72)), knee=f(O[8][1], 3), calf=max(f(y, 3) for y in (.30, .33, .36)), arm=f(O[3][1] - .10, 1), fore=f(O[4][1] - .05, 1))
    if was: v = volume(X, T); d['kg'] = round(54 * v / was[1], 1)
    return d


def heavy(X, N, arm, leg):
    """soft: a low belly that hangs a little, the roll over the hip, pads inside thigh and knee, the back of the arm, a fold beside the blade"""
    tr, ar, lg = np.clip(1 - arm - leg * S(.90, .80, X[:, 1]), 0, 1)[:, None], np.clip(arm, 0, 1)[:, None], np.clip(leg, 0, 1)[:, None]
    d = tr * spots(X, N, [((0, .950, -.085), (.105, .040, .070), .0110, .0065), ((0, 1.040, -.075), (.095, .032, .060), .0065, .0020), ((.128, .985, .010), (.034, .030, .070), .0100, .0050), ((.085, 1.055, .085), (.050, .022, .050), .0060, .0025), ((.095, 1.150, .070), (.050, .020, .050), .0055, .0025)])
    d += tr * lines(X, N, [([(0, 1.000, -.100), (.070, 1.000, -.090), (.120, 1.010, -.020)], .0090, -.0060), ([(0, .905, -.09), (.060, .912, -.085), (.115, .945, -.045)], .0100, -.0060), ([(.045, 1.098, .075), (.100, 1.100, .045), (.120, 1.100, .0)], .0090, -.0045)])
    d += ar * spots(X, N, [((.150, 1.190, .060), (.040, .060, .035), .0060, .0040), ((.145, 1.060, .055), (.030, .025, .030), .0030, .0010)])
    d += lg * spots(X, N, [((.040, .700, .010), (.034, .085, .070), .0060, .0020), ((.082, .505, .010), (.026, .036, .045), .0070, .0025), ((.180, .740, .015), (.040, .080, .070), .0050, .0030), ((.122, .425, -.03), (.040, .018, .03), .0030, .0010)]); return d


def lean(X, N, arm, leg):
    """bones that come through: collar bones and the pits beside them, corner of the shoulder, ribs, rim of the hip, blades, spine, elbows, knees; hollows between"""
    y = X[:, 1]; tr, ar, lg = np.clip(1 - arm - leg * S(.90, .80, y), 0, 1)[:, None], np.clip(arm, 0, 1)[:, None], np.clip(leg, 0, 1)[:, None]; fr, bk, sd = S(.1, .6, -N[:, 2])[:, None], S(.1, .6, N[:, 2])[:, None], S(.1, .6, np.abs(N[:, 0]))[:, None]
    d = tr * lines(X, N, [([(.016, 1.314, -.060), (.045, 1.322, -.062), (.080, 1.331, -.045), (.112, 1.332, -.020), (.140, 1.340, .0)], .0080, .0058)]) + tr * spots(X, N, [((.060, 1.350, -.030), (.034, .013, .030), -.0095, 0), ((.070, 1.298, -.060), (.042, .014, .035), -.0050, 0), ((0, 1.330, -.055), (.010, .015, .020), -.0050, 0)])
    d += spots(X, N, [((.150, 1.330, .008), (.018, .012, .024), .0048, 0), ((.030, 1.350, -.050), (.009, .030, .020), .0030, 0)]) + ar * spots(X, N, [((.165, 1.235, .0), (.030, .050, .050), -.0030, 0), ((.165, 1.050, .030), (.018, .016, .020), .0028, 0)])
    for k in range(7):      # ribs: they run down toward the front; faint, and only where no muscle lies over them
        a = 1.215 - k * .026; d += (tr * (sd + .4 * fr + .35 * bk).clip(0, 1)) * lines(X, N, [([(.050, a - .040, -.090), (.105, a - .020, -.045), (.120, a, .010), (.090, a + .018, .070)], .0065, .0020), ([(.050, a - .053, -.090), (.105, a - .033, -.045), (.120, a - .013, .010), (.090, a + .005, .070)], .0060, -.0017)])
    d += tr * fr * lines(X, N, [([(.012, 1.118, -.09), (.035, 1.090, -.09), (.070, 1.055, -.075), (.100, 1.035, -.04)], .0100, .0034)]) + tr * spots(X, N, [((0, 1.020, -.080), (.060, .055, .060), -.0080, 0), ((.105, .985, -.055), (.020, .024, .030), .0060, 0), ((.125, 1.000, .000), (.022, .014, .060), .0030, 0)])
    for k in range(13): d += tr * bk * spots(X, N, [((0, .965 + k * .029, .070), (.0075, .0080, .060), .0030, 0)])
    d += tr * bk * lines(X, N, [([(.062, 1.275, .080), (.068, 1.215, .085), (.082, 1.165, .080)], .0110, .0040), ([(.052, 1.275, .080), (.054, 1.200, .085)], .0120, -.0028)])
    d += lg * spots(X, N, [((.122, .458, -.025), (.024, .026, .030), .0028, 0), ((.070, .720, .010), (.030, .090, .060), -.0050, 0), ((.122, .520, -.030), (.040, .026, .035), -.0032, 0), ((.100, .850, .090), (.050, .045, .050), -.0050, 0)]); return d


HAND = dict(fat=heavy, thin=lean)
#        her head: chin at 1.405, corner of the jaw 1.425, mouth 1.440, cheeks 1.465, eyes 1.504, temples 1.520; middle (one side), how far it reaches, how far it goes (outwards, up, back)
FACE = dict(fat=[((.049, 1.458, -.036), (.022, .026, .030), (.0098, -.0016, -.0048)), ((.054, 1.426, -.004), (.024, .022, .036), (.0080, -.0030, -.0006)), ((0, 1.398, -.012), (.040, .016, .030), (0, -.0130, -.0030)), ((.042, 1.478, -.052), (.019, .017, .022), (.0040, 0, -.0038)), ((.044, 1.370, .005), (.034, .032, .048), (.0100, 0, 0)), ((0, 1.372, -.028), (.034, .018, .030), (0, 0, -.0090)), ((0, 1.413, -.066), (.024, .012, .016), (.0010, 0, -.0016))],
            thin=[((.044, 1.450, -.044), (.018, .022, .026), (-.0082, 0, .0052)), ((.064, 1.516, -.022), (.015, .019, .022), (-.0052, 0, .0010)), ((.031, 1.493, -.057), (.018, .009, .014), (0, 0, .0026)), ((.052, 1.476, -.045), (.015, .009, .018), (.0022, 0, -.0014)), ((.034, 1.375, -.030), (.018, .032, .028), (-.0046, 0, .0034)), ((.050, 1.424, -.006), (.016, .010, .022), (.0012, 0, 0)), ((0, 1.396, -.030), (.030, .014, .030), (0, .0030, .0030))])

ARM = (3, 4, 5, 6, 18, 19, 20, 21)      # the bones of her arms, down to the wrists


def pack(folder, made):
    """weight.bin and weight.json beside lead.bin: how far every point goes at each weight, for her skin, her lashes and brows, her new clothes and her old outfit, and how each one's light turns with it.
    Six signed bytes a point for the way, six for the light, in the order of the files they belong to. Only fetched when she is not at the weight she was made with (055zzzzzzzm)"""
    import hashlib, zlib
    L, raw, V, I = B.read(folder); z = np.load(made); P, D = z['P'], [z['fat'], z['thin']]; join = lambda P: np.unique(np.round(P / 2e-5).astype(np.int64), axis=0, return_index=True, return_inverse=True)[1:]; first, one = join(P); one = one.ravel()
    at = lambda C: C[:, :12].copy().view('<f4').astype(float); w = json.load(open(folder + '/wear.json')); wb = open(folder + '/wear.bin', 'rb').read(); cw = np.frombuffer(wb, 'u1', w['points'] * 32).reshape(-1, 32); c0 = np.fromfile(folder + '/clothes.bin', 'u1').reshape(-1, 32); hb = L['blocks']['hair']; hr = np.frombuffer(raw, 'u1', hb[1], hb[0]).reshape(-1, 32)
    wi = np.frombuffer(wb, '<u2', w['indices'], w['points'] * 32).astype(int).reshape(-1, 3); oi = np.fromfile(folder + '/clothes.idx', '<u2').astype(int).reshape(-1, 3); wide = cKDTree(P[first]); sets = []
    J4, W4 = V[:, 20:24].astype(int), V[:, 24:28].astype(float); main = J4[np.arange(len(J4)), W4.argmax(1)]; mine = first[~np.isin(main[first], ARM)]; under = cKDTree(P[mine])      # cloth never follows a hand that happens to hang beside it

    def turned(P, T, D):
        """how the light on it turns: its own shape before and after"""
        f, one = join(P); t = one.ravel()[T]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return [(B.normals((P + d)[f], t) - B.normals(P[f], t))[one.ravel()] for d in D]

    def cloth(C, tri, stiff):
        """a cloth goes along with the skin under it, a little evened out; what is hard goes as one piece with what it hangs on"""
        X = at(C); d, j = under.query(X, k=24); q = 1 / (d ** 2 + 3e-4); q /= q.sum(1)[:, None]; out = [(x[mine][j] * q[..., None]).sum(1) for x in D]
        for a in stiff:
            for o in out: o[a] = o[a].mean(0)
        return out, turned(X, tri, out)
    sets.append(('skin', D, turned(P, I, D))); d, j = wide.query(at(hr), k=4); q = 1 / (d ** 2 + 1e-7); q /= q.sum(1)[:, None]; sets.append(('hair', [(x[first][j] * q[..., None]).sum(1) for x in D], None))
    ids = lambda n: np.unique(wi[w['parts'][n][0] // 3:(w['parts'][n][0] + w['parts'][n][1]) // 3]); sets.append(('wear', *cloth(cw, wi, [ids('knife')]))); sets.append(('clothes', *cloth(c0, oi, []))); js = dict(version=1, kg=[54, 88.8, 41], sets={}); blob, k = [], 0
    for nm, d, n in sets:
        sc = [max(float(np.abs(x).max()), 1e-6) / 127 for x in d]; a = np.concatenate([np.round(x / c) for x, c in zip(d, sc)] + ([np.round((x * 63.5).clip(-127, 127)) for x in n] if n else []), 1).astype('i1'); js['sets'][nm] = dict(at=k, n=len(a), step=[round(c, 9) for c in sc], width=a.shape[1])
        b = a.tobytes(); b += b'\0' * (-len(b) % 4); blob.append(b); k += len(b); print(nm, len(a), 'points,', a.shape[1], 'bytes each; goes at most', [round(float(np.abs(x).max()) * 1e3, 1) for x in d], 'mm')
    # how much further out she reaches, in millimetres for every 4 cm of height: so that her arms hang clear of her (HH.stand16, 055zzzzzz3: W0 W1 W2 sides, F F2 front, B back)
    trunk = np.isin(main, (0, 1, 7, 8, 9, 10, 11, 12)); Q = [np.r_[P[trunk], at(cw)], *(np.r_[P[trunk] + d[trunk], at(cw) + c] for d, c in zip(D, sets[2][1]))]

    def outline(X):
        ax, b, zz = np.abs(X[:, 0]), (X[:, 1] / .04).astype(int), X[:, 2]; side = np.where(zz < -.06, 0, np.where(zz < .05, 1, 2)); o = {k: np.zeros(50) for k in ('W0', 'W1', 'W2', 'F', 'F2', 'B')}; ok = (b >= 0) & (b < 50)
        for k in range(3): m = ok & (side == k); np.maximum.at(o['W%d' % k], b[m], ax[m])
        m = ok & (ax < .07); np.maximum.at(o['F'], b[m], -zz[m]); np.maximum.at(o['B'], b[m], zz[m]); m = ok & (ax >= .07) & (ax < .19); np.maximum.at(o['F2'], b[m], -zz[m]); return o
    o0 = outline(Q[0]); js['outline'] = [{k: [int(round(v * 1000)) for v in (o[k] - o0[k])[:36]] for k in o} for o in (outline(Q[1]), outline(Q[2]))]
    b = b''.join(blob); open(folder + '/weight.bin', 'wb').write(b); js['v'] = hashlib.md5(b).hexdigest()[:8]; json.dump(js, open(folder + '/weight.json', 'w'), separators=(',', ':')); print(k // 1024, 'KB;', len(zlib.compress(b)) // 1024, 'KB packed')


if __name__ == '__main__': pack(*sys.argv[2:]) if sys.argv[1] == 'pack' else main(*sys.argv[1:4])
