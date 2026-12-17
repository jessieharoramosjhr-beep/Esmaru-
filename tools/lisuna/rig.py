"""Rig the three T-pose meshes. Run from repo root with numpy and Pillow."""
import json, struct, io, math
from pathlib import Path
import numpy as np
from PIL import Image
src=Path('docs/concepts/lisuna/Lisuna.glb').read_bytes()
size=struct.unpack_from('<I',src,12)[0]
g=json.loads(src[20:20+size])
raw=src[28+size:]
blob=bytearray()
def append(data):
    start=len(blob)
    blob.extend(data)
    blob.extend(bytes(-len(blob)%4))
    return dict(buffer=0,byteOffset=start,byteLength=len(data))
for i,v in enumerate(g['bufferViews']):
    start=v.get('byteOffset',0)
    data=raw[start:start+v['byteLength']]
    for im in g['images']:
        if im['bufferView']==i:
            buf=io.BytesIO()
            Image.open(io.BytesIO(data)).convert('RGB').save(buf,'JPEG',quality=94)
            data=buf.getvalue()
            im['mimeType']='image/jpeg'
    g['bufferViews'][i]=append(data)
def store(array,kind,byte=False):
    data=np.array(array,dtype='u1' if byte else '<f4')
    g['bufferViews'].append(append(data.tobytes()))
    acc=dict(bufferView=len(g['bufferViews'])-1,componentType=5121 if byte else 5126,count=len(data),type=kind)
    if kind=='SCALAR':acc.update(min=[float(data.min())],max=[float(data.max())])
    g['accessors'].append(acc)
    return len(g['accessors'])-1
names=[]; origins=[]; nodes=g['nodes'];offset=len(nodes)
def bone(name,parent,p):
    delta=np.array(p)
    if parent:
        i=names.index(parent)
        nodes[offset+i].setdefault('children',[]).append(len(nodes))
        delta=delta-origins[i]
    names.append(name);origins.append(np.array(p))
    nodes.append(dict(name=name,translation=delta.tolist()))
bone('Hips',None,[0,.87,-.02])
bone('Spine','Hips',[0,1.015,0])
bone('Chest','Spine',[0,1.16,0])
bone('Neck','Chest',[0,1.394,-.025])
bone('Head','Neck',[0,1.47,-.015])
bone('Waves','Head',[0,1.45,-.13])
for side,s in [('L',1),('R',-1)]:
    bone('Arm'+side,'Chest',[s*.185,1.355,-.024])
    bone('Elbow'+side,'Arm'+side,[s*.438,1.355,-.034])
    bone('Hand'+side,'Elbow'+side,[s*.642,1.35,-.02])
    bone('Thigh'+side,'Hips',[s*.114,.843,-.018])
    bone('Knee'+side,'Thigh'+side,[s*.13,.46,-.034])
    bone('Foot'+side,'Knee'+side,[s*.146,.097,-.044])
    bone('Toe'+side,'Foot'+side,[s*.15,.04,.065])
