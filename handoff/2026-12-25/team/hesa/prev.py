"""quick picture of heads without the game: prev.py <out.jpg> <slug,slug..> <yaw,yaw..> [nohair] [w] [zoom] [dy]"""
import bpy, sys, numpy as np, math, os
from mathutils import Vector
S='/tmp/claude-0/s/205418869059/scratchpad/'; out,slugs,yaws=sys.argv[1:4]; opt=sys.argv[4:]; nohair='nohair' in opt; nums=[float(q) for q in opt if q.replace('.','').replace('-','').isdigit()]
W=int(nums[0]) if nums else 420; zoom=nums[1] if len(nums)>1 else 1.; dy=nums[2] if len(nums)>2 else 0.
def mesh(name,P,I,UV=None,N=None,mat=None):
    me=bpy.data.meshes.new(name); me.from_pydata(P[:,[0,2,1]]*[1,-1,1],[],I.tolist()); me.update()
    if UV is not None:
        l=me.uv_layers.new(); v=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',v); l.data.foreach_set('uv',UV[v].ravel().astype('f4'))
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(mat); return o
def material(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return m,b
ims=[]
for s in slugs.split(','):
    bpy.ops.wm.read_factory_settings(use_empty=True); z=np.load(S+f'work2/{s}.npz',allow_pickle=True); P,I,UV=z['P'],z['I'],z['UV'].copy(); nh=int(z['nh']); f=(I<nh).all(1); part=z['part']
    m,b=material('skin',Roughness=.46); t=m.node_tree; im=t.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(S+f'work2/{s}/skin.png'); t.links.new(im.outputs[0],b.inputs['Base Color']); b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.010,.004,.002); b.inputs['Subsurface Scale'].default_value=.5
    sk=f&(part[I]==0).all(1); UV2=UV
    mesh('head',P,I[sk],UV2,mat=m)
    if (f&~sk).any(): mesh('in',P,I[f&~sk],mat=material('in',Base_Color=(.12,.03,.02,1),Roughness=.5)[0])
    bod=(I>=nh).any(1)&(P[I][:,:,1]>P[:nh,1].min()-.12).any(1); mesh('body',P,I[bod],mat=material('b',Base_Color=(*((np.array(__import__('importlib').util and [98,62,39])/255.)**2.2),1),Roughness=.6)[0])
    for e in z['eyes']:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=e[3]*.99,location=(e[0],-e[2],e[1])); o=bpy.context.object; bpy.ops.object.shade_smooth(); me=o.data; mats=[material('w',Base_Color=(.52,.47,.42,1),Roughness=.08)[0],material('i',Base_Color=(.022,.011,.006,1),Roughness=.06)[0],material('p',Base_Color=(.001,.001,.001,1),Roughness=.05)[0]]
        for q in mats: me.materials.append(q)
        for p in me.polygons:
            c=p.center.normalized(); a=math.acos(max(-1,min(1,-c.y))); p.material_index=2 if a<.17 else 1 if a<.36 else 0
    g=S+f'hair/p2/{s}-mesh.npz'
    if os.path.exists(g) and not nohair:
        h=np.load(g); X=h['P'].copy(); k=h['K']; B=np.cross(h['T'],h['N']); side=np.where(h['UV'][:,0]>.5,1,-1); w=(k==1)
        wi=h['W']>0; X[wi]+=(B*(side*h['W']*1.6)[:,None])[wi]
        m,b=material('hair',Base_Color=(.010,.007,.006,1),Roughness=.38); t=m.node_tree; im=t.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load('/home/user/Esmaru-/game/characters/hair/strands.jpg'); im.image.colorspace_settings.name='Non-Color'; sep=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(im.outputs[0],sep.inputs[0]); uv=h['UV'].copy(); uv[:,1]=1-uv[:,1]
        I2=h['I']; isw=wi[I2].all(1); t.links.new(sep.outputs[0],b.inputs['Alpha']); mesh('hair',X,I2[~isw&(k[I2]<1.5).all(1)],uv,mat=m); mesh('wires',X,I2[isw],mat=material('wi',Base_Color=(.012,.008,.007,1),Roughness=.4)[0]); c=(k[I2]>1.5).any(1)
        if c.any(): mesh('cord',X,I2[c],mat=material('co',Base_Color=(.36,.31,.23,1),Roughness=.8)[0])
    c=z['skull'][:3]; sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.resolution_x=W; sc.render.resolution_y=int(W*1.3); sc.view_settings.view_transform='AgX'; sc.cycles.max_bounces=4
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.26,.25,.25,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.8
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); sc.camera=co; cam.lens=112; cam.sensor_width=36; cam.sensor_fit='HORIZONTAL'; at=Vector((c[0],-c[2]+.0,c[1]-.055+dy)); lights=[]
    for (x,y,h_),en,sz,col in (((-.9,-1.2,.9),26,.5,(1,.95,.88)),((1.3,-.8,.2),7,.9,(.9,.95,1)),((.5,1.4,.9),18,.4,(1,.95,.9))):
        l=bpy.data.lights.new('l','AREA'); l.energy=en; l.size=sz; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); lights.append((o,Vector((x,y,h_))))
    for yaw in yaws.split(','):
        a=float(yaw); r=1.02/zoom; rot=lambda v: Vector((v.x*math.cos(a)-v.y*math.sin(a),v.x*math.sin(a)+v.y*math.cos(a),v.z)); co.location=at+rot(Vector((0,-r,0))); co.rotation_euler=(at-co.location).to_track_quat('-Z','Y').to_euler()
        for o,v in lights: o.location=at+rot(v); o.rotation_euler=(at-o.location).to_track_quat('-Z','Y').to_euler()
        f_=f'/tmp/hesa-{os.getpid()}-{len(ims)}.png'; f_=S+'team/hesa/'+os.path.basename(f_); sc.render.filepath=f_; sc.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); ims.append(f_)
from PIL import Image
n=len(yaws.split(',')); a=[Image.open(q).convert('RGB') for q in ims]; w,h=a[0].size; sh=Image.new('RGB',(w*n,h*len(slugs.split(','))))
for i,q in enumerate(a): sh.paste(q,(i%n*w,i//n*h))
sh.save(out,quality=92); [os.remove(q) for q in ims]
