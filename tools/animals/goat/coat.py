"""The coat: which way the hair lies, how long it is, where the markings are (the Taburiente and Desertas goats, docs/animals/GOATS.md), the loose locks, and the map of hairs."""
import numpy as np, numba as nb
from skeleton import *
_n=lambda a: a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grp(W,*n): return sum(W[:,N[m]] for m in n)
def _head(V): return (V-HEAD_O)@HEAD_A/.93,(V-HEAD_O)@HEAD_B
def flow(V,Nn,W):
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];z=np.zeros(len(V));trunk=np.stack([z,-.10-.95*S(.05,.12,x)*1.-.0*y,-1+z],1)
    neck=np.tile(np.array([0,-.80,-.62]),(len(V),1));leg=np.tile(np.array([0,-1.,-.10]),(len(V),1));face=-HEAD_A+HEAD_B*.12+np.stack([.45*S(.0,.03,x),z,z],1);tail=np.tile(np.array([0,.05,-1.]),(len(V),1))
    a=grp(W,'neck1','neck2','neck3')[:,None];b=grp(W,'humerusR','radiusR','cannonR','pasternR','hoofR','tibiaR','metatarsusR','hpasternR','hhoofR')[:,None]+.6*grp(W,'femurR','scapulaR')[:,None];h=grp(W,'head','jaw')[:,None];t=grp(W,'tail','tailtip')[:,None]
    d=trunk*np.clip(1-a-b-h-t,0,1)+_n(neck)*a+leg*b+_n(face)*h+tail*t;d=_n(d);d=d-Nn*(d*Nn).sum(1,keepdims=True);return _n(d)
def hairlen(V,W):
    s,b=_head(V);h=grp(W,'head','jaw');low=np.clip((V[:,1]-.08)/.25,0,1);L=.010+.014*low;L=L*(1-h)+h*(.0045+.006*S(.10,.0,s));return np.where(V[:,1]<.036,0.,L)
def masks(V,Nn,W,A):
    """stripe, band, pale, ao, horn, bare, face, eye (0 to 1)"""
    import shape
    x,y,f=np.abs(V[:,0]),V[:,1],V[:,2];s,b=_head(V);hd=grp(W,'head','jaw');nk=grp(W,'neck1','neck2','neck3');M=np.zeros((len(V),8));top=S(.55,.90,Nn[:,1])
    back=np.where(f<.24,S(.024,.010,x)*(y>.56),S(.020,.008,x)*(Nn[:,1]>-.1))*(1-hd);tail=grp(W,'tail','tailtip');M[:,0]=np.clip(back+tail*S(-.3,.4,Nn[:,1]),0,1)
    sh=np.exp(-((f-(.205+.10*(.60-y)))/.036)**2)*S(.36,.46,y)*S(.010,.03,x);thr=S(.0,-.6,(Nn[:,2]*-1.))*nk*S(.055,.02,x);chest=S(.5,.9,Nn[:,2])*S(.24,.30,f)*(y<.60)*(y>.36)*(1-nk)
    legf=grp(W,'radiusR','cannonR','pasternR')*S(-.1,.6,Nn[:,2])*.9+grp(W,'tibiaR','metatarsusR','hpasternR')*S(-.0,.7,Nn[:,2])*.9;low=S(.13,.08,y)*(y<.2)
    fl=np.exp(-((y-(.445-.05*(f+.05)))/.020)**2)*(f<.10)*(f>-.17)*(1-top)*.75      # the dark line where flank meets belly
    M[:,1]=np.clip(sh*(1-nk*.5)+thr+chest*.9+legf+low*.7+fl,0,1)
    bel=S(-.35,-.8,Nn[:,1])*(f<.16)*(f>-.24)*(y<.47)*(1-hd);inn=S(-.25,-.7,Nn[:,0])*(y<.46)*(y>.13);rump=np.exp(-(((x-.03)/.04)**2+((y-.55)/.07)**2))*(f<-.36);M[:,2]=np.clip(bel+inn*.8+rump*.7+hd*(np.exp(-((s-.186)/.020)**2)*.55+np.exp(-(((s-.080)/.026)**2+((b-.013)/.020)**2+((x-.045)/.02)**2))*.75+S(-.045,-.062,b)*.6),0,1)
    ao=np.zeros(len(V))
    for d,w in ((.006,.25),(.015,.25),(.035,.25),(.07,.25)): ao+=w*np.clip(np.array([shape.field(*A,*p) for p in V+Nn*d])/d,0,1)
    M[:,3]=np.clip(ao*1.12,.12,1);M[:,4]=S(.0365,.0335,y)
    nos=hd*S(.192,.200,s)*S(-.030,-.022,b);lip=hd*np.exp(-((b+.0335)/.0042)**2)*S(.150,.165,s);cal=grp(W,'cannonR','radiusR')*np.exp(-(((y-.222)/.017)**2+((x-.066)/.011)**2))*S(.35,.7,Nn[:,2]);ud=W[:,N['udder']]*S(.45,.41,y)*.8;lid=hd*np.exp(-(((s-.080)/.0165)**2+((b-.013)/.0095)**2)**2)*S(.036,.041,x);an=np.exp(-((x/.012)**2+((y-.60)/.03)**2))*(f<-.38)
    M[:,5]=np.clip(nos+lip+cal+ud+lid+an,0,1);M[:,6]=hd*S(.0,.05,s);M[:,7]=.5*hd*S(.0042,.0030,np.abs(b+.0335))*S(.155,.170,s)*S(.030,.022,x)*S(.75,.95,np.abs(Nn@HEAD_B));return M
