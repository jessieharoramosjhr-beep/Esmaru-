"""The ash wolf's paint: colour only, hair by hair (../goat/fur.py does the painting; here is only what grows where). A wolf's grey is made of banded hairs, pale below and black at the tip, longest over neck and shoulders: a dark saddle, tawny on nose, ears and the outside of the legs, pale cheeks, throat, belly and inner legs [S/G: docs/animals/WOLVES.md].
The tip of the tail is white, as the Falklands wolf's was [S]; that the ash wolf has it too is the game's own [G]."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_fur',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/fur.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,G,noise,fbm,EYE=_g.S,_g.G,_g.noise,_g.fbm,_g.EYE
def claws(x,y,f):
    """the claws, by where shape.paw sets them"""
    c=np.zeros(len(x))
    for X,f1,f0,w,r in ((.0555,.278,.180,.0245,.0112),(.0540,-.256,-.346,.0222,.0104)):
        for o,l in ((-.98,.80),(-.34,1.),(.34,1.),(.98,.80)): e=f0+(f1-f0)*l-r;c=np.maximum(c,(np.abs(x-(X+o*w*.84))<.0062)*(np.abs(f-(e+r*1.45))<r*.62)*(y<r*1.55)*1.)
    return c
def zones(P,Nn,A):
    """dark, pale, black-tipped, rust, skin, length"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl,ud=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0];Q=np.stack([x,y,f],1);r1,r2,r3=fbm(Q,20,3)-.5,fbm(Q,62,9)-.5,noise(Q,230,5)-.5;rag=r1*.6+r2*.6+r3*.4
    body=np.clip(1-hd-tl,0,1);leg=np.clip(lf+lh,0,1)
    # ---- the saddle: from the ruff to the croup, black tipped, its lower edge drawn down behind the shoulder and over the thigh
    lowr=.560-.050*np.exp(-((f-.115)/.055)**2)+.030*np.exp(-((f+.02)/.07)**2)-.040*np.exp(-((f+.27)/.06)**2)+.050*S(.24,.34,f);sad=S(lowr-.030,lowr+.040,y+rag*.110)*body
    spine=S(.034,.008,x+rag*.03)*S(.2,.7,ny)*(y>.60)*body;yoke=np.exp(-((f-.150-(.66-y)*.25)/.024)**2)*S(.50,.56,y)*S(.70,.66,y+.0*x)*body*(1-nk*.5)                                     # the darker band across the shoulders
    streak=fbm(Q*np.array([1,1,.36]),34,21)
    # ---- pale: belly, breast, throat, inner legs, a collar behind the cheek
    belly=S(-.30,-.80,ny+rag*.4)*S(.30,.22,f)*(y<.54);inn=S(-.10,-.60,nx+rag*.4)*S(.52,.44,y);breast=S(.15,.70,nf+rag*.5)*S(.24,.31,f)*S(.62,.52,y)*body*.55;thr=S(.25,-.40,ny-.35*nf+rag*.4)*nk;collar=nk*np.exp(-((f-.375+.35*(y-.74))/.026)**2)*S(.95,.4,ny+rag*.3)*.62
    butt=S(.050,.022,x+rag*.03)*S(-.345,-.372,f)*S(.60,.55,y)*(1-tl)*.6;L=np.clip(np.maximum.reduce([belly*.80,inn*.82*leg,inn*.5*S(.42,.40,y)*leg,breast*.70,thr*.80,collar,butt]),0,1)*(1-hd)
    D=np.clip(sad*(.26+.30*S(.40,.66,streak))+spine*.42+yoke*.30+r1*.24*body,0,1)*(1-L)
    T=np.clip(sad*(.52+.6*r1+.5*r2)+.20*body*(1-leg)+.30*nk*S(-.1,.5,ny),0,.95)*(1-L*.9)
    # ---- legs: tawny outside, a dusky streak down the front of the forearm, toes a little darker
    line=lf*np.exp(-((x-.058-.010*S(.2,.4,y))/.0075)**2)*S(.2,.8,nf+rag*.4)*S(.14,.18,y)*S(.36,.30,y);out=leg*S(.46,.38,y);D=np.maximum(D*(1-.75*out),line*.55);T=T*(1-.8*out);T=np.maximum(T,out*.10);L=np.maximum(L*(1-.0*out),out*(.20+.20*S(.12,.05,y))*(1-line))
    R=np.clip(.30+.40*out*S(-.3,.4,nx)+.16*S(.62,.50,y)*body*(1-leg)*(1-L)+.42*(fbm(Q,9,31)-.5)-.14*sad+.10*nk,0,1)
    ln=.0200+.0170*S(.05,.20,f)*body*S(.50,.62,y)+.0120*nk+.0050*belly+.0040*S(.62,.68,y)*body;ln=ln*(1-leg*S(.50,.36,y)*.72);ln=np.where((leg>.3)&(y<.20),.0062,ln);ln=np.where((leg>.3)&(y<.052),.0052,ln)
    # ---- the tail: grey above, its dark gland spot, dark to the end, then the white tip
    if tl.max()>0:
        end=S(.352,.325,y+rag*.05);dk=np.clip(.20+.30*S(-.2,-.8,nf+rag*.3)+.42*S(.44,.37,y+rag*.05)+.55*np.exp(-(((y-.570)/.022)**2+(x/.020)**2))*S(-.1,-.6,nf),0,.95)*(1-end);un=S(.05,.70,nf+rag*.4)*(1-end)*.45
        D=np.where(tl>.4,dk*(1-un),D);L=np.where(tl>.4,np.maximum(end*.98,un),L);T=np.where(tl>.4,(1-end)*(.5+.5*r1)*(1-un),T);R=np.where(tl>.4,.34*(1-end),R);ln=np.where(tl>.4,.0330,ln)
    pad=S(-.60,-.88,ny)*S(.024,.012,y);cl=claws(x,y,f)*leg;stop=lf*np.exp(-(((y-.150)/.0085)**2+((x-.0545)/.0070)**2)**1.5)*S(-.3,-.8,nf);K=np.maximum.reduce([pad*.9,cl,stop*.8,np.exp(-((x/.0085)**2+((y-.596)/.012)**2))*S(-.372,-.382,f)*(1-tl)*.8]);kk=np.maximum.reduce([pad,cl,stop]);D=np.maximum(D*(1-kk),kk*.92);L*=1-kk;ln=np.where(kk>.5,0,ln)
    # ---- the face: a grizzled brow, tawny nose, pale lips, chin, cheeks and spots over the eyes, a dark line drawn out from the eye
    q=P.copy();q[:,0]=x;s=(q-HEAD_O)@HEAD_A/HS;b=(q-HEAD_O)@HEAD_B;nb_=Nn@HEAD_B;es,eb,ex=EYES;rg=r2*.7+r3*.5
    u=(x-ex)*.78+(s-es)*HS*-.62;v=(b-eb)+.10*(x-ex);d=np.sqrt((u*.80)**2+(v*1.20)**2+(((x-ex)*.62+(s-es)*HS*.78)*.40)**2)      # how far from the eye, seen along the way it looks
    jl=jawline(s);crown=S(.090,.060,s+rg*.02)*S(.000,.022,b+rg*.012);nose_=S(.080,.110,s+rg*.015)*S(-.012,.000,b+rg*.008)
    brow=np.exp(-(((s-(es-.018))/.011)**2+((b-(eb+.017))/.010)**2+((x-(ex-.010))/.011)**2))*.72;under=G(d-.0215-rg*.004,.0070)*S(.004,-.010,b-eb)*.55
    cheek=S(.004,-.020,b+rg*.018)*S(.098,.070,s+rg*.02)*S(.0,.02,s);cheek*=1-.65*np.exp(-(((s-.052)/.011)**2))*S(.034,.050,x);muz=S(.098,.120,s+rg*.012)*S(-.010,-.021,b+rg*.008);chin=S(jl+.004,jl-.004,b)*S(.03,.07,s)
    Lf=np.clip(np.maximum.reduce([brow,under,cheek*.76,muz*.86,chin*.90]),0,1)
    c1=S(.0070,.0020,np.abs((b-eb)+(s-es)*HS*.52)+rg*.003)*S(-.004,.004,s-es)*S(.024,.012,s-es)*S(.018,.026,ex+.012-x)      # from the inner corner toward the nose
    tail_=S(.0055,.0015,np.abs((b-eb)-(es-s)*HS*.34)+rg*.003)*S(.010,.016,es-s)*S(.050,.026,es-s)*S(.030,.040,x)                    # from the outer corner toward the ear
    Df=np.clip(crown*(.26+.34*S(.40,.66,fbm(Q,60,23)))+nose_*(.12+.16*S(.012,.004,x))+c1*.55+tail_*.62+rg*.22,0,1)*(1-Lf*.85);Tf=np.clip(crown*.55+.18+rg*.6,0,.85)*(1-Lf)
    lash=S(.0120,.0100,d);tip=S(.1925,.1965,s+rg*.002);lea=tip*S(.0185,.0150,x+rg*.002)*S(-.0185,-.0150,b+rg*.0015);nos=np.sqrt(((x-.0090)/.0044)**2+((b+.0085)/.0036)**2);nos=S(1.15,.75,nos)*tip;phil=G(x,.0010)*S(.194,.200,s)*S(-.012,-.018,b)
    lip=G(b-jl,.0030)*S(.098,.118,s)*S(.206,.200,s);Kf=np.clip(np.maximum.reduce([lash*.9,lea,lip*.95]),0,1);kf=np.maximum.reduce([lash,lea,lip*.85]);Df=np.maximum.reduce([Df*(1-kf),lash*.95,lea*(.86+.10*r3),nos,phil,lip*.80]);Lf*=1-np.clip(kf,0,1)
    gs,gb=s/.0066,b/.0062+.5*np.floor(s/.0066);dot=G(np.hypot(gs-np.round(gs),gb-np.round(gb)),.11)*S(.140,.152,s)*S(.186,.180,s)*S(jl+.004,jl+.008,b)*S(-.014,-.018,b);Df=np.maximum(Df,dot*.75)
    Rf=np.clip(.34+.44*nose_+.20*S(.030,.055,s)*S(.10,.08,s)*S(-.01,.01,b)+.40*(fbm(Q,26,41)-.5),0,1);lnf=.0052+.0100*S(.055,-.005,s)+.0110*cheek*S(.075,.030,s)-.0022*S(.100,.140,s);lnf=np.where(Kf>.6,0,lnf)
    z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(T,Tf),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),z(ln,lnf)
