"""Every giver remade young, and nobody: the heads the creator is cut from.

Why: a heir of eighteen who takes the nose of a man of sixty gets the bone, not the years. So each giver is made again at 25 from the same
face file (tools/people/cast/<name>.py), without what age does to a face: no head-age shapes, no bags under the eyes, lids that don't hang,
no laugh lines, no double chin, corners that droop half as much, cheeks half as hollow. Bone, nose, mouth, eyes and ears stay who they are.
Research: docs/HEIR-CREATOR.md (what age does to a face: docs/research/PEOPLE-LOOK.md). Our own people themselves are not touched.

NOBODY is the average of all givers of one sex (nobody-f, nobody-m) or of all (nobody): the head and body the made people share, and the
head nobody's skin is painted on (skins.sh).

  python tools/creator/twins.py <template-bare.npz> <dumps> <work> all | <giver number or nobody...>      (numpy, scipy, bpy: the same as tools/people)
Run it again whenever a face file has changed, then parts.py."""
import sys; sys.dont_write_bytecode = True
import copy, time
from kit import *
CAST = cast()
import faces, person as maker
faces.FACES.update({k: p.FACE for k, p in CAST.items()})
YOUNG = 25
GONE = ('head-age-incr', 'eye-bag-incr', 'eye-bag-height-incr', 'eye-bag-height-decr', 'neck-double-incr', 'laugh-lines-in', 'jaw-drop-incr')      # the years: none of it
HALF = ('eyefold-down', 'eyefold-angle-down', 'corner1-down', 'corner2-down', 'cheek-volume-decr', 'cheek-inner-decr', 'nose-point-down', 'temple-decr')    # partly bone, partly years
NOBODY = {'nobody-f': 'f', 'nobody-m': 'm', 'nobody': 'fm'}
BODY = {'f': 'dara-wren', 'm': 'oren-clay', 'fm': 'dara-wren'}      # whose size, bones and coarse body the work stands on. Only a place to stand: onebody.py makes any body of it


def young(f):
    f = copy.deepcopy(f); f['age'] = min(YOUNG, f['age']); f['own'] = {k: 0 if any(g in k for g in GONE) else w * .5 if any(h in k for h in HALF) else w for k, w in f['own'].items()}; return f


def face(b, g):
    """the young twin's face in the base's own points"""
    who = dict((a, n) for a, n, _ in GIVERS).get(g, g)
    if who == 'lisuna': return faces.lisuna(b)          # she is young: as she is
    if g in ASIS: return faces.make(b, who)
    keep = faces.FACES[who]; faces.FACES[who] = young(keep); V = faces.make(b, who); faces.FACES[who] = keep; return V


def average(b, sexes):
    """nobody: the mean of the twins' faces, each first brought to one size and place"""
    q = np.unique(b.quads('body')[0]); q = q[b.V[q, 1] > 6.4]; Vs = [face(b, g) for g, n, s in GIVERS[:MEAN] if s in sexes and (n in CAST or n == 'lisuna')]      # somebody whose face file is not in this checkout is left out: this head only carries nobody's skin, parts.bin keeps its own mean
    M = b.V
    for _ in range(3): M = np.mean([faces.align(V, M, q) for V in Vs], 0)
    return M


def build(tpl, dumps, out, g):
    t0 = time.time(); b = Base(); V = average(b, NOBODY[g]) if g in NOBODY else face(b, g); who = dict((a, n) for a, n, _ in GIVERS).get(g); d = BODY[NOBODY[g]] if g in NOBODY else 'dara-wren' if who == 'lisuna' else who if os.path.exists(f'{dumps}/{who}.json') else BODY[dict((a, q) for a, _, q in GIVERS)[g]]
    make, faces.FACES['@'] = faces.make, dict(sex=.5); faces.make = lambda *_: V
    own = getattr(CAST.get(who), 'face', None) if g in HAND else None          # nose, lids, lips and bones as they were finished by hand: without it a sculpted person gave away the face they had before
    if own: faces.CAST['@'] = type('Hand', (), dict(face=staticmethod(own))); faces.FACES['@']['size'] = faces.FACES[who].get('size', 1.)      # that hand counts in millimetres: on a head of another size it lands beside the nose
    keep = maker.Body.wrists; state = {}
    def uncut(s): state.update(P0=s.P.copy(), I0=s.I.copy(), W0=s.W.copy(), UV0=s.UV.copy(), F0=s.F.copy(), part0=s.part.copy()); keep(s)
    arms = maker.Body.arms
    def coarse(s, W): Q = arms(s, W); state.update(raw=W.copy(), coarse=Q.copy()); return Q
    maker.Body.wrists, maker.Body.arms = uncut, coarse
    try: p = maker.Body(tpl, f'{dumps}/{d}.json', '@')
    finally: faces.make, maker.Body.wrists, maker.Body.arms = make, keep, arms; faces.CAST.pop('@', None)
    t1 = time.time()
    if g in NOBODY: p.light()
    np.savez_compressed(f'{out}/{g}.npz', P=p.P, N=p.N, I=p.I, UV=p.UV, W=p.W, F=p.F, part=p.part, **(dict(ao=p.ao, cone=p.cone) if g in NOBODY else {}), eyes=p.eyes, nh=p.nh, O=p.O, K=p.K, ring=p.ring, cut=p.cut, seam=p.W0[p.t['hv'] >= 0], skull=p.skull(), names=p.t['names'], size=p.size, D=json.dumps(p.J['D']), body=d, **state, **{f'x_{k}_{q}': v for k, x in zip(('teeth', 'tongue'), p.x) for q, v in x.items()})
    if own and hasattr(CAST[who], 'last'): import last as outline; outline.main(who, [(f'{out}/{g}.npz', f'{out}/{g}.npz')])          # and the last hand on skull, cheeks and jaw (tools/people/last.py): without it Halen's part had a jaw 9 mm beside his own
    print(g, 'made in %.0f s, light %.0f s' % (t1 - t0, time.time() - t1), 'points', len(p.P), flush=True)


if __name__ == '__main__':
    tpl, dumps, out, *who = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    for g in ([a for a, _, _ in GIVERS] + list(NOBODY) if who == ['all'] else who): build(tpl, dumps, out, g)
