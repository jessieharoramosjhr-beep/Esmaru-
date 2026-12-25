import numpy as np
from PIL import Image
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def sh1(v): return np.where(v>.30,.30+.27*(1-np.exp((.30-v)/.27)),v)
def post(l):
    l=np.asarray(l,float); m=l.max(-1,keepdims=True)+1e-6; d=np.maximum(l*sh1(m)/m*.65+sh1(l)*.35,0)**.4545; Q=lambda d:d*(.563+d*(1.2485+d*(-4.7147+d*5.5541))); c=Q(d); w=np.array([.3,.59,.11]); y=(c*w).sum(-1,keepdims=True); c=np.maximum(y+(c-y)*1.3312,0)*[.8845,1,1.1154]
    g=(c*w).sum(-1,keepdims=True); leaf=ss(.02,.25,c[...,1:2]-np.maximum(c[...,0:1],c[...,2:3])); c=c+(g*np.array([.86,1.04,.94])-c)*leaf*.33; a1=(1-ss(.01,.32,g))*.72; c=c+np.array([.016,.026,.036])*a1; orn=ss(.12,.42,c[...,0:1]-c[...,2:3])*(c[...,1:2]>=c[...,2:3])*(c[...,0:1]>=c[...,1:2]); c=g+(c-g)*.96*(1-.26*orn); c=np.clip(c*[1.03,1,.95],0,1)*1.1; o=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); o=o+(o*o*(3-2*o)-o)*.2; return np.clip(o*.95*255,0,255)
if __name__=='__main__':
    im=np.asarray(Image.open('../../../bench/fx1.jpg').convert('RGB')).astype(float); W,H=620,820
    for n,k in (('night',13),('lamp',14),('side',17)):
        f=im[(k//4 if n!='night' else 3)*H:][:H]; x=(k%4 if n!='night' else 1)*W; f=f[:,x:x+W]
        h=f[120:230,220:420].reshape(-1,3); s=f[270:310,220:400].reshape(-1,3); print(n,'hair',np.median(h,0),'forehead',np.median(s,0))
    from scipy.optimize import least_squares
    for t in ((40,60,95),(110,105,90)):
        r=least_squares(lambda q:post(np.exp(q))-np.array(t),np.log([.03,.04,.06])); print(t,'<-',np.exp(r.x).round(4),post(np.exp(r.x)).round(1))
    for g in (.005,.01,.02,.04,.08,.16): print(g,post(np.array([g,g,g])).round(0),'cooled',post(g*np.array([.85,1,1.2])).round(0))
