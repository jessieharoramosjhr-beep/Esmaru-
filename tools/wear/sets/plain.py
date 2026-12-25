"""The plainest set there is, for trying the tools: a wool tunic to the thigh, belted, and hose. Nobody wears it in the game."""
import os
from cut import Fabric
import blocks, solids
WHO = os.environ.get('WEAR_WHO', 'soren-moss')


def cut(S, B):
    red, dark = Fabric('madder wool', 'fulled', dye=(.19, .045, .032), wear=.5), Fabric('dark twill', 'twill', dye=(.030, .022, .017), wear=.4); lea, iron = Fabric('brown leather', 'leather', dye=(.07, .035, .018), thick=2.6), Fabric('brass', 'metal', dye=(.42, .27, .09))
    S.part('hose'); blocks.hose(S, B, dark, layer=1)
    S.part('tunic'); f, b = blocks.bodice(S, B, red, layer=2); blocks.sleeves(S, B, red, f, b, layer=2); y = B.waist_y - 3; S.belt(y, 3.5); S.solid(solids.belt, y, lea, 'tunic', metal=iron, tail=17)
