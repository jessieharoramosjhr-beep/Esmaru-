"""Skins without a person on them: nobody's skin (a woman's and a man's), and for each giver only what their eyes, nose and mouth add to it.

Why: "different skin tones" (Jessie, 25 Dec 2026), any tone on any face. Whole skin pictures mixed by part look like a quilt, with stubble on
the ears. So there is one bare skin a sex, painted by the same painter as our people's (tools/people/skin.py) with nobody's brows, hair
roots, beard, scars or spots, and the skin tone is divided out of it: the game multiplies any tone back in. The pores of all these pictures
lie in the same places, so a giver's creases can be laid over it without doubling them.
Research: docs/HEIR-CREATOR.md; how a face ages and where it creases, docs/research/PEOPLE-LOOK.md. At 25 the lines are a tenth of what sun and
years make of them: seen when the light grazes, never drawn on.

  python tools/creator/bare.py <lisuna.npz> <work: twins.py's folder> s1 s2 basis years-s1 years-s2 all
s1, s2   work/<name>/: skin.png, skin-n.png, body.png as in tools/people; then parts/skin-, bend-, body-, hold-<name>
basis    work/basis.npz: one more painting, out of which the next two are put together without painting again
years-sN parts/years-sN.jpg: what a long life outdoors adds to the bare skin, for the heir's age and the player's own lines. R, G: slopes on top of
         bend-<name> (128 none), B: grey on the colour as in gNN-fine (128 none). The game lays it on by how old they are
gNN, all parts/gNN-fine.jpg, gNN-bend.jpg: round eyes, nose and mouth (their brows: brows.py)
skin, body: linear(picture) / linear(tone) / 2, kept as sRGB. hold: R the head's, G the body's: 255 where a colour is its own and no tone goes on"""
import sys; sys.dont_write_bytecode = True
import re, time
from kit import *
CAST = cast()
import lisuna_skin as K, skin as painter, faces, body as limbs
from skinmap import SIZE, PATCH
from PIL import Image
from scipy.ndimage import gaussian_filter as GF
S = smoothstep
TONE = np.array([140, 97, 68])                       # what the bases are painted in: a middle brown (hue 58 in Lab). Any tone replaces it
SEED = 2607                                          # nobody's: the same for all pictures here, so all pores fall together
# sun as at 25 outdoors; red and pores as skin differs between women and men a little (docs/research/PEOPLE-LOOK.md)
BASE = dict(s1=dict(sex='f', body='nobody-f', pores=.92, net=1.0, red=.50, lids=.80, ref=.35, sun=.45, lines=.05), s2=dict(sex='m', body='nobody-m', pores=1.15, net=1.08, red=.46, lids=.86, ref=.30, sun=.55, lines=.07))
GREY = np.array([.35, .5, .15])                      # a change of colour as one number
# eighty years outdoors. [S] women's lines come first at the outer corners of the eyes, men's on the forehead, and men's are deeper (PEOPLE-LOOK.md); [G] how much
OLD = dict(s1=(1.15, dict(brow=.85, eyes=1.10, mouth=1.10, neck=1.)), s2=(1.30, dict(brow=1.15, eyes=1., mouth=.85, neck=1.)))
LIPS = ([.150, .058, .047], [.205, .084, .066])      # on that tone; the game's own slider moves them
WHO = dict((g, n) for g, n, _ in GIVERS); SEX = dict((g, s) for g, _, s in GIVERS)


def own_lines(slug):
    """how this person's lines are shared out between brow, eyes and mouth, read from their own file"""
    f = CAST[slug].__file__ if slug in CAST else None; m = re.search(r'age_lines\(M, *([.\d]+)([^)]*)\)', open(f).read()) if f else None
    return {k: float(v) for k, v in re.findall(r'(brow|eyes|mouth|neck)=([.\d]+)', m.group(2))} if m else {}


