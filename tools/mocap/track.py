"""Track one consenting performer's local reference video (MediaPipe 0.10.21).

Usage: python track.py video.mp4 output.json --fps 15
Keep source video and raw landmark files outside the public game repository.
Coordinates are MediaPipe's anatomical left/right, not mirrored display sides.
"""
import argparse
import hashlib
import json
from pathlib import Path

import cv2
import mediapipe as mp


def landmarks(value, visibility=False):
    if value is None:
        return None
    return [[round(p.x, 6), round(p.y, 6), round(p.z, 6)] +
            ([round(p.visibility, 4)] if visibility else []) for p in value.landmark]


def main():
    parser = argparse.ArgumentParser(__doc__)
    parser.add_argument('video', type=Path)
    parser.add_argument('output', type=Path)
    parser.add_argument('--fps', type=float, default=15)
    args = parser.parse_args()
    cap = cv2.VideoCapture(str(args.video))
    source_fps = cap.get(cv2.CAP_PROP_FPS)
    if not cap.isOpened() or source_fps <= 0 or args.fps <= 0:
        raise SystemExit('Cannot open video, or invalid sampling rate')
    stride = max(1, round(source_fps / args.fps))
    width, height = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    frames = []
    with mp.solutions.holistic.Holistic(model_complexity=1, smooth_landmarks=True,
            refine_face_landmarks=True, min_detection_confidence=.5,
            min_tracking_confidence=.5) as tracker:
        index = 0
        while True:
            ok, image = cap.read()
            if not ok:
                break
            if index % stride == 0:
                rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
                rgb.flags.writeable = False
                result = tracker.process(rgb)
                frames.append(dict(t=round(index / source_fps, 5),
                    pose=landmarks(result.pose_landmarks, True),
                    world=landmarks(result.pose_world_landmarks, True),
                    face=landmarks(result.face_landmarks),
                    left=landmarks(result.left_hand_landmarks),
                    right=landmarks(result.right_hand_landmarks)))
                if len(frames) % 100 == 0:
                    print(f'{args.video.name}: {index / source_fps:.1f}s', flush=True)
            index += 1
    cap.release()
    summary = {key: sum(f[key] is not None for f in frames) for key in
               ('pose', 'world', 'face', 'left', 'right')}
    output = dict(source=args.video.name, sha256=hashlib.sha256(args.video.read_bytes()).hexdigest(),
        tracker='MediaPipe Holistic 0.10.21, complexity 1, refined face',
        sourceFps=source_fps, fps=source_fps / stride, width=width,
        height=height, summary=summary, frames=frames)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(output, separators=(',', ':')))
    print(json.dumps(dict(source=output['source'], frames=len(frames), detected=summary)), flush=True)


if __name__ == '__main__':
    main()
