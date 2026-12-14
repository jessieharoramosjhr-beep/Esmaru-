"""Blender (4.4 or the bpy module): prepare Mantecas's supplied Meshy model ("fluffy cream cat", second version) for the cat rig.
Run: blender -b --python tools/mantecas/prepare_model.py -- <supplied.blend>
     (or: python tools/mantecas/prepare_model.py <supplied.blend> with the bpy module)
The supplied model already stands along the rig's axis (head toward -Y in Blender, -z in the game) with its head straight
ahead, so this only bakes the object transform, puts the paws on the floor and the body's centre line on x = 0, and writes
source/characters/mantecas/Mantecas.glb with the supplied texture and UVs unchanged.
tools/cheto/export_model.py --pet mantecas then fits the rig and writes the game files."""
import bpy, sys, pathlib
import numpy as np
from mathutils import Matrix
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[-1]
OUT = ROOT / 'source/characters/mantecas'; OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=SRC)
obj = next(o for o in bpy.data.objects if o.type == 'MESH')
m = obj.data; m.transform(obj.matrix_world); obj.matrix_world.identity()
P = np.array([tuple(v.co) for v in m.vertices]); h = P[:, 2] - P[:, 2].min()
torso = P[(h > .3 * h.max()) & (h < .6 * h.max()) & (np.abs(P[:, 1]) < .5)]   # the trunk, away from the head, legs and plume
cx = (torso[:, 0].min() + torso[:, 0].max()) / 2
m.transform(Matrix.Translation((-cx, 0, -P[:, 2].min()))); m.update()
obj.name = 'Mantecas'; m.name = 'Mantecas'
for im in bpy.data.images:
    if im.packed_file is None and im.size[0]: im.pack()
bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True); bpy.context.view_layer.objects.active = obj
bpy.ops.export_scene.gltf(filepath=str(OUT / 'Mantecas.glb'), export_format='GLB', use_selection=True, export_animations=False, export_image_format='JPEG', export_jpeg_quality=92)
print('PREPARED', len(m.vertices), 'vertices', len(m.polygons), 'triangles; centre line moved by', round(float(-cx), 4), '->', OUT / 'Mantecas.glb')
