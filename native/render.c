// Bre'ställ: accelerated renderer for devices that lack WebGL2.
// Same camera, inverse-depth comparison and per-face lighting as
// the JS fallback in game.js. No fast-math: rounding or reordering barycentric arithmetic
// changes which sample wins a depth test along a panel seam.
typedef unsigned int u32;
typedef unsigned char u8;
typedef double f64;
#define abs __builtin_fabs
#define sqrt __builtin_sqrt
#define floor __builtin_floor
#define ceil __builtin_ceil
#define EX(name) __attribute__((export_name(#name)))
#define WIDTH 996
#define HEIGHT 700
static u32 width, height;
static u32 sky[1024*512];
static u32 rgba[WIDTH*HEIGHT];
static float depth[WIDTH*HEIGHT];
static double m[16], normal[9], eye[16];
static double shininess[HEIGHT];
static int skyrow[HEIGHT], skycol[WIDTH];
static int haveSky;

EX(buffers) u32 buffers(int i) {
 static void *ptr[]={rgba,depth,sky,m,normal,eye};
 return (u32)ptr[i];
}
static inline double min(double a,double b){return a<b?a:b;}
static inline double max(double a,double b){return a>b?a:b;}
static inline double sat(double x){return min(1,max(x,0));}
static inline u32 pack(double r,double g,double b){
 return 0xff000000|(u32)min(255,max(0,r))|((u32)min(255,max(0,g))<<8)|((u32)min(255,max(0,b))<<16);
}
EX(begin) void begin(u32 w,u32 h,double angle,int hasSky){
 width=w;height=h;haveSky=hasSky;
 for(int i=0;i<w;i++)skycol[i]=((int)(i*.52+840+angle*164))&1023;
 for(int r=0;r<h;r++){
  double q=sat((double)r/h*1.5-.33);
  shininess[r]=.17+.54*q*q*q*q;
  skyrow[r]=((int)(155+q*106))*1024;
 }
}
typedef struct {double x,y,z;} V3;
static V3 projected[65536];
static inline u32 lit(const float *n,double red,double green,double blue,int mat,double shine){
 double a=n[0],b=n[1],c=n[2];
 double x=normal[0]*a+normal[3]*b+normal[6]*c;
 double y=normal[1]*a+normal[4]*b+normal[7]*c;
 double z=normal[2]*a+normal[5]*b+normal[8]*c;
 double len=sqrt(x*x+y*y+z*z);
 if(len){
  double inv=1/len;x*=inv;y*=inv;z*=inv;
 }
 double k=mat==1?1:.69+y*.29-x*.15+z*.085;
 if(mat>=2&&shine){
  double dot=x*eye[8]+z*eye[10]+y*eye[9];
  k+=.02+.14*(1-abs(dot))-.17*max(0,y);
  if(shine==1)k-=.28;
 }
 return pack(red*k,green*k,blue*k+5);
}
EX(mesh) void mesh(const float *pos,const float *norm,const u32 *idx,int count,int size,double f,
                   double red,double green,double blue,int mat,double shine){
 const int w=width,h=height;
 for(int i=0;i<count;i++){
  const float *p=pos+3*i;
  double x=p[0],y=p[1],z=p[2];
  double q=-1/(m[2]*x+m[6]*y+m[10]*z+m[14]);
  projected[i]=(V3){w*.5+(m[0]*x+m[4]*y+m[8]*z+m[12])*f*q,
                     h*.5-(m[1]*x+m[5]*y+m[9]*z+m[13])*f*q,q};
 }
 for(int tri=0;tri<size;tri+=3){
  int i0=idx?idx[tri]:tri;
  V3 a=projected[i0],b=projected[idx?idx[tri+1]:tri+1],d=projected[idx?idx[tri+2]:tri+2];
  if(a.z<=0||b.z<=0||d.z<=0)continue;
  // At distance most triangles cover no pixel centre at all. Reject on
  // integer X and Y before doing the area test and reciprocal divisions.
  double x=a.x,y=a.y,z=a.z,u=b.x-x,j=d.x-x;
  double left=ceil(min(x,min(x+u,x+j))),right=max(x,max(x+u,x+j));
  if(right<left||right<0||left>=w)continue;
  double v=b.y-y,k=d.y-y;
  double top=ceil(min(y,min(y+v,y+k))),bottom=max(y,max(y+v,y+k));
  if(bottom<top||bottom<0||top>=h)continue;
  double det=u*k-v*j;
  if(abs(det)<.01)continue;
  left=max(0,left);right=min(w-1,right);
  top=max(0,top);bottom=min(h-1,bottom);
  u/=det;v/=det;j/=det;k/=det;
  u32 color=0;
  const int begin=(int)left,end=(int)right,last=(int)bottom;
  for(int r=(int)top;r<=last;r++){
   double l=(left-x)*k-(r-y)*j,t=(r-y)*u-(left-x)*v;
   for(int i=begin;i<=end;i++,l+=k,t-=v){
    if(l<0||t<0||l+t>1.00001)continue;
    int pixel=r*w+i;
    double q=z+(b.z-z)*l+(d.z-z)*t;
    if(q<=depth[pixel])continue;
    if(!color)color=lit(norm+i0*3,red,green,blue,mat,shine);
    depth[pixel]=(float)q;
    if(shine&&haveSky){
     double lum=shine*shininess[r]*(((sky[skyrow[r]+skycol[i]]>>16)&255)*.005);
     rgba[pixel]=pack((color&255)+lum*64,((color>>8)&255)+lum*86,((color>>16)&255)+lum*100);
    }else rgba[pixel]=color;
    if(mat==3){
     double high=eye[13]+(eye[1]*(i-w*.5)/f+eye[5]*(h*.5-r)/f-eye[9])/q;
     double panel=sat((high-.3)*2.1),edge=sat(1-abs(high-.853)*38);
     u32 b=rgba[pixel];
     double g=.62+.37*panel,light=17*edge+max(0,high-1.08)*61;
     rgba[pixel]=pack((b&255)*g+light,((b>>8)&255)*g+light,((b>>16)&255)*g+light*1.16);
    }
   }
  }
 }
}
