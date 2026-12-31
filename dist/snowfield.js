import * as T from './three.module.js'
import {pass} from './film.js'
import {hazeGLSL,skyLightGLSL} from './daylight.js'
import {skogen,atLake,atDepot,folkrace} from './bana.js'
import {site,field,siteGLSL,lampSites,lampSitesGLSL,stops,doorways,station,countryGLSL} from './site.js'
import {noiseGLSL} from './snowtex.js'
import {shadeGLSL} from './daylight.js'
import {crushedStoneGLSL,gravelGLSL,rockColourGLSL,ploughGLSL,iceDepthGLSL,iceSheetGLSL,iceDetailGLSL,lakePowderGLSL,snowFaceGLSL} from './frost.js'
import {groundVertex} from './groundmesh.js'
import {trackGLSL} from './tracks.js'

// Photographed asphalt, ice and trampled snow share one pair of textures, so
// the ground stays within the sixteen samplers that phones guarantee. The
// last channel holds broken slabs from the plough, eight metres before they
// repeat. A third texture joins old wheel tracks with the pattern of the ice.
export function mixSurfaces(R,{snow,asphalt,ice,snowNormal,iceNormal},worn,lattice,coarse){
 const make=(w,h)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:4})
 const W=snow.image.width,H=snow.image.height,mixed=make(W,H),dents=make(W,H),traffic=atDepot?make(worn.image.width,worn.image.height):coarse?make(1024,1024):make(2048,2048)
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:snow},b:{value:asphalt},c:{value:ice},kind:{value:0}},
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUV;uniform sampler2D a,b,c;uniform int kind;${noiseGLSL}
  ${skogen?crushedStoneGLSL:atLake?iceSheetGLSL:''}
  // Blocks of packed snow, as the plough breaks them loose: flat faces that
  // lean every way, blunt edges, in every size and with powder in between.
  float blocks(vec2 u,int n,float fill){
   vec2 p=u*float(n),f=fract(p),at=vec2(0.);ivec2 i=ivec2(floor(p)),who=ivec2(0);float a=9.;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    ivec2 c=wrapped(i+ivec2(x,y),ivec2(n));
    vec2 d=f-vec2(float(x),float(y))-.5-(hash2(c)-.5)*.8,r=hash2(c+ivec2(91,37));float t=r.x*3.1416;
    d=vec2(cos(t)*d.x+sin(t)*d.y,cos(t)*d.y-sin(t)*d.x)/(vec2(.36,.27)+.20*r.y*vec2(.8,1.1));
    float e=mix(length(d),max(abs(d.x),abs(d.y))*1.05,.72);if(e<a){a=e;at=d;who=c;}
   }
   vec2 r=hash2(who+ivec2(-53,211)),lean=hash2(who+ivec2(401,-77))-.5;
   float side=clamp((1.-a)*3.2,0.,1.);
   return step(1.-fill,r.x)*side*(2.-side)*max(.12,.52+.42*r.y+dot(at,lean)*.95);
  }
  float rubble(vec2 u){
   u+=.0052*vec2(noise(u*37.,ivec2(37))-.5,noise(u*37.+.4,ivec2(37))-.5);
   float big=blocks(u,13,.50),mid=blocks(u+.37,29,.56),small=blocks(u+.71,67,.60),crumb=blocks(u+.13,151,.55);
   return clamp(.06+.27*fbm(u*7.,ivec2(7),5)+.46*big+.21*mid*(1.-.45*step(.1,big))+.085*small+.034*crumb,0.,1.);
  }
  void main(){
   vec4 x=texture2D(a,vUV),y=texture2D(b,vUV);
   gl_FragColor=kind==0?vec4(x.g,${skogen?'aggregate(vUV).a':'y.g'},texture2D(c,vUV).g,rubble(vUV)):
    kind==1?vec4(x.xy,y.xy):vec4(${skogen?'aggregate(vUV).rgb':atLake?'sheet(vUV)':'x.rgb'},y.r);
  }`})
 pass(R,m,mixed)
 Object.assign(m.uniforms.a,{value:snowNormal});m.uniforms.b.value=iceNormal;m.uniforms.kind.value=1;pass(R,m,dents)
 m.uniforms.a.value=worn;m.uniforms.b.value=lattice;m.uniforms.kind.value=2;pass(R,m,traffic)
 m.dispose()
 return {mixed:mixed.texture,dents:dents.texture,traffic:traffic.texture}
}

// Shared by the ground, the snow on roofs and everything else that is white.
export const snowGLSL=`
uint shuffle(uint n){n^=n>>16;n*=2654435769u;n^=n>>15;n*=2246822519u;return n^(n>>13);}
vec4 dice(ivec2 i,uint salt){
 uint n=shuffle(uint(i.x)*73856093u^uint(i.y)*19349663u^salt),m=shuffle(n+17u);
 return vec4(uvec4(n&1023u,(n>>10)&1023u,m&1023u,(m>>10)&1023u))/1023.;
}
// Single crystals that mirror a light. The cells grow with the distance, so
// there is always about one per pixel, and each one has its own tilt.
float glint(vec2 p,vec3 h,float pixel){
 float level=log2(max(pixel*1.25,.0032)/.0032),k=floor(level),sum=0.;
 for(int i=0;i<2;i++){
  float size=.0032*exp2(k+float(i)),share=i==0?1.-(level-k):level-k;
  vec2 g=p/size;ivec2 c=ivec2(floor(g));vec4 r=dice(c,uint(int(k)+i)*7919u);
  vec2 o=g-vec2(c)-.5-(r.xy-.5)*.55;
  vec3 face=normalize(vec3((r.z-.5)*1.5,1.,(r.w-.5)*1.5));
  sum+=share*(1.-smoothstep(.12,.42,length(o)))*smoothstep(.9945,.9992,dot(face,h))*(.35+1.5*r.x*r.x);
 }
 return sum;
}`

export const carLightGLSL=`
// alive: which lamps still work, front right and left, rear right and left.
uniform vec2 pos,dir;uniform float mainBeam,rv,br,flash;uniform vec4 flame,alive,bonfire;
uniform vec3 lampFront,rearBulbs[8],indicatorRGB;${atLake?'uniform vec3 lie;':''}
const vec3 ruby=vec3(1.,.026,.009),ivory=vec3(1.,.839,.629);
// Something large that burns out in the field. Below zero it is a lantern,
// which only reaches the snow close by.
vec3 blaze(vec3 w,vec3 n){
 if(bonfire.w==0.)return vec3(0.);
 vec3 d=bonfire.xyz-w;float q=dot(d,d);
 return vec3(2.5,1.06,.17)*abs(bonfire.w)*(.30+.70*max(0.,dot(n,d)*inversesqrt(q+.01)))/(1.+q*(bonfire.w<0.?1.4:.045));
}
// The two headlamps have a flat cut-off with a kick to the right, a wide
// carpet close to the car and a narrow core that carries further out.
vec3 headlamps(vec3 w,vec3 n,float soft,float day){
 vec2 q=w.xz-pos,left=vec2(dir.y,-dir.x);float ahead=dot(q,dir)+lampFront.z,side=dot(q,left);
 // Nothing is lit behind the car or far out to the sides.
 if(ahead<.05||ahead>95.||abs(side)>lampFront.x+ahead*1.7)return vec3(0.);
 // Seen from far away the two lamps are one.
 float drop=w.y-lampFront.y${atLake?'-lie.z-dot(q,lie.xy)':''},sum=0.,apart=ahead>30.?0.:lampFront.x;
 for(int i=0;i<2;i++){
  if(i==1&&apart==0.){sum*=alive.x+alive.y;break;}
  float works=apart==0.?1.:i==0?alive.x:alive.y;if(works==0.)continue;
  float s=side-(i==0?-apart:apart),d2=ahead*ahead+s*s+drop*drop,d=sqrt(d2);
  float u=s/ahead,v=drop/ahead;
  float edge=-.011+.030*max(0.,-u)*step(u,0.);
  float lo=(v+.075)/.12,hi=(v+.022)/.04;
  float carpet=exp(-u*u*3.1)*(1.-smoothstep(edge-.03,edge+.018,v))*exp(-(lo*lo)*.7);
  float core=exp(-u*u*46.)*(1.-smoothstep(edge-.012,edge+.012,v))*exp(-(hi*hi));
  float high=mainBeam>0.?mainBeam*(exp(-u*u*15.-v*v*200.)*7.6+exp(-u*u*130.-v*v*720.)*19.):0.;
  vec3 l=vec3(-dir.x*ahead-left.x*s,-drop,-dir.y*ahead-left.y*s)/d;
  float facing=max(0.,(dot(n,l)+soft)/(1.+soft));
  // The high beam is gathered more tightly, so it also keeps its strength longer.
  sum+=works*((carpet*1.35+core*4.6)/(1.8+d2*.052)+high/(1.8+d2*.040))*facing;
 }
 return vec3(1.,.83,.60)*sum*smoothstep(.05,1.3,ahead)*(1.-.8*day)*2.6;
}
// A rounded pool close to each bulb. Behind a car on full lock, the
// outer lamp can still catch the cloud that the inner one cannot see.
float poolAt(vec3 bulb,vec3 w,vec3 n){
 vec3 l=bulb-w;float d2=dot(l,l),back=dot(dir,l.xz);
 float facing=max(0.,.39+.72*dot(n,l)*inversesqrt(d2+.04));
 float skirt=smoothstep(-.21,.26,back);
 return facing*skirt/((.20+d2)*(1.+.32*d2));
}
vec3 taillamps(vec3 w,vec3 n,float day){
 vec2 q=w.xz-pos;float behind=-dot(q,dir);
 if(behind<1.6||behind>11.8||dot(q,q)>144.)return vec3(0.);
 float red=.084*(alive.w*poolAt(rearBulbs[0],w,n)+alive.z*poolAt(rearBulbs[1],w,n));
 if(br>0.)red+=.54*br*(alive.w*poolAt(rearBulbs[2],w,n)+alive.z*poolAt(rearBulbs[3],w,n));
 vec3 c=ruby*red;
 if(rv>0.)c+=ivory*.73*rv*(alive.w*poolAt(rearBulbs[4],w,n)+alive.z*poolAt(rearBulbs[5],w,n));
 if(flash!=0.)c+=indicatorRGB*.42*abs(flash)*(flash<0.?alive.w:alive.z)*poolAt(flash<0.?rearBulbs[6]:rearBulbs[7],w,n);
 return c*(1.-.84*day);
}`

// The small lamps are easily lost to the low-resolution mirror and its
// mip chain. Resolve only their bright centres analytically, on ice.
// In the reflection plane the projected ray passes under the lamp when
// along * view.y == lampHeight * length(view.xz). The footprint therefore
// stretches toward a low camera and shortens when looking down.
const iceLampGLSL=`
float iceImage(vec3 bulb,vec3 w,vec2 axis,vec2 elevation,vec2 slope,float grit){
 vec3 d=w-bulb;
 float along=dot(d.xz,axis),across=dot(d.xz,vec2(-axis.y,axis.x));
 float behind=-dot(d.xz,dir);
 float height=max(.04,-d.y);
 float blur=(.025+.118*grit)*(.68+abs(along));
 float miss=along*elevation.y-height*elevation.x;
 vec2 r=(vec2(across,miss)+slope*(.32+.46*abs(along)))/vec2(.078+blur,.085+2.1*blur);
 float q=dot(r,r);
 float lit=smoothstep(-.04,.23,behind)*smoothstep(.0,.26,height);
 return lit/((1.+q)*(1.+q*.31)*(1.+.21*along*along));
}
vec3 iceLamps(vec3 w,vec3 eye,vec3 n,float grit){
 float horizontal=length(eye.xz);
 vec2 axis=eye.xz/max(horizontal,.001),el=vec2(horizontal,max(.0,eye.y));
 float facing=smoothstep(.03,.61,-dot(axis,dir));
 vec2 slope=vec2(dot(n.xz,vec2(-axis.y,axis.x)),dot(n.xz,axis));
 float red=.21*(alive.w*iceImage(rearBulbs[0],w,axis,el,slope,grit)+alive.z*iceImage(rearBulbs[1],w,axis,el,slope,grit));
 if(br>0.)red+=1.17*br*(alive.w*iceImage(rearBulbs[2],w,axis,el,slope,grit)+alive.z*iceImage(rearBulbs[3],w,axis,el,slope,grit));
 vec3 c=ruby*red;
 if(rv>0.)c+=ivory*.92*rv*(alive.w*iceImage(rearBulbs[4],w,axis,el,slope,grit)+alive.z*iceImage(rearBulbs[5],w,axis,el,slope,grit));
 if(flash!=0.)c+=indicatorRGB*.81*abs(flash)*(flash<0.?alive.w:alive.z)*iceImage(flash<0.?rearBulbs[6]:rearBulbs[7],w,axis,el,slope,grit);
 return c*facing*horizontal*(1.-.75*grit);
}`

// The snow is kept in squares of a quarter of a metre. A cubic spline through
// them gives round shapes, where straight lines would show every square.
export const splineGLSL=`
float smoothDepth(vec2 uv){
 vec2 n=FIELD*4.,t=uv*n-.5,i=floor(t),f=t-i,o=1.-f;
 vec2 w0=o*o*o/6.,w1=2./3.-f*f*(2.-f)*.5,w3=f*f*f/6.,g=w0+w1,a=(i-.5+w1/g)/n,b=(i+1.5+w3/(1.-g))/n;
 return mix(mix(texture2D(depthField,b).r,texture2D(depthField,vec2(a.x,b.y)).r,g.x),mix(texture2D(depthField,vec2(b.x,a.y)).r,texture2D(depthField,a).r,g.x),g.y);
}
// Its slope per metre.
vec2 smoothSlope(vec2 uv){
 vec2 n=FIELD*4.,t=uv*n-.5,i=floor(t),f=t-i,o=1.-f;
 vec2 w0=o*o*o/6.,w1=2./3.-f*f*(2.-f)*.5,w3=f*f*f/6.,g=w0+w1,a=(i-.5+w1/g)/n,b=(i+1.5+w3/(1.-g))/n;
 vec2 k=.5+f-f*f,c=(i-.5+(2.*f-1.5*f*f)/k)/n,d=(i+1.5+.5*f*f/k)/n;
 float x=mix(texture2D(depthField,vec2(d.x,b.y)).r-texture2D(depthField,vec2(c.x,b.y)).r,texture2D(depthField,vec2(d.x,a.y)).r-texture2D(depthField,vec2(c.x,a.y)).r,g.y);
 float y=mix(texture2D(depthField,vec2(b.x,d.y)).r-texture2D(depthField,vec2(b.x,c.y)).r,texture2D(depthField,vec2(a.x,d.y)).r-texture2D(depthField,vec2(a.x,c.y)).r,g.x);
 return vec2(x,y)*k*4.;
}`

// The relief of the lake holds whole hills. How much the plough and the frost
// have piled up on top of them is told by its last channel instead.
const lumpy=atLake?'smoothstep(0.,.5,land.w)':'min(1.,land.x*2.)',piled=atLake?'land.w*.3':'land.x'
const points=rows=>`vec2[${rows.length}](${rows.map(([x,z])=>`vec2(${x.toFixed(1)},${z.toFixed(1)})`).join()})`
// The lamps of the place as every shader sees them. One that is broken has no
// strength, see ruin.js.
export const lampField={value:lampSites.map(p=>new T.Vector4(...p))}
// On the large lake most of the ground lies beyond the fine map of the snow.
const wide=field.round,beyond=p=>`smoothstep(${field.w/2-56}.,${field.w/2-20}.,max(abs(${p}.x-cameraPosition.x),abs(${p}.y-cameraPosition.z)))`
export function snowfield({coarse,climate,light,yard,textures,field,relief,plan,tracks,car,centre,grid,reflection,mirrorView,shade,extra}){
 const uniforms={...climate,...light.uniforms,...shade?.uniforms,...car,...extra,
  depthField:{value:field},relief:{value:relief},planMap:{value:plan.map},kindMap:{value:plan.kind},centre:{value:centre},
  lampSites:lampField,
  yardMap:{value:yard.map.texture},sunMask:{value:yard.sunMap.texture},
  mixed:{value:null},dents:{value:null},traffic:{value:null},driftMap:{value:textures.drift},grainMap:{value:textures.grain},
  trackMap:{value:tracks.texture},trackInfo:{value:tracks.info},reflection:{value:reflection},mirrorView:{value:mirrorView}}
 const material=new T.ShaderMaterial({uniforms,defines:{...coarse?{COARSE:1}:{},TRAFFIC_LOD:coarse?'4.6':'5.6',SHADE_TAPS:coarse?6:14,RUT_STEPS:coarse?5:9},
  vertexShader:`varying vec3 v,lean;uniform sampler2D depthField,relief,mixed${atDepot?'':',planMap'}${wide?',kindMap':''};${siteGLSL}${splineGLSL}${groundVertex(grid)}${lampSitesGLSL}${countryGLSL}
  void main(){
   vec3 g=latticePoint();float rough=max(0.,log2(g.y*3.));
   vec4 land=textureLod(relief,siteUV(g.xz),rough);
   float h=.714*(g.y<.6?smoothDepth(fieldUV(g.xz)):texture2D(depthField,fieldUV(g.xz)).r)+land.x;
   ${wide?`h=mix(h,.714*texture2D(kindMap,planUV(g.xz)).g+land.x,${beyond('g.xz')});`:''}
   ${atDepot?`if(land.w>.02&&g.y<1.1)h+=(textureLod(mixed,g.xz/8.,2.6+rough).a-.36)*.46*land.w*${lumpy};`:`
   // Only the edge of a ploughed surface carries the chunks. Off the
   // course deep snow is still soft and its silhouette should stay round.
   if(g.y<1.1){
    float mass=land.w*${lumpy};
    if(h-land.x>.024){
     float edge=textureLod(planMap,planUV(g.xz),0.).r;
     float lip=smoothstep(-1.08,-.24,edge)*(1.-smoothstep(.35,2.1,edge));
     // Render the chipped skyline and fragments below it on the same
     // lattice. Limit their relief to the thickness remaining after a tyre.
     mass=max(mass,lip*(.29*smoothstep(.024,.10,h-land.x)+.57*smoothstep(.11,.29,h-land.x)));
    }
    if(mass>.01){
     float hunk=textureLod(mixed,g.xz/8.,2.6+rough).a;
     h+=max(-.45*(h-land.x),(hunk-.29)*.41*mass);
    }
   }`}
   h+=country(g.xz);
   v=vec3(g.x,h,g.z);lean=lampLean(v).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`${shade?.declare??''}
varying vec3 v,lean;
uniform sampler2D depthField,relief,planMap,kindMap,traffic,yardMap,sunMask,mixed,dents,driftMap,grainMap,reflection;
uniform mat4 mirrorView;uniform vec2 carried;uniform vec3 carFoot,axlePoints,keyDir,keyTint,lampTint,shopTint,coldTint;
uniform float day,night,storm,cloudCover,skyGain,seconds,fogDensity,lampNear;
${wide?shadeGLSL:''}
${folkrace?`// The others in the race are always on their way, so the sun is stopped by two
// boxes for each: the body and the cabin. Its edge is as soft as it is long.
uniform vec4 rivalAt[5];
float boxShade(vec3 o,vec3 r,vec3 h){vec3 m=1./r,n=m*o,k=abs(m)*h;float a=max(max(-n.x-k.x,-n.y-k.y),-n.z-k.z),b=min(min(k.x-n.x,k.y-n.y),k.z-n.z);return b>0.?clamp((b-a)*2.6,0.,1.):0.;}
float othersShade(vec4 at,vec3 w){
 vec2 q=w.xz-at.xy;if(dot(q,q)>190.)return 1.;
 vec3 o=vec3(q.x*at.w-q.y*at.z,w.y,q.x*at.z+q.y*at.w),r=vec3(keyDir.x*at.w-keyDir.z*at.z,max(keyDir.y,.02),keyDir.x*at.z+keyDir.z*at.w);r+=vec3(lessThan(abs(r),vec3(.001)))*.001;
 return 1.-.97*max(boxShade(o-vec3(0.,.60,0.),r,vec3(.84,.30,2.10)),boxShade(o-vec3(0.,1.12,-.18),r,vec3(.68,.26,1.30)));
}
// What their lamps throw on the ground: a pool that widens ahead of each car
// and a red shine right behind it.
vec3 othersBeam(vec4 at,vec3 w,vec3 n){
 vec2 q=w.xz-at.xy;float far2=dot(q,q);if(far2>900.)return vec3(0.);
 float side=q.x*at.w-q.y*at.z,along=q.x*at.z+q.y*at.w,a=along-2.05,b=-along-2.05;vec3 sum=vec3(0.);
 if(a>0.){
  float wide=.62+.26*a,twin=max(exp(-pow((side-.55)/wide,2.)*2.2),exp(-pow((side+.55)/wide,2.)*2.2));
  vec3 to=normalize(vec3(at.x+2.*at.z,.65,at.y+2.*at.w)-w);
  sum=vec3(1.,.86,.66)*twin*smoothstep(.1,2.2,a)*exp(-a*.10)*(1.-smoothstep(20.,28.,a))*(.55+2.2*max(0.,dot(n,to)-to.y*.8));
 }
 if(b>0.)sum+=vec3(1.,.05,.02)*.15*exp(-b*1.7)*exp(-side*side*.9);
 return sum;
}`:''}
${siteGLSL}${countryGLSL}${coarse?'':splineGLSL}${hazeGLSL}${skyLightGLSL}${snowGLSL}${trackGLSL}${carLightGLSL}${iceLampGLSL}
${atLake?iceDepthGLSL:''}
const vec2 wind=vec2(.963,.27);
vec2 upwind(vec2 p){return vec2(dot(p,wind),dot(p,vec2(-wind.y,wind.x)));}
vec2 downwind(vec2 s){return vec2(s.x*wind.x-s.y*wind.y,s.x*wind.y+s.y*wind.x);}
// Cross-section of a lane: two bare wheel paths and slush between them.
float lane(float off,float mid){
 float r=abs(abs(off-mid)-.79);
 float lip=(r-.46)/.1;
 return .026*exp(-lip*lip)-.03*(1.-smoothstep(.16,.36,r));
}
${atLake?'':`// Metres to the nearest crack in the ice: where smooth noise crosses a level.
float fissure(vec2 p,float often,float level,float lod){
 float o=1.6/512.,n=textureLod(traffic,p*often,lod).a;
 vec2 g=vec2(textureLod(traffic,p*often+vec2(o,0.),lod).a,textureLod(traffic,p*often+vec2(0.,o),lod).a)-n;
 return abs(n-level)/max(length(g)*often/o,.0004);
}`}
void main(){
 vec2 p=v.xz;vec3 toEye=cameraPosition-v;float d=length(toEye);vec3 V=toEye/d;
 float fogWay=d*fogDensity,fog=1.-exp(-fogWay*fogWay);
 float pixel=max(length(dFdx(p)),length(dFdy(p))),narrow=min(length(dFdx(p)),length(dFdy(p)));
 float close=1.-smoothstep(.0025,.02,narrow),middle=1.-smoothstep(.02,.16,narrow);

 // ── Shape ──
 vec2 cell=.25/FIELD,at=fieldUV(p),plot=siteUV(p);
 vec4 plan=texture2D(planMap,planUV(p)),way=texture2D(kindMap,planUV(p));
${wide?` // The fine map only covers what is round the car. Further away a rough one
 // tells where the snow lies, in a channel that has no other use here.
 float past=${beyond('p')},roughly=.714*way.g;way.g=0.;
`:''} #ifdef COARSE
 const float fold=1.;
 #else
 float fold=smoothstep(.04,.09,narrow);
 #endif
 vec2 tilt=vec2(0.);
 if(fold>0.)tilt=1.428*fold*vec2(texture2D(depthField,at+vec2(cell.x,0.)).r-texture2D(depthField,at-vec2(cell.x,0.)).r,
  texture2D(depthField,at+vec2(0.,cell.y)).r-texture2D(depthField,at-vec2(0.,cell.y)).r);
 #ifndef COARSE
 if(fold<1.)tilt+=.714*(1.-fold)*smoothSlope(at);
 #endif
${wide?' tilt*=1.-past;\n':''} vec4 land=texture2D(relief,plot);tilt+=land.yz;
 // Beyond the map only the hills give the snow its shape.
 vec2 rim_=abs(p-vec2(${(site.x0+site.w/2).toFixed(1)},${(site.z0+site.h/2).toFixed(1)}))-vec2(${site.w/2}.,${site.h/2}.);float abroad=smoothstep(-7.,0.,max(rim_.x,rim_.y));
 if(abroad>0.){land.w*=1.-abroad;float e=country(p);tilt+=vec2(country(p+vec2(1.5,0.))-e,country(p+vec2(0.,1.5))-e)/1.5;}
 vec2 q=upwind(p);
 vec4 drift=texture2D(driftMap,q/12.);
 vec4 grain=texture2D(grainMap,mat2(.8,.6,-.6,.8)*p/.8);
 #ifdef COARSE
 vec4 cross_=drift;
 #else
 vec4 cross_=texture2D(driftMap,mat2(.36,.933,-.933,.36)*q/4.7+.31);
 #endif
 // Crumbs along every edge hide that the snow is kept in squares.
 vec2 crumb=at+((grain.xy-.5)*.34+(cross_.xy-.5)*.9)/FIELD;
 float depth=.714*${atLake?'iceDepth(crumb)':'texture2D(depthField,crumb).r'};${wide?'depth=mix(depth,roughly,past);':''}float low=depth+${piled};
 float bank=${atLake?'smoothstep(.12,.5,land.w)':'smoothstep(.03,.2,land.x)'},slabs=0.;
 ${atDepot?'':ploughGLSL}
 vec3 along_=dFdx(v),down_=dFdy(v);
 if(${atDepot?'land.w':'broken'}>.02){
  // Blocks that the plough has thrown up, with their own hard edges. On a
  // steep side the pattern is laid on from the side, or it would be stretched.
  vec3 up=normalize(vec3(-tilt.x,1.,-tilt.y)),share=up*up,g=vec3(0.);
  float thin=min(length(along_),length(down_)),e=.022+thin*.7,k=${atDepot?`.46*land.w*${lumpy}`:`max(.46*land.w*${lumpy},.144*ridge+.057*rubble)`}*(1.-smoothstep(.1,.5,thin));
  share*=share;share/=share.x+share.y+share.z;along_/=8.;down_/=8.;
  #define BLOCKS(at,ax,share_) if(share_>.04){float h=textureGrad(mixed,(at)/8.,along_.ax,down_.ax).a;slabs+=share_*h;g.ax+=share_*(vec2(textureGrad(mixed,(at+vec2(e,0.))/8.,along_.ax,down_.ax).a,textureGrad(mixed,(at+vec2(0.,e))/8.,along_.ax,down_.ax).a)-h)/e;}
  BLOCKS(p,xz,share.y)
  BLOCKS(v.zy+3.1,zy,share.x)
  BLOCKS(v.xy+5.3,xy,share.z)
  up=normalize(up-clamp(g*k,-1.5,1.5));tilt=-up.xz/max(.2,up.y);
  slabs*=min(1.,${atDepot?'land.w':'broken'}*1.4);
 }
 float lanes=max(way.r,way.g),inLot=(1.-smoothstep(-4.,-1.5,plan.x))*(1.-lanes);
${atDepot?` #ifndef COARSE
 {vec2 e=vec2(.07,0.);
 vec2 cut=vec2(dot(texture2D(traffic,(p+e)/128.+.5).rgb-texture2D(traffic,(p-e)/128.+.5).rgb,vec3(-.55,-.5,.6)),
  dot(texture2D(traffic,(p+e.yx)/128.+.5).rgb-texture2D(traffic,(p-e.yx)/128.+.5).rgb,vec3(-.55,-.5,.6)));
 tilt+=cut*.3*middle*(1.-bank)*inLot;}
 #endif

`:''}
 // ── What lies on the asphalt ──
 // Every edge is frayed, or the squares of the map would show through.
 vec2 jog=(grain.xy-.5)*.26+(cross_.xy-.5)*.95;
 // The plough scrapes in long streaks, along the shop or along the road.
 vec2 along=mix(p,plan.wz,step(.5,lanes))+jog*vec2(1.,.34);
 vec2 atPatch=(p+jog)/128.+.5/512.,atFine=p*.083,atWide=mat2(.8,-.6,.6,.8)*p*.0191+.3,atScrape=along*vec2(.0085,.21)+.13,atStreak=along*vec2(.021,.83)+.57;
 float n=.4,fine=0.,wide=.5,scraped=0.,streak=0.,pressed=0.;
 // None of it can be seen through a decimetre of snow.
 float shallow=1.-smoothstep(.07,.1,low);
 if(shallow>0.||lanes+way.b>.01){
  n=texture2D(traffic,atPatch).a;fine=texture2D(traffic,atFine).a-.5;wide=texture2D(traffic,atWide).a;
  ${atLake?'// No plough has scraped the open ice.\n  if(plan.x<1.2||way.a<.96)':''}{scraped=(texture2D(traffic,atScrape).a-.48)*shallow;streak=(texture2D(traffic,atStreak).a-.48)*shallow;}
  ${atDepot?`vec2 old=texture2D(traffic,p/128.+.5).rg*inLot;
  pressed=clamp(old.g*.9+old.r*.75,0.,1.)*(1.-.94*smoothstep(.02,.085,depth))*(1.-bank)*shallow;`:''}
 }
 float cover=n+fine*.10+(drift.b-.5)*.10+(cross_.b-.5)*.09+scraped*.42+streak*.20*middle;
 float s=smoothstep(.385,.44,cover)*.9+.1*smoothstep(.30,.385,cover);
 float soft=smoothstep(.006,.05,low+(drift.b-.5)*.012);
 s=max(s,soft);
 // Snow that has been driven on for a week, and what the plough has left.
 float packedSnow=clamp((1.-smoothstep(.012,.085,low))*.72+pressed*.5,0.,1.)*(1.-smoothstep(-.5,1.,plan.x));
 s*=1.-.62*pressed*(1.-soft*.7);
 // The lake: only snow that really lies there covers the ice.
 float frozen=smoothstep(.70,.96,way.a)*(1.-max(way.r,way.g))*(1.-abroad);
 ${atLake?lakePowderGLSL:'s=mix(s,soft*.94,frozen);'}
 packedSnow*=1.-.6*frozen;
 // Fields of bare asphalt, polished snow and clear ice, see footing.js. The
 // grain of the snow frays every edge.
 float field_=plan.y*(1.-abroad)*(1.-bank)*(1.-frozen)+(plan.y==0.?0.:(fine*.5+(cross_.b-.5)*.35+(n-.4)*.5)*.5*(1.-frozen));
 float bare=smoothstep(.64,.88,field_),clear_=smoothstep(.62,.86,-field_),glazed=smoothstep(.22,.5,-field_)*(1.-clear_);
 // Between the two the wheels have worn two tracks through the snow.
 float worn=smoothstep(.22,.55,field_)*(1.-bare);
 s*=1.-worn*(1.-.8*soft)*(.42+.5*smoothstep(.36,.62,wide*.6+fine*.6+streak*.8+.18));packedSnow=max(packedSnow,worn*.8);bare=max(bare,worn*.7);
 s*=(1.-bare*(.97-.5*soft))*(1.-clear_*(.98-.55*soft));
 s*=1.-glazed*(1.-soft)*(.30+.35*smoothstep(.45,.62,wide+fine*.5));packedSnow=max(packedSnow,glazed);
 float dirt=(1.-frozen)*land.w*.55*smoothstep(.2,.75,drift.b*.5+cross_.b*.5+fine*.5+(slabs-.3)*.5)+.24*packedSnow*smoothstep(.42,.75,wide+fine*.4);

 // ── Fresh tracks ──
 float reach=trackReach(p);vec4 cut=vec4(0.);float pattern=0.,dug=0.,sunIn=1.;
 vec4 slant=vec4(dFdx(p),dFdy(p));${atDepot?'':`
 // Only snow rises beside a rut. Bare gravel can move by a few millimetres
 // and a tyre on hard ice only scuffs the very top of the surface.
 float movable=smoothstep(.002,.041,low+.012*s*(1.-frozen));
 float bite=mix(${skogen?'.17':'.007'},1.,movable);`}
 if(reach>0.&&trackNear(p,narrow)){
  // The sharp window close by, the wide one further off, and both between.
  float far_=smoothstep(.80,.95,trackRim(p,0)),room=min(.10,.024+depth*.5),near=1.-smoothstep(.012,.03,narrow);
  vec3 lift=vec3(-room,.056+.05*soft,.009*s)${atDepot?'':'*bite'};vec2 g=p;
  int which=far_<.5?0:1;float level=trackLevel(which,narrow);
  if(near>0.){
   // The bottom of a rut lies lower than the snow beside it. Follow the line
   // of sight down until it meets the snow.
   vec2 dive=V.xz/max(.24,V.y);float h=.05,dh=(.05+room)/float(RUT_STEPS),over=0.,before=0.;
   for(int i=0;i<=RUT_STEPS;i++){over=h-dot(trackLod(p+dive*h,which,level).rgb,lift);if(over<=0.)break;before=over;h-=dh;}
   if(over<0.)h+=dh*over/min(-.0001,over-before);
   g=p+dive*h*near;
  }
  for(int k=0;k<2;k++){
   float share=k==0?1.-far_:far_;if(share<=0.)continue;
   float e=max(trackInfo[k].z*${coarse?'.0010':'.00049'},narrow*.8);
   vec4 here=trackAt(g,k,slant);
   vec3 r=trackAt(g+vec2(e,0.),k,slant).rgb-here.rgb,b=trackAt(g+vec2(0.,e),k,slant).rgb-here.rgb;
   cut+=here*share;
   tilt+=share*reach*clamp(vec2(dot(r,lift),dot(b,lift))/e,-1.9,1.9)*(1.-smoothstep(.02,.11,narrow));
  }
  // Lower than what surrounds it: less sky. Higher: a little more.
  float own=dot(cut.rgb,lift);
  dug=clamp((dot(trackLod(g,which,level+3.5).rgb,lift)-own)/(.022+.4*room),-1.,1.)*reach*(1.-smoothstep(.03,.12,narrow));
  // The edge of a rut throws a shadow into it when the sun is low.
  float across=length(keyDir.xz);
  if(near>0.&&keyTint.g>.05&&across>.5){
   float above_=0.;
   for(int i=1;i<4;i++){float t=.021*float(i*i);above_=max(above_,dot(trackLod(g+keyDir.xz/across*t,which,level).rgb,lift)-own-keyDir.y/across*t);}
   sunIn=1.-near*reach*smoothstep(.001,.012,above_);
  }
  cut*=reach;pattern=cut.b;${atDepot?'':`
  cut.g*=mix(${skogen?'.33':'.04'},1.,movable);`}
  // Thin loose snow is pressed away. Hard-packed snow only gets a print.
  s=mix(s*(1.-cut.r*(1.-soft)*mix(.84,.34,packedSnow)*(1.-.5*pattern)),1.,smoothstep(.12,.7,cut.g)*.9);
  s=max(s,cut.r*pattern*.5*step(.02,cut.r)${atDepot?'':'*movable'});packedSnow=mix(packedSnow,1.,cut.r*.85);
  // What the tyre has dug up is fresher and whiter than what lies around it.
  float turned=smoothstep(.04,.32,cut.g)*(1.-cut.r);packedSnow*=1.-.9*turned;dirt*=1.-.8*turned;
 }
 float loose=smoothstep(.1,.8,cut.g);

 // ── Roads, bays and the filling station ──
 float off=abs(plan.z),half_=way.a*15.94,slab=0.,paint=0.,wetness=0.;
 ${skogen?'float rutCentre=.13*sin(plan.w*.071+1.7)+.09*sin(plan.w*.19);':''}
 float trail=way.b*(1.-smoothstep(-.2,.6,plan.x));
 if(lanes>.01){
  float outer=half_*.54,mid=${skogen?'sign(plan.z)*rutCentre;':`way.g>way.r?(off<outer?half_*.335:half_*.755):half_*.5;
  mid+=.13*sin(plan.w*.071+sign(plan.z)*1.7)+.09*sin(plan.w*.19);`}
  float r=abs(abs(off-mid)-.79),reach_=1.-smoothstep(half_-1.1,half_-.3,off),isle=way.g*(1.-smoothstep(1.,1.5,off));
  float path=lanes*reach_*(1.-isle)*(1.-smoothstep(.15,.36+pixel*.5,r+fine*.12+(cross_.b-.5)*.14${skogen?"+.25*streak+.17*scraped":""}))*(1.-soft*.85);
  // The gradient of the plan points away from the middle of the road.
  float wall=(lane(off+.03,mid)-lane(off-.03,mid))/.06*lanes*reach_*(1.-soft)*(1.-smoothstep(.05,.25,narrow));
  if(abs(wall)>.002)tilt+=wall*clamp(vec2(texture2D(planMap,planUV(p+vec2(.5,0.))).z-texture2D(planMap,planUV(p-vec2(.5,0.))).z,
   texture2D(planMap,planUV(p+vec2(0.,.5))).z-texture2D(planMap,planUV(p-vec2(0.,.5))).z)*sign(plan.z),-1.,1.);
  s=mix(s,max(s*.85,smoothstep(.2,.75,drift.b*.6+cross_.b*.35+fine*.5+.12)),lanes);
  s=max(s,isle);s*=1.-path*.96;
  packedSnow=max(packedSnow,lanes*reach_*(1.-isle));
  dirt=max(dirt,lanes*reach_*(.3+.35*drift.b)*exp(-r*1.4));
  wetness=max(wetness,path*.8);
  float dash=way.g>way.r?max(step(off,half_)*step(mod(plan.w,12.),4.)*(1.-smoothstep(.055,.08+pixel*.5,abs(off-outer))),1.-smoothstep(.075,.1+pixel*.5,abs(off-half_+.42)))
   :max(step(mod(plan.w,9.),3.)*(1.-smoothstep(.05,.075+pixel*.5,off)),step(mod(plan.w,3.),1.)*(1.-smoothstep(.05,.075+pixel*.5,abs(off-half_+.35))));
  ${skogen?'':'paint=dash*lanes*.8;'}
 }
 if(trail>.01){
  // Snow that tractors and dog walkers have trodden into a track.
  float r=abs(abs(plan.z)-.74);
  packedSnow=max(packedSnow,trail*(.45+.4*(1.-smoothstep(.12,.34,r))));dirt=max(dirt,trail*.1*(1.-smoothstep(.1,.4,r)));${atLake?'\n  // Round the lake these are proper roads, with snow driven hard on them.\n  s=max(s,trail*.97);':''}
 }
 vec2 deck=abs(p-vec2(${station.x.toFixed(1)},${station.z.toFixed(1)}));
 if(deck.x<9.&&deck.y<15.){
  // Concrete slabs under the canopy, salted and wet.
  slab=1.-smoothstep(-.6,.5,max(deck.x-5.6,deck.y-10.9)+fine*1.4+(drift.b-.5)*.9);
  s*=1.-slab*(.72+.28*smoothstep(.35,.6,cover));
  wetness=max(wetness,slab*.55);
  vec2 joint=abs(fract((p-vec2(${station.x.toFixed(1)},${station.z.toFixed(1)}))/vec2(2.87,3.55)+.5)-.5)*vec2(2.87,3.55);
  paint=max(paint,slab*(1.-smoothstep(.05,.075+pixel,abs(deck.y-4.064)))*step(deck.x,5.2)*.8);
  slab*=1.-.6*(1.-smoothstep(.008,.02+pixel,min(joint.x,joint.y)));
 }
 // Bays in front of the shop and long ones for the artics.
 if(${atDepot?'':'false&&'}p.x>-73.&&p.x<74.&&p.y>-63.&&p.y<104.){
  float row=abs(mod(p.x+66.,16.)-8.),line=9.;
  if(p.y<(p.x<30.?-7.:-23.))line=min(max(abs(fract((p.y+62.)/2.6+.5)-.5)*2.6-.05,row-5.),row-.05);
  else if(p.y>72.&&p.y<101.)line=max(abs(fract(p.x/4.6+.5)-.5)*4.6-.06,abs(p.y-86.5)-13.);
  paint=max(paint,1.-smoothstep(-.008,.01+pixel*.7,line));
 }
 // Where people walk between the cars, the trolleys and the doors.
 float hut=9.,door=length(vec2(min(abs(p.x-(${doorways[0].toFixed(1)})),abs(p.x-(${doorways[1].toFixed(1)})))*.8,max(0.,p.y+71.)*.42));
 vec2 stops[${stops.length}]=${points(stops)};
 for(int i=0;i<${stops.length};i++)hut=min(hut,length(max(abs(p-stops[i])-vec2(2.1,.9),vec2(0.))));
 float trod=clamp(exp(-hut*.5)+(1.-smoothstep(2.,6.5,door)),0.,1.)*(1.-bank)*(1.-lanes);
 vec2 atBoot=mat2(.6,.8,-.8,.6)*p/2.2;vec4 boot=vec4(.5);
 if(middle>0.&&(s<.995||trod+packedSnow>.02))boot=texture2D(dents,atBoot);
 #ifndef COARSE
 boot.xy=mix(boot.xy,texture2D(dents,(mat2(-.28,.96,-.96,-.28)*p)/2.4+.37).xy,step(.5,wide));
 #endif
 tilt-=(boot.xy-.5)*(trod*1.35+.20*packedSnow*(1.-lanes*.6)*(1.-trod))*s*(1.-smoothstep(.012,.06,narrow));
 packedSnow=max(packedSnow,trod*.8);dirt=max(dirt,trod*(.12+.3*smoothstep(.4,.7,wide)));

 ${skogen?gravelGLSL:''}
 // ── Materials, in linear light ──
 // Only where the snow does not hide it.
 vec2 atStone=p/3.7,atChip=mat2(.8,.6,-.6,.8)*p/1.31,atVein=p/7.,atFilm=mat2(.312,.95,-.95,.312)*p/2.6;
 vec3 ice=vec3(0.);float white=0.,hoar=0.,rough=.9;
 ${atLake?'float polish=0.,scar=0.;':''}
 if(s<.995){
  ${skogen?rockColourGLSL:`float stone=.3,chip=.3;
  // Under the ice of the lake there is no road to be seen.
  if(frozen<1.){stone=texture2D(mixed,atStone).g;chip=texture2D(mixed,atChip).g;}
  vec3 road=mix(vec3(.047,.049,.054),vec3(.24,.245,.25),slab)*(.34+1.25*stone+1.1*chip*close+.35*chip);
  road=mix(road,vec3(.44,.45,.44)*(.55+.9*chip),paint*(.42+.5*smoothstep(.3,.55,stone+chip*.4))*.85);`}
  road*=1.-.35*wetness;
  float veins=texture2D(mixed,atVein).b,film=texture2D(mixed,atFilm).b;
  white=smoothstep(.41,.64,wide*.72+(n-.35)*.62+fine*.2+(veins-.3)*.5);
  white=clamp(white*.8+.42*smoothstep(.3,.85,veins)+.18*smoothstep(.3,.7,film)*middle,0.,1.)*(1.-wetness*.8)*(1.-cut.r*.7);
  // White ice is full of air, black ice shows the asphalt underneath.
  ice=mix(road*.8+vec3(.004,.007,.010),vec3(.33,.40,.46)*(.72+.5*veins),white*.72);
  if(frozen>.01){
   // Clear ice over dark water. White cracks reach down into it, so the deeper
   // parts of them move against the surface as one drives past.
   ${atLake?iceDetailGLSL:`vec2 dive=V.xz/max(.22,V.y),jag=(cross_.xy-.5)*.55+(grain.xy-.5)*.10;float fine_=max(0.,log2(pixel*.0068*512.));
   float a=fissure(p+jag,.0068,.46,fine_),b=fissure(p-dive*.11+jag,.0068,.46,fine_),c=fissure(p.yx*1.03+jag*.7+31.,.0151,.52,fine_+1.1);
   float line=1.-smoothstep(.006,.022+pixel*.8,a),deep=(1.-smoothstep(.01,.11+pixel,b))*.45,hair=(1.-smoothstep(.002,.010+pixel*.6,c))*.55;
   float cloud=smoothstep(.42,.74,wide*.7+veins*.35+(drift.b-.5)*.2),bubble=smoothstep(.72,.9,texture2D(mixed,p/1.9).b)*close;`}
   vec3 lake=mix(${atLake?'vec3(.0068,.0225,.0275),vec3(.034,.086,.096)':'vec3(.0065,.017,.024),vec3(.030,.066,.082)'},cloud)*(.8+.6*veins);${atLake?`
   // Flecks of crushed ice catch on the margins of a fissure and at
   // the foot of a drift. Let the thin branch lines fade below one pixel.
   hair*=min(1.,.017/max(pixel,.001));
   float lace=smoothstep(.002,.012,low)*(1.-smoothstep(.015,.040,low));
   float frost=(.57*rim+.43*lace)*(.24+.76*drift.a)*(.65+.7*grain.b);
   // The map's lateral coordinate follows the bends. Broken grooves run
   // with it, at two slight angles, only where the plough has been.
   float nick=0.;
   if(pixel<.08&&plan.x<-.8){
    vec2 cuts=abs(fract(plan.zz*vec2(3.23,5.87)+plan.ww*vec2(.041,-.027)+.15*cross_.xy)-.5)*vec2(.31,.17);
    nick=1.-smoothstep(.001,.007+.48*pixel,min(cuts.x,cuts.y));
    nick*=min(1.,.011/max(pixel,.001))*(1.-smoothstep(.035,.080,pixel));
    nick*=(1.-smoothstep(-2.,-.8,plan.x))*smoothstep(.26,.65,veins+.42*fine)*(1.-cut.r);
   }
   // plan.y is the footing under the car. Polished patches stay darker
   // and smoother than the surrounding ice, even on a cloudy day.
   polish=1.-smoothstep(-.23,-.025,plan.y);
   scar=clamp(nick+.6*frost+.4*rim,0.,1.);
   // White frost gathers below and around the clear running line.
   // The rim and its shadow separate as the angle of view changes.
   lake+=vec3(.049,.071,.077)*milky*(1.-.91*polish);
   lake*=1.-.24*polish-.42*faultShadow;
   lake+=vec3(.19,.28,.33)*(.36*nick+.57*frost);
   // The walls of the cracks and the pearls are inside the ice, so the
   // polish on top of them stays unbroken.
   lake=mix(lake,wall/max(.001,walled),walled*(.30+.62*life));
   lake+=vec3(.36,.47,.50)*pearls;
   cloud=cloud*(1.-.4*polish)+.85*nick+frost;`:''}
   lake+=vec3(.40,.50,.56)*clamp(line*min(1.,.05/max(pixel,.012))+deep*${atLake?'.22':'.55'}*vec3(.55,.85,1.)+hair*.5+bubble*.35,0.,1.)*.62;
   ice=mix(ice,lake,frozen);white=mix(white,cloud*.10+line*.3,frozen);
  }
  hoar=smoothstep(.55,.9,drift.b*.6+cross_.b*.5)*.38*(1.-wetness)*(1.-cut.r)*(1.-.75*frozen);
  // The ice that has just frozen is clear, and shows how black the ground is.
  ice=mix(ice,road*.42+vec3(.003,.006,.010)+vec3(.05,.07,.085)*smoothstep(.5,.9,veins),clear_*.85);white*=1.-.8*clear_;hoar*=1.-.85*clear_;
  // Dry asphalt, grey with salt and brown with sand.
  ${skogen?'vec3 dusty=road*(1.+.22*spread);':`vec3 dusty=road*1.5+vec3(.030,.030,.029)*(.4+1.2*wide)+vec3(.045,.036,.024)*smoothstep(.45,.75,drift.b*.5+cross_.b*.3+fine);`}
  ice=mix(ice,dusty,bare);hoar*=1.-bare;
  ice=mix(ice,vec3(.62,.67,.72),hoar);
  rough=clamp(.085+.44*white+.42*hoar+.12*(1.-middle)*white+.1*slab,.06,.9);
  ${skogen?'rough=mix(rough,clamp(.83-.24*trackWear-.23*pressedRock+.11*edgeRock-.14*wetBed,.28,.94),gravel);':''}
  ${atLake?`// A scuff diffuses the reflection. The tread leaves a faint pale
  // print in the ice, becoming a full white furrow only in drifted snow.
  float score=frozen*(1.-movable)*cut.r*(.29+.32*pattern);
  ice+=vec3(.027,.042,.054)*score*(.61+film);
  rough=clamp(rough+.19*score+frozen*(.16*(1.-polish)+.27*scar-.042*polish),.04,.92);`:''}
 }
 float grit=grain.a*close*smoothstep(.36,.62,wide+fine*.3)*packedSnow*(1.-loose);
 vec3 snow=mix(vec3(.83,.865,.905),vec3(.60,.635,.675),packedSnow*.72);
 snow*=.955+.09*(drift.b*.55+cross_.b*.45)+.08*(grain.b-.5)*close;
 // Photographed snow gives the packed parts their stains and small dents.
 if(middle>0.&&s>.002){float photo=texture2D(mixed,mat2(.866,.5,-.5,.866)*p/2.2).r*1.4;photo*=photo;snow*=mix(1.,photo,(.12+.36*packedSnow)*middle);}${atDepot?'':snowFaceGLSL}
 ${skogen?`
 // Thrown sand sticks to the bottom of the cut. The upper snow is clean.
 float splash=max(wallSnow,fragmentZone*smoothstep(.012,.061,depth))*(1.-smoothstep(.08,.38,strata+.21*(cross_.b-.5)));
 splash*=1.-.84*cut.r;
 float sandLine=smoothstep(.34,.75,.48*drift.b+.32*grain.b+.50*slabs);
 // The snowplough rolls a thin brown layer under the next fall.
 float seam=smoothstep(.12,.67,drift.b+.22*fine)*shelf;
 float stains=splash*(.29+.66*sandLine)+seam*.33;
 dirt=max(dirt,stains);
 snow*=1.-vec3(.068,.14,.205)*stains;
 grit=max(grit,(splash+.42*sweep+.39*fringe)*smoothstep(.49,.81,grain.b)*middle);`:''}
 // Glazed where tyres have spun, brown with sand where cars have turned.
 snow*=1.+(streak*.30+scraped*.36)*packedSnow*(.4+.6*middle);
 snow=mix(snow,vec3(.215,.19,.165),clamp(dirt,0.,.82)*.62);
 snow=mix(snow,snow*vec3(.80,.86,.93),max(glazed*.75,cut.r*.5*(1.-.45*pattern)));
 vec3 albedo=mix(ice,snow,s);
 albedo=mix(albedo,vec3(.13,.122,.115),grit*.7);

 // ── Fine relief ──
 float carved=mix(.32+.75*soft,.16,packedSnow*.75)*(1.-.85*cut.r)*middle;
 vec2 micro=downwind(drift.xy*2.-1.)/1.35*carved;
 #ifndef COARSE
 vec2 c2=cross_.xy*2.-1.;c2=vec2(c2.x*.36-c2.y*.933,c2.x*.933+c2.y*.36);
 micro+=downwind(c2)/1.35*carved*.8;
 #endif
 vec2 g2=(grain.xy*2.-1.)/.92;g2=vec2(g2.x*.8-g2.y*.6,g2.x*.6+g2.y*.8);
 micro+=g2*(.36+.34*soft-.2*packedSnow)*close;
 vec2 skin=(boot.zw-.5)*.5*middle+micro*.09+g2*.05*close*white;
 ${skogen?'skin=mix(skin,rockSlope+.18*g2*close,gravel);':''}
 ${atLake?`micro+=downwind((blown.rg-.5)*vec2(.36,1.05))*windSkin*frozen*(.31+.52*feather)*(1.-.86*ridge);
 skin*=1.-.56*frozen*polish*(1.-scar)*(1.-cut.r);`:''}
 vec2 slope=tilt+mix(skin,micro,s);
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y)),broad=normalize(vec3(-tilt.x,1.,-tilt.y));
 // Hollows see less of the sky, ridges a little more.
 float pit=clamp(1.-.5*(.5-drift.b)*carved-.4*max(0.,.34-slabs)*min(1.,land.w*3.)-.32*(.5-grain.b)*close*s-.30*cut.r*(1.-pattern*.5)*smoothstep(.0,.05,depth+.02)-dug*(dug>0.?.48:.30),.38,1.22);

 ${atDepot?'':`
 // Soft contact shadow under clods and on the apron just outside the
 // blade. Back off where the tyre has opened a channel through the lip.
 float apron=smoothstep(-1.35,-.53,plan.x)*(1.-smoothstep(-.36,.32,plan.x));
 pit*=1.-middle*(.24*crease+.19*apron*(1.-cut.r)*(1.-cap)+.11*rubble*(1.-ravel));
 // The light map cannot see the little blocks shed by the plough. Trace
 // a short step towards the sun only on the high frequency part of a bank.
 if(broken>.08&&middle>.12&&keyTint.g>.05&&keyDir.y>.01){
  vec2 stepTo=keyDir.xz*.107;
  float higher=textureGrad(mixed,(p+stepTo)/8.,slant.xy/8.,slant.zw/8.).a;
  float shadow=smoothstep(.002,.038,.16*(higher-slabs)-.107*keyDir.y);
  sunIn*=1.-.68*shadow*max(wallSnow,rubble*.52)*middle;
 }`}
 // ── Light ──
 vec4 fixed_=texture2D(yardMap,plot);fixed_.rgb*=fixed_.rgb*2.;fixed_=mix(fixed_,vec4(0.,0.,0.,.9),abroad);
 float open=fixed_.a*pit,sunlit=${wide?'yardShade(v+vec3(0.,.06,0.),vec3(0.,1.,0.))':'texture2D(sunMask,plot).r;sunlit*=sunlit'};sunlit=mix(sunlit,1.,abroad)*sunIn;
 ${folkrace?'if(keyTint.g>.01&&d<90.)for(int i=0;i<5;i++)sunlit*=othersShade(rivalAt[i],v);':''}
 vec3 sky=skyLight(N)*skyGain;
 vec3 L=sky*open+skyLight(vec3(0.,1.,0.))*skyGain*.13*(1.-fixed_.a);
 // Light goes a few millimetres into snow and comes out blue on the far side.
 vec3 bleed=vec3(.055,.10,.165)*s+.015;
 vec3 toKey=keyDir;float facing=dot(N,toKey);
 vec3 key=max(vec3(0.),(facing+bleed)/(1.+bleed))*smoothstep(-.06,.05,dot(broad,toKey)+.02);
 vec3 lampTo=normalize(lean);
 float lampFace=max(0.,(dot(N,lampTo)+.16*s+.02)/(lampTo.y+.16*s+.02));
 vec3 lamps=lampTint*fixed_.r*min(lampFace,2.6);
${atLake?' float shopFace=max(0.,(N.y+.4)/1.4);':` vec3 shopTo=normalize(vec3(0.,3.4,-max(1.2,p.y+73.4)));
 float shopFace=mix(1.,max(0.,(dot(N,shopTo)+.2)/(shopTo.y+.2)),1.-smoothstep(-56.,-45.,p.y));`}
 lamps+=shopTint*fixed_.g*min(shopFace,2.2)+coldTint*fixed_.b;

 // ── The car ──
 vec2 k=p-pos;float z=dot(dir,k),x=abs(dot(vec2(dir.y,-dir.x),k)),under=1.,seen=1.;
 if(dot(k,k)<110.){
  vec2 gapFromCar=vec2(x-carFoot.x,abs(z)-(z>0.?carFoot.y:carFoot.z));
  vec2 foot=gapFromCar+vec2(.066,.19);
  float sdf=length(max(foot,0.))+min(max(foot.x,foot.y),0.);
  vec2 contact=vec2(x-(z>0.?axlePoints.x:axlePoints.y),abs(z)-axlePoints.z);
  float tyre=length(contact*vec2(1.5,1.));
  // A wall 1.2 m high hides part of the sky, and light only seeps in below it.
  float gapTo=max(sdf,0.);under=sdf>0.?.5+.5*gapTo/sqrt(gapTo*gapTo+1.35):.5*exp(sdf*4.2);
  under=mix(under,1.,smoothstep(3.,6.5,sdf));under*=.25+.75*smoothstep(.09,.4,tyre);
  ${shade?`float gap=length(max(gapFromCar,vec2(0.)));
  if(night<1.||cloudCover<.9)sunlit*=castShade(sunMap,sunView,v,.0022+(.0024+.0052*cloudCover)*min(gap,5.));
  seen=1.-(1.-castShade(lampMap,lampView,v,.0032+.0052*min(gap,3.2)))*.94*lampNear;lamps*=seen;`:''}
  L*=under;lamps*=.25+.75*under;
 }
 // Rough snow throws much of a low beam back at the driver.
 vec3 beams=headlamps(v,N,.12+.20*s,day)*(1.+.7*s)+taillamps(v,N,day);
 if(flame.w>0.){vec3 e=v-flame.xyz;beams+=vec3(1.,.3,.05)*flame.w*1.3*exp(-dot(e,e)*3.4);}
 beams+=blaze(v,N)*(.4+.6*open);
 ${folkrace?'if(day<.98&&d<110.)for(int i=0;i<5;i++)beams+=othersBeam(rivalAt[i],v,N)*(1.-day)*1.25;':''}
 vec3 direct=keyTint*key*sunlit+lamps+beams;
 vec3 c=albedo*(L+direct);

 // ── Ice, meltwater and polished tracks mirror the yard ──
 float gloss=(1.-s)*(1.-.93*${skogen?'max(bare,gravel)':'bare'});
 ${skogen?'gloss=max(gloss,(1.-s)*gravel*trackWear*(.18+.13*cut.r));':''}
 gloss=max(gloss,glazed*.34*(1.-soft)*(1.-loose));rough=mix(rough,.42,glazed*s);
 #ifndef COARSE
 gloss=max(gloss,cut.r*.3*(1.-pattern)*packedSnow);
 #endif
 if(gloss>.01){
  vec4 mp=mirrorView*vec4(v.x,min(v.y,.04),v.z,1.);
  #ifdef COARSE
  // The picture can be a moment old. The car has moved on since then.
  mp-=mirrorView*vec4(carried.x,0.,carried.y,0.)*(1.-smoothstep(12.,40.,dot(k,k)));
  #endif
  vec2 st=mp.xy/max(mp.w,.001)*.5+.5;
  st+=vec2(-N.x,-N.z)*vec2(.05,.10)*(.4+rough);
  float level=.6+rough*5.4,lean=(.006+.055*rough)*(1.+wetness*.6);
  vec3 ref=textureLod(reflection,clamp(st,.002,.998),level).rgb;
  #ifndef COARSE
  // Rough ice draws every light out towards the viewer.
  ref=ref*.4+textureLod(reflection,clamp(st+vec2(0.,lean),.002,.998),level).rgb*.2+textureLod(reflection,clamp(st-vec2(0.,lean),.002,.998),level).rgb*.2
   +textureLod(reflection,clamp(st+vec2(0.,lean*2.3),.002,.998),level+.7).rgb*.1+textureLod(reflection,clamp(st-vec2(0.,lean*2.3),.002,.998),level+.7).rgb*.1;
  #endif
  float up=clamp(dot(V,broad),0.,1.),f=.022+(max(.9-rough*1.05,.05)-.022)*pow(1.-up,4.4);
  f*=gloss*(1.-.55*hoar)*(1.-.5*(1.-under));
  c=c*(1.-f)+min(vec3(14.),max(vec3(0.),ref))*f;
  if(z< -1.7&&z> -10.&&x<6.&&V.y>0.){
   // Cut the image into the existing crystal pattern and wheel ruts.
   // Stationary flecks in world space remain still while the car slides.
   float clear=gloss*(1.-.81*hoar)*under*(1.-.91*day);
   float shard=mix(.47,1.22,smoothstep(.22,.74,grain.b));
   c+=iceLamps(v,V,N,rough)*clear*shard;
  }
 }
 // Backlit snow glows, and crystals answer to the sun, the masts and the car.
 float against=pow(max(0.,dot(-V,toKey)),5.)*pow(1.-max(0.,V.y),3.);
 c+=keyTint*against*sunlit*s*.3;
 float dust=s*(1.-.6*packedSnow)*(1.-dirt)+.25*hoar*(1.-s);
 if(dust>.02&&d<30.){
  vec3 fleck=vec3(0.);
  if(sunlit*keyTint.g>.01)fleck+=keyTint*sunlit*glint(p,normalize(V+toKey+vec3(0.,.001,0.)),pixel)*5.5;
  if(fixed_.r*seen>.02)fleck+=lampTint*fixed_.r*seen*seen*glint(p+3.7,normalize(V+lampTo),pixel)*3.;
  float ahead=z+lampFront.z;
  if(ahead>0.&&ahead<26.&&beams.g>.01)fleck+=beams*glint(p+9.1,normalize(V+normalize(vec3(pos.x,.7${atLake?'+lie.z':''},pos.y)-v)),pixel)*9.;
  // Brake or reverse on granular snow. Use the closest active lens
  // for the half vector so the glints follow a turn on the correct side.
  if(z< -2.&&z> -6.&&x<3.&&(br+rv+abs(flash))>.01&&beams.r>.04){
   float side=dot(k,vec2(-dir.y,dir.x));
   int cell=flash*side>0.&&abs(flash)>max(br,rv)?6:rv>br?4:2;
   vec3 bulb=rearBulbs[cell+(side>0.?1:0)];
   vec3 toward=bulb-v;
   vec3 halfRay=V+toward*inversesqrt(.0001+dot(toward,toward));
   fleck+=beams*glint(p+2.7,halfRay*inversesqrt(.0001+dot(halfRay,halfRay)),pixel)*6.;
  }
  c+=min(fleck,vec3(6.))*dust*(1.-smoothstep(9.,30.,d));
 }

 if(fog>.002)c=mix(c,hazeAt(-toEye),fog);
 gl_FragColor=vec4(c,1.);
}`})
 return material
}
