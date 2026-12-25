B = dict(eth={'caucasian': .52, 'african': .48}, sex=1., age=88)
def P(**k): return k
def mk(own, **k): d = dict(B, **k); d['own'] = own; return d
V = {
 'a plain 88': mk({}),
 'b long': mk({'head/head-rectangular': .30, 'head/head-scale-horiz-decr': .15, 'head/head-fat-decr': .30, 'cheek/*cheek-volume-decr': .55, 'cheek/*cheek-inner-decr': .35, 'cheek/*cheek-bones-incr': .35, 'forehead/forehead-temple-decr': .30,
   'nose/nose-scale-vert-incr': .30, 'nose/nose-scale-horiz-decr': .15, 'nose/nose-hump-incr': .30, 'nose/nose-point-down': .25, 'eyes/*eye-trans-in': .10, 'eyes/*eye-eyefold-down': .45, 'eyes/*eye-bag-incr': .45, 'eyes/*eye-height2-decr': .25, 'eyes/*eye-corner2-up': .10,
   'eyebrows/eyebrows-trans-forward': .25, 'eyebrows/eyebrows-trans-down': .20, 'mouth/mouth-upperlip-volume-decr': .25, 'mouth/mouth-lowerlip-volume-decr': .10, 'mouth/mouth-scale-horiz-incr': .10, 'mouth/mouth-laugh-lines-in': .40, 'ears/*ear-scale-vert-incr': .25, 'ears/*ear-lobe-incr': .40, 'chin/chin-prominent-incr': .15}),
 'c longer, softer': mk({'head/head-oval': .25, 'head/head-scale-vert-incr': .25, 'head/head-fat-decr': .35, 'cheek/*cheek-volume-decr': .60, 'cheek/*cheek-inner-decr': .45, 'cheek/*cheek-bones-incr': .55, 'forehead/forehead-temple-decr': .45, 'forehead/forehead-scale-vert-incr': .20,
   'nose/nose-scale-vert-incr': .40, 'nose/nose-width2-decr': .20, 'nose/nose-width1-decr': .10, 'nose/nose-greek-incr': .20, 'nose/nose-point-down': .30, 'nose/nose-volume-decr': .15, 'eyes/*eye-trans-in': .15, 'eyes/*eye-eyefold-down': .60, 'eyes/*eye-eyefold-angle-down': .30, 'eyes/*eye-bag-incr': .60, 'eyes/*eye-height2-decr': .35, 'eyes/*eye-push1-in': .20,
   'eyebrows/eyebrows-trans-forward': .35, 'mouth/mouth-upperlip-volume-decr': .30, 'mouth/mouth-scale-horiz-incr': .12, 'mouth/mouth-laugh-lines-in': .50, 'ears/*ear-scale-vert-incr': .35, 'ears/*ear-lobe-incr': .60, 'chin/chin-prominent-incr': .20}),
}
