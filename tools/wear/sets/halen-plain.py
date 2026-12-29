"""What Halen Reed has on every day (Jessie's fourth picture, 29 Dec 2026, docs/concepts/halen/plain-tunic.jpg; the same picture has him from the front, the side and the back).

A sleeveless tunic to the knee of goatskin with the hair outside [J], front and back sewn together at the shoulders and the sides with thick thongs, the same whip stitch round the neck, the armholes and the hem [J]; two plaits
of goatskin side by side for a belt, knotted before his left hip, both ends hanging [J]; sandals of dark leather with three straps, the thong crossed behind and wound twice round the ankle [J]. Goat and sheep skins sewn with
gut or thongs, belts and shoes of skin are what the finds and the chronicles have [S, docs/CLOTHING.md]; this cut is the picture's. No metal, no wool, no linen anywhere."""
from cut import Fabric
import solids, numpy as np
WHO = 'halen-reed'
FINE, LEARN, NEAR, FAR = .85, False, 7600, 2600
JSON = {'sweat': .2, 'salt': .35}
OPEN = .70  # m: a skirt is open below; so far up his legs are drawn under it (pack.py, hidden)
CLOSED, SKIN_TO = (.58, 1.22), .022
FOR = ['work', 'feast', 'sleep', 'cold']          # he owns one: he works, sleeps and freezes in it. Without this the game undressed him at bedtime, to a cloth out of the old wardrobe


def cut(S, B):
    hide = Fabric('goatskin with its hair', 'hide', dye=(.0460, .0222, .0113), dye2=(.0700, .0357, .0190), wear=.3, hem=1.15)
    thong = Fabric('thong', 'leatherworn', dye=(.150, .083, .040), dye2=(.30, .185, .10), wear=.45, rough=.72); plait = Fabric('plaited goatskin', 'leatherworn', dye=(.092, .050, .0275), dye2=(.172, .106, .066), wear=.5, rough=.74)
    dark = Fabric('dark leather', 'leatherworn', dye=(.052, .026, .013), dye2=(.130, .074, .040), wear=.6, rough=.62); sole = Fabric('sole', 'leather', dye=(.040, .021, .011), dye2=(.11, .065, .036), wear=.7)
    w = B.waist_y; hem = 50.; belt = w - 4.6; S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends'); F, K = w + B.front_len + .6, w + B.back_len + .8; ap = B.armpit_y - 5.0; nk, sh = B.neck / 6.283 + .7, B.shoulder / 2 - 3.4
    # his chest under the arms is 82 cm round; cut to the tape at the armpits (110, the arms' roots with it) it hung like a sack
    cf, cb = 25.6, 23.4; wf, wb = 22.6, 20.8; hf, hb = B.hip / 4 + 4.4, B.hip / 4 + 2.8; ef, eb = 31.6, 30.4
    side = lambda c, wi, hp, e: [('hL', e, hem), (hp + (e - hp) * .52, (B.hip_y + hem) / 2 + 1), (hp, B.hip_y + 2), (wi + .3, belt - 3), (wi, w), (wi + (c - wi) * .62, w + 9), ('uL', c, ap)]
    arm = lambda: [(sh + 2.6, ap + 3.2), (sh - .9, ap + 9.5), (sh - .7, F - 13.5)]
    def half(front):
        c, wi, hp, e = (cf, wf, hf, ef) if front else (cb, wb, hb, eb); top = F if front else K; a = [(sh + (3.4 if front else 1.2), ap + 2.8), (sh + (.2 if front else -.4), ap + 8.)]; n = [('nL', nk, top), (nk * .86, top - (4.6 if front else 1.1)), (nk * .46, top - (7.6 if front else 2.0))]; return [*side(c, wi, hp, e), *a, ('sL', sh, top - 3.3), *n], (0, top - (8.5 if front else 2.3))
    m = lambda P: [(p[0].replace('L', 'R'), -p[1], p[2]) if len(p) == 3 else (-p[0], p[1]) for p in P[::-1]]
    S.part('tunic'); fl, fm = half(True); bl, bm = half(False)
    front = S.piece('front', hide, [(0, hem - .4), *fl, fm, *m(fl)], on='torso', at=0, layer=1); back = S.piece('back', hide, [(0, hem - .4), *bl, bm, *m(bl)], on='torso', at=180, layer=1)
    S.sew(front['hL-uL'], back['uR-hR']); S.sew(front['uR-hR'], back['hL-uL']); S.sew(front['sL-nL'], back['nR-sR']); S.sew(front['nR-sR'], back['sL-nL'])
    front.line([(0, belt + 2), (.3, w + 20), (0, F - 8.6)], 'fold', width=2.2, height=-.55)                       # two skins meet down the breast; the hair closes over the seam
    S.belt(belt, 4.4, press=520., layers=(1, 1))
    S.solid(solids.whip, [('front', 'nL-nR'), ('back', 'nL-nR'), ('front', 'uL-sL'), ('back', 'uL-sL'), ('front', 'sR-uR'), ('back', 'sR-uR')], thong, 'tunic', gap=1.02, inset=.92, r=1.75, lean=.5, seed=3)
    S.solid(solids.whip, [('front', 'hR-hL'), ('back', 'hR-hL')], thong, 'tunic', gap=1.15, inset=.92, r=1.75, lean=.5, seed=5)
    S.solid(solids.whip, [('front', 'hL-uL', 'back', 'uR-hR'), ('front', 'uR-hR', 'back', 'hL-uL')], thong, 'tunic', gap=1.25, inset=.62, r=1.6, seed=7)
    S.cone = dict(front='front', back='back', top=belt - 5, full=B.hip_y - 10, hips=.72, even=14)          # goatskin with its hair on is thick: his skirt stands off his legs, it does not cling to them
    S.part('belt'); S.solid(solids.plait_belt, belt, plait, 'belt')
    S.part('shoes')
    for q in 'LR': S.solid(solids.sandal, q, dark, 'shoes', sole=sole)
