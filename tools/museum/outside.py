"""What one sees from the museum: Jessie, 2 Jan 2027: "Don't make an entirely new island. Use the same island, just remove the buildings, obviously, like kind of even out the terrain so that the buildings can fit."
So this is the game's own island (island.npz, taken out of the game by island.js: its ground with everything anybody built taken away, and the city of 2026 the time cave already shows). The museum stands on the
south-west bay, part 2 of docs/place-map: on the green headland beside her own rock. That bay is the same on every story island (055zzzzzzzm-her-shore.js), so the museum fits on all of them. Only the ground under
it and round it is made level. New here: the hotels along the bay, the crane, the road full of cars (script U32.2), the breakwater, the palms.
  python outside.py OUT.jpg [samples] [width]          all round, from the porch, for the game
  python outside.py OUT.png 8 900 YAW [x y z]          one look (0 the city, 180 the sea, 90 west)"""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
import scene
from mathutils import Matrix, Euler, Vector
HERE = os.path.dirname(os.path.abspath(__file__)); ISL = np.load(HERE + '/island.npz'); HW = ISL['h'].astype(float) / 100
AT, TURN, PAD = (62.0, 224.0), math.radians(30), 20.6      # the middle of the porch doors on the island, which way they look (0 south, turning to the east), how high the ground floor lies
ROCK = (83.5, 236.5, 17.88); SEA = 17.0 - PAD - .06; EYE = (24, -3.2, 7.6); R = np.random.default_rng(11); CT, ST = math.cos(TURN), math.sin(TURN)
def world(x, y): u, v = np.asarray(x, float) - 24, np.asarray(y, float); return AT[0] + u * CT - v * ST, AT[1] - u * ST - v * CT
def plan(X, Z): a, b = np.asarray(X, float) - AT[0], np.asarray(Z, float) - AT[1]; return 24 + a * CT - b * ST, -a * ST - b * CT
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def wave(x, y, f, s, o=5):
    r = np.random.default_rng(s); v = 0 * x; a = 1
    for _ in range(o):
        for _ in range(4): t = r.random() * 6.28; v = v + a * np.sin((x * math.cos(t) + y * math.sin(t)) * f + r.random() * 6.28) * .5
        f *= 2.07; a *= .52
    return v
def blur(a, n): 
    for _ in range(n): p = np.pad(a, 1, 'edge'); a = (p[1:-1, 1:-1] * 4 + 2 * (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) + p[:-2, :-2] + p[2:, 2:] + p[:-2, 2:] + p[2:, :-2]) / 16
    return a
HS = blur(HW, 3)
def nature(x, y):
    """the island's own ground at a place of the plan"""
    X, Z = world(x, y); X, Z = np.broadcast_arrays(X, Z); out = (X < 1) | (Z < 1) | (X > 318) | (Z > 318); X, Z = np.clip(X, 0, 319), np.clip(Z, 0, 319); i, j = np.floor(X).astype(int), np.floor(Z).astype(int); a, b = X - i, Z - j; h = (HS[j, i] * (1 - a) + HS[j, i + 1] * a) * (1 - b) + (HS[j + 1, i] * (1 - a) + HS[j + 1, i + 1] * a) * b; return np.where(out, 10, h) - PAD
def height(x, y):
    """the same ground, made level for the museum, its terrace (to 7 m before the front) and the square behind it"""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); h = nature(x, y); dx = np.maximum(np.maximum(-9 - x, x - 57), 0); d = np.hypot(dx, np.maximum(y - 66, 0)); k = 1 - sm(0, 34, d)
    k = k * np.where(y < -7.2, 0, 1) * 1.0; side = sm(0, 10, dx) * sm(6, -7, y); k = k * (1 - side * .8); front = np.where(y < -7.2, 1 - sm(0, 20, np.maximum(np.maximum(-9 - x, x - 57), 0)), 0)   # before the terrace wall the beach stays as it is, and the headland's end is cut down to let the bay be seen
    return np.where(y < -7.2, np.minimum(h, h * (1 - front * .0)), h * (1 - k) - .03 * k)

def mat(name, c, r=.8, metal=0, var=0.0, glass=False, emit=0):
    """a material that fades into the blue air with distance"""
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
    if var:
        o = N.new('ShaderNodeObjectInfo'); mx = N.new('ShaderNodeHueSaturation'); mx.inputs['Color'].default_value = (*c, 1); mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1 - var; mr.inputs['To Max'].default_value = 1 + var; L.new(o.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs['Value']); L.new(mx.outputs[0], b.inputs['Base Color'])
    air(m, b.outputs[0]); return m
def paving(name, c):
    m = mat(name, c, .7); N, L = m.node_tree.nodes, m.node_tree.links; g = N.new('ShaderNodeNewGeometry'); b = N.new('ShaderNodeTexBrick'); b.inputs['Scale'].default_value = 1; b.offset = .5; b.inputs['Brick Width'].default_value = 1.2; b.inputs['Row Height'].default_value = .6; b.inputs['Mortar Size'].default_value = .006; b.inputs['Color1'].default_value = (*[q * 1.07 for q in c], 1); b.inputs['Color2'].default_value = (*[q * .9 for q in c], 1); b.inputs['Mortar'].default_value = (*[q * .45 for q in c], 1); L.new(g.outputs['Position'], b.inputs['Vector']); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .7; nz.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], nz.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = .8; mr.inputs[4].default_value = 1.2; L.new(nz.outputs[0], mr.inputs[0]); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; L.new(b.outputs[0], vm.inputs[0]); L.new(mr.outputs[0], vm.inputs['Scale']); L.new(vm.outputs[0], N['Principled BSDF'].inputs['Base Color']); return m
