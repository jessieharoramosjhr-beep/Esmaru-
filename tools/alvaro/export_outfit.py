"""Fit, rig and export Álvaro's supplied medieval outfit (Meshy FBX, static, no skeleton) to his supplied body.

Run from the repository root, with Blender or the `bpy` Python module:
  blender -b -t 2 --python tools/alvaro/export_outfit.py
  python tools/alvaro/export_outfit.py          (pip install bpy pillow numpy)
Optional: -- --renders DIR   writes fit check renders (Cycles) to DIR.

Writes game/characters/don-alvaro/outfit.bin, hat.bin, outfit-albedo.jpg, outfit-normal.png, outfit-roughness.png and
adds an `outfit` entry to model.json (the body entries are left as they are).

Method
 1. The body is posed with its arms 50 degrees below horizontal (clear of the torso, close to the outfit's A-pose).
 2. The garment is mapped onto that body: a piecewise vertical map from measured landmarks (sole, crotch, armhole,
    shoulder, collar), one lateral scale, and each sleeve moved rigidly from its own axis (armhole to cuff) onto the
    body's shoulder-to-wrist axis. Then every vertex's distance from the body surface is remapped monotonically
    (layers keep their order, nothing stays inside the skin, tight pieces sit a few millimetres off it).
 3. Skin weights come from the nearest body surface (barycentric blend of its four weights), searched only on the
    right body region (sleeves on their arm, hose on the legs, the rest on the trunk).
 4. Like the native garments, hanging cloth gets a sway weight that grows toward the hem (driven at runtime by the same
    per-person spring and breeze, uSw) and the coat skirt follows the thigh on its side, a little at the belt and
    more toward the hem, less near the centre.
 5. Each vertex is un-skinned from the fitting pose to the bind pose and re-skinned to the game's rest pose (arms
    straight down), exactly as tools/alvaro/export_model.py bakes the body, then written in the body's layout plus
    one float: 4 joint-local positions, normal, UV, joints, weights, sway (26 floats).
 6. The cap is fitted to the outside of the supplied hairpiece at the brow band and parented to the head joint. The
    hair above the cap's band (`outfit.brim`) is hidden while the cap is worn.
"""
import bpy, bmesh, json, struct, pathlib, math, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'source/characters/don-alvaro'
OUT = ROOT / 'game/characters/don-alvaro'
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RENDERS = pathlib.Path(argv[argv.index('--renders') + 1]) if '--renders' in argv else None
FIT_DROP = math.radians(50)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC / 'Don_Alvaro_2K.glb'))
arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
body = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
arm.animation_data_clear()
bpy.ops.import_scene.fbx(filepath=str(SRC / 'outfit/medieval_outfit.fbx'))
garment = next(o for o in bpy.context.scene.objects if o.type == 'MESH' and o != body)
AW = arm.matrix_world

# ---------- game joint ids (same table as export_model.py) ----------
mp = {'Hips': 0, 'Spine': 11, 'Spine1': 12, 'Spine2': 1, 'Neck': 14, 'Head': 2}
for side, ids in [('Left', [16, 3, 4, 19, 7, 8, 22, 23]), ('Right', [17, 5, 6, 21, 9, 10, 24, 25])]:
    for k, i in zip(['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'], ids): mp[side + k] = i
    for f, name in enumerate(['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']):
        for k in range(3): mp[side + 'Hand' + name + str(k + 1)] = (26 if side == 'Left' else 41) + f * 3 + k
bone_of = {i: 'mixamorig:' + n for n, i in mp.items()}
ARM_IDS = {'L': {16, 3, 4, 19} | set(range(26, 41)), 'R': {17, 5, 6, 21} | set(range(41, 56))}
LEG_IDS = {7, 8, 22, 23, 9, 10, 24, 25}

def reset():
    for b in arm.pose.bones: b.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()

