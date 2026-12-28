"""Black bar moustache: a moustache and nothing else, straight and flat as a bar, clipped along the edge of the upper lip so the lip shows, combed to both sides, its ends just past the corners of the
mouth and never hanging below them.
Made for Battista, the Genoese pilot of the company (docs/research/CREW.md): near black, a man who shaves the rest every third day and this never. Fits any man. Ten to fourteen millimetres long, a
hair's breadth of bare skin under the nose, thinner in the groove in the middle. Not a brush: the hairs lie along the lip, over one another, and the outline is made by their ends.
Made with round-beard.py's kit; worn like it, as a file of its own (BEARD, kind 'bar') or inside the hair's file (beard=dict(style='black-bar-moustache')). The rest of his face is stubble painted
on the skin (tools/people/beards.py, long .0025, with part='jaw' for all but the lip).
long: millimetres; top: how high it stands under the nose, metres on the shared head; past: how far its ends reach from the middle of the mouth, metres (the corner is at .0262); drop: how much lower than the
middle its ends lie, metres; full, grey, look as in round-beard.py"""
import importlib.util, os
import numpy as np
_f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'round-beard.py'); _s = importlib.util.spec_from_file_location('kit_round_beard_bar', _f); R = importlib.util.module_from_spec(_s); _s.loader.exec_module(R)
from drape import S, unit, dot, mix
KINDS = dict(bar=dict(most=15., least=9.)); SET = dict(bar=dict(cards=760, crows=3, wires=1050, wrows=3, width=.0027, wild=.13, off=(.0005, .0026), wave=(.0006, .014)))
LOOK = dict(root=[.0070, .0050, .0040], tip=[.0145, .0095, .0068], cord=[.24, .225, .20], sheen=[.62, .58, .55]); LONG = 12.
LIP = lambda ax: np.interp(ax, [0, .004, .010, .018, .0255], [1.4497, 1.4507, 1.4488, 1.4450, 1.4402])      # the upper edge of the upper lip on the head all faces are made on


def shape(top=1.4606, past=.0318, drop=.0085):
    """the zone it grows from, the scissors round it, and the way its hairs were combed"""
    roof = lambda ax: np.interp(ax, [0, .010, .018, .026, .034], [top, top + .0004, top - .0018, top - .0062, top - .0125])
    def zone(q): x, y, z = q.T; ax = np.abs(x) + R.wob(q, .0032, 3) * .0006; return (S(.0000, .0010, y - LIP(ax)) * (1 - S(-.0036, .0010, y - roof(ax))) * (1 - S(.0205, .0280, ax)) * (z > .03) * (1 - .22 * np.exp(-(ax / .0022) ** 2) * S(LIP(ax) + .002, LIP(ax) + .006, y))).clip(0, 1)
    def edge(at, x, L):
        ax, y, z = np.abs(at[..., 0]), at[..., 1], at[..., 2]; low = np.where(ax < .0262, LIP(ax) - .0006, 1.4402 - .0006 - (ax - .0262) * .20); return np.minimum(y - low + np.where((L * 1e6) % 1. < .16, .0021 * ((L * 1e7) % 1.), 0)[:, None], (past - ax) * 1.) + 0 * z      # one hair in six was missed and lies a little over the lip
    def field(P, q, at, nn, kind, r, M, L, wild, off):
        """combed: out from the middle along the lip, each a little lower than where it began, close to the skin and over the ones beside it"""
        K = P.K; n = len(q); x, y, z = at.T; ax = np.abs(x); sg = np.where(np.abs(x) < .0016, r.choice([-1., 1.], n), np.where(x < 0, -1., 1.)); lat = mix(.16, 1., S(.0005, .0085, ax)); sg = sg * lat; fall = .95 * (1 - lat);      # in the middle they fall, only from there outward are they combed aside, so the two halves meet
        goal = mix(1.4530, 1.4530 - drop, S(.004, past, ax)); X, N, tree = P.wall; c = [q - nn * .0005 * K]; ds = (L / (M - 1))[:, None]; tilt = r.normal(0, wild, n) - .22 - .30 * np.exp(-(ax / .006) ** 2) - np.clip((y - goal) * 26, -.2, .30)
        v = unit(np.stack([sg, tilt - .20 - fall, 0 * x], 1)); v = unit(v - nn * dot(v, nn) * .9 + nn * r.uniform(.22, .55, n)[:, None])
        for i in range(1, M):
            s = i / (M - 1); p = c[-1]; d, j = tree.query(p); m = N[j]; g = np.stack([sg, tilt - fall - .55 * S(.014, .030, np.abs(p[:, 0])) * (1 - .7 * s) + .10 * s, 0 * x], 1); g = unit(g - m * dot(g, m)) - m * .10 * s; v = unit(mix(v, g, .22)); e = p + v * ds; d, j = tree.query(e); h = dot(e - X[j], N[j])[:, 0]; need = off * np.minimum(1, 3 * s) * (1 - .35 * s); c.append(e + N[j] * np.where(d < .02 * K, np.clip(need - h, 0, .004 * K), 0)[:, None])
        return np.stack(c, 1)
    return dict(zone=zone, edge=edge, field=field, trim=(.72, 1.06))


def _opts(opt): return {k: opt.pop(k) for k in ('top', 'past', 'drop') if k in opt}


def grow(P, look={}, kind='bar', long=LONG, grey=.004, seed=271, **opt): R.grow(P, look, kind, long=(long,) * 6, grey=grey, spots=1., gather=0., seed=seed, kinds=KINDS, set_=SET, base=LOOK, **{**shape(**_opts(opt)), **opt})


def attach(P, b): b = dict(b); s = _opts(b); L = b.pop('long', LONG); R.attach(P, {**dict(kind='bar', long=(L,) * 6, grey=.004, spots=1., gather=0., share=1., seed=271), **b}, base=LOOK, kinds=KINDS, set_=SET, **shape(**s))


picture = R.picture
