"""Who each of them is, as a face: the shape of every head in Jessie's cast, made from the public-domain base (tools/leads/base).

Why: Jessie, 24 Dec 2026: "Everybody should be a main character in their own way." The game's own heads come from a few sliders and
the skull is stretched to fit them, so faces were broad, flat-topped and alike. Here each head keeps natural proportions and is
shaped from Jessie's own words for them (game/characters/cast.json, the briefs, the board in docs/concepts/ralena-memory).

A face is: a mix of the base's grown heads (woman or man, young or old), then its own features. Ralena starts from Lisuna's own
fitted head, because Lisuna has her mother's face (Game Bible: "Every time, she gets her mother's face")."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
from leadkit import *

T_CACHE = {}


def t(name):
    if name not in T_CACHE: T_CACHE[name] = target(BASE + 'shape/' + name + '.target.gz')
    return T_CACHE[name]


def add(V, name, w):
    """one feature by weight; 'x/name' for a middle feature, 'x/*name' for the left and the right one"""
    if abs(w) < 1e-4: return
    g, n = name.split('/')
    for q in ([g + '/l-' + n[1:], g + '/r-' + n[1:]] if n[0] == '*' else [name]): i, d = t(q); V[i] += d * w


def macro(V, eth, sex, age):
    """the base's grown heads: eth = shares of its three measured groups, sex 0 woman to 1 man, age in years (25 to 90 on its scale)"""
    a = min(1., max(0., (age - 25) / 65)); s = sum(eth.values())
    for e, w in eth.items():
        for g, k in (('female', 1 - sex), ('male', sex)):
            for y, m in (('young', 1 - a), ('old', a)):
                if w * k * m > 1e-3: add(V, f'macrodetails/{e}-{g}-{y}', w / s * k * m)
    for g, k in (('female', 1 - sex), ('male', sex)):
        for y, m in (('young', 1 - a), ('old', a)):
            if k * m > 1e-3: add(V, f'macrodetails/universal-{g}-{y}-averagemuscle-averageweight', k * m)


def lisuna(b):
    """her fitted head back in the base's own units and place"""
    z = np.load(HERE + '/../leads/lisuna/head-fit.npz'); V = z['V'].astype(float) / float(z['scale']); return V


def align(V, R, idx):
    """V turned about nothing, only moved and sized, so its points idx lie on R's"""
    a, c = V[idx].mean(0), R[idx].mean(0); s = np.sqrt(((R[idx] - c) ** 2).sum() / ((V[idx] - a) ** 2).sum()); return (V - a) * s + c