def swing_arms(target):
    """Point each upper arm along target(side) (world), rotating about its head, as export_model.py does."""
    for side in ['Left', 'Right']:
        b = arm.pose.bones['mixamorig:' + side + 'Arm']; child = arm.pose.bones['mixamorig:' + side + 'ForeArm']
        h = AW @ b.head; v = (AW @ child.head) - h; q = v.rotation_difference(target(side, v.length))
        b.matrix = AW.inverted() @ Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ AW @ b.matrix
        bpy.context.view_layer.update()

def skin_mats():
    """World-space skinning matrix per game joint id: bind -> current pose."""
    M = {}
    for i, name in bone_of.items():
        pb = arm.pose.bones[name]
        M[i] = AW @ pb.matrix @ pb.bone.matrix_local.inverted() @ AW.inverted()
    return M

def evaluated():
    deps = bpy.context.evaluated_depsgraph_get(); ob = body.evaluated_get(deps); m = ob.to_mesh()
    m.calc_loop_triangles()
    P = [ob.matrix_world @ v.co for v in m.vertices]
    T = [tuple(t.vertices) for t in m.loop_triangles]
    return P, T, ob, m

# Body vertex weights in game ids (top 4, normalised).
groups = {g.index: mp.get(g.name.removeprefix('mixamorig:'), 1) for g in body.vertex_groups}
BWT = []
for v in body.data.vertices:
    a = {}
    for g in v.groups: a[groups[g.group]] = a.get(groups[g.group], 0) + g.weight
    a = sorted(a.items(), key=lambda p: -p[1])[:4] or [(1, 1)]
    s = sum(x[1] for x in a); BWT.append([(i, w / s) for i, w in a])

# ---------- export pose (identical to export_model.py) ----------
reset()
swing_arms(lambda side, l: Vector((0, 0, -l)))
NM = skin_mats()
P_ex, _, ob, m = evaluated(); floor = min(p.z for p in P_ex); top = max(p.z for p in P_ex); SCALE = 1.72 / (top - floor)
ob.to_mesh_clear()
def pt(p): return [-p.x * SCALE, (p.z - floor) * SCALE, p.y * SCALE]
def gn(n): return [-n.x, n.z, n.y]
O = [None] * 56
for name, i in mp.items(): O[i] = pt(AW @ arm.pose.bones['mixamorig:' + name].head)
meta = json.loads((OUT / 'model.json').read_text())
err = max(abs(a - b) for i in range(56) if O[i] for a, b in zip(O[i], meta['origins'][i]))
assert err < 1e-4, 'body rest pose differs from model.json (%.5f); re-run export_model.py first' % err
O = meta['origins']

# ---------- fitting pose ----------
reset()
swing_arms(lambda side, l: Vector(((1 if side == 'Left' else -1) * math.cos(FIT_DROP), 0, -math.sin(FIT_DROP))) * l)
FM = skin_mats()
BP, BT, ob, bm_ = evaluated()
BN = [None] * len(BP)
acc = [Vector() for _ in BP]
for t in BT:
    a, b, c = (BP[i] for i in t); n = (b - a).cross(c - a)
    for i in t: acc[i] += n
BN = [n.normalized() if n.length > 1e-12 else Vector((0, 0, 1)) for n in acc]
ob.to_mesh_clear()
def jpos(n): return AW @ arm.pose.bones['mixamorig:' + n].head

def tri_region(t):
    ids = {}
    for v in t:
        for j, w in BWT[v]: ids[j] = ids.get(j, 0) + w
    j = max(ids, key=ids.get)
    if j in ARM_IDS['L']: return 'L'
    if j in ARM_IDS['R']: return 'R'
    if j in LEG_IDS: return 'legs'
    if j in (2, 14, 15): return 'head'
    return 'trunk'
REG = [tri_region(t) for t in BT]
def bvh(regions):
    idx = [k for k, r in enumerate(REG) if r in regions]
    return BVHTree.FromPolygons(BP, [BT[k] for k in idx]), idx
TREES = {'L': bvh({'L'}), 'R': bvh({'R'}), 'legs': bvh({'legs', 'trunk'}), 'trunk': bvh({'trunk', 'legs', 'head'}),
         'all': bvh({'L', 'R', 'legs', 'trunk', 'head'})}

