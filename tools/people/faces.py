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


from cast import CAST
FACES = {k: p.FACE for k, p in CAST.items()}      # each person's own file: cast/<name>.py. eth, sex, age, own features (weights of the base's own shapes), and "of": a share of Lisuna's head


def make(b, who):
    f = FACES[who]; V = b.V.copy(); macro(V, f['eth'], f['sex'], f['age'])
    if f.get('of'):
        L = lisuna(b); face = np.unique(b.quads('body')[0]); face = face[(b.V[face, 1] > 6.4)]; L = align(L, V, face); w = f['of']
        if f['age'] > 30:   # her daughter's head grown older the same way everyone's is
            old, yng = b.V.copy(), b.V.copy(); macro(old, f['eth'], f['sex'], f['age']); macro(yng, f['eth'], f['sex'], 22); L = L + (old - yng)
        V = V * (1 - w) + L * w
    for k, w in f['own'].items(): add(V, k, w)
    return V
