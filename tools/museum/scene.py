"""The museum in Blender's Cycles: the same faces the game gets, real materials, one winter morning's sun. Used by look.py (pictures) and bake.py (the light map).

Sun: 24 degrees up, 30 degrees east of south, an hour and a half after sunrise in early January at 28 degrees north.
"""
import math, os, sys
import numpy as np, bpy
sys.path.insert(0, os.path.dirname(__file__))
TEX = os.environ.get('MUSEUM_TEX', '')
SUN_EL, SUN_AZ = math.radians(24), math.radians(30)
SUN = (math.sin(SUN_AZ) * math.cos(SUN_EL), -math.cos(SUN_AZ) * math.cos(SUN_EL), math.sin(SUN_EL))      # towards the sun
# colour (linear), roughness, metal, picture, metres the picture covers
MATS = {
 'stone':   dict(c=(.61, .545, .465), r=.62, tex='stone', m=3.0),
 'flute':   dict(c=(.62, .555, .475), r=.62, tex='flute', m=3.0),
 'floor':   dict(c=(.44, .385, .325), r=.13, tex='floor', m=4.8),
 'porch':   dict(c=(.50, .43, .35), r=.42, tex='porch', m=4.8),
 'tread':   dict(c=(.60, .54, .46), r=.38, tex='flute', m=3.0),
 'plaster': dict(c=(.79, .78, .75), r=.85), 'ceil': dict(c=(.79, .775, .745), r=.9),
 'bronze':  dict(c=(.42, .29, .17), r=.33, metal=1), 'brass': dict(c=(.72, .52, .24), r=.25, metal=1), 'steel': dict(c=(.56, .56, .56), r=.28, metal=1),
 'frame':   dict(c=(.045, .038, .032), r=.45, metal=.4), 'walnut': dict(c=(.13, .068, .036), r=.45, tex='walnut', m=1.2), 'panel': dict(c=(.07, .05, .038), r=.55, tex='walnut', m=1.2),
 'soil':    dict(c=(.06, .042, .03), r=1), 'velvet': dict(c=(.012, .05, .045), r=.95), 'linen': dict(c=(.52, .46, .37), r=.95),
 'emit':    dict(c=(1, .86, .68), r=1, emit=14),
 'case':    dict(c=(.085, .066, .052), r=.38, metal=.55), 'letter': dict(c=(.17, .105, .055), r=.36, metal=.8), 'rail': dict(c=(.56, .56, .56), r=.28, metal=1), 'mirror': dict(c=(.92, .93, .92), r=.02, metal=1),
 'rock':    dict(c=(.50, .43, .345), r=.8, tex='flute', m=1.6), 'water16': dict(c=(.02, .085, .105), r=.12), 'basalt': dict(c=(.10, .095, .09), r=.86, own='things'), 'pots': dict(c=(.66, .63, .58), r=.55), 'ink': dict(c=(.05, .045, .04), r=.7),
 # these take their colour from a picture of their own (pictures.py)
 'dress': dict(c=(.16, .09, .05), r=.82, own='dress'), 'things': dict(c=(.3, .2, .12), r=.55, own='things'), 'pot': dict(c=(.25, .10, .05), r=.52, own='things'), 'seat': dict(c=(.2, .16, .12), r=.6, own='things'), 'leaf': dict(c=(.06, .12, .025), r=.5, own='things'), 'books': dict(c=(.12, .09, .07), r=.62, own='books'), 'signs': dict(c=(.7, .68, .62), r=.5, own='signs'), 'guide': dict(c=(.70, .66, .55), r=.55, own='guide'),
}

def image(name, kind):
    p = os.path.join(TEX, f'{name}.{kind}.png'); return bpy.data.images.load(p, check_existing=True) if TEX and os.path.exists(p) else None

