"""The picture of a person's skin below the head: neck, chest, arms, legs and feet, 1024 square (body.png).

The same skin as their face: one tone and the same slow changes, matched to the head's picture all the way round the neck, so no
line shows. Browner where the sun reaches, worn at elbows and knees, dust and callus on bare feet, and the neck's own lines.
Whoever has a `BODY` in cast/<name>.py is painted by paint_body.py instead, with relief of their own; form.npy is the relief that comes with the body.
  python tools/people/body.py <person.npz> <slug> <folder with skin.png> [form.npy]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'leads'))
import skin
from lisuna_skin import *
g3 = lambda P, c, r: np.exp(-(((P - np.array(c)) / np.array(r)) ** 2).sum(1))
G = np.array([-1., 1., -1.])


def slivers(C, m, P0, T, UV, P, col, n=60):
    """a few triangles of the shared body are narrower in the picture than one of its elements, so nothing was painted under them and they took the colour of whatever lies next to them there: two dark splinters
    on the front of the neck of everyone with a bare throat. They get the colour of the skin nearest to them on the body. C: the picture, filled out past its edges; m: what was painted; P, col: the painted points"""
    W = len(m); r = np.random.default_rng(3); u = r.random((n, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); w = np.c_[1 - u.sum(1), u]; uv = (UV[T][:, None] * w[None, :, :, None]).sum(2) * W
    px, py = np.clip(uv[..., 0].astype(int), 0, W - 1), np.clip((W - uv[..., 1]).astype(int), 0, W - 1); bad = m[py, px].mean(1) < .5
    if not bad.any(): return C
    at = (P0[T[bad]][:, None] * w[None, :, :, None]).sum(2).reshape(-1, 3); c = col[cKDTree(P).query(at, k=4)[1]].mean(1); x, y = px[bad].ravel(), py[bad].ravel(); C = C.copy(); done = np.zeros_like(m)
    for dy, dx in [(0, 0)] + [(j, i) for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j]:
        yy, xx = np.clip(y + dy, 0, W - 1), np.clip(x + dx, 0, W - 1); k = ~m[yy, xx] & ~done[yy, xx]; C[yy[k], xx[k]] = np.exp(c[k]); done[yy[k], xx[k]] = True
    print('triangles narrower than the picture can hold', int(bad.sum()), 'elements painted under them', int(done.sum())); return C


def main(me, slug, out, form=None, W=2048):
    if hasattr(skin.CAST.get(slug), 'BODY'): import paint_body; return paint_body.main(me, slug, out, form)      # one of those whose skin is painted finer, with relief of its own
    z = np.load(me, allow_pickle=True); P0, I, UV, N0, ao0, O, nh, seam, wt = z['P'], z['I'], z['UV'], z['N'], z['ao'], z['O'] * G, int(z['nh']), z['seam'], z['W']; L = skin.person(slug); w = skin.WHO[slug]; age, sun = w.get('age', .3), w.get('sun', .7); T = I[(I >= nh).all(1)]; r = np.random.default_rng(L.seed + 5); armw = wt[:, [3, 4, 5, 6, 18, 19, 20, 21]].sum(1)
    im, m = raster(UV, T, W, W, np.concatenate([P0, N0, ao0[:, None], armw[:, None]], 1)); Q = im[m].astype(float); P, N, ao, arm = Q[:, :3], Q[:, 3:6], Q[:, 6], Q[:, 7]; N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; x, y, zz = P.T; ax = np.abs(x); Pn = P + L.spread
    blood, pig = noise3(Pn, .011, 1) * .6 + noise3(Pn, .0045, 2) * .4, noise3(Pn, .016, 3) * .5 + noise3(Pn, .0025, 4) * .3 + noise3(Pn, .0011, 5) * .2; col = np.log(lin(L.tone)) + blood[:, None] * [.018, -.030, -.026] + pig[:, None] * [-.020, -.034, -.045] + noise3(Pn, .07, 31)[:, None] * [-.018, -.035, -.045] + [-.035, -.045, -.05]
    neck, sh, el, wr, kn, an = seam[:, 1].mean(), O[3], O[4], O[19], O[8], O[22]; out_ = np.clip(N[:, 0] * np.sign(x) * .8 + N[:, 1] * .5 - N[:, 2] * .2, -1, 1); a_ = S(.4, .7, arm) * S(wr[1] - .02, wr[1] + .03, y); vee = g3(P, (0, neck - .075, .06), (.075, .075, .09)) * S(-.02, .05, zz); shin = (y < kn[1]) * S(-.1, .5, N[:, 2]); k = np.maximum.reduce([a_ * (.45 + .55 * out_), S(sh[1] - .06, sh[1] + .01, y) * .55 * (.5 + .5 * N[:, 1]), vee, shin * .7]); col += (k * sun)[:, None] * [-.11, -.155, -.225]; col += (a_ * np.clip(-out_, 0, 1) * .8)[:, None] * [.05, .06, .06]; col += (vee * sun * (.6 + .5 * noise3(Pn, .004, 32)))[:, None] * [.01, -.045, -.060]
    rub = sum(g3(P, (s * abs(el[0]), el[1], el[2] - .042), (.030, .026, .026)) + .8 * g3(P, (s * abs(kn[0]) * 1.06, kn[1] + .005, kn[2] + .05), (.042, .038, .04)) + .6 * g3(P, (s * abs(an[0]) * 1.1, an[1], an[2]), (.045, .02, .05)) for s in (-1, 1)); col += rub[:, None] * [-.14, -.205, -.27]
    foot = 1 - S(an[1] + .01, an[1] + .10, y); toe = foot * S(.07, .11, zz - an[2]) * (1 - S(.03, .05, y)); sole = (1 - S(.010, .026, y)) * foot; col += toe[:, None] * [-.03, -.09, -.10]; dust = (foot * (.35 + .5 * np.clip(noise3(Pn, .012, 33) + .3, 0, 1)) + sole * .8).clip(0, 1) * w.get('dust', .7); col = np.log(np.exp(col) * (1 - .55 * dust[:, None]) + .55 * dust[:, None] * np.array([.115, .080, .055]))
    vein = np.clip(1 - np.abs(noise3(Pn * [1, .42, 1], .017, 34)) * 7, 0, 1) ** 1.5 * (a_ * S(el[1], el[1] - .06, y) + foot * S(.03, .05, y) * .8) * (.35 + .5 * age); col += vein[:, None] * [-.07, -.035, -.015]
    # the neck: rings that go round it, fine lines between them, two long folds down the front with age; the chest's crossed lines
    nk = S(neck - .035, neck - .005, y) * (arm < .3); rings = sum(np.exp(-((y - (neck + h + 5. * x * x + noise3(P, .02, 36 + i) * .0012)) / .0008) ** 2) * d for i, (h, d) in enumerate([(.010, .6), (.026, 1.), (.044, .9), (.060, .5)])) * S(-.05, .02, zz) * nk; fine = np.clip(1 - np.abs(noise3(P * [.22, 1, .3], .0016, 37)) * 2.6, 0, 1) ** 1.5 * nk; cross = (np.clip(1 - np.abs(noise3(P * [.35, 1, .5] @ np.array([[.8, -.6, 0], [.6, .8, 0], [0, 0, 1]]), .0024, 38)) * 2.6, 0, 1) ** 1.5) * vee; col -= (rings * (.10 + .30 * age) + fine * .16 * age + cross * .16 * age)[:, None] * [.6, 1., 1.]
    idx = np.where((k > .25) & (ao > .3))[0]; n = int(w.get('spots', 0) * 2.2)
    if n:
        tr = cKDTree(P)
        for i in r.choice(idx, n): R = r.uniform(.0008, .0030); j = np.array(tr.query_ball_point(P[i], R * 2)); d = np.linalg.norm(P[j] - P[i], axis=1) / R * (1 + .35 * noise3(P[j] + i % 97, R * .8, 91)); col[j] += ((1 - S(.45, 1.35, d)) * r.uniform(.12, .5))[:, None] * [-.26, -.46, -.60]
    own = getattr(skin.CAST.get(slug), 'body', None)               # what their work leaves on them (cast/<name>.py)
    if own: col = own(col, P, arm, el, wr, noise3, S)
    # matched to the head's picture along the seam, fading out over five centimetres
    hd = np.asarray(Image.open(out + '/skin.png').convert('RGB')) / 255.; hw = hd.shape[0]; f, inv = weld(P0, 2e-5); own = np.zeros((len(f), 2), int) - 1; own[inv[np.arange(nh)], 0] = np.arange(nh); own[inv[np.arange(nh, len(P0))], 1] = np.arange(nh, len(P0)); s = own[(own >= 0).all(1)]; at = lambda im, uv: np.stack([map_coordinates(im[..., c], [(1 - uv[:, 1]) * im.shape[0] - .5, uv[:, 0] * im.shape[1] - .5], order=1, mode='nearest') for c in range(3)], 1)
    C = np.zeros((W, W, 3)); C[m] = col; C = grow(C, m); soft = lambda a: np.stack([GF(a[..., c], 3) for c in range(3)], 2); want = np.log(lin(at(soft(hd), UV[s[:, 0]])).clip(1e-4)); at3 = P0[s[:, 1]]; tr = cKDTree(at3); d, j = tr.query(P, k=6); e = 1 / (d + .001) ** 2; e /= e.sum(1, keepdims=True); fall = (1 - S(.0, .055, d[:, 0])) * (arm < .4); _, own_px = cKDTree(P).query(at3, k=16); step = []
    for _ in range(3):                                       # measured on the skin itself (the picture elements nearest to each point of the join), so what is left after one round is put right in the next
        D = want - col[own_px].mean(1); step.append(float(np.abs(D).mean().round(4))); col += (D[j] * e[..., None]).sum(1) * fall[:, None]
    print('seam points', len(s), 'colour step, round by round', step)
    # what everyone has on under their clothes, so nobody in the game is ever undressed: soft undyed goatskin round everyone's hips, and round a woman's
    # chest. The game tells cloth from skin in this picture by its colour (LEADSKIN16: blue over red above .74)
    from faces import FACES
    edge = noise3(P, .030, 71) * .0035 + noise3(P, .006, 72) * .0009; hip, waist = O[7][1], O[0][1]; low = hip - .080 + .070 * S(.03, .17, ax) + edge; top = waist + .050 - .012 * S(-.02, .10, zz) + edge; on = S(-.0006, .0006, y - low) * S(-.0006, .0006, top - y) * (arm < .5); hem = np.minimum(np.abs(y - low), np.abs(top - y))
    if FACES[slug]['sex'] < .5: lo, hi = sh[1] - .212 + edge, sh[1] - .064 + .012 * S(.05, .13, ax) + edge; band = S(-.0006, .0006, y - lo) * S(-.0006, .0006, hi - y) * (arm < .62); hem = np.where(band > on, np.minimum(np.abs(y - lo), np.abs(hi - y)), hem); on = np.maximum(on, band)
    hide = np.log(lin(np.array(w.get('wrap', (206, 190, 164))) / 255.)) + (noise3(P, .022, 73) * .10 + noise3(P, .0035, 74) * .07 + noise3(P * [1, .5, 1], .0010, 75) * .10 - .35 * np.exp(-((hem - .004) / .0007) ** 2) * (np.sin((ax + y * .3) * 900) > 0) - .30 * np.exp(-hem / .0012))[:, None]
    col = col * (1 - on[:, None]) + hide * on[:, None]
    C = np.zeros((W, W, 3)); C[m] = np.exp(col); Image.fromarray((np.clip(srgb(slivers(grow(C, m), m, P0, T, UV, P, col)), 0, 1) * 255 + .5).astype('u1')).resize((1024, 1024), Image.BOX).save(out + '/body.png'); print('body picture', m.mean().round(2), 'of the square used, mean skin', (srgb(np.exp(col).mean(0)) * 255).round())


if __name__ == '__main__': main(*sys.argv[1:5])
