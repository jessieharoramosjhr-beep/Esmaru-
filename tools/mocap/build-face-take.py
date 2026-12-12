"""Bake the reviewed IMG_2523 face takes. Raw 478-point files remain private.
python build-face-take.py private/2523-face.json source/main/055zhb-face-take-data.js
"""
import json
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter1d
from retarget import face_metrics

raw=json.loads(Path(sys.argv[1]).read_text()); frames=raw['frames']
names=list(next(f['scores'] for f in frames if f['scores']))
keys=names+['headPitch','headYaw','headRoll']
times=np.array([f['t'] for f in frames])
matrix=np.full((len(frames),len(keys)),np.nan)
for i,f in enumerate(frames):
    if f['scores']:
        matrix[i,:len(names)]=[f['scores'][k] for k in names]
        h=face_metrics(f['points'])
        if h is not None: matrix[i,-3:]=h[11:]
neutral=np.nanmedian(matrix[(times>=3.5)&(times<=5)],axis=0)
matrix[:,-3:]-=neutral[-3:]
# Dropouts fade rather than freezing a confident expression indefinitely.
for k in range(matrix.shape[1]):
    good=np.isfinite(matrix[:,k]); ids=np.flatnonzero(good)
    if len(ids):
        interp=np.interp(times,times[ids],matrix[ids,k])
        near=np.min(np.abs(times[:,None]-times[ids]),axis=1)
        weight=np.clip((.3-near)/.18,0,1)
        matrix[:,k]=interp*weight
    else: matrix[:,k]=0
matrix=gaussian_filter1d(matrix,.45,axis=0)
matrix[:,:len(names)]=np.clip(matrix[:,:len(names)],0,1)
matrix[:,-3:]=np.clip(matrix[:,-3:],[-.8,-1.1,-.7],[.8,1.1,.7])
clips={}
for name,start,end in [('faceCloseup',0,22.2),('faceRecognition',.8,7),('faceSmile',6.3,12.3),('faceFade',12,21.4)]:
    ids=(times>=start)&(times<=end); values=matrix[ids]
    clips[name]=dict(source='IMG_2523',range=[start,end],fps=raw['fps'],duration=round((len(values)-1)/raw['fps'],6),frames=np.round(values,4).tolist())
by_name={name:i for i,name in enumerate(keys)}
calibration={k:round(float(neutral[by_name[k]]),5) for k in ['eyeLookInLeft','eyeLookOutLeft','eyeLookUpLeft','eyeLookDownLeft','eyeLookInRight','eyeLookOutRight','eyeLookUpRight','eyeLookDownRight']}
for k in ['eyeBlinkLeft','eyeBlinkRight','eyeSquintLeft','eyeSquintRight']:
    calibration[k]=round(float(np.percentile(matrix[:,by_name[k]],10)),5)
payload=dict(version=1,keys=keys,clips=clips,calibration=calibration,sourceSha256=raw['sha256'],modelSha256=raw['modelSha256'],frames=len(frames),detected=sum(f['scores'] is not None for f in frames))
target=Path(sys.argv[2]);target.write_text('/* Offline FaceLandmarker estimates, not individual anatomical muscles. */\nconst PALE_FACE_DATA = '+json.dumps(payload,separators=(',',':'))+';\n'+
    'for (const [name,take] of Object.entries(PALE_FACE_DATA.clips)) PALE_CAPTURE_DATA.clips[name]={fps:1,duration:take.duration,loop:false,frames:[PALE_CAPTURE_DATA.clips.watch.frames[0]],faceTake:name};\n')
print(json.dumps({k:dict(min=round(float(np.min(matrix[:,i])),3),max=round(float(np.max(matrix[:,i])),3)) for i,k in enumerate(keys)}))
