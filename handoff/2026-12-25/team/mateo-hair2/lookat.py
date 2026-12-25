import numpy as np, sys
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)/255; h=a.shape[0]//2; u=a[:h]; g=u[...,0:1]*u[...,2:3]+.12*(1-u[...,2:3]); Image.fromarray((np.repeat(g,3,2)*255).astype('u1')).resize((1600,800),Image.LANCZOS).save(sys.argv[2],quality=92)
