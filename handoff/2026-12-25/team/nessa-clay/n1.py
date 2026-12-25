import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/people'); from cast import CAST
B = dict(eth={'caucasian': .50, 'african': .50}, sex=.10, age=33)
V = {
 'dara': CAST['dara-wren'].FACE, 'asha': CAST['asha-wren'].FACE,
 'N1 diamond': dict(B, own={'head/head-diamond': .32, 'head/head-fat-decr': .22, 'cheek/*cheek-bones-incr': .75, 'cheek/*cheek-volume-decr': .22, 'chin/chin-bones-incr': .15, 'chin/chin-prominent-incr': .35, 'chin/chin-width-decr': .12, 'chin/chin-triangle': .30, 'forehead/forehead-scale-vert-decr': .12,
    'eyes/*eye-scale-incr': .35, 'eyes/*eye-corner1-down': .35, 'eyes/*eye-corner2-up': .35, 'eyes/*eye-eyefold-angle-down': .35, 'eyes/*eye-height2-decr': .15, 'eyebrows/eyebrows-angle-down': .30, 'eyebrows/eyebrows-trans-forward': .15,
    'nose/nose-scale-vert-incr': .15, 'nose/nose-scale-horiz-decr': .25, 'nose/nose-hump-incr': .32, 'nose/nose-point-width-decr': .25, 'nose/nose-volume-decr': .2, 'mouth/mouth-upperlip-height-incr': .28, 'mouth/mouth-cupidsbow-incr': .40, 'mouth/mouth-lowerlip-volume-incr': .10}),
 'N2 long jaw': dict(B, sex=.16, eth={'caucasian': .46, 'african': .54}, own={'head/head-rectangular': .22, 'head/head-invertedtriangular': .15, 'head/head-fat-decr': .30, 'cheek/*cheek-bones-incr': .60, 'cheek/*cheek-trans-up': .30, 'cheek/*cheek-inner-decr': .35, 'chin/chin-bones-incr': .30, 'chin/chin-prominent-incr': .25, 'chin/chin-width-decr': .20,
    'eyes/*eye-scale-incr': .45, 'eyes/*eye-trans-out': .20, 'eyes/*eye-corner1-down': .45, 'eyes/*eye-height3-decr': .30, 'eyes/*eye-eyefold-angle-down': .20, 'eyebrows/eyebrows-trans-up': .15, 'eyebrows/eyebrows-angle-down': .15,
    'nose/nose-width2-decr': .25, 'nose/nose-greek-incr': .35, 'nose/nose-point-width-decr': .30, 'nose/nose-point-down': .10, 'nose/nose-width3-incr': .10, 'mouth/mouth-upperlip-volume-incr': .15, 'mouth/mouth-cupidsbow-incr': .30, 'mouth/mouth-scale-horiz-decr': .08, 'mouth/mouth-angles-down': .12}),
}
