"""Blender (bpy 4.4): read a supplied Meshy body (.blend or .glb) and write numpy meshes for fit_body.py.
   full: every triangle (underwear edges, fitting distances); reg: 60k triangles (the fit);
   lod0 / lod1: 24k / 12k triangles, decimated with X symmetry (the skin the game draws).
Run:  python export_mesh.py -- <body.blend|.glb> <out_dir>   (a Python with the bpy 4.4 wheel and numpy<2)"""
import bpy,sys,numpy as np
args=sys.argv[sys.argv.index('--')+1:];src,out=args
if src.lower().endswith(('.glb','.gltf')):  # a Meshy export as glTF (Jessie's starved body, Dec 16): into an empty scene
  bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
else:bpy.ops.wm.open_mainfile(filepath=src)
o=max([x for x in bpy.data.objects if x.type=='MESH'],key=lambda x:len(x.data.polygons));NF=len(o.data.polygons)
def dump(name,faces):
  ob=o.copy();ob.data=o.data.copy();bpy.context.scene.collection.objects.link(ob)
  if faces<NF:
    m=ob.modifiers.new('d','DECIMATE');m.ratio=faces/NF;m.use_symmetry=True;m.symmetry_axis='X'
  ob.modifiers.new('t','TRIANGULATE')
  dg=bpy.context.evaluated_depsgraph_get();e=ob.evaluated_get(dg);me=e.to_mesh()
  V=np.array([(ob.matrix_world@v.co)[:] for v in me.vertices]);F=np.array([p.vertices[:] for p in me.polygons])
  np.savez(f'{out}/{name}.npz',V=V,F=F);print(name,len(V),len(F));e.to_mesh_clear()
dump('full',NF);dump('reg',60000);dump('lod0',24000);dump('lod1',12000)