def ears(u,ed,inn,n):
    """the back tawny with a dark rim, the hollow full of pale hair"""
    rim=S(.80,.97,ed+n*.25)*S(.20,.60,u)
    if inn: return np.clip(rim*.60+.20*S(.55,.10,ed)*S(.75,.10,u),0,1),np.clip(.42+.45*S(.45,.80,ed+n*.3)*S(.98,.86,ed+n*.2),0,1),.45*S(.75,.25,ed)*S(.0,.10,u)
    return np.clip(.20+.22*n+rim*.60+.30*S(.80,1.,u),0,1),np.clip(.25*S(.70,.9,ed)*S(.5,.2,u),0,1),np.zeros_like(u)
_g.EARP=ears;_g.EARK=30;_g.SKIN=((.100,.090,.088),(.100,.090,.088));_g.zones=zones;paint=_g.paint
# one coat each: two hair colours, dark, pale, how strong dark, pale and rust stand (the same numbers as WOLF16 in the game)
_g.COATS['dog']=((.235,.212,.186),(.500,.462,.405),(.052,.047,.045),(.735,.705,.640),.88,.90,.80,None);_g.COATS['she']=((.255,.222,.186),(.520,.470,.395),(.058,.050,.046),(.745,.710,.635),.80,.90,.95,None);COATS=_g.COATS;colour=_g.colour
def toothpaint(u,v,w,h):
    """in the horn's place on the plan: ivory, yellower and with a brown line at the gum"""
    n=fbm(np.stack([u.ravel()*.05,v.ravel()*.05,np.zeros(w*h)],1),260,61).reshape(h,w)-.5;return np.stack([np.clip(S(.10,.0,u)*.55+.10*n,0,1),np.clip(.80+.20*S(.1,.6,u)+.15*n,0,1),np.clip(.62+.24*S(.0,.5,u)+.12*n,0,1),np.full((h,w),.5)],2),np.full((h,w),.5)
_g.hornpaint=toothpaint
