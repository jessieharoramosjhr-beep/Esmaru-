"""Packs the givers: game/characters/parts/parts.json and parts.bin, what MADE16 (055zzz7f) makes every face of.

Why: Jessie, 25 Dec 2026: "never gives anyone a full character model but instead a random mix of features ... that the character can pick
and adjust using that of our existing models". This file holds the features as moves of one shared head, without a name anywhere, and the
faces nobody made may come too close to: everyone as they are, and their young twin.

  python tools/creator/parts.py <template-bare.npz> <work: twins.py's folder> <people folder> [<lines for the log>]
Blocks (little endian; "unit" = .00002 m; heads in kit.py's frame, the head bone at 0):
  mean i16 nh x 3        the average of the givers' twins                heads i16 givers x nh x 3   each giver less the mean
  masks u8 9 x nh        the nine parts in the order of `regions` (masks.py): separate cores, never more than 1 together
  part u8 nh             0 skin, 2 eye socket, 3 mouth lining            tri u16   the head's triangles    twin u16 nh  the first point at the same place
  hr_ptr u8 nh           how many of the 5,000 points of mh-data.js each fine point follows; hr_ind u16, hr_w i16 /32767: which, how much
  check_ix u16 m         the points faces are compared at (front of the face, every third); check i16 people x m x 3: everyone, twins too, in the order of `check`
  ref-<x> i16 nh x 3     a head a hairstyle was grown on, its own size, from its own head bone (`styles`)
Everything else in the folder is made by the tools README.md lists. Run again whenever a face, a twin or a hairstyle has changed. KEEP_MEAN=1: the mean head and with it the frame stay as they are in the parts.bin there is
(once players have made faces, so that a new giver moves nobody's face). Then a giver whose twin is not in the work folder is taken as they stand in that parts.bin."""
import sys; sys.dont_write_bytecode = True
import hashlib, io
from kit import *
import masks
from importlib.machinery import SourceFileLoader
BEARDS = SourceFileLoader('creator_beards', HERE + '/beards.py').load_module().BEARDS      # by its place: tools/people has a beards.py as well
from brows import SETS
CAST = cast()
# the hairstyles anyone can wear: the word of HAIRSET16, the file it lies in, whose head it was grown on
STYLES = [(k, 'lisuna-' + k, 'lisuna') for k in ('slick-braid', 'two-braids', 'pinned-braid', 'wound-knot', 'temple-plaits', 'tied-back', 'loose-long', 'close-curls', 'short-curls', 'cropped')] + [('own-long', 'lisuna', 'lisuna'), ('thin-curls', 'lina-fen', 'lina-fen'), ('drowned', 'oswin-reed', 'oswin-reed')]
NAPE = ('square-crop', 'white-crop', 'parted-to-ears', 'tonsure')      # here the hair's `cord` is no thong but the hair in the nape, which goes grey last
# Hair that grew on somebody with a beard is grown again without it (tools/hair/people.py <folder> <out> <heads> gil-beard), under the name of the style: anybody may wear it (Jessie, 28 Dec 2026: "Make it so that any gender can wear any hairstyle")
# 28 Dec 2026, Jessie: "interchangeable is like the facial features, hairstyles, skin colors, eye colors, all that". Everybody's, so also the ship's company's, the islanders' brother-in-law's and the river people's
STYLES += [('dark-waves', 'mateo', 'mateo'), ('short-waves', 'mateo-short-waves', 'mateo'), ('collar-curls', 'mateo-collar-curls', 'mateo'), ('shoulder-curls', 'mateo-shoulder-curls', 'mateo'), ('tied-curls', 'mateo-tied-curls', 'mateo'), ('shear-crop', 'mateo-shear-crop', 'mateo'), ('shorn', 'mateo-shorn', 'mateo'),
           ('forward-crop', 'forward-crop', 'gil'), ('folded-tail', 'arkaitz', 'arkaitz'), ('square-crop', 'square-crop', 'battista'), ('white-crop', 'diego', 'diego'), ('parted-to-ears', 'parted-to-ears', 'samuel'), ('tonsure', 'tonsure', 'fray-tomas'), ('low-knot', 'ines', 'ines'), ('braid-rows', 'ndambi', 'ndambi'),
           ('half-tied', 'half-tied-curls', 'halen-reed')]      # Jessie, 29 Dec 2026: "his hairstyle [...] add that to the character customization as something that is interchangeable"
