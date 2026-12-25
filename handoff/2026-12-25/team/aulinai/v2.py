A=dict(eth={'caucasian': .47, 'african': .53}, sex=.0, age=25)
own0={
    'head/head-age-decr': .50, 'head/head-oval': .20, 'head/head-invertedtriangular': .40, 'head/head-fat-decr': .16, 'forehead/forehead-scale-vert-incr': .06, 'cheek/*cheek-bones-incr': .58, 'cheek/*cheek-trans-up': .30, 'cheek/*cheek-volume-decr': .10, 'cheek/*cheek-inner-decr': .10,
    'eyes/*eye-scale-incr': .40, 'eyes/*eye-height2-decr': .16, 'eyes/*eye-corner2-up': .38, 'eyes/*eye-trans-out': .06, 'eyebrows/eyebrows-trans-up': .20, 'eyebrows/eyebrows-angle-up': .10,
    'nose/nose-scale-vert-decr': .18, 'nose/nose-point-up': .26, 'nose/nose-curve-concave': .20, 'nose/nose-volume-decr': .20, 'nose/nose-scale-horiz-decr': .08, 'mouth/mouth-scale-horiz-incr': .32, 'mouth/mouth-scale-depth-decr': .36, 'mouth/mouth-lowerlip-volume-incr': .06, 'mouth/mouth-cupidsbow-incr': .22,
    'mouth/mouth-dimples-in': .42, 'mouth/mouth-angles-up': .55, 'mouth/mouth-trans-up': .10, 'chin/chin-width-decr': .62, 'chin/chin-prominent-incr': .42, 'chin/chin-height-decr': .06, 'ears/*ear-wing-incr': .22, 'neck/measure-neck-circ-decr': .10}
def mk(d, drop=(), **a): o={**own0, **d}; [o.pop(x,None) for x in drop]; return dict({**A, **a}, own=o)
V={'c1':mk({}),
 'c2':mk({'head/head-age-decr':.40,'head/head-invertedtriangular':.55,'cheek/*cheek-bones-incr':.75,'eyes/*eye-scale-incr':.55,'eyes/*eye-height2-decr':.30,'eyes/*eye-corner1-down':.15,'nose/nose-width1-decr':.15,'nose/nose-point-width-decr':.15,'mouth/mouth-scale-horiz-incr':.42,'mouth/mouth-angles-up':.75,'chin/chin-jaw-drop-decr':.20}),
 'c3':mk({'head/head-round':.20,'head/head-invertedtriangular':.30,'eyes/*eye-scale-incr':.50,'eyes/*eye-height2-decr':.05,'eyes/*eye-trans-out':.16,'nose/nose-width3-incr':.12,'nose/nose-scale-vert-decr':.28,'mouth/mouth-scale-horiz-incr':.42,'mouth/mouth-upperlip-volume-decr':.10,'chin/chin-width-decr':.75,'chin/chin-triangle':.15,'mouth/mouth-angles-up':.75}, eth={'caucasian':.50,'african':.50}),
}
