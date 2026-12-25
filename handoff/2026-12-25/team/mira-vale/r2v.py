import sys, copy; sys.path.insert(0,'/home/user/Esmaru-/tools/people')
from cast import CAST
def m(who, **k):
    f=copy.deepcopy(CAST[who].FACE); f['own']=dict(f['own']); f['who']=who
    for a,v in k.items():
        a=a.replace('__','/').replace('S_','*').replace('_','-'); f['own'][a]=v
    return f
old=dict(mouth__mouth_upperlip_volume_incr=.22, mouth__mouth_upperlip_height_incr=.06, mouth__mouth_lowerlip_volume_incr=.32, mouth__mouth_lowerlip_height_incr=.04, nose__nose_hump_incr=.06, cheek__S_cheek_volume_decr=.10)
V={
'old now': m('mira-vale'),
'old, critic': m('mira-vale',**old),
'old, critic + softer brow bone, slimmer chin': m('mira-vale',**{**old,'chin__chin_width_decr':.20,'chin__chin_prominent_incr':.04}),
'young now': m('ralena-young'),
'young, critic': m('ralena-young',eyes__S_eye_scale_incr=.14,eyes__S_eye_eyefold_down=.32),
}
