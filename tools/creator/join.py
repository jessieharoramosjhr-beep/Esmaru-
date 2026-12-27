"""Adds givers, beards and hairstyles to the parts file there is, and touches nothing that lies in it already.

Why: parts.py makes the whole file anew and needs everybody's cast file and packed model; not all of them are in every checkout, and whoever is missing would drop out of the
creator (27 Dec 2026: two were). Here a new giver is brought onto the mean head that is there, so no face anybody has made moves by a hair.

  python tools/creator/join.py <work: twins.py's folder> <people folder> gNN [gNN ...]
Run twins.py for the new ones first; run this again after bare.py, brows.py, beards.py and roots.py, so that it lists what they made and gives the folder its new mark."""
import sys; sys.dont_write_bytecode = True
import hashlib
from kit import *
from beards import BEARDS
from parts import STYLES, twin


def main(work, folder, *new):
    J = json.load(open(OUT + 'parts.json')); raw = open(OUT + 'parts.bin', 'rb').read(); ty = {'i16': '<i2', 'u16': '<u2', 'u8': 'u1', 'i8': 'i1', 'u32': '<u4', 'f32': '<f4'}; B = {k: np.frombuffer(raw, ty[t], n, at).copy() for k, (at, n, t) in J['blocks'].items()}
    mi = B['mean'].astype(float).reshape(-1, 3); M = mi * UNIT; part = B['part'].astype(int); s0 = (part == 0) * 1.; ix = B['check_ix'].astype(int); CAST = cast(); r = lambda v, n=5: [round(float(x), n) for x in v]; name = {g: (n, s) for g, n, s in GIVERS}; ids = [g['id'] for g in J['givers']]; heads = B['heads'].reshape(len(ids), -1); check = list(B['check'].reshape(len(J['check']), -1, 3))
    lay = lambda P: np.round(sim(P, M, s0)[0](P)[ix] / UNIT)
    for g in new:
        n, s = name[g]; q = twin(work, g); f = sim(q['P'], M, s0); assert (q['part'] == part).all(), 'one head for all'; h = np.round(f[0](q['P']) / UNIT) - mi; assert abs(h).max() < 32767
        G = dict(id=g, sex=s, people=PEOPLE.get(g, 'keilan'), eyes=[r(e) for e in np.c_[f[0](q['E'][:, :3]), q['E'][:, 3] * f[1]]], iris=CAST[n].LOOK['iris'], fit=round(f[1], 5))
        if g in ids: k = ids.index(g); heads[k] = h.ravel(); J['givers'][k] = {**J['givers'][k], **G}
        else: ids.append(g); heads = np.vstack([heads, h.reshape(1, -1).astype(heads.dtype)]); J['givers'].append(G)
        for i, P in ((g, q['P']), *([(g + '-own', packed(folder, n)['P'])] if os.path.exists(f'{folder}/{n}.json') else [])):      # nobody the game makes may come too close to them
            at = next((k for k, c in enumerate(J['check']) if c['id'] == i), None); P = lay(P).astype('<i2')
            if at is None: J['check'].append({'id': i}); check.append(P)
            else: check[at] = P
    B['heads'], B['check'] = heads, np.stack(check); refs = {v['ref'] for v in J['styles'].values()}; whose = {who: J['styles'][k]['ref'] for k, f, who in STYLES if k in J['styles']}
    for k, f, who in STYLES:
        if k in J['styles'] or not os.path.exists(OUT + f'root-{k}.jpg'): continue
        if who not in whose: whose[who] = next('ref-' + c for c in 'abcdefghijkl' if 'ref-' + c not in refs); refs.add(whose[who]); B[whose[who]] = np.round(packed(folder, who)['P'] / UNIT).astype('<i2')
        J['styles'][k] = dict(file=f, root=f'root-{k}.jpg', ref=whose[who], sex='m')
    if os.path.exists(f'{work}/nobody-m.npz') and glob.glob(OUT + 'root-beard-*.jpg'):
        z = np.load(f'{work}/nobody-m.npz', allow_pickle=True); B['ref-m'] = np.round((z['P'][:NH] - z['O'][2]) * [-1, 1, -1] / UNIT).astype('<i2'); J['beards'] = [dict(id=i, word=w, file=f'beard-{i}' if os.path.exists(OUT + f'beard-{i}.bin') else None, root=f'root-beard-{i}.jpg', ref='ref-m') for i, w, _ in BEARDS if os.path.exists(OUT + f'root-beard-{i}.jpg')]
    for g in J['givers']:
        g.setdefault('people', PEOPLE.get(g['id'], 'keilan'))
        for k in ('fine', 'bend'):
            if os.path.exists(OUT + f'{g["id"]}-{k}.jpg'): g[k] = 1
        if g['id'] in new and os.path.exists(OUT + g['id'] + '-brow.bin'): g['brow'] = json.load(open(f'{work}/brows.json')).get(g['id'])
    out = bytearray(); J['blocks'] = {}
    for k, a in B.items(): t = next(q for q, d in ty.items() if np.dtype(d) == a.dtype); J['blocks'][k] = [len(out), int(a.size), t]; out += a.tobytes(); out += b'\0' * (-len(out) % 4)
    m = hashlib.sha1(out); [m.update(open(f, 'rb').read()) for f in sorted(glob.glob(OUT + '*')) if os.path.basename(f) not in ('parts.json', 'parts.bin')]; J['mark'] = m.hexdigest()[:8]; open(OUT + 'parts.bin', 'wb').write(out); json.dump(J, open(OUT + 'parts.json', 'w'), separators=(',', ':'))
    print('givers', len(J['givers']), 'compared with', len(J['check']), 'styles', len(J['styles']), 'beards', [b['id'] for b in J['beards']], len(out) // 1024, 'KB', J['mark'])


if __name__ == '__main__': main(*sys.argv[1:])
