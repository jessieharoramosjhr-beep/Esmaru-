import json,sys
C={'s':2.7,'x':0,'y':-.28}; F={'s':1.15,'x':0,'y':.1}; H={'s':2.7,'x':0,'y':.2}; G={'s':2.7,'x':0,'y':.95}
def shot(y,z,n=3,st=None):
    d=dict(yaw=y,view='full',n=n,zoom=z)
    if st: d['state']=st
    return d
def kid(a,x='x.kid'): return "(()=>{const p=CHARLAB.people[0];p.age=%d;p.dn.hhOriginalAge=%d;p.dn._v++;p.dn.hhLabName=null;p.dn.castId='%s';p.dn.uid=9333%d;p.e.v.age=%d})()"%(a,a,x,a,a)
AUL="(()=>{const p=CHARLAB.people[0],d=randomDNA('f',{skin:.12});Object.assign(d,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19,fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.72,.668,.604],uid:97408});d._v=(window.__wv=(window.__wv||1)+1);p.dn=d;p.age=19;p.e.v.dna=d;p.e.v.age=19;p.e.v.name='Aulinai';return PEOPLEHAIR16.fileOf(d)})()"
R={}
R['d']=[dict(who='orig.nessa-clay',js='S.garb16=false',shots=[shot(.35,C,20)]),dict(who='orig.nessa-clay',js='S.garb16=true',shots=[shot(.35,C,30)]),
 dict(who='orig.nessa-clay',js=kid(8),shots=[shot(.5,F,30),shot(1.6,F,9,'walk')]),dict(who='orig.tobin-moss',js=kid(15),shots=[shot(.5,F,30),shot(2.6,F,9,'surrender')]),
 dict(who='orig.mira-vale',js=AUL,shots=[shot(.35,C,40),shot(.5,F,3)])]
def P(w,js=None,*sh): 
    d=dict(who='orig.'+w,shots=list(sh)); 
    if js: d['js']=js
    return d
N={'s':2.7,'x':0,'y':-.24}
R['e']=[P('mira-vale',None,shot(.35,N,40),shot(1.7,N,3),shot(.4,N,12,'surrender'),shot(1.2,C,12,'kneel')),P('willa-reed',None,shot(.35,N,40),shot(1.7,N,3),shot(.4,N,12,'surrender'),shot(3.5,N,8,'run')),
 P('nessa-clay',None,shot(.35,N,40),shot(1.7,N,3),shot(.4,N,12,'surrender'),shot(3.5,N,8,'run')),P('mira-vale',AUL,shot(.35,N,40),shot(1.7,N,3),shot(.4,N,12,'surrender'),shot(3.5,N,8,'run'))]
def K(s,x,y): return {'s':s,'x':x,'y':y}
R['g']=[P('willa-reed',None,shot(.5,K(6,0,-.52),40),shot(1.5,K(6,0,-.38),3),shot(.3,K(6,0,-.05),3),shot(.9,K(5,0,-.25),12,'surrender')),
 P('nessa-clay',None,shot(.3,K(5,0,-.42),40),shot(2.8,K(5,0,-.36),3),shot(1.4,K(5,0,-.36),3),shot(1.2,K(4,0,-.05),12,'kneel')),
 P('mira-vale',AUL,shot(.3,K(6,0,-.5),40),shot(2.6,K(4,0,-.3),3),shot(1.9,K(6,.0,.05),3),shot(-1.2,K(6,.0,.05),3))]
R['h']=[P('nessa-clay',None,shot(.3,K(5,0,-.42),40),shot(3.0,K(4,0,-.3),3)),P('mira-vale',None,shot(1.2,K(1.8,0,.25),40,'kneel'),shot(-.9,K(6,.0,.02),3)),
 P('nessa-clay',kid(9),shot(.5,K(2.6,0,.15),40),shot(1.4,K(2.6,0,.15),14,'surrender')),P('toma-fen',None,shot(.4,K(2.7,0,-.24),40),shot(3.6,K(2.7,0,-.24),12,'run')),
 P('oren-clay',None,shot(.4,K(2.7,0,-.24),40),shot(1.0,K(5,0,.97),3)),P('ivo-reed',None,shot(.4,K(2.7,0,-.24),40),shot(2.6,K(2.7,0,-.24),12,'surrender'))]
L1={'s':1.2,'x':0,'y':.1}
R['i']=[P('willa-reed','S.quality=0',shot(.4,N,40),shot(.6,L1,3)),P('nessa-clay',None,shot(.3,K(4,0,-.36),40),shot(3.3,K(4,0,-.36),3)),P('mira-vale',AUL,shot(.4,K(2.7,0,-.1),40),shot(.8,K(6,.12,.05),3)),P('mira-vale','S.garb16=false',shot(.4,N,20),shot(1.6,N,3))]
R['j']=[P('willa-reed','S.quality=0',shot(.4,N,40),shot(.4,K(1.9,0,0),3)),P('mira-vale',AUL,shot(-.5,K(5,-.28,.02),40),shot(-1.4,K(5,0,.05),3))]
GEN="(()=>{const p=CHARLAB.people[0];p.dn.hhLabName=null;p.dn.castId='x.v%d';p.dn.uid=%d;p.dn._v++})()"
R['k']=[P(n,None,shot(.4,N,40),shot(2.7,N,9,'walk')) for n in ['soren-moss','amara-vale','tobin-moss','kellan-fen','bram-vale','lina-fen']]+[P('amara-vale',GEN%(1,8123),shot(.4,N,40),shot(1.2,K(2.2,0,.1),12,'kneel')),P('tobin-moss',GEN%(2,8241),shot(.4,N,40),shot(2.7,N,9,'run'))]
R['l']=[P('kellan-fen',None,shot(2.7,K(5,0,-.42),40),shot(.2,K(5,0,-.42),3)),P('dara-wren',None,shot(.3,K(5,0,-.42),40),shot(2.8,K(5,0,-.42),3))]
if __name__=='__main__': print(json.dumps(R[sys.argv[1]]))
