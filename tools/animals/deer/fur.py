"""The deer's paint: colour only, hair by hair (../goat/fur.py does the painting; here is only what grows where). Dark brown, paler below, a buff patch round the tail, a darker line along the back
[S: docs/animals/DEER.md 2]; the white spots are laid on by the game (SP.spots), for each deer its own. Lengths are at 1/1.57 of its size: .008 is a hair of 13 mm."""
import os,importlib.util,numpy as np
from skeleton import *
_s=importlib.util.spec_from_file_location('goat_fur',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../goat/fur.py'));_g=importlib.util.module_from_spec(_s);_s.loader.exec_module(_g)
S,G,noise,fbm,EYE=_g.S,_g.G,_g.noise,_g.fbm,_g.EYE
def zones(P,Nn,A):
    """dark, pale, black-tipped, rust, skin, length"""
    x,y,f=np.abs(P[:,0]),P[:,1],P[:,2];hd,nk,lf,lh,tl,ud=A.T;ny,nf,nx=Nn[:,1],Nn[:,2],Nn[:,0];Q=np.stack([x,y,f],1);r1,r2,r3=fbm(Q,28,3)-.5,fbm(Q,75,9)-.5,noise(Q,260,5)-.5;rag=r1*.6+r2*.6+r3*.35
    body=np.clip(1-hd-tl,0,1);legs=lf+lh
    # ---- the body: a darker line down the neck and the back, darker in front of the legs; belly, inner legs and the patch round the tail pale
    line=S(.024,.006,x+rag*.022)*np.where(f<.24,S(.25,.65,ny),S(-.35,.2,ny-.4*nf))*(y>.55)*body
    rump=np.sqrt((x/.070)**2+((y-.604)/.090)**2)+rag*.22;rp=S(1.03,.86,rump)*S(-.300,-.330,f+rag*.03)*(1-tl);edge=G(rump-1.13,.10)*S(-.290,-.325,f)*S(.50,.55,y)*(1-tl)                                # the patch and its darker rim
    front=np.maximum(lf*S(-.1,.6,nf+rag*.7)*S(.42,.35,y),lh*S(.05,.75,nf+rag*.7)*S(.42,.36,y))
    D=np.clip(np.maximum.reduce([line*.62,edge*.55,front*.50+.16*legs*S(.42,.30,y),.34*nk*S(.1,-.5,ny)*S(-.1,.5,nf)])+r1*.30*body,0,1)
    belly=S(-.35,-.80,ny+rag*.35)*S(.24,.16,f)*S(-.30,-.24,f)*(y<.53);inn=S(-.15,-.65,nx+rag*.4)*S(.50,.44,y)*S(.16,.21,y);groin=S(-.2,-.7,nx+rag*.3)*S(.60,.52,y)*S(-.10,-.16,f)*S(-.36,-.33,f)
    tuft=lh*np.exp(-(((y-.236)/.022)**2+((x-.074)/.013)**2)**1.4)*S(.0,-.6,nf-.4*nx)*.85                                                    # the brush of the gland below the hock, outside
    L=np.clip(np.maximum.reduce([belly*.80,inn*.42,groin*.75,rp*.96,tuft]),0,1)*(1-hd);D*=1-L
    under=S(.05,-.55,ny+.3*nf+rag*.3);tail=tl*under*.95;D=np.maximum(D,tl*S(-.2,.4,ny-.3*nf+rag*.3)*.35);L=np.maximum(L,tail)
    D*=1-.7*legs*G(y-.056,.011);L=np.maximum(L,legs*G(y-.056,.010)*.35)
    T=np.clip(body*(.16+.40*S(.44,.62,fbm(Q*np.array([1,1,.32]),42,21)))*S(.36,.60,y)+.20*nk,0,1)*(1-L)
    R=np.clip(.44+.55*(fbm(Q,11,31)-.5)+.20*nk*S(-.2,.5,ny)+.16*S(.4,.9,ny)*body+.25*edge+.45*rp+.10*legs,0,1)
    ln=.0088+.0030*S(.30,.42,y)*body+.0060*nk+.0045*nk*S(.2,-.5,ny)+.004*rp;ln=np.where(legs*(y<.36)>.4,.0055,ln);ln=np.where(tl>.4,.016,ln);ln=np.where((legs>.3)&(y<.104)&(y>.048)&(nf<-.1),.010,ln);ln=np.where(tuft>.35,.013,ln)
    K=ud*S(.478,.448,y)*.75+np.exp(-((x/.010)**2+((y-.632)/.022)**2))*S(-.372,-.384,f)*(1-tl)
    # ---- the face
    q=P.copy();q[:,0]=x;s=(q-HEAD_O)@HEAD_A/HS;b=(q-HEAD_O)@HEAD_B;nb_=Nn@HEAD_B;es=(EYE-HEAD_O)@HEAD_A/HS;eb=(EYE-HEAD_O)@HEAD_B;rg=r2*.7+r3*.5
    d=np.sqrt(((s-es)*HS)**2+((b-eb)*1.25)**2+((x-EYE[0]-.007)*.55)**2);Df=np.zeros(len(P));Lf=Df.copy()
    crown=S(.050,.015,s+rg*.02)*S(.000,.016,b+rg*.01);bridge=S(.026-.006*S(.09,.17,s),.012,x+rg*.012)*S(.05,.5,nb_)*S(.040,.070,s)*S(.190,.150,s+rg*.03);Df=np.maximum(crown*.40,bridge*.58)
    ring=G(d-.0190-rg*.004,.0065)*(.40+.45*S(.0,-.015,b-eb));Lf=np.maximum(Lf,ring*.62)
    # the gland before the eye: a dark bare slit from its inner corner, down the face
    g0,g1=np.array([(es+.0150)*HS,eb-.0040]),np.array([(es+.0300)*HS,eb-.0170]);ds,t=_g.seg(np.stack([s*HS,b],1),g0,g1);gland=S(.0040,.0016,ds+rg*.002)*(np.abs(nx)>.2);Df=np.maximum(Df,gland);Lf=np.maximum(Lf,G(ds-.0075,.0040)*(np.abs(nx)>.2)*.40)*(1-gland)
    muz=S(.158,.176,s+rg*.020)*S(-.004,-.016,b+rg*.008);chin=S(-.036,-.048,b+rg*.010)*S(.146,.166,s+rg*.015);throat=S(-.040,-.060,b+rg*.02)*S(.0,.05,s)*.20;Lf=np.maximum.reduce([Lf,muz*.70,chin*.95,throat]);Df=np.maximum(Df*(1-.8*muz),S(.160,.178,s+rg*.02)*S(-.012,.000,b)*.42)
    lipspot=G(s-.1700,.0085)*G(b+.0440,.0060)*S(.0060,.0110,x);Df=np.maximum(Df,lipspot*.85);Lf*=1-lipspot*.9                             # the dark spot at the side of the lower lip
    lash=S(.0142,.0122,d);fr=S(.1900,.1965,s+rg*.004);nu,nv=(x-.0150)*.62+(b+.0065)*.78,-(x-.0150)*.78+(b+.0065)*.62;nv=nv+34*nu*nu
    slit=np.sqrt((nu/.0078)**2+(nv/(.0028+.10*np.clip(nu+.004,0,.009)))**2);pad=fr*S(.0235,.0175,x+rg*.005)*S(-.0290,-.0235,b+rg*.003)*S(.0135,.0075,b+rg*.003)                                     # the bare black nose, round and between the nostrils
    lip=G(b-jawline(s),.0032)*S(.140,.156,s);phil=G(x,.0011)*S(.196,.202,s)*S(-.012,-.020,b);nos=S(1.15,.75,slit)*S(.184,.190,s)
    Kf=np.clip(np.maximum.reduce([lash,pad,lip*.9,gland*.8]),0,1);Lf*=1-np.clip(np.maximum(pad,lip)+nos,0,1);Df=np.maximum.reduce([Df*(1-pad),nos,phil*.8,lash*.9,pad*.55,lip*.6])
    gs,gb=s/.0062,b/.0060+.5*np.floor(s/.0062);dot=G(np.hypot(gs-np.round(gs),gb-np.round(gb)),.10)*S(.150,.160,s)*S(.188,.183,s)*S(-.034,-.030,b)*S(.000,-.006,b);Df=np.maximum(Df,dot*.7)
    Tf=.16+.15*S(.06,-.02,s);Rf=np.clip(.46+.7*(fbm(Q,30,41)-.5)+.30*crown+.15*bridge-.25*muz,0,1);lnf=.0036+.0050*S(.06,-.03,s)+.0045*crown
    z=lambda a,c: a*(1-hd)+c*hd
    return np.clip(z(D,Df),0,1),np.clip(z(L,Lf),0,1),np.clip(z(T,Tf*(1-Lf)),0,1),np.clip(z(R,Rf),0,1),np.clip(z(K,Kf),0,1),np.where(y<.0335,0,z(ln,lnf))
def hornpaint(u,v,w,h):
    """an antler: brown and grooved with little pearls below, paler above, every point rubbed to ivory. The beam runs from 0 to 1, the tines from .5 to 1"""
    q=np.stack([u.ravel()*.42,v.ravel()*.05,np.zeros(w*h)],1);n1=fbm(q*np.array([.20,1,1]),210,51).reshape(h,w);n2=fbm(q,70,52).reshape(h,w);gr=noise(q*np.array([.05,1,1]),620,53).reshape(h,w);pe=fbm(q*np.array([.8,1.6,1]),300,54).reshape(h,w)
    tip=S(.80,.97,u+.10*(n1-.5));low=S(.62,.05,u);dk=.34+.30*low+.55*(gr-.5)*(1-tip)+.35*(n2-.5);pearl=S(.58,.80,pe)*S(.60,.25,u)
    i=np.stack([np.clip(dk*(1-tip)-.16*pearl+S(.03,.0,u)*.3,0,1),np.clip(tip*.95+pearl*.14+.10*(n1-.4),0,1),np.clip(.52+.55*(n1-.5)+.45*(gr-.5),0,1),np.clip(.50+n2*.3,0,1)],2);return i,.40+.38*(gr-.5)*(1-tip)+.35*pearl-.10*tip
_g.hornpaint=hornpaint;_g.EARS=(.88,.10);_g.EARK=12;_g.HOOFD,_g.HOOFK=.86,.50;_g.SKIN=((.105,.090,.085),(.105,.090,.085))
_g.zones=zones;paint=_g.paint
# one coat: two hair colours, dark, pale, how strong dark, pale and rust stand (the same numbers as DEER16 in the game)
_g.COATS['stag']=((.165,.110,.072),(.375,.262,.170),(.058,.042,.034),(.66,.535,.375),.80,.90,.85,None);_g.COATS['hind']=((.205,.130,.080),(.440,.300,.188),(.070,.050,.038),(.72,.60,.44),.72,.90,.85,None);COATS=_g.COATS;colour=_g.colour
