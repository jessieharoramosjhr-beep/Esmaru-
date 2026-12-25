import runpy
F = runpy.run_path('/home/user/Esmaru-/tools/people/cast/willa-reed.py')['FACE']
def v(**k): return dict(F, own={**F['own'], **{a.replace('__', '/').replace('S_', '*'): b for a, b in k.items()}})
thin = {'mouth/mouth-upperlip-volume-decr': .70, 'mouth/mouth-lowerlip-volume-decr': .70, 'mouth/mouth-scale-vert-decr': .22, 'mouth/mouth-trans-backward': .24, 'mouth/mouth-angles-up': .26}
def w(d): return dict(F, own={**F['own'], **d})
V = {'now': F, 'thin lips': w(thin), 'thin, jowls': w({**thin, 'chin/chin-jaw-drop-incr': .30, 'neck/neck-double-incr': .35, 'cheek/*cheek-trans-down': .25, 'cheek/*cheek-trans-up': 0}),
     'more': w({**thin, 'chin/chin-jaw-drop-incr': .45, 'neck/neck-double-incr': .25, 'cheek/*cheek-volume-decr': .42, 'cheek/*cheek-inner-decr': .3, 'mouth/mouth-laugh-lines-in': .75, 'nose/nose-base-down': .12, 'head/head-age-incr': .9})}
