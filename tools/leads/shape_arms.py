"""Lisuna's arms and shoulders: the right length, the thickness of Jessie's reference, and a shoulder that turns.

Works on her supplied T-pose body (glTF axes: x her left, y up, z front), already scaled to 1.60 m.

Why (measured, 23 Dec 2026; docs/LEADS-LOOK.md):
  - elbow to wrist was 15 cm; a woman of 1.60 m has about 23 (ANSUR 1988 women, scaled). Her upper arm was fine.
  - where the arm leaves the shoulder she was 7.2-7.7 cm thick; Jessie's reference is 10 cm there.
  - the T-pose arm was swung down 84 degrees by blending two positions, which pulls the shoulder in on itself.

How:
  1. the arm is stretched along its own axis, all of it in the forearm;
  2. its height and depth are scaled, slice by slice, to a profile read off the reference picture;
  3. each vertex is turned about the shoulder joint by its own share of the angle, so it keeps its distance from the
     joint and the shoulder stays round. The underside turns later than the top, which closes the armpit the way skin
     folds there. The shoulder blade drops with the arm (12 mm), then the seams are eased with a few smoothing passes.
  First, the parts that were pressed in to fit under her dress are put back: her left shoulder and arm take the shape
  of the right one, and the strap mark across her upper back is faired over.
"""
import math
import numpy as np
from meshkit import smoothstep, pchip, Smoother, normals, nearest

GH = (.160, 1.292, -.034)                       # the shoulder joint: half the distance between them is 16 cm
UPPER, FORE = .262, .230                        # shoulder to elbow, elbow to wrist (m)
DOWN = math.radians(84)
SRC = dict(elbow=.412, wrist=.560, tip=.742)    # where they are on the supplied model
ELBOW = GH[0] + UPPER; WRIST = ELBOW + FORE

along = pchip([.100, .150, .172, .250, .340, SRC['elbow'], .452, .500, .540, SRC['wrist'], .580, SRC['tip']],
              [.100, .150, .173, .2565, .3500, ELBOW, ELBOW + .063, ELBOW + .139, ELBOW + .201, WRIST, WRIST + .0205, WRIST + .1825])

# thickness (up-down in the T-pose, side to side once the arm hangs) and depth (front to back), in metres, by position:
# 0 shoulder joint, 1 elbow, 2 wrist. The thickness is Jessie's reference picture x 1.04; the depth is the model's own,
# filled out at the shoulder and forearm to go with it.
T_H = pchip([0, .10, .26, .42, .58, .74, .90, 1.0, 1.1, 1.2, 1.37, 1.53, 1.68, 1.84, 2.0, 2.1],
            [.110, .1035, .1005, .0935, .0870, .0805, .0765, .0780, .0795, .0790, .0725, .0635, .0550, .0475, .0415, .0430])
T_D = pchip([0, .10, .26, .42, .58, .74, .90, 1.0, 1.1, 1.2, 1.37, 1.53, 1.68, 1.84, 2.0, 2.1],
            [.108, .1040, .1020, .0975, .0915, .0845, .0790, .0775, .0785, .0780, .0725, .0660, .0600, .0560, .0550, .0600])


def arm_t(x):
    """0 at the shoulder joint, 1 at the elbow, 2 at the wrist (target lengths)."""
    x = np.abs(x)
    return np.where(x < ELBOW, (x - GH[0]) / UPPER, 1 + (x - ELBOW) / FORE)


DROP = .012


def restore(P, I):
    """Undo the dress fitting: mirror her right shoulder and arm onto the left; fair the strap mark on the back."""
    P = P.copy(); N = normals(P, I); sm = Smoother(len(P), I)
    # left shoulder, upper chest and arm take the mirrored right side (closest point, then along its normal)
    want = smoothstep(.045, .085, P[:, 0]) * smoothstep(1.17, 1.21, P[:, 1] + np.clip(P[:, 0] - .15, 0, 1) * 4) * (1 - smoothstep(1.36, 1.40, P[:, 1]))
    want *= smoothstep(-.105, -.075, P[:, 2]) + (P[:, 0] > .16) * (1 - smoothstep(-.105, -.075, P[:, 2]))
    L = np.where(want > 0)[0]; right = np.where((P[:, 0] < .03) & (P[:, 1] > 1.12))[0]
    M = P[right] * [-1, 1, 1]; MN = N[right] * [-1, 1, 1]
    near = nearest(P[L], M, 6); w = 1 / (near[1] ** 2 + 1e-7); w /= w.sum(1, keepdims=True)
    q = (M[near[0]] * w[..., None]).sum(1); n = (MN[near[0]] * w[..., None]).sum(1); n /= np.linalg.norm(n, axis=1, keepdims=True)
    P[L] += n * ((q - P[L]) * n).sum(1, keepdims=True) * want[L][:, None]
    P = sm.run(P, want * (np.abs(P[:, 0]) < .55), 2, .5)
    # the strap mark: a band across the upper back. Fair it (Laplacian of the Laplacian to zero), edges held
    back = smoothstep(-.02, -.05, P[:, 2]) * smoothstep(1.13, 1.17, P[:, 1]) * (1 - smoothstep(1.345, 1.375, P[:, 1])) * (1 - smoothstep(.135, .165, np.abs(P[:, 0])))
    P = sm.run(P, back, 160, .5)
    # the breast band's relief is eased, so nothing prints through cloth laid over it
    chest = smoothstep(.03, .07, P[:, 2]) * smoothstep(1.085, 1.11, P[:, 1]) * (1 - smoothstep(1.225, 1.25, P[:, 1])) * (1 - smoothstep(.13, .15, np.abs(P[:, 0])))
    return sm.run(P, chest, 26, .5, -.52)


