"""bodies.bin/json: every finished model's body as flesh on the game's coarse body, taken off its own joints, and how wide its shoulders and hip joints stand"""
import sys; sys.path.insert(0,'.')
from givers import *
import pickle
LIST=[('lisuna','Lisuna','f'),('lisuna-thin','Lisuna, thin','f'),('lisuna-heavy','Lisuna, heavy','f'),('ralena-young','Ralena, young','f'),('mira-vale','Ralena, fifty','f'),('ralena-sister',"Ralena's sister",'f'),('aulinai','Aulinai','f'),('asha-wren','Asha Wren','f'),('dara-wren','Dara Wren','f'),('willa-reed','Willa Reed','f'),('ines','Inés','f'),
 ('mateo','Mateo','m'),('mateo+starved','Mateo, starved','m'),('mateo+strong','Mateo, strong','m'),('mateo+heavy','Mateo, heavy','m'),('avela','Avela','m'),('sisters-husband',"Ralena's sister's husband",'m'),('ivo-reed','Ivo Reed','m'),('oren-clay','Oren Clay','m'),('toma-fen','Toma Fen','m'),('soren-moss','Soren Moss','m'),('gil','Gil','m'),('arkaitz','Arkaitz','m'),('battista','Battista','m'),('diego','Diego','m'),('fray-tomas','Fray Tomás','m'),('samuel','Samuel','m'),('raider','The raider','m')]
def ways(C,J):
    """how the body goes along when a shoulder, or a hip joint, stands one unit further out"""
    z=lambda:{q:np.zeros(3) for q in J}; o=[]
    for part in(('sh','el','wr'),('hp','kn','an')):
        d=z()
        for s in 'LR':
            for p in part: d[p+s]=np.array([np.sign(J[p+s][0]),0,0])
        o.append(field(C,J,d)[:,0])
    return o
WAY={s:ways(plain(s),joints(plain(s))) for s in 'fm'}; WAYS=[(WAY['f'][k]+WAY['m'][k])/2 for k in (0,1)]
def crossed(sex):
    """the plain body of the other sex on this one's joints: what has to be added when a man takes a part from a woman, or the other way round"""
    C,O_=plain(sex),plain('f' if sex=='m' else 'm'); J,K_=joints(C),joints(O_); d={q:(K_[q]-J[q])*[1,1,0] for q in J}; return dict(C=C,J=J,d=d,U=field(C,J,d),D=O_-C,H=0)
def flesh(who,sex):
    """where a limb hangs and how the model stands is its pose: only what lies round the limb's own middle is flesh. How far out the limbs hang is kept apart, for it moves the joints too"""
    r=crossed(sex) if who=='other' else pickle.load(open(f'giv-{who}.pkl','rb')); C,J=r['C'],r['J']; y=C[:,1]; D=r['D'].copy(); D[:,1]-=r['U'][:,1]; tell={}; low=np.isin(gc,(0,1))&live; back=low&(np.abs(C[:,0])<.6)&(C[:,2]<0); z0=np.median(D[back,2]); zs=np.full(n,z0); xs=np.zeros(n); out={}
    # how high the shoulders and the crotch sit is length of trunk and leg, not flesh; a model's joints say it only roughly, its own surface says it well
    top=(gc==4)&(y>y[gc==4].max()-.45); cr=np.isin(gc,(1,7))&live&(np.abs(C[:,0])<.35)&(y<J['hpL'][1]-.1); eS,eC=float(np.median(D[top,1])),float(np.median(D[cr,1])) if cr.any() else 0.; hy_,sy_=J['hpL'][1],J['shL'][1]; e_=np.interp(y,[J['anL'][1],hy_-.6,sy_],[0,eC,eS]); e_[np.isin(gc,(4,5,6))]=eS; D[:,1]-=smooth(np.repeat(e_[:,None],3,1),6)[:,0]; tell['up']=[round(eS,2),round(eC,2),int(top.sum()),int(cr.sum())]
    for ids,nm,far in(((4,5),'sh',6),((7,8),'hp',9)):
        two=[]
        for sg in(1,-1):
            side=np.sign(C[:,0])==sg; m=np.isin(gc,ids)&live&side; y0,y1=y[m].min(),y[m].max(); rows=[]
            for q in np.linspace(y0+.35,y1-(1.3 if nm=='hp' else .5),14):
                k=m&(np.abs(y-q)<.32)
                if k.sum()<10: continue
                A_,B_=C[k],C[k]+D[k]; rows.append([q]+[((B_[:,e].max()+B_[:,e].min())-(A_[:,e].max()+A_[:,e].min()))/2 for e in(0,2)])
            rows=np.array(rows); lx=np.polyfit(rows[:,0],rows[:,1],1); lz=np.polyfit(rows[:,0],rows[:,2],1); u_=np.isin(gc,ids+(far,))&side; yy=np.clip(y[u_],y0,rows[-1,0]); top=rows[-1,0]-(.3 if nm=='sh' else .8); v=np.polyval(lx,top); two.append(v*sg); xs[u_]=np.polyval(lx,yy)-v; zs[u_]=np.polyval(lz,yy)
        out[nm]=float(np.mean(two)); tell[nm]=[round(float(v),2) for v in two]+lx.round(3).tolist()
    F=D; F[:,2]-=smooth(np.repeat(zs[:,None],3,1),10)[:,0]; F[:,0]-=smooth(np.repeat(xs[:,None],3,1),10)[:,0]; F[:,0]-=WAY[sex][0]*out['sh']+WAY[sex][1]*out['hp']
    nk=y[gc==2].max(); w=np.ones(n); w[np.isin(gc,(3,6,9))]=0; w*=np.where(gc<4,1-ss(nk-.62,nk-.10,y),1); w=np.where(gc==5,1-ss(.72,.98,lt),w); w=np.where(gc==8,1-ss(.80,.99,lt),w); w=np.minimum(w,smooth(np.repeat(w[:,None],3,1),3)[:,0]); F*=w[:,None]; F[~live]=0; return F,out,r,tell
if __name__=='__main__':
    out,raw=[],b''; ids=np.r_[np.where(live&~np.isin(gc,(6,9)))[0],np.where(live&np.isin(gc,(6,9)))[0]]; nf=int((live&~np.isin(gc,(6,9))).sum())      # hands and feet last: they only go along
    for who,word,sex in LIST+[('other','woman to man','m'),('other','man to woman','f')]:
        F,w,r,tell=flesh(who,sex); V=F[ids[:nf]]; mx=np.abs(V).max(); q=np.round(V/mx*32767).astype('<i2'); out.append(dict(id='to-'+sex if who=='other' else who.replace('+','-'),word=word,sex=sex,H=r['H'],s=mx/32767,sh=round(w['sh'],4),hp=round(w['hp'],4))); raw+=q.tobytes(); print(who.ljust(16),'most',mx.round(2),'typical',np.percentile(np.linalg.norm(V,axis=1),[50,90]).round(2),{k:round(v,2) for k,v in w.items()},tell)
    O=sys.argv[1]; os.makedirs(O,exist_ok=True); way=np.stack(WAYS)[:,ids]; raw=ids.astype('<u2').tobytes()+np.round(way/1.6*32767).astype('<i2').tobytes()+raw; open(O+'/bodies.bin','wb').write(raw); json.dump(dict(version=1,way=1.6,n=len(ids),flesh=nf,of=n,bodies=out),open(O+'/bodies.json','w'),ensure_ascii=False,separators=(',',':')); print(len(ids),len(raw))
