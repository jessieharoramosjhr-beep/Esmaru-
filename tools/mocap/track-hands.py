"""Offline camera-relative hand study; no inferred surgical force/depth measurements."""
import argparse,json,hashlib
from pathlib import Path
import cv2
import mediapipe as mp
p=argparse.ArgumentParser(__doc__);p.add_argument('video',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
c=cv2.VideoCapture(str(a.video));fps=c.get(cv2.CAP_PROP_FPS);stride=max(1,round(fps/15));frames=[];i=0
with mp.solutions.hands.Hands(max_num_hands=1,min_detection_confidence=.45,min_tracking_confidence=.45) as h:
 while True:
  ok,bgr=c.read()
  if not ok:break
  if i%stride==0:
   r=h.process(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB));hand=r.multi_hand_landmarks[0] if r.multi_hand_landmarks else None
   frames.append({'t':round(i/fps,5),'points':[[q.x,q.y,q.z] for q in hand.landmark] if hand else None})
  i+=1
c.release();a.output.write_text(json.dumps({'source':a.video.name,'sha256':hashlib.sha256(a.video.read_bytes()).hexdigest(),'fps':fps/stride,'frames':frames},separators=(',',':')))
print(json.dumps({'source':a.video.name,'frames':len(frames),'detected':sum(f['points'] is not None for f in frames)}))
