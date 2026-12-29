"""Beards that can stand on any face: grown on nobody's head, by the same hairdresser's kit as our men's (tools/hair/groom.py), saved apart from any hairstyle.

Why: "hair with brows and beards (every hairstyle in any natural colour)" (Jessie's answers, 25 Dec 2026). On our people a beard is grown together with the
hair of the head, so it could not be worn with another style. What the chronicles say about beards on the islands: docs/HEIR-CREATOR.md.

  python tools/creator/beards.py paint <lisuna.npz> <work>                      parts/root-beard-<id>.jpg: R painted hairs (or the dark skin under a full
                                                                                beard), G light on the skin under it, 1024, as the roots of a hairstyle (roots.py)
  python tools/creator/beards.py grow <work> <dumps> <template.npz> [id ...]    parts/beard-<id>.json, .bin: a hair file as in game/characters/hair (STRAND16 reads
                                                                                it as it is); guide 1 is the lower jaw. Head: nobody-m, `ref` in parts.json
After the hairs in the .bin: `tie` in the json = [where, how many]: for every point, near then far, the number (u16) of the head point it stands on, so the
beard can follow a face exactly. The lengths are of the size of nobody's head. Colour and grey are the wearer's own."""
import sys; sys.dont_write_bytecode = True
import shutil, tempfile, time
from kit import *
# id, word, how: paint = short hairs painted one by one (long m, how many, how dark the skin between), under = the dark skin under a full beard; hairs = real hairs
AREA = dict(x=[0, .012, .022, .030, .040, .050, .058, .063, .069, .075], y=[1.4630, 1.4622, 1.4598, 1.4540, 1.4520, 1.4570, 1.4700, 1.4900, 1.5140, 1.5180], soft=(.0030, .0210), low=1.392, long=.0080)
CHIN = dict(AREA, x=[0, .012, .022, .027, .0315, .036, .075], y=[1.4630, 1.4622, 1.4598, 1.4560, 1.4440, 1.3900, 1.3900], soft=(.0030, .0060), low=1.400, long=.0135)
LIP = dict(AREA, x=[0, .012, .022, .029, .034, .037, .075], y=[1.4630, 1.4622, 1.4598, 1.4540, 1.4440, 1.3900, 1.3900], soft=(.0030, .0040), low=1.4360, long=.0095)
BEARDS = [('stubble', 'a few days', dict(area=AREA, paint=(.0016, 17000, .55))), ('short', 'short', dict(area=AREA, paint=(.0052, 15000, .62), hairs=2600)), ('full', 'full', dict(under=1., full=1.)), ('long', 'long', dict(under=1., full=1.75)),
          ('chin', 'chin and lip', dict(area=CHIN, paint=(.0058, 7500, .62), hairs=1500)), ('lip', 'over the lip', dict(area=LIP, paint=(.0050, 3600, .60), hairs=900)),
          ('uncut', 'never trimmed', dict(of='halen-reed', paint=(.0068, 14000, .74), hairs=2700))]      # Jessie, 29 Dec 2026, of Halen Reed: "Make sure to add his beard style [...] add that to the character customization as something that is interchangeable"


class Done(Exception): pass


def theirs(wk, who):
    """a beard that was drawn on somebody's own face (beard_of() and BEARD in their cast file): where each point of the shared head lies on THEIR face, and how close it stands there. So it follows lip, chin and jaw of whoever wears it"""
    import photofit; g = next(a for a, n, _ in GIVERS if n == who); z = np.load(f'{wk}/{g}.npz', allow_pickle=True); X = z['P'][:NH]; own = photofit.undo((X - z['eyes'][:, :3].mean(0) * [0, 1, 1]) * 1000, z['eyes'], who); I = z['I'][(z['I'] < NH).all(1)]
    return own, I[(z['part'][:NH][I] == 0).all(1)], z['UV'][:NH], CAST[who].BEARD


