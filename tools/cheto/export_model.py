"""Blender: fit Cheto's supplied static mesh to a 37-joint cat rig.
Run: blender -b -t 2 --python tools/cheto/export_model.py [-- --pet sofia|lolo|mantecas]
Mantecas: run tools/mantecas/prepare_model.py on the supplied .blend first (it straightens the head and faces him forward).
Original texture/UVs survive decimation. Four normalized skin weights per vertex.
"""
import bpy,json,struct,pathlib,math,sys
from mathutils import Vector
ROOT=pathlib.Path(__file__).resolve().parents[2];PET=sys.argv[sys.argv.index('--pet')+1] if '--pet' in sys.argv else 'cheto';NAME=PET.title();OUT=ROOT/('game/characters/'+PET);OUT.mkdir(parents=True,exist_ok=True)
SRC=ROOT/('source/characters/'+PET)/(NAME+'.glb');source_triangles=0
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(SRC))
obj=next(o for o in bpy.context.scene.objects if o.type=='MESH');bpy.context.view_layer.objects.active=obj;obj.select_set(True)
source_triangles=len(obj.data.polygons)
mod=obj.modifiers.new('Mobile silhouette budget','DECIMATE');mod.ratio=min(1,30000/len(obj.data.polygons));bpy.ops.object.modifier_apply(modifier=mod.name)
m=obj.data;m.calc_loop_triangles();world=[obj.matrix_world@v.co for v in m.vertices];floor=min(p.z for p in world)
def pt(p):
 if PET=='mantecas':return [p.x*.25,(p.z-floor)*.25,p.y*.25-.018]   # paws spaced like Cheto's, midway between them where his are
 s={'cheto':.3,'sofia':.18,'lolo':.15}[PET]
 return [p.y*s,(p.z-floor)*s,p.x*s] if PET=='lolo' else [p.x*s,(p.z-floor)*s,p.y*s]
def norm(n):return [n.x,n.z,n.y]
# Game coordinates: y up, -z forward. Landmarks measured on the supplied mesh.
O=[[0,0,0],[0,0,0],[0,.24,-.16],[0,.30,-.225]]+[None]*33
for sd,b,h in [(-1,4,10),(1,7,14)]:
 for k,p in enumerate([[sd*.046,.22,-.135],[sd*.045,.12,-.13],[sd*.045,.022,-.15]]):O[b+k]=p
 for k,p in enumerate([[sd*.046,.22,.065],[sd*.047,.135,.035],[sd*.045,.06,.09],[sd*.045,.015,.065]]):O[h+k]=p
for i,p in enumerate([[0,.235,.105],[0,.217,.125],[0,.187,.145],[0,.149,.16],[0,.113,.18],[0,.085,.20],[0,.070,.223],[0,.068,.245],[0,.074,.263],[0,.080,.28]]):O[18+i]=p
for sd in [-1,1]:
 O[28 if sd<0 else 29]=[sd*.035,.345,-.221]
 for b in [30 if sd<0 else 31,32 if sd<0 else 33,34 if sd<0 else 35]:O[b]=[sd*.024,.305,-.258]
O[36]=[0,.13,-.015]
if PET not in ('cheto','mantecas'):
 sy=.15 if PET=='sofia' else .125;fz=-.048 if PET=='sofia' else -.058;rz=.125 if PET=='sofia' else .082;hx=.039 if PET=='sofia' else .027
 O[2]=[0,sy+.025,fz-.02];O[3]=[0,sy+.085,fz-.068]
 for sd,b,h in [(-1,4,10),(1,7,14)]:
  for k,p in enumerate([[sd*hx,sy,fz],[sd*hx,.075,fz+.006],[sd*hx,.014,fz-.014]]):O[b+k]=p
  for k,p in enumerate([[sd*hx,sy+.005,rz-.015],[sd*hx,.09,rz-.028],[sd*hx,.04,rz+.003],[sd*hx,.012,rz-.006]]):O[h+k]=p
 tail=[[0,sy+.01,rz],[0,sy+.03,rz+.012],[0,sy+.055,rz+.022],[0,sy+.075,rz+.023],[0,sy+.085,rz+.012],[0,sy+.083,rz-.005],[0,sy+.075,rz-.02],[0,sy+.062,rz-.025],[0,sy+.05,rz-.02],[0,sy+.045,rz-.01]]
 for i,p in enumerate(tail):O[18+i]=p
 for sd in [-1,1]:
  O[28 if sd<0 else 29]=[sd*.035,sy+.13,fz-.055]
  for i in [30 if sd<0 else 31,32 if sd<0 else 33,34 if sd<0 else 35]:O[i]=[sd*.022,sy+.095,fz-.09]
 O[36]=[0,sy-.055,.025]
