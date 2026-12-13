"""Blender: bake the supplied bind mesh into the game's resting axes, retain 4 weights and UVs.
Run: blender -b -t 2 --python tools/alvaro/export_model.py
"""
import bpy,json,struct,pathlib
from mathutils import Vector,Matrix
ROOT=pathlib.Path(__file__).resolve().parents[2]
SRC=ROOT/'source/characters/don-alvaro/Don_Alvaro_2K.glb'
OUT=ROOT/'game/characters/don-alvaro';OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(SRC))
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');mesh=next(o for o in bpy.context.scene.objects if o.type=='MESH')
arm.animation_data_clear()
for b in arm.pose.bones:b.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
for side in ['Left','Right']:
 b=arm.pose.bones['mixamorig:'+side+'Arm'];child=arm.pose.bones['mixamorig:'+side+'ForeArm']
 h=arm.matrix_world@b.head;v=(arm.matrix_world@child.head)-h;q=v.rotation_difference(Vector((0,0,-v.length)))
 b.matrix=arm.matrix_world.inverted()@Matrix.Translation(h)@q.to_matrix().to_4x4()@Matrix.Translation(-h)@arm.matrix_world@b.matrix
 bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get();obj=mesh.evaluated_get(deps);m=obj.to_mesh();m.calc_loop_triangles()
world=[obj.matrix_world@v.co for v in m.vertices];floor=min(p.z for p in world);top=max(p.z for p in world);scale=1.72/(top-floor)
def pt(p):return [-p.x*scale,(p.z-floor)*scale,p.y*scale]
def normal(p):return [-p.x,p.z,p.y]
mp={'Hips':0,'Spine':11,'Spine1':12,'Spine2':1,'Neck':14,'Head':2}
for side,ids in [('Left',[16,3,4,19,7,8,22,23]),('Right',[17,5,6,21,9,10,24,25])]:
 for k,i in zip(['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase'],ids):mp[side+k]=i
 for f,name in enumerate(['Thumb','Index','Middle','Ring','Pinky']):
  for k in range(3):mp[side+'Hand'+name+str(k+1)]=(26 if side=='Left' else 41)+f*3+k
O=[None]*56
for name,i in mp.items():O[i]=pt(arm.matrix_world@arm.pose.bones['mixamorig:'+name].head)
def mix(a,b,t):return [x*(1-t)+y*t for x,y in zip(a,b)]
O[13]=mix(O[1],O[14],.75);O[15]=[O[2][0],O[2][1]+.04,O[2][2]-.015];O[18]=mix(O[4],O[19],.5);O[20]=mix(O[6],O[21],.5)
assert all(p is not None for p in O)
groups={g.index:mp.get(g.name.removeprefix('mixamorig:'),1) for g in mesh.vertex_groups}
weights=[]
for v in mesh.data.vertices:
 a={}
 for g in v.groups:a[groups[g.group]]=a.get(groups[g.group],0)+g.weight
 a=sorted(a.items(),key=lambda p:-p[1])[:4] or [(1,1)]
 total=sum(x[1] for x in a);a=[(i,w/total) for i,w in a]
 while len(a)<4:a.append((a[0][0],0))
 weights.append(a)
V=[];arms=[];nm=obj.matrix_world.to_3x3().inverted().transposed()
for t in m.loop_triangles:
 row=[];armweight=0
 for li,vi in zip(t.loops,t.vertices):
  p=pt(world[vi]);n=normal((nm@m.corner_normals[li].vector).normalized());uv=list(m.uv_layers.active.data[li].uv)
  ws=weights[vi];armweight+=sum(w for j,w in ws if j in [3,4,5,6,18,19,20,21] or j>=26)
  local=[p[k]-O[j][k] for j,w in ws for k in range(3)]
  row.extend(local+n+uv+[float(j) for j,w in ws]+[w for j,w in ws])
 V.extend(row)
 if armweight>1.9:arms.extend(row)
(OUT/'mesh.bin').write_bytes(struct.pack('<'+'f'*len(V),*V));(OUT/'arms.bin').write_bytes(struct.pack('<'+'f'*len(arms),*arms))
D={'H':1.72,'legLen':O[0][1],'ua':Vector(O[4]).__sub__(Vector(O[3])).length,'fa':Vector(O[19]).__sub__(Vector(O[4])).length,'thigh':O[7][1]-O[8][1],'shin':O[8][1]-O[22][1]+.055*1.72/1.75,'shX':abs(O[3][0]),'hipX':abs(O[7][0]),'headH':1.72-O[2][1],'torso':O[13][1]-O[1][1],'neck':O[2][1]-O[13][1]}
headSamples=[]
for i,v in enumerate(mesh.data.vertices):
 if sum(w for j,w in weights[i] if j==2)>.85:
  p=pt(world[i]);p=[p[k]-O[2][k] for k in range(3)]
  if p[1]>.025:headSamples.append([p,normal((nm@m.vertices[i].normal).normalized())])
meta={'headSamples':headSamples,'version':1,'source':'Don_Alvaro_2K.glb','vertices':len(V)//25,'armVertices':len(arms)//25,'origins':O,'dims':D,'animations':['Running','Walking'],'facialMorphTargets':0}
(OUT/'model.json').write_text(json.dumps(meta,separators=(',',':')))
b=SRC.read_bytes();ln=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+ln]);start=20+ln+8
for name,index in [('normal',0),('albedo',1),('roughness',2)]:
 im=g['images'][g['textures'][index]['source']];v=g['bufferViews'][im['bufferView']];off=start+v.get('byteOffset',0);(OUT/(name+'.png')).write_bytes(b[off:off+v['byteLength']])
print('EXPORTED',meta['vertices'],meta['armVertices'],D)
obj.to_mesh_clear()
