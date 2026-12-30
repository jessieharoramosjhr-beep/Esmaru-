"""Every hand of a video, 30 pictures a second: 21 points in metres (world) and in the picture. python track.py VIDEO OUT.json"""
import sys,json,hashlib,cv2,numpy as np,mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
from pathlib import Path
src,out=sys.argv[1:3]; here=Path(__file__).parent
c=cv2.VideoCapture(src); fps=c.get(cv2.CAP_PROP_FPS); F=[]; i=0
o=V.HandLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=str(here/'model/hand_landmarker.task')),running_mode=V.RunningMode.VIDEO,num_hands=1,min_hand_detection_confidence=.4,min_hand_presence_confidence=.4,min_tracking_confidence=.4)
with V.HandLandmarker.create_from_options(o) as h:
    while True:
        ok,b=c.read()
        if not ok: break
        r=h.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(b,cv2.COLOR_BGR2RGB)),int(i*1000/fps))
        if r.hand_landmarks: F.append(dict(t=i/fps,w=[[q.x,q.y,q.z] for q in r.hand_world_landmarks[0]],p=[[q.x,q.y,q.z] for q in r.hand_landmarks[0]],s=r.handedness[0][0].category_name,c=r.handedness[0][0].score))
        else: F.append(dict(t=i/fps,w=None))
        i+=1
json.dump(dict(fps=fps,size=[int(b.shape[1]) if b is not None else 0,0],frames=F),open(out,'w'))
print(len(F),'frames',sum(f['w'] is not None for f in F),'with a hand',set(f.get('s') for f in F))
