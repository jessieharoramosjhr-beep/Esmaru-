from rend import *
S='/tmp/claude-0/s/205418869059/scratchpad/'; G=np.array([-1.,1,-1])
z=np.load(sys.argv[1],allow_pickle=True);P,I,N=z['P'],z['I'],z['N'];O=z['O'].astype(float)
O=O[:26]*G
W,H=560,1100;ims=[]
for y in (0,np.pi/2,np.pi,.6):
    im,X=clay(P,I,N,y,np.array([0,.87,0]),590,W,H,dist=5); d=ImageDraw.Draw(im); J=project(O,y,np.array([0,.87,0]),590,W,H,5)
    [d.ellipse((a-3,b-3,a+3,b+3),outline=(80,255,80)) for a,b,_ in J]; ims.append(im)
o=sheet(ims,4)
r=Image.open(S+'team/mateo/ref/body.png').convert('RGB'); r=r.resize((int(r.width*1010/1190),int(r.height*1010/1190)))
O2=Image.new('RGB',(max(o.width,r.width),o.height+r.height));O2.paste(o,(0,0));O2.paste(r,(0,o.height));O2.save(sys.argv[2],quality=90);print(O2.size,'top',P[:,1].max(),'z',P[:,2].min(),P[:,2].max())
