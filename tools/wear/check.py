"""How the packed clothes lie and move: gap to the skin by region, and skin or a lower layer coming through in twelve poses, drawn exactly as the game draws them.

    python tools/wear/check.py <set>[@slug]      reads the files in game/characters/wear, prints the table, draws $WEAR_WORK/<set>/check.jpg"""
import numpy as np, json, os, sys
import cut, view, body as BD
from cut import WORK
from body import Body, IDLE, POSES, G
from PIL import Image

ROOT = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../..'); WEAR = ROOT + '/game/characters/wear/'


def read(name):
    from pack import PT
    j = json.load(open(WEAR + name + '.json')); raw = open(WEAR + name + '.bin', 'rb').read(); b = {k: raw[a:a + n] for k, (a, n) in j['blocks'].items()}; r = np.frombuffer(b['points'], PT); W = np.zeros((len(r), BD.NJ)); [np.add.at(W, (np.arange(len(r)), r['j'][:, k]), r['w'][:, k] / 255.) for k in range(4)]
    if 'more' in b: q = np.frombuffer(b['more'], np.uint8).reshape(-1, 8); i = np.where((r['j'] >= BD.SEWN).any(1))[0]; W[i] *= 1 - q[:, 4:].sum(1, keepdims=True) / 255.; [np.add.at(W, (i, q[:, k]), q[:, 4 + k] / 255.) for k in range(4)]
    g = lambda k: np.concatenate([np.frombuffer(b[k], '<u2')[q[k][0]:q[k][0] + q[k][1]].reshape(-1, 3) for q in j['groups'] if not q.get('unless')]).astype(int); return j, r, r['p'] * G, W, g('near'), g('far'), np.frombuffer(b['hide'], np.uint8)


def look(name, poses=None, views=((0, 0), (0, 180)), size=(330, 520), out=None, fold=True):
    """the packed set on the body, with the relief picture on it"""
    j, r, P, W, I0, I1, hide = read(name); B = Body(j['who']); f = np.asarray(Image.open(WEAR + j['set'] + '-fold.jpg')).astype(float) / 255; S = f.shape[0]; uv = r['f'] / 65535.; dye = np.array([m['dye'] for m in j['materials']])[r['mat']]; keep = hide[B.of] < 255; Ts = B.T[keep[B.T].any(1)]; rows = []
    # a finer copy of the near list, so the picture's relief shows in a renderer without pictures
    return j, r, P, W, I0, I1, hide, B, Ts, dye


def main(name, log=print, poses=None, pic=True):
    j, r, P, W, I0, I1, hide, B, Ts, dye = look(name); M = r['mat']; sl = np.zeros(len(P), bool); [sl.__setitem__(np.cumsum(d).astype(int), True) for d in j.get('sleeve', {}).values()]; reg = {'arms': (W[:, [3, 4, 5, 6, 18, 19, 20, 21, 26, 27]].sum(1) > .6) | sl, 'legs': W[:, [7, 8, 9, 10, 22, 23, 24, 25, 30, 31]].sum(1) > .6}; reg['trunk'] = ~reg['arms'] & ~reg['legs']; fr = r['sway'] < 20; rows = []; parts = j['parts']
    X = B.put(IDLE, P, W); Y = B.put(IDLE); t, w, d = cut.nearest(X, Y, B.T, .3); log('  gap to the skin, mm (median, a tenth lies closer than, a tenth further than), what rests on the body only:')
    for k, m in reg.items():
        m = m & fr & (np.arange(len(P)) < len(P))
        if m.any(): q = np.percentile(d[m] * 1000, [50, 10, 90]); log(f'    {k:6s} {q[0]:5.1f}   {q[1]:5.1f} .. {q[2]:5.1f}')
    used = np.unique(I0); T2 = B.T[(hide[B.of] < 255)[B.T].any(1)]; vis = np.unique(T2); res = {}
    for nm, q in (poses or POSES).items():
        X, Y = B.put(q, P, W), B.put(q); n = B.turn(q, B.n, B.w)
        # skin that is drawn, lies under cloth in the standing pose and stands out through it now
        t, w, d = cut.rays(Y[vis] + n[vis] * 1e-4, -n[vis], X, I0, .012); t1, _, _ = cut.rays(Y[vis], n[vis], X, I0, .05); inside = (t >= 0) & (t1 < 0); res[nm] = int(inside.sum())
    log('  drawn skin coming through the cloth, points of', len(vis), ':', res)
    if pic:
        ims = []
        for nm, q in (poses or POSES).items():
            X, Y = B.put(q, P, W), B.put(q); mid = (X.min(0) + X.max(0)) / 2; pp, nn, cc, tt = view.join([(Y, T2, view.SKIN), (X, I0, dye)]); air = view.sky(pp, nn, tt); ims.append(np.concatenate([view.shot(pp, nn, cc, tt, yaw=a, at=(mid[0], np.clip(mid[1], .75, 1.2), mid[2]), high=1.9, size=(270, 460), aa=2, air=air) for a in (25, 205)], 1))
        n = 4; ims += [np.zeros_like(ims[0])] * (-len(ims) % n); im = np.concatenate([np.concatenate(ims[i:i + n], 1) for i in range(0, len(ims), n)], 0); os.makedirs(f"{WORK}/{j['set']}", exist_ok=True); f = f"{WORK}/{j['set']}/check{'-' + j['who'] if '@' in name else ''}.jpg"; Image.fromarray((im * 255).astype(np.uint8)).save(f, quality=90); log('  ' + f)
    return res


if __name__ == '__main__': sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); main(sys.argv[1])
