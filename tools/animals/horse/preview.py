"""The whole horse without the game: python3 preview.py horse-all.npz OUT.jpg [bay|chestnut|grey] [close|tack|cob|made]. Colour from the paint, hair as flat locks."""
import sys,numpy as np
from look import look
from skeleton import *
from fur import colour
d=np.load(sys.argv[1]);co=sys.argv[3] if len(sys.argv)>3 else 'bay';how=sys.argv[4] if len(sys.argv)>4 else '';cob=how=='cob';n=d['I'].shape[0];uv=np.clip((d['uv']*n).astype(int),0,n-1);I,K=d['I'][uv[:,1],uv[:,0]],d['K'][uv[:,1],uv[:,0]]
V=d['p'][1 if cob else 0];M=d['n'][1 if cob else 0];C=colour(co,I,K,d['m'][:,4]);C=C*(.45+.55*d['m'][:,3:4]);C[d['m'][:,7]>.9]=(.05,.03,.02);C[(d['m'][:,7]>.2)&(d['m'][:,7]<.9)]=(.10,.05,.045);T=d['i0']
hp,ha,hb,hd,hn,ht=(d[k] for k in (('hc','hca','hcb','hcd','hcn','hct') if cob else ('hp','ha','hb','hd','hn','ht')));s=np.cross(hd,hn);s/=np.linalg.norm(s,axis=1,keepdims=True)+1e-9;hv=hp+s*(np.sign(ha)*hb*.0002)[:,None];mane=np.array({'bay':(.05,.035,.03),'chestnut':(.42,.20,.09),'grey':(.55,.55,.55)}[co]);r=np.random.default_rng(1)
vs,ts,ns,cs=[V,hv],[T,ht+len(V)],[M,hn],[C,np.tile(mane,(len(hv),1))*np.repeat(r.uniform(.6,1.4,len(hv)//2+1),2)[:len(hv),None]];o=len(V)+len(hv)
if how=='tack':
    col={'t_blanket':(.42,.12,.10),'t_saddle':(.30,.17,.09),'t_girth':(.2,.13,.08),'t_stirrup':(.3,.3,.32),'t_bags':(.36,.26,.15),'t_bridle':(.18,.12,.08)}
    for k,c in col.items(): vs.append(d['tp']);ts.append(d[k]+o);ns.append(d['tn']);cs.append(np.tile(c,(len(d['tp']),1)));o+=len(d['tp'])
if how=='made':
    for k,c in {'t_bars':(.62,.47,.30),'t_bow1':(.62,.47,.30),'t_bow2':(.62,.47,.30),'t_halter':(.66,.58,.42)}.items(): vs.append(d['tp']);ts.append(d[k]+o);ns.append(d['tn']);cs.append(np.tile(c,(len(d['tp']),1)));o+=len(d['tp'])
if how=='cob': vs.append(d['tp']);ts.append(d['t_harness']+o);ns.append(d['tn']);cs.append(np.tile((.3,.2,.12),(len(d['tp']),1)))
H=lambda s,b: tuple(head(s,b));view=[(90,3,(0,.93,.10),2.6),(45,8,(0,.95,.15),2.5),(0,3,(0,1.0,.2),2.1),(180,5,(0,.85,-.2),1.9),(140,18,(0,1.0,.0),2.5),(90,0,H(.26,-.04),.85),(35,0,H(.28,-.04),.80),(270,5,(0,1.45,.75),1.2),(8,-8,H(.28,-.04),.80)]
if how=='close': view=[(75,5,tuple(EYE),.16),(60,-5,H(.52,-.03),.24),(90,5,(0,.15,.47),.5),(100,0,(.12,.45,-.68),.8),(30,30,H(.05,.0),.5),(150,20,(0,1.2,-.6),1.1),(90,60,(0,1.4,.6),1.1),(70,10,(0,1.1,.3),1.0),(300,10,(0,1.4,.7),1.0)]
if how=='made': view=[(60,14,(0,1.35,.05),.9),(20,30,(0,1.4,.05),.9),(180,20,(0,1.4,.05),.9),(90,-3,H(.26,-.04),.75),(30,0,H(.28,-.04),.75),(8,-8,H(.28,-.04),.75)]
look(np.concatenate(vs),np.concatenate(ts),np.concatenate(ns),np.concatenate(cs),view,sys.argv[2])
