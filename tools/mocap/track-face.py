"""Offline face capture: 52 estimated blendshape channels, 478 landmarks and head transform.
Usage: python track-face.py video.mp4 face_landmarker.task private-output.json
Model: https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
Expected SHA256: 64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff
No original video, model or raw landmarks are shipped to players.
"""
import hashlib
import json
import sys
from pathlib import Path
import cv2
import mediapipe as mp

video, model, output = map(Path, sys.argv[1:4])
digest = hashlib.sha256(model.read_bytes()).hexdigest()
if digest != '64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff':
    raise SystemExit('Unexpected face model; review its source/version before changing the pin.')
cap = cv2.VideoCapture(str(video))
fps = cap.get(cv2.CAP_PROP_FPS)
if not cap.isOpened() or fps <= 0:
    raise SystemExit('Video did not open')
options = mp.tasks.vision.FaceLandmarkerOptions(
    base_options=mp.tasks.BaseOptions(model_asset_path=str(model)),
    running_mode=mp.tasks.vision.RunningMode.VIDEO, num_faces=1,
    output_face_blendshapes=True, output_facial_transformation_matrixes=True,
    min_face_detection_confidence=.55, min_face_presence_confidence=.55,
    min_tracking_confidence=.55)
frames=[]
with mp.tasks.vision.FaceLandmarker.create_from_options(options) as tracker:
    index=0
    while True:
        ok, frame=cap.read()
        if not ok: break
        image=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
        result=tracker.detect_for_video(image,round(index*1000/fps))
        detected=bool(result.face_landmarks)
        frames.append(dict(t=round(index/fps,6),
            scores={s.category_name:round(s.score,6) for s in result.face_blendshapes[0]} if detected else None,
            points=[[round(p.x,6),round(p.y,6),round(p.z,6)] for p in result.face_landmarks[0]] if detected else None,
            matrix=result.facial_transformation_matrixes[0].round(6).tolist() if detected else None))
        index+=1
        if index%150==0: print(f'{index/fps:.1f}s',flush=True)
cap.release()
data=dict(source=video.name,sha256=hashlib.sha256(video.read_bytes()).hexdigest(),modelSha256=digest,
          tracker='MediaPipe FaceLandmarker float16/1; mediapipe 0.10.21',fps=fps,frames=frames)
output.write_text(json.dumps(data,separators=(',',':')))
print(json.dumps(dict(frames=len(frames),detected=sum(f['scores'] is not None for f in frames),channels=len(next(f['scores'] for f in frames if f['scores'])))))
