// Software-renderer ground pass. Units, operation order, and 64-bit arithmetic
// mirror software.js. Interleaved rows keep the job sizes alike at any pitch.
typedef unsigned char u8;
typedef unsigned int u32;
#define EX(name) __attribute__((export_name(#name)))
#define abs __builtin_fabs
#define sqrt __builtin_sqrt
#define floor __builtin_floor
__attribute__((import_module("math"),import_name("exp"))) double exponential(double);
__attribute__((import_module("math"),import_name("atan"))) double arctan(double);

static u32 terrain[1024*1024],sky[1024*512],out[996*350];
static u8 mask[512*512],field[768*928];
static double m[16],grain[91];
static int columns[996];
EX(buffer) u32 buffer(int n){
 static void *ptr[]={terrain,sky,mask,field,m,out};
 return (u32)ptr[n];
}
EX(init) void init(void){
 for(int i=0;i<91;i++)grain[i]=((double)i/91.-.5)*8.;
}
static inline double min(double a,double b){return a<b?a:b;}
static inline double max(double a,double b){return a>b?a:b;}
static inline double sat(double v){return min(1,max(0,v));}
static inline double lerp(double a,double b,double v){return a+(b-a)*v;}
static inline double jsround(double v){double f=floor(v);return f+(v-f>=.5);}
static inline u32 pack(double r,double g,double b){
 return 0xff000000|(u32)min(255,max(0,r))|((u32)min(255,max(0,g))<<8)|((u32)min(255,max(0,b))<<16);
}
static inline double snow(double x,double z){
 double u=x*4+384,v=z*4+320;
 if(!(u>=0&&u<767&&v>=0&&v<927))return 0;
 int i=(int)u,j=(int)v,k=j*768+i;
 return .0028*lerp(lerp(field[k],field[k+1],u-i),lerp(field[k+768],field[k+769],u-i),v-j);
}
EX(rows) void rows(int w,int h,int first,int stride,double ex,double ey,double ez,
  double f,double rot,double x,double z,double fx,double fz,double beam,int reverse,
  double brake,double day){
 if(w<1||w>996||h<1||h>700||stride<2||first<0||first>=stride)return;
 double light=1-.83*day,rearLight=brake*126+66;
 for(int i=0;i<w;i++)columns[i]=((int)(rot+arctan((i-w*.5)/f)*163))&1023;
 for(int row=first,k=0;row<h;row+=stride,k++){
  double v=(h*.5-row)/f,D=ey/(m[9]-m[5]*v);
  u32 *line=out+w*k;
  if(!(D>0&&D<=150)){
   double t=sat((double)row/h*2.7),r=.12+t*.3,g=.15+t*.36,b=.29+t*.4;
   int offset=(int)min(255,max(0,256-jsround(arctan(v*m[5]-m[9])*163)))*1024;
   for(int i=0;i<w;i++){
    u32 c=sky[offset+columns[i]];
    line[i]=pack(8+(c&255)*r,15+((c>>8)&255)*g,34+((c>>16)&255)*b);
   }
   continue;
  }
  double px=ex+D*(m[4]*v-m[8]-w*.5/f*m[0]),pz=ez+D*(m[6]*v-m[10]-w*.5/f*m[2]);
  double dx=m[0]*D/f,dz=m[2]*D/f;
  u32 random=row*937,step=1597+row;
  for(int i=0;i<w;i++,px+=dx,pz+=dz,random+=step){
   double a=px-x,b=pz-z,along=a*fx+b*fz,t=abs(a*fz-b*fx);
   double U=px-58*jsround(px/58),Q=abs(pz)-34,q=max(0,1-(U*U+Q*Q)/633);
   double l=q*q*q*light*1.22;
   double de=snow(px,pz),slope=de>.012?(de-snow(px-.203,pz-.245))*302:0;
   double s=1;
   if(de<1./24){
    double ix=px*4+512,iz=pz*4+512;
    int j=(int)ix,r=(int)iz,d0=(r&511)*512,d1=((r+1)&511)*512,A=j&511,B=(j+1)&511;
    double blend=lerp(lerp(mask[d0+A],mask[d0+B],ix-j),lerp(mask[d1+A],mask[d1+B],ix-j),iz-r);
    s=max(sat((blend-108)/28),de*24);
   }
   double g=(s*.59+.41)*107+min(de*117,17)-min(19,max(-19,slope*.69))+grain[random%91];
   if(abs(px-3*jsround(px/3))<.055&&abs(pz-16*jsround(pz/16))<5)g+=32*(1-.83*s);
   u32 sample=terrain[((int)((px+128)*186)&1023)+1024*((int)((pz+128)*186)&1023)];
   double ice=0;
   if(s<1){
    int iu=(int)floor(px*2.7-pz*1.27),iv=(int)floor(pz*2.7+px*1.27);
    double frost=sat((mask[(iv&511)*512+(iu&511)]-96)*.021);
    ice=(1-s)*(((int)((sample>>8)&255)-100)*(.59-.27*frost)+((int)((sample>>16)&255)-86)*.23+38*frost+14);
   }
   double powder=(int)(sample&255)-190;
   g+=s*powder*.49+ice*.79;
   if(D<28){
    int ridge=terrain[((int)(px*39+pz*13+8192)&1023)+1024*((int)(pz*347-px*97+65536)&1023)]&255;
    g+=sat(1-D/28)*(s*((ridge-184)*.24+sat((powder-28)*.12)*12)-slope*.11+((int)(sample>>24)-127)*.147);
   }
   if(pz>68){
    double sx=max(0,abs(px)-24),sz=max(0,pz-93),dist=abs(sqrt(sx*sx+sz*sz)-23);
    if(abs(abs(dist-3.1)-.79)<.255)g-=26;
    if(abs(px)<11&&abs(pz-129)<5.5)g+=33;
    if(pz>69){
     double u=abs(px)-51.53,vv=pz-88,pool=max(0,1-(u*u+vv*vv)/179);
     l=max(l,.89*pool*pool*pool);
    }
   }
   if(along>2&&along<76){
    if(along<25)g+=(68-along*2.5)*sat(1.9+along*.215-t)*min(1,along-2);
    if(beam)g+=beam*(129-along*1.69)*sat(1.3+along*.216-t)*sat((along-2)*.25);
   }
   double rear=0;
   if(t<3&&abs(along)<5){
    double shadow=sat((1.77-t)*.84)*sat((3.45-abs(along))*.78);
    g=max(-31,g-142*shadow);
    rear=rearLight*exponential(-((t-.76)*(t-.76)*3.54+(along+2.94)*(along+2.94)*.85));
   }
   if(reverse&&along< -2&&t<2.4-.2*along)g+=107*exponential((along+2)*.38)*sat(2.4-t-.2*along);
   line[i]=pack(43+g+116*l+rear,58+g+60*l,87+g+16*l);
  }
 }
}
