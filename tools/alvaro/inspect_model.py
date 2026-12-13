import bpy,json,math,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
OUT=ROOT/'validation/alvaro';OUT.mkdir(parents=True,exist_ok=True)
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'source/characters/don-alvaro/Don_Alvaro_2K.glb'))
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
print('ARM',arm.name,'MESH',mesh.name,'DIMS',list(mesh.dimensions))
data={b.name:{'head':list(arm.matrix_world@b.head_local),'tail':list(arm.matrix_world@b.tail_local)} for b in arm.data.bones}
open(OUT/'source-bones.json','w').write(json.dumps(data,indent=2))
for k in ['Hips','Head','Neck','LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftUpLeg','LeftLeg','LeftFoot']:
 print(k,data.get('mixamorig:'+k))
bpy.ops.object.camera_add(location=(0,-3.5,1.45));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.1))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=2.25;bpy.context.scene.camera=cam
for loc,power,size in [((2,-3,4),400,4),((-2,-2,2),180,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(-o.location+Vector((0,0,1))).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=8;s.cycles.use_denoising=False;s.render.resolution_x=600;s.render.resolution_y=900;s.render.resolution_percentage=100;s.world=bpy.data.worlds.new('Studio');s.world.color=(.12,.12,.12);s.render.filepath=str(OUT/'source-model.png');bpy.ops.render.render(write_still=True)