def air(m, out):
    N, L = m.node_tree.nodes, m.node_tree.links; cd = N.new('ShaderNodeCameraData'); e = N.new('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = -1 / 2600; L.new(cd.outputs['View Distance'], e.inputs[0]); x = N.new('ShaderNodeMath'); x.operation = 'EXPONENT'; L.new(e.outputs[0], x.inputs[0]); k = N.new('ShaderNodeMath'); k.operation = 'SUBTRACT'; k.inputs[0].default_value = 1; L.new(x.outputs[0], k.inputs[1])
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (.50, .66, .86, 1); mx = N.new('ShaderNodeMixShader'); L.new(k.outputs[0], mx.inputs[0]); L.new(out, mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N['Material Output'].inputs[0])
def obj(name, V, F, mats, idx=None, smooth=False, col=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], F); [me.materials.append(m) for m in (mats if isinstance(mats, list) else [mats])]
    if idx is not None: me.polygons.foreach_set('material_index', idx)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if col is not None: a = me.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([col, np.ones((len(col), 1))], 1).astype(np.float32).ravel())
    return me
def put(me, at, turn=0, s=1.0, tilt=(0, 0)): o = bpy.data.objects.new(me.name, me); o.location = at; o.rotation_euler = (tilt[0], tilt[1], turn); o.scale = (s, s, s) if np.isscalar(s) else s; bpy.context.scene.collection.objects.link(o); return o
class Boxes:
    def __init__(s): s.V, s.F, s.M = [], [], []
    def box(s, x0, y0, z0, x1, y1, z1, m=0):
        b = len(s.V); s.V += [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]; s.F += [tuple(b + q for q in f) for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0))]; s.M += [m] * 6
    def mesh(s, n, mats): return obj(n, s.V, s.F, mats, s.M)

def hotel(M, w, d, n, step=0, seed=0, fh=3.1):
    """a hotel over the sea: rows of balconies with glass fronts, dark rooms behind them, umbrellas and lift huts on the roof"""
    r = np.random.default_rng(seed); B = Boxes(); wall, dark, glass, trim = 0, 1, 2, 3; bays = max(3, int(w / 4.2)); bw = w / bays
    B.box(-w / 2, -d / 2, -8, w / 2, d / 2, 4.2, wall); B.box(-w / 2 + .6, -d / 2 - .03, .4, w / 2 - .6, -d / 2 + .1, 3.6, dark)
    for i in range(n):
        z = 4.2 + i * fh; k = max(0, i - (n - step)) * 1 if step else 0; a, b = -w / 2 + k * bw, w / 2
        for s in (-1, 1):                                                          # both long sides have balconies
            y = s * d / 2; B.box(a, min(y, y - s * 1.7), z - .22, b, max(y, y - s * 1.7), z, wall); B.box(a + .1, min(y - s * .05, y - s * .09), z, b - .1, max(y - s * .05, y - s * .09), z + 1.0, glass); B.box(a, min(y - s * 1.7, y - s * 1.8), z, b, max(y - s * 1.7, y - s * 1.8), z + fh - .2, dark)
            for q in range(int(round((b - a) / bw)) + 1): x = a + q * bw; B.box(x - .12, min(y, y - s * 1.75), z, x + .12, max(y, y - s * 1.75), z + fh - .2, wall)
            for q in range(int(round((b - a) / bw))):
                if r.random() < .45: x = a + (q + r.uniform(.2, .6)) * bw; B.box(x, min(y - s * 1.6, y - s * 1.69), z, x + bw * r.uniform(.25, .4), max(y - s * 1.6, y - s * 1.69), z + fh - .4, trim)   # a drawn curtain
        B.box(a, -d / 2 + 1.8, z - .25, b, d / 2 - 1.8, z + fh, wall)
        for x in (a, b):
            for q in np.arange(-d / 2 + 2.6, d / 2 - 2.6, 3.4): B.box(x - .04, q, z + .7, x + .04, q + 1.4, z + 2.3, dark)
    z = 4.2 + n * fh; B.box(-w / 2 + step * bw, -d / 2, z - .22, w / 2, d / 2, z + .1, wall); B.box(w * .1, -3, z, w * .1 + 7, 3, z + 3.2, wall); B.box(w * .3, -2, z, w * .3 + 3, 2, z + 1.6, trim); return B.mesh('hotel', M)
def tower(M, w, h):
    B = Boxes(); n = int(h / 3.6)
    for i in range(n): z = i * 3.6; B.box(-w / 2, -w / 2, z, w / 2, w / 2, z + 2.9, 2); B.box(-w / 2 - .12, -w / 2 - .12, z + 2.9, w / 2 + .12, w / 2 + .12, z + 3.6, 3)
    for q in np.linspace(-w / 2, w / 2, 7): [B.box(*c, 0) for c in ((q - .18, -w / 2 - .3, 0, q + .18, -w / 2, h), (q - .18, w / 2, 0, q + .18, w / 2 + .3, h), (-w / 2 - .3, q - .18, 0, -w / 2, q + .18, h), (w / 2, q - .18, 0, w / 2 + .3, q + .18, h))]
    B.box(-w / 4, -w / 4, h, w / 4, w / 4, h + 7, 0); B.box(-.3, -.3, h + 7, .3, .3, h + 24, 3); return B.mesh('tower', M)
def house(M, seed):
    r = np.random.default_rng(seed); w, d, h = r.uniform(9, 16), r.uniform(8, 12), r.choice([3.4, 6.4, 6.4, 9.4]); B = Boxes(); B.box(-w / 2, -d / 2, -6, w / 2, d / 2, h, 0)
    for z in np.arange(.9, h - 1.5, 3):
        for x in np.arange(-w / 2 + 1, w / 2 - 1.4, 2.9): [B.box(x, y - .05, z, x + 1.2, y + .05, z + 1.4, 1) for y in (-d / 2, d / 2)]
        for y in np.arange(-d / 2 + 1, d / 2 - 1.4, 2.9): [B.box(x - .05, y, z, x + .05, y + 1.2, z + 1.4, 1) for x in (-w / 2, w / 2)]
    me = B.mesh('house', M); V = [(-w / 2 - .5, -d / 2 - .5, h), (w / 2 + .5, -d / 2 - .5, h), (w / 2 + .5, d / 2 + .5, h), (-w / 2 - .5, d / 2 + .5, h), (-w / 2 + d * .3, 0, h + d * .22), (w / 2 - d * .3, 0, h + d * .22)]
    if seed % 3: b = len(B.V); B.V += V; B.F += [(b, b + 1, b + 5, b + 4), (b + 1, b + 2, b + 5), (b + 2, b + 3, b + 4, b + 5), (b + 3, b, b + 4)]; B.M += [4] * 4; me = B.mesh('house', M)
    return me
