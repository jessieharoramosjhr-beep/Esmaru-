"""Bind Lisuna to the game's own 56-bone rig (rig97), the way Álvaro is bound, so every native pose drives her.

Run from the repo root with numpy (no Blender): python3 tools/lisuna/bind_native.py
Reads game/models/lisuna/Lisuna-rig.glb (tools/lisuna/rig.py: three meshes, 20 joints, procedural weights, face
morphs) and writes game/characters/lisuna/:
  body.bin, clothes.bin, hair.bin  32 bytes a vertex: position f32x3, normal i8x4, uv f32x2, joints u8x4, weights u8x4
                                    (body adds 4 bytes: blink dy/dz and jaw dy/dz, i8, scaled by model.json morphScale)
  *.idx                             u16 triangle indices
  body.jpg, clothes.jpg, hair-normal.jpg   the supplied maps
  model.json                        rig97 origins 0-25, dims for bodyDims, counts
Steps:
  1. Pose the T-pose arms down (84 deg, a little out from the hips) with her own skin weights.
  2. Turn her to the game's axes: glTF faces +z with her left at +x; rig97 faces -z with the left at -x. That is a half
     turn about y: game = (-x, y, -z). Handedness is kept, so triangles keep their winding.
  3. Scale to 1.60 m: Lanzarote women's mean stature in the ULPGC skeletal study is 160 cm (docs/LISUNA.md).
  4. Map her joints to rig97 ids; derive the joints she has no bone for (12, 13, 15, 16-18, 20) as Álvaro's export does.
"""
import json, struct, math
from pathlib import Path
import numpy as np

SRC = Path('game/models/lisuna/Lisuna-rig.glb')
OUT = Path('game/characters/lisuna'); OUT.mkdir(parents=True, exist_ok=True)
H = 1.60
DOWN = math.radians(84)

b = SRC.read_bytes(); n = struct.unpack_from('<I', b, 12)[0]; g = json.loads(b[20:20 + n]); raw = b[28 + n:]
def acc(i):
    a = g['accessors'][i]
    ct = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[a['componentType']]
    k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    if 'bufferView' not in a:
        out = np.zeros((a['count'], k), 'f4'); s = a['sparse']
        ix = np.frombuffer(raw, '<u2', s['count'], g['bufferViews'][s['indices']['bufferView']]['byteOffset'])
        out[ix] = np.frombuffer(raw, '<f4', s['count'] * k, g['bufferViews'][s['values']['bufferView']]['byteOffset']).reshape(-1, k)
        return out
    v = g['bufferViews'][a['bufferView']]
    return np.frombuffer(raw, ct, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], k).astype('f8' if ct == '<f4' else ct)

# her joints: world origins from the node chain (translations only)
skin = g['skins'][0]; jn = skin['joints']; names = [g['nodes'][j]['name'] for j in jn]
parent = {}
for i, nd in enumerate(g['nodes']):
    for c in nd.get('children', []): parent[c] = i
def world(j):
    p = np.zeros(3)
    while j is not None and 'translation' in g['nodes'][j]:
        p += g['nodes'][j]['translation']; j = parent.get(j)
    return p
J = np.array([world(j) for j in jn])
ix = {nm: i for i, nm in enumerate(names)}

# 1. arms down: one rotation about z at each shoulder, for the joints of that arm
R = {}
for side, s in (('L', 1), ('R', -1)):
    a = -s * DOWN; c, si = math.cos(a), math.sin(a)
    rot = np.array([[c, -si, 0], [si, c, 0], [0, 0, 1]]); ctr = J[ix['Arm' + side]].copy()
    for nm in ('Arm', 'Elbow', 'Hand'):
        R[ix[nm + side]] = (rot, ctr)
for j, (rot, ctr) in R.items():
    J[j] = rot @ (J[j] - ctr) + ctr if j != ix['ArmL'] and j != ix['ArmR'] else J[j]

def pose(P, N, jo, w):
    P2 = np.zeros_like(P); N2 = np.zeros_like(N)
    for k in range(4):
        jj = jo[:, k]; ww = w[:, k:k + 1]; p = P.copy(); nn = N.copy()
        for j, (rot, ctr) in R.items():
            m = jj == j
            if m.any(): p[m] = (P[m] - ctr) @ rot.T + ctr; nn[m] = N[m] @ rot.T
        P2 += ww * p; N2 += ww * nn
    N2 /= np.linalg.norm(N2, axis=1, keepdims=True) + 1e-9
    return P2, N2

# 2-3. game axes and scale; top of her head (body mesh) to H
body0 = acc(g['meshes'][0]['primitives'][0]['attributes']['POSITION'])
S = H / body0[:, 1].max()
def game(P): return np.stack([-P[:, 0], P[:, 1], -P[:, 2]], 1) * S
def gameN(N): return np.stack([-N[:, 0], N[:, 1], -N[:, 2]], 1)
G = game(J)

