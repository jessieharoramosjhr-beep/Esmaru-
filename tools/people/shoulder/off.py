"""how far his skin is from the truth's surface (not from the same spot on it), before and after, every way, both sides. After: as it lies in the packed file the game reads (off.py <folder of mateo.json and .bin>), not as the fit meant it: once the packer had spoiled it by up to 24 mm, and only this shows that"""
from sides import *; from scipy.spatial import cKDTree
def to_surface(q,v,tr=tr):
    f=v[tr]; pts=np.r_[v,f.mean(1),(f[:,0]*2+f[:,1]+f[:,2])/4,(f[:,0]+f[:,1]*2+f[:,2])/4,(f[:,0]+f[:,1]+f[:,2]*2)/4]; n=np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; vn=A.normals(v,tr); N=np.r_[vn,n,n,n,n]
    d,i=cKDTree(pts).query(q); h=abs(((q-pts[i])*N[i]).sum(1)); return np.where(d<.006,h,d)
def packed(folder):
    J=json.load(open(folder+'/mateo.json')); b=open(folder+'/mateo.bin','rb').read(); at=J['blocks']['skin']; n=at[1]//48; a=np.frombuffer(b[at[0]:at[0]+at[1]],'u1').reshape(n,48); f=np.frombuffer(a.tobytes(),'<f4').reshape(n,12)[:,:3]*G; W=np.zeros((n,56)); np.add.at(W,(np.arange(n)[:,None],a[:,20:24].astype(int)),a[:,24:28]/255.); return f,W
if __name__=='__main__':
    d=pickle.load(open(ME+'/fit.pkl','rb')); f,WP=packed(sys.argv[1]); r=lambda e:'%5.1f %5.1f %5.1f'%(np.sqrt((e**2).mean())*1e3,np.percentile(e,95)*1e3,e.max()*1e3); print('from the truth\'s surface, mm: way | before rms, 95%, worst | after'); D={}
    r_=np.load(ME+'/sides.npz')
    def side(X,V,H,t_,sg):
        h,i=cKDTree(f*[sg,1,1]).query(X); assert h.max()<2e-4; W=WP[i][:,swap] if sg<0 else WP[i]; k=np.linalg.norm(V-X,axis=2).max(0)>.004; out=[]
        for p in range(len(d['names'])): R=d['Rt'][p]; q=np.einsum('ij,ija->ia',W,places(X,W,dict(d,Rt=[R]))[0][0]); out.append((to_surface(make.old_skin(*R,H),V[p],t_)[k],to_surface(q,V[p],t_)[k]))
        return out
    a=side(Pr,d['V'],WH0[reg],tr,1)
    for nm,(e0,e1) in zip(d['names'],a): print('%-4s | %s | %s'%(nm,r(e0),r(e1)))
    with Side(): b=side(m,r_['VR0'].astype(float),make.H0,trR,-1)
    for nm,x in (('all',a),('right',b)): print('%-5s | %s | %s'%(nm,*(r(np.array([y[c] for y in x])) for c in (0,1))))