if PET=='mantecas':
 # Measured on the prepared mesh (second supplied version): front paws together, left hind forward, plume raised over the rump.
 O[2]=[0,.2375,-.1555];O[3]=[0,.285,-.2105]
 O[4:7]=[[-.035,.19,-.143],[-.037,.10,-.16],[-.0375,.02,-.1668]];O[7:10]=[[.035,.19,-.143],[.033,.10,-.158],[.0328,.02,-.1648]]
 O[10:14]=[[-.035,.19,.07],[-.037,.11,.05],[-.038,.055,.045],[-.038,.015,.028]];O[14:18]=[[.035,.19,.07],[.045,.11,.10],[.05,.055,.125],[.052,.015,.1308]]
 O[18:28]=[[0,.2325,.082],[0,.2425,.112],[-.005,.25,.142],[-.01,.265,.162],[-.015,.285,.157],[-.02,.305,.142],[-.02,.325,.147],[-.017,.345,.1495],[-.015,.365,.1495],[-.02,.385,.147]]
 O[28]=[-.04,.31,-.213];O[29]=[.04,.31,-.213]
 for i in [30,32,34]:O[i]=[-.015,.30,-.233]
 for i in [31,33,35]:O[i]=[.015,.30,-.233]
 O[36]=[0,.10,-.03]
parents=[-1,0,1,2,1,4,5,1,7,8,0,10,11,12,0,14,15,16,0]+list(range(18,27))+[3]*8+[0]
names=['pelvis','chest','neck','head','upper_front_L','fore_front_L','paw_front_L','upper_front_R','fore_front_R','paw_front_R','thigh_L','shin_L','hock_L','paw_hind_L','thigh_R','shin_R','hock_R','paw_hind_R']+['tail_'+str(i) for i in range(10)]+['ear_L','ear_R','lid_upper_L','lid_upper_R','lid_lower_L','lid_lower_R','pupil_L','pupil_R','belly']
end={4:5,5:6,7:8,8:9,10:11,11:12,12:13,14:15,15:16,16:17,2:3,1:2}
for i in range(18,27):end[i]=i+1
end[0]=1
P=[Vector(p) for p in O]
def segdist(p,i):
 a=P[i];b=P[end[i]] if i in end and end[i]!=1 else a+Vector((0,.02,0));v=b-a;t=max(0,min(1,(p-a).dot(v)/max(1e-10,v.length_squared)));return (p-a-v*t).length
weights=[]
for v in world:
 p=Vector(pt(v));x,y,z=p;sd=-1 if x<0 else 1;b=4 if sd<0 else 7;h=10 if sd<0 else 14
 tail=min((segdist(p,i),i) for i in range(18,28))
 if PET=='mantecas':
  # legs by the nearer chain, not the side of the centre line: his left fore stands close to it
  near=lambda c:min(segdist(p,i) for i in c)
  b=4 if near([4,5])<near([7,8]) else 7;h=10 if near([10,11,12])<near([14,15,16]) else 14
  if z>.06 and y>.215 and tail[0]<.08:candidates=list(range(18,28))+([0] if z<.1 else [])
  elif y<.095 and z<-.07:candidates=[1,b,b+1,b+2]
  elif y<.095 and z>-.01:candidates=[0,h,h+1,h+2,h+3]
  elif z<-.18 and y>.2:candidates=[3,28 if x<0 else 29] if y>.31 else [2,3]
  else:candidates=[0,1,2]+([4 if x<0 else 7] if z<-.07 else [10 if x<0 else 14] if z>.02 else [])
 elif PET=='cheto':
  if (z>.132 or z>.102 and abs(x)<.027 and y>.19) and tail[0]<.065:candidates=list(range(18,28))+([0] if z<.15 else [])
  elif y<.165 and z<-.075:candidates=[1,b,b+1,b+2]
  elif y<.17 and z>.005:candidates=[0,h,h+1,h+2,h+3]
  elif z<-.17 and y>.225:candidates=[3,28 if sd<0 else 29] if y>.343 else [2,3]
  else:candidates=[0,1,2]+([b] if z<-.075 else [h] if z>.025 else [])
 else:
  if PET=='lolo' and z>.075 and y>.155 and tail[0]<.06:candidates=list(range(18,28))+[0]
  elif y<sy-.035 and z<.005:candidates=[1,b,b+1,b+2]
  elif y<sy-.025 and z>.035:candidates=[0,h,h+1,h+2,h+3]
  elif z<fz-.025 and y>sy+.035:candidates=[3,28 if sd<0 else 29] if y>sy+.125 else [2,3]
  else:candidates=[0,1,2]+([b] if z<.005 else [h] if z>.055 else [])
 def distance(i):
  if PET=='mantecas' and i in (0,1):return math.hypot(x*.4,(y-.155)*.65,(z-(.05 if i==0 else -.09))*.8)
  if i==0:return math.hypot(x*.4,(y-(.21 if PET=='cheto' else sy))*.65,(z-(.045 if PET=='cheto' else rz-.04))*.8)
  if i==1:return math.hypot(x*.4,(y-(.215 if PET=='cheto' else sy))*.65,(z-(-.08 if PET=='cheto' else fz+.025))*.8)
  return segdist(p,i)
 a=sorted(((i,1/max(.007,distance(i))**4) for i in candidates),key=lambda q:-q[1])[:4];total=sum(w for i,w in a);a=[(i,w/total) for i,w in a]
 while len(a)<4:a.append((a[0][0],0))
 weights.append(a)