def nearest(tree, p):
    t, idx = TREES[tree]; loc, nrm, k, d = t.find_nearest(p)
    tri = BT[idx[k]]; a, b, c = (BP[i] for i in tri)
    # barycentric of loc
    v0, v1, v2 = b - a, c - a, loc - a; d00, d01, d11 = v0.dot(v0), v0.dot(v1), v1.dot(v1); d20, d21 = v2.dot(v0), v2.dot(v1)
    den = d00 * d11 - d01 * d01 or 1e-12; y = (d11 * d20 - d01 * d21) / den; z = (d00 * d21 - d01 * d20) / den; x = 1 - y - z
    n = (BN[tri[0]] * x + BN[tri[1]] * y + BN[tri[2]] * z).normalized()
    wts = {}
    for vi, f in zip(tri, (x, y, z)):
        for j, w in BWT[vi]: wts[j] = wts.get(j, 0) + w * max(0, f)
    return loc, n, wts

# ---------- garment parts ----------
GW = [garment.matrix_world @ v.co for v in garment.data.vertices]
bm = bmesh.new(); bm.from_mesh(garment.data); bm.verts.ensure_lookup_table()
seen = set(); parts = []
for v in bm.verts:
    if v.index in seen: continue
    st = [v]; seen.add(v.index); comp = []
    while st:
        x = st.pop(); comp.append(x.index)
        for e in x.link_edges:
            y = e.other_vert(x)
            if y.index not in seen: seen.add(y.index); st.append(y)
    parts.append(comp)
bm.free()
def box(c): return [min(GW[i][k] for i in c) for k in range(3)], [max(GW[i][k] for i in c) for k in range(3)]
parts.sort(key=len, reverse=True)
hat = max(parts, key=lambda c: box(c)[0][2])
trunk = parts[0]
legs = max((c for c in parts if box(c)[1][2] < .1 and len(c) > 500), key=len)
sleeves = sorted((c for c in parts if c not in (hat, trunk, legs) and len(c) > 300 and abs(box(c)[0][0] + box(c)[1][0]) > .3), key=lambda c: -box(c)[0][0])
assert len(sleeves) == 2, 'expected two sleeves'
KIND = {}
for i in trunk: KIND[i] = 'trunk'
for i in legs: KIND[i] = 'legs'
for i in hat: KIND[i] = 'hat'
for side, c in zip('LR', sleeves):
    for i in c: KIND[i] = side
rigid = []
for c in parts:
    if c[0] in KIND: continue
    lo, hi = box(c); cx = (lo[0] + hi[0]) / 2
    sb = [box(s) for s in sleeves]
    side = next((s for s, (a, b) in zip('LR', sb) if all(a[k] - .01 <= lo[k] and hi[k] <= b[k] + .01 for k in (0, 2))), None)
    if side:
        for i in c: KIND[i] = side
    elif len(c) > 150:          # pouch, dagger: hang from the belt as one piece
        rigid.append(c)
        for i in c: KIND[i] = 'hang'
    else:
        for i in c: KIND[i] = 'trunk'   # belt, buttons

