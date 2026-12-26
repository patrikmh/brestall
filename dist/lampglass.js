import {nearbyGLSL} from './nearby.js'
import {dentShift,shatterGLSL} from './occlusion.js'

// Lamps with something inside. Behind the glass is a dish with a mirror
// surface, cut off by the walls of the lamp, and a bulb where the dish gathers
// the light. The ribs pressed into the glass bend the view, so each of them
// shows its own strip of the dish. The dish mirrors the yard when the lamp is
// off and the filament when it is lit, and both move with the camera. A crash
// can break the glass, see damage.js. Then the bulb is dead as well.
export const lampVertex=`${dentShift}
varying vec2 coord;varying float broken;
varying vec3 eye,faceNormal,axis;
void main(){
 coord=uv;broken=1.-shift.w;axis=normalMatrix*vec3(0.,0.,1.);
 vec4 v=modelViewMatrix*vec4(position,1.);
 eye=-v.xyz;
 faceNormal=normalMatrix*normal;
 gl_Position=projectionMatrix*v;
}`
export const lampGLSL=nearbyGLSL+shatterGLSL+`
varying float broken;
struct Lamp{mat3 frame;vec2 size;};
struct Inside{vec3 mirror;float core,glow,near,wire,cap;};
// Four looks, spread so that no two share a row or a column.
const vec2 looks[4]=vec2[4](vec2(-.75,.25),vec2(-.25,-.75),vec2(.25,.75),vec2(.75,-.25));
// The three directions of the lamp, and its width and height in metres. N is
// where it faces. The rest is read from how the place on the glass changes
// between pixels, so it follows a lamp around a corner too.
Lamp lampAt(vec3 eye,vec3 N,vec2 uv){
 vec3 ex=-dFdx(eye),ey=-dFdy(eye);
 vec2 ux=dFdx(uv),uy=dFdy(uv);
 float det=ux.x*uy.y-ux.y*uy.x;
 det=abs(det)<1e-14?1e-14:det;
 vec3 a=(ex*uy.y-ey*ux.y)/det,b=(ey*ux.x-ex*uy.x)/det;
 a-=N*dot(N,a);b-=N*dot(N,b);
 vec3 x=normalize(a),y=cross(N,x);
 if(dot(y,b)<0.)y=-y;
 return Lamp(mat3(x,y,N),vec2(length(a),length(b)));
}
// How far a ray goes before it meets the dish. dish: radius at the glass, depth.
float toDish(vec3 o,vec3 d,vec2 dish){
 float f=dish.x*dish.x/dish.y,a=dot(d.xy,d.xy),b=2.*dot(o.xy,d.xy)-f*d.z;
 float c=min(dot(o.xy,o.xy)-f*(o.z+dish.y),-1e-7);
 return -2.*c/(b+sqrt(b*b-4.*a*c));
}
// at: metres from the bulb. walls: left, bottom, right, top, from the bulb.
// rib: place counted in ribs. bend: how far a rib bends the view at its edges.
Inside lookIn(Lamp l,vec3 V,vec2 at,vec4 walls,vec2 squeeze,vec2 dish,vec2 rib,vec2 bend,float blur){
 Inside r=Inside(vec3(0.),0.,0.,0.,0.,0.);
 float f=dish.x*dish.x/(4.*dish.y);
 vec3 view=-(V*l.frame),bulb=vec3(0.,0.,f-dish.y);
 vec2 slope=2.*fract(rib)-1.,wide=min(fwidth(rib),1.);
 // Where a pixel covers whole ribs the filament is smeared out between looks.
 float soft=.3*dish.y*length(wide*bend),wire=1.6e-5+soft*soft,core=3.2e-5+soft*soft;
 for(int i=0;i<4;i++){
  vec2 s=mod(slope+looks[i]*wide+1.,2.)-1.;
  vec3 d=normalize(vec3((view.xy+bend*s)*squeeze,min(view.z,-.06))),o=vec3(at,0.),g=bulb-o;
  float pass=length(g-d*max(0.,dot(g,d)));
  r.wire+=sqrt(1.6e-5/wire)*exp(-pass*pass/wire);
  r.glow+=.45*exp(-pass*42.);r.near+=exp(-pass*pass*1100.);
  r.cap+=1.-smoothstep(.0085,.0115+soft,pass);
  vec2 far=step(0.,d.xy),w=(mix(walls.xy,walls.zw,far)-o.xy)/(d.xy+(far*2.-1.)*1e-5);
  float t=toDish(o,d,dish),n=max(0.,min(w.x,w.y)),keep=1.;
  if(n<t){
   o+=d*n;if(w.x<w.y)d.x=-d.x;else d.y=-d.y;
   keep=.8;t=toDish(o,d,dish);
  }
  vec3 h=o+d*t,back=reflect(d,normalize(vec3(-h.xy,2.*f)));
  g=bulb-h;pass=length(g-back*max(0.,dot(g,back)));
  r.core+=keep*sqrt(3.2e-5/core)*exp(-pass*pass/core);
  r.glow+=keep*exp(-pass*34.);
  vec3 ray=l.frame*vec3(back.xy/squeeze,abs(back.z)+.03);
  r.mirror+=textureLod(nearby,(vec4(ray,0.)*viewMatrix).xyz,(nearbyInfo.y-1.)*blur).rgb*keep*(1.-.7*exp(-pass*pass*6000.));
 }
 r.mirror*=.25*nearbyInfo.z;r.core*=.25;r.glow*=.25;r.near*=.25;r.wire*=.25;r.cap*=.25;
 return r;
}
// The smooth outside of the glass mirrors the place where the car stands.
vec3 lampSkin(vec3 inside,vec3 V,vec3 N,float dirt){
 float f=1.-clamp(dot(N,V),0.,1.),g=f*f,share=(.055+.92*g*g*f)*(1.-.8*dirt);
 return inside*(1.-share)+nearbyMirror((vec4(reflect(-V,N),0.)*viewMatrix).xyz,.035)*share*1.35;
}
// One bulb in a bowl behind ribbed, clear glass. cell: the part of the glass in
// front of this bowl, as left, bottom, right and top. Every bowl is looked at
// in the same measure, whatever the size of the lamp.
vec3 reflectorLamp(Lamp l,vec3 V,vec2 uv,vec4 cell,bool circle,vec2 rib,vec2 bend,float watts,vec3 warm){
 vec2 squeeze=(circle?vec2(.098):vec2(.112,.085))/max(.5*l.size*(cell.zw-cell.xy),vec2(.008));
 vec2 at=(uv-.5*(cell.xy+cell.zw))*l.size*squeeze;
 Inside i=lookIn(l,V,at,circle?vec4(-9.,-9.,9.,9.):vec4(-.116,-.088,.116,.088),squeeze,circle?vec2(.1,.082):vec2(.142,.108),rib,bend,.42);
 // The end of the bulb is capped, so nobody looks straight at the filament.
 vec3 bowl=i.mirror*vec3(.80,.83,.86)*(1.-.78*i.cap)+vec3(.012,.013,.015)*i.cap;
 return bowl+watts*(warm*(.12+.95*i.glow)+vec3(1.,.87,.64)*(2.2*i.core+3.2*i.near))*(1.-.45*i.cap);
}
// A coloured lens with small cushions pressed into the back of it. The bulb may
// have a colour of its own behind clear glass.
vec3 pressedLens(Lamp l,vec3 V,vec2 uv,vec2 bulb,vec2 rib,vec3 tint,vec3 shine,float watts){
 vec2 far=max(bulb,1.-bulb)*l.size,squeeze=min(vec2(1.),vec2(.056)/max(far,vec2(1e-3)));
 float reach=clamp(1.12*max(far.x*squeeze.x,far.y*squeeze.y),.018,.066);
 vec2 k=l.size*squeeze;
 Inside i=lookIn(l,V,(uv-bulb)*k,vec4(-bulb*k,(1.-bulb)*k),squeeze,vec2(reach,reach*.84),rib,vec2(.46,.4),.5);
 // Red glass lets little but red through. Right in front of the bulb it is so
 // bright that it goes towards orange, and that spot shows from far away.
 vec3 hot=mix(shine,vec3(1.,.74,.42),.11+.31*smoothstep(.02,.2,shine.g));
 float spot=i.near*i.near;spot*=spot;
 return i.mirror*tint*mix(vec3(1.),.65*min(vec3(1.),shine/max(tint,vec3(.004))),i.cap)+watts*(shine*(.09+.6*i.glow+1.5*i.near)+hot*(1.4*i.core+2.8*i.wire+1.7*spot));
}
`
// The same lens as an ordinary material, for lamps of any shape. The cushions
// stand in rows across the car, and keep their size around a corner.
export function pressedGlass(m,around,day,guide=false){
 m.defines.USE_UV=''
 m.customProgramCacheKey=()=>guide?'pressed-glass-guide':'pressed-glass'
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,around().uniforms,{daytime:day,bulbTint:{value:m.emissive}})
  // A domed glass sits on a lamp that faces straight out. Only a lens that
  // goes round the corner of the car turns with its surface.
  shader.vertexShader=dentShift+'varying vec3 moulded,axis;varying float broken;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   broken=1.-shift.w;moulded=position-shift.xyz;axis=normalMatrix*vec3(normal.xy*pow(length(normal.xy)+1e-4,3.),normal.z);`)
  shader.fragmentShader='uniform float daytime;uniform vec3 bulbTint;varying vec3 moulded,axis;\n'+lampGLSL+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 look=normalize(vViewPosition),place=moulded;
   vec3 out_=normalize(axis);
   // By day the sky outshines the small bulbs, but not the strong ones.
   float strength=max(emissive.r,max(emissive.g,emissive.b));
   strength*=1.-.5*daytime*(1.-smoothstep(1.2,2.6,strength));
   if(broken>.5)strength=0.;
   float border=min(min(vUv.x,vUv.y)*1.,min(1.-vUv.x,1.-vUv.y));
   ${guide?`
   // Continuous light pipe. Suppress the individual diffuser facets when
   // they become smaller than the screen pixel at chase-camera distance.
   float across=2.*vUv.x-1.,phase=28.*vUv.y;
   float facets=cos(6.283185*phase)*(1.-smoothstep(.15,.55,fwidth(phase)));
   float band=exp(-2.2*across*across);
   outgoingLight=diffuse*(.055+.06*band)+strength*(bulbTint*(.24+.84*band)*(1.+.065*facets)
     +vec3(.18,.034,.012)*band*band);
   `:`
   Lamp lamp=lampAt(vViewPosition,dot(out_,normal)<0.?-out_:out_,vUv);
   vec2 rib=vec2(abs(place.x)+abs(place.z),place.y)/.0056;
   outgoingLight=pressedLens(lamp,look,vUv,vec2(.5),rib,diffuse,bulbTint,strength);
   `}
   outgoingLight*=.34+.66*smoothstep(.0,.06,border);
   outgoingLight=lampSkin(outgoingLight,look,normal,0.);
   if(broken>.5)outgoingLight=shatter(outgoingLight,vUv*vec2(4.7,3.4));
   #include <opaque_fragment>`)
 }
 return m
}
// Places on a lens in even steps, which the patterns in the glass need. flat:
// as seen from straight ahead. Otherwise measured along a lens that is bent.
export function lensPlaces(mesh,flat=true){
 const {position:p,uv}=mesh.geometry.attributes,grid=mesh.geometry.userData.grid
 if(flat||!grid){
  const low=[1/0,1/0],high=[-1/0,-1/0]
  for(let i=0;i<p.count;i++)for(const k of [0,1]){const v=p.getComponent(i,k);low[k]=Math.min(low[k],v);high[k]=Math.max(high[k],v)}
  for(let i=0;i<p.count;i++)uv.setXY(i,...[0,1].map(k=>(p.getComponent(i,k)-low[k])/(high[k]-low[k])))
  return mesh
 }
 const [rows,width]=grid,gap=(a,b)=>Math.hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b))
 const along=(n,m,at)=>Array.from({length:m},(_,j)=>{const l=[0];for(let i=1;i<n;i++)l.push(l[i-1]+gap(at(i-1,j),at(i,j)));return l.map(v=>v/l.at(-1))})
 const across=along(width,rows,(i,j)=>j*width+i),up=along(rows,width,(i,j)=>i*width+j)
 for(let j=0;j<rows;j++)for(let i=0;i<width;i++)uv.setXY(j*width+i,across[j][i],up[i][j])
 return mesh
}
