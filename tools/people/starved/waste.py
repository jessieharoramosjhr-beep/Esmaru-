"""The legs of somebody who has starved (Jessie, 28 Dec 2026: "The thighs on the starved model need to be way skinnier ... You just be able to see like the bone type").
What is known [S]: muscle on both sides of the kneecap is gone, the kneecap stands out, the ground round it is sunk, the inside of the thigh is hollow (nutrition focused physical exam, severe loss); in the
Minnesota men about 41 % of the muscle of arm and thigh went, and they were far from the end (PMC7400818). The widths below are ours [G]: the thigh thinner than the knee, on a thigh bone some 2.8 cm across.
front is -z, the outside +x (on the right-hand side of the picture; the other leg is its mirror)"""
import numpy as np
from scipy.ndimage import gaussian_filter
S_=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); G_=lambda x,m,s:np.exp(-.5*((x-m)/s)**2)
#        y      in    out   front  back     (cm; how far the skin reaches)
T={'m':[(.16,14.3,19.9,-3.5,4.1),(.20,14.3,19.4,-3.6,3.2),(.26,13.7,19.4,-4.4,2.6),(.32,13.9,19.5,-5.2,1.4),(.38,13.9,19.8,-5.9,.8),(.44,13.6,20.1,-6.6,.5),(.50,12.4,20.3,-7.4,.7),(.55,10.8,19.7,-8.4,1.0),(.60,9.1,19.0,-10.2,.1),(.635,9.4,18.3,-10.0,-.8),(.66,10.1,17.4,-9.4,-1.4),(.70,10.7,16.7,-9.0,-2.1),(.76,10.7,16.7,-9.3,-2.2),(.80,10.5,16.5,-9.5,-2.1),(.84,10.2,16.6,-9.9,-1.6),(.875,9.2,16.8,-10.4,-.9),(.91,6.6,17.2,-11.0,.4)],
   'f':[(.16,None,None,None,None),(.26,9.2,14.0,-1.9,4.0),(.32,9.3,14.0,-2.6,3.4),(.38,9.4,14.5,-3.2,3.1),(.44,9.2,15.2,-3.8,3.0),(.50,8.5,15.4,-4.3,3.1),(.55,7.3,15.1,-5.4,3.2),(.60,5.8,14.7,-7.2,2.2),(.635,6.1,14.0,-7.0,1.4),(.66,6.9,13.3,-6.4,.7),(.70,7.8,12.8,-5.9,-.2),(.76,8.1,13.1,-6.2,-.1),(.80,8.3,13.4,-6.3,.0),(.85,8.2,13.9,-6.5,.3),(.89,7.8,14.6,-6.9,.9),(.925,6.6,15.6,-7.5,1.8),(.955,4.6,16.6,-8.2,2.8)]}