E = 'caucasian'; A = 'african'; S = 'asian'
# Each person: eth, sex, age, own features (weights of the base's own shapes), and "of": a share of Lisuna's head for her mother.
FACES = {
    # Keeper of names, 50: Jessie's board: long oval face, high broad cheekbones, straight nose with a soft tip, heavy straight brows,
    # deep-set eyes, full lower lip, firm chin. Thirty years on: hollower cheeks, heavier lids, lines from nose to mouth. Her daughter's
    # face first: broad cheeks, a soft nose with real width at the wings, full lips.
    # Jessie, 24 Dec 2026: "Ralena is supposed to be old": the shape is that of a woman of seventy, with her daughter's bones under it.
    'mira-vale': dict(eth={E: .50, A: .50}, sex=.04, age=70, of=.60, own={
        'head/head-oval': .20, 'cheek/*cheek-bones-incr': .65, 'cheek/*cheek-volume-decr': .16, 'cheek/*cheek-inner-decr': .15, 'chin/chin-prominent-incr': .10, 'chin/chin-height-incr': .06, 'chin/chin-width-decr': .10,
        'eyes/*eye-eyefold-down': .46, 'eyes/*eye-bag-incr': .40, 'eyes/*eye-scale-incr': .22, 'eyes/*eye-corner2-down': .06, 'mouth/mouth-laugh-lines-in': .55, 'mouth/mouth-upperlip-volume-incr': .08, 'mouth/mouth-lowerlip-volume-incr': .20, 'mouth/mouth-angles-up': .22, 'mouth/mouth-scale-horiz-incr': .08,
        'nose/nose-scale-vert-incr': .08, 'nose/nose-width3-incr': .10, 'nose/nose-point-width-incr': .12}),
    # "Medium height, strong singer's chest, hair in two braids": a round open face that is always near a smile: full cheeks, wide full mouth,
    # wide-set eyes, a short broad nose.
    'asha-wren': dict(eth={E: .50, A: .50}, sex=.0, age=30, own={
        'head/head-round': .22, 'head/head-oval': .15, 'cheek/*cheek-volume-incr': .10, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-trans-up': .25, 'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-upperlip-volume-incr': .05, 'mouth/mouth-lowerlip-volume-incr': .12,
        'mouth/mouth-dimples-in': .45, 'mouth/mouth-angles-up': .55, 'nose/nose-scale-vert-decr': .10, 'nose/nose-point-up': .12, 'eyes/*eye-scale-incr': .60, 'eyes/*eye-trans-out': .12, 'eyes/*eye-corner2-up': .20, 'chin/chin-width-decr': .38, 'chin/chin-prominent-incr': .15}),
    # "Wiry, short hair, sea-roughened skin, always looking at the water": a long narrow face, all bone: high cheekbones over hollows, a long nose with
    # a bump, a straight thin mouth, eyes narrowed by glare.
    'dara-wren': dict(eth={E: .50, A: .50}, sex=.14, age=37, own={
        'head/head-rectangular': .22, 'head/head-diamond': .30, 'head/head-fat-decr': .35, 'cheek/*cheek-volume-decr': .55, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-inner-decr': .35, 'nose/nose-scale-vert-incr': .22, 'nose/nose-hump-incr': .26, 'nose/nose-width2-decr': .10,
        'mouth/mouth-scale-horiz-incr': .14, 'mouth/mouth-upperlip-volume-decr': .06, 'mouth/mouth-laugh-lines-in': .22, 'eyes/*eye-height2-decr': .35, 'eyes/*eye-eyefold-down': .30, 'eyes/*eye-corner2-down': .15, 'chin/chin-prominent-incr': .22, 'chin/chin-bones-incr': .25, 'chin/chin-width-decr': .12}),
    # "Big, soft-spoken, heavy shoulders, beard": a broad square head on a thick neck, a wide soft nose, heavy brow, and kind eyes that turn down outside.
    'oren-clay': dict(eth={E: .46, A: .54}, sex=1., age=36, own={
        'head/head-square': .28, 'head/head-fat-incr': .22, 'head/head-scale-horiz-incr': .12, 'cheek/*cheek-volume-incr': .25, 'nose/nose-scale-horiz-incr': .08, 'nose/nose-width2-incr': .12, 'nose/nose-point-width-incr': .20, 'nose/nose-point-down': .10, 'nose/nose-volume-incr': .25, 'eyes/*eye-corner2-down': .45, 'eyes/*eye-bag-incr': .20,
        'eyes/*eye-eyefold-down': .25, 'eyebrows/eyebrows-trans-forward': .30, 'mouth/mouth-lowerlip-volume-incr': .25, 'mouth/mouth-scale-horiz-incr': .10, 'chin/chin-width-incr': .25, 'neck/measure-neck-circ-incr': .20}),
    # "Lean fighter's build, close-cropped hair, a healed split lip": a hard wedge of a face, cheekbones, a nose that has been broken, narrow steady eyes.
    'ivo-reed': dict(eth={E: .50, A: .50}, sex=1., age=31, own={
        'head/head-invertedtriangular': .22, 'head/head-fat-decr': .30, 'cheek/*cheek-bones-incr': .50, 'cheek/*cheek-volume-decr': .50, 'cheek/*cheek-inner-decr': .30, 'nose/nose-hump-incr': .35, 'nose/nose-width1-incr': .20, 'nose/nose-scale-vert-incr': .10, 'eyes/*eye-height2-decr': .28, 'eyes/*eye-eyefold-angle-down': .20, 'eyes/*eye-corner2-up': .18,
        'eyebrows/eyebrows-trans-down': .25, 'eyebrows/eyebrows-trans-forward': .20, 'mouth/mouth-upperlip-volume-incr': .10, 'mouth/mouth-lowerlip-volume-incr': .15, 'chin/chin-bones-incr': .30, 'chin/chin-prominent-incr': .18, 'chin/chin-jaw-drop-incr': .15}),
}


def make(b, who):
    f = FACES[who]; V = b.V.copy(); macro(V, f['eth'], f['sex'], f['age'])
    if f.get('of'):
        L = lisuna(b); face = np.unique(b.quads('body')[0]); face = face[(b.V[face, 1] > 6.4)]; L = align(L, V, face); w = f['of']
        if f['age'] > 30:   # her daughter's head grown older the same way everyone's is
            old, yng = b.V.copy(), b.V.copy(); macro(old, f['eth'], f['sex'], f['age']); macro(yng, f['eth'], f['sex'], 22); L = L + (old - yng)
        V = V * (1 - w) + L * w
    for k, w in f['own'].items(): add(V, k, w)
    return V
