import sys; sys.path.insert(0,'.'); sys.dont_write_bytecode=True
from bones import *; from reg import *; from coarse import *; from PIL import Image
def body(q,sex):
    z=np.load(f'x/{q}/full-rest.npz'); D=load(Q,'raider' if sex=='m' else 'ralena-sister')[0]['dims']; k=D['mbS']; C=z['P'].astype(float); return np.c_[-C[:,0]*k,(C[:,1]-D['mbF'])*k,-(C[:,2]-D['mbZ'])*k],z['F']
def skel():
    B,J=model(); O={'pelvis':np.zeros(3)}
    for b in ('femur_r','femur_l','torso','tibia_r','tibia_l','patella_r','patella_l','talus_r','talus_l','humerus_r','humerus_l'): O[b]=O[J[b][0]]+J[b][1]
    out={}
    for b in O:
        for f,s in B[b]:
            if 'jaw' in f or 'skull' in f: continue
            P,t=vtp(f); P=P*s+O[b]; out[f[:-4]]=(np.c_[P[:,2],P[:,1],-P[:,0]],t)
    return out
if __name__=='__main__':
    K=skel(); [print(k,len(P),P.min(0).round(3),P.max(0).round(3)) for k,(P,t) in K.items()]
    for q,sex in (('man-starved','m'),('woman-starved','f')):
        P,F=body(q,sex); im=np.zeros((1000,1100,3),'u1')
        s=float(sys.argv[1]) if len(sys.argv)>1 else 1.03; hy=float(sys.argv[2]) if len(sys.argv)>2 else .955
        for c,(A,col) in enumerate([(P,(70,70,90))]+[(v[0]*s+[0,hy+.0785*s,-.0],(255,220,120)) for v in K.values()]):
            for ax,ox in ((0,280),(2,820)):
                x=(A[:,ax]*540+ox).astype(int); y=(1000-(A[:,1]-.45)*820*.86).astype(int); ok=(x>=0)&(x<1100)&(y>=0)&(y<1000); im[y[ok],x[ok]]=col
                if c: im[(y[ok]+1).clip(0,999),x[ok]]=col
        Image.fromarray(im).save(f'lay-{sex}.png')
