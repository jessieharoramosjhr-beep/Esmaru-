// local steps of the elastic body: every little tetrahedron is asked what turn (and what unchanged volume) it would like, and the wishes are summed at its corners
#include <cmath>
#include <cstring>
#include <algorithm>
typedef float T;
static inline void svd3(const double F[9], double U[9], double s[3], double V[9]){ // F row major; one-sided Jacobi on FtF
  double A[9]; for(int i=0;i<3;i++)for(int j=0;j<3;j++){A[i*3+j]=0;for(int k=0;k<3;k++)A[i*3+j]+=F[k*3+i]*F[k*3+j];}
  double Q[9]={1,0,0,0,1,0,0,0,1};
  for(int it=0;it<6;it++){for(int p=0;p<2;p++)for(int q=p+1;q<3;q++){double a=A[p*3+q];if(std::fabs(a)<1e-14)continue;double th=(A[q*4]-A[p*4])/(2*a),t=(th>=0?1:-1)/(std::fabs(th)+std::sqrt(th*th+1)),c=1/std::sqrt(t*t+1),sn=t*c;
    for(int k=0;k<3;k++){double x=A[k*3+p],y=A[k*3+q];A[k*3+p]=c*x-sn*y;A[k*3+q]=sn*x+c*y;}
    for(int k=0;k<3;k++){double x=A[p*3+k],y=A[q*3+k];A[p*3+k]=c*x-sn*y;A[q*3+k]=sn*x+c*y;}
    for(int k=0;k<3;k++){double x=Q[k*3+p],y=Q[k*3+q];Q[k*3+p]=c*x-sn*y;Q[k*3+q]=sn*x+c*y;}}}
  int o[3]={0,1,2};std::sort(o,o+3,[&](int a,int b){return A[a*4]>A[b*4];});
  for(int j=0;j<3;j++){s[j]=std::sqrt(std::max(A[o[j]*4],0.));for(int k=0;k<3;k++)V[k*3+j]=Q[k*3+o[j]];}
  double dv=V[0]*(V[4]*V[8]-V[5]*V[7])-V[1]*(V[3]*V[8]-V[5]*V[6])+V[2]*(V[3]*V[7]-V[4]*V[6]);if(dv<0)for(int k=0;k<3;k++)V[k*3+2]*=-1;
  double B[9];for(int i=0;i<3;i++)for(int j=0;j<3;j++){B[i*3+j]=0;for(int k=0;k<3;k++)B[i*3+j]+=F[i*3+k]*V[k*3+j];}
  // first two columns normalised, third their cross product: U a rotation, the last value carries the sign
  double n0=std::sqrt(B[0]*B[0]+B[3]*B[3]+B[6]*B[6]);if(n0<1e-9){memset(U,0,72);U[0]=U[4]=U[8]=1;return;}
  double a0=B[0]/n0,a1=B[3]/n0,a2=B[6]/n0;double d=B[1]*a0+B[4]*a1+B[7]*a2,b0=B[1]-d*a0,b1=B[4]-d*a1,b2=B[7]-d*a2;double n1=std::sqrt(b0*b0+b1*b1+b2*b2);
  if(n1<1e-9){ if(std::fabs(a0)<.7){b0=0;b1=-a2;b2=a1;}else{b0=a2;b1=0;b2=-a0;} n1=std::sqrt(b0*b0+b1*b1+b2*b2);} b0/=n1;b1/=n1;b2/=n1;
  U[0]=a0;U[3]=a1;U[6]=a2;U[1]=b0;U[4]=b1;U[7]=b2;U[2]=a1*b2-a2*b1;U[5]=a2*b0-a0*b2;U[8]=a0*b1-a1*b0;s[0]=n0;s[1]=B[1]*b0+B[4]*b1+B[7]*b2;s[2]=B[2]*U[2]+B[5]*U[5]+B[8]*U[8];
}
extern "C" void step(const double*x,const int*t,const double*Dm /*9 a tet, inverse*/,const double*wr,const double*wv,const double*fib /*4: direction, weight*/,const double*len,int m,double*b,double*J){
  for(int e=0;e<m;e++){const int*q=t+4*e;const double*D=Dm+9*e;double P[9],F[9];
    for(int k=0;k<3;k++)for(int c=0;c<3;c++)P[c*3+k]=x[3*q[k+1]+c]-x[3*q[0]+c];
    for(int i=0;i<3;i++)for(int j=0;j<3;j++)F[i*3+j]=P[i*3]*D[j]+P[i*3+1]*D[3+j]+P[i*3+2]*D[6+j];
    double U[9],s[3],V[9],M[9];svd3(F,U,s,V);double r[3]={1,1,1},v[3];
    // nearest with product one: s+d_i, d solved by Newton along the gradient of the product
    v[0]=std::max(s[0],.05);v[1]=std::max(s[1],.05);v[2]=std::max(s[2],.05);{double d0=0,d1=0,d2=0;for(int it=0;it<8;it++){double a=std::max(s[0],.05)+d0,bb=std::max(s[1],.05)+d1,c=std::max(s[2],.05)+d2,C=a*bb*c-1,g0=bb*c,g1=a*c,g2=a*bb,k=(g0*d0+g1*d1+g2*d2-C)/(g0*g0+g1*g1+g2*g2);d0=k*g0;d1=k*g1;d2=k*g2;}v[0]+=d0;v[1]+=d1;v[2]+=d2;for(int k=0;k<3;k++)v[k]=std::min(std::max(v[k],.15),4.);}
    if(J)J[e]=s[0]*s[1]*s[2];double c[3];for(int k=0;k<3;k++)c[k]=wr[e]*r[k]+wv[e]*v[k];
    for(int i=0;i<3;i++)for(int j=0;j<3;j++)M[i*3+j]=U[i*3]*c[0]*V[j*3]+U[i*3+1]*c[1]*V[j*3+1]+U[i*3+2]*c[2]*V[j*3+2];
    if(fib[4*e+3]>0){const double*a=fib+4*e;double g[3];for(int i=0;i<3;i++)g[i]=F[i*3]*a[0]+F[i*3+1]*a[1]+F[i*3+2]*a[2];double l=std::sqrt(g[0]*g[0]+g[1]*g[1]+g[2]*g[2])+1e-9,k=a[3]*len[e]/l;for(int i=0;i<3;i++)for(int j=0;j<3;j++)M[i*3+j]+=k*g[i]*a[j];}
    // b += M * Dm^T spread to the corners
    for(int k=0;k<3;k++){for(int c2=0;c2<3;c2++){double h=M[c2*3]*D[k*3]+M[c2*3+1]*D[k*3+1]+M[c2*3+2]*D[k*3+2];b[3*q[k+1]+c2]+=h;b[3*q[0]+c2]-=h;}}
  }
}
// all crossings of the lines along z (cell middles of an nx*ny board) with the triangles: count and up to K depths each
extern "C" void lines(const double*P,const int*T3,int m,int nx,int ny,double x0,double y0,double h,int K,int*n,double*z){
  for(int t=0;t<m;t++){const double*a=P+3*T3[3*t],*b=P+3*T3[3*t+1],*c=P+3*T3[3*t+2];double d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(std::fabs(d)<1e-16)continue;
    int i0=(int)std::ceil((std::min(a[0],std::min(b[0],c[0]))-x0)/h),i1=(int)std::floor((std::max(a[0],std::max(b[0],c[0]))-x0)/h),j0=(int)std::ceil((std::min(a[1],std::min(b[1],c[1]))-y0)/h),j1=(int)std::floor((std::max(a[1],std::max(b[1],c[1]))-y0)/h);
    i0=std::max(i0,0);j0=std::max(j0,0);i1=std::min(i1,nx-1);j1=std::min(j1,ny-1);
    for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++){double px=x0+i*h,py=y0+j*h,u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d,v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d,w=1-u-v;if(u<0||v<0||w<0)continue;int q=j*nx+i;if(n[q]<K)z[q*K+n[q]++]=u*a[2]+v*b[2]+w*c[2];}}
}