# Preserve a reusable rigged GLB as well as the game's compact runtime buffers.
arm=bpy.data.armatures.new(NAME+' skeleton');rig=bpy.data.objects.new(NAME,arm);bpy.context.collection.objects.link(rig);bpy.context.view_layer.objects.active=rig;obj.select_set(False);rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
# Put mesh and skeleton into their game-sized Blender coordinates, feet at zero.
for i,n in enumerate(names):
 b=arm.edit_bones.new(n);p=O[i];b.head=(p[0],-p[2],p[1]);e=O[end[i]] if i in end and i!=0 else [p[0],p[1]+.02,p[2]];b.tail=(e[0],-e[2],e[1]);
 if (b.tail-b.head).length<.005:b.tail.z+=.02
 if parents[i]>=0:b.parent=arm.edit_bones[names[parents[i]]]
bpy.ops.object.mode_set(mode='OBJECT')
for i,n in enumerate(names):obj.vertex_groups.new(name=n)
for v,a in zip(m.vertices,weights):
 p=pt(obj.matrix_world@v.co);v.co=(p[0],-p[2],p[1])
 for i,w in a:
  if w>0:obj.vertex_groups[i].add([v.index],w,'REPLACE')
obj.matrix_world.identity();mod=obj.modifiers.new(NAME+' skin','ARMATURE');mod.object=rig;obj.parent=rig
# Normals after changing coordinates.
m.update();m.calc_loop_triangles();V=[]
for t in m.loop_triangles:
 for li,vi in zip(t.loops,t.vertices):
  p=m.vertices[vi].co;n=m.corner_normals[li].vector;uv=m.uv_layers.active.data[li].uv;a=weights[vi]
  V.extend([p.x,p.z,-p.y,n.x,n.z,-n.y,*uv,*[float(i) for i,w in a],*[w for i,w in a]])
(OUT/'mesh.bin').write_bytes(struct.pack('<'+'f'*len(V),*V))
meta={'name':NAME,'sourceArchiveName':SRC.name,'sourceTriangles':source_triangles,'motionScale':{'cheto':1,'mantecas':1,'sofia':.72,'lolo':.60}[PET],'triangles':len(V)//48,'vertices':len(V)//16,'bones':names,'parents':parents,'origins':O,'weightsPerVertex':4,'sourceHadRig':False,'sourceHadAnimations':False,'eyelids':'No separately authored eyelid surfaces; supplied eyes retained.'}
(OUT/'model.json').write_text(json.dumps(meta,separators=(',',':')))
bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(ROOT/('source/characters/'+PET)/(NAME+'_Rigged.glb')),export_format='GLB',use_selection=True,export_animations=False)
# Extract original PBR images without recolouring.
b=SRC.read_bytes();ln=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+ln]);start=28+ln
mat=g['materials'][0];pbr=mat.get('pbrMetallicRoughness',{})
for name,slot in [('albedo',pbr.get('baseColorTexture')),('roughness',pbr.get('metallicRoughnessTexture')),('normal',mat.get('normalTexture'))]:
 if slot:
  im=g['images'][g['textures'][slot['index']]['source']];v=g['bufferViews'][im['bufferView']];off=start+v.get('byteOffset',0);ext='jpg' if im['mimeType']=='image/jpeg' else 'png';(OUT/(name+'.'+ext)).write_bytes(b[off:off+v['byteLength']])
 else:
  # Sofia's supplied file has a normal map only; retain her established grey coat.
  c=[.48,.48,.48,1] if name=='albedo' else [1,1,1,1] if name=='roughness' else [.5,.5,1,1]
  im=bpy.data.images.new(NAME+' '+name,width=2,height=2);im.pixels=list(c)*4;im.filepath_raw=str(OUT/(name+'.png'));im.file_format='PNG';im.save()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/('source/characters/'+PET)/(NAME+'_Rigged.blend')))
(ROOT/('validation/'+PET+'/import-report.json')).write_text(json.dumps(meta,indent=2));print('EXPORTED',meta['triangles'],'triangles',len(names),'bones')