def look(name, L0, share, keep, aside=None):
    """a painter's Look for nobody. keep: a dict that takes what the painter knows on the way"""
    L = type('L', (K.Look,), {}); L.seed, L.freckles, L.spread, L.tone, L.lips = SEED, 0., np.array([.31, .77, .52]), TONE / 255., LIPS; L.hair, L.root = [.02, .013, .010], [.02, .013, .010]
    for k in ('ref', 'pores', 'net', 'red', 'lids'): setattr(L, k, L0[k])
    L.brow = L0.get('brow', dict(thick=.9, n=700)); L.roots = lambda v, q, m, I, noise: np.zeros(len(q))
    def more(a):
        if aside: aside(a)
        M = painter.Marks(a, SEED + 1); M.ink = M.scar = None; painter.age_lines(M, L0['lines'], **share); painter.weather(M, L0['sun'], 0, .10); fr = S(-.05, .35, a['N'][:, 2]) * a['sk']; near = (1 - S(.0085, .011, a['dl'])) * a['sk']; inner = 1 - S(.0205, .0225, a['ax'])
        wet = (1 - S(.30, .75, a['out_e'])) * near; car = inner * near * (1 - S(.8, 2., a['out_e'])) * .7; own = np.where(a['sk'], np.maximum(wet, car), 1.); flat = lambda v: (lambda q: (q.__setitem__(a['m'], v), q)[1])(np.zeros((a['S'], a['S']), 'f4')); keep['hold'] = flat(own); keep['m'] = a['m']
        return M.c, M.H, M.R
    L.more = more; return L


def paint(work, out, name, L0, share, aside=None):
    """the head's pictures without brows on them (brows.py draws those)"""
    keep = {}; real = K.brow_hairs
    def none(ref, side, lk): lk = type('L', (lk,), {}); lk.brow = dict(thick=.9, n=700); real(ref, side, lk); e = K.Sheet(-.075, .075, 1.505, 1.555, 18); e.b = e.a; return e, 0, np.zeros((1, 2, 2))      # one drawn all the same, the same for everybody: chance goes on from one place, so all pores fall together
    K.brow_hairs = none
    try: L = look(name, L0, share, keep, aside); K.paint(np.load(work, allow_pickle=True), out, L, work)
    finally: K.brow_hairs = real
    m = keep['m'].copy(); h = keep['hold']
    for nm in ('teeth', 'tongue', 'lash'): a, b, c, d = PATCH[nm]; q = np.s_[int(SIZE - d):int(SIZE - b), int(a):int(c)]; h[q] = 1; m[q] = 1
    keep['hold'] = grow(h, m); return keep          # beyond their edges the painter lets the colours run on: the hold runs with them


def rgb(f): return lin(np.asarray(Image.open(f).convert('RGB')) / 255.)
def shrink(a, n): k = a.shape[0] // n; return a.reshape(n, k, n, k, -1).mean((1, 3))
def save(a, f, q): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1').squeeze()); im.save(OUT + f, quality=q, subsampling=0, optimize=True); print('  ', f, os.path.getsize(OUT + f) // 1024, 'KB')


def untone(c, hold): return srgb((c / (2 * lin(TONE / 255.) * (1 - hold) + hold)).clip(0, 1))


