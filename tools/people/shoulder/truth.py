"""the truth in every way of holding the arm: walks from pose to pose like a tree, keeps what it finds in truth/"""
from look import *; import os
OUT=ME+'/truth/'; os.makedirs(OUT,exist_ok=True); FL=.30
TREE=[('r',None,0,0),('f1','r',.52,-.1),('f2','f1',1.05,-.1),('f3','f2',1.57,-.1),('f4','f3',2.09,-.1),('f5','f4',2.6,-.1),('f6','f5',3.1,-.1),
 ('s1','r',0,-.55),('s2','s1',0,-1.05),('s3','s2',0,-1.57),('s4','s3',0,-2.1),('s5','s4',0,-2.65),
 ('b1','r',-.6,-.1),('m1','f1',.55,-.65),('m2','f2',1.05,-.65),('m3','f3',1.57,-.65),('m4','f4',2.09,-.65),('m5','f5',2.65,-.6),('m6','f6',3.1,-.55),
 ('o2','m2',1.05,-1.2),('o3','m3',1.57,-1.2),('o4','m4',2.09,-1.15),('o1','s2',.55,-1.3),('o5','s3',.6,-1.95),
 ('a1','f1',.6,.45),('a2','f2',1.1,.6),('a3','f3',1.6,.6),('a4','f4',2.1,.45),('a5','f5',2.6,.35),('b2','s1',-.6,-.7)]
if __name__=='__main__':
    s=Shoulder(); only=sys.argv[1].split(',') if len(sys.argv)>1 else None; st={}
    for nm,fr,la,lz in TREE:
        fn=OUT+nm+'.npz'
        if os.path.exists(fn) and not(only and nm in only): continue
        if only and nm not in only: continue
        if fr is None: x=s.X.copy(); np.savez(fn,x=x.astype('f4'),Dm=s.Dm0.astype('f4'),at=(0.,0.)); continue
        d=np.load(OUT+fr+'.npz'); s.Dm=np.ascontiguousarray(d['Dm'].astype(float)); s.rest(); a0=d['at']; k=max(2,int(np.ceil(np.degrees(np.abs(np.array([la,lz])-a0).max())/7.5)))
        x=s.hold_at(la,lz,(a0,d['x'].astype(float)),steps=k,rounds=8,last=50,flow=FL,say=lambda *a:print(nm,*a,flush=True)); np.savez(fn,x=x.astype('f4'),Dm=s.Dm.astype('f4'),at=(la,lz))
    print('TRUTH-DONE')