def paint(lis, wk):
    import bare, lisuna_skin as K, skin as painter
    from skinmap import SIZE
    from PIL import Image
    potter = CAST['toma-fen']; out = {}; B = bare.BASE['s2']; keep = dict(sheets=[]); L = bare.look('beards', B, {}, keep)      # his file knows how short hairs are painted, one by one
    def more(a):
        n = len(a['x']); flat = lambda v: (lambda q: (q.__setitem__(a['m'], v), q)[1])(np.zeros((a['S'], a['S']), 'f4')); ragged = K.noise3(a['P'], .005, 33) * .0030 + K.noise3(a['P'], .0018, 34) * .0016; skin_ = (1 - K.S(.02, .30, a['lip'])) * a['sk']
        for i, _, how in BEARDS:
            M = type('M', (), {})(); M.a, M.c, M.H, M.R, M.ink = a, np.zeros((n, 3)), np.zeros(n), np.zeros(n), None
            if 'of' in how: own, I, UV, b = theirs(wk, how['of']); q, m_ = raster(UV, I, a['S'], a['S'], own); near = m_[a['m']]
            if 'paint' in how: long, count, shade = how['paint']; d = (potter.thick(a['x'], a['y'] + ragged, a['z'], how['area']) if 'area' in how else np.where(near, b['at'](*q[a['m']].astype(float).T), 0).clip(0, 1) * (1 + 60 * ragged).clip(.4, 1.4)) * skin_; potter.short_hairs(M, K, d, long, count, (.007, .005, .004), shade); k = 1 - (1 - (M.H / .05).clip(0, 1)) * np.exp(-.26 * d * shade); light = 1 - .22 * d
            else: painter.undercoat(M, .97, (.007, .005, .004)); k = M.ink; light = 1 - .45 * painter.beard_mask(a)
            out[i] = np.stack([grow(flat(k), a['m']), 1 - grow(flat(1 - light), a['m'])], 2)
        raise Done
    L.more = more; t = tempfile.mkdtemp()
    try: K.paint(np.load(lis, allow_pickle=True), t, L, lis)
    except Done: pass
    for i, a in out.items(): W = a.shape[0]; q = a.reshape(1024, W // 1024, 1024, W // 1024, 2).mean((1, 3)); f = OUT + f'root-beard-{i}.jpg'; Image.fromarray((np.dstack([q, np.zeros((1024, 1024))]).clip(0, 1) * 255 + .5).astype('u1')).save(f, quality=80, subsampling=0, optimize=True); print(i, os.path.getsize(f) // 1024, 'KB', 'covers', '%.1f%%' % (100 * (q[..., 0] > .3).mean()), flush=True)


def ready(wk, dumps, tpl, slug):
    """nobody's head on the workbench of tools/hair: its own folder with the names the kit looks for"""
    d = tempfile.mkdtemp(); [shutil.copy(a, f'{d}/{b}') for a, b in ((f'{wk}/nobody-m.npz', slug + '.npz'), (tpl, 'template.npz'), (f'{dumps}/oren-clay.json', slug + '.json'))]; return d      # copies: the kit writes its own file under the same name


def beard(wk, dumps, tpl, i, how):
    import groom; from importlib.machinery import SourceFileLoader; curly = SourceFileLoader('close_curls', ROOT + '/tools/hair/styles/close-curls.py').load_module(); from scipy.spatial import cKDTree
    slug = 'beard-' + i; d = ready(wk, dumps, tpl, slug); P = groom.Person(d, slug, groom.LINE_M, d); P.groom = {}; still = P.C + np.outer(np.arange(6) * .0004, [0, -1., 0]) + [0, .06, 0]; P.G = [still, still + [0, .001, 0]]
    if 'full' in how: L = how['full']; groom.beard(P, under=360, tufts=int(760 * min(1.25, L)), hairs=int(1500 * min(1.25, L)), length=L, curl=.0014 * L, lam=.015 * L ** .5)
    elif 'of' in how:
        own, _, _, b = theirs(wk, how['of']); t = cKDTree(P.face['at'])
        def close(q): e, k = t.query(q, k=4); w = 1 / (e + 1e-5); w /= w.sum(1, keepdims=True); return b['at'](*(own[k] * w[..., None]).sum(1).T)
        how = dict(how, area=dict(long=b['long'], lip=b.get('lip', .92), own=close)); curly.short_beard(P, how['area'], hairs=how['hairs'])
    else: curly.short_beard(P, how['area'], hairs=how['hairs'])
    if not P.far.p:      # from afar: a third of the hairs, thicker
        near = P.M, P.loose; P.M, P.loose = P.far, {}; wide = curly.wire; curly.wire = lambda M, x, half, *a, **k: wide(M, x, half * 1.8, *a, **k); curly.short_beard(P, how['area'], hairs=how['hairs'] // 3); P.far, P.farloose = P.M, P.loose; P.M, P.loose = near
    groom.write(P, d, dict(root=[.0095, .0062, .0046], tip=[.0225, .0138, .0090], grey=0, white=[.26, .22, .17], cord=[.14, .095, .05]))
    J = json.load(open(f'{d}/{slug}.json')); raw = open(f'{d}/{slug}.bin', 'rb').read(); z = np.load(f'{wk}/nobody-m.npz', allow_pickle=True); O = z['O'][2] * G; X = z['P'][:NH] * G; own = np.where(z['part'][:NH] == 0)[0]; tree = cKDTree(X[own]); lo, hi = np.array(J['box']); tie = []; at = 0
    for k in ('near', 'far'): n, ni = J[k]; q = np.frombuffer(raw, np.dtype([('p', '<u2', 3), ('r', 'u1', 18)]), n, at)['p'] / 65535. * (hi - lo) + lo; tie.append(own[tree.query(q)[1]]); at += n * 24 + ni * 2
    raw += b'\0' * (-len(raw) % 4); J['tie'] = [len(raw), sum(len(t) for t in tie)]; raw += np.concatenate(tie).astype('<u2').tobytes(); J['origin'] = O.round(5).tolist(); J.pop('origins', None); open(OUT + slug + '.bin', 'wb').write(raw); json.dump(J, open(OUT + slug + '.json', 'w'), separators=(',', ':'))
    print(slug, 'points', J['near'][0], '+', J['far'][0], len(raw) // 1024, 'KB', flush=True)


if __name__ == '__main__':
    what, *arg = sys.argv[1:]; CAST = cast()
    if what == 'paint': paint(*arg[:2])
    else:
        for i, _, how in BEARDS:
            if (not arg[3:] or i in arg[3:]) and ('full' in how or 'hairs' in how): t = time.time(); beard(*arg[:3], i, how); print('  %.0f s' % (time.time() - t))