CARD=np.dtype([('p','<i2',3),('l','u1'),('b','u1'),('n','i1',3),('s','u1'),('d','i1',3),('k','u1'),('j','u1',4),('w','u1',4),('m','u1',4)])     # 32 bytes: root, length (1 = 1 mm), width (1 = 0.1 mm), out, chance, lie, stiffness, bones, weights, stripe band pale ao
def cards(kind,V,Nn,al,F,i4,w8,seed=3):
    """locks of hair standing off the coat: a thin scatter over the body for its outline, and the crest, beard, mane, fringe, tail and breeches where the hair is long"""
    r=np.random.default_rng(seed+kind);W=al['w'];m=al['m'];ok=(al['h']>0)[F].all(1)&(m[:,4][F].max(1)<.1)&(m[:,7][F].max(1)<.1)&(m[:,5][F].mean(1)<.5);T=F[ok];a=np.linalg.norm(np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]),axis=1)/2
    C=lambda k: (k[T].mean(1));buck,kid=kind==1,kind==2;g=.58 if kid else 1.
    R0=al['rest'];x,y,f=np.abs(C(R0[:,0])),C(R0[:,1]),C(R0[:,2]);nn=_n(Nn[T].mean(1));s=(R0[T].mean(1)-HEAD_O)@HEAD_A/.93;b=(R0[T].mean(1)-HEAD_O)@HEAD_B
    hd=C(grp(W,'head','jaw'));nk=C(grp(W,'neck1','neck2','neck3'));tl=C(grp(W,'tail','tailtip'));L0=C(al['h']);out=[]
    REG=[('coat',np.where(hd>.3,.35,1.)*np.where(y<.30,.55,1.),2600,1.35*L0+.002,.0052,.10),
     ('crest',(x<.010)*(nn[:,1]>-.2)*(hd<.5)*((f<.30)*(f>-.30)*(y>.60)+(nk>.35)*(nn[:,2]<.2)),0 if kid else 620,.042 if not buck else .050,.0050,.62),
     ('beard',(hd>.5)*(s>.105)*(s<.168)*(b<-.045)*(x<.014),0 if kid else (420 if buck else 120),.165 if buck else .075,.0045,.30),
     ('mane',((nk>.4)*(nn[:,2]>.15)*(x<.05)+(f>.24)*(y>.38)*(y<.56)*(nn[:,2]>.35)*(hd<.3))>0,900 if buck else 160,.085 if buck else .030,.0060,.20),
     ('fringe',(nn[:,1]<-.35)*(f>-.18)*(f<.20)*(y<.45)*(y>.36),260 if kid else 520,.030,.0055,.25),
     ('breech',(f<-.30)*(y>.40)*(y<.60)*(nn[:,2]<-.35),140 if kid else (560 if buck else 380),.040 if buck else .030,.0058,.22),
     ('tail',tl>.6,160 if kid else 320,.048,.0048,.40),('brow',(hd>.5)*(s>-.01)*(s<.052)*(b>.028)*(x<.030),60 if kid else (260 if buck else 170),.030 if buck else .022,.0046,.35)]
    for nm,d,n,L,wd,st in REG:
        p=a*d;n=int(n)
        if n==0 or p.sum()<=0: continue
        t=r.choice(len(T),n,p=p/p.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k],v[k]=1-u[k],1-v[k];B=np.stack([1-u-v,u,v],1);I=T[t];o=np.zeros(n,CARD);mix=lambda A: (A[I]*B[:,:,None]).sum(1);nr=_n(mix(Nn));fl=_n(mix(al['f']))
        fl=_n(fl+r.normal(0,.16,(n,3)))
        if nm=='beard': fl=_n(np.array([0,-1.,-.12])+r.normal(0,.10,(n,3)))
        if nm=='crest': fl=_n(np.array([0,.35,-1.])+nr*.5+r.normal(0,.14,(n,3)))
        if nm in('mane','fringe','breech'): fl=_n(fl*.5+np.array([0,-.9,0])+r.normal(0,.10,(n,3)))
        l=(L[t] if np.ndim(L) else L)*r.uniform(.65,1.15,n)*(g if nm!='coat' else .75 if kid else 1.)
        if nm=='beard': l*=np.clip(1-np.abs(s[t]-.135)/.045,.45,1)
        o['p']=np.round((mix(V)-nr*.0015)*20000);o['l']=np.clip(l*1000,2,255);o['b']=np.clip(wd*(g if kid else 1)*10000*r.uniform(.8,1.2,n),6,255);o['n']=np.round(nr*127);o['d']=np.round(fl*127);o['s']=r.integers(0,256,n);o['k']=int(st*255);j=I[np.arange(n),B.argmax(1)];o['j']=i4[j];o['w']=w8[j];mm=mix(m)[:,:4]
        if nm in('crest',): mm[:,0]=1
        if nm=='beard': mm[:,1]=1.
        if nm=='mane': mm[:,1]=np.maximum(mm[:,1],.85)
        if nm=='brow': mm[:,1]=np.maximum(mm[:,1],.6)
        o['m']=np.round(np.clip(mm,0,1)*255);out.append(o)
    o=np.concatenate(out);return o[r.permutation(len(o))]           # in no order, so that a shorter list thins the hair evenly