# ---------- landmarks ----------
crotch_o = min(GW[i].z for i in legs if abs(GW[i].x) < .012)
sole_o = min(GW[i].z for i in legs)
belt_o = min(GW[i].z for c in parts if 60 < len(c) < 150 for i in c)          # the belt band's lower edge
hem_o = min(GW[i].z for i in trunk)
def sleeve_axis(c):
    zs = sorted(GW[i].z for i in c); lo = [GW[i] for i in c if GW[i].z < zs[len(zs) // 12]]; hi = [GW[i] for i in c if GW[i].z > zs[-len(zs) // 12]]
    return sum(hi, Vector()) / len(hi), sum(lo, Vector()) / len(lo)
arm_o = sum(sleeve_axis(c)[0].z for c in sleeves) / 2
collar_o = max(GW[i].z for i in trunk)
crotch_b = min(p.z for k, p in enumerate(BP) if abs(p.x) < .012 and .6 < p.z < 1.15) + .01
arm_b = (jpos('LeftArm').z + jpos('RightArm').z) / 2
neck_b = jpos('Neck').z; head_b = jpos('Head').z
ZMAP = [(sole_o, 0.0), (crotch_o, crotch_b), (arm_o, arm_b - .015), (arm_o + .05, arm_b + .045), (collar_o - .02, neck_b + .02), (collar_o, neck_b + .05)]
def zmap(z):
    if z <= ZMAP[0][0]: return ZMAP[0][1] + (z - ZMAP[0][0]) * (ZMAP[1][1] - ZMAP[0][1]) / (ZMAP[1][0] - ZMAP[0][0])
    for (a, A), (b, B) in zip(ZMAP, ZMAP[1:]):
        if z <= b: return A + (z - a) * (B - A) / (b - a)
    return ZMAP[-1][1] + (z - ZMAP[-1][0])
# lateral scales: hose against the thighs, doublet against the waist
def half_width(pts): return (max(p.x for p in pts) - min(p.x for p in pts)) / 2
legs_mid_o = [GW[i] for i in legs if abs(GW[i].z - (crotch_o + sole_o) / 2) < .01 and GW[i].x > 0]
legs_mid_b = [p for p in BP if abs(p.z - crotch_b / 2) < .01 and 0 < p.x < .3]
SX_LEG = half_width(legs_mid_b) / half_width(legs_mid_o)
waist_o = [GW[i] for i in trunk if abs(GW[i].z - (belt_o + .03)) < .01]
waist_b = [p for p in BP if abs(p.z - zmap(belt_o + .03)) < .01 and abs(p.x) < .3]
SX_TRUNK = half_width(waist_b) / half_width(waist_o) * 1.02
def body_center(z, xs=None):
    pts = [p for p in BP if abs(p.z - z) < .012 and abs(p.x) < .3 and (xs is None or p.x * xs > .02)]
    return Vector(((min(p.x for p in pts) + max(p.x for p in pts)) / 2, (min(p.y for p in pts) + max(p.y for p in pts)) / 2))
def garment_center(z, src, xs=None):
    pts = [GW[i] for i in src if abs(GW[i].z - z) < .012 and (xs is None or GW[i].x * xs > .005)]
    return Vector(((min(p.x for p in pts) + max(p.x for p in pts)) / 2, (min(p.y for p in pts) + max(p.y for p in pts)) / 2)) if pts else None
print('landmarks sole %.3f crotch %.3f belt %.3f arm %.3f collar %.3f | body crotch %.3f arm %.3f neck %.3f | sx legs %.3f trunk %.3f'
      % (sole_o, crotch_o, belt_o, arm_o, collar_o, crotch_b, arm_b, neck_b, SX_LEG, SX_TRUNK))

FIT = {}
gc_cache = {}
for i, p in enumerate(GW):
    k = KIND[i]
    if k == 'hat' or k in 'LR': continue
    z = zmap(p.z)
    below = p.z < crotch_o - .02 and k == 'legs'
    if below:   # each hose leg around its own body leg
        xs = 1 if p.x > 0 else -1; key = ('leg', xs, round(p.z, 2))
        if key not in gc_cache: gc_cache[key] = (garment_center(round(p.z, 2), legs, xs), body_center(zmap(round(p.z, 2)), xs))
        go, bo = gc_cache[key]
        if go is None: go = Vector((p.x, p.y))
        FIT[i] = Vector((bo.x + (p.x - go.x) * SX_LEG, bo.y + (p.y - go.y) * SX_LEG, z))
    else:
        key = ('trunk', round(min(max(z, crotch_b + .03), neck_b), 2))
        if key not in gc_cache: gc_cache[key] = body_center(key[1])
        bo = gc_cache[key]
        FIT[i] = Vector((p.x * SX_TRUNK, bo.y + p.y * SX_TRUNK, z))
# sleeves: rigid move from the sleeve's own axis onto the body's shoulder-to-wrist axis
for side, c, name in [('L', sleeves[0], 'Left'), ('R', sleeves[1], 'Right')]:
    s_o, w_o = sleeve_axis(c); S_b = jpos(name + 'Arm'); W_b = jpos(name + 'Hand')
    ax_o = (w_o - s_o); ax_b = (W_b - S_b); q = ax_o.normalized().rotation_difference(ax_b.normalized())
    La = (ax_b.length - .01) / ax_o.length
    mid = S_b + ax_b * .3; rb = sum((p - mid - ax_b.normalized() * (p - mid).dot(ax_b.normalized())).length for k2, p in enumerate(BP)
                                    if (p - mid).dot(ax_b.normalized()) ** 2 < .0004 and (p - mid).length < .12) or 1
    cnt = sum(1 for p in BP if (p - mid).dot(ax_b.normalized()) ** 2 < .0004 and (p - mid).length < .12) or 1; rb /= cnt
    mo = s_o + ax_o * .3; d = ax_o.normalized()
    ring = [(GW[i] - mo - d * (GW[i] - mo).dot(d)).length for i in c if (GW[i] - mo).dot(d) ** 2 < .0001]
    ro = sum(ring) / len(ring); Rr = rb * 1.18 / ro
    for i in [i for i in KIND if KIND[i] == side]:   # the sleeve and its buttons
        v = GW[i] - s_o; along = v.dot(d); rad = v - d * along
        FIT[i] = S_b + q @ (d * along * La + rad * Rr)
    print('sleeve', side, 'length x%.2f radial x%.2f' % (La, Rr))

# distance remap off the body surface (monotonic: layers keep their order)
def settle(i, p, tree, gap, slope):
    loc, n, w = nearest(tree, p); d = (p - loc).dot(n)
    return loc + n * (gap + slope * max(0.0, d)), w, loc
# pouch and dagger keep their shape: scaled about the point where they hang from the belt, then moved clear of the body
for c in rigid:
    zs = sorted(GW[i].z for i in c); topv = [GW[i] for i in c if GW[i].z >= zs[-max(3, len(c) // 10)]]
    t_o = sum(topv, Vector()) / len(topv); bo = body_center(zmap(t_o.z))
    t_b = Vector((t_o.x * SX_TRUNK, bo.y + t_o.y * SX_TRUNK, zmap(t_o.z)))
    for i in c: FIT[i] = t_b + (GW[i] - t_o) * 1.75
    worst = 0; _, n_b, _ = nearest('trunk', t_b)
    for i in c:
        loc, n, _ = nearest('all', FIT[i]); worst = max(worst, .012 - (FIT[i] - loc).dot(n))
    for i in c: FIT[i] += n_b * max(0, worst)
WTS = {}; NEAR = {}
for i in FIT:
    k = KIND[i]
    if k == 'hang': continue
    tree = {'L': 'L', 'R': 'R', 'legs': 'legs'}.get(k, 'trunk')
    boot = k == 'legs' and GW[i].z < sole_o + .085
    gap, slope = (.010, .9) if boot else (.006, .55) if k in ('legs', 'L', 'R') else (.012, .8)
    FIT[i], WTS[i], NEAR[i] = settle(i, FIT[i], tree, gap, slope)
# a second pass catches anything pushed back inside by a neighbouring region (e.g. coat over the hips)
for i in FIT:
    if KIND[i] == 'hang': continue
    loc, n, _ = nearest('all', FIT[i]); d = (FIT[i] - loc).dot(n)
    if d < .005: FIT[i] = loc + n * .005

# ---------- weights and sway (the native clothing physics) ----------
hipL, hipR = jpos('LeftUpLeg'), jpos('RightUpLeg'); half = abs(hipL.x - hipR.x) / 2
belt_b = zmap(belt_o); hem_b = zmap(hem_o)
SWAY = {}
def top4(w):
    a = sorted(w.items(), key=lambda p: -p[1])[:4]; s = sum(x[1] for x in a) or 1; a = [(j, x / s) for j, x in a]
    while len(a) < 4: a.append((a[0][0], 0.0))
    return a
for i in FIT:
    k = KIND[i]; p = FIT[i]; SWAY[i] = 0.0
    if k == 'trunk' and p.z < belt_b:
        t = min(1, max(0, (belt_b - p.z) / max(.05, belt_b - hem_b)))
        SWAY[i] = .40 * t * t * (3 - 2 * t)
        lat = min(1, abs(p.x) / (half * 1.4)); front = p.y < hipL.y - .01
        wl = (min(.82, t * 1.25) if front else min(.55, t * .9)) * lat * lat * (3 - 2 * lat)
        w = {0: 1 - wl}
        if wl > .02: w[7 if p.x > 0 else 9] = wl
        WTS[i] = w
for c in rigid:   # pouch and dagger hang from the belt: hips, a little of the thigh, sway toward the bottom
    zs = [FIT[i].z for i in c]; hi, lo = max(zs), min(zs); xs = 1 if sum(FIT[i].x for i in c) > 0 else -1
    for i in c:
        t = (hi - FIT[i].z) / max(.01, hi - lo); WTS[i] = {0: .85, 7 if xs > 0 else 9: .15}; SWAY[i] = .12 + .18 * t
for i in WTS: WTS[i] = top4(WTS[i])

# ---------- hat: fitted to the outside of the supplied hair, parented to the head ----------
raw = (OUT / 'hair.bin').read_bytes(); HF = struct.unpack('<' + 'f' * (len(raw) // 4), raw)
hair = [HF[o:o + 3] for o in range(0, len(HF), 25)]
htop = max(p[1] for p in hair); band = htop - .085
above = [p for p in hair if p[1] > band]
hx0, hx1 = min(p[0] for p in above), max(p[0] for p in above); hz0, hz1 = min(p[2] for p in above), max(p[2] for p in above)
H = [Vector((-GW[i].x, GW[i].z, GW[i].y)) for i in hat]          # game axes
hy0 = min(p.y for p in H); hy1 = max(p.y for p in H); rim = [p for p in H if p.y < hy0 + .2 * (hy1 - hy0)]
rx0, rx1 = min(p.x for p in rim), max(p.x for p in rim); rz0, rz1 = min(p.z for p in rim), max(p.z for p in rim)
sx = (hx1 - hx0) * 1.05 / (rx1 - rx0); sz = (hz1 - hz0) * 1.05 / (rz1 - rz0); sy = (sx + sz) / 2
tilt = Matrix.Rotation(math.radians(-7), 3, 'X')   # the cap sits a little back on the head
cH = Vector(((rx0 + rx1) / 2, hy0, (rz0 + rz1) / 2)); cB = Vector(((hx0 + hx1) / 2, band - .012, (hz0 + hz1) / 2 + .004))
HAT = [cB + tilt @ Vector(((p.x - cH.x) * sx, (p.y - cH.y) * sy, (p.z - cH.z) * sz)) for p in H]
hat_local = {i: q for i, q in zip(hat, HAT)}
print('cap scale %.3f %.3f %.3f band %.3f' % (sx, sy, sz, band))

# ---------- bake: fit pose -> bind -> game rest ----------
def mat_blend(Ms, w):
    S = Matrix(((0.0, 0.0, 0.0, 0.0),) * 4)
    for j, x in w:
        if x: S = S + Ms[j] * x
    return S
me = garment.data; me.calc_loop_triangles()
nmat = garment.matrix_world.to_3x3().inverted().transposed()
V = []; HV = []
for t in me.loop_triangles:
    rowsG = []; rowsH = []
    for li, vi in zip(t.loops, t.vertices):
        uv = list(me.uv_layers.active.data[li].uv); n0 = (nmat @ me.corner_normals[li].vector).normalized()
        if KIND[vi] == 'hat':
            p = hat_local[vi]; n = Vector((-n0.x, n0.z, n0.y)); n = Vector((n.x / sx, n.y / sy, n.z / sz)); n = (tilt @ n).normalized()
            rowsH.extend(list(p) * 4 + list(n) + uv + [2, 2, 2, 2] + [1, 0, 0, 0] + [0]); continue
        w = WTS[vi]
        S = mat_blend(FM, w); Sinv = S.inverted_safe(); pb = Sinv @ FIT[vi]
        N = mat_blend(NM, w); pr = N @ pb
        # normal: carry the source normal through the sleeve rotation / scale roughly, then through the poses
        nn = (N.to_3x3() @ (Sinv.to_3x3() @ n0)).normalized() if KIND[vi] not in 'LR' else None
        if nn is None:
            side, c, name = ('L', sleeves[0], 'Left') if KIND[vi] == 'L' else ('R', sleeves[1], 'Right')
            s_o, w_o = sleeve_axis(c); q = (w_o - s_o).normalized().rotation_difference((jpos(name + 'Hand') - jpos(name + 'Arm')).normalized())
            nn = (N.to_3x3() @ (Sinv.to_3x3() @ (q @ n0))).normalized()
        P = pt(pr); n = gn(nn)
        local = [P[k] - O[j][k] for j, x in w for k in range(3)]
        rowsG.extend(local + n + uv + [float(j) for j, x in w] + [x for j, x in w] + [SWAY[vi]])
    V.extend(rowsG); HV.extend(rowsH)
# the hat triangles are written apart from the garment; a triangle is never split between them (the hat is its own part)
(OUT / 'outfit.bin').write_bytes(struct.pack('<' + 'f' * len(V), *V))
(OUT / 'hat.bin').write_bytes(struct.pack('<' + 'f' * len(HV), *HV))

# ---------- maps ----------
from PIL import Image
im = Image.open(SRC / 'outfit/albedo.png').convert('RGB'); im.save(OUT / 'outfit-albedo.jpg', quality=88)
Image.open(SRC / 'outfit/normal.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(OUT / 'outfit-normal.png')
Image.open(SRC / 'outfit/roughness.png').convert('L').resize((1024, 1024), Image.LANCZOS).convert('RGB').save(OUT / 'outfit-roughness.png')
# first-person sleeve colour: the albedo under the sleeve UVs
px = im.load(); W_, H_ = im.size; acc = [0, 0, 0]; cnt = 0
for t in me.loop_triangles:
    for li, vi in zip(t.loops, t.vertices):
        if KIND[vi] in 'LR':
            u, v = me.uv_layers.active.data[li].uv; c = px[min(W_ - 1, int(u * W_)), min(H_ - 1, int((1 - v) * H_))]
            for k in range(3): acc[k] += c[k]
            cnt += 1
sleeve = [round(a / cnt / 255, 3) for a in acc]
meta['outfit'] = {'source': 'Meshy_AI_medieval_clothing_asset_20261215_texture.fbx', 'vertices': len(V) // 26, 'hatVertices': len(HV) // 26,
                  'stride': 26, 'brim': round(band, 4), 'sleeveColor': sleeve, 'fitPoseDrop': 50}
(OUT / 'model.json').write_text(json.dumps(meta, separators=(',', ':')))
print('OUTFIT', meta['outfit'])

# ---------- optional check renders ----------
if RENDERS:
    RENDERS.mkdir(parents=True, exist_ok=True)
    for i, v in enumerate(garment.data.vertices):
        if i in FIT: v.co = garment.matrix_world.inverted() @ FIT[i]
        elif i in hat_local:
            q = hat_local[i]; g = [O[2][k] + q[k] for k in range(3)]   # game rest -> blender
            v.co = garment.matrix_world.inverted() @ Vector((-g[0] / SCALE, g[2] / SCALE, g[1] / SCALE + floor))
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12
    w = bpy.data.worlds.new('w'); sc.world = w
    L = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(L); L.rotation_euler = (.7, .2, -.4); L.data.energy = 3
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.1
    sc.render.resolution_x = 600; sc.render.resolution_y = 800
    for k, ang in enumerate([0, 90, 180, 35]):
        a = math.radians(ang); cam.location = (4 * math.sin(a), -4 * math.cos(a), .97); cam.rotation_euler = (math.radians(90), 0, a)
        sc.render.filepath = str(RENDERS / ('fit_%d.png' % k)); bpy.ops.render.render(write_still=True)