def palmtree(M, seed, h):
    """Canary and Washington palms: a trunk a little bent, a crown of fronds with leaflets"""
    r = np.random.default_rng(seed); V, F, I = [], [], []; bend = r.uniform(-.06, .06, 2) * h
    for i in range(9):
        t = i / 8; q = .26 - .08 * t + (.10 if i == 0 else 0)
        for j in range(7): a = j / 7 * 6.283; V.append((math.cos(a) * q + bend[0] * t * t, math.sin(a) * q + bend[1] * t * t, t * h))
    for i in range(8):
        for j in range(7): a, b = i * 7 + j, i * 7 + (j + 1) % 7; F.append((a, b, b + 7, a + 7)); I.append(0)
    for k in range(42):
        az = k * 2.399; el = 1.35 - k / 42 * 1.95; L = r.uniform(2.5, 3.3); p = np.array((bend[0], bend[1], h)); m = 9; rib = [p]
        for i in range(m): e = el - (i / m) * 1.25; rib.append(rib[-1] + L / m * np.array((math.cos(az) * math.cos(e), math.sin(az) * math.cos(e), math.sin(e))))
        side = np.array((-math.sin(az), math.cos(az), 0))
        for i in range(1, m + 1):
            l = .62 * math.sin(math.pi * (i / (m + 1) * .8 + .15)); d = rib[i] - rib[i - 1]
            for s in (-1, 1):
                for f in (0, .5): b = len(V); q = rib[i - 1] + d * f; V += [tuple(q), tuple(q + d * .34), tuple(q + d * .8 + side * s * l + np.array((0, 0, -.18 * l - .1)))]; F.append((b, b + 1, b + 2)); I.append(1 if k < 34 else 2)
    return obj('palm', V, F, M, I)
def blob(M, seed):
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=3, radius=1); r = np.random.default_rng(seed)
    V = np.array([v.co for v in b.verts]); q = 1 + .16 * wave(V[:, 0] * 3 + V[:, 2], V[:, 1] * 3 + V[:, 2] * 2, 1.7, seed) + .07 * r.standard_normal(len(V)); V = V * q[:, None]; V[:, 2] = V[:, 2] * .8 + .6; F = [tuple(v.index for v in f.verts) for f in b.faces]; b.free(); return obj('bush', V, F, M)
def car(M):
    B = Boxes(); B.box(-2.1, -.86, .32, 2.1, .86, .92, 0); B.box(-1.25, -.76, .92, 1.0, .76, 1.44, 1); B.box(-1.05, -.77, 1.38, .8, .77, 1.48, 0); [B.box(x - .32, y - .1, 0, x + .32, y + .1, .64, 2) for x in (-1.3, 1.3) for y in (-.8, .8)]; return B.mesh('car', M)
def crane(M):
    B = Boxes(); h, a = 62, 1.1
    for x in (-a, a):
        for y in (-a, a): B.box(x - .12, y - .12, 0, x + .12, y + .12, h, 0)
    for z in np.arange(0, h, 2.2): [B.box(*c, 0) for c in ((-a, -a - .06, z, a, -a + .06, z + .12), (-a, a - .06, z, a, a + .06, z + .12), (-a - .06, -a, z, -a + .06, a, z + .12), (a - .06, -a, z, a + .06, a, z + .12))]
    for y in (-.7, .7): B.box(-16, y - .1, h, 46, y + .1, h + .2, 0)
    B.box(-16, -.1, h + 1.6, 44, .1, h + 1.8, 0); [B.box(x, -.7, h, x + .12, .7, h + 1.7, 0) for x in np.arange(-16, 45, 2)]; B.box(-.3, -.3, h, .3, .3, h + 9, 0); B.box(-16, -1.2, h - 3, -12, 1.2, h, 1); B.box(-1.2, -2.6, h - 2.4, 1.2, -.9, h - .2, 2); B.box(29.9, -.05, h - 26, 30, .05, h, 1); B.box(29.2, -.7, h - 27.5, 30.8, .7, h - 26, 1); return B.mesh('crane', M)