# ---------------------------------------------------------------- the map: every hair of the coat drawn where it grows
@nb.njit
def _plan(UV,T,n):
    M=np.full((n,n),-1,np.int32)
    for t in range(T.shape[0]):
        a,b,c=UV[T[t,0]]*n,UV[T[t,1]]*n,UV[T[t,2]]*n;ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(ar)<1e-9: continue
        for y in range(max(0,int(min(a[1],b[1],c[1])-1)),min(n,int(max(a[1],b[1],c[1])+2))):
            for x in range(max(0,int(min(a[0],b[0],c[0])-1)),min(n,int(max(a[0],b[0],c[0])+2))):
                px,py=x+.5,y+.5;u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/ar;v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/ar
                if u>-.02 and v>-.02 and 1-u-v>-.02: M[y,x]=t
    return M
@nb.njit
def _hairs(M,DU,LN,root,rnd,n,lum,hgt,tone):
    for i in range(root.shape[0]):
        x,y=root[i,0]*n,root[i,1]*n;t=int(root[i,2]);L=LN[t]*(.6+.8*rnd[i,0]);d0,d1=DU[t,0],DU[t,1];q=(rnd[i,1]-.5)*.7;c,s=np.cos(q),np.sin(q);bend=(rnd[i,2]-.5)*.05;k=(rnd[i,3]-.5);pxm=np.sqrt(d0*d0+d1*d1)*n
        if pxm<=0 or L<=0: continue
        steps=int(L*pxm)+1;wd=.55+.65*rnd[i,4]
        for j in range(steps):
            a=j/steps;xi,yi=int(x),int(y)
            if xi<0 or yi<0 or xi>=n or yi>=n or M[yi,xi]<0: break
            t=M[yi,xi];dx,dy=DU[t,0]*c-DU[t,1]*s,DU[t,0]*s+DU[t,1]*c;l=np.sqrt(dx*dx+dy*dy)+1e-9;dx/=l;dy/=l
            v=.30+.62*a+.30*k;w=wd*(1-a*a*.8);h=.15+.85*a
            for ox in range(-1,2):
                for oy in range(-1,2):
                    X,Y=xi+ox,yi+oy
                    if X<0 or Y<0 or X>=n or Y>=n or M[Y,X]<0: continue
                    e=abs((X+.5-x)*dy-(Y+.5-y)*dx);al=max(0.,min(1.,w+.5-e))*(.35+.55*(1-a))
                    if al>0: lum[Y,X]+=(v-lum[Y,X])*al;hgt[Y,X]+=(h-hgt[Y,X])*al;tone[Y,X]+=(.5+k*.9-tone[Y,X])*al
            x+=dx;y+=dy;c,s=c-s*bend,s+c*bend
