"""Diego's everyday clothes: fisherman and boatman, 52, from the coast by Palos (cast.json, docs/research/CASTILIAN-CREW.md; the casting sheet handoff/2026-12-26/crew/diego.md, part 5).

From the skin out: a coarse hemp-linen shirt gone yellow with salt, its neck slit open; footless grey hose, bagged at the knee, patched on the seat because he sits on wood all day; a short country
sayo of buriel pulled on over the shirt, olive brown and bleached on the shoulders, a white salt line at the hem, its wide sleeves pushed up; a plaited wool belt, once red, that somebody made for him,
low on the hip bones; a gutting knife and a pouch, both on his right, because the left hand cannot take small things. No cap, no doublet, bare feet. All his mends are a net-maker's: tarred twine.
[S] poor men's dress in undyed buriel (CASTILIAN-DRESS.md); [G] what a fisherman of 1495 wore was not found."""
from cut import Fabric
import blocks, solids
WHO = 'diego'
FINE = .85
CLOSED, JOIN, SKIN_TO = (.20, .95), .004, .012          # m: from the calf up to the belt his hose are closed all round, so no skin is drawn there and no knee can come through
JSON = {'sweat': .5}
SLEEVES = (.105, .0)          # m: no skin inside the sleeves (pack.hidden)


def cut(S, B):
    lin = Fabric('hemp linen', 'linen', dye=(.300, .240, .150), wear=.75, weight=230, bend=2., hem=1., trans=.12); hos = Fabric('grey twill', 'twill', dye=(.105, .088, .068), dye2=(.165, .140, .110), wear=.7, mend=.4)
    bur = Fabric('buriel', 'fulled', dye=(.088, .056, .023), dye2=(.205, .140, .066), wear=.8, weight=470, bend=3.8, hem=1.8, mend=.3, salt=.6); red = Fabric('plaited belt', 'cord', dye=(.165, .026, .016), dye2=(.235, .070, .045), wear=.7)
    twine = Fabric('tarred twine', 'cord', dye=(.016, .012, .009)); brown = Fabric('brown piece', 'twill', dye=(.055, .034, .019), wear=.6); raw = Fabric('rawhide', 'leatherworn', dye=(.150, .098, .050), dye2=(.23, .165, .095), wear=.7); horn = Fabric('horn', 'horn', dye=(.20, .15, .085)); iron = Fabric('iron', 'metal', dye=(.105, .10, .095), rough=.55)
    w = B.waist_y
    S.slow, S.fresh, S.under = 130, True, 1.1; S.under_by, S.under_rim, S.deep = .004, .3, (.13, 9.); S.skip = ('sits', 'stands', 'knee up', 'other arm', 'bends', 'kneel', 'climb', 'crouch')          # under: the shirt is kept a finger's breadth in under the sayo's neck, no farther: whole, it came through all over his breast. slow: a knee that came up fast went through the hose. skip: as Gil's: taken through these, shirt and sayo creep up under the arms and stay there. Kneeling, climbing and crouching his knee came out through the hose, and the hose learned it: sitting and running teach the same bends whole
    S.part('hose'); blocks.hose(S, B, hos, layer=2, ease=5.6, knee=11.); S.belt(w - 3.4, 4.0, press=1100., layers=(2, 2))          # the shirt is only what the neck shows: it ends above the hose. Whole, it lay in rolls under the belt and came through the sayo
    S.part('shirt'); f, b = blocks.bodice(S, B, lin, layer=1, ease=2.2, long=-3., flare=0, waist=.4, shoulder=-3., armhole=6., neck=1.9, front_neck=8.4, back_neck=2.2, slit=13, gape=2.0, name='shirt ')
    # the sayo hangs straight from the shoulders to the middle of the thigh, and the belt alone draws it in
    S.part('sayo'); hem = B.crotch_y - 13.; f, b = blocks.bodice(S, B, bur, layer=3, ease=8.5, long=w - hem, flare=8., waist=0., neck=2.8, front_neck=10.0, back_neck=3.0, armhole=4.5, slit=9, gape=1.8, name='sayo '); blocks.sleeves(S, B, bur, f, b, layer=3, ease=16, cuff=12., long=-9., name='sayo sleeve')
    S.late, S.shake = True, .25; y = w - 4.; S.belt(y, 3.2, press=480., layers=(3, 3)); S.solid(solids.belt, y, red, 'sayo', layers=(3, 3), width=3.0, thick=3.4, tail=13, tail_at=12, metal=horn)
    S.solid(solids.pouch, y, -44, raw, 'sayo', width=10.5, high=11.5, deep=3.8); S.solid(solids.dagger, y, -78, raw, 'sayo', grip=horn, metal=iron, long=14., tilt=8., pommel=False)
    a = -(B.arm * .16); S.solid(solids.patch, 'sayo sleeve R', (0., a), (10., 9.), brown, 'sayo', twine, turn=8., seed=4)          # an oar rides on that shoulder
    S.solid(solids.stitches, 'sayo front', [[(-9., w + 14.), (-11.5, w + 7.), (-11., w + 1.5)], [(13., hem + 13.), (12., hem + 1.5)]], twine, 'sayo', long=.8, gap=.55, r=.7, uneven=.15, seed=6)
