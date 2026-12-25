B = dict(eth={'caucasian': .52, 'african': .48}, sex=1., age=88)
def mk(own, **k): d = dict(B, **k); d['own'] = own; return d
C = {'head/head-oval': .22, 'head/head-scale-vert-incr': .18, 'head/head-fat-decr': .35, 'cheek/*cheek-bones-incr': .55, 'cheek/*cheek-volume-decr': .66, 'cheek/*cheek-inner-decr': .45, 'forehead/forehead-temple-decr': .45, 'forehead/forehead-scale-vert-incr': .15,
    'nose/nose-scale-vert-incr': .50, 'nose/nose-scale-horiz-decr': .30, 'nose/nose-width2-decr': .18, 'nose/nose-hump-incr': .28, 'nose/nose-greek-incr': .12, 'nose/nose-point-down': .32, 'nose/nose-volume-decr': .12,
    'eyes/*eye-trans-in': .28, 'eyes/*eye-push1-in': .32, 'eyes/*eye-corner2-up': .12, 'eyes/*eye-eyefold-angle-down': .30, 'eyes/l-eye-eyefold-down': .34, 'eyes/r-eye-eyefold-down': .46, 'eyes/*eye-bag-incr': .60, 'eyebrows/eyebrows-trans-forward': .45, 'eyebrows/eyebrows-trans-down': .10,
    'mouth/mouth-upperlip-volume-decr': .30, 'mouth/mouth-scale-horiz-incr': .12, 'mouth/mouth-laugh-lines-in': .50, 'mouth/mouth-angles-up': .12, 'ears/*ear-scale-vert-incr': .35, 'ears/*ear-lobe-incr': .60, 'ears/*ear-wing-incr': .22, 'chin/chin-prominent-incr': .20}
V = {
 'g now': mk(C),
 'h head-age .8': mk({**C, 'head/head-age-incr': .8}),
 'i head-age 1.4, brows up': mk({**C, 'head/head-age-incr': 1.4, 'eyebrows/eyebrows-angle-up': .25, 'eyebrows/eyebrows-trans-down': 0, 'eyes/*eye-bag-incr': .9, 'eyes/*eye-scale-incr': .15, 'mouth/mouth-laugh-lines-in': .8, 'neck/neck-double-incr': .3}),
}
