"""Where hair grows out of the skin: how dark the scalp is at each point, with the hairline thinning out over a centimetre
and a half, a line of skin at the parting, and short strokes the way the hair is combed. Painted into a person's skin picture,
so no skin shows between locks and the hairline has no edge.                                                  (numpy, scipy)"""
from scipy.ndimage import binary_dilation, binary_fill_holes, label
from scipy.spatial import cKDTree
from drape import *


def ear_of(H):
    """where this head's own ears are, seen from its middle: a mask over H's directions (0 to 1, soft at its edge), and (degrees round from the face, degrees down from the crown) of the ear's top. The line
    in groom.py is drawn for the shared head; on a made head (tools/people) the ears can sit a finger's breadth farther back, and then hair is painted on them and bare skin left before them"""
    if hasattr(H, 'ear_'): return H.ear_
    t, a = (np.arange(H.NT) + .5) / H.NT * 180, np.abs((np.arange(H.NA) + .5) / H.NA * 360 - 180); d = H.full - H.bare; d = np.maximum(d, d[:, ::-1]); m = (d > .0020 * H.K) & ((t > 68) & (t < 128))[:, None] & ((a > 82) & (a < 134))[None]; out = np.zeros(m.shape, bool)
    for half in (slice(0, H.NA // 2), slice(H.NA // 2, None)): l, n = label(m[:, half]); out[:, half] = binary_fill_holes(l == 1 + np.argmax(np.bincount(l.ravel())[1:])) if n else False
    i, j = np.nonzero(out); k = i <= i.min() + 2; H.ear_ = gaussian_filter(binary_dilation(out).astype(float), .7, mode=('nearest', 'wrap')), (float(np.median(a[j[k]])), float(t[i.min()])); return H.ear_


def fit_line(H, nape=True):
    """the hairline moved to where this head's ears really are: the sideburn next to the ear, the line over its top; nape: and drawn up a little at the corners of the nape, as hair grows there, so it ends in a soft bow"""
    if hasattr(H, 'line0'): return
    a, t = ear_of(H)[1]; L = H.line0 = H.line; x = np.unique(np.r_[L[:, 0], 158.]); y = np.interp(x, L[:, 0], L[:, 1]); k = (x > 88) & (x < 112); x0 = x[k][np.argmin(y[k])]; go = S(50, 80, x) * np.interp(x, [x0, x0 + 8, x0 + 16, x0 + 24, 145], [1, 1, .73, .46, 0]); y = y + (t - 2.5 - y[k].min()) * np.exp(-((x - x0) / 7) ** 2)
    if nape: y = y - 1.5 * np.exp(-((x - 150) / 13) ** 2) - 2. * S(150, 180, x)
    H.line = np.stack([x + (a - x0) * go, y], 1)


def roots(H, o, P, noise, part_width=.0011, edge=(-.0035, .0125), ears=True, parting=True, fit=False, even=0., thin=0., dots=0.):
    """H: the head; o: the groom's settings (its parting); P: points on the skin. noise(points, size, seed) -> -1 to 1. ears: False leaves the ears bare; parting: False draws no line of skin (for whoever
    wears it at many lengths); fit: the line moved to this head's own ears; even: how far the strokes of combed hair are left out, 0 to 1; thin: how much skin shows between the hairs, 0 to 1; dots: how
    far the hairs stand apart as single dark dots on it, 0 to 1.
    Returns 0 (skin) to 1 (hair)"""
    if fit: fit_line(H)
    d = unit(P - H.C); az, th = angles(d); inn = (H.hairline(az) - th) * .098 * H.K + noise(P, .0065, 71) * .0022 + noise(P, .0021, 72) * .0014; A, B = o['part']; side = np.where(P[:, 0] > np.interp(P[:, 2], [B[2], A[2]], [B[0], A[0]]), 1., -1.); f, n = comb(H, P, side, o)
    ref = unit(np.cross(n, f)); u = dot(P, ref)[:, 0]; w = dot(P, f)[:, 0]; hair = noise(np.stack([u, w * .06, u * .3], 1), .00055, 73) * .6 + noise(np.stack([u, w * .10, u * .3], 1), .0014, 74) * .5
    k = S(edge[0], edge[1], inn); k = np.clip(k + hair * .55 * k * (1 - k) * 2.2, 0, 1) * (1 - .18 * np.clip(-hair, 0, 1)); t = np.clip((A[2] - P[:, 2]) / (A[2] - B[2]), -.05, 1.0)[:, None]; near = H.on_scalp(unit(A + (B - A) * t - H.C)); gap = np.linalg.norm(P - near, axis=1) + noise(P, .003, 75) * .0004
    if even or thin: k = mix(k, S(edge[0], edge[1], inn), even) * (1 - thin * (1 - .30 * noise(P, .0090, 76) - .18 * noise(P, .0030, 77))) * (1 - dots * S(-.25, .75, noise(P, .0009, 78)))
    if not ears: at, off = np.pad(ear_of(H)[0], ((0, 0), (2, 2)), 'wrap'), [np.clip(th / np.pi * H.NT - .5, 0, H.NT - 1), (az / TAU + .5) * H.NA - .5 + 2]; k = k * (1 - S(.25, .75, map_coordinates(at, off, order=1, mode='nearest')))
    if 'bare' in o: c, r0, s, keep = o['bare']; k = k * (keep + (1 - keep) * S(r0 - s, r0 + s, np.degrees(np.arccos(np.clip(d @ np.asarray(c), -1, 1)))))      # a shaved crown (tonsure.py): its middle, how far out it goes and how soft its edge is in degrees, how much of the shade stays
    if 'rows' in o:                                              # hair braided in rows (styles/braid-rows.py): bare skin at every parting, and from it the hair combed slantwise back to its braid
        L = np.concatenate(o['rows']); Tg = np.concatenate([unit(np.gradient(x, axis=0)) for x in o['rows']]); far, j = cKDTree(L).query(P); nn = unit(P - H.C); out = P - L[j]; out = unit(out - Tg[j] * dot(out, Tg[j])); f = unit(Tg[j] * .72 + out * .70); u = dot(P, np.cross(nn, f))[:, 0]; w = dot(P, f)[:, 0]
        hair = noise(np.stack([u, w * .05, u * .3], 1), .0009, 79) * .6 + noise(np.stack([u, w * .09, u * .3], 1), .0022, 80) * .5; k0 = S(edge[0], edge[1], inn); g = o['gap']; far = far + noise(P, .0050, 81) * g * .10 + hair * g * .16
        return k0 * S(g * .36, g * .78, far) * (.80 + .20 * S(g, g * 3, far)) * (1 - .30 * np.clip(-hair, 0, 1)) * (P[:, 1] > H.C[1] - .125 * H.K)
    if not parting: return k * (P[:, 1] > H.C[1] - .125 * H.K)
    return k * (.42 + .58 * S(part_width * .5, part_width * 1.7, gap)) * (P[:, 1] > H.C[1] - .125 * H.K)