# Jessie, 25 Dec 2026, 01:46: "photos of like the eyes, of the different noses, of like the jaw lines, of the face shapes, head shapes, all of that". Until 28 Dec 2026 the rows face shape and head shape
# also had sixteen that were nobody's, made with the shapes of the free base head. Jessie, 28 Dec 2026: "don't use any of the face models from the make human. Make sure that all the face models are from
# our models that we made for our characters in the game". So both rows are our people's and nothing else.


NOTONE = ('g10', 'g12')                              # drowned; and one whose file is not in this checkout
STRANGE = ('g09', 'g10')                             # eyes nobody is given: the Pale's, a drowned man's
WEARS = {'aulinai': 'aulinai-before'}                # her skin before she was taken


def twin(work, g): z = np.load(f'{work}/{g}.npz', allow_pickle=True); O = z['O'][2] * G; e = z['eyes'].copy(); e[:, :3] = (e[:, :3] - O) * G; return dict(P=(z['P'][:NH] - O) * G, E=e, part=z['part'][:NH].astype(int), I=z['I'][(z['I'] < NH).all(1)], UV=z['UV'][:NH], F=z['F'][:NH] * G, O=O * G)


def before():
    """the packed files as they are, for KEEP_MEAN: what is in them, and a reader of its blocks"""
    if not os.environ.get('KEEP_MEAN') or not os.path.exists(OUT + 'parts.json'): return None, None
    J = json.load(open(OUT + 'parts.json')); raw = open(OUT + 'parts.bin', 'rb').read(); ty = {'i16': '<i2', 'u16': '<u2', 'u8': 'u1', 'f32': '<f4'}; return J, lambda k: np.frombuffer(raw, ty[J['blocks'][k][2]], J['blocks'][k][1], J['blocks'][k][0])


def frame(H):
    """all heads onto their own average, and that kept upright: turn, size and place for each"""
    n = list(H); s0 = (H[n[0]]['part'] == 0) * 1.; raw = np.mean([H[g]['P'] for g in n], 0); M = raw; old = OUT + 'parts.json'
    if os.environ.get('KEEP_MEAN') and os.path.exists(old):      # once people have faces in their saves: the frame stays, a new giver only joins it
        at, k, _ = json.load(open(old))['blocks']['mean']; M = np.frombuffer(open(OUT + 'parts.bin', 'rb').read(), '<i2', k, at).reshape(-1, 3) * UNIT; return M, {g: sim(H[g]['P'], M, s0) for g in n}
    for _ in range(5): f = {g: sim(H[g]['P'], M, s0) for g in n}; m = np.mean([f[g][0](H[g]['P']) for g in n], 0); M = sim(m, raw, s0)[0](m)
    return M, {g: sim(H[g]['P'], M, s0) for g in n}


def first(mesh, part):
    """the first point at the same place. The eye sockets only touch the skin here and there by chance, so they are nobody's twin"""
    own = np.arange(len(part)); s = part == 2; f = np.full(mesh.n, len(part)); np.minimum.at(f, mesh.inv[~s], own[~s]); return np.where(s, own, f[mesh.inv])