def reshape_arm(P, I):
    """T-pose in, T-pose out."""
    P = P.copy(); ax = np.abs(P[:, 0]); y = P[:, 1]
    arm = (ax > .13) & (y > 1.17)
    for sgn in (1, -1):
        m = arm & (P[:, 0] * sgn > 0); xs = np.arange(.145, .600, .010)
        rows = []
        for x in xs:
            s = m & (np.abs(ax - x) < .009) & (y > 1.235)
            lo, hi = P[s][:, 1:].min(0), P[s][:, 1:].max(0); rows.append([*((lo + hi) / 2), *(hi - lo)])
        rows = np.array(rows)
        k = np.array([1, 2, 3, 2, 1.]) / 9; pad = np.pad(rows, ((2, 2), (0, 0)), mode='edge')
        rows = np.stack([np.convolve(pad[:, j], k, 'valid') for j in range(4)], 1)
        q = np.where(m)[0]; xq = ax[q]; cen = np.stack([np.interp(xq, xs, rows[:, j]) for j in range(4)], 1)
        xn = along(xq); t = arm_t(xn); on = smoothstep(.140, .175, xq) * (1 - smoothstep(.560, .590, xq))
        ky = 1 + (T_H(t) / cen[:, 2] - 1) * on; kz = 1 + (T_D(t) / cen[:, 3] - 1) * on
        # the underside carries the extra thickness near the shoulder: the top of the shoulder keeps its line
        dy, dz = P[q, 1] - cen[:, 0], P[q, 2] - cen[:, 1]
        near = 1 - smoothstep(.0, .55, t); up = dy > 0
        ky = np.where(up, 1 + (ky - 1) * (1 - .55 * near), 1 + (ky - 1) * (1 + .55 * near))
        # one straight line from shoulder to wrist, so the forearm doesn't sit off to one side of the upper arm
        line = np.interp(xq, [.145, .30, SRC['wrist'], .60], [np.interp(.145, xs, rows[:, 0]), 1.2920, 1.2905, np.interp(.595, xs, rows[:, 0])])
        P[q, 0] = sgn * xn; P[q, 1] = cen[:, 0] + (line - cen[:, 0]) * on + dy * ky; P[q, 2] = cen[:, 1] + dz * kz
    # the elbow's drawn-in ring goes
    t = arm_t(P[:, 0]); ring = (1 - smoothstep(.10, .26, np.abs(t - 1.02))) * arm
    return Smoother(len(P), I).run(P, ring, 12, .5, -.51)


def turn_share(P):
    """How much of the swing each vertex takes, 0 on the trunk to 1 on the arm (T-pose coordinates)."""
    u, v = np.abs(P[:, 0]) - GH[0], P[:, 1] - GH[1]
    low = 1 - smoothstep(-.045, .012, v)                       # 1 on the underside
    a = -.040 + .058 * low; s = smoothstep(a, a + .090 - .030 * low, u)
    return s * smoothstep(1.17, 1.235, P[:, 1] + np.clip(np.abs(P[:, 0]) - .17, 0, 1) * 4)


def swing(P, share, angle=DOWN):
    """Turn each vertex about its shoulder by share*angle (glTF axes): distances from the joint are kept."""
    Q = P.copy()
    for sgn in (1, -1):
        m = P[:, 0] * sgn > 0; c = np.array([GH[0] * sgn, GH[1], 0]); a = -sgn * angle * share[m]
        dx, dy = P[m, 0] - c[0], P[m, 1] - c[1]
        Q[m, 0] = c[0] + np.cos(a) * dx - np.sin(a) * dy; Q[m, 1] = c[1] + np.sin(a) * dx + np.cos(a) * dy
    return Q


def arms_down(P, I):
    """Restore, reshape, swing and ease. Returns the T-pose, the bind pose (arms hanging, glTF axes) and each share."""
    T = reshape_arm(restore(P, I), I); share = turn_share(T); Q = swing(T, share)
    girdle = np.maximum(share, smoothstep(.055, .150, np.abs(T[:, 0])) * smoothstep(1.20, 1.28, T[:, 1]))
    Q[:, 1] -= DROP * girdle; Q[:, 0] -= np.sign(Q[:, 0]) * .003 * girdle
    sm = Smoother(len(P), I); ax = np.abs(Q[:, 0])
    d = np.sqrt((ax - GH[0]) ** 2 + (Q[:, 1] - (GH[1] - DROP)) ** 2 + (Q[:, 2] - GH[2]) ** 2)
    pit = np.sqrt((ax - .128) ** 2 + ((Q[:, 1] - 1.215) * .8) ** 2 + ((Q[:, 2] - GH[2]) * .55) ** 2)
    Q = sm.run(Q, 1 - smoothstep(.050, .110, d), 12, .5)
    Q = sm.run(Q, 1 - smoothstep(.022, .060, pit), 34, .5)
    return T, Q, share


def joints():
    """Where the arm's joints are in the bind pose (her left side, glTF axes)."""
    c, s = math.cos(DOWN), math.sin(DOWN); gh = np.array([GH[0] - .003, GH[1] - DROP, GH[2]])
    at = lambda L, y=0: np.array([gh[0] + L * c, gh[1] - L * s, 0])
    return dict(shoulder=gh, elbow=at(UPPER), wrist=at(UPPER + FORE))
