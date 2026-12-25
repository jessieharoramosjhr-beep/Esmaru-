from rend import *
import json,base64
S='/tmp/claude-0/s/205418869059/scratchpad/'; G=np.array([-1.,1,-1])
D=json.load(open(sys.argv[1]));V=np.frombuffer(base64.b64decode(D['B']),'<f4').reshape(-1,3)*G;V=V.astype(float);t=np.load(S+'work2/template-bare.npz',allow_pickle=True);I=t['bI0'];N=normals(V,I);O=np.array(D['O'][:26],float)*G
W,H=560,1000;ims=[];sc=1/ (1.72/1177)*.8;c=np.array([0,.81,0])
for y in (0,np.pi/2,np.pi,.65):
    im,X=clay(V,I,N,y,c,sc,W,H,dist=6); d=ImageDraw.Draw(im); J=project(O,y,c,sc,W,H,6)
    [d.ellipse((a-3,b-3,a+3,b+3),outline=(80,255,80)) for a,b,_ in J]; ims.append(im)
o=sheet(ims,4)
r=Image.open(S+'team/mateo/ref/body.png').convert('RGB'); r=r.resize((int(r.width*.8),int(r.height*.8)));O2=Image.new('RGB',(2240,1900))
fx=int(o.height/2+.81*sc); top=fx-int(1205*.8)
cx=[(251,390),(648,1200-0),(1045,1),(1465,1)]
for i,x0 in enumerate((251,648,1045,1465)):
    q=r.crop((int(x0*.8)-280,0,int(x0*.8)+280,r.height)); O2.paste(o.crop((i*560,0,i*560+560,1000)),(i*560,0)); O2.paste(q,(i*560,940))
O2.crop((0,0,2240,1900)).save(sys.argv[2],quality=90)