# 4. rig97 ids
MAP = {'Hips': 0, 'Spine': 11, 'Chest': 1, 'Neck': 14, 'Head': 2, 'Waves': 2,
       'ArmL': 3, 'ElbowL': 4, 'HandL': 19, 'ThighL': 7, 'KneeL': 8, 'FootL': 22, 'ToeL': 23,
       'ArmR': 5, 'ElbowR': 6, 'HandR': 21, 'ThighR': 9, 'KneeR': 10, 'FootR': 24, 'ToeR': 25}
O = [None] * 26
for nm, r in MAP.items():
    if nm != 'Waves': O[r] = G[ix[nm]].tolist()
mix = lambda a, b, t: [a[k] + (b[k] - a[k]) * t for k in range(3)]
O[12] = mix(O[11], O[1], .5)
O[13] = mix(O[1], O[14], .75)
headH = H - O[2][1]
O[15] = [0, O[2][1] + headH * .20, -.01 * H / 1.75]
O[16] = [O[3][0] * .28, O[3][1] - .018 + .035, O[3][2]]
O[17] = [O[5][0] * .28, O[5][1] - .018 + .035, O[5][2]]
O[18] = mix(O[4], O[19], .52)
O[20] = mix(O[6], O[21], .52)
rid = np.array([MAP[nm] for nm in names], 'u1')
dist = lambda a, c: float(np.linalg.norm(np.array(O[a]) - np.array(O[c])))
D = {'H': H, 'legLen': O[0][1], 'ua': dist(3, 4), 'fa': dist(4, 19), 'thigh': O[7][1] - O[8][1],
     'shin': O[8][1] - O[22][1] + .055 * H / 1.75, 'shX': abs(O[3][0]), 'hipX': abs(O[7][0]), 'headH': headH,
     'torso': O[13][1] - O[1][1], 'neck': O[2][1] - O[13][1]}

meta = {'version': 1, 'source': SRC.name, 'height': H, 'origins': O, 'dims': D, 'parts': {}}
names_out = ['body', 'clothes', 'hair']
morphNames = g['meshes'][0].get('extras', {}).get('targetNames', [])
for mi, part in enumerate(names_out):
    pr = g['meshes'][mi]['primitives'][0]; at = pr['attributes']
    P, N, UV = acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0'])
    jo = acc(at['JOINTS_0']).astype(int); w = acc(at['WEIGHTS_0'])
    P2, N2 = pose(P, N, jo, w)
    P2, N2 = game(P2), gameN(N2)
    # rig97 ids; merge duplicates (Waves into Head), renormalize to bytes summing to 255
    jr = rid[jo]; wq = np.zeros_like(w)
    for k in range(4):
        for k2 in range(k):
            same = jr[:, k] == jr[:, k2]; wq[same, k2] += w[same, k]; w[same, k] = 0
        wq[:, k] += w[:, k]
    wq /= wq.sum(1, keepdims=True); wb = np.round(wq * 255).astype(int)
    wb[:, 0] += 255 - wb.sum(1)
    V = bytearray()
    stride = 36 if mi == 0 else 32
    rec = np.zeros(len(P2), dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('uv', '<f4', 2), ('j', 'u1', 4), ('w', 'u1', 4)] + ([('m', 'i1', 4)] if mi == 0 else []))
    rec['p'] = P2; rec['n'][:, :3] = np.round(N2 * 127); rec['uv'] = UV; rec['j'] = jr; rec['w'] = wb
    if mi == 0 and 'targets' in pr:
        def tgt(nm): return gameN(acc(pr['targets'][morphNames.index(nm)]['POSITION'])) * S
        blink = tgt('eyeBlinkLeft') + tgt('eyeBlinkRight'); jaw = tgt('jawOpen')
        M = np.stack([blink[:, 1], blink[:, 2], jaw[:, 1], jaw[:, 2]], 1)
        sc = float(np.abs(M).max()) or 1
        rec['m'] = np.round(M / sc * 127); meta['morphScale'] = sc; meta['morphs'] = ['blink', 'jawOpen']
    (OUT / (part + '.bin')).write_bytes(rec.tobytes())
    idx = acc(pr['indices']).astype('<u2').ravel()
    (OUT / (part + '.idx')).write_bytes(idx.tobytes())
    meta['parts'][part] = {'vertices': len(P2), 'indices': len(idx), 'stride': rec.itemsize,
                           'min': P2.min(0).round(4).tolist(), 'max': P2.max(0).round(4).tolist()}
# maps: body and clothes albedo, the hair's normal map (its colour is a constant)
for name, ti in (('body', 0), ('clothes', 1), ('hair-normal', 2)):
    im = g['images'][g['textures'][ti]['source']]; v = g['bufferViews'][im['bufferView']]
    (OUT / (name + '.jpg')).write_bytes(raw[v['byteOffset']:v['byteOffset'] + v['byteLength']])
meta['hairColor'] = g['materials'][2]['pbrMetallicRoughness']['baseColorFactor'][:3]
meta['roughness'] = [m['pbrMetallicRoughness'].get('roughnessFactor', .6) for m in g['materials']]
(OUT / 'model.json').write_text(json.dumps(meta, separators=(',', ':')))
print('BOUND', {k: v['vertices'] for k, v in meta['parts'].items()}, 'H', H, 'scale', round(S, 4))
print('dims', {k: round(v, 3) for k, v in D.items()})