def base(work, wk, name):
    B = BASE[name]; out = f'{wk}/{name}'; keep = paint(work, out, name, B, {}); slug = '@' + name; painter.WHO[slug] = dict(tone=TONE, age=.12, sun=B['sun'], dust=.35, spots=0); faces.FACES[slug] = dict(sex=0. if B['sex'] == 'f' else 1.); limbs.main(f'{wk}/{B["body"]}.npz', slug, out)
    c = shrink(rgb(out + '/skin.png'), 1024); H = shrink(keep['hold'], 1024); b = rgb(out + '/body.png'); lin_ = b[..., 2] / b[..., 0].clip(1e-4); q = np.asarray(Image.open(out + '/body.png').convert('RGB')) / 255.; cloth = GF(S(.64, .72, q[..., 2] / q[..., 0].clip(.02)), .6)[..., None]
    save(untone(c, H), f'skin-{name}.jpg', 91); save(untone(b, cloth), f'body-{name}.jpg', 88); save(shrink(np.asarray(Image.open(out + '/skin-n.png').convert('RGB')) / 255., 1024), f'bend-{name}.jpg', 90)
    h = np.concatenate([shrink(H, 512), shrink(cloth, 512), np.zeros((512, 512, 1))], 2); Image.fromarray((h * 255 + .5).astype('u1')).save(OUT + f'hold-{name}.png', optimize=True); print('   hold', os.path.getsize(OUT + f'hold-{name}.png') // 1024, 'KB')
    p = OUT + 'parts.json'; J = json.load(open(p)); J['bases'][name] = dict(sex=B['sex'], tone=[round(float(v), 5) for v in lin(TONE / 255.)]); json.dump(J, open(p, 'w'), separators=(',', ':'))


def basis(work, wk):
    """one more painting, from which every giver's own skin and the years are put together: what a pore more adds (the same pores as in the bases, seen by
    painting them once twice as deep), and lines laid alone: a young face's at brow, eyes and mouth, an old woman's, an old man's"""
    B = BASE['s1']; got = {}
    def aside(a):
        flat = lambda v: grow((lambda q: (q.__setitem__(a['m'], v), q)[1])(np.zeros((a['S'], a['S']), 'f4')), a['m']); ppm = flat(a['ppm'])
        def lines(amount, share): M = painter.Marks(a, SEED + 1); M.ink = M.scar = None; painter.age_lines(M, amount, **share); da, db = np.gradient(GF(flat(M.H), .35)); return np.stack([shrink(k, 1024)[..., 0] for k in (-db * ppm, da * ppm, flat(M.c @ GREY))], 2).astype('f4')
        for k in ('brow', 'eyes', 'mouth'): got[k] = lines(.11, dict(dict(brow=0, eyes=0, mouth=0, neck=0), **{k: 1.}))
        for n, (amount, share) in OLD.items(): got['old-' + n] = lines(amount, share) - lines(BASE[n]['lines'], {})
    paint(work, f'{wk}/basis', 'basis', dict(B, pores=B['pores'] + 1), {}, aside); a, b = (shrink(rgb(f'{wk}/{n}/skin.png'), 1024) for n in ('basis', 's1')); n, m = (shrink(np.asarray(Image.open(f'{wk}/{n}/skin-n.png').convert('RGB')) / 255., 1024) for n in ('basis', 's1')); got['pores'] = np.dstack([(n - m)[..., :2] * 2, (np.log(a.clip(1e-4)) - np.log(b.clip(1e-4))) @ GREY]).astype('f4'); np.savez(f'{wk}/basis.npz', **got)


def giver(wk, g):
    """what this giver's own skin adds round eyes, nose and mouth: finer or coarser pores, and where their first lines will come"""
    slug, n = WHO[g], 's1' if SEX[g] == 'f' else 's2'; W = painter.WHO.get(slug, {}); Q = np.load(f'{wk}/basis.npz'); share = own_lines(slug); add = Q['pores'] * BASE[n]['pores'] * (np.clip(W.get('pores', 1.), .7, 1.5) - 1) + sum(Q[k] * share.get(k, 1.) for k in ('brow', 'eyes', 'mouth')); f = np.load(f'{wk}/frame.npz')
    M, m = raster(f['UV'], f['I'], 1024, 1024, np.stack([np.maximum.reduce([f['w_eyes'], f['w_nose'], f['w_mouth']])], 1)); M = S(.02, .30, grow(M, m)[..., :1]) * (GF(m * 1., 1)[..., None] > .5); H = np.asarray(Image.open(OUT + f'hold-{n}.png').convert('RGB').resize((1024, 1024)))[..., 0] / 255.; save((np.exp(add[..., 2] * M[..., 0] * (1 - H)) * 128 / 255.)[..., None], f'{g}-fine.jpg', 88)
    b = shrink(np.asarray(Image.open(f'{wk}/{n}/skin-n.png').convert('RGB')) / 255., 1024); b[..., :2] += add[..., :2] / 2 * (1 - H)[..., None]; save(b * M + .5 * (1 - M), f'{g}-bend.jpg', 88)


def years(wk, n):
    """the same skin at eighty less the same skin at twenty-five, pore on pore"""
    a = np.load(f'{wk}/basis.npz')['old-' + n]; H = np.asarray(Image.open(OUT + f'hold-{n}.png').convert('RGB').resize((1024, 1024)))[..., :1] / 255.; save(np.concatenate([.5 * 256 / 255 + a[..., :2] / 2 * (1 - H), np.exp(a[..., 2:] * (1 - H)) * 128 / 255.], 2), f'years-{n}.jpg', 88); p = OUT + 'parts.json'; J = json.load(open(p)); J['bases'][n]['years'] = 1; json.dump(J, open(p, 'w'), separators=(',', ':'))


if __name__ == '__main__':
    work, wk, *who = sys.argv[1:]
    for w in [k for q in who for k in ([g for g, _, _ in GIVERS] if q == 'all' else [q])]:
        t = time.time()
        if w in BASE: base(work, wk, w)
        elif w == 'basis': basis(work, wk)
        elif w.startswith('years-'): years(wk, w[6:])
        else: giver(wk, w)
        print(w, 'in %.0f s' % (time.time() - t), flush=True)
