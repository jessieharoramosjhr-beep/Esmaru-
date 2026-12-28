"""each finished model's body on the game's coarse body, against the plain body of that sex: flesh by place, and how wide the shoulders and hip joints stand.
Every model is laid on by its joints first, then drawn to its own surface (each point along that surface's normal), and what its joints alone explain is taken off again."""
import sys; sys.path.insert(0,'.'); sys.dont_write_bytecode=True
import numpy as np,json,base64,os,scipy.sparse as sp
from scipy.sparse.linalg import splu
from reg import *; from coarse import *
NB=one['nb']; B=sp.csr_matrix(BA)[:NB]; n=M['n']; L=sp.eye(n)-A; LL_=(L.T@L); OFF=blk('off','<f4').reshape(-1,3)[:NB].astype(float); LS=G+'lisuna/'
gc=u(M['gc'],'u1').astype(int); lt=u(M['lt'],'<u2').astype(float)/1e4; hv=u(M['hv'],'<i2').astype(int); J0=M['JN']; ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1)); live=deg>0
def joints(P): return {k:(P[v['i']]*np.array(v['w'])[:,None]).sum(0)/sum(v['w'])+np.array(v['o']) for k,v in J0.items()}
def plain(sex): return macro(sex)+state(sex,'model')
def smooth(U,k):
    for _ in range(k): U=np.where(live[:,None],.5*U+.5*(A@U),U)
    return U
def field(C,J,d):
    """how the body goes along when its joints move by d: arms and legs with their own joints, the trunk between hips, shoulders and neck"""
    y=C[:,1]; ax=np.abs(C[:,0]); mean=lambda a:(d[a+'L']*[0,1,1]+d[a+'R']*[0,1,1])/2; ys=[(J['hpL'][1]+J['hpR'][1])/2,(J['shL'][1]+J['shR'][1])/2,J['neck'][1]+.6]
    U=np.stack([np.interp(y,ys,[mean('hp')[a],mean('sh')[a],d['neck'][a]]) for a in range(3)],1); U[:,0]=0
    for s in 'LR':
        sg=np.sign(J['sh'+s][0]); side=np.sign(C[:,0])==sg
        for ids,(a,b,c) in (((4,5,6),('sh','el','wr')),((7,8,9),('hp','kn','an'))):
            m=side&np.isin(gc,ids); Y=[J[k+s][1] for k in (c,b,a)]; U[m]=np.stack([np.interp(y[m],Y,[d[k+s][e] for k in (c,b,a)]) for e in range(3)],1)
        t=side&(gc<4); sx=abs(J['sh'+s][0]); hx=abs(J['hp'+s][0]); ws=np.clip((ax-.15*sx)/(.85*sx),0,1.1)*ss(ys[1]-2.6,ys[1]-.5,y)*(1-ss(ys[1]+.5,ys[1]+1.1,y)); wh=np.clip(ax/hx,0,1.25)*(1-ss(ys[0]+.2,ys[0]+1.7,y)); U[t,0]+=(ws*d['sh'+s][0]+wh*d['hp'+s][0])[t]
    return smooth(U,4)
def normals(P,I):
    fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); key=np.unique(np.round(P/4e-5).astype(np.int64),axis=0,return_inverse=True)[1].ravel(); N=np.zeros((key.max()+1,3))
    for a in range(3): np.add.at(N,key[I[:,a]],fn)
    N=N[key]; return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-20)
