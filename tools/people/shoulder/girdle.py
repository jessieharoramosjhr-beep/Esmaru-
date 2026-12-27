"""How collar bone, shoulder blade and upper arm stand when his left arm points somewhere (tool axes: x to his left, y up, z to the front). Numbers: docs/research/BODY-ANATOMY.md, How the shoulder moves"""
import numpy as np
from scipy.spatial.transform import Rotation as Ro
SC=np.array([.022,1.418,.018]); AC=np.array([.160,1.433,-.036]); G0=np.array([.180,1.393,-.046]); O3=np.array([.19655,1.41456,-.05616]); E0=np.array([.19655,1.18185,-.05616])
def interp(x,xs,ys):
    from scipy.interpolate import PchipInterpolator; return float(PchipInterpolator(xs,ys)(np.clip(x,xs[0],xs[-1])))
def rig(la,lz,ry=0.):
    """the rig's own turn of the upper arm against the chest, in tool axes. The game's axes are x and z the other way round; there R = Ry Rx Rz, column vectors. la: up in front; lz: the game's own sign, his left arm goes out with lz below 0"""
    M=(Ro.from_euler('y',ry)*Ro.from_euler('x',la)*Ro.from_euler('z',lz)).as_matrix(); F=np.diag([-1.,1,-1]); return F@M@F
CORNERS=np.array([(.070,1.412,-.086),(.100,1.268,-.098),(.160,1.385,-.066)])
def lie(Rs,AC1):
    """the blade slides on the ribs: turned a little about the end of the collar bone until its inner edge and its tip lie as near the ribs as they do at rest"""
    from lat import rib; from scipy.optimize import least_squares
    pts=np.array([CORNERS[0],CORNERS[1],(CORNERS[0]+CORNERS[1])/2,(.112,1.300,-.092)]); want=np.array([.024,.026,.024,.026]); n=np.cross(pts[1]-pts[0],CORNERS[2]-pts[0]); n=Rs@(n/np.linalg.norm(n))
    f=lambda v:np.r_[(rib((pts-AC)@(Ro.from_rotvec(v).as_matrix()@Rs).T+AC1)[0]-want)*100,v*.15,(v@n)*3]
    return Ro.from_rotvec(least_squares(f,np.zeros(3)).x).as_matrix()@Rs
def girdle(R):
    """R: the arm's turn (tool axes). Back: 4 affine maps (A, t): collar bone, blade, upper arm (true), and the rig's own"""
    d=R@np.array([0,-1.,0]); up=np.degrees(np.arccos(np.clip(-d[1],-1,1))); h=np.hypot(d[0],d[2]); fr=d[2]/(h+1e-9) if h>1e-6 else 0.; side=d[0]/(h+1e-9) if h>1e-6 else 0.; k=np.clip(h*2,0,1)
    away=1. if d[2]>-.3 or up>100 else 1.
    lift=interp(up,[0,25,60,90,120,150,180],[0,.5,4,7.5,11,13.5,15]); turn=interp(up,[0,25,60,90,120,150,180],[0,1.5,11,22,34,43,49])
    # forward reach takes the blade round the ribs, an arm to the side or right up draws it back
    lev=np.sin(np.radians(min(up,180))); pro=lev*(k*(5*max(fr,0)-9*max(-fr,0)*1.4)+ 14*max(0,-side)*k) - interp(up,[0,60,120,180],[0,2,6,9]) *(1-.5*max(fr,0)*lev)
    tilt=interp(up,[0,60,120,180],[0,2,9,15]); roll=interp(up,[0,60,120,180],[0,4,16,24])
    # collar bone: up about the axis from front to back, forward about the upright one
    Rc=Ro.from_euler('y',-np.radians(pro))*Ro.from_euler('z',np.radians(lift)); ax=(AC-SC)/np.linalg.norm(AC-SC); Rc=Rc*Ro.from_rotvec(-ax*np.radians(roll)); Rc=Rc.as_matrix(); tc=SC-Rc@SC; AC1=Rc@AC+tc
    # blade: turns in its own plane (its back looks out and back, 35 degrees from straight back), tips back, and lies round the ribs as it comes forward
    n=np.array([np.sin(np.radians(35)),0,-np.cos(np.radians(35))]); g=np.array([np.cos(np.radians(35)),0,np.sin(np.radians(35))])
    Rs=Ro.from_euler('y',-np.radians(.9*pro+interp(up,[0,90,180],[0,8,20])*(.6+.4*max(fr,0))))*Ro.from_rotvec(-n*np.radians(turn))*Ro.from_rotvec(-g*np.radians(tilt)); Rs=lie(Rs.as_matrix(),AC1); ts=AC1-Rs@AC; G1=Rs@G0+ts
    E1=R@(E0-O3)+O3; a0=E0-G0; a1=E1-G1; r1=R@a0; r1/=np.linalg.norm(r1); u=a1/np.linalg.norm(a1); c=np.cross(r1,u); s=np.linalg.norm(c); Q=Ro.from_rotvec(c/(s+1e-12)*np.arctan2(s,r1@u)).as_matrix()@R
    ax0=a0/np.linalg.norm(a0); st=np.linalg.norm(a1)/np.linalg.norm(a0); Rh=Q@(np.eye(3)+(st-1)*np.outer(ax0,ax0)); th=G1-Rh@G0
    return dict(clav=(Rc,tc),blade=(Rs,ts),hum=(Rh,th),rig=(R,O3-R@O3),up=up,stretch=st,G=G1,AC=AC1)
if __name__=='__main__':
    from lat import rib; print('rest',rib(CORNERS)[0].round(4))
    for nm,a in (('front 30',(.52,-.08)),('front 60',(1.05,-.08)),('front 90',(1.57,-.08)),('front 120',(2.09,-.08)),('front 150',(2.62,-.08)),('front 180',(3.1,-.08)),('side 90',(0,-1.57)),('side 150',(0,-2.62)),('between',(1.1,-1.0)),('behind',(-.6,-.1)),('across',(1.2,.7))):
        g=girdle(rig(*a)); b=lambda m,p:(m[0]@np.array(p)+m[1]).round(3); print(nm,'lift',round(g['up']),'end of collar bone',g['AC'].round(3),'ball',g['G'].round(3),'tip of blade',b(g['blade'],[.100,1.265,-.098]),'inner edge',b(g['blade'],[.065,1.385,-.098]),'off the ribs',rib(CORNERS@g['blade'][0].T+g['blade'][1])[0].round(3),'length',round(g['stretch'],3),'elbow',b(g['hum'],E0))
