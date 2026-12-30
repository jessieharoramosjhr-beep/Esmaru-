"""The bull's paint: colour only, hair by hair (../goat/fur.py does the painting; here is only what grows where). Bulls were black or black-brown with a pale narrow stripe down the back and a pale ring round the muzzle
[S: docs/animals/BULLS.md 2]. Lengths are at two fifths of its size: .008 is a hair of 2 cm."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_fur',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/fur.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,G,noise,fbm,EYE=_g.S,_g.G,_g.noise,_g.fbm,_g.EYE
def zones(P,Nn,A):
    """dark, pale, black-tipped, rust, skin, length"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl,ud=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0];Q=np.stack([x,y,f],1);r1,r2,r3=fbm(Q,28,3)-.5,fbm(Q,75,9)-.5,noise(Q,260,5)-.5;rag=r1*.6+r2*.6+r3*.35
    body=np.clip(1-hd-tl,0,1)
    # ---- the body: blacker on neck, shoulder and legs, browner over the barrel and in the soft places
    stripe=S(.0125,.0060,x+rag*.010)*S(.25,.6,ny)*S(.330,.270,f+rag*.05)*(y>.55)*body*(.80+.5*r1)                                                         # the pale line down the back, from the shoulder to the tail
    L=stripe;D=np.clip(.30+.45*nk+.40*(lf+lh)*S(.42,.34,y)+.40*S(.20,.30,f)*body+.25*S(.030,.016,x)*S(.3,.7,ny)*body+r1*.5,0,1)*(1-L)
    saddle=S(.10,.02,f)*S(-.36,-.26,f)*S(.40,.50,y)*body;soft=S(-.2,-.7,ny)*(y<.47)*body+S(-.15,-.65,nx+rag*.4)*S(.50,.44,y)*S(.12,.16,y)
    R=np.clip(.30+.30*saddle+.45*soft+.6*(fbm(Q,11,31)-.5)-.12*nk,0,1);T=np.clip(.10+.25*body*S(.45,.62,fbm(Q*np.array([1,1,.32]),42,21)),0,1)
    ln=.0060+.0030*S(.42,.36,y)*body+.0050*nk*S(.1,.6,ny+.2)+.0030*nk+.0025*S(.62,.66,y)*body;ln=np.where((lf+lh)*(y<.34)>.4,.0052,ln);ln=np.where(tl>.4,np.where(y<.36,.022,.0055),ln);ln=np.where((lf+lh>.3)&(y<.100)&(y>.045)&(nf<-.1),.012,ln)
    K=ud*S(.440,.410,y)*.8+np.exp(-((x/.013)**2+((y-.600)/.030)**2))*S(-.380,-.395,f);K=np.maximum(K,lf*np.exp(-(((y-.212)/.020)**2+((x-.070)/.016)**2)**1.5)*S(.35,.70,nf)*.5)
    L=np.maximum(L,(lf+lh)*G(y-.058,.010)*.12*body)
    # ---- the face
    q=P.copy();q[:,0]=x;s=(q-HEAD_O)@HEAD_A/HS;b=(q-HEAD_O)@HEAD_B;nb_=Nn@HEAD_B;es=(EYE-HEAD_O)@HEAD_A/HS;eb=(EYE-HEAD_O)@HEAD_B
    d=np.sqrt(((s-es)*HS)**2+((b-eb)*1.25)**2+((x-EYE[0]-.006)*.55)**2);rg=r2*.7+r3*.5
    muz=S(.160,.187,s+rg*.030+.004*np.sin(b*160)-.10*np.clip(x-.030,0,.02))*S(.214,.206,s);chin=S(-.046,-.060,b+rg*.014)*S(.150,.178,s+rg*.02);Lf=np.clip(np.maximum(muz*1.05,chin*.9),0,1)                              # the pale ring round the muzzle
    Df=np.clip(.55+.6*S(.10,.02,s)-.35*S(.05,.10,s)*S(.16,.12,s)+rg*.5,0,1);bridge=S(.030,.014,x+rg*.010)*S(.05,.4,nb_)*S(.055,.080,s)*S(.150,.125,s);Df=np.maximum(Df*(1-.35*bridge),0)
    Df*=1-np.clip(Lf*1.1,0,1)
    ring=G(d-.0165-rg*.003,.0050);Rf=np.clip(.40+.35*bridge+.30*ring+.45*S(.04,-.01,s)*S(-.01,.015,b)+.7*(fbm(Q,30,41)-.5),0,1)
    lash=S(.0135,.0115,d);nu,nv=(x-.0262)*.45+(b-.0005)*.89,-(x-.0262)*.89+(b-.0005)*.45;nv=nv+30*nu*nu;fr=S(.1880,.1945,s+rg*.004)
    slit=np.sqrt((nu/.0100)**2+(nv/(.0042+.10*np.clip(nu+.005,0,.010)))**2);pad=fr*S(.0330,.0260,x+rg*.006)*S(-.0400,-.0340,b+rg*.004)*S(.0140,.0080,b+rg*.004)                       # the bare black nose between and round the nostrils
    lip=G(b-jawline(s),.0040)*S(.146,.162,s);phil=G(x,.0013)*S(.196,.202,s)*S(-.012,-.020,b);Kf=np.clip(np.maximum.reduce([lash,pad,lip*.9]),0,1);nos=S(1.15,.75,slit)*S(.182,.188,s)
    Lf*=1-np.maximum(pad,lip);Df=np.maximum.reduce([Df*(1-pad),nos,phil*.8,lash*.9,pad*.25]);Lf*=1-nos
    gs,gb=s/.0065,b/.0070+.5*np.floor(s/.0065);dot=G(np.hypot(gs-np.round(gs),gb-np.round(gb)),.10)*S(.150,.160,s)*S(.188,.183,s)*S(-.044,-.040,b)*S(.000,-.008,b);Df=np.maximum(Df,dot*.8)
    Tf=np.full(len(P),.08);curl=S(.060,.020,s+rg*.02)*S(-.012,.004,b)*S(.060,.048,x);lnf=.0030+.0025*S(.06,-.02,s)+.0070*curl
    z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(T,Tf*(1-Lf)),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),np.where(y<.0455,0,z(ln,lnf))
