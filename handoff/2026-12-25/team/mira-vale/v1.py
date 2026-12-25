import runpy, copy
C='/home/user/Esmaru-/tools/people/cast/'
def f(w): return runpy.run_path(C+w+'.py')['FACE'] if w!='mira-vale' else runpy.run_path(C+w+'.py')['FACE']
def m(w, eth=None, **k):
    F=copy.deepcopy(f(w)); F['who']=w
    if eth: F['eth']={'caucasian':eth,'african':1-eth}
    for a,b in k.items(): 
        g,n=a.split('__'); n=n.replace('S_','*').replace('_','-'); F['own'][g+'/'+n]=b
    return F
V={
'old: before': m('mira-vale'),
'old: sculptor': m('mira-vale',.42,nose__nose_width3_incr=.55,nose__nose_point_width_incr=.40,nose__nose_width2_incr=.20,nose__nose_scale_depth_decr=.12,mouth__mouth_lowerlip_volume_incr=.40,mouth__mouth_upperlip_volume_incr=.30,mouth__mouth_lowerlip_height_incr=.12,cheek__S_cheek_bones_incr=.90,eyes__S_eye_scale_incr=.12,eyes__S_eye_eyefold_down=.60,eyes__S_eye_corner2_down=0),
'old: player': m('mira-vale',.42,nose__nose_width3_incr=.35,nose__nose_flaring_incr=.15,nose__nose_point_width_incr=.30,nose__nose_point_down=.25,nose__nose_hump_incr=.12,mouth__mouth_upperlip_volume_incr=.35,mouth__mouth_upperlip_height_incr=.25,mouth__mouth_lowerlip_volume_incr=.45),
'old: mixed A': m('mira-vale',.42,nose__nose_width3_incr=.50,nose__nose_flaring_incr=.12,nose__nose_width2_incr=.18,nose__nose_point_width_incr=.34,nose__nose_point_down=.22,nose__nose_hump_incr=.10,mouth__mouth_upperlip_volume_incr=.32,mouth__mouth_upperlip_height_incr=.15,mouth__mouth_lowerlip_volume_incr=.42,mouth__mouth_lowerlip_height_incr=.10,cheek__S_cheek_bones_incr=.85,eyes__S_eye_scale_incr=.12,eyes__S_eye_eyefold_down=.60,eyes__S_eye_corner2_down=0,eyes__S_eye_corner1_down=.12),
}