A=np.radians(np.arange(0,360,5.)); Y=np.arange(.10,1.01,.005)      # angle 0: outside, 90: front, 180: inside, 270: back
def waste(P,ref,sex,k=1.,say=print):
    """P moved; `ref` the dense surface it is measured on"""
    rows=[r for r in T[sex] if r[1] is not None]; ty=np.array([r[0] for r in rows]); I,O,F,B=(np.interp(Y,ty,[r[j] for r in rows])/100 for j in (1,2,3,4)); I,O,F,B=(gaussian_filter(v,2.2,mode='nearest') for v in (I,O,F,B))
    cx,cz=(I+O)/2,(F+B)/2; out=P.copy(); h=(Y[:,None])
    ca,sa=np.cos(A)[None],np.sin(A)[None]; rx=np.where(ca>0,(O-cx)[:,None],(cx-I)[:,None]); rz=np.where(sa>0,(cz-F)[:,None],(B-cz)[:,None]); n=2.15; R=(np.abs(ca/rx)**n+np.abs(sa/rz)**n)**(-1/n)
    d=lambda a:(np.degrees(A)[None]-a+180)%360-180; bump=lambda a,wa,lo,hi,e,amp:amp/100*G_(d(a),0,wa)*S_(lo-e,lo+e,h)*(1-S_(hi-e,hi+e,h))
    R=R+bump(78,14,.69,.88,.03,.55)+bump(120,17,.69,.82,.03,-.50)+bump(38,16,.68,.86,.03,-.48)                          # the thigh bone under what is left of the straight muscle, and a hollow on both sides of it
    R+=bump(90,11,.645,.70,.012,.42)+bump(130,17,.640,.690,.014,-.62)+bump(50,17,.640,.690,.014,-.55)                    # the sinew above the kneecap, sunk ground beside it
    R+=bump(90,19,.585,.625,.010,.38)+bump(138,13,.580,.630,.012,-.34)+bump(42,13,.580,.630,.012,-.32)+bump(176,20,.575,.625,.016,.32)+bump(4,20,.575,.625,.016,.26)      # the kneecap; the two knuckles of the bone
    R+=bump(308,11,.57,.72,.03,.36)+bump(236,11,.57,.72,.03,.36)+bump(272,15,.56,.70,.03,-.50)                           # behind the knee: two sinews and the pit between them
    R+=bump(6,9,.65,.82,.04,.20)+bump(152,11,.80,.90,.03,.45)+bump(122,15,.82,.90,.03,-.55)+bump(205,20,.74,.86,.04,-.45)   # the band down the outside; the cord at the groin with the hollow before it; the hollow inside of the thigh
    R+=bump(100,10,.18,.47,.04,.34)+bump(62,14,.20,.46,.04,-.30)+bump(135,16,.20,.46,.04,-.16)+bump(12,9,.24,.50,.04,.16)    # the shin's edge, sunk beside it; the thin bone outside
    for q in (1,-1):
        def polar(X):
            x,z=X[:,0]*q,X[:,2]; y=X[:,1]; c0,c1=np.interp(y,Y,cx),np.interp(y,Y,cz); u,v=x-c0,-(z-c1); return u,v,np.hypot(u,v),np.degrees(np.arctan2(v,u))%360,y,c0,c1
        u,v,r,a,y,_,_=polar(ref); on=(ref[:,0]*q>.004)&(y>.09)&(y<1.015)&((ref[:,0]*q<.205)|(y<.60)); i=np.round((y[on]-Y[0])/.005).astype(int).clip(0,len(Y)-1); j=np.round(a[on]/5).astype(int)%72; W=np.zeros((len(Y),72)); V=W.copy(); np.add.at(W,(i,j),1); np.add.at(V,(i,j),r[on])
        g=lambda M:gaussian_filter(M,(1.6,1.6),mode=('nearest','wrap')); C=g(V)/np.maximum(g(W),1e-6); C=np.where(g(W)>1e-4,C,R); f=np.clip(R/np.maximum(C,1e-4),.25,1.25)
        top=1-S_(*((.895,.968) if sex=='m' else (.935,1.0)),h)*np.ones_like(f); low=S_(.13,.24,h); f=1+(f-1)*top*low*k; f=gaussian_filter(f,(1.,.6),mode=('nearest','wrap'))
        u,v,r,a,y,c0,c1=polar(out); m=(P[:,0]*q>0)&(y>.10)&(y<(.965 if sex=='m' else 1.0))&((P[:,0]*q<.212)|(y<.60)); fy=((y-Y[0])/.005).clip(0,len(Y)-1.001); fa=a/5; i0=fy.astype(int); j0=fa.astype(int)%72; s,t=fy-i0,fa-np.floor(fa); j1=(j0+1)%72; ff=(f[i0,j0]*(1-s)+f[i0+1,j0]*s)*(1-t)+(f[i0,j1]*(1-s)+f[i0+1,j1]*s)*t
        out[m,0]=q*(c0+u*ff)[m]; out[m,2]=(c1-v*ff)[m]
    return out
