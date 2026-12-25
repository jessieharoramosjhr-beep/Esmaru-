"""Where hair grows out of the skin: how dark the scalp is at each point, with the hairline thinning out over a centimetre
and a half, a line of skin at the parting, and short strokes the way the hair is combed. Painted into a person's skin picture,
so no skin shows between locks and the hairline has no edge.                                                  (numpy, scipy)"""
from drape import *


def roots(H, o, P, noise, part_width=.0011, edge=(-.0035, .0125)):
    """H: the head; o: the groom's settings (its parting); P: points on the skin. noise(points, size, seed) -> -1 to 1.
    Returns 0 (skin) to 1 (hair)"""
    d = unit(P - H.C); az, th = angles(d); inn = (H.hairline(az) - th) * .098 * H.K + noise(P, .0065, 71) * .0022 + noise(P, .0021, 72) * .0014; A, B = o['part']; side = np.where(P[:, 0] > np.interp(P[:, 2], [B[2], A[2]], [B[0], A[0]]), 1., -1.); f, n = comb(H, P, side, o)
    ref = unit(np.cross(n, f)); u = dot(P, ref)[:, 0]; w = dot(P, f)[:, 0]; hair = noise(np.stack([u, w * .06, u * .3], 1), .00055, 73) * .6 + noise(np.stack([u, w * .10, u * .3], 1), .0014, 74) * .5
    k = S(edge[0], edge[1], inn); k = np.clip(k + hair * .55 * k * (1 - k) * 2.2, 0, 1) * (1 - .18 * np.clip(-hair, 0, 1)); t = np.clip((A[2] - P[:, 2]) / (A[2] - B[2]), -.05, 1.0)[:, None]; near = H.on_scalp(unit(A + (B - A) * t - H.C)); gap = np.linalg.norm(P - near, axis=1) + noise(P, .003, 75) * .0004
    return k * (.42 + .58 * S(part_width * .5, part_width * 1.7, gap)) * (P[:, 1] > H.C[1] - .125 * H.K)
