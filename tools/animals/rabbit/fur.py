"""The rabbit's paint: colour only, hair by hair (../goat/fur.py does the painting; here is only what grows where). Every hair of a wild rabbit is banded, grey below, then black, then buff, with a black tip, which makes the
grizzled grey-brown; rust-red on the nape, white below, a white scut that is dark on top [S: docs/animals/RABBITS.md 2]. Lengths are at four times its size: .020 is a hair that shows 5 mm of itself."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_fur',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/fur.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,G,noise,fbm,EYE=_g.S,_g.G,_g.noise,_g.fbm,_g.EYE
def zones(P,Nn,A):
    """dark, pale, black-tipped, rust, skin, length"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl,ud=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0];Q=np.stack([x,y,f],1);r1,r2,r3=fbm(Q,16,3)-.5,fbm(Q,44,9)-.5,noise(Q,150,5)-.5;rag=r1*.5+r2*.6+r3*.4
    body=np.clip(1-hd-tl,0,1);leg=np.clip(lf+lh,0,1)
    # ---- the body: darkest along the back, warmer and paler down the flank, white below
    low=S(.36,.29,y+rag*.05)*S(.10,-.45,ny+rag*.3)*body*(1-S(.25,.6,leg)*.6);inn=S(-.15,-.60,nx+rag*.3)*S(.44,.34,y)*S(.045,.11,y)*leg;chest=S(.24,.30,f)*S(.36,.26,y)*body*.6
    L=np.clip(np.maximum.reduce([low,inn*.85,chest*low]),0,1);back=S(.25,.80,ny)*S(.50,.60,y)*body
    D=np.clip(.10+.26*back+r1*.22+r2*.20,0,1)*(1-L)*(1-.8*S(.13,.07,y));T=np.clip(.34+.34*back+.55*r1+.5*r2,0,.95)*(1-L*.9)*(1-.85*S(.17,.10,y))
    nape=np.exp(-((f-.300)/.085)**2)*S(.075,.030,x+rag*.03)*S(.1,.5,ny)*S(.53,.58,y)
    R=np.clip(.42+.58*nape+.14*S(.55,.40,y)*S(.26,.34,y)*body+.20*S(.24,.12,y)*leg-.08*back+.26*(fbm(Q,7,31)-.5),0,1);T=T*(1-nape*.8);D=D*(1-nape*.8)
    ln=.0210+.0060*S(.42,.32,y)*body;ln=ln*(1-leg*S(.30,.17,y)*.55);ln=np.where(y<.060,.0085,ln)
    sole=S(-.55,-.85,ny)*S(.040,.018,y);L=L*(1-sole);D=np.maximum(D,sole*.25);R=np.maximum(R,sole*.62);claw=leg*S(.60,.85,nf)*S(.030,.018,y)*S(.010,.004,y*.0+.006);D=np.maximum(D,0*claw);K=np.zeros(len(P))
    # ---- the scut: dark above and behind where it lies against the rump, white below
    up=S(-.25,.35,nf+rag*.4)*tl;Lt=tl*(1-up);L=np.maximum(L*(1-tl),Lt);D=np.where(tl>.4,up*.85,D);T=np.where(tl>.4,up*.6,T);ln=np.where(tl>.4,.026,ln);L=np.maximum(L,body*np.exp(-((x/.055)**2+((y-.44)/.07)**2))*S(-.40,-.43,f)*.95)
    # ---- the face: grizzled brow and nose, a pale ring round the eye, grey-white muzzle and throat, a dark whisker field
    q=P.copy();q[:,0]=x;s=(q-HEAD_O)@HEAD_A/HS;b=(q-HEAD_O)@HEAD_B;nb_=Nn@HEAD_B;es=(EYE-HEAD_O)@HEAD_A/HS;eb=(EYE-HEAD_O)@HEAD_B
    d=np.sqrt(((s-es)*HS)**2+((b-eb)*1.12)**2+((x-.078)*.45)**2);rg=r2*.6+r3*.5
    ring=S(.043,.033,d+rg*.008)*S(.021,.026,d)*(.30+.24*S(.0,-.02,b-eb));under=S(-.060,-.086,b+rg*.022)*S(.02,.05,s);muz=S(.165,.196,s+rg*.022)*S(.004,-.020,b+rg*.02);spot=np.exp(-(((s-.150)/.018)**2+((b+.022)/.022)**2))*.35
    Lf=np.clip(np.maximum.reduce([ring*.92,under,muz*.52,spot]),0,1);brow=S(-.004,.024,b)*S(.03,.3,nb_)
    Df=np.clip(.12+.24*brow+.10*S(.15,.18,s)*S(.030,.012,x)+rg*.5,0,1)*(1-Lf);Tf=np.clip(.32+.30*brow+rg*.8,0,.9)*(1-Lf)
    lash=S(.0245,.0205,d);slit=np.exp(-((x-.014-.35*np.clip(b+.030,-.02,.02))/.0055)**2)*S(.1930,.1985,s)*S(-.046,-.036,b)*S(-.010,-.018,b);phil=G(x,.0030)*S(.196,.202,s)*S(-.036,-.044,b);lip=G(b-jawline(s)+.004,.0032)*S(.158,.182,s)*.75
    Kf=np.clip(np.maximum.reduce([lash*.8,slit*.9,phil*.9,lip*.7]),0,1);Df=np.maximum.reduce([Df,lash*.95,slit,phil*.7,lip*.55]);Lf*=1-np.maximum.reduce([slit,phil,lip,lash])
    Rf=np.clip(.42+.46*S(.03,-.01,s)*S(-.01,.03,b)+.22*S(.044,.030,d)+.34*(fbm(Q,24,41)-.5),0,1);lnf=.0125-.0060*S(.10,.19,s)+.0030*S(.05,-.01,s)
    z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(T,Tf),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),z(ln,lnf)
def ears(u,ed,inn,n):
    """the back like the brow, a thin black rim toward the tip; the hollow thinly haired, skin and small veins showing, a pale fringe along the edge"""
    rim=S(.86,.97,ed+n*.25)*S(.35,.75,u);tip=S(.90,.985,u+n*.05)
    if inn: return np.clip(rim*.75+tip*.8+.22*S(.55,.10,ed)*S(.75,.10,u),0,1),np.clip(.80*S(.62,.80,ed+n*.3)*S(.95,.86,ed+n*.2)+.10,0,1),.95*S(.85,.45,ed)*S(.0,.10,u)
    return np.clip(.34+.14*n+rim*.6+tip*.65,0,1),np.clip(.40*S(.70,.9,ed)*S(.6,.3,u),0,1),np.zeros_like(u)
_g.EARP=ears;_g.EARK=34;_g.SKIN=((.52,.37,.32),(.52,.37,.32));_g.zones=zones;paint=_g.paint
# one coat each: two hair colours, dark, pale, how strong dark, pale and rust stand (the same numbers as RABBIT16 in the game)
_g.COATS['rabbit']=((.275,.230,.185),(.610,.520,.405),(.070,.060,.052),(.86,.835,.785),.80,.95,.80,None);_g.COATS['hare']=((.375,.300,.215),(.760,.640,.470),(.070,.058,.050),(.90,.87,.80),.66,.95,.75,None);COATS=_g.COATS;colour=_g.colour
