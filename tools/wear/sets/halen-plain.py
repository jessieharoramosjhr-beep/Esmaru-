"""What Halen Reed has on every day (Jessie's fourth picture, 29 Dec 2026, docs/concepts/halen/plain-tunic.jpg; the same picture has him from the front, the side and the back).

A sleeveless tunic to the knee of goatskin with the hair outside [J], front and back sewn together at the shoulders and the sides with thick thongs, the same whip stitch round the neck, the armholes and the hem [J]; two plaits
of goatskin side by side for a belt, knotted before his left hip, both ends hanging [J]; sandals of dark leather with three straps, the thong crossed behind and wound twice round the ankle [J]. Goat and sheep skins sewn with
gut or thongs, belts and shoes of skin are what the finds and the chronicles have [S, docs/CLOTHING.md]; this cut is the picture's. No metal, no wool, no linen anywhere."""
from cut import Fabric
import solids, numpy as np
# He was cut to and hung on the body he had until late on 29 Dec 2026; then he grew to 182 cm and a man's trunk (../people/cast/halen-reed.py, tall) and the finished drape went onto it with his skin (tools/people/README.md, "a body made larger"). So the pattern keeps the tape it was
# cut with (CUT), and whatever is put on at a height in the world goes up with him (up)
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'people')); from cast import CAST; from types import SimpleNamespace
GREW = np.array(CAST['halen-reed'].HIGH) * 100; up_ = lambda y: float(np.interp(y, *GREW.T)); CUT = SimpleNamespace(waist_y=109.020, armpit_y=132.956, neck=53.319, shoulder=39.310, hip=88.183, hip_y=83.020, neck_y=None)
WHO = 'halen-reed'
FINE, LEARN, NEAR, FAR = .85, False, 7600, 2600
JSON = {'sweat': .2, 'salt': .35}
OPEN = up_(70) / 100  # m: a skirt is open below; so far up his legs are drawn under it (pack.py, hidden)
CLOSED, SKIN_TO = (up_(58) / 100, up_(122) / 100), .022
FOR = ['work', 'feast', 'sleep', 'cold']          # he owns one: he works, sleeps and freezes in it. Without this the game undressed him at bedtime, to a cloth out of the old wardrobe


SKIN_TO = .012          # his skin is drawn no further than this in under an edge: at .022 a spot of each shoulder came through the hide beside the collar when he lifted his arms

CARRY = dict(wide=1.10, hem=-.13, neck=('front', .8, 8.2, 13., 2.2))          # when it came onto the larger body (tools/wear/carry.py): narrower at the hem, the neck round as on the sheet

def cut(S, B):
    B = CUT
    hide = Fabric('goatskin with its hair', 'hide', dye=(.0275, .0136, .0077), dye2=(.0455, .0236, .0132), wear=.3, hem=1.15)
    thong = Fabric('thong', 'leatherworn', dye=(.060, .029, .0150), dye2=(.195, .112, .062), wear=.45, rough=.72); plait = Fabric('plaited goatskin', 'leatherworn', dye=(.060, .029, .0155), dye2=(.128, .069, .039), wear=.5, rough=.74)
    dark = Fabric('dark leather', 'leatherworn', dye=(.050, .0215, .0120), dye2=(.112, .055, .031), wear=.6, rough=.62); sole = Fabric('sole', 'leather', dye=(.038, .0175, .0100), dye2=(.092, .048, .027), wear=.7)
    w = B.waist_y; hem = 50.; belt = w - 4.6; S.still = True; S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends'); F, K = 156.441, 149.241; ap = B.armpit_y - 5.0; nk, sh = B.neck / 6.283 + .7, B.shoulder / 2 - 3.4
    # F, K: the neck points of front and back, as they were cut. With his finished neck (29 Dec 2026, evening) the tape finds its highest point elsewhere (front_len and back_len change places), and the thongs lost their seam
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
    S.belt(up_(belt), 4.4, press=520., layers=(1, 1))
    S.solid(solids.whip, [('front', 'nL-nR'), ('back', 'nL-nR'), ('front', 'uL-sL'), ('back', 'uL-sL'), ('front', 'sR-uR'), ('back', 'sR-uR')], thong, 'tunic', gap=1.02, inset=.92, r=2.15, lean=.5, seed=3)
    S.solid(solids.whip, [('front', 'hR-hL'), ('back', 'hR-hL')], thong, 'tunic', gap=1.15, inset=.92, r=2.15, lean=.5, seed=5)
    S.solid(solids.whip, [('front', 'hL-uL', 'back', 'uR-hR'), ('front', 'uR-hR', 'back', 'hL-uL')], thong, 'tunic', gap=1.25, inset=.62, r=1.6, seed=7)
    S.comb = ('front', 'back')
    S.cone = dict(front='front', back='back', top=up_(belt - 5), full=up_(B.hip_y - 10), hips=.72, even=14)          # goatskin with its hair on is thick: his skirt stands off his legs, it does not cling to them
    S.ribs, S.arms = (up_(110), up_(131), .0045, .0045), .35          # and no sleeve: under the arms it lies on his ribs and stays with them when the arm hangs (Jessie, 29 Dec 2026: his "body shape looks really crazy in gameplay"); before, the armholes stood out over his arms like two small wings
    S.dip = ('front', 1.6, 6.4, 11.)          # his neck shows as on the sheet: from chin to hide 8.7 cm, not 7 (Jessie, 29 Dec 2026, of his head: "it looks too wide, and maybe needs to be like longer")
    S.part('belt'); S.solid(solids.plait_belt, up_(belt), plait, 'belt')
    S.part('shoes')
    for q in 'LR': S.solid(solids.sandal, q, dark, 'shoes', sole=sole)