g['scenes'][0]['nodes'].append(offset)
ib=np.tile(np.eye(4),(len(names),1,1));ib[:,3,:3]=-np.array(origins)
g['skins']=[dict(name='Lisuna',skeleton=offset,joints=list(range(offset,len(nodes))),inverseBindMatrices=store(ib,'MAT4'))]
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)
for n in nodes[:offset]:
    n['skin']=0
    attr=g['meshes'][n['mesh']]['primitives'][0]['attributes']
    a=g['accessors'][attr['POSITION']]
    x,y,z=np.frombuffer(blob,'<f4',a['count']*3,g['bufferViews'][a['bufferView']]['byteOffset']).reshape(-1,3).T.copy()
    w=np.zeros((len(x),len(names)))
    def put(name,val):w[:,names.index(name)]=val
    if n['mesh']==2:
        wave=1-smooth(1.21,1.53,y)
        put('Head',1-wave);put('Waves',wave)
    else:
        cloth=n['mesh']==1
        arm=smooth(.153,.241,abs(x))*smooth(1.24,1.34,y)
        leg=1-smooth(.76,.935,y)
        torso=1-arm-leg
        spine=smooth(.92,1.1,y); chest=smooth(1.09,1.23,y)
        neck=smooth(1.38,1.45,y); head=smooth(1.442,1.48,y)
        put('Hips',torso*(1-spine))
        put('Spine',torso*spine*(1-chest))
        put('Chest',torso*chest*(1-neck))
        put('Neck',torso*neck*(1-head));put('Head',torso*head)
        for side,s in [('L',1),('R',-1)]:
            f=arm*(s*x>0);e=smooth(.39,.48,abs(x));h=smooth(.61,.675,abs(x))
            put('Arm'+side,f*(1-e));put('Elbow'+side,f*(e-h));put('Hand'+side,f*h)
            f=leg*(smooth(-.082,.082,s*x) if cloth else (s*x>=0))
            k=1-smooth(.398,.524,y);foot=1-smooth(.065,.143,y);toe=smooth(.04,.115,z)
            put('Thigh'+side,f*(1-k));put('Knee'+side,f*(k-foot))
            put('Foot'+side,f*foot*(1-toe));put('Toe'+side,f*foot*toe)
    j=np.argsort(-w,axis=1)[:,:4];v=np.take_along_axis(w,j,axis=1)
    assert np.allclose(v.sum(1),1,atol=.001)
    attr.update(JOINTS_0=store(j,'VEC4',True),WEIGHTS_0=store(v/v.sum(1)[:,None],'VEC4'))
    if n['mesh']==0:
        # Landmarks in the original Balanced Form space, before the .88 scene scale.
        u=x/.88; h=y/.88; r=abs(u)
        mask=smooth(.025,.048,z)
        def spot(cx,cy,sx,sy):
            return mask*np.exp(-((r-cx)/sx)**2-((h-cy)/sy)**2)
        eye=spot(.033,1.777,.019,.009)
        brow=spot(.033,1.796,.025,.009)
        lip=spot(.024,1.711,.013,.012)
        jaw=mask*(1-smooth(1.699,1.717,h))*smooth(1.638,1.675,h)*np.exp(-(r/.054)**4)
        mesh=g['meshes'][0]
        mesh['extras']={'targetNames':[]}
        mesh['weights']=[]
        prim=mesh['primitives'][0]
        prim['targets']=[]
        def morph(name,dx,dy,dz):
            delta=np.stack(np.broadcast_arrays(dx,dy,dz),axis=1).astype('<f4')*.88
            ix=np.flatnonzero(np.max(abs(delta),axis=1)>.000015).astype('<u2')
            assert len(ix)>0
            data=delta[ix]
            i=len(g['bufferViews'])
            g['bufferViews'].extend([append(ix.tobytes()),append(data.tobytes())])
            sparse=dict(count=len(ix),indices=dict(bufferView=i,componentType=5123),values=dict(bufferView=i+1))
            prim['targets'].append(dict(POSITION=len(g['accessors'])))
            g['accessors'].append(dict(componentType=5126,count=len(x),type='VEC3',sparse=sparse,
                min=np.minimum(data.min(0),0).tolist(),max=np.maximum(data.max(0),0).tolist()))
            mesh['weights'].append(0)
            mesh['extras']['targetNames'].append(name)
        for side,sign in [('Left',1),('Right',-1)]:
            half=(u*sign>0)
            morph('eyeBlink'+side,0,-.81*(h-1.775)*eye*half,.0015*eye*half)
            morph('browUp'+side,0,.007*brow*half,.001*brow*half)
            morph('mouthSmile'+side,sign*.004*lip*half,.006*lip*half,.002*lip*half)
        morph('browKnit',-np.sign(u)*.003*brow,-.005*brow,.002*brow)
        morph('jawOpen',0,-.013*jaw,-.003*jaw)
        purse=spot(0,1.71,.026,.014)
        morph('mouthPucker',-u*.32*purse,0,.006*purse)
        morph('mouthFrown',0,-.006*lip,.0004*lip)
        cheek=spot(.044,1.753,.021,.013)
        morph('cheekRaise',0,.004*cheek,.003*cheek)
        morph('eyeWide',0,.005*spot(.032,1.784,.018,.006),0)
def quat(x=0,y=0,z=0):
    a,b,c=np.cos(np.array([x,y,z])/2);u,v,w=np.sin(np.array([x,y,z])/2)
    return [u*b*c-a*v*w,a*v*c+u*b*w,a*b*w-u*v*c,a*b*c+u*v*w]
g['animations']=[]
for run,duration in [(False,4.8),(True,.68)]:
    clip=dict(name='Retreat' if run else 'Watch',channels=[],samplers=[])
    frames=np.linspace(0,2*math.pi,33)
    clock=store(np.linspace(0,duration,len(frames)),'SCALAR')
    def track(name,fn,path='rotation'):
        clip['channels'].append(dict(sampler=len(clip['samplers']),target=dict(node=offset+names.index(name),path=path)))
        clip['samplers'].append(dict(input=clock,output=store([fn(t) for t in frames],'VEC3' if path=='translation' else 'VEC4'),interpolation='LINEAR'))
    sin=math.sin;cos=math.cos
    track('Hips',lambda t:[0,.87+(-.056+.026*cos(2*t) if run else .003*sin(t)),-.02],'translation')
    track('Spine',lambda t:quat(.19 if run else .04+.018*sin(t),.105*sin(t) if run else .07))
    track('Head',lambda t:quat(-.09 if run else .035*cos(t),-.09*sin(t) if run else .27*sin(t),.04))
    track('Waves',lambda t:quat(.28+.1*cos(2*t) if run else .02,-.15*sin(t),.07*sin(t)))
    for side,s in [('L',1),('R',-1)]:
        track('Arm'+side,lambda t:quat(.48*s*sin(t) if run else .035*cos(t),0,-s*1.31))
        track('Elbow'+side,lambda t:quat(0,-s*(1.05 if run else .22+.05*sin(t))))
        track('Hand'+side,lambda t:quat(-s*.74,0,-s*.08))
        track('Thigh'+side,lambda t:quat(-.54*s*sin(t)-.18 if run else -.05,0,-s*.052))
        track('Knee'+side,lambda t:quat(.26+.89*max(0,s*cos(t)) if run else .09))
        track('Foot'+side,lambda t:quat(-.12 if run else -.04))
    g['animations'].append(clip)
g['buffers'][0]['byteLength']=len(blob)
js=json.dumps(g,separators=(',',':')).encode()
js+=b' '*(-len(js)%4)
Path('game/models/lisuna/Lisuna-rig.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(blob),len(js),b'JSON')+js+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
