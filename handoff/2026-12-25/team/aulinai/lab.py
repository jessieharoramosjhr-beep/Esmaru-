import sys, numpy as np
def lab(rgb):
    c=np.array(rgb,float)/255; l=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    M=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]); x=M@l/np.array([.95047,1,1.08883]); f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    L=116*f[1]-16; a=500*(f[0]-f[1]); b=200*(f[1]-f[2]); return L,np.hypot(a,b),np.degrees(np.arctan2(b,a))
def inv(L,C,h):
    a,b=C*np.cos(np.radians(h)),C*np.sin(np.radians(h)); fy=(L+16)/116; f=np.array([fy+a/500,fy,fy-b/200]); x=np.where(f>.2069,f**3,(f-16/116)/7.787)*np.array([.95047,1,1.08883])
    M=np.linalg.inv(np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]])); l=M@x; return (np.where(l<=.0031308,l*12.92,1.055*np.clip(l,0,None)**(1/2.4)-.055)*255).round(1)
if __name__=='__main__':
    for n,t in dict(ivo=(104,66,43),dara=(115,74,47),oren=(119,80,52),asha=(123,81,52),ralena=(137,93,62),young=(133,89,59),lisuna=(152,103,72),card=(.482*255,.392*255,.305*255),aul1=(131,92,64),aul2=(128,90,62),aul3=(134,96,68)).items(): print(n,np.round(lab(t),1))
    for q in ((42.5,26,63),(43,25,64),(42,27,62),(44,26,62)): print(q,inv(*q))
