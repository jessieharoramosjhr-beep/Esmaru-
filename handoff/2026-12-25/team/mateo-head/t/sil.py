import numpy as np; from PIL import Image
im=np.asarray(Image.open('../../mateo/ref/body.png').convert('RGB')).astype(int); print(im.shape, im[5,5], im[300,20], im[300,260])
m=(im.max(2)>62)&(im[...,0]-im[...,2]>14)
from scipy import ndimage as nd
m=nd.binary_opening(nd.binary_closing(m,iterations=2),iterations=2)
Image.fromarray((m*255).astype('u1')).save('sil.png')
def runs(r): d=np.diff(np.r_[0,r.astype(int),0]);return [(int(a),int(b)) for a,b in zip(np.where(d==1)[0],np.where(d==-1)[0]) if b-a>3]
for y in list(range(20,1215,30)):
    print(y,'F',runs(m[y,55:445]),'S',[(a+545,b+545) for a,b in runs(m[y,545:745])],'B',[(a+855,b+855) for a,b in runs(m[y,855:1235])])
np.save('sil.npy',m)
