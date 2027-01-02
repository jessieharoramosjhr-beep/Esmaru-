"""Letters with a body: the name over the doors in bronze, and the words on the walls. Outlines from the open fonts (OFL) in MUSEUM_FONTS."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
DIR = os.environ.get('MUSEUM_FONTS', '/tmp/claude-0/s/476766841699/scratchpad/fonts'); F = {}

def font(name):
    if name not in F:
        from fontTools.ttLib import TTFont
        f = TTFont(os.path.join(DIR, name + '.ttf')); F[name] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    return F[name]

def outline(name, ch, steps=6):
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    f, gs, cm, em = font(name); g = cm.get(ord(ch)); pen = DecomposingRecordingPen(gs); gs[g].draw(pen); C, c, at = [], [], None
    for op, a in pen.value:
        if op == 'moveTo': c = [a[0]]; at = a[0]
        elif op == 'lineTo': c.append(a[0]); at = a[0]
        elif op == 'curveTo':
            for k in range(1, steps + 1): t = k / steps; u = 1 - t; c.append(tuple(u ** 3 * at[i] + 3 * u * u * t * a[0][i] + 3 * u * t * t * a[1][i] + t ** 3 * a[2][i] for i in (0, 1)))
            at = a[-1]
        elif op == 'qCurveTo':
            P = list(a)
            for k in range(len(P) - 1):
                q = P[k]; e = P[k + 1] if k == len(P) - 2 else ((P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2)
                for s in range(1, steps + 1): t = s / steps; u = 1 - t; c.append(tuple(u * u * at[i] + 2 * u * t * q[i] + t * t * e[i] for i in (0, 1)))
                at = e
        elif op in ('closePath', 'endPath'):
            if len(c) > 2:
                if np.hypot(c[0][0] - c[-1][0], c[0][1] - c[-1][1]) < 1e-6: c = c[:-1]
                C.append(np.array(c, float) / em)
            c = []
    return C, gs[g].width / em

def words(text, name='Cinzel', size=.46, space=0.0, deep=.03, steps=6, mid=True):
    """P, I, N: lying in x (along) and z (up), its face towards -y, its back at 0. size: height of the em"""
    import bpy                                     # brings mathutils
    from mathutils.geometry import tessellate_polygon
    from mathutils import Vector
    P, I, N, x = [], [], [], 0.0
    for ch in text:
        if ch == ' ': x += .30 + space; continue
        C, w = outline(name, ch, steps)
        if C:
            # letters with an inside: every ring with the holes that lie in it
            area = [0.5 * np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]) for c in C]; big = np.sign(area[int(np.argmax(np.abs(area)))])
            out = [c for c, a in zip(C, area) if np.sign(a) == big]; hole = [c for c, a in zip(C, area) if np.sign(a) != big]
            for o in out:
                lo, hi = o.min(0), o.max(0); R = [o] + [h for h in hole if (h.mean(0) > lo).all() and (h.mean(0) < hi).all()]; flat = np.concatenate(R); T = tessellate_polygon([[Vector((*q, 0)) for q in c] for c in R]); b = len(P)
                P += [(x + q[0], -deep / size, q[1]) for q in flat]; N += [(0, -1, 0)] * len(flat)
                for t in T:
                    a, c, d = (flat[k] for k in t); s = (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]); I.append((b + t[0], b + t[1], b + t[2]) if s > 0 else (b + t[0], b + t[2], b + t[1]))
                if deep > .004:
                    for c in R:
                        n = len(c); cc = c if np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]) * (1 if c is o else -1) > 0 else c[::-1]
                        for k in range(n):
                            p, q = cc[k], cc[(k + 1) % n]; d = q - p; l = np.hypot(*d) or 1; nn = (d[1] / l, 0, -d[0] / l); b = len(P)
                            P += [(x + p[0], -deep / size, p[1]), (x + q[0], -deep / size, q[1]), (x + q[0], 0, q[1]), (x + p[0], 0, p[1])]; N += [nn] * 4; I += [(b, b + 2, b + 1), (b, b + 3, b + 2)]
        x += w + space
    P = np.array(P, float) * size; w = (x - space) * size
    if mid: P[:, 0] -= w / 2
    return P, np.array(I), np.array(N, float), w
