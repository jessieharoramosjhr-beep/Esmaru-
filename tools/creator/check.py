"""Looks after what the givers' tools made, before the game does. Fails loudly, with numbers.

  python tools/creator/check.py [<work folder>]           (numpy only; with the work folder also the twins themselves)
1  the files: every block lies inside parts.bin, no number out of range, the mark is the files' own mark
2  no name of anybody in anything the creator added (json, bin, file names). The hairstyles keep the addresses their files have; those are never shown
3  one picture layout for all (it comes from the shared head), seams closed: points at one place have one place in every head, to .01 mm
4  nine parts: cores that nobody else touches, never more than one whole part together, nothing at the neck
5  parts laid on other people's heads: how the picked part keeps its shape, folds, size, turn
6  no lid inside its eyeball
7  how far people stand apart, and the twins from the people they come from
8  pictures, brows, beards: everyone has theirs, brow hairs stand on the skin, beards on the face
9  the size of each file"""
import sys; sys.dont_write_bytecode = True
from kit import *
TY = {'i16': '<i2', 'u16': '<u2', 'f32': '<f4', 'u8': 'u1', 'i8': 'i1', 'u32': '<u4'}; BAD = []
def say(ok, *t): print('  ' if ok else '! ', *t); BAD.append(' '.join(map(str, t))) if not ok else None


def load(folder=OUT):
    J = json.load(open(folder + 'parts.json')); raw = open(folder + 'parts.bin', 'rb').read(); B = {}
    for k, (at, n, ty) in J['blocks'].items(): d = np.dtype(TY[ty]); assert at + n * d.itemsize <= len(raw), k; B[k] = np.frombuffer(raw, d, n, at)
    B['mean'] = B['mean'].reshape(-1, 3) * J['unit']; B['heads'] = B['mean'] + B['heads'].reshape(len(J['givers']), -1, 3) * J['unit']; B['masks'] = B['masks'].reshape(9, -1) / 255.; B['tri'] = B['tri'].astype(int).reshape(-1, 3); B['check'] = B['check'].reshape(len(J['check']), -1, 3) * J['unit']; return J, B


def lay(P, X, w, part):
    """a giver's part on the head P: best turn, size and place over the part's rim, then its weights (the rule of rule4.py)"""
    f, s, a = sim(X, P, (np.exp(-((w - .35) / .25) ** 2) * (w > .01) * (part == 0)) + 1e-9 * (part == 0)); return P + (f(X) - P) * w[:, None], s, a, f


