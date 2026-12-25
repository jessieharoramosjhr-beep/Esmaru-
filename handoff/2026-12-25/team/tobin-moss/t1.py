import sys; sys.path.insert(0,'/home/user/Esmaru-/tools/people'); from cast import CAST
B = dict(eth={'caucasian': .52, 'african': .48}, sex=1., age=31)
V = {
 'soren': CAST['soren-moss'].FACE,
 'T1': dict(B, own={'head/head-rectangular': .30, 'head/head-oval': .15, 'head/head-fat-decr': .40, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-decr': .45, 'chin/chin-bones-incr': .30, 'chin/chin-prominent-incr': .30, 'chin/chin-cleft-incr': .25, 'forehead/forehead-scale-vert-decr': .12,
    'nose/nose-scale-vert-incr': .40, 'nose/nose-scale-horiz-decr': .15, 'nose/nose-greek-incr': .30, 'nose/nose-width2-decr': .15, 'nose/nose-point-width-decr': .20, 'nose/nose-volume-decr': .15, 'eyes/*eye-corner2-up': .30, 'eyes/*eye-trans-out': .12, 'eyes/*eye-push1-in': .20, 'eyebrows/eyebrows-angle-down': .15, 'eyebrows/eyebrows-trans-forward': .20,
    'mouth/mouth-scale-horiz-incr': .40, 'mouth/mouth-angles-up': .45, 'mouth/mouth-upperlip-height-decr': .20, 'mouth/mouth-dimples-in': .30, 'mouth/mouth-laugh-lines-in': .30, 'ears/*ear-scale-incr': .10, 'ears/*ear-wing-incr': .20}),
 'T2': dict(B, eth={'caucasian': .56, 'african': .44}, own={'head/head-oval': .30, 'head/head-scale-vert-incr': .12, 'head/head-fat-decr': .45, 'head/head-invertedtriangular': .12, 'cheek/*cheek-bones-incr': .65, 'cheek/*cheek-inner-decr': .40, 'cheek/*cheek-volume-decr': .30, 'chin/chin-prominent-incr': .22, 'chin/chin-height-incr': .10, 'chin/chin-width-incr': .10,
    'nose/nose-scale-vert-incr': .55, 'nose/nose-scale-horiz-decr': .22, 'nose/nose-hump-incr': .18, 'nose/nose-width1-decr': .15, 'nose/nose-flaring-incr': .20, 'nose/nose-point-up': .15, 'eyes/*eye-scale-decr': .10, 'eyes/*eye-corner2-up': .22, 'eyes/*eye-height2-decr': .20, 'eyes/*eye-bag-incr': .25, 'eyebrows/eyebrows-trans-down': .15, 'eyebrows/eyebrows-angle-up': .20,
    'mouth/mouth-scale-horiz-incr': .55, 'mouth/mouth-angles-up': .55, 'mouth/mouth-upperlip-volume-decr': .25, 'mouth/mouth-lowerlip-height-decr': .20, 'mouth/mouth-cupidsbow-width-incr': .30, 'mouth/mouth-dimples-in': .45, 'ears/*ear-scale-vert-incr': .20, 'ears/*ear-wing-incr': .30, 'neck/measure-neck-circ-decr': .15}),
}
