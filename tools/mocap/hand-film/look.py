# the fitted hand from three sides, beside the picture: python look.py OUT frames [npz]
import numpy as np,sys,cv2,fit
Z=np.load(sys.argv[3] if len(sys.argv)>3 else 'fit.npz'); fr=[int(x) for x in sys.argv[2].split(',')]; v=Z['v']; c=cv2.VideoCapture(sys.argv[4]); T=[]; i=0
E=[(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8),(9,10),(10,11),(11,12),(13,14),(14,15),(15,16),(0,17),(17,18),(18,19),(19,20),(5,9),(9,13),(13,17)]; col=lambda k:(0,200,255) if k<4 else (255,120,0) if k<8 else (0,255,0) if k<11 else (255,0,255) if k<14 else (0,0,255)
def draw(b,p,s=4):
    for k,(a,e) in enumerate(E): cv2.line(b,tuple(int(x) for x in p[a]),tuple(int(x) for x in p[e]),col(k),s)
while True:
    ok,b=c.read()
    if not ok: break
    if i in fr:
        draw(b,Z['uv'][i],5); w=v[i]; O=fit.fk(w[None,6:],Z['ph'],Z['kn'])[0]; C=O@fit.rv(w[None,:3])[0].T; C=C-C.mean(0); b=cv2.resize(b[288:1800],(230,322)); q=np.zeros((322,230,3),np.uint8)
        # from the side: x = depth (away from the camera to the right), y = down;   and in its own frame from the thumb's side
        draw(q,[(115+p[2]*900,85+p[1]*900) for p in C],2); draw(q,[(115-p[0]*800,175-p[1]*800-0) for p in O],2); cv2.putText(q,'depth >',(4,14),0,.4,(255,255,255),1); cv2.putText(q,'own side (palm right)',(4,175),0,.4,(255,255,255),1)
        a=np.degrees(w[6:]); cv2.putText(b,'%d'%i,(5,20),0,.6,(0,0,0),2); 
        for f in range(5): cv2.putText(q,' '.join('%d'%x for x in a[f*4:f*4+4]),(120,16+f*13),0,.33,(255,255,255),1)
        T.append(np.hstack([b,q]))
    i+=1
n=4;T+=[np.zeros_like(T[0])]*((-len(T))%n);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(T[r:r+n]) for r in range(0,len(T),n)]))