def main(wk=None):
    J, B = load(); M, H, W, part, T = B['mean'], B['heads'], dict(zip(J['regions'], B['masks'])), B['part'], B['tri']; ids = [g['id'] for g in J['givers']]; print('1 files'); m = Mesh(M, T); say(len(ids) == len(H) and len(M) == J['nh'], len(ids), 'givers', sum(g['sex'] == 'f' for g in J['givers']), 'women', sum(g['sex'] == 'm' for g in J['givers']), 'men'); say(np.isfinite(H).all() and np.abs(H).max() < .4, 'places within reach, furthest %.3f m' % np.abs(H).max()); say(B['hr_ptr'].sum() == len(B['hr_ind']) == len(B['hr_w']), 'the stretch table', len(B['hr_ind'])); w = np.add.reduceat(B['hr_w'] / 32767., np.r_[0, np.cumsum(B['hr_ptr'].astype(int))[:-1]]); say(np.abs(w - 1).max() < 6e-4, 'its rows add up to 1 within %.5f' % np.abs(w - 1).max())
    print('2 names'); names = {n for _, n, _ in GIVERS} | set(WAIT) | set(SAME) | set(cast()) | {'toma', 'willa', 'soren', 'oswin', 'ralena', 'mira', 'asha', 'dara', 'oren', 'ivo', 'lina', 'mateo', 'alvaro', 'lisuna'}; K = {k: v for k, v in J.items() if k != 'styles'}; txt = json.dumps(K).lower(); fs = [os.path.basename(f) for f in glob.glob(OUT + '*')]; import re as _r
    hit = [n for n in names if _r.search(r'\b%s\b' % n, txt + ' ' + ' '.join(fs).lower().replace('.', ' ').replace('-', ' '))]; say(not hit, 'no name in parts.json or a file name', hit or ''); say(all(set(s) <= {'file', 'root', 'ref', 'nape'} for s in J['styles'].values()), 'styles:', len(J['styles']), 'with roots', sum(s['root'] is not None for s in J['styles'].values()))
    print('3 seams'); gap = max(np.abs(h[B['twin'].astype(int)] - h).max() for h in H) * 1000; say(gap < .045, 'points at one place differ by at most %.4f mm (one step is %.2f)' % (gap, J['unit'] * 1000))
    print('4 masks'); A = np.stack(list(W.values())); say(A.sum(0).max() < 1.02, 'most together %.3f' % A.sum(0).max()); low = M[:, 1] < M[part == 0, 1].min() + .012
    for i, (k, w) in enumerate(W.items()): core = w > .995; o = np.delete(A, i, 0).max(0)[core].max(); say(core.sum() > 60 and o < .01, '%-9s own points %5d, others there at most %.3f, all of it %5d' % (k, core.sum(), o, (w > .01).sum()))
    print('5 laid on'); base = {i: m.folds(h) for i, h in enumerate(H)}; R = {k: [] for k in W}; s0 = part == 0
    for a in range(len(H)):
        for c in range(len(H)):
            if a == c: continue
            for k, w in W.items(): P, s, t, f = lay(H[a], H[c], w, part); core = w > .995; new = int((m.folds(P) & ~base[a] & ~base[c]).sum()); R[k].append((s, t, new, max(rms(H[c][q], P[q]) for q in ([core & (M[:, 0] > 0), core & (M[:, 0] < 0)] if k in ('eyes', 'ears', 'brows', 'cheeks', 'jaw') else [core]))))
    for k, v in R.items(): v = np.array(v); say(np.percentile(v[:, 2], 95) <= 12, '%-9s size %.2f to %.2f, turned at most %4.1f, new folds mean %.2f worst %d, shape kept within %.3f mm' % (k, v[:, 0].min(), v[:, 0].max(), v[:, 1].max(), v[:, 2].mean(), v[:, 2].max(), v[:, 3].max()))
    rng = np.random.default_rng(5); F = []; D = []; near = lambda P: min((rms(P[B['check_ix']], q), c['id']) for q, c in zip(B['check'], J['check']))
    for _ in range(120):
        q = rng.choice(len(H), 4, replace=False); g = rng.dirichlet(np.ones(4) * 3); P = sum(x * H[i] for x, i in zip(g, q)); pick = {k: int(rng.integers(len(H))) for k in W}
        for k in J['order']: P = lay(P, H[pick[k]], W[k], part)[0]
        F.append(int((m.folds(P) & ~np.any([base[i] for i in {*q, *pick.values()}], 0)).sum())); D.append(near(P)[0])
    say(np.percentile(F, 95) <= 12, '120 faces of nine random parts: new folds mean %.1f, 95 in 100 under %d, worst %d; nearest person mean %.2f least %.2f mm (before the rule)' % (np.mean(F), np.percentile(F, 95), max(F), np.mean(D), min(D)))
    print('   folds at home', {i: int(b.sum()) for i, b in zip(ids, base.values())})
    print('6 eyes'); ball = lambda h, e: np.min([np.linalg.norm(h - k[:3], axis=1) - k[3] for k in np.array(e)], 0)[s0] * 1000; d = np.array([ball(h, g['eyes']) for g, h in zip(J['givers'], H)]); home = np.median(d, 0)      # the shared head's lids are tucked in behind their edge, round the ball: those points lie inside it in everybody
    for g, q in zip(ids, d): new = (q < -.1) & (home > -.05); lip = np.abs(home) < .4; say(not new.any(), '%s lid points gone into the ball %d, the edge lies on it within %.2f mm (all heads %.2f)' % (g, new.sum(), np.abs(q[lip]).max(), np.abs(home[lip]).max()))
    worst = []
    for a in range(len(H)):
        for c in range(len(H)):
            if a == c: continue
            P, sz, t, f = lay(H[a], H[c], W['eyes'], part); e = np.array(J['givers'][c]['eyes']); q = ball(P, np.c_[f(e[:, :3]), e[:, 3] * sz]); worst.append(int(((q < -.1) & (home > -.05)).sum()))
    say(max(worst) == 0, 'eyes on other heads, the balls brought along: lid points gone in, worst', max(worst))
    print('7 apart'); Q = B['check']; cid = [c['id'] for c in J['check']]; who = [i.split('-')[0] for i in cid]; o = sorted((rms(Q[i], Q[j]), cid[i], cid[j]) for i in range(len(Q)) for j in range(i) if who[i] != who[j]); print('   people: mean %.2f mm, nearest' % np.mean([x[0] for x in o]), [(round(x[0], 2), x[1], x[2]) for x in o[:5]]); print('   from their twin', {cid[i]: round(rms(Q[i], Q[cid.index(who[i])]), 2) for i in range(len(Q)) if '-' in cid[i]})
    print('8 pictures, brows, beards'); from PIL import Image; box = J.get('browBox'); lack = {k: [g for g in ids if not os.path.exists(OUT + g + k)] for k in ('-fine.jpg', '-bend.jpg', '-brow.jpg', '-brow.bin')}; say(not any(lack.values()), 'every giver has creases, slopes, painted brow, brow hairs', {k: v for k, v in lack.items() if v} or ''); say(box is not None, 'box of the painted brow', box); say(all(s['root'] for s in J['styles'].values()), 'every hairstyle has its roots', [k for k, s in J['styles'].items() if not s['root']] or '')
    for f, n in ((f, 512 if 'hold' in f else 1024) for f in fs if f.endswith(('.jpg', '.png')) and not f.endswith('-brow.jpg') and not f.startswith(('tiles', 'plate'))): sz = Image.open(OUT + f).size; sz == (n, n) or say(False, f, 'is', sz)
    for g in J['givers']:
        f = OUT + g['id'] + '-brow.bin'
        if not os.path.exists(f): continue
        q = g.get('brow') or {}; raw = open(f, 'rb').read(); ok = q and len(raw) == q['n'] * 16 + q['ni'] * 2; V = np.frombuffer(raw, np.dtype([('p', '<i2', 3), ('h', '<u2'), ('r', 'u1', 8)]), q.get('n', 0)); h = H[ids.index(g['id'])]; from scipy.spatial import cKDTree; d = cKDTree(h[s0]).query(V['p'] * J['unit'])[0] * 1000; say(ok and V['h'].max() < J['nh'] and (part[V['h']] == 0).all() and d.max() < 3.5 and not np.isin(V['h'], np.where(W['brows'] < .02)[0]).mean() > .08, '%s brow: %d hairs, furthest from a skin point %.1f mm, %.0f%% of the roots outside the brows part' % (g['id'], q.get('n', 0) // 8, d.max(), 100 * np.isin(V['h'], np.where(W['brows'] < .02)[0]).mean()))
    for b in J['beards']:
        if not b['file']: continue
        j = json.load(open(OUT + b['file'] + '.json')); raw = open(OUT + b['file'] + '.bin', 'rb').read(); X = B[b['ref']].reshape(-1, 3) * J['unit']; lo, hi = np.array(j['box']) - j['origin']; q = np.frombuffer(raw, np.dtype([('p', '<u2', 3), ('r', 'u1', 18)]), j['near'][0])['p'] / 65535. * (hi - lo) + lo; t = np.frombuffer(raw, '<u2', j['tie'][1], j['tie'][0]); d = np.linalg.norm(q - X[t[:len(q)]], axis=1) * 1000; say(j['tie'][1] == j['near'][0] + j['far'][0] and np.percentile(d, 50) < 16, 'beard %s: from its skin half within %.1f mm, furthest %.1f' % (b['id'], np.median(d), d.max()))
    print('9 size'); tot = 0
    for f in sorted(fs): n = os.path.getsize(OUT + f); tot += n; print('   %-24s %5d KB' % (f, n // 1024))
    print('   together', tot // 1024, 'KB'); print('PASSED' if not BAD else 'FAILED %d: ' % len(BAD) + ' | '.join(BAD)); return not BAD


if __name__ == '__main__': sys.exit(0 if main(*sys.argv[1:2]) else 1)