def main(tpl, work, folder):
    t = np.load(tpl, allow_pickle=True); b = Base(); J0, was = before(); H = {g: twin(work, g) for g, _, _ in GIVERS if not J0 or os.path.exists(f'{work}/{g}.npz')}; h = H['g01']; gone = [g for g, _, _ in GIVERS if g not in H]; part, I = h['part'], h['I']; M, fit = frame(H); A = {g: fit[g][0](H[g]['P']) for g in H}; s0 = part == 0; mesh = Mesh(M, I); sheet = max(np.abs(H[g]['UV'] - h['UV']).max() for g in H); assert sheet < 1e-6, 'one picture layout for all'
    E = {g: np.c_[fit[g][0](H[g]['E'][:, :3]), H[g]['E'][:, 3] * fit[g][1]] for g in H}; Em = np.mean([E[g] for g in E if int(g[1:]) < 20], 0) if J0 is None else np.array(J0['eyes'])
    for g in gone: k = [q['id'] for q in J0['givers']].index(g); A[g] = M + was('heads').reshape(-1, NH, 3)[k] * UNIT; E[g] = np.array(J0['givers'][k]['eyes']); fit[g] = (None, J0['givers'][k]['fit'], 0); print(g, 'as they stand in parts.bin: no twin in the work folder')
    inv = mesh.inv; k0, k3 = np.zeros(mesh.n, bool), np.zeros(mesh.n, bool); k0[inv[s0]] = 1; k3[inv[part == 3]] = 1; lips = mesh.f[k0 & k3]
    R = rows(t, 'hR'); W, C = masks.make(M, I, part, Em, R, b, (float(M[lips, 1].mean()), float(np.abs(M[lips, 0]).max())))
    R5 = R[:, t['base_of']].tocsr(); R5.sort_indices(); assert abs(R5.sum(1) - 1).max() < 1e-6 and np.diff(R5.indptr).max() < 256
    # who is compared: every giver as they are, their twins, and those who are not givers (yet)
    ix = np.where(s0 & (M[:, 2] < -.02))[0]; ix = ix[np.sort(np.unique(mesh.inv[ix], return_index=True)[1])][::3]; check, Q = [], []
    byname = {n: g for g, n, _ in GIVERS}
    def add(i, P): P = sim(P, M, s0 * 1.)[0](P); check.append({'id': i}); Q.append(P[ix])
    for g in H: add(g, H[g]['P'])
    c = 0
    for n in people(folder): P = packed(folder, n)['P']; w = byname.get(SAME.get(n, n)); c += 1; add('%s-%d' % (w, c) if w else 'n%d' % c, P)
    hair = next(f for f in (f'{folder}/../hair/', ROOT + '/game/characters/hair/') if os.path.exists(f + 'lisuna-tied-back.json')); L = t['hP'] * G - np.array(json.load(open(hair + 'lisuna-tied-back.json'))['origin'])      # from her own head bone, as her hair files count
    if L is not None: add('g11-%d' % (c + 1), L)
    if gone:
        q0 = was('check').reshape(len(J0['check']), -1, 3)
        for k, q in enumerate(J0['check']):
            if q['id'].split('-')[0] in gone: check.append(q); Q.append(q0[k] * UNIT)
    data, blocks = io.BytesIO(), {}
    def put(k, a, ty): a = np.ascontiguousarray(np.asarray(a)); d = {'i16': '<i2', 'u16': '<u2', 'f32': '<f4', 'u8': 'u1', 'i8': 'i1', 'u32': '<u4'}[ty]; q = a if ty == 'f32' else np.round(a); lo, hi = (0, 0) if ty == 'f32' else (np.iinfo(d).min, np.iinfo(d).max); assert ty == 'f32' or (q.min() >= lo and q.max() <= hi), k; blocks[k] = [data.tell(), int(a.size), ty]; data.write(q.astype(d).tobytes()); data.write(b'\0' * (-data.tell() % 4))
    mi = np.round(M / UNIT); put('mean', mi, 'i16'); put('heads', np.stack([np.round(A[g] / UNIT) - mi for g, _, _ in GIVERS]), 'i16'); put('masks', np.stack([W[r] for r in REGIONS]) * 255, 'u8'); put('part', part, 'u8'); put('tri', I, 'u16'); put('twin', first(mesh, part), 'u16')
    put('hr_ptr', np.diff(R5.indptr), 'u8'); put('hr_ind', R5.indices, 'u16'); put('hr_w', R5.data * 32767, 'i16'); put('check_ix', ix, 'u16'); put('check', np.stack(Q) / UNIT, 'i16')
    refs, styles = {}, {}
    for k, f, who in STYLES:
        if not os.path.exists(f'{ROOT}/game/characters/hair/{f}.json') and not os.path.exists(f'{folder}/../hair/{f}.json'): continue
        if who not in refs:
            at = next((d for d in (folder, os.environ.get('PEOPLE_MORE', folder)) if os.path.exists(f'{d}/{who}.json')), None); P = L if who == 'lisuna' else packed(at, who)['P'] if at else None
            if P is None and J0 and k in J0['styles']: P = was(J0['styles'][k]['ref']).reshape(-1, 3) * UNIT
            if P is None: continue
            refs[who] = 'ref-' + 'abcdefghijklnopqrstuvwxyz'[len(refs)]; put(refs[who], P / UNIT, 'i16')
        styles[k] = dict(file=f, root=f'root-{k}.jpg', ref=refs[who], **({'nape': 1} if k in NAPE else {})); styles[k].update({} if os.path.exists(OUT + f'root-{k}.jpg') else {'root': None})
    beards = []      # grown on nobody-m, so that head comes along
    if J0 and J0.get('beards'):      # the head they were grown on has not moved; a new one joins them
        beards = J0['beards']; put('ref-m', was('ref-m'), 'i16'); beards += [dict(id=i, word=w, file=f'beard-{i}' if os.path.exists(OUT + f'beard-{i}.bin') else None, root=f'root-beard-{i}.jpg', ref='ref-m') for i, w, _ in BEARDS if i not in [b['id'] for b in beards] and os.path.exists(OUT + f'root-beard-{i}.jpg')]
    elif os.path.exists(f'{work}/nobody-m.npz') and glob.glob(OUT + 'root-beard-*.jpg'):
        n = np.load(f'{work}/nobody-m.npz', allow_pickle=True); put('ref-m', (n['P'][:NH] - n['O'][2]) * G / UNIT, 'i16')
        for i, w, _ in BEARDS:
            if os.path.exists(OUT + f'root-beard-{i}.jpg'): beards.append(dict(id=i, word=w, file=f'beard-{i}' if os.path.exists(OUT + f'beard-{i}.bin') else None, root=f'root-beard-{i}.jpg', ref='ref-m'))
    old = json.load(open(OUT + 'parts.json')) if os.path.exists(OUT + 'parts.json') else {}; r = lambda v, n=5: [round(float(x), n) for x in v]
    look = {g: CAST[n].LOOK['iris'] if n in CAST else [[.0150, .0080, .0046], [.0480, .0215, .0090]] for g, n, _ in GIVERS}; extra = json.load(open(HERE + '/more.json')) if os.path.exists(HERE + '/more.json') else {}
    import skin as painter      # the colour each of them is painted in, for the skin page; nobody's from the dead or the Pale
    tone = {g: [int(v) for v in np.round(painter.WHO[WEARS.get(n, n)]['tone'])] for g, n, _ in GIVERS if g not in NOTONE and painter.WHO.get(WEARS.get(n, n), {}).get('tone') is not None}; tone['g11'] = [152, 103, 72]
    J = dict(v=1, nh=NH, unit=UNIT, limit=200, maxFolds=12, givers=[dict(id=g, sex=s, people=PEOPLE.get(g, 'keilan'), eyes=[r(e) for e in E[g]], iris=look[g], fit=round(fit[g][1], 5), **(dict(tone=tone[g]) if tone.get(g) else {}), **({'eyes0': 1} if g in STRANGE else {})) for g, _, s in GIVERS], regions=REGIONS, order=ORDER, check=check, outlines=[], faces=[], skulls=[], styles=styles, beards=beards, bases=old.get('bases', {}), eyes=[r(e) for e in Em], lips=r([M[lips, 1].mean(), np.abs(M[lips, 0]).max()]), **extra)
    for g in J['givers']:      # what else lies ready for this giver
        for k in ('fine', 'bend'):
            if os.path.exists(OUT + f'{g["id"]}-{k}.jpg'): g[k] = 1
        if os.path.exists(OUT + g['id'] + '-brow.bin') and os.path.exists(f'{work}/brows.json'): g['brow'] = json.load(open(f'{work}/brows.json')).get(g['id'])
    if os.path.exists(f'{work}/brows.json'): q = json.load(open(f'{work}/brows.json')); J['browBox'] = q.get('box'); J['brows'] = [dict(id=i, word=w, **q[i]) for i, w, _ in SETS if i in q]
    J['blocks'] = blocks; raw = data.getvalue(); m = hashlib.sha1(raw)
    for f in sorted(glob.glob(OUT + '*')):
        if os.path.basename(f) not in ('parts.json', 'parts.bin'): m.update(open(f, 'rb').read())
    J['mark'] = m.hexdigest()[:8]; os.makedirs(OUT, exist_ok=True); open(OUT + 'parts.bin', 'wb').write(raw); json.dump(J, open(OUT + 'parts.json', 'w'), separators=(',', ':')); print('parts.bin', len(raw) // 1024, 'KB', {k: v[1] * {'i16': 2, 'u16': 2, 'u8': 1}[v[2]] // 1024 for k, v in blocks.items()}); print('compared at', len(ix), 'points with', len(check)); np.savez(f'{work}/frame.npz', M=M, ix=ix, I=I, part=part, UV=h['UV'], E=Em, inv=inv, f=mesh.f, **{g: A[g] for g in A}, **{'w_' + k: v for k, v in W.items()}, **{'c_' + k: v for k, v in C.items()}, **{'e_' + g: E[g] for g in E}, check=np.stack(Q)); return J


if __name__ == '__main__': main(*sys.argv[1:4])
