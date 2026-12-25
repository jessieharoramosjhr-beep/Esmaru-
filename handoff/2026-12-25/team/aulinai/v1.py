import sys
A=dict(eth={'caucasian': .47, 'african': .53}, sex=.0, age=25)
own0={
    'head/head-invertedtriangular': .30, 'head/head-oval': .10, 'head/head-fat-decr': .20, 'forehead/forehead-scale-vert-incr': .10, 'cheek/*cheek-bones-incr': .62, 'cheek/*cheek-trans-up': .30, 'cheek/*cheek-volume-decr': .24, 'cheek/*cheek-inner-decr': .14,
    'eyes/*eye-scale-incr': .62, 'eyes/*eye-corner2-up': .38, 'eyes/*eye-trans-out': .06, 'eyebrows/eyebrows-trans-up': .22, 'eyebrows/eyebrows-angle-up': .12,
    'nose/nose-scale-vert-decr': .20, 'nose/nose-point-up': .30, 'nose/nose-curve-concave': .22, 'nose/nose-width3-incr': .06, 'mouth/mouth-scale-horiz-incr': .30, 'mouth/mouth-upperlip-volume-incr': .06, 'mouth/mouth-lowerlip-volume-incr': .20, 'mouth/mouth-cupidsbow-incr': .22,
    'mouth/mouth-dimples-in': .42, 'mouth/mouth-angles-up': .34, 'chin/chin-width-decr': .52, 'chin/chin-prominent-incr': .08, 'chin/chin-height-decr': .08, 'ears/*ear-wing-incr': .22, 'neck/measure-neck-circ-decr': .10}
def w(**k): return k
def mk(d, drop=(), **a): o={**own0, **d}; [o.pop(x,None) for x in drop]; return dict(A, own=o, **a)
V={'now':mk({}),
 'young':mk({'head/head-age-decr':.30,'head/head-oval':.25,'eyes/*eye-scale-incr':.35,'chin/chin-prominent-incr':.35,'mouth/mouth-scale-depth-decr':.30,'mouth/mouth-upperlip-volume-incr':.0,'mouth/mouth-lowerlip-volume-incr':.10,'cheek/*cheek-volume-decr':.08}),
 'young2':mk({'head/head-age-decr':.55,'head/head-oval':.20,'head/head-invertedtriangular':.45,'eyes/*eye-scale-incr':.45,'eyes/*eye-height2-decr':.15,'chin/chin-prominent-incr':.45,'chin/chin-width-decr':.70,'mouth/mouth-scale-depth-decr':.40,'mouth/mouth-lowerlip-volume-incr':.05,'nose/nose-volume-decr':.25,'nose/nose-width3-decr':.10,'cheek/*cheek-volume-decr':.10,'mouth/mouth-angles-up':.50}, drop=('nose/nose-width3-incr',)),
}