def hornpaint(u,v,w,h):
    """pale and smooth, a few rings and scars at the root, the last third going dark to a black tip"""
    q=np.stack([u.ravel()*.34,v.ravel()*.09,np.zeros(w*h)],1);n1=fbm(q*np.array([.18,1,1]),190,51).reshape(h,w);n2=fbm(q,46,52).reshape(h,w);n3=noise(q*np.array([.10,1,1]),520,53).reshape(h,w)
    ri=np.sin((u*.34+.012*n2)*2*np.pi/.015)*S(.26,.02,u);tip=S(.58,.90,u+.20*(n1-.5)+.10*(n2-.5));ck=S(.72,.80,n3)*S(.5,.1,u)
    i=np.stack([np.clip(tip*.96+.22*(.5-ri*.5)*S(.30,.02,u)+.30*(n2-.5)*S(.7,.3,u)+ck*.35,0,1),np.clip((.42+.25*(n1-.5))*(1-tip)*S(.0,.12,u),0,1),np.clip(.66+.40*(n1-.5)+.25*(n2-.5),0,1),np.clip(.4+n2*.3,0,1)],2);return i,.45+.12*ri-.20*ck+.18*(n1-.5)
_g.hornpaint=hornpaint;_g.EARS=(.10,.62);_g.HOOFD,_g.HOOFK=.92,.45;_g.SKIN=((.215,.198,.195),(.215,.198,.195))
_g.zones=zones;paint=_g.paint
# one coat: two hair colours, dark, pale, how strong dark, pale and rust stand (the same numbers as BULL16 in the game)
_g.COATS['black']=((.078,.066,.061),(.155,.114,.088),(.050,.045,.044),(.63,.565,.46),.85,.90,1.,None);_g.COATS['chestnut']=((.165,.080,.045),(.36,.19,.105),(.060,.036,.028),(.70,.60,.46),.80,.90,.8,None);COATS=_g.COATS;colour=_g.colour
