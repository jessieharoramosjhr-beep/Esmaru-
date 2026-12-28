import os; WORK=os.environ['ESMARU_WORK']      # the working folder outside the repository
# show.py out.jpg <m|f> "state,state" views px center,height : each state three ways: as the game has it, points moved, points and relief
import bpy,sys; A_=sys.argv[1:]; sys.path.insert(0,os.path.join(WORK,'st')); sys.dont_write_bytecode=True
from reg import *; src=open(S+'/lw/shot.py').read(); a=src.index('def mesh('); b=src.index('rows=[]'); import math,os; from PIL import Image; exec(src[a:b])
from coarse import blk,one
out,sex,states,views,px=A_[0],A_[1],A_[2].split(','),A_[3].split(','),int(A_[4]); crop=[float(v) for v in A_[5].split(',')]; ways=[int(v) for v in (A_[6] if len(A_)>6 else '0,1,2').split(',')]
nb=one['nb']; F=blk('fix','u1').reshape(-1,32); UV=F[13471:13471+nb,0:4].copy().view('<u2').astype(float)/65535; T=blk('idx','<u2').astype(int).reshape(-1,3); T=T[(T>=13471).all(1)&(T<13471+nb).all(1)]-13471
rg=np.random.default_rng(1); n_=np.asarray(Image.fromarray((rg.random((160,160))*255).astype('u1')).resize((1024,1024),3),float)/255; TN=np.array([.30,.165,.098]); l_=TN*(.94+.12*n_[...,None]); Image.fromarray((np.clip(1.055*l_**(1/2.4)-.055,0,1)*255).astype('u1')).save(S+f'/st/_k{os.getpid()}.png')
rows=[]
for st in states:
    z=np.load(f'{S}/st/rel-{sex}-{st}.npz'); row=[]; sl=z['slope'].astype(float); nm=np.dstack([sl,np.sqrt(np.clip(1-(sl**2).sum(-1),.05,1))]); nm[...,:]/=np.linalg.norm(nm,axis=-1,keepdims=True); Image.fromarray(((nm*.5+.5)*255).round().clip(0,255).astype('u1')).save(S+f'/st/_n{os.getpid()}.png')
    pass
    for way in ways:
        X=z['base'].astype(float)+(z['move'] if way else 0); s=scene(); o=mesh('body',X,T,UV,S+f'/st/_k{os.getpid()}.png',.5,.04); o.cycles.shadow_terminator_geometry_offset=.25; o.cycles.shadow_terminator_offset=.12
        if way==2:
            t=o.data.materials[0].node_tree; b=t.nodes['Principled BSDF']; q=t.nodes.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(S+f'/st/_n{os.getpid()}.png',check_existing=False); q.image.colorspace_settings.name='Non-Color'; g=t.nodes.new('ShaderNodeNormalMap'); t.links.new(q.outputs[0],g.inputs['Color']); t.links.new(g.outputs[0],b.inputs['Normal'])
        for v in views:
            a=math.radians(float(v)); c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; c.type='ORTHO'; c.ortho_scale=crop[1]; s.render.resolution_x=int(px*.62); s.render.resolution_y=px; co.location=(4*math.sin(a),-4*math.cos(a),crop[0]); co.rotation_euler=(math.pi/2,0,a); bpy.data.objects['sun'].rotation_euler=(math.radians(50),0,a+(math.radians(40) if 90<float(v)<270 else -math.radians(48))); s.cycles.samples=16; bpy.data.objects['sun'].data.angle=.42; bpy.data.objects['sun'].data.energy=2.7; s.world.node_tree.nodes['Background'].inputs[1].default_value=.9; s.render.filepath=S+f'/st/_s{os.getpid()}.png'; bpy.ops.render.render(write_still=True); row.append(np.asarray(Image.open(S+f'/st/_s{os.getpid()}.png').convert('RGB')))
    rows.append(np.concatenate(row,1))
Image.fromarray(np.concatenate(rows,0)).save(out,quality=90)

for q in 'snk':
    f=S+f'/st/_{q}{os.getpid()}.png'
    if os.path.exists(f): os.remove(f)
