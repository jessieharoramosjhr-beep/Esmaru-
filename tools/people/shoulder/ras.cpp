#include <math.h>
#include <string.h>
// z-buffer: P n*3 (x px, y px, z depth larger nearer), T m*3 int32; out id (int32,-1), b0,b1 float; z init -1e9
extern "C" void ras(const double*P,const int*T,int m,int W,int H,int*id,float*b0,float*b1,float*zb){
 for(int t=0;t<m;t++){const double*a=P+3*T[3*t],*b=P+3*T[3*t+1],*c=P+3*T[3*t+2];
  double d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(fabs(d)<1e-12)continue;
  int x0=(int)ceil(fmin(a[0],fmin(b[0],c[0]))-.5),x1=(int)floor(fmax(a[0],fmax(b[0],c[0]))-.5),y0=(int)ceil(fmin(a[1],fmin(b[1],c[1]))-.5),y1=(int)floor(fmax(a[1],fmax(b[1],c[1]))-.5);
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){double px=x+.5,py=y+.5;double u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d,v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d,w=1-u-v;
   if(u<-1e-9||v<-1e-9||w<-1e-9)continue;double z=u*a[2]+v*b[2]+w*c[2];int k=y*W+x;if(z>zb[k]){zb[k]=z;id[k]=t;b0[k]=u;b1[k]=v;}}}}