def material(name):
    if name in bpy.data.materials: return bpy.data.materials[name]
    d = MATS.get(name) or dict(c=(.5, .5, .5), r=.6); m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = (*d['c'], 1); b.inputs['Roughness'].default_value = d['r']; b.inputs['Metallic'].default_value = d.get('metal', 0)
    if d.get('emit'): b.inputs['Emission Color'].default_value = (*d['c'], 1); b.inputs['Emission Strength'].default_value = d['emit']
    own = os.path.join(TEX, f"{d.get('own')}.png")
    if d.get('own') and TEX and os.path.exists(own):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(own, check_existing=True); u = N.new('ShaderNodeUVMap'); u.uv_map = 'U'; L.new(u.outputs[0], t.inputs[0]); L.new(t.outputs['Color'], b.inputs['Base Color'])
    if d.get('tex') and image(d['tex'], 'col'):
        u = N.new('ShaderNodeUVMap'); u.uv_map = 'W'; s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = 1 / d['m']; L.new(u.outputs[0], s.inputs[0])
        t = N.new('ShaderNodeTexImage'); t.image = image(d['tex'], 'col'); L.new(s.outputs[0], t.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        # the picture is stored round a mean of one half; times two it multiplies the plain colour
        tw = N.new('ShaderNodeVectorMath'); tw.operation = 'SCALE'; tw.inputs['Scale'].default_value = 2; L.new(t.outputs['Color'], tw.inputs[0])
        vm = N.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY'; vm.inputs[1].default_value = d['c']; L.new(tw.outputs[0], vm.inputs[0]); L.new(vm.outputs[0], b.inputs['Base Color'])
        t.image.colorspace_settings.name = 'Non-Color'
        h = image(d['tex'], 'hgt')
        if h:
            h.colorspace_settings.name = 'Non-Color'; th = N.new('ShaderNodeTexImage'); th.image = h; L.new(s.outputs[0], th.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .004; L.new(th.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m

def world_uv(P, N):
    """the place in a picture, in metres: seen from above x and y, on upright faces along the wall and up. The game works it out the same way."""
    up = np.abs(N[:, 2]) > .7; return np.where(up[:, None], P[:, :2], np.stack([P[:, 0] + P[:, 1], P[:, 2]], 1))

def mesh(name, P, I, N, uvs, mat):
    me = bpy.data.meshes.new(name); me.from_pydata(P.tolist(), [], I.tolist()); loops = np.array(I).reshape(-1)
    for k, uv in uvs.items(): l = me.uv_layers.new(name=k); l.data.foreach_set('uv', uv[loops].astype(np.float32).reshape(-1))
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(N.tolist()); ob = bpy.data.objects.new(name, me); me.materials.append(mat); bpy.context.scene.collection.objects.link(ob); return ob

def fresh(engine_samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = engine_samples; s.cycles.use_denoising = True; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', '4')); s.cycles.max_bounces = 8; s.cycles.diffuse_bounces = 5; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; return s

def sky(s, strength=1.0):
    w = bpy.data.worlds.new('sky'); s.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; g = N.new('ShaderNodeTexGradient'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], mp.inputs[0]); r = N.new('ShaderNodeValToRGB'); L.new(mp.outputs['Z'], r.inputs[0])
    e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.62, .74, .86, 1); e[1].position = .75; e[1].color = (.13, .29, .62, 1); m = e.new(.16); m.color = (.36, .55, .82, 1); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength * 1.15
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 6.2 * strength; l.angle = math.radians(.6); l.color = (1, .87, .70); o = bpy.data.objects.new('sun', l); import mathutils; o.rotation_euler = mathutils.Vector(SUN).to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o)

def put(K, s, glass=True, where=None, lampk=1.0):
    """every group of faces as one object. where: the packed light map places"""
    obs = []; many = []
    for (mat, zone), g in K.groups.items():
        P, N, I = np.array(g.P, float), np.array(g.N, float), np.array(g.I); uv = {'W': world_uv(P, N)}
        if MATS.get(mat, {}).get('own'): U = np.array(g.UV, float); uv['U'] = np.stack([U[:, 0], 1 - U[:, 1]], 1)
        if where and g.vl: many.append((mat, P, N, I)); continue
        if where:
            lm = np.zeros((len(P), 2)); ST, C = np.array(g.ST, float), g.C
            for i, c in enumerate(C): w = where[c]; lm[i] = ((w[1] + ST[i, 0] * w[3]), (w[2] + ST[i, 1] * w[4]))
            uv['LM'] = lm
        obs.append(mesh(f'{mat}|{zone}', P, I, N, uv, material(mat)))
    if many:                                                                                        # all the small things as one, their points in the order of the groups: bake.py reads their light from it
        me = bpy.data.meshes.new('things'); o = np.cumsum([0] + [len(m[1]) for m in many]); me.from_pydata(np.concatenate([m[1] for m in many]).tolist(), [], np.concatenate([m[3] + k for m, k in zip(many, o)]).tolist()); names = sorted({m[0] for m in many})
        for n in names: me.materials.append(material(n))
        me.polygons.foreach_set('material_index', np.concatenate([np.full(len(m[3]), names.index(m[0])) for m in many])); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(np.concatenate([m[2] for m in many]).tolist()); ob = bpy.data.objects.new('things', me); s.collection.objects.link(ob)
    if glass:
        for kind in ('window', 'door', 'guard', 'case'):
            Q = [q for q, k, z in K.glass if k == kind]
            if not Q: continue
            m = bpy.data.materials.new('glass ' + kind); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; out = N['Material Output']; t = N.new('ShaderNodeBsdfTransparent'); gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0; mx = N.new('ShaderNodeMixShader'); f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.5
            t.inputs[0].default_value = {'window': (.86, .90, .89, 1), 'door': (.62, .66, .66, 1), 'guard': (.90, .95, .93, 1), 'case': (.96, .97, .96, 1)}[kind]; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = 1.7; L.new(f.outputs[0], k.inputs[0]); L.new(k.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs['Surface'])
            me = bpy.data.meshes.new(kind); me.from_pydata([p for q in Q for p in q], [], [tuple(range(i * 4, i * 4 + 4)) for i in range(len(Q))]); me.materials.append(m); ob = bpy.data.objects.new('glass ' + kind, me); s.collection.objects.link(ob)
    for L_ in K.lamps:
        kind, x, y, z, w = L_[:5]
        if kind == 'can':
            l = bpy.data.lights.new('can', 'SPOT'); l.energy = w * 2.4 * lampk; l.spot_size = math.radians(78); l.spot_blend = .8; l.shadow_soft_size = .045; l.color = (1, .87, .71); o = bpy.data.objects.new('can', l); o.location = (x, y, z - .03)
        elif kind == 'slot': l = bpy.data.lights.new('slot', 'AREA'); l.shape = 'RECTANGLE'; l.size = L_[5]; l.size_y = .07; l.energy = w * 1.6 * lampk; l.color = (1, .90, .77); o = bpy.data.objects.new('slot', l); o.location = (x, y, z - .02)
        elif kind == 'case': l = bpy.data.lights.new('case', 'AREA'); l.size = .5; l.energy = w * lampk; l.color = (1, .78, .55); o = bpy.data.objects.new('case', l); o.location = (x, y, z)
        elif kind == 'strip': l = bpy.data.lights.new('strip', 'AREA'); l.shape = 'RECTANGLE'; l.size = L_[5]; l.size_y = .12; l.energy = w * lampk; l.color = (.93, .98, 1); o = bpy.data.objects.new('strip', l); o.location = (x, y, z - .02); o.rotation_euler[2] = L_[6] if len(L_) > 6 else 0
        s.collection.objects.link(o)
    return obs

def ground(s):
    """what lies round the building and throws light back into it: the stone terrace, the lawn, the sea far below"""
    def plane(x0, y0, x1, y1, z, c, n):
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .9
        me = bpy.data.meshes.new(n); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)]); me.materials.append(m); s.collection.objects.link(bpy.data.objects.new(n, me))
    plane(-12, -14, 60, 0, -.06, (.48, .41, .33), 'terrace'); plane(-4, 32, 52, 40, -.06, (.48, .42, .35), 'plaza'); plane(-90, 40, 140, 160, -.08, (.07, .13, .03), 'lawn'); plane(-900, -1500, 1200, -14, -16, (.02, .10, .14), 'sea'); plane(48.5, -14, 140, 40, -.3, (.08, .13, .04), 'bank e'); plane(-90, -14, -.5, 40, -.3, (.08, .13, .04), 'bank w')

def camera(s, at, to, lens=24, size=(960, 540)):
    import mathutils
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_width = 36; c.clip_end = 5000; o = bpy.data.objects.new('cam', c); o.location = at; o.rotation_euler = (mathutils.Vector(to) - mathutils.Vector(at)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; s.render.resolution_x, s.render.resolution_y = size; return o
