"""Fit the supplied standalone hairpiece to the imported head; keep its normal map."""
import pathlib,struct,json,math,io
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parents[2];OUT=ROOT/'game/characters/don-alvaro';SRC=ROOT/'source/characters/don-alvaro/hairpiece.glb'
b=SRC.read_bytes();ln=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+ln]);start=20+ln+8
j=json.loads((OUT/'model.json').read_text());hh=j['dims']['headH']
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];size={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];n=struct.calcsize(fmt)*size;stride=v.get('byteStride',n);off=start+v.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from('<'+fmt*size,b,off+k*stride) for k in range(a['count'])]
q=g['meshes'][0]['primitives'][0];a=q['attributes'];P=read(a['POSITION']);N=read(a['NORMAL']);UV=read(a['TEXCOORD_0']);I=read(q['indices']);sx=.205/(max(p[0] for p in P)-min(p[0] for p in P));sy=.220/(max(p[1] for p in P)-min(p[1] for p in P));sz=.225/(max(p[2] for p in P)-min(p[2] for p in P));top=max(p[1] for p in P)
# Some generated vertices have zero normals; recover those from adjacent faces.
acc=[[0.,0.,0.] for p in P]
for k in range(0,len(I),3):
 ids=[I[k+t][0] for t in range(3)];va,vb,vc=[P[i] for i in ids];u=[vb[i]-va[i] for i in range(3)];v=[vc[i]-va[i] for i in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
 for i in ids:
  for j2 in range(3):acc[i][j2]+=n[j2]
N=[n if sum(x*x for x in n)>1e-12 else (acc[i] if sum(x*x for x in acc[i])>1e-20 else [0,1,0]) for i,n in enumerate(N)]
V=[]
fitted=[[-p[0]*sx,(p[1]-top)*sy+hh+.016,-p[2]*sz-.012] for p in P]
keep=[]
for k in range(0,len(I),3):
 ids=[I[k+t][0] for t in range(3)];c=[sum(fitted[i][a] for i in ids)/3 for a in range(3)]
 if abs(c[0])<.044 and c[1]<.157 and c[2]<-.060:continue
 keep.extend(I[k:k+3])
for (i,) in keep:
 p=P[i];n=N[i];local=[-p[0]*sx,(p[1]-top)*sy+hh+.016,-p[2]*sz-.012];nn=[-n[0]/sx,n[1]/sy,-n[2]/sz];l=math.sqrt(sum(x*x for x in nn));nn=[x/l for x in nn]
 V.extend(local*4+nn+[UV[i][0],1-UV[i][1]]+[2,2,2,2]+[1,0,0,0])
(OUT/'hair.bin').write_bytes(struct.pack('<'+'f'*len(V),*V));j['hairVertices']=len(V)//25;j['hairFit']={'width':.205,'height':.220,'depth':.225};(OUT/'model.json').write_text(json.dumps(j,separators=(',',':')))
mat=g['materials'][q.get('material',0)];pbr=mat['pbrMetallicRoughness']
for name,idx in [('albedo',pbr['baseColorTexture']['index']),('normal',mat['normalTexture']['index']),('roughness',pbr['metallicRoughnessTexture']['index'])]:
 im=g['images'][g['textures'][idx]['source']];v=g['bufferViews'][im['bufferView']];off=start+v.get('byteOffset',0);raw=b[off:off+v['byteLength']]
 Image.open(io.BytesIO(raw)).save(OUT/('hair-'+name+'.png'))
j['hairSource']='Don_Alvaro_Hair_2K.glb';j['hairMaterial']='supplied 2K albedo, normal and roughness';print('HAIR',j['hairVertices'],'vertices')

# Root cap follows the supplied bald scalp beneath the separate wig. It prevents
# pinholes at the roots while keeping the hairpiece's outer shape and normal map.
raw=(OUT/'mesh.bin').read_bytes();F=struct.unpack('<'+'f'*(len(raw)//4),raw);cap=[]
for off in range(0,len(F),75):
 tri=[list(F[off+k*25:off+(k+1)*25]) for k in range(3)]
 def scalp(v):
  x,y,z=v[:3];f=max(0,min(1,(.015-z)/.085));limit=.027*(1-f)+(.165-.060*min(1,abs(x)/.078)**1.5)*f
  return int(v[17])==2 and v[21]>.75 and y>limit
 if not all(scalp(v) for v in tri):continue
 for v in tri:
  p=[v[k]+v[12+k]*.0025 for k in range(3)];cap.extend(p*4+v[12:15]+[.5,.5]+[2,2,2,2]+[1,0,0,0])
(OUT/'scalp.bin').write_bytes(struct.pack('<'+'f'*len(cap),*cap));j['scalpVertices']=len(cap)//25;(OUT/'model.json').write_text(json.dumps(j,separators=(',',':')));print('SCALP',j['scalpVertices'])
