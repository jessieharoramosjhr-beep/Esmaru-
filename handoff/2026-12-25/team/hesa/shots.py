import json,sys
S='/tmp/claude-0/s/205418869059/scratchpad'; name=sys.argv[1]; kind=sys.argv[2] if len(sys.argv)>2 else 'both'; who='orig.two1125-'
z=lambda y,s=1.4,yy=.1,**k: dict(yaw=y,view='head',zoom=dict(s=s,x=0,y=yy),**k)
sets={'all':[dict(who=who+'hesa',shots=[z(0),z(.75),z(1.55,1.25),z(3.1,1.2)]),dict(who=who+'tavi',shots=[z(0),z(.75),z(1.55,1.25),z(3.1,1.2)]),dict(who=who+'hesa',shots=[z(0,2.5,-.12),z(-.8,2.3,-.12),dict(yaw=.3,view='full'),dict(yaw=3.3,view='full')])],'both':[dict(who=who+'hesa',shots=[z(0),z(.75),z(1.55,1.25),z(3.1,1.2)]),dict(who=who+'tavi',shots=[z(0),z(.75),z(1.55,1.25),z(3.1,1.2)])],
 'face':[dict(who=who+'hesa',shots=[z(0),z(.7),z(1.55,1.25),z(3.1,1.2)])],
 'hair':[dict(who=who+'hesa',shots=[z(1.55,1.8,.0),z(2.4,1.8,.0),z(3.1,1.8,.0),z(-.7,1.8,-.12)])],
 'close':[dict(who=who+'hesa',shots=[z(0,2.6,-.15),z(.9,2.4,-.15),z(.2,2.6,.25)])],
 'full':[dict(who=who+'hesa',shots=[dict(yaw=.3,view='full'),dict(yaw=1.6,view='full'),dict(yaw=3.3,view='full')]),dict(who=who+'tavi',shots=[dict(yaw=.3,view='full')])]}[kind]
w,h,c={'all':(520,690,4),'both':(500,660,4),'face':(500,660,4),'hair':(560,740,4),'close':(700,900,3),'full':(480,800,4)}[kind]
json.dump(dict(root=S+'/crew/hesa/game',name=name,w=w,h=h,cols=c,js="for(const s of ['hesa','tavi','gil']){PEOPLE16.own.add(s);PEOPLEHAIR16.own.add(s);PEOPLE16.get(s)}",sets=sets,after="JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"),open(f'{S}/bench/{name}.json','w'))