def paint(V,Nn,F,uv,fl,MK,HL,n,out,quick):
    """red: how bright the hair is, dark at the roots; green: how high it lies; blue: its own tone, so that no two locks are alike"""
    from PIL import Image
    r=np.random.default_rng(5);M=_plan(uv,F,n);a,b,c=(V[F[:,i]] for i in range(3));e1,e2=b-a,c-a;u1,u2=uv[F[:,1]]-uv[F[:,0]],uv[F[:,2]]-uv[F[:,0]];d=_n(fl[F].sum(1))
    g11,g12,g22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);p1,p2=(d*e1).sum(1),(d*e2).sum(1);det=g11*g22-g12*g12+1e-18;s,t=(p1*g22-p2*g12)/det,(p2*g11-p1*g12)/det;DU=u1*s[:,None]+u2*t[:,None]
    ar=np.linalg.norm(np.cross(e1,e2),axis=1)/2;L=HL[F].mean(1);bare=MK[:,5][F].mean(1)+MK[:,4][F].mean(1)+(MK[:,7][F].mean(1)>.05);L=np.where(bare>.6,0,L*(1-.6*np.clip(bare,0,1)));k=int((120000 if quick else 420000));p=ar*(L>0)/np.maximum(L,.004);T=r.choice(len(F),k,p=p/p.sum());u,v=r.random(k),r.random(k);w=u+v>1;u[w],v[w]=1-u[w],1-v[w]
    R=uv[F[T,0]]+u1[T]*u[:,None]+u2[T]*v[:,None];lum=np.full((n,n),.42,np.float32);hgt=np.full((n,n),.25,np.float32);tone=np.full((n,n),.5,np.float32)
    _hairs(M,DU,L,np.c_[R,T].astype(np.float64),r.random((k,5)),n,lum,hgt,tone);I=np.stack([lum,hgt,tone],2)
    # clumps: locks a finger wide lie a little lighter or darker together (noise by place on the goat, so no seam shows)
    from scipy import ndimage as nd
    m=M<0;ix=nd.distance_transform_edt(m,return_distances=False,return_indices=True);I=I[ix[0],ix[1]];Image.fromarray((np.clip(I,0,1)*255).astype(np.uint8)).save(out,quality=88,subsampling=0);return M
