# the body hook alone on a sparse sample of the skin, seen from the front (a fast look before the long build)
import sys, numpy as np; sys.dont_write_bytecode=True
R='/home/user/Esmaru-/tools/'; sys.path[:0]=[R+'people',R+'leads']; S='/tmp/claude-0/s/205418869059/scratchpad/'
from lisuna_skin import noise3, S as SM, raster, lin, srgb
import importlib; m=importlib.import_module('cast.mateo'); from PIL import Image
z=np.load(S+'work2/mateo.npz',allow_pickle=True); P0,I,UV,W_,nh=z['P'],z['I'],z['UV'],z['W'],int(z['nh']); O=z['O'].astype(float)*[-1,1,-1]; arm=W_[:,[3,4,5,6,18,19,20,21]].sum(1); T=I[(I>=nh).all(1)]; W=int(sys.argv[1])
im,mk=raster(UV,T,W,W,np.concatenate([P0,arm[:,None]],1)); P=im[mk][:,:3].astype(float); a=im[mk][:,3].astype(float)
import time; t=time.time(); c0=np.log(lin(np.array(m.SKIN['tone'])/255.)); col=np.tile(c0,(len(P),1)); col=m.body(col,P,a,O[4],O[19],noise3,SM); print(len(P),'s',round(time.time()-t,1)); C=np.zeros((W,W,3)); C[mk]=srgb(np.exp(col)); C=(C.clip(0,1)*255).astype('u1'); Image.fromarray(C).save('bodytry.png')
