B={'eth':{'caucasian': .45, 'african': .55},'sex':.0,'age':25}
base={'head/head-oval': .55, 'head/head-scale-vert-incr': .15, 'cheek/*cheek-bones-incr': .30, 'cheek/*cheek-volume-decr': .15,
    'eyes/*eye-trans-out': .45, 'eyes/*eye-scale-incr': .55, 'eyes/*eye-corner1-up': .25, 'eyes/*eye-eyefold-down': .15,
    'nose/nose-scale-vert-decr': .30, 'nose/nose-width3-incr': .50, 'nose/nose-flaring-incr': .25, 'nose/nose-point-width-incr': .34, 'nose/nose-width2-incr': .14, 'nose/nose-scale-depth-decr': .12,
    'mouth/mouth-upperlip-volume-incr': .45, 'mouth/mouth-lowerlip-volume-incr': .55, 'mouth/mouth-scale-vert-incr': .25,'mouth/mouth-scale-horiz-incr': .15, 'chin/chin-width-decr': .30, 'chin/chin-height-incr': .20, 'chin/chin-bones-decr': .30}
def F(**k): e=dict(base); e.update(k.get('o',{})); return dict(B,**{**{q:v for q,v in k.items() if q!='o'},'own':e})
FACES=dict(a=F(), b=F(o={'head/head-triangular':0,'head/head-invertedtriangular':.35,'head/head-oval':.45,'forehead/forehead-scale-vert-decr':.3}), c=F(eth={'caucasian':.40,'african':.40,'asian':.20},o={'eyes/*eye-height2-incr':.25}))
soft={'cheek/*cheek-volume-decr':0,'cheek/*cheek-volume-incr':.12,'head/head-age-decr':.35,'eyes/*eye-scale-incr':.80,'eyes/*eye-trans-out':.65,'eyebrows/eyebrows-trans-up':.15,'nose/nose-base-up':.15,'cheek/*cheek-bones-incr':.40}
E2={'caucasian':.40,'african':.42,'asian':.18}
FACES.update(d=F(eth=E2,o=soft), e=F(eth=E2,o=dict(soft,**{'head/head-oval':.75,'head/head-scale-horiz-decr':.12,'chin/chin-height-incr':.32,'mouth/mouth-scale-vert-incr':.35,'mouth/mouth-cupidsbow-incr':.25,'eyes/*eye-height2-incr':.20,'eyes/*eye-eyefold-down':.25})),
 f=F(eth=E2,o=dict(soft,**{'head/head-oval':.45,'head/head-diamond':.25,'nose/nose-scale-vert-decr':.40,'nose/nose-curve-concave':.20,'nose/nose-point-up':.12,'mouth/mouth-upperlip-height-incr':.25,'mouth/mouth-lowerlip-height-incr':.25,'mouth/mouth-trans-up':.10,'eyes/*eye-corner1-up':.35})))
