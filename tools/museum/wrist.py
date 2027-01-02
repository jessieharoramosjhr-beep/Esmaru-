#!/usr/bin/env python3
"""The skin where the number is: the patch of Lisuna's own left wrist (inside, under the hand) that 1217 is written on.
It takes the triangles of her body there (game/characters/lisuna/lead.bin), with their bones, and works out for each corner
where on the little picture of the number it lies, in metres round the arm (u) and along it towards the hand (v).
Run again if her model is made anew:  python3 tools/museum/wrist.py  ->  source/unfinished/museum/wrist.json"""
import json, os
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); D = os.path.join(R, 'game/characters/lisuna')
J = json.load(open(os.path.join(D, 'lead.json'))); B = open(os.path.join(D, 'lead.bin'), 'rb').read()
at = lambda n: B[J['blocks'][n][0]:J['blocks'][n][0] + J['blocks'][n][1]]
V = np.frombuffer(at('skin'), np.uint8).reshape(-1, 48); P = V[:, :12].copy().view('<f4'); N = V[:, 12:15].copy().view(np.int8) / 127.; I = np.frombuffer(at('skinI'), '<u2').reshape(-1, 3)
Y = .829; H = .024                                             # the middle of the number: about four centimetres above the crease of the wrist
arm = (np.isin(V[:, 20:24], (4, 18, 19)) * V[:, 24:28].astype(int)).sum(1) > 128                                     # not the hip behind it
ring = arm & (abs(P[:, 1] - Y) < .006); cx, cz = [(P[ring][:, k].min() + P[ring][:, k].max()) / 2 for k in (0, 2)]; r = np.hypot(P[ring][:, 0] - cx, P[ring][:, 2] - cz).mean()
a = np.arctan2(P[:, 2] - cz, P[:, 0] - cx); near = arm & (abs(P[:, 1] - Y) < H + .008) & (abs(a) < 1.35); T = I[near[I].all(1)]; used = np.unique(T); to = np.full(len(P), -1); to[used] = np.arange(len(used))
out = dict(r=round(float(r), 5), n=len(used), p=[round(float(v), 5) for v in P[used].ravel()], nrm=[round(float(v), 3) for v in N[used].ravel()], uv=[round(float(v), 5) for i in used for v in (a[i] * r, Y - P[i, 1])], j=V[used, 20:24].ravel().tolist(), w=V[used, 24:28].ravel().tolist(), i=to[T].ravel().tolist())
json.dump(out, open(os.path.join(R, 'source/unfinished/museum/wrist.json'), 'w'), separators=(',', ':')); print('wrist: %d corners, %d triangles, half round %.1f mm, arm %.1f x %.1f mm' % (len(used), len(T), r * 1e3, (P[ring][:, 0].max() - P[ring][:, 0].min()) * 1e3, (P[ring][:, 2].max() - P[ring][:, 2].min()) * 1e3))
