"""crop.py in.jpg out.jpg x0 y0 x1 y1 [scale]  (fractions of the picture)"""
import sys
from PIL import Image
i,o=sys.argv[1:3]; a=[float(v) for v in sys.argv[3:7]]; s=float(sys.argv[7]) if len(sys.argv)>7 else 1
im=Image.open(i).convert('RGB'); w,h=im.size; im=im.crop((int(a[0]*w),int(a[1]*h),int(a[2]*w),int(a[3]*h))); im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS); im.save(o,quality=93); print(im.size)
