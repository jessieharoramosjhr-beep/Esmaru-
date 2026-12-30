"""The legs of a pair of hose go with the legs under them: below the crotch every point of the cloth takes the weights of the skin it lies on.
Why: a set that was refitted (refit.py) may bring weights for its trouser legs that were found for cloth that hangs. The raider's had a tenth of the pelvis in them below the knee: as soon as
he ran or knelt the cloth stayed behind, his bare shin stood outside it and the hem stuck up at the ankle (work sheet 80, 29 Dec 2026; "they either have to like fit, be baggy, or be tight, but never going through").
Which sets need it: python3 tools/wear/onlegs.py --check      lists every part of every set that hangs on more than shin and foot below the knee and is no skirt or cloak
Mend one:           python3 tools/wear/onlegs.py arkaitz-day@raider hose
Then count its version up in game/characters/wear/sets.json ("v"), or whoever has played before keeps the old file.
Only the joints and weights of that part change (bytes 28 to 35 of a point, tools/wear/README.md); shape, folds and hidden skin stay. Doing it twice changes nothing."""
import glob, json, os, sys
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/characters/')
FULL, NONE = .62, .76                                                     # as skin below, as it was above; between them a little of each. Shares of a body 1.75 m tall
HANGS = ('skirt', 'tunic', 'cloak', 'wrap', 'cloth', 'dress', 'over')

def load(name):
    f = ROOT + 'wear/' + name; J = json.load(open(f + '.json')); B = np.fromfile(f + '.bin', dtype=np.uint8); n = J['n']; P = B[J['blocks']['points'][0]:][:n * 40].reshape(n, 40)
    near = B[J['blocks']['near'][0]:][:J['blocks']['near'][1]].view('<u2'); far = B[J['blocks']['far'][0]:][:J['blocks']['far'][1]].view('<u2'); return f, J, B, P, near, far

def points(J, near, far, part):
    k = [p['name'] for p in J['parts']].index(part); ids = []
    for g in J['groups']:
        if g['part'] == k: ids += [near[g['near'][0]:sum(g['near'])], far[g['far'][0]:sum(g['far'])]]
    return np.unique(np.concatenate(ids)) if ids else np.zeros(0, int)

def dense(P, m=56):
    W = np.zeros((len(P), m)); np.add.at(W, (np.arange(len(P))[:, None], P[:, :4].astype(int)), P[:, 4:8].astype(float) / 255); return W

def check():
    bad = 0
    for q in sorted(glob.glob(ROOT + 'wear/*.json')):
        name = os.path.basename(q)[:-5]; J = json.load(open(q))
        if 'blocks' not in J or 'parts' not in J: continue
        f, J, B, P, near, far = load(name); X = P[:, :12].copy().view('<f4')
        for p in J['parts']:
            if p['name'] in HANGS: continue
            i = points(J, near, far, p['name']); i = i[(X[i, 1] > .20) & (X[i, 1] < .40)] if len(i) else i
            if len(i) < 20: continue
            W = dense(P[i, 28:36]); s = 1 - W[:, [7, 8, 9, 10, 22, 23, 24, 25, 28, 29, 30, 31]].sum(1)
            if (s > .03).mean() > .05: bad += 1; print('%s %s: %d of %d points between ankle and knee hang on more than the leg, at most %.0f %%' % (name, p['name'], (s > .03).sum(), len(i), s.max() * 100))
    print(bad and 'mend them' or 'every trouser leg goes with its leg'); return bad

def mend(name, part):
    f, J, B, P, near, far = load(name); X = P[:, :12].copy().view('<f4'); i = points(J, near, far, part); who = J['who']; S = json.load(open(ROOT + 'people/' + who + '.json')); K = np.fromfile(ROOT + 'people/' + who + '.bin', dtype=np.uint8); o, l = S['blocks']['skin']; K = K[o:o + l].reshape(-1, 48)
    KX = K[:, :12].copy().view('<f4'); KW = dense(K[:, 20:28]); tall = (KX[:, 1].max() - KX[:, 1].min()) / 1.75; i = i[X[i, 1] < NONE * tall]; W = dense(P[i, 28:36]); N = W.copy()
    leg = KW[:, [7, 8, 9, 10, 22, 23, 24, 25]].sum(1) > .5
    for side in (-1, 1):
        a = np.where(X[i, 0] * side > 0)[0]; k = np.where(leg & (KX[:, 0] * side > 0) & (KX[:, 1] < NONE * tall + .06))[0]
        for c in range(0, len(a), 512):
            q = a[c:c + 512]; d = np.sqrt(((X[i[q]][:, None] - KX[k][None]) ** 2).sum(2)); t = np.argsort(d, 1)[:, :14]; r = np.take_along_axis(d, t, 1); g = 1 / (r + .004) ** 2; g /= g.sum(1, keepdims=True); N[q] = (g[:, :, None] * KW[k[t]]).sum(1)
    y = X[i, 1] / tall; b = np.clip((NONE - y) / (NONE - FULL), 0, 1); b = (b * b * (3 - 2 * b))[:, None]; N = W * (1 - b) + N * b
    j = np.argsort(-N, 1)[:, :4]; w = np.take_along_axis(N, j, 1); w = w / w.sum(1, keepdims=True) * 255; v = np.floor(w).astype(int); rest = 255 - v.sum(1)
    for a in range(len(v)):
        for c in np.argsort(-(w[a] - v[a]))[:rest[a]]: v[a, c] += 1
    j = np.where(v > 0, j, 0); was = P[i, 28:36].copy(); P[i, 28:32] = j; P[i, 32:36] = v; B.tofile(f + '.bin'); print('%s %s: %d points, %d changed' % (name, part, len(i), (was != P[i, 28:36]).any(1).sum()))

if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == '--check': sys.exit(1 if check() else 0)
    if len(sys.argv) != 3: sys.exit(__doc__)
    mend(sys.argv[1], sys.argv[2])
