"""Build reviewed feeding/crouch studies and camera-relative tool-hand studies.
python build-feeding-takes.py PRIVATE_CAPTURE_DIR output.js
Raw video and landmarks stay outside the repository. Resistance timing is authored, not measured.
"""
import json,sys
from pathlib import Path
import numpy as np
from retarget import process,BODY,KEYS,coords,basis,angle,fill_small_gaps,hand,REST
root=Path(sys.argv[1]);out=Path(sys.argv[2]);clips={};sources={}
for source,baseline,takes in [('2530',(3,5),[('feastFront',4.8,16.0,True),('feastTear',20.0,31.0,True)]),('2533',(3,5),[('prepareBody',4.0,9.8,False)])]:
 d=json.loads((root/(source+'.json')).read_text());times,values=process(d,baseline)
 # Deep crouches need the hip-local thigh direction; hidden legs keep the prior soft stance.
 raw=[]
 for f in d['frames']:
  p=f['world'];v=[np.nan]*5
  if p and min(p[k][3] for k in [11,12,23,24])>.45:
   q=coords(p);B=basis(q[24]-q[23],(q[11]+q[12]-q[23]-q[24])*.5);v=[]
   for h,k,a in [(23,25,27),(24,26,28)]:
    if min(p[j][3] for j in [h,k,a])<.4:v.extend([np.nan,np.nan])
    else:
     thigh=B.T@(q[k]-q[h]);v.extend([np.clip(np.arctan2(-thigh[2],-thigh[1]),-.6,1.65),-np.clip(angle(q[k]-q[h],q[a]-q[k]),.04,2.5)])
   v.append(min(.3,abs((B.T@(q[27]-q[28]))[0])*.4))
  raw.append(v)
 values[:,BODY.index('thighL'):len(BODY)]=fill_small_gaps(raw,times,[.8,-1.5,.8,-1.5,.15])
 sources[source]={'sha256':d['sha256'],'tracker':d['tracker'],'frames':len(d['frames']),'detected':d['summary']}
 for name,start,end,loop in takes:
  mask=(times>=start)&(times<=end);selected=values[mask];clips[name]={'source':'IMG_'+source,'range':[start,end],'fps':d['fps'],'duration':round((len(selected)-1)/d['fps'],5),'loop':loop,'feedingTake':True,'frames':np.round(selected,3).tolist()}
fp={}
for source,start,end in [('2531',.6,4.5),('2532',.5,4.3)]:
 d=json.loads((root/(source+'-hands.json')).read_text());t=np.array([f['t'] for f in d['frames']]);rows=[]
 for f in d['frames']:
  p=f['points']
  if p:
   p=np.array(p);v=p[9,:2]-p[0,:2];rows.append([p[0,0],p[0,1],np.arctan2(v[0],-v[1]),*hand(f['points'])])
  else:rows.append([np.nan]*23)
 a=fill_small_gaps(rows,t,[.5,.6,0,*REST]);mask=(t>=start)&(t<=end);a=a[mask]
 fp[source]={'source':'IMG_'+source,'range':[start,end],'sha256':d['sha256'],'fps':d['fps'],'duration':round((len(a)-1)/d['fps'],5),'detected':sum(f['points'] is not None for f in d['frames']),'frames':np.round(a,4).tolist()}
payload={'version':1,'sources':sources,'clips':clips,'hands':fp}
out.write_text('/* Offline feeding references; authored resistance timing is applied at runtime. */\nconst PALE_FEED_DATA = '+json.dumps(payload,separators=(',',':'))+';\nObject.assign(PALE_CAPTURE_DATA.clips,PALE_FEED_DATA.clips);\n')
print(json.dumps({'clips':{k:len(v['frames']) for k,v in clips.items()},'hands':{k:len(v['frames']) for k,v in fp.items()},'bytes':out.stat().st_size}))
