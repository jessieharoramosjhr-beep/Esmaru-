

# ---------- the body (../mateo_body.py sets the shared one on his bones and gives it the sheet's widths): the muscles, bones and hollows under a lean young skin ----------
def shape(P, W, O):
    """P is the finished mesh in metres, W the bone weights (changed in place), O his joints. Heights are his own: pit of the throat 1.43, nipples 1.296, navel 1.09"""
    S = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); g = lambda v, c, r: np.exp(-((v - c) / r) ** 2)
    P = P.copy(); ln = lambda *b: W[:, list(b)].sum(1); arm = ln(3, 4, 5, 6, 18, 19, 20, 21, *range(26, 56)); leg = ln(7, 8, 9, 10, 22, 23, 24, 25); x, y, z = P.T.copy(); ax, sg = np.abs(x), np.sign(x); trunk = (1 - S(.25, .60, arm)) * (1 - S(.3, .7, leg)) * (y < 1.47)
    # his spine is jointed all the way up (the others bend at the waist only): each part of the back turns with the joint below it
    J = [O[11][1], O[12][1], O[1][1]]; T = ln(0, 11, 12, 1); q = [S(j - .050, j + .050, y) for j in J]; W[:, 0], W[:, 11], W[:, 12], W[:, 1] = T * (1 - q[0]), T * (q[0] - q[1]).clip(0), T * (q[1] - q[2]).clip(0), T * q[2]
    zc = np.interp(y, [.93, 1.09, 1.30, 1.42], [-.010, -.012, -.026, -.036]); ang = np.degrees(np.arctan2(ax, z - zc)); fr, bk = 1 - S(70, 100, ang), S(95, 125, ang); nx, nz = np.sin(np.radians(ang)) * sg, np.cos(np.radians(ang)); d = np.zeros(len(P))
    # chest: the breast muscle is a flat plate that ends in a low edge, squarer than the shared body has it
    low = np.interp(ax, [0, .02, .06, .10, .135, .16], [1.274, 1.268, 1.264, 1.272, 1.296, 1.325]); d -= .0105 * g(ax, .070, .042) * g(y, 1.280, .030) * fr
    pl = S(low - .012, low + .016, y) * (1 - S(1.335, 1.420, y)) * S(.004, .030, ax) * (1 - S(.115, .155, ax)); d += .0085 * pl * fr; d -= .0030 * g(ax, 0, .012) * S(1.255, 1.275, y) * (1 - S(1.38, 1.42, y)) * fr; d -= .0030 * g(y, low - .012, .011) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    # belly: the line down the middle, the two edges of the straight muscle, three faint bands across, the hollow under the ribs, the hip bone's line
    mid = S(1.02, 1.10, y) * (1 - S(1.235, 1.265, y)); e = np.interp(y, [1.0, 1.10, 1.25], [.050, .064, .072]); d -= (.0032 * g(ax, 0, .0075) * mid + .0028 * g(ax, e, .012) * mid) * fr; d += .0030 * S(.006, .020, ax) * (1 - S(e - .016, e, ax)) * mid * fr
    for h, k in ((1.128, .0016), (1.170, .0022), (1.212, .0020)): d -= k * g(y, h + .10 * ax, .0065) * S(.004, .012, ax) * (1 - S(e - .012, e + .004, ax)) * fr
    arch = np.interp(ax, [0, .02, .05, .09, .13], [1.240, 1.222, 1.180, 1.135, 1.105]); d -= .0035 * g(y, arch - .016, .016) * S(.03, .06, ax) * (1 - S(.11, .14, ax)) * fr; d += .0018 * g(y, arch + .008, .012) * S(.03, .06, ax) * (1 - S(.12, .15, ax)) * fr
    hip = np.interp(ax, [.05, .09, .13], [.955, 1.000, 1.045]); d -= .0040 * g(y, hip, .012) * S(.05, .08, ax) * (1 - S(.13, .15, ax)) * fr
    for i in range(4): h = 1.235 - .030 * i; d += .0016 * g(y - .55 * (ax - .125), h, .0085) * g(ang, 66, 16)                                          # the saw of muscle on the ribs
    # collar bones and the pit between them
    cl = np.interp(ax, [.010, .05, .10, .16], [1.424, 1.428, 1.438, 1.446]); on = S(.010, .025, ax) * (1 - S(.135, .165, ax)) * (z > zc - .005); d += .0036 * g(y, cl, .0070) * on; d -= .0036 * g(y, cl + .020, .010) * on * (ax > .03) + .0024 * g(y, cl - .017, .010) * on; d -= .0030 * g(ax, 0, .010) * g(y, 1.432, .012) * fr
    # back: the furrow of the spine between two long muscles, the shoulder blades, the broad muscle that makes the V, the dimples over the hips
    d -= .0060 * g(ax, 0, .012) * S(.99, 1.04, y) * (1 - S(1.36, 1.41, y)) * bk; d += .0036 * g(ax, .032, .017) * S(.99, 1.05, y) * (1 - S(1.20, 1.32, y)) * bk
    bl = np.interp(y, [1.21, 1.27, 1.37], [.088, .066, .082]); d -= .0030 * g(ax, bl, .012) * S(1.20, 1.23, y) * (1 - S(1.35, 1.39, y)) * bk; d += .0034 * g(ax, bl + .030, .022) * S(1.215, 1.25, y) * (1 - S(1.34, 1.39, y)) * bk; d -= .0024 * g(y, 1.212 + .25 * (ax - .09), .010) * S(.06, .09, ax) * (1 - S(.13, .15, ax)) * bk
    d += .0040 * g(y, 1.200, .045) * g(ang, 118, 22); d -= .0030 * (g(ax, .040, .013) * g(y, 1.005, .014)) * bk
    d = d * trunk; P[:, 0] += d * nx; P[:, 2] += d * nz
    # arms and legs, each round its own middle: outward by angle (0 is the front, 90 the outer side, 180 the back)
    for s_, (sh, el, wr, hp, kn, an) in ((1, (3, 4, 19, 7, 8, 22)), (-1, (5, 6, 21, 9, 10, 24))):
        a = S(.35, .75, arm) * (np.sign(x) == s_); c = lambda k, A, B: np.interp(y, [O[B][1], O[A][1]], [O[B][k], O[A][k]])
        cx, cz = np.where(y > O[el][1], c(0, sh, el), c(0, el, wr)), np.where(y > O[el][1], c(2, sh, el), c(2, el, wr)); an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz)); w = lambda c0, r: np.exp(-((((an_ - c0 + 180) % 360) - 180) / r) ** 2)
        e_ = .0042 * w(5, 42) * g(y, 1.262, .034) - .0022 * w(5, 40) * g(y, 1.205, .016) + .0036 * w(150, 40) * g(y, 1.285, .040) + .0026 * w(-150, 40) * g(y, 1.275, .038) - .0022 * w(175, 22) * g(y, 1.225, .026) + .0030 * w(78, 45) * g(y, 1.365, .032) - .0036 * w(75, 34) * g(y, 1.300, .016) - .0020 * (w(35, 14) + w(120, 14)) * g(y, 1.330, .024)
        e_ += .0040 * w(48, 34) * g(y, 1.120, .036) + .0030 * w(-45, 38) * g(y, 1.105, .036) - .0020 * w(5, 16) * g(y, 1.125, .030) + .0020 * w(150, 30) * g(y, 1.085, .045) + .0022 * w(180, 20) * g(y, 1.166, .012)
        P[:, 0] += a * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += a * e_ * np.cos(np.radians(an_))
        l = S(.4, .8, leg) * (np.sign(x) == s_); cx, cz = np.where(y > O[kn][1], c(0, hp, kn), c(0, kn, an)), np.where(y > O[kn][1], c(2, hp, kn), c(2, kn, an)) + .010; an_ = np.degrees(np.arctan2((x - cx) * s_, z - cz))
        e_ = .0045 * w(35, 30) * g(y, .640, .075) + .0050 * w(-42, 28) * g(y, .590, .042) - .0026 * w(-5, 20) * g(y, .585, .035) + .0034 * w(0, 30) * g(y, .500, .020) - .0030 * (w(38, 14) + w(-38, 14)) * g(y, .505, .024) + .0016 * w(0, 18) * g(y, .448, .012) - .0020 * w(180, 24) * g(y, .505, .040)
        e_ += .0040 * w(-150, 32) * g(y, .365, .046) + .0034 * w(150, 32) * g(y, .380, .046) - .0024 * w(180, 12) * g(y, .370, .050) - .0022 * (w(178, 18)) * g(y, .270, .030) + .0014 * w(-18, 10) * g(y, .330, .090) - .0016 * w(-45, 20) * g(y, .330, .070) + .0018 * (w(85, 22) + w(-88, 22)) * g(y, .085, .013) - .0024 * (w(135, 20) + w(-135, 20)) * g(y, .100, .026)
        P[:, 0] += l * e_ * np.sin(np.radians(an_)) * s_; P[:, 2] += l * e_ * np.cos(np.radians(an_))
    return P