def fine(who):
    """a model's skin in metres (its rest pose), its normals, its joints: every weight it has"""
    if who.startswith('lisuna'):
        J=json.load(open(LS+'lead.json')); raw=open(LS+'lead.bin','rb').read(); b=J['blocks']; V=np.frombuffer(raw,'u1',b['skin'][1],b['skin'][0]).reshape(-1,48); w=4 if len(V)>65535 else 2; I=np.frombuffer(raw,'<u%d'%w,b['skinI'][1]//w,b['skinI'][0]).astype(int); I=I[:len(I)//3*3].reshape(-1,3); P=pos(V)
        if '-' in who: W=json.load(open(LS+'weight.json')); s=W['sets']['skin']; q=np.frombuffer(open(LS+'weight.bin','rb').read(),'i1',s['n']*12,s['at']).reshape(-1,12).astype(float); a=0 if who.endswith('heavy') else 1; P=P+q[:,3*a:3*a+3]*s['step'][a]
    else:
        base=who.split('+')[0]; root=Q if os.path.exists(Q+base+'.json') else R; J,raw,V,I=load(root,base); P=pos(V)
        if '+' in who: Y=J['layers']; b=J['blocks']['layers']; q=np.frombuffer(raw,'i1',b[1],b[0]).reshape(-1,9).astype(float); P=np.array(json.load(open(S+'/st/mateo-'+who.split('+')[1]+'.json'))).reshape(-1,3)      # as the game itself shapes him (055zzp), read out of it by mateodump.cjs
    jn,wt=V[:len(P),20:24].astype(int),V[:len(P),24:28].astype(int); jb=jn[np.arange(len(jn)),wt.argmax(1)]; ho=J.get('helperOf') or []; jb=np.array([ho[b-26] if b>=26 and b-26<len(ho) and not isinstance(ho[b-26],list) else b for b in jb]); arm_=np.isin(jb,(3,4,5,6,18,19,20,21)).astype(int); g_=np.isin(jn[np.arange(len(jn)),wt.argmax(1)],(28,29,38,39,44,45,48,49,50,51)) if len(ho)>10 else np.zeros(len(jn),bool); arm_[g_]=0; I=I[(I<len(P)).all(1)]; N=normals(P,I); used=np.zeros(len(P),bool); used[I.ravel()]=1; O=np.array(J['origins']); return J,P[used],N[used],O,arm_[used]
def their(j,O,P):
    d=j['dims']; 
    if d.get('mbS'): k,f,z=d['mbS'],d['mbF'],d['mbZ']
    else: k,f,z=None,None,None
    return k,f,z
def rings(Cu,X,AR,J,d):
    """arms and legs laid on the model's own, ring by ring about each one's middle: what the drawing to the surface starts from, so no arm is caught by the flank it hangs beside and none turns about itself"""
    R=np.zeros((n,3)); JJ={q:J[q]+d[q] for q in J}; crotch=min(JJ['hpL'][1],JJ['hpR'][1])
    for s in 'LR':
        sg=np.sign(J['sh'+s][0])
        for ids,far,on,hi,lo in(((4,5),6,AR==1,JJ['sh'+s][1]-.35,JJ['wr'+s][1]+.05),((7,8),9,AR==0,crotch-1.0,JJ['an'+s][1]+.25)):
            XM=X[on&(np.sign(X[:,0])==sg)&(X[:,1]<hi+.5)&(X[:,1]>lo-.5)]; m=np.isin(gc,ids)&(np.sign(C0[:,0])==sg)&live; Y=np.linspace(lo,hi,36); cen=[]; rad=[]; own=[]
            for q in Y:
                a=XM[np.abs(XM[:,1]-q)<.12]; b=Cu[m&(np.abs(Cu[:,1]-q)<.30)]; c=(a[:,[0,2]].max(0)+a[:,[0,2]].min(0))/2; cen.append(c); own.append((b[:,[0,2]].max(0)+b[:,[0,2]].min(0))/2); v=a[:,[0,2]]-c; an=np.arctan2(v[:,1],v[:,0]); r=np.hypot(v[:,0],v[:,1]); g=np.linspace(-np.pi,np.pi,48,endpoint=False); dd=np.angle(np.exp(1j*(g[:,None]-an[None]))); w=np.exp(-(dd/.13)**2)+1e-9; rad.append((w@r)/w.sum(1))
            cen,own,rad=np.array(cen),np.array(own),np.array(rad); from scipy.ndimage import gaussian_filter1d as gf; cen=gf(cen,1.2,axis=0,mode='nearest'); own=gf(own,1.2,axis=0,mode='nearest'); rad=gf(rad,.8,axis=0,mode='nearest')
            k=np.where(m)[0]; y=np.clip(Cu[k,1],lo,hi); ce=np.stack([np.interp(y,Y,cen[:,e]) for e in(0,1)],1); ow=np.stack([np.interp(y,Y,own[:,e]) for e in(0,1)],1); v=Cu[k][:,[0,2]]-ow; r0=np.hypot(v[:,0],v[:,1])+1e-9; an=(np.arctan2(v[:,1],v[:,0])+np.pi)/(2*np.pi)*48; i0=np.floor(an).astype(int)%48; fr=an-np.floor(an); yi=(y-lo)/(hi-lo)*35; j0=np.clip(np.floor(yi).astype(int),0,34); fy=yi-j0
            rr=(rad[j0,i0]*(1-fr)+rad[j0,(i0+1)%48]*fr)*(1-fy)+(rad[j0+1,i0]*(1-fr)+rad[j0+1,(i0+1)%48]*fr)*fy; go=(ce+v/r0[:,None]*rr[:,None])-Cu[k][:,[0,2]]; w=1-ss(hi-.35,hi+.55,Cu[k,1]); R[k,0]=go[:,0]*w; R[k,2]=go[:,1]*w
            h=np.isin(gc,(far,))&(np.sign(C0[:,0])==sg); R[h,0]=(cen[0]-own[0])[0]; R[h,2]=(cen[0]-own[0])[1]
    return R
def coarse_of(who,sex,tell=0):
    global C0
    j,P,N,O,AR=fine(who); C=plain(sex); J=joints(C); foot=C[live][:,1].min(); H=j['dims']['H']
    d_=j['dims']; k,f,z=(d_['mbS'],d_['mbF'],d_['mbZ']) if d_.get('mbS') else (H/16.63,foot,0.)     # one height for everybody: what is compared is shape
    mh=lambda p:np.stack([-p[...,0]/k,p[...,1]/k+f,-p[...,2]/k+z],-1); o=mh(O); X=mh(P); XN=N*[-1,1,-1]; XN=XN/np.linalg.norm(XN,axis=1,keepdims=True)
    lisuna=who.startswith('lisuna'); JW={'shL':o[3],'elL':o[4],'wrL':o[19],'shR':o[5],'elR':o[6],'wrR':o[21],'hpL':o[7],'knL':o[8],'anL':o[22],'hpR':o[9],'knR':o[10],'anR':o[24],'neck':o[14]}
    d={q:(JW[q]-J[q]) if q in JW else np.zeros(3) for q in J}
    for q in d: d[q]=d[q]*[1,1,0]      # the game sets joints on the middle line of a limb: how far forward says nothing about the flesh
    C0=C; U=field(C,J,d); trunk_=np.isin(gc,(0,1))&live&(np.abs(C[:,0])<.6)&(C[:,2]<0); zt=0.
    U0=U; back_=X[(AR==0)&(np.abs(X[:,0])<.5)]; ys_=np.linspace(J['hpL'][1]+1.2,J['shL'][1]-.8,8); zt=float(np.median([back_[np.abs(back_[:,1]-q)<.15][:,2].min()-(C+U)[trunk_&(np.abs((C+U)[:,1]-q)<.3)][:,2].min() for q in ys_])); U0=U.copy(); U0[:,2]+=zt      # the model's back where this body's back is
    U0=U0+smooth(rings(C+U0,X,AR,J,d),1); D=U0.copy(); o0=B@C+OFF/k*[-1,1,-1]; t=cKDTree(X); fN=None; Tn=blk('idx','<u2').astype(int).reshape(-1,3); Tn=Tn[(Tn>=13471).all(1)&(Tn<13471+NB).all(1)]-13471
    ga=np.isin(gc,(4,5,6)).astype(float); wa=np.asarray(B@ga).ravel(); wantarm=(wa>.5).astype(int); topy=(J['shL'][1]+J['shR'][1])/2; hy=(B@C)[:,1]; either=(hy>topy-1.3)&(np.abs((B@C)[:,0])>1.0)      # an arm is laid on an arm, never on the flank it hangs beside; round the shoulder either will do
    for turn in range(12):
        Y=o0+B@D; Yn=normals(Y,Tn); g,q=t.query(Y,k=6); Yn*=np.sign((Yn*XN[q[:,0]]).sum(1).mean()); al=(XN[q]*Yn[:,None]).sum(2); al=np.where((AR[q]!=wantarm[:,None])&~either[:,None],-1,al); c=g+1.2*np.clip(.6-al,0,2); b_=c.argmin(1); r=np.arange(len(Y)); q1=q[r,b_]; dist=((X[q1]-Y)*XN[q1]).sum(1); lim=max(.22,.9*.75**turn)
        w=np.where((al[r,b_]>.35)&(g[r,b_]<2*lim),np.exp(-(g[r,b_]/lim)**2),0)+1e-4; step=XN[q1]*dist[:,None]; want=Y+step-o0; W_=sp.diags(w); lam=.8*.6**turn+.03; K=splu((B.T@W_@B+lam*LL_+1e-5*sp.eye(n)).tocsc()); 
        D=U0+np.stack([K.solve(B.T@(w*(want-B@U0)[:,i])) for i in range(3)],1)
        if tell and turn in(0,5,11): print('   ',turn,'off its surface, mm',np.percentile(np.abs(dist)[w>.05]*k*1000,[50,90,99]).round(2),'held',(w>.05).mean().round(3))
    return dict(C=C,J=J,d=d,U=U,D=D,k=k,H=H,X=X,held=(w>.05).mean(),off=np.percentile(np.abs(dist)[w>.05]*k*1000,[50,90,99]).round(2))
if __name__=='__main__':
    print('stand-off of the fine skin, mm',np.percentile(np.linalg.norm(OFF,axis=1)*1000,[50,90,99]).round(2),'height in body units',np.ptp(plain('m')[live][:,1]).round(2),np.ptp(plain('f')[live][:,1]).round(2))
    for who,sex in ((a.split(':') for a in sys.argv[1:])):
        r=coarse_of(who,sex,1); F=r['D']-r['U']; print(who.ljust(16),sex,'H',r['H'],'k',round(r['k'],4),'flesh (tenths of m)',np.percentile(np.linalg.norm(F[live],axis=1),[50,90,99,100]).round(2),{q:r['d'][q][:2].round(2).tolist() for q in('shL','elL','wrL','hpL','knL','anL','neck')})
