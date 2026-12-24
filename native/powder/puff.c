// Snow dust in motion. A small wind tunnel: density and velocity on a grid,
// moved along with the flow (MacCormack), kept free of divergence and given
// back the small eddies that the grid takes away. Every fourth step becomes a
// picture. Each picture holds how much of the light comes through from six
// sides, so the game can light the cloud from any direction.
//   cc -O3 -march=native -ffast-math puff.c -o puff -lm && ./puff <variant> <out.raw>
// Output: frames × size × size × 7 bytes: right, left, up, down, front, back, cover.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#define N 128
#define M (N*N*N)
#define FRAMES 16
#define AT(x,y,z) ((x)+N*((y)+N*(z)))
typedef float F;
static F *u,*v,*w,*d,*a,*b,*c,*p,*q,*r,*s;
static F clampf(F x,F lo,F hi){return x<lo?lo:x>hi?hi:x;}
static unsigned hash(unsigned x){x^=x>>16;x*=0x45d9f3bu;x^=x>>16;x*=0x45d9f3bu;x^=x>>16;return x;}
static F lattice(int x,int y,int z,unsigned k){return (hash((unsigned)x*73856093u^(unsigned)y*19349663u^(unsigned)z*83492791u^k*2654435761u)&65535)/65535.f;}
static F noise(F x,F y,F z,unsigned k){
 int i=(int)floorf(x),j=(int)floorf(y),l=(int)floorf(z);F f=x-i,g=y-j,h=z-l;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);
 #define L(a_,b_,c_) lattice(i+a_,j+b_,l+c_,k)
 F e=(L(0,0,0)*(1-f)+L(1,0,0)*f)*(1-g)+(L(0,1,0)*(1-f)+L(1,1,0)*f)*g,o=(L(0,0,1)*(1-f)+L(1,0,1)*f)*(1-g)+(L(0,1,1)*(1-f)+L(1,1,1)*f)*g;
 return e*(1-h)+o*h;
}
static F fbm(F x,F y,F z,int n,unsigned k){F t=0,g=.5f,m=0;for(int i=0;i<n;i++){t+=g*noise(x,y,z,k+i);m+=g;x*=2.03f;y*=2.03f;z*=2.03f;g*=.5f;}return t/m;}
static inline F look(const F*restrict f,F x,F y,F z){
 x=clampf(x,.5f,N-1.5f);y=clampf(y,.5f,N-1.5f);z=clampf(z,.5f,N-1.5f);
 int i=(int)x,j=(int)y,k=(int)z;F e=x-i,g=y-j,h=z-k;const F*o=f+AT(i,j,k);
 F m=(o[0]*(1-e)+o[1]*e)*(1-g)+(o[N]*(1-e)+o[N+1]*e)*g;o+=N*N;
 return m*(1-h)+((o[0]*(1-e)+o[1]*e)*(1-g)+(o[N]*(1-e)+o[N+1]*e)*g)*h;
}
// Carry f along with the flow, there and back again, and take away the error.
static void carry(F*f,F keep){
 #define EACH for(int z=1;z<N-1;z++)for(int y=1;y<N-1;y++)for(int x=1;x<N-1;x++)
 memset(a,0,M*sizeof(F));memset(b,0,M*sizeof(F));
 EACH{int i=AT(x,y,z);a[i]=look(f,x-u[i],y-v[i],z-w[i]);}
 EACH{int i=AT(x,y,z);b[i]=look(a,x+u[i],y+v[i],z+w[i]);}
 EACH{
  int i=AT(x,y,z);F X=clampf(x-u[i],.5f,N-1.5f),Y=clampf(y-v[i],.5f,N-1.5f),Z=clampf(z-w[i],.5f,N-1.5f);const F*o=f+AT((int)X,(int)Y,(int)Z);
  F lo=o[0],hi=o[0];static const int at[7]={1,N,N+1,N*N,N*N+1,N*N+N,N*N+N+1};for(int k=0;k<7;k++){F t=o[at[k]];if(t<lo)lo=t;if(t>hi)hi=t;}
  c[i]=clampf(a[i]+.5f*(f[i]-b[i]),lo,hi)*keep;
 }
 EACH{int i=AT(x,y,z);f[i]=c[i];}
}
int main(int argc,char**argv){
 int kind=atoi(argv[1]);unsigned seed=11+kind*97;int jet=kind>=2;
 F**all[]={&u,&v,&w,&d,&a,&b,&c,&p,&q,&r,&s};for(int i=0;i<11;i++)*all[i]=calloc(M,sizeof(F));
 F mid=N*.5f;
 // Uneven air to begin with: the curl of a noise field has no divergence.
 F strength=jet?1.0f:2.5f,wide=jet?21.f:27.f;
 for(int k=0;k<3;k++){F*f=k==0?a:k==1?b:c;for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++)f[AT(x,y,z)]=fbm(x/wide,y/wide,z/wide,jet?4:3,seed+k*31);}
 EACH{int i=AT(x,y,z);F far=hypotf(hypotf(x-mid,y-mid),z-mid)/mid,g=strength*wide*(1-clampf(far,0,1));
  u[i]=g*.5f*((c[i+N]-c[i-N])-(b[i+N*N]-b[i-N*N]));v[i]=g*.5f*((a[i+N*N]-a[i-N*N])-(c[i+1]-c[i-1]));w[i]=g*.5f*((b[i+1]-b[i-1])-(a[i+N]-a[i-N]));}
 if(!jet)EACH{
  int i=AT(x,y,z);F X=(x-mid+9)/21.f,Y=(y-mid)/18.f,Z=(z-mid)/18.f,far=sqrtf(X*X+Y*Y+Z*Z)+.75f*(fbm(x/11.f,y/11.f,z/11.f,4,seed+5)-.5f);
  F in=clampf((1.f-far)*4.f,0,1);d[i]=in*(.55f+.9f*fbm(x/5.f,y/5.f,z/5.f,3,seed+9));u[i]+=in*1.15f;v[i]+=in*.25f;
 }
 FILE*out=fopen(argv[2],"wb");
 int steps=jet?72:68,shot=0;
 for(int t=0;t<steps;t++){
  if(jet&&t<26){
   // Four spouts that shiver, like snow from the blocks of a tyre.
   for(int k=0;k<4;k++){
    F on=.35f+1.1f*noise(t*.33f,k*3.7f,1,seed+40),up=.52f*(noise(t*.21f,k*5.1f,2,seed+41)-.34f),out_=.62f*(noise(t*.19f,k*7.3f,3,seed+42)-.5f),X=9,Y=mid-20+3.2f*(k-1.5f),Z=mid+5.f*(k-1.5f),fade=t<16?1:1-(t-16)/10.f;
    for(int z=(int)Z-6;z<=(int)Z+6;z++)for(int y=(int)Y-6;y<=(int)Y+6;y++)for(int x=2;x<17;x++){
     F e=(y-Y)*(y-Y)+(z-Z)*(z-Z);if(e>26)continue;int i=AT(x,y,z);F g=clampf(1.2f-e/22.f,0,1)*fade,speed=6.7f*(.6f+.55f*on);
     u[i]+=(speed-u[i])*g*.8f;v[i]+=(speed*up-v[i])*g*.8f;w[i]+=(speed*out_-w[i])*g*.8f;d[i]=fmaxf(d[i],g*on*1.25f);
    }
   }
  }
  // Neighbouring points must not drift apart into a chequered pattern.
  for(int k=0;k<3;k++){F*f=k==0?u:k==1?v:w;memcpy(a,f,M*sizeof(F));EACH{int i=AT(x,y,z);f[i]=.86f*a[i]+.14f/6*(a[i-1]+a[i+1]+a[i-N]+a[i+N]+a[i-N*N]+a[i+N*N]);}}
  // Eddies.
  EACH{int i=AT(x,y,z);a[i]=.5f*((w[i+N]-w[i-N])-(v[i+N*N]-v[i-N*N]));b[i]=.5f*((u[i+N*N]-u[i-N*N])-(w[i+1]-w[i-1]));c[i]=.5f*((v[i+1]-v[i-1])-(u[i+N]-u[i-N]));q[i]=sqrtf(a[i]*a[i]+b[i]*b[i]+c[i]*c[i]);}
  for(int z=2;z<N-2;z++)for(int y=2;y<N-2;y++)for(int x=2;x<N-2;x++){
   int i=AT(x,y,z);F X=q[i+1]-q[i-1],Y=q[i+N]-q[i-N],Z=q[i+N*N]-q[i-N*N],l=1.f/(sqrtf(X*X+Y*Y+Z*Z)+1e-5f),e=jet?.16f:.13f;X*=l*e;Y*=l*e;Z*=l*e;
   u[i]+=Y*c[i]-Z*b[i];v[i]+=Z*a[i]-X*c[i];w[i]+=X*b[i]-Y*a[i];}
  // A cloud of dust drags air into itself and swells, most of all when young.
  F swell=(jet?.010f:.075f)*expf(-t/(jet?22.f:15.f));
  EACH{int i=AT(x,y,z);r[i]=-.5f*(u[i+1]-u[i-1]+v[i+N]-v[i-N]+w[i+N*N]-w[i-N*N])+swell*fminf(1,d[i]);}
  for(int n=0;n<34;n++)for(int odd=0;odd<2;odd++)for(int z=1;z<N-1;z++)for(int y=1;y<N-1;y++)for(int x=1+((y+z+odd)&1);x<N-1;x+=2){
   int i=AT(x,y,z);p[i]+=1.78f*((r[i]+p[i-1]+p[i+1]+p[i-N]+p[i+N]+p[i-N*N]+p[i+N*N])/6.f-p[i]);}
  EACH{int i=AT(x,y,z);u[i]-=.5f*(p[i+1]-p[i-1]);v[i]-=.5f*(p[i+N]-p[i-N]);w[i]-=.5f*(p[i+N*N]-p[i-N*N]);}
  F slow=jet?.980f:.980f;
  memcpy(s,u,M*sizeof(F));memcpy(q,v,M*sizeof(F));memcpy(r,w,M*sizeof(F));
  carry(s,slow);carry(q,slow);carry(r,slow);carry(d,jet?.985f:.990f);
  memcpy(u,s,M*sizeof(F));memcpy(v,q,M*sizeof(F));memcpy(w,r,M*sizeof(F));
  int due=(int)((shot+1)*(steps/(float)FRAMES));if(t+1!=due)continue;
  // ---- The picture. Old dust breaks up into threads.
  F age=shot/(F)(FRAMES-1),bite=.03f+.62f*powf(age,1.5f),thick=(jet?.34f:.30f)*(1-.55f*age);
  for(int z=0;z<N;z++)for(int y=0;y<N;y++)for(int x=0;x<N;x++){
   int i=AT(x,y,z);F g=d[i];if(g>.004f){F e=fbm((x*.8f+y*.6f)/15.f+shot*.06f,(y*.8f-x*.6f+z*.3f)/15.f,(z*.95f-y*.3f)/15.f+shot*.08f,4,seed+70);g=fmaxf(0,g*(.35f+1.35f*e)-bite*(1.25f-1.5f*e)*.75f);F edge=fminf(fminf(fminf(x,N-1-x),fminf(y,N-1-y)),fminf(z,N-1-z));g*=clampf((edge-3)/9.f,0,1);}
   s[i]=g;
  }
  // Wipe out what is left of the grid, most of all in the thin old dust.
  for(int pass=0;pass<1+(shot>4)+(shot>8);pass++){memcpy(b,s,M*sizeof(F));EACH{int i=AT(x,y,z);s[i]=.5f*b[i]+.5f/6*(b[i-1]+b[i+1]+b[i-N]+b[i+N]+b[i-N*N]+b[i+N*N]);}}
  // Light finds its way round small lumps, so it meets a smoother cloud.
  memcpy(a,s,M*sizeof(F));for(int pass=0;pass<5;pass++){memcpy(b,a,M*sizeof(F));EACH{int i=AT(x,y,z);a[i]=(b[i]*2+b[i-1]+b[i+1]+b[i-N]+b[i+N]+b[i-N*N]+b[i+N*N])/8.f;}}
  F*through[6];for(int k=0;k<6;k++)through[k]=malloc(M*sizeof(F));
  F dim=thick*.95f;
  #define SUM(slot,OUTER,index) OUTER{F sum=0;for(int n=0;n<N;n++){int i=index;sum+=.6f*a[i]+.4f*s[i];F one=expf(-dim*sum),many=expf(-dim*.27f*sum);through[slot][i]=.60f*one+.40f*many;}}
  #define PLANE(g,h) for(int g=0;g<N;g++)for(int h=0;h<N;h++)
  SUM(0,PLANE(z,y),AT(N-1-n,y,z)) SUM(1,PLANE(z,y),AT(n,y,z)) SUM(2,PLANE(z,x),AT(x,N-1-n,z)) SUM(3,PLANE(z,x),AT(x,n,z)) SUM(4,PLANE(y,x),AT(x,y,N-1-n)) SUM(5,PLANE(y,x),AT(x,y,n))
  static F plane[7][N*N];
  for(int y=0;y<N;y++)for(int x=0;x<N;x++){
   F see=1,l[6]={0};for(int z=N-1;z>=0;z--){int i=AT(x,y,z);F g=s[i];if(g<=0)continue;F e=1-expf(-thick*g),o=see*e;for(int k=0;k<6;k++)l[k]+=o*through[k][i];see*=1-e;if(see<.004f)break;}
   for(int k=0;k<6;k++)plane[k][x+N*y]=l[k];plane[6][x+N*y]=1-see;
  }
  // Keep the part of the tunnel that the cloud fills. The light is weighted
  // with the cover, so that nothing dark creeps in from the empty air.
  F left=jet?3:14,low=jet?10:14,wide_=jet?112:100;
  for(int j=N-1;j>=0;j--)for(int i=0;i<N;i++){
   F X=clampf(left+(i+.5f)*wide_/N-.5f,0,N-1.01f),Y=clampf(low+(j+.5f)*wide_/N-.5f,0,N-1.01f);int x=(int)X,y=(int)Y;F e=X-x,g=Y-y,m[7];
   for(int k=0;k<7;k++){const F*o=plane[k]+x+N*y;m[k]=(o[0]*(1-e)+o[1]*e)*(1-g)+(o[N]*(1-e)+o[N+1]*e)*g;}
   int rim=i<j?i:j;if(N-1-i<rim)rim=N-1-i;if(N-1-j<rim)rim=N-1-j;F keep=clampf((rim-1)/5.f,0,1);
   unsigned char px[7];for(int k=0;k<6;k++)px[k]=(unsigned char)(255*clampf(m[6]>.004f?m[k]/m[6]:.7f,0,1)+.5f);px[6]=(unsigned char)(255*m[6]*keep+.5f);fwrite(px,1,7,out);
  }
  for(int k=0;k<6;k++)free(through[k]);
  F total=0,top=0;EACH{total+=d[AT(x,y,z)];top=fmaxf(top,fabsf(u[AT(x,y,z)]));}
  fprintf(stderr,"variant %d picture %d step %d mass %.0f fastest %.2f\n",kind,shot,t+1,total,top);shot++;
 }
 fclose(out);return 0;
}
