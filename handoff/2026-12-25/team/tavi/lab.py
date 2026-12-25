import json,sys,os
S='/tmp/claude-0/s/205418869059/scratchpad'; o=sys.argv[1]; kinds=(sys.argv[2] if len(sys.argv)>2 else 'all').split(','); T='orig.two1125-tavi'; H='orig.two1125-hesa'
z=lambda y,s,yy,**k: dict(yaw=y,view='head',zoom=dict(s=s,x=0,y=yy),**k)
R=dict(face=[z(0,1.4,.1),z(.7,1.4,.1),z(1.5,1.25,.1),z(3.1,1.2,.1)],close=[z(0,2.6,-.15),z(-.8,2.4,-.15),z(.2,4.5,0),z(.3,2.6,.25)],
 full=[dict(yaw=.3,view='full'),dict(yaw=1.6,view='full'),dict(yaw=3.3,view='full'),dict(yaw=.6,view='full',state='run',n=14)],
 move=[z(.9,1.2,-.1,state='run',n=k) for k in (8,3,3,3)])
if kinds in (['all'],['face']): kinds=['face','close','full','hesa']
sets=[dict(who=H if k=='hesa' else T,shots=R['face' if k=='hesa' else k]) for k in kinds]
json.dump(dict(root=S+'/crew/tavi/game',name=o,w=620,h=820,cols=4,js="for(const s of ['tavi','hesa']){PEOPLE16.own.add(s);PEOPLEHAIR16.own.add(s)} PEOPLE16.get('tavi').state",sets=sets,after="JSON.stringify({drawn:PEOPLE16.draws,last:PEOPLE16.last,err:PEOPLE16.err,hair:PEOPLEHAIR16.err})"),open(f'{S}/bench/{o}.json','w'))
