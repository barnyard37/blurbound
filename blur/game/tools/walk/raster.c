// a tiny triangle painter with a depth map. gcc -O3 -march=native -shared -fPIC -o raster.so raster.c -lm
#include <math.h>
#include <string.h>
void normals(int nv,const float*P,int nt,const int*T,float*N){
  memset(N,0,sizeof(float)*3*nv);
  for(int i=0;i<nt;i++){const int*t=T+3*i;const float*a=P+3*t[0],*b=P+3*t[1],*c=P+3*t[2];
    float ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    float x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(int k=0;k<3;k++){float*n=N+3*t[k];n[0]+=x;n[1]+=y;n[2]+=z;}}
  for(int i=0;i<nv;i++){float*n=N+3*i,l=sqrtf(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l>1e-9f){n[0]/=l;n[1]/=l;n[2]/=l;}else{n[2]=1;}}}
void draw(const float*S/*sx,sy,depth*/,const float*C,int nt,const int*T,int id,int W,int H,float*Z,float*O,int*I){
  for(int i=0;i<nt;i++){const int*t=T+3*i;const float*a=S+3*t[0],*b=S+3*t[1],*c=S+3*t[2];
    float ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(ar)<1e-7f)continue;
    float x0=fminf(a[0],fminf(b[0],c[0])),x1=fmaxf(a[0],fmaxf(b[0],c[0])),y0=fminf(a[1],fminf(b[1],c[1])),y1=fmaxf(a[1],fmaxf(b[1],c[1]));
    int X0=(int)ceilf(x0-.5f),X1=(int)floorf(x1-.5f),Y0=(int)ceilf(y0-.5f),Y1=(int)floorf(y1-.5f);
    if(X0<0)X0=0;if(Y0<0)Y0=0;if(X1>=W)X1=W-1;if(Y1>=H)Y1=H-1;float k=1.f/ar;
    const float*ca=C+3*t[0],*cb=C+3*t[1],*cc=C+3*t[2];
    for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;
      float w0=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))*k,w1=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))*k,w2=1-w0-w1;
      if(w0<-1e-4f||w1<-1e-4f||w2<-1e-4f)continue;
      float z=w0*a[2]+w1*b[2]+w2*c[2];int o=y*W+x;if(z<=Z[o])continue;
      Z[o]=z;I[o]=id;for(int q=0;q<3;q++)O[3*o+q]=w0*ca[q]+w1*cb[q]+w2*cc[q];}}}
