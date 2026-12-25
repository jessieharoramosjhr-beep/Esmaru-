p='/home/user/Esmaru-/tools/people/cast/aulinai.py'; t=open(p).read()
i=t.index('# ---------- skin (../skin.py)'); j=t.index('# ---------- eyes, lashes and brows')
new='''# ---------- skin (../skin.py) ----------
# One of the Pale. Jessie, 24 Dec 2026, of her: "make sure aulinai has pale skin". A quarter of her own brown is left, the rest is chalk, as the game turns
# anyone (turnedDNA, 011): not a fair skin with blood in it but a brown one the blood has gone out of. Grey and violet where it lies thin over bone (round
# the eyes, the temples, under the cheekbones), veins showing, dry mauve lips; what is left of her freckles says who she was. Earth on her feet.
SKIN = dict(tone=(188, 174, 158), ref=.16, freckles=.30, brow=dict(thick=.80, up=.0006, arch=.0015, tilt=.0008, n=600, full=.76, long=.95), hair=[.020, .0128, .0095], root=[.0300, .0225, .0190], under=.62, lips=([.235, .150, .152], [.300, .200, .200]), red=0., lids=.35, pores=.8, sun=.08, age=.5, dust=.9, wrap=(150, 114, 76))


def marks(M, K):
    a, S, g2 = M.a, K.S, K.g2; x, y, z, ax, sk, P = a['x'], a['y'], a['z'], a['ax'], a['sk'], a['P']; skin = sk * (1 - a['lip']); front = S(-.03, .02, z); K.age_lines(M, .10, brow=.3, eyes=1.6, mouth=.8, neck=.3); K.weather(M, .10); c0 = M.c.copy()
    M.spots(240, (g2(ax, y, 0, 1.480, .016, .015) + g2(ax, y, .030, 1.480, .017, .012) + .25 * g2(ax, y, .046, 1.492, .014, .018) + .12 * g2(ax, y, 0, 1.546, .035, .014)) * a['clear'], size=(.0006, .0013), dark=.80); M.c = c0 + (M.c - c0) * [1.15, .80, .64]      # freckles: faint now, grey-brown
    # thin skin over bone, and no blood under it: violet in the sockets, colder and greyer at the temples, under the cheekbones, beside the nose, along the jaw
    soft = 1 + .30 * K.noise3(P, .009, 41) + .15 * K.noise3(P, .003, 42); under = g2(ax, y, .0300, 1.4925, .0160, .0062) + .9 * g2(ax, y, .0185, 1.5000, .0050, .0085) + .55 * g2(ax, y, .0330, 1.5155, .0170, .0050) + .45 * g2(ax, y, .0470, 1.5010, .0060, .0090)
    hollow = .85 * g2(ax, y, .0470, 1.4530, .0130, .0150) + .75 * g2(ax, y, .0600, 1.5240, .0110, .0170) + .35 * g2(ax, y, .0170, 1.4720, .0045, .0090) + .30 * g2(ax, y, .0, 1.4240, .0130, .0035)
    M.c += ((under.clip(0, 1.1) * soft) * skin * front)[:, None] * [-.36, -.43, -.27] + ((hollow * soft) * skin)[:, None] * [-.23, -.23, -.15]
    ear = S(.066, .078, ax) * g2(y, 0, 1.497, 0, .030, 1.) * sk; wing = g2(ax, y, .0145, 1.4680, .0040, .0050) * S(.055, .065, z); M.c += ((.9 * ear + .8 * wing) * skin)[:, None] * [-.20, -.18, -.11]
    v = lambda size, seed, thin: np.clip(1 - np.abs(K.noise3(P * [1, .55, 1], size, seed) + .25 * K.noise3(P, size * .3, seed + 1)) * thin, 0, 1) ** 1.4      # veins, blue-green, blurred by the skin over them
    M.c += ((v(.020, 34, 6.5) * g2(ax, y, .0600, 1.5270, .0120, .0200) + .8 * v(.024, 36, 8.) * S(1.402, 1.385, y) * S(.012, .030, ax) + .35 * v(.014, 38, 6.) * under.clip(0, 1)) * skin)[:, None] * [-.26, -.10, -.08]
    near = (1 - S(.0085, .011, a['dl'])) * sk; wet = (1 - S(.30, .75, a['out_e'])) * near; M.c += wet[:, None] * (np.log([.300, .185, .170]) - np.log([.43, .165, .13])); inner = (1 - S(.0205, .0225, ax)) * near * (1 - S(.8, 2., a['out_e'])) * .7 * (1 - wet); M.c += inner[:, None] * (np.log([.33, .18, .165]) - np.log([.46, .15, .12]))      # the rims of the lids: no red in them
    M.R += (.075 * S(1.522, 1.540, y) + .055 * g2(ax, y, .034, 1.482, .022, .020) + .05) * skin        # no oil on a face that has not eaten: dust, and dry skin
    dry = K.noise3(P * [1, .35, 1], .0016, 51); crack = np.clip(1 - np.abs(K.noise3(P * [1, .22, 1], .0024, 52)) * 7, 0, 1) ** 1.5 * a['lip'] * S(.12, .4, a['t']); M.R += a['lip'] * .17; M.H -= .045 * crack; M.c += (crack * .8)[:, None] * [-.34, -.42, -.38] + (np.clip(dry - .25, 0, 1) * a['lip'] * S(.25, .6, a['t']))[:, None] * [.22, .30, .28]      # dry, cracked, the old skin lifting in flakes
    q = (1 - a['lip']) * S(.0172, .0185, ax) * (1 - S(.0262, .0274, ax)) * (1 - S(.0014, .0026, np.abs(y - 1.4400))) * (1 - S(.34, .46, a['ao'])); M.c += q[:, None] * (np.log([.100, .055, .052]) - np.log(K.lin(np.array(SKIN['tone']) / 255.)))       # the inside of the lips, right into the corners
    K.scar(M, [(-.0092, 1.4075), (-.0062, 1.4058), (-.0030, 1.4062)], wide=.75, pale=.15, deep=.18)      # from a branch that did not hold


'''
new=new.replace("ear = S(.066, .078, ax) * g2(y, 0, 1.497, 0, .030, 1.) * sk","ear = S(.066, .078, ax) * np.exp(-((y - 1.497) / .030) ** 4) * sk").replace("S(1.402, 1.385, y)","(1 - S(1.385, 1.402, y))")
t=t[:i]+new+t[j:]
a='Then she went missing, came back thin and yellow, and never speaks. She leads Lisuna down to the ship.'
assert a in t; t=t.replace(a,'Then she went\nmissing and came back Pale (docs/LISUNA.md): starving, chalk white, still herself. She never speaks. She leads Lisuna down to the ship.')
open(p,'w').write(t)
