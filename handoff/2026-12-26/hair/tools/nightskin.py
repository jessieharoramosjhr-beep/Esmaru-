import numpy as np
Y=np.array([.3,.59,.11])
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
mix=lambda a,b,t:a+(b-a)*t
def Sh(v): return .30+.27*(1-np.exp((.30-v)/.27)) if v>.30 else v
def lsOut(l,n,br,fix=None):
    m=max(l);d=mix(l*(Sh(m)/m),np.array([Sh(x) for x in l]),.35)**.4545
    c=d*(.563+d*(1.2485+d*(-4.7147+d*5.5541)));y=c@Y;nb=n*br*(1-.8*ss(5.5,10,l[0]/l[2]))
    if fix: nb*=fix(y)
    return np.maximum(y+(c-y)*(1.3312+nb),0)*np.array([.8845,1,1.1154])*mix(np.ones(3),np.array([1.16,1,.62]),nb)
def post(c,n,sat=1.,k=0,dread=0):
    g=c@Y;d=1-n
    orn=ss(.12,.42,c[0]-c[2])*(c[1]>=c[2])*(c[0]>=c[1]);sh0=1-ss(.03,.5,g)
    c=mix(np.ones(3)*g,c,sat*(.96-.29*k*d-.34*n*sh0)*(1-.26*orn*d)+.12*n*(1-sh0));c=c*mix(np.array([1.03,1,.95]),np.array([1.035,.985,.82]),k*d)
    sh=1-ss(.03,.5,g);moon=mix(np.array([.83,.94,1.18]),np.array([.77,.96,1.04]),k*.85);c=c*mix(np.ones(3),mix(np.ones(3),moon,.3+.7*sh),n);c=c+np.array([.012,.02,.045])*n*sh*(1-k*.65);c=c*(1-n*(.16*k+.2*dread));c=np.clip(c,0,1);c=c*mix(1.1,1.06,n)
    t=.8*n*ss(.01,.1,c[2]-max(c[0],c[1]));c=mix(c,(c@Y)*np.array([.86,.97,1.22]),t)
    c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return mix(c,c*c*(3-2*c),.2)*.95
lin=lambda s:(np.array(s)/255)**2.2
fixes={'now':None,'A':lambda y:mix(1.,.25,ss(.05,.32,y)),'B':lambda y:mix(1.,.12,ss(.03,.35,y))}
for name,s in (('brown',(150,98,68)),('pale brown',(190,140,110)),('lip',(170,95,85))):
    al=lin(s);print(name,s,'ratio r/b %.2f r/g %.2f'%(s[0]/s[2],s[0]/s[1]))
    for E in (.02,.05,.1,.2,.4,.8,1.2):
        o=[]
        for n,f in ((0,None),(1,None),(1,fixes['A']),(1,fixes['B'])):
            p=post(lsOut(al*E,n,1. if n else 1.,f),n)*255;o.append('%3d %3d %3d (%.2f %.2f)'%(*p,p[0]/max(p[2],1),p[0]/max(p[1],1)))
        print('  E',E,' | '.join(o))
