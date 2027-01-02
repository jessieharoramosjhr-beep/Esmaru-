"""The light of the museum, worked out once: python bake.py OUTDIR [samples] [sheet ...]      (PART=lab: of the lab under it, lab.py)
Every face has its own piece of a picture (geo.pack). Cycles fills those pictures with the light that falls on the face: sun, sky,
lamps, and what the walls and floors throw at each other. Saved as float32 .npy, smoothed afterwards inside each piece only (never across
an edge). `probe` is the light in the air, for people: small cubes every two metres on each floor, six sides each.
Long work: run it in the background, and one sheet by itself when only that changed."""
import sys, os, json, time, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
import scene, building, exhibits
from geo import Kit, pack
LAB = os.environ.get('PART') == 'lab'
SHEETS = {'lab': 2048} if LAB else {'hall': 2048, 'floor': 2048}
PSTEP = 2.0

def plan():
    if LAB: import lab; return lab
    return building
def probes(K):
    """places in the air where a person can be: x, y, z of each, chest high"""
    if LAB: return plan().probes(K)
    L = []
    for lv, z in building.LV.items():
        for j in range(16):
            for i in range(24): L.append((i * PSTEP + 1, j * PSTEP + 1, z + 1.25))
    for j in range(3):
        for i in range(6): L.append((18 + i * PSTEP + 1, -6 + j * PSTEP + 1, 7.25))
    return L

def main(out, n=32, *only):
    os.makedirs(out, exist_ok=True); n = int(n); s = scene.fresh(n); s.cycles.use_denoising = False; s.render.bake.margin = 0; K = plan().build(); where, used = pack(K.charts, SHEETS); print('scale', used, flush=True)
    for d in scene.MATS.values(): d.update(metal=0, r=1, tex=None, own=None)                         # plain colours: the light does not need the grain
    scene.put(K, s, glass=False, where=where); (None if LAB else (scene.sky(s), scene.ground(s))); obs = [o for o in s.collection.objects if '|' in o.name]
    for o in obs: o.select_set(False)
    def run(name, ob, size):
        im = bpy.data.images.new('bake ' + name, size, size, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
        for m in ob.data.materials:
            t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; m.node_tree.nodes.active = t
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; t0 = time.time()
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=0, use_clear=True); a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); np.save(f'{out}/{name}.npy', a.reshape(size, size, 4).astype(np.float32)); print('baked', name, '%.0f s' % (time.time() - t0), flush=True)
    sets = {name: [o for o in obs if (o.name.split('|')[0] in ('floor', 'porch')) == (name == 'floor')] for name in SHEETS} if not LAB else {'lab': list(obs)}   # sorted first: joining them takes the others away
    for name, size in SHEETS.items():
        mine = sets[name]
        bpy.ops.object.select_all(action='DESELECT')
        for o in mine:
            l = o.data.uv_layers['LM']; uv = np.empty(len(l.data) * 2, np.float32); l.data.foreach_get('uv', uv); l.data.foreach_set('uv', uv / size); o.data.uv_layers.active = l; l.active_render = True; o.select_set(True)
        bpy.context.view_layer.objects.active = mine[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; ob.name = 'sheet ' + name; ob.data.uv_layers.active = ob.data.uv_layers['LM']
        if not only or name in only: run(name, ob, size)
    if (not only or 'things' in only) and 'things' in bpy.data.objects:
        ob = bpy.data.objects['things']; me = ob.data; L = me.color_attributes.new('L', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = L; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; s.cycles.samples = n * 3; t0 = time.time()
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS'); a = np.empty(len(me.vertices) * 4, np.float32); me.color_attributes['L'].data.foreach_get('color', a); np.save(f'{out}/things.npy', a.reshape(-1, 4)); print('baked things', len(me.vertices), '%.0f s' % (time.time() - t0), flush=True)
    if not only or 'probe' in only:
        L = probes(K); V, F, UV = [], [], []; W = 96 * 2; e = .06; D = ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))
        for i, c in enumerate(L):
            for k, d in enumerate(D):
                d = np.array(d, float); u = np.array((0, 0, 1.) if abs(d[2]) < .5 else (1., 0, 0)); r = np.cross(u, d); q = len(V); m = np.array(c) + d * e
                for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): V.append(m + (r * a + u * b) * e * .7)
                F.append((q, q + 1, q + 2, q + 3)); j = i * 6 + k; x, y = (j % 96) * 2, (j // 96) * 2
                for a, b in ((0, 0), (2, 0), (2, 2), (0, 2)): UV.append(((x + a) / W, (y + b) / W))
        me = bpy.data.meshes.new('probes'); me.from_pydata([tuple(v) for v in V], [], F); l = me.uv_layers.new(name='LM'); l.data.foreach_set('uv', np.array(UV, np.float32).reshape(-1)); m = bpy.data.materials.new('probe'); m.use_nodes = True; me.materials.append(m); ob = bpy.data.objects.new('probes', me); s.collection.objects.link(ob)
        for v in ('visible_diffuse', 'visible_glossy', 'visible_shadow', 'visible_transmission'): setattr(ob, v, False)
        s.cycles.samples = max(n * 4, 64); run('probe', ob, W)
if __name__ == '__main__': main(*sys.argv[1:])