def along(pts):
    P = np.array(pts, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    def at(u): p = np.array([np.interp(u, L, P[:, k]) for k in (0, 1)]); a, b = [np.array([np.interp(u + e, L, P[:, k]) for k in (0, 1)]) for e in (-4, 4)]; t = (b - a) / max(np.linalg.norm(b - a), 1e-6); return p, t, np.array((-t[1], t[0]))
    return at, L[-1]
def build(s, near=True):
    white = mat('white', (.74, .70, .63), .8, var=.10); dark = mat('dark', (.045, .055, .065), .12); glass = mat('glass', (.16, .24, .27), .06); trim = mat('trim', (.55, .50, .42), .9); tile = mat('tile', (.36, .13, .07), .85, var=.2); H = [white, dark, glass, trim, tile]
    HH = [[mat(f'wall{i}', c, .8, var=.06), dark, glass, trim, tile] for i, c in enumerate(((.74, .70, .63), (.62, .50, .37), (.70, .60, .50), (.52, .36, .26), (.76, .74, .70), (.58, .55, .50)))]; g1 = lambda x, y: float(height(x, y))
    # ---- the island's ground, finest near the museum
    q = np.sinh(np.linspace(-3.2, 3.2, 620)); q = q / q[-1] * 330; gx, gy = np.meshgrid(q + 30, q - 10); h = height(gx, gy); n = len(q); pave = np.unpackbits(ISL['paved'])[:320 * 320].reshape(320, 320); X, Z = world(gx, gy); pv = np.where((X > 0) & (Z > 0) & (X < 319) & (Z < 319), pave[np.clip(Z, 0, 319).astype(int), np.clip(X, 0, 319).astype(int)], 0)
    h = h + .05 * wave(gx, gy, .5, 2, 4) * (1 - sm(0, 1, pv)) * sm(-8, -12, gy) ; V = np.stack([gx.ravel(), gy.ravel(), h.ravel()], 1); i = np.arange(n - 1)[None] + np.arange(n - 1)[:, None] * n; F = np.stack([i, i + 1, i + n + 1, i + n], -1).reshape(-1, 4).tolist()
    w = wave(gx, gy, .05, 3) * .5 + wave(gx, gy, .23, 5) * .35; up = h - SEA; gz = np.hypot(*np.gradient(h, q, q)); sand, green, dry, stone, wet = (np.array(c) for c in ((.56, .45, .30), (.055, .085, .020), (.17, .125, .070), (.10, .085, .07), (.27, .21, .14)))
    c = green + (dry - green) * sm(-.3, .9, w)[..., None]; c = c + (stone - c) * sm(.75, 1.3, gz)[..., None]; low = sm(3.0, 1.9, up + .35 * w) * (1 - sm(.7, 1.1, gz)); c = c + (sand * (1 + .05 * w[..., None]) - c) * low[..., None]; c = c + (wet - c) * (sm(.42, .12, up) * low)[..., None]; c = c + (np.array((.30, .28, .25)) - c) * (pv * .9)[..., None]
    land = bpy.data.materials.new('land'); land.use_nodes = True; N, L = land.node_tree.nodes, land.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .95; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'C'; g = N.new('ShaderNodeNewGeometry'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .8; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], nz.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .36; mr.inputs[2].default_value = .64; mr.inputs[3].default_value = .6; mr.inputs[4].default_value = 1.35; L.new(nz.outputs[0], mr.inputs[0]); vm = N.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; L.new(a.outputs[0], vm.inputs[0]); L.new(mr.outputs[0], vm.inputs['Scale']); L.new(vm.outputs[0], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .5; bp.inputs['Strength'].default_value = .6; L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); air(land, b.outputs[0]); put(obj('land', V, F, land, None, True, c.reshape(-1, 3)), (0, 0, 0))
    # ---- the sea: clear over the sand, dark blue further out, white along the edge
    q2 = np.sinh(np.linspace(-5.2, 5.2, 420)); q2 = q2 / q2[-1] * 9000; gx, gy = np.meshgrid(q2 + 30, q2 - 20); n = len(q2); dep = SEA - height(gx, gy); far = np.hypot(gx - 24, gy); dep = np.where(far > 260, 9, dep); V = np.stack([gx.ravel(), gy.ravel(), np.full(gx.size, SEA)], 1); i = np.arange(n - 1)[None] + np.arange(n - 1)[:, None] * n; F = np.stack([i, i + 1, i + n + 1, i + n], -1).reshape(-1, 4).tolist()
    t = sm(.3, 5.5, dep + .7 * wave(gx, gy, .06, 9))[..., None] * .55 + sm(70, 420, far)[..., None] * .45; c = np.array((.075, .36, .36)) * (1 - t) + np.array((.006, .055, .12)) * t; c = c + (sand * .75 - c) * (sm(.55, .05, dep)[..., None] * .8); foam = (sm(.30, .10, np.abs(dep - .22 + .10 * wave(gx, gy, .35, 8))) * sm(-.3, .25, wave(gx, gy, .17, 4)) * (far < 240))[..., None]; c = c * (1 - foam) + .78 * foam
    sea = bpy.data.materials.new('sea'); sea.use_nodes = True; N, L = sea.node_tree.nodes, sea.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .13; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'C'; L.new(a.outputs[0], b.inputs['Base Color']); g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.55, 1.3, 1); L.new(g.outputs['Position'], mp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .5; nz.inputs['Detail'].default_value = 6; nz.inputs['Roughness'].default_value = .62; L.new(mp.outputs[0], nz.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .42; bp.inputs['Distance'].default_value = .5; L.new(nz.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); air(sea, b.outputs[0]); put(obj('sea', V, F, sea, None, True, c.reshape(-1, 3)), (0, 0, 0))
    # ---- the city of 2026 that the time cave already shows, as the game builds it; what would stand on the museum's own ground is left out
    P = ISL['p'].astype(float) / 50; x, y = plan(P[:, 0], P[:, 2]); z = P[:, 1] - PAD; T = np.arange(len(P)).reshape(-1, 3); mx, my = x[T].mean(1), y[T].mean(1); keep = ~((mx > -26) & (mx < 74) & (my > -60) & (my < 84)); base = nature(x, y); z = z + (height(x, y) - base); T = T[keep]; col = (ISL['c'] / 255.) ** 1.6 * .82
    cm = bpy.data.materials.new('city'); cm.use_nodes = True; N, L = cm.node_tree.nodes, cm.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .7; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'C'; L.new(a.outputs[0], b.inputs['Base Color']); air(cm, b.outputs[0]); u, k = np.unique(T.ravel(), return_inverse=True); put(obj('city', np.stack([x, y, z + .05], 1)[u], k.reshape(-1, 3).tolist(), cm, None, False, col[u]), (0, 0, 0))
    hp = np.zeros((330, 330), bool); ix = np.floor(x[T].mean(1) + 130).astype(int), np.floor(y[T].mean(1) + 130).astype(int)
    tall = [(mx0, my0) for mx0, my0, zz in zip(x[T].mean(1), y[T].mean(1), (z - height(x, y))[T].max(1)) if zz > 2.5]; tall = np.array(tall) if tall else np.zeros((0, 2)); taken = []
    def free(x, y, r): return (len(tall) == 0 or np.min(np.hypot(tall[:, 0] - x, tall[:, 1] - y)) > r) and all(math.hypot(x - a, y - b) > r + c for a, b, c in taken)
    # ---- along the bay: promenade, the road full of cars, the hotels (plan measures; the coast runs away to the left of who looks out)
    shore = [plan(*p) for p in ((84, 214), (92, 224), (99, 236), (106, 248), (113, 258), (122, 262), (136, 266), (152, 268), (170, 270))]; at, S = along(shore); road = mat('road', (.055, .055, .06), .9); walk = mat('walk', (.42, .37, .30), .9); paint = mat('paint', (.7, .7, .66), .8)
    LV = {}
    def level(at, S, u):
        """how high a street lies: the ground across it, evened out over thirty metres"""
        if at not in LV: us = np.arange(0, S + 1, 2.); z = np.array([np.mean([g1(*(at(q)[0] + at(q)[2] * k)) for k in (-6, -3, 0, 3, 6)]) for q in us]); k = np.hanning(17); k /= k.sum(); LV[at] = us, np.convolve(np.pad(z, 8, 'edge'), k, 'valid')
        return max(float(np.interp(u, *LV[at])), SEA + 1.6)
    def ribbon(at, S, k0, k1, z, m, u0=0, step=2.5):
        V = []; us = np.arange(u0, S, step)
        for u in us: p, t, n = at(u); a, b = p + n * k0, p + n * k1; zz = level(at, S, u); V += [(*a, zz + z), (*b, zz + z), (*a, zz - 4), (*b, zz - 4)]
        F = [f for i in range(len(us) - 1) for f in ((4 * i, 4 * i + 1, 4 * i + 5, 4 * i + 4), (4 * i + 2, 4 * i, 4 * i + 4, 4 * i + 6), (4 * i + 1, 4 * i + 3, 4 * i + 7, 4 * i + 5))]; put(obj('ribbon', V, F, m), (0, 0, 0))
    ribbon(at, S, -4.2, -8.5, .12, walk); ribbon(at, S, 3.5, -4, .05, road); ribbon(at, S, .1, -.1, .07, paint); ribbon(at, S, 6.2, 3.7, .14, walk)
    cars = [car([mat(f'car{i}', c, .3, .1), dark, mat('tyre', (.02, .02, .02), .9)]) for i, c in enumerate(((.7, .7, .7), (.5, .05, .04), (.03, .04, .05), (.10, .2, .42), (.42, .42, .4)))]
    def traffic(at, S, g0, g1_):
        for side in (1, -1):
            u = R.uniform(3, 8)
            while u < S - 4: p, t, n = at(u); o = p + n * 1.75 * -side; put(cars[R.integers(5)], (*o, level(at, S, u) + .07), math.atan2(t[1], t[0]) + (0 if side > 0 else math.pi)); u += R.uniform(g0, g1_)
    traffic(at, S, 6.5, 17)
    hot = [hotel(HH[i % 6], w, d, n, st, i) for i, (w, d, n, st) in enumerate(((36, 13, 7, 0), (30, 13, 10, 3), (42, 14, 5, 2), (24, 13, 12, 0), (34, 14, 8, 3), (22, 12, 6, 0), (30, 12, 3, 0), (24, 12, 2, 0), (34, 13, 4, 1)))]; HWID = (36, 30, 42, 24, 34, 22, 30, 24, 34); HIGH = [4.2 + 3.1 * n + 3 for n in (7, 10, 5, 12, 8, 6, 3, 2, 4)]
    def fits(x, y, i): d = math.hypot(x - 24, y); return g1(x, y) + HIGH[i] < 6 + .25 * max(d - 18, 0)
    for row, k0 in ((0, 18), (1, 40), (2, 62)):
        u = 16 + row * 9
        while u < S - 6:
            p, t, n = at(u); o = p + n * (k0 + R.uniform(-1, 2)); can = [q for q in range(9) if fits(*o, q)]; i = int(R.choice(can)) if can else 0; r = HWID[i] * .36
            if can and free(*o, r) and g1(*o) > SEA + 1 and g1(*o) < 24 and not (-14 < o[0] < 62 and o[1] > -20): put(hot[i], (*o, g1(*o)), math.atan2(t[1], t[0]), 1); taken.append((*o, r)); u += HWID[i] * R.uniform(.95, 1.25)
            else: u += 4
    # ---- two towers over the bay and the crane above a half built one, as in Jessie's picture
    for (X, Z), w, hh in (((184, 236), 15, 78), ((197, 226), 15, 70)): x, y = plan(X, Z); put(tower(H, w, hh), (x, y, g1(x, y) - 2), .5)
    x, y = plan(140, 226); z = g1(x, y); put(crane([mat('crane', (.72, .42, .03), .5), trim, dark]), (x + 12, y + 2, z - 1), 2.3, .72); B = Boxes(); [B.box(-11, -8, q, 11, 8, q + .35, 3) for q in np.arange(0, 15, 3.4)]; [B.box(a - .25, b - .25, 0, a + .25, b + .25, 15.5, 3) for a in (-10, -3.3, 3.3, 10) for b in (-7, 0, 7)]; put(B.mesh('frame', H), (x, y, z), -.4)
    # ---- behind the museum, towards the city: the street with its cars, hotels across it
    st_ = [(-13, 47), (-4, 51), (24, 52), (70, 51), (96, 47), (118, 36)]; a2, S2 = along(st_); ribbon(a2, S2, 3.6, -3.6, .03, road); ribbon(a2, S2, .1, -.1, .05, paint); ribbon(a2, S2, 6.4, 3.8, .12, walk); ribbon(a2, S2, -3.8, -6.4, .12, walk); traffic(a2, S2, 7, 22)
    for x, y, i, tt in ((4, 78, 0, math.pi), (46, 79, 1, math.pi), (84, 74, 3, math.pi), (22, 104, 3, math.pi), (66, 106, 2, math.pi), (-22, 104, 1, math.pi), (108, 92, 0, math.pi + .2)):
        if g1(x, y) > SEA + 1.5: put(hot[i], (x, y, g1(x, y)), tt)
    # ---- the terrace over the water, its wall, the square before the city doors with its path to the street
    flag = paving('flagstone', (.46, .40, .325)); wallm = mat('seawall', (.30, .25, .20), .9); B = Boxes(); B.box(-9, -7.2, -4.6, 57, -.3, -.02, 0); B.box(-9, -7.5, -5.2, 57, -7.2, .0, 1); B.box(-2, 32.3, -1, 50, 41, -.02, 0); B.box(18, 41, -1, 30, 47.5, -.02, 0); put(B.mesh('terrace', [flag, wallm]), (0, 0, 0)); lawn = mat('lawn', (.055, .10, .020), .95); B = Boxes(); B.box(-8, 41, -1, 18, 45.8, .03, 0); B.box(30, 41, -1, 57, 45.8, .03, 0); put(B.mesh('lawn', [lawn]), (0, 0, 0))
    # ---- her own rock, still where she left it (out of the game: HH.titleShore16)
    Q = ISL['rock'] / 1000.; x, y = plan(ROCK[0] + Q[:, 0], ROCK[1] + Q[:, 2]); put(obj('her rock', np.stack([x, y, Q[:, 1] + ROCK[2] - PAD], 1), ISL['rocki'].astype(int).tolist(), mat('basalt', (.075, .068, .062), .85), None, True), (0, 0, 0))
    # ---- the breakwater, people's umbrellas on her sand, sails
    rk = [blob(mat('wet rock', (.075, .065, .058), .8, var=.4), 20 + i) for i in range(3)]; a3, S3 = along([plan(*p) for p in ((97, 250), (88, 257), (76, 262), (62, 264))])
    for i in range(330): u = i / 330 * S3; p, t, n = a3(u); o = p + n * R.normal(0, 1.5); put(rk[i % 3], (*o, SEA - .9 + R.uniform(0, 1.1) - .25 * abs(np.dot(o - p, n))), R.uniform(0, 6), R.uniform(.55, 1.15))
    U = [(math.cos(j / 10 * 6.283) * 1.3, math.sin(j / 10 * 6.283) * 1.3, 2.0) for j in range(10)] + [(0, 0, 2.45)] + [(.03, 0, 0), (-.02, .03, 0), (-.02, -.03, 0), (0, 0, 2.4)]; F = [(j, (j + 1) % 10, 10) for j in range(10)] + [(11, 12, 14), (12, 13, 14), (13, 11, 14)]; um = [obj('umb', U, F, mat(f'umb{i}', c, .9)) for i, c in enumerate(((.75, .72, .64), (.06, .28, .34), (.66, .12, .06)))]; bed = Boxes(); bed.box(-.95, -.3, .25, .95, .3, .34); bed.box(.5, -.3, .34, 1.0, .3, .62); bed = bed.mesh('bed', [mat('bed', (.72, .70, .66), .8)]); c = 0; rx, ry = plan(*ROCK[:2])
    for X in np.arange(66, 112, 3.1):
        for Z in np.arange(216, 254, 3.1):
            x, y = plan(X + R.uniform(-.5, .5), Z + R.uniform(-.5, .5)); z = g1(x, y)
            if SEA + .55 < z < SEA + 2.0 and y < -12 and math.hypot(x - rx, y - ry) > 7 and R.random() < .62: put(um[int(X // 9) % 3], (x, y, z)); put(bed, (x + .9, y + .2, z), R.uniform(1.2, 1.9)); put(bed, (x - .7, y + .2, z), R.uniform(1.2, 1.9)); c += 1
    sail = obj('sail', [(0, 0, 1), (4.5, 0, 1.4), (0, 0, 13), (0, 0, 1), (-3.4, .3, 1.6), (0, 0, 11.5), (-4, -1, 0), (4.5, -1, 0), (6, 0, .7), (4.5, 1, 0), (-4, 1, 0), (-4, -1, 1), (4.5, -1, 1), (4.5, 1, 1), (-4, 1, 1)], [(0, 1, 2), (3, 5, 4), (6, 7, 12, 11), (7, 8, 12), (8, 9, 13), (9, 10, 14, 13), (10, 6, 11, 14), (11, 12, 13, 14)], mat('sail', (.8, .8, .78), .7)); [put(sail, (x, y, SEA), R.uniform(0, 6.28), k) for x, y, k in ((10, -120, .8), (-40, -190, 1), (-120, -110, .9), (40, -330, 1.1), (-210, -260, 1.1), (-20, -420, 1.2))]
    # ---- green: the island's own trees where nobody has built, palms along the roads and the beach
    PM = [mat('trunk', (.20, .15, .10), .95), mat('frond', (.075, .135, .03), .55, var=.25), mat('old', (.27, .20, .08), .8)]; ps = [palmtree(PM, i, h) for i, h in enumerate((7.5, 9.5, 11.5, 13))]; bs = [blob(mat('bush', (.045, .075, .020), .9, var=.35), i) for i in range(3)]; fl = [blob(mat('flowers', c, .9, var=.3), 30 + i) for i, c in enumerate(((.42, .03, .12), (.50, .16, .02), (.45, .40, .36)))]; G = ISL['green']; x, y = plan(G[:, 0], G[:, 2]); m = 0
    for a, b in zip(x, y):
        if (-20 < a < 68 and -12 < b < 72) or not free(a, b, 3) or g1(a, b) < SEA + 1.8 or min(np.hypot(a - p[0], b - p[1]) for p in (at(u)[0] for u in np.arange(0, S, 6))) < 9: continue
        put(bs[R.integers(3)], (a, b, g1(a, b) + R.uniform(.6, 2.2)), R.uniform(0, 6.28), R.uniform(1.5, 2.9)); m += 1
    for _ in range(900):                                                            # planted slopes round the museum: low bushes, some of them in flower
        a, b = R.uniform(-60, 130), R.uniform(-60, 110); z = g1(a, b)
        if (-11 < a < 59 and -12 < b < 70) or z < SEA + 2.2 or not free(a, b, 2) or min(np.hypot(a - p[0], b - p[1]) for p in (at(u)[0] for u in np.arange(0, S, 6))) < 10 or min(np.hypot(a - p[0], b - p[1]) for p in (a2(u)[0] for u in np.arange(0, S2, 6))) < 8: continue
        if wave(np.array(a), np.array(b), .12, 21) < .1: continue
        put(fl[R.integers(3)] if R.random() < .16 else bs[R.integers(3)], (a, b, z - .1), R.uniform(0, 6.28), R.uniform(.45, 1.25))
    T0 = ISL['trees']; x, y = plan(T0[:, 0], T0[:, 1]); [put(ps[R.integers(4)], (a, b, g1(a, b)), R.uniform(0, 6.28), h / 11) for a, b, h in zip(x, y, T0[:, 3]) if not (-26 < a < 74 and -30 < b < 84)]
    for (f, L_), k, g in (((at, S), 5.2, 9), ((at, S), -6.5, 8), ((a2, S2), 5.4, 11), ((a2, S2), -5.4, 11)):
        u = 4
        while u < L_ - 2: p, t, n = f(u); o = p + n * k; put(ps[R.integers(4)], (*o, max(g1(*o), level(f, L_, u) - .4)), R.uniform(0, 6.28), R.uniform(.7, 1.0)); u += R.uniform(g * .8, g * 1.4)
    print('umbrellas', c, 'trees', m, 'hotels', len(taken), 'objects', len(bpy.data.objects))

def sky(s):
    scene.sky(s); w = s.world; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; old = bg.inputs[0].links[0].from_socket; tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], sp.inputs[0])
    # clouds: a flat layer seen from below, so they lie in rows towards the horizon
    z = N.new('ShaderNodeMath'); z.operation = 'ADD'; z.inputs[1].default_value = .09; L.new(sp.outputs[2], z.inputs[0]); dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DIVIDE'; cm = N.new('ShaderNodeCombineXYZ'); [L.new(z.outputs[0], cm.inputs[i]) for i in range(3)]; L.new(tc.outputs['Generated'], dv.inputs[0]); L.new(cm.outputs[0], dv.inputs[1]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .75; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .56; L.new(dv.outputs[0], nz.inputs[0])
    rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .535; rp.color_ramp.elements[0].color = (0, 0, 0, 1); rp.color_ramp.elements[1].position = .70; rp.color_ramp.elements[1].color = (1, 1, 1, 1); L.new(nz.outputs[0], rp.inputs[0]); fd = N.new('ShaderNodeMapRange'); fd.inputs[1].default_value = .01; fd.inputs[2].default_value = .09; L.new(sp.outputs[2], fd.inputs[0]); ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; L.new(rp.outputs[0], ml.inputs[0]); L.new(fd.outputs[0], ml.inputs[1]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (1.05, 1.0, .95, 1); L.new(ml.outputs[0], mx.inputs[0]); L.new(old, mx.inputs[6]); L.new(mx.outputs[2], bg.inputs[0])

def museum(s):
    """the building and what stands before it: not in the picture, only its shadow"""
    import building, exhibits; K = building.build(); n = len(s.collection.objects); scene.put(K, s, glass=False, lampk=0)
    for o in list(s.collection.objects)[n:]: o.visible_camera = o.visible_glossy = False
def shell(s):
    """the same surroundings with few faces. The game lays the two pictures over them from where they were taken, so that near and far move against each other as one walks"""
    parts = []; D = math.degrees
    def add(V, F): parts.append((np.array(V, float).reshape(-1, 3), np.array(F, int).reshape(-1, 3)))
    def grid(n, k, R_, cx, cy, h, drop=None):
        q = np.sinh(np.linspace(-k, k, n)); q = q / q[-1] * R_; x, y = np.meshgrid(q + cx, q + cy); z = h(x, y); i = (np.arange(n - 1)[None] + np.arange(n - 1)[:, None] * n).ravel(); F = np.concatenate([np.stack([i, i + 1, i + n + 1], 1), np.stack([i, i + n + 1, i + n], 1)]); V = np.stack([x.ravel(), y.ravel(), z.ravel()], 1)
        if drop: F = F[~drop(V[F])]
        add(V, F)
    grid(110, 2.9, 300, 24, 0, height, lambda T: T[..., 2].max(1) < SEA - .2); grid(26, 4.2, 1500, 24, 0, lambda x, y: np.full(x.shape, SEA))
    box = [(0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7), (4, 5, 6), (4, 6, 7)]; ico = scene_ico()
    for o in s.collection.objects:
        if o.type != 'MESH': continue
        n = o.name.split('.')[0]; M = np.array(o.matrix_basis if False else Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)); P = lambda Q: (np.c_[np.array(Q, float), np.ones(len(Q))] @ M.T)[:, :3]; x, y, z = o.location; d = math.hypot(x - 24, y - 10)
        if n in ('ribbon', 'terrace', 'lawn', 'cross'): me = o.data; me.calc_loop_triangles(); add(P([v.co for v in me.vertices]), [t.vertices for t in me.loop_triangles])
        elif n in ('hotel', 'tower', 'car', 'frame'):
            B = np.array(o.bound_box); a, b = B.min(0), B.max(0); add(P([(a[0], a[1], a[2]), (b[0], a[1], a[2]), (b[0], b[1], a[2]), (a[0], b[1], a[2]), (a[0], a[1], b[2]), (b[0], a[1], b[2]), (b[0], b[1], b[2]), (a[0], b[1], b[2])]), box)
        elif n == 'bush' and (d < 190) and z > SEA + .8: k = np.array(o.scale) * (1.0, 1.0, .95); add(ico[0] * k + (x, y, z + .55 * k[2]), ico[1])
        elif n == 'bush' and d < 90: k = np.array(o.scale) * (1.1, 1.1, .8); add(ico[0] * k + (x, y, z + .5 * k[2]), ico[1])
        elif n == 'her rock': import geo; V, F = geo.simplify(np.array([v.co for v in o.data.vertices]), np.array([t.vertices for t in o.data.polygons]), .22)[:2]; add(V, F)
        elif n == 'city':
            V = np.array([v.co for v in o.data.vertices]); F = np.array([t.vertices for t in o.data.polygons]); A = V[F]; a = np.linalg.norm(np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), axis=1) / 2; F = F[(a > 7)]; add(V, F)
        elif n in ('palm', 'sail', 'crane'):                                            # a card that stands across the line of sight; where the picture has sky it is open
            e = HALF['s' if y < 16 else 'n'][0]; f = np.array((x - e[0], y - e[1])); f /= np.linalg.norm(f); u = np.array((f[1], -f[0], 0)); B = P(o.bound_box); w = np.abs((B - (x, y, 0)) @ u).max() * 1.05; a, b = B[:, 2].min(), B[:, 2].max() + .3; c = np.array((x, y, 0)); add([c - u * w + (0, 0, a), c + u * w + (0, 0, a), c + u * w + (0, 0, b), c - u * w + (0, 0, b)], [(0, 1, 2), (0, 2, 3)])
    return parts
def scene_ico(): 
    import bmesh; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=1); V = np.array([v.co for v in b.verts]); F = np.array([[v.index for v in f.verts] for f in b.faces]); b.free(); return V, F
def write(out, s):
    """outer.bin and its table: the faces towards the sea and those towards the street, each for its own picture"""
    import json; VB, IB, T = [], [], {}; n = i = 0; parts = shell(s)
    for k in 'sn':
        V, F = [], []; m = 0
        for P, T_ in parts:
            y = P[T_][:, :, 1].mean(1); t = T_[y < 16] if k == 's' else T_[y >= 16]
            if not len(t): continue
            u, q = np.unique(t.ravel(), return_inverse=True); V.append(P[u]); F.append(q.reshape(-1, 3) + m); m += len(u)
        V, F = np.concatenate(V), np.concatenate(F); assert len(V) < 65536, len(V); VB.append(np.stack([V[:, 0], V[:, 2], -V[:, 1], 0 * V[:, 0]], 1)); IB.append(F.ravel()); T[k] = dict(v=n, i=i, n=F.size, eye=[HALF[k][0][0], HALF[k][0][2], -HALF[k][0][1]]); n += len(V); i += F.size
    u = .05; open(out + '/outer.bin', 'wb').write(np.round(np.concatenate(VB) / u).clip(-32767, 32767).astype('<i2').tobytes() + np.concatenate(IB).astype('<u2').tobytes()); json.dump(dict(unit=u, points=n, wide=WIDE, low=LOW, top=TOP, **T), open(out + '/outer.json', 'w')); print('shell: points', n, 'triangles', i // 3)
HALF = {'s': (EYE, 180), 'n': ((24, 30, 5.0), 0)}; WIDE, LOW, TOP = 240, -62, 33         # the two pictures of the surroundings: from the porch towards the sea, from the city doors towards the street
def save(a, out, pano):
    from PIL import Image
    if pano: v = np.sqrt(np.clip(a / 1.6, 0, 1))
    else: x = np.maximum(a * .62 - .0015, 0); v = (x * (x * 2.43 + .03)) / (x * (x * 2.30 + .66) + .13); v = np.clip(v, 0, 1) ** (1 / 2.2)
    im = Image.fromarray((v * 255 + .5).astype(np.uint8)); im.save(out, quality=90, subsampling=0); return im
def full(a, m, out):
    """what is solid and what is sky, as a picture of its own; round every outline the colour of the thing goes on into the sky, so that no bright rim shows"""
    from PIL import Image; Image.fromarray((m.clip(0, 1) * 255 + .5).astype(np.uint8)).save(os.path.splitext(out)[0] + '-solid.png', optimize=True); k = np.maximum(m, 1e-3)[..., None]; a[:] = np.where(m[..., None] > .02, a / k, 0); g = (m > .02)
    for _ in range(6):
        t = np.zeros_like(a); c = np.zeros(m.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(g, (dy, dx), (0, 1)); t += np.roll(a, (dy, dx), (0, 1)) * q[..., None]; c += q
        new = ~g & (c > 0); a[new] = t[new] / c[new][:, None]; g |= new
def heaven(out, n=16, w=1024):
    """the sky alone, all round, from 10 below the horizon to straight up"""
    s = scene.fresh(int(n)); sky(s); c = bpy.data.cameras.new('eye'); o = bpy.data.objects.new('eye', c); s.collection.objects.link(o); s.camera = o; c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; c.latitude_min, c.latitude_max = math.radians(-10), math.radians(90); c.longitude_min, c.longitude_max = -math.pi, math.pi; o.rotation_euler = (math.pi / 2, 0, math.pi); s.view_settings.view_transform = 'Standard'; s.render.resolution_x, s.render.resolution_y = w, w // 2; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.filepath = out + '.exr'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(out + '.exr'); a = np.empty(w * (w // 2) * 4, np.float32); im.pixels.foreach_get(a); os.remove(out + '.exr'); save(a.reshape(w // 2, w, 4)[::-1, :, :3], out, True)
def main(out, n=32, w=2048, yaw=None, *eye):
    """yaw: a number for one look, 's' or 'n' for a picture of the surroundings (twice as wide as high), 'sky' the sky alone, 'shell' the few faces they are laid over (OUT is a folder)"""
    if yaw == 'sky': return heaven(out, n, int(w))
    w = int(w); s = scene.fresh(int(n)); sky(s); build(s)
    if yaw == 'shell': return write(out, s)
    museum(s); c = bpy.data.cameras.new('eye'); o = bpy.data.objects.new('eye', c); s.collection.objects.link(o); s.camera = o; c.clip_end = 20000; c.clip_start = .3; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; pano = yaw in HALF; e, turn = HALF[yaw] if pano else ([float(q) for q in eye] or EYE, float(yaw)); o.location = e
    if pano: c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; c.latitude_min, c.latitude_max = math.radians(LOW), math.radians(TOP); c.longitude_max = math.radians(WIDE / 2); c.longitude_min = -c.longitude_max; s.render.resolution_x, s.render.resolution_y = w, w // 2
    else: c.lens = 24; s.render.resolution_x, s.render.resolution_y = w, w * 9 // 16
    o.rotation_euler = (math.pi / 2 + (0 if pano else math.radians(float(os.environ.get('UP', 0)))), 0, math.radians(turn)); s.render.film_transparent = pano; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; tmp = out + '.exr'; s.render.filepath = tmp; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(tmp); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[::-1]; os.remove(tmp); m = a[..., 3]; a = a[..., :3]
    if pano: full(a, m, out)
    save(a, out, pano); print('saved', out, a.mean((0, 1)))
if __name__ == '__main__': main(*sys.argv[1:])
