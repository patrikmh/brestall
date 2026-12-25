import * as T from './three.module.js'
import {pass} from './film.js'
import {hazeGLSL,skyLightGLSL} from './daylight.js'
import {siteGLSL,lampSites,lampSitesGLSL,shelters,doorways,station,countryGLSL} from './site.js'
import {noiseGLSL} from './snowtex.js'
import {groundVertex} from './groundmesh.js'
import {trackGLSL} from './tracks.js'

// Photographed asphalt, ice and trampled snow share one pair of textures, so
// the ground stays within the sixteen samplers that phones guarantee. The
// last channel holds broken slabs from the plough, eight metres before they
// repeat. A third texture joins old wheel tracks with the pattern of the ice.
export function mixSurfaces(R,{snow,asphalt,ice,snowNormal,iceNormal},worn,lattice,coarse){
 const make=(w,h)=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:4})
 const W=snow.image.width,H=snow.image.height,mixed=make(W,H),dents=make(W,H),traffic=make(worn.image.width,worn.image.height)
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:snow},b:{value:asphalt},c:{value:ice},kind:{value:0}},
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUV;uniform sampler2D a,b,c;uniform int kind;${noiseGLSL}
  // Blocks of packed snow: rounded, in every size and never quite the same.
  float clods(vec2 u,int n,float fill){
   vec4 c=cells(u*float(n),ivec2(n),1.);float r=.24+.34*c.z;
   return step(1.-fill,c.w)*sqrt(max(0.,r*r-c.x*c.x))*(.55+.75*fract(c.z*7.31))*(.78+.44*noise(u*float(n)*2.,ivec2(n*2)));
  }
  float rubble(vec2 u){
   u+=.034*vec2(noise(u*23.,ivec2(23))-.5,noise(u*23.+.4,ivec2(23))-.5)+.008*vec2(noise(u*97.,ivec2(97))-.5,noise(u*97.+.4,ivec2(97))-.5);
   float big=clods(u,12,.5)*.88,mid=clods(u+.37,29,.6)*.52,small=clods(u+.71,67,.62)*.27;
   return clamp(.08+.34*fbm(u*8.,ivec2(8),5)+max(big,mid+big*.35)+small*(.6+.4*step(big,.05)),0.,1.);
  }
  void main(){
   vec4 x=texture2D(a,vUV),y=texture2D(b,vUV);
   gl_FragColor=kind==0?vec4(x.g,y.g,texture2D(c,vUV).g,rubble(vUV)):kind==1?vec4(x.xy,y.xy):vec4(x.rgb,y.r);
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
uniform vec2 pos,dir;uniform float mainBeam,rv,br,flash;uniform vec4 flame,bonfire;
// Something large that burns out in the field.
vec3 blaze(vec3 w,vec3 n){
 if(bonfire.w<=0.)return vec3(0.);
 vec3 d=bonfire.xyz-w;float q=dot(d,d);
 return vec3(2.5,1.06,.17)*bonfire.w*(.30+.70*max(0.,dot(n,d)*inversesqrt(q+.01)))/(1.+q*.045);
}
// The two headlamps have a flat cut-off with a kick to the right, a wide
// carpet close to the car and a narrow core that carries further out.
vec3 headlamps(vec3 w,vec3 n,float soft,float day){
 vec2 q=w.xz-pos;float ahead=dot(q,dir)-2.38;
 if(ahead<.05||ahead>95.)return vec3(0.);
 vec2 left=vec2(dir.y,-dir.x);float side=dot(q,left),drop=w.y-.66,sum=0.;
 for(int i=0;i<2;i++){
  float s=side-(i==0?-.62:.62),d2=ahead*ahead+s*s+drop*drop,d=sqrt(d2);
  float u=s/ahead,v=drop/ahead;
  float edge=-.011+.030*max(0.,-u)*step(u,0.);
  float carpet=exp(-u*u*3.1)*(1.-smoothstep(edge-.03,edge+.018,v))*exp(-pow((v+.075)/.12,2.)*.7);
  float core=exp(-u*u*46.)*(1.-smoothstep(edge-.012,edge+.012,v))*exp(-pow((v+.022)/.04,2.));
  float high=mainBeam*(exp(-u*u*22.)*exp(-v*v*260.)*4.2+exp(-u*u*160.)*exp(-v*v*900.)*11.);
  vec3 l=vec3(-dir.x*ahead-left.x*s,-drop,-dir.y*ahead-left.y*s)/d;
  float facing=max(0.,(dot(n,l)+soft)/(1.+soft));
  sum+=(carpet*1.35+core*4.6+high)*facing/(1.8+d2*.052);
 }
 return vec3(1.,.83,.60)*sum*smoothstep(.05,1.3,ahead)*(1.-.8*day)*2.6;
}
vec3 taillamps(vec3 w,vec3 n,float day){
 vec2 q=w.xz-pos;float behind=-dot(q,dir)-2.36;
 if(behind<-.4||behind>9.)return vec3(0.);
 float side=dot(q,vec2(dir.y,-dir.x)),x=abs(side)-.72,h=w.y-.7;
 float d2=x*x+behind*behind+h*h+.12;
 float near=max(0.,.62-.32*n.y*h+.5*max(0.,dot(n.xz,dir)))*smoothstep(-.4,.25,behind)/(d2*(1.+.35*d2));
 vec3 c=vec3(.42,.012,.004)*(.2+br*1.3)*near;
 c+=vec3(.9,.82,.68)*rv*near*.8;
 if(flash!=0.){float a=side*-flash-.77;c+=vec3(.9,.24,.012)*abs(flash)*.42/(a*a+behind*behind+h*h+.2)*smoothstep(-.4,.3,behind);}
 return c*(1.-.8*day);
}`

// The snow is kept in squares of a quarter of a metre. A cubic spline through
// them gives round shapes, where straight lines would show every square.
const splineGLSL=`
float smoothDepth(vec2 uv){
 vec2 n=SITE.zw*4.,t=uv*n-.5,i=floor(t),f=t-i,o=1.-f;
 vec2 w0=o*o*o/6.,w1=2./3.-f*f*(2.-f)*.5,w3=f*f*f/6.,g=w0+w1,a=(i-.5+w1/g)/n,b=(i+1.5+w3/(1.-g))/n;
 return mix(mix(texture2D(depthField,b).r,texture2D(depthField,vec2(a.x,b.y)).r,g.x),mix(texture2D(depthField,vec2(b.x,a.y)).r,texture2D(depthField,a).r,g.x),g.y);
}
// Its slope per metre.
vec2 smoothSlope(vec2 uv){
 vec2 n=SITE.zw*4.,t=uv*n-.5,i=floor(t),f=t-i,o=1.-f;
 vec2 w0=o*o*o/6.,w1=2./3.-f*f*(2.-f)*.5,w3=f*f*f/6.,g=w0+w1,a=(i-.5+w1/g)/n,b=(i+1.5+w3/(1.-g))/n;
 vec2 k=.5+f-f*f,c=(i-.5+(2.*f-1.5*f*f)/k)/n,d=(i+1.5+.5*f*f/k)/n;
 float x=mix(texture2D(depthField,vec2(d.x,b.y)).r-texture2D(depthField,vec2(c.x,b.y)).r,texture2D(depthField,vec2(d.x,a.y)).r-texture2D(depthField,vec2(c.x,a.y)).r,g.y);
 float y=mix(texture2D(depthField,vec2(b.x,d.y)).r-texture2D(depthField,vec2(b.x,c.y)).r,texture2D(depthField,vec2(a.x,d.y)).r-texture2D(depthField,vec2(a.x,c.y)).r,g.x);
 return vec2(x,y)*k*4.;
}`

const points=rows=>`vec2[${rows.length}](${rows.map(([x,z])=>`vec2(${x.toFixed(1)},${z.toFixed(1)})`).join()})`
export function snowfield({coarse,climate,light,yard,textures,field,relief,plan,tracks,car,centre,grid,reflection,mirrorView,shade,extra}){
 const uniforms={...climate,...light.uniforms,...shade?.uniforms,...car,...extra,
  depthField:{value:field},relief:{value:relief},planMap:{value:plan.map},kindMap:{value:plan.kind},centre:{value:centre},
  lampSites:{value:lampSites.map(p=>new T.Vector4(...p))},
  yardMap:{value:yard.map.texture},sunMask:{value:yard.sunMap.texture},
  mixed:{value:null},dents:{value:null},traffic:{value:null},driftMap:{value:textures.drift},grainMap:{value:textures.grain},
  trackMap:{value:tracks.texture},trackInfo:{value:tracks.info},reflection:{value:reflection},mirrorView:{value:mirrorView}}
 const material=new T.ShaderMaterial({uniforms,defines:{...coarse?{COARSE:1}:{},SHADE_TAPS:coarse?6:14},
  vertexShader:`varying vec3 v,lean;uniform sampler2D depthField,relief,mixed;${siteGLSL}${splineGLSL}${groundVertex(grid)}${lampSitesGLSL}${countryGLSL}
  void main(){
   vec3 g=latticePoint();float rough=max(0.,log2(g.y*3.));
   vec4 land=textureLod(relief,siteUV(g.xz),rough);
   float h=.714*(g.y<.6?smoothDepth(fieldUV(g.xz)):texture2D(depthField,fieldUV(g.xz)).r)+land.x;
   if(land.w>.02&&g.y<1.1)h+=(textureLod(mixed,g.xz/8.,2.6+rough).a-.36)*.46*land.w*min(1.,land.x*2.);
   h+=country(g.xz);
   v=vec3(g.x,h,g.z);lean=lampLean(v).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  }`,
  fragmentShader:`${shade?.declare??''}
varying vec3 v,lean;
uniform sampler2D depthField,relief,planMap,kindMap,traffic,yardMap,sunMask,mixed,dents,driftMap,grainMap,reflection;
uniform mat4 mirrorView;uniform vec3 axlePoints,keyDir,keyTint,lampTint,shopTint,coldTint;
uniform float day,night,storm,cloudCover,skyGain,seconds,fogDensity,lampNear;
${siteGLSL}${countryGLSL}${coarse?'':splineGLSL}${hazeGLSL}${skyLightGLSL}${snowGLSL}${trackGLSL}${carLightGLSL}
const vec2 wind=vec2(.963,.27);
vec2 upwind(vec2 p){return vec2(dot(p,wind),dot(p,vec2(-wind.y,wind.x)));}
vec2 downwind(vec2 s){return vec2(s.x*wind.x-s.y*wind.y,s.x*wind.y+s.y*wind.x);}
// Cross-section of a lane: two bare wheel paths and slush between them.
float lane(float off,float mid){
 float r=abs(abs(off-mid)-.79);
 return .026*exp(-pow((r-.46)/.1,2.))-.03*(1.-smoothstep(.16,.36,r));
}
// Metres to the nearest crack in the ice: where smooth noise crosses a level.
float fissure(vec2 p,float often,float level,float lod){
 float o=1.6/512.,n=textureLod(traffic,p*often,lod).a;
 vec2 g=vec2(textureLod(traffic,p*often+vec2(o,0.),lod).a,textureLod(traffic,p*often+vec2(0.,o),lod).a)-n;
 return abs(n-level)/max(length(g)*often/o,.0004);
}
void main(){
 vec2 p=v.xz;vec3 toEye=cameraPosition-v;float d=length(toEye);vec3 V=toEye/d;
 vec3 haze=hazeAt(-toEye);
 float fogWay=d*fogDensity,fog=1.-exp(-fogWay*fogWay);
 float pixel=max(length(dFdx(p)),length(dFdy(p))),narrow=min(length(dFdx(p)),length(dFdy(p)));
 float close=1.-smoothstep(.0025,.02,narrow),middle=1.-smoothstep(.02,.16,narrow);

 // ── Shape ──
 vec2 cell=.25/SITE.zw,at=fieldUV(p),plot=siteUV(p);
 vec4 plan=texture2D(planMap,planUV(p)),way=texture2D(kindMap,planUV(p));
 #ifdef COARSE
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
 vec4 land=texture2D(relief,plot);tilt+=land.yz;
 // Beyond the map only the hills give the snow its shape.
 vec2 rim_=abs(p-vec2(88.,-32.))-vec2(232.,280.);float abroad=smoothstep(-7.,0.,max(rim_.x,rim_.y));
 if(abroad>0.){land.w*=1.-abroad;float e=country(p);tilt+=vec2(country(p+vec2(1.5,0.))-e,country(p+vec2(0.,1.5))-e)/1.5;}
 float bank=smoothstep(.03,.2,land.x),slabs=0.;
 if(land.w>.02){
  // Blocks that the plough has thrown up, with their own hard edges.
  float e=.022+narrow*.7,k=.46*land.w*min(1.,land.x*2.);
  slabs=texture2D(mixed,p/8.).a;
  tilt+=clamp(vec2(texture2D(mixed,(p+vec2(e,0.))/8.).a-slabs,texture2D(mixed,(p+vec2(0.,e))/8.).a-slabs)/e*k,-1.5,1.5)*(1.-smoothstep(.1,.5,narrow));
  slabs*=min(1.,land.w*1.4);
 }
 vec2 q=upwind(p);
 vec4 drift=texture2D(driftMap,q/12.);
 vec4 grain=texture2D(grainMap,mat2(.8,.6,-.6,.8)*p/.8);
 #ifdef COARSE
 vec4 cross_=drift;
 #else
 vec4 cross_=texture2D(driftMap,mat2(.36,.933,-.933,.36)*q/4.7+.31);
 #endif
 // Crumbs along every edge hide that the snow is kept in squares.
 float depth=.714*texture2D(depthField,at+((grain.xy-.5)*.34+(cross_.xy-.5)*.9)/SITE.zw).r;
 vec3 old=texture2D(traffic,p/128.+.5).rgb;
 #ifndef COARSE
 {vec2 e=vec2(.07,0.);
 vec2 cut=vec2(dot(texture2D(traffic,(p+e)/128.+.5).rgb-texture2D(traffic,(p-e)/128.+.5).rgb,vec3(-.55,-.5,.6)),
  dot(texture2D(traffic,(p+e.yx)/128.+.5).rgb-texture2D(traffic,(p-e.yx)/128.+.5).rgb,vec3(-.55,-.5,.6)));
 tilt+=cut*.3*middle*(1.-bank)*(1.-smoothstep(-4.,-1.5,plan.x))*(1.-max(way.r,way.g));}
 #endif

 // ── What lies on the asphalt ──
 // Every edge is frayed, or the squares of the map would show through.
 vec2 jog=(grain.xy-.5)*.26+(cross_.xy-.5)*.95;
 float n=texture2D(traffic,(p+jog)/128.+.5/512.).a;
 float fine=texture2D(traffic,p*.083).a-.5,wide=texture2D(traffic,mat2(.8,-.6,.6,.8)*p*.0191+.3).a;
 // The plough scrapes in long streaks, along the shop or along the road.
 vec2 along=mix(p,plan.wz,step(.5,max(way.r,way.g)))+jog*vec2(1.,.34);
 float scraped=texture2D(traffic,along*vec2(.0085,.21)+.13).a-.48,streak=texture2D(traffic,along*vec2(.021,.83)+.57).a-.48;
 // Photographed snow gives the packed parts their stains and small dents.
 float photo=texture2D(mixed,mat2(.866,.5,-.5,.866)*p/2.2).r*1.4;photo*=photo;
 float cover=n+fine*.10+(drift.b-.5)*.10+(cross_.b-.5)*.09+scraped*.42+streak*.20*middle;
 float s=smoothstep(.385,.44,cover)*.9+.1*smoothstep(.30,.385,cover);
 float soft=smoothstep(.006,.05,depth+land.x+(drift.b-.5)*.012);
 s=max(s,soft);
 float inLot=(1.-smoothstep(-4.,-1.5,plan.x))*(1.-max(way.r,way.g));
 old*=inLot;
 float pressed=clamp(old.g*.9+old.r*.75,0.,1.)*(1.-.94*smoothstep(.02,.085,depth))*(1.-bank);
 // Snow that has been driven on for a week, and what the plough has left.
 float packed=clamp((1.-smoothstep(.012,.085,depth+land.x))*.72+pressed*.5,0.,1.)*(1.-smoothstep(-.5,1.,plan.x));
 s*=1.-.62*pressed*(1.-soft*.7);
 // The lake: only snow that really lies there covers the ice.
 float frozen=smoothstep(.70,.96,way.a)*(1.-max(way.r,way.g))*(1.-abroad);
 s=mix(s,soft*.94,frozen);packed*=1.-.6*frozen;
 float dirt=(1.-frozen)*land.w*.55*smoothstep(.2,.75,drift.b*.5+cross_.b*.5+fine*.5+(slabs-.3)*.5)+.24*packed*smoothstep(.42,.75,wide+fine*.4);

 // ── Fresh tracks ──
 float reach=trackReach(p);vec4 cut=vec4(0.);float pattern=0.;
 vec4 slant=vec4(dFdx(p),dFdy(p));
 if(reach>0.){
  // The sharp window close by, the wide one further off, and both between.
  float far_=smoothstep(.80,.95,trackRim(p,0)),room=min(.075,.018+depth*.42);
  vec3 lift=vec3(-room,.052+.05*soft,.009*s);
  for(int k=0;k<2;k++){
   float share=k==0?1.-far_:far_;if(share<=0.)continue;
   float e=max(trackInfo[k].z*${coarse?'.0010':'.00049'},narrow*.8);
   vec4 here=trackAt(p,k,slant);
   vec3 r=trackAt(p+vec2(e,0.),k,slant).rgb-here.rgb,b=trackAt(p+vec2(0.,e),k,slant).rgb-here.rgb;
   cut+=here*share;
   tilt+=share*reach*clamp(vec2(dot(r,lift),dot(b,lift))/e,-1.9,1.9)*(1.-smoothstep(.02,.11,narrow));
  }
  cut*=reach;pattern=cut.b;
  // Thin loose snow is pressed away. Hard-packed snow only gets a print.
  s=mix(s*(1.-cut.r*(1.-soft)*mix(.84,.34,packed)*(1.-.5*pattern)),1.,smoothstep(.12,.7,cut.g)*.9);
  s=max(s,cut.r*pattern*.5*step(.02,cut.r));packed=mix(packed,1.,cut.r*.85);
 }
 float loose=smoothstep(.1,.8,cut.g);

 // ── Roads, bays and the filling station ──
 float lanes=max(way.r,way.g),off=abs(plan.z),half_=way.a*15.94,slab=0.,paint=0.,wetness=0.;
 float trail=way.b*(1.-smoothstep(-.2,.6,plan.x));
 if(lanes>.01){
  float outer=half_*.54,mid=way.g>way.r?(off<outer?half_*.335:half_*.755):half_*.5;
  mid+=.13*sin(plan.w*.071+sign(plan.z)*1.7)+.09*sin(plan.w*.19);
  float r=abs(abs(off-mid)-.79),reach_=1.-smoothstep(half_-1.1,half_-.3,off),isle=way.g*(1.-smoothstep(1.,1.5,off));
  float path=lanes*reach_*(1.-isle)*(1.-smoothstep(.15,.36+pixel*.5,r+fine*.12+(cross_.b-.5)*.14))*(1.-soft*.85);
  // The gradient of the plan points away from the middle of the road.
  vec2 away=vec2(texture2D(planMap,planUV(p+vec2(.5,0.))).z-texture2D(planMap,planUV(p-vec2(.5,0.))).z,
   texture2D(planMap,planUV(p+vec2(0.,.5))).z-texture2D(planMap,planUV(p-vec2(0.,.5))).z)*sign(plan.z);
  tilt+=clamp(away,-1.,1.)*(lane(off+.03,mid)-lane(off-.03,mid))/.06*lanes*reach_*(1.-soft)*(1.-smoothstep(.05,.25,narrow));
  s=mix(s,max(s*.85,smoothstep(.2,.75,drift.b*.6+cross_.b*.35+fine*.5+.12)),lanes);
  s=max(s,isle);s*=1.-path*.96;
  packed=max(packed,lanes*reach_*(1.-isle));
  dirt=max(dirt,lanes*reach_*(.3+.35*drift.b)*exp(-r*1.4));
  wetness=max(wetness,path*.8);
  float dash=way.g>way.r?max(step(off,half_)*step(mod(plan.w,12.),4.)*(1.-smoothstep(.055,.08+pixel*.5,abs(off-outer))),1.-smoothstep(.075,.1+pixel*.5,abs(off-half_+.42)))
   :max(step(mod(plan.w,9.),3.)*(1.-smoothstep(.05,.075+pixel*.5,off)),step(mod(plan.w,3.),1.)*(1.-smoothstep(.05,.075+pixel*.5,abs(off-half_+.35))));
  paint=dash*lanes*.8;
 }
 if(trail>.01){
  // Snow that tractors and dog walkers have trodden into a track.
  float r=abs(abs(plan.z)-.74);
  packed=max(packed,trail*(.45+.4*(1.-smoothstep(.12,.34,r))));dirt=max(dirt,trail*.1*(1.-smoothstep(.1,.4,r)));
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
 if(p.x>-73.&&p.x<74.&&p.y>-63.&&p.y<104.){
  float row=abs(mod(p.x+66.,16.)-8.),line=9.;
  if(p.y<(p.x<30.?-7.:-23.))line=min(max(abs(fract((p.y+62.)/2.6+.5)-.5)*2.6-.05,row-5.),row-.05);
  else if(p.y>72.&&p.y<101.)line=max(abs(fract(p.x/4.6+.5)-.5)*4.6-.06,abs(p.y-86.5)-13.);
  paint=max(paint,1.-smoothstep(-.008,.01+pixel*.7,line));
 }
 // Where people walk between the cars, the trolleys and the doors.
 float hut=9.,door=length(vec2(min(abs(p.x-(${doorways[0].toFixed(1)})),abs(p.x-(${doorways[1].toFixed(1)})))*.8,max(0.,p.y+71.)*.42));
 vec2 stops[${shelters.length}]=${points(shelters)};
 for(int i=0;i<${shelters.length};i++)hut=min(hut,length(max(abs(p-stops[i])-vec2(2.1,.9),vec2(0.))));
 float trod=clamp(exp(-hut*.5)+(1.-smoothstep(2.,6.5,door)),0.,1.)*(1.-bank)*(1.-lanes);
 vec4 boot=texture2D(dents,(mat2(.6,.8,-.8,.6)*p)/2.2);
 #ifndef COARSE
 boot.xy=mix(boot.xy,texture2D(dents,(mat2(-.28,.96,-.96,-.28)*p)/2.4+.37).xy,step(.5,wide));
 #endif
 tilt-=(boot.xy-.5)*(trod*1.35+.20*packed*(1.-lanes*.6)*(1.-trod))*s*(1.-smoothstep(.012,.06,narrow));
 packed=max(packed,trod*.8);dirt=max(dirt,trod*(.12+.3*smoothstep(.4,.7,wide)));

 // ── Materials, in linear light ──
 float stone=texture2D(mixed,p/3.7).g,chip=texture2D(mixed,mat2(.8,.6,-.6,.8)*p/1.31).g;
 vec3 road=mix(vec3(.047,.049,.054),vec3(.24,.245,.25),slab)*(.34+1.25*stone+1.1*chip*close+.35*chip);
 road=mix(road,vec3(.44,.45,.44)*(.55+.9*chip),paint*(.42+.5*smoothstep(.3,.55,stone+chip*.4))*.85);
 road*=1.-.35*wetness;
 float veins=texture2D(mixed,p/7.).b,film=texture2D(mixed,mat2(.312,.95,-.95,.312)*p/2.6).b;
 float white=smoothstep(.41,.64,wide*.72+(n-.35)*.62+fine*.2+(veins-.3)*.5);
 white=clamp(white*.8+.42*smoothstep(.3,.85,veins)+.18*smoothstep(.3,.7,film)*middle,0.,1.)*(1.-wetness*.8)*(1.-cut.r*.7);
 // White ice is full of air, black ice shows the asphalt underneath.
 vec3 ice=mix(road*.8+vec3(.004,.007,.010),vec3(.33,.40,.46)*(.72+.5*veins),white*.72);
 if(frozen>.01){
  // Clear ice over dark water. White cracks reach down into it, so the deeper
  // parts of them move against the surface as one drives past.
  vec2 dive=V.xz/max(.22,V.y),jag=(cross_.xy-.5)*.55+(grain.xy-.5)*.10;float fine_=max(0.,log2(pixel*.0068*512.));
  float a=fissure(p+jag,.0068,.46,fine_),b=fissure(p-dive*.11+jag,.0068,.46,fine_),c=fissure(p.yx*1.03+jag*.7+31.,.0151,.52,fine_+1.1);
  float line=1.-smoothstep(.006,.022+pixel*.8,a),deep=(1.-smoothstep(.01,.11+pixel,b))*.45,hair=(1.-smoothstep(.002,.010+pixel*.6,c))*.55;
  float cloud=smoothstep(.42,.74,wide*.7+veins*.35+(drift.b-.5)*.2),bubble=smoothstep(.72,.9,texture2D(mixed,p/1.9).b)*close;
  vec3 lake=mix(vec3(.0065,.017,.024),vec3(.030,.066,.082),cloud)*(.8+.6*veins);
  lake+=vec3(.40,.50,.56)*clamp(line*min(1.,.05/max(pixel,.012))+deep*.55*vec3(.55,.85,1.)+hair*.5+bubble*.35,0.,1.)*.62;
  ice=mix(ice,lake,frozen);white=mix(white,cloud*.10+line*.3,frozen);
 }
 float hoar=smoothstep(.55,.9,drift.b*.6+cross_.b*.5)*.38*(1.-wetness)*(1.-cut.r)*(1.-.75*frozen);
 ice=mix(ice,vec3(.62,.67,.72),hoar);
 float rough=clamp(.085+.44*white+.42*hoar+.12*(1.-middle)*white+.1*slab,.06,.9);
 float grit=grain.a*close*smoothstep(.36,.62,wide+fine*.3)*packed*(1.-loose);
 vec3 snow=mix(vec3(.83,.865,.905),vec3(.60,.635,.675),packed*.72);
 snow*=.955+.09*(drift.b*.55+cross_.b*.45)+.08*(grain.b-.5)*close;
 snow*=mix(1.,photo,(.12+.36*packed)*middle);
 // Glazed where tyres have spun, brown with sand where cars have turned.
 snow*=1.+(streak*.30+scraped*.36)*packed*(.4+.6*middle);
 snow=mix(snow,vec3(.215,.19,.165),clamp(dirt,0.,.82)*.62);
 snow=mix(snow,snow*vec3(.80,.86,.93),cut.r*.5*(1.-.45*pattern));
 vec3 albedo=mix(ice,snow,s);
 albedo=mix(albedo,vec3(.13,.122,.115),grit*.7);

 // ── Fine relief ──
 float carved=mix(.32+.75*soft,.16,packed*.75)*(1.-.85*cut.r)*middle;
 vec2 micro=downwind(drift.xy*2.-1.)/1.35*carved;
 #ifndef COARSE
 vec2 c2=cross_.xy*2.-1.;c2=vec2(c2.x*.36-c2.y*.933,c2.x*.933+c2.y*.36);
 micro+=downwind(c2)/1.35*carved*.8;
 #endif
 vec2 g2=(grain.xy*2.-1.)/.92;g2=vec2(g2.x*.8-g2.y*.6,g2.x*.6+g2.y*.8);
 micro+=g2*(.36+.34*soft-.2*packed)*close;
 vec2 skin=(boot.zw-.5)*.5*middle+micro*.09+g2*.05*close*white;
 vec2 slope=tilt+mix(skin,micro,s);
 vec3 N=normalize(vec3(-slope.x,1.,-slope.y)),broad=normalize(vec3(-tilt.x,1.,-tilt.y));
 // Hollows see less of the sky, ridges a little more.
 float pit=clamp(1.-.5*(.5-drift.b)*carved-.4*max(0.,.34-slabs)*min(1.,land.w*3.)-.32*(.5-grain.b)*close*s-.42*cut.r*(1.-pattern*.5)*smoothstep(.0,.05,depth+.02),.45,1.12);

 // ── Light ──
 vec4 fixed_=texture2D(yardMap,plot);fixed_.rgb*=fixed_.rgb*2.;fixed_=mix(fixed_,vec4(0.,0.,0.,.9),abroad);
 float open=fixed_.a*pit,sunlit=texture2D(sunMask,plot).r;sunlit*=sunlit;sunlit=mix(sunlit,1.,abroad);
 vec3 sky=skyLight(N)*skyGain;
 vec3 L=sky*open+skyLight(vec3(0.,1.,0.))*skyGain*.13*(1.-fixed_.a);
 // Light goes a few millimetres into snow and comes out blue on the far side.
 vec3 bleed=vec3(.055,.10,.165)*s+.015;
 vec3 toKey=keyDir;float facing=dot(N,toKey);
 vec3 key=max(vec3(0.),(facing+bleed)/(1.+bleed))*smoothstep(-.06,.05,dot(broad,toKey)+.02);
 vec3 lampTo=normalize(lean);
 float lampFace=max(0.,(dot(N,lampTo)+.16*s+.02)/(lampTo.y+.16*s+.02));
 vec3 lamps=lampTint*fixed_.r*min(lampFace,2.6);
 vec3 shopTo=normalize(vec3(0.,3.4,-max(1.2,p.y+73.4)));
 float shopFace=mix(1.,max(0.,(dot(N,shopTo)+.2)/(shopTo.y+.2)),1.-smoothstep(-56.,-45.,p.y));
 lamps+=shopTint*fixed_.g*min(shopFace,2.2)+coldTint*fixed_.b;

 // ── The car ──
 vec2 k=p-pos;float z=dot(dir,k),x=abs(dot(vec2(dir.y,-dir.x),k)),under=1.,seen=1.;
 if(dot(k,k)<110.){
  vec2 foot=vec2(x-.8,abs(z)-2.14);
  float sdf=length(max(foot,0.))+min(max(foot.x,foot.y),0.);
  vec2 contact=vec2(x-(z>0.?axlePoints.x:axlePoints.y),abs(z)-axlePoints.z);
  float tyre=length(contact*vec2(1.5,1.));
  // A wall 1.2 m high hides part of the sky, and light only seeps in below it.
  float gapTo=max(sdf,0.);under=sdf>0.?.5+.5*gapTo/sqrt(gapTo*gapTo+1.35):.5*exp(sdf*4.2);
  under=mix(under,1.,smoothstep(3.,6.5,sdf));under*=.25+.75*smoothstep(.09,.4,tyre);
  ${shade?`float gap=length(max(vec2(x-.86,abs(z)-2.36),vec2(0.)));
  if(night<1.||cloudCover<.9)sunlit*=castShade(sunMap,sunView,v,.0022+(.0024+.0052*cloudCover)*min(gap,5.));
  seen=1.-(1.-castShade(lampMap,lampView,v,.0032+.0052*min(gap,3.2)))*.94*lampNear;lamps*=seen;`:''}
  L*=under;lamps*=.25+.75*under;
 }
 // Rough snow throws much of a low beam back at the driver.
 vec3 beams=headlamps(v,N,.12+.20*s,day)*(1.+.7*s)*step(2.2,z)+taillamps(v,N,day)*smoothstep(-.35,.15,-z-2.2);
 if(flame.w>0.){vec3 e=v-flame.xyz;beams+=vec3(1.,.3,.05)*flame.w*1.3*exp(-dot(e,e)*3.4);}
 beams+=blaze(v,N)*(.4+.6*open);
 vec3 direct=keyTint*key*sunlit+lamps+beams;
 vec3 c=albedo*(L+direct);

 // ── Ice, meltwater and polished tracks mirror the yard ──
 float gloss=1.-s;
 #ifndef COARSE
 gloss=max(gloss,cut.r*.3*(1.-pattern)*packed);
 #endif
 if(gloss>.01){
  vec4 mp=mirrorView*vec4(v.x,min(v.y,.04),v.z,1.);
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
 }
 // Backlit snow glows, and crystals answer to the sun, the masts and the car.
 float against=pow(max(0.,dot(-V,toKey)),5.)*pow(1.-max(0.,V.y),3.);
 c+=keyTint*against*sunlit*s*.3;
 float dust=s*(1.-.6*packed)*(1.-dirt)+.25*hoar*(1.-s);
 if(dust>.02&&d<30.){
  float a=glint(p,normalize(V+toKey+vec3(0.,.001,0.)),pixel),b=glint(p+3.7,normalize(V+lampTo),pixel);
  vec3 fleck=keyTint*sunlit*a*5.5+lampTint*fixed_.r*seen*seen*b*3.;
  float ahead=z-2.4;
  if(ahead>0.&&ahead<26.)fleck+=beams*glint(p+9.1,normalize(V+normalize(vec3(pos.x,.7,pos.y)-v)),pixel)*9.;
  c+=min(fleck,vec3(6.))*dust*(1.-smoothstep(9.,30.,d));
 }

 // ── Snow that blows along the ground ──
 float gale=.10+.9*storm;
 vec2 run=vec2(q.x-seconds*(3.1+6.5*storm),q.y+.5*sin(q.x*.13+seconds*.31));
 float snake=texture2D(driftMap,run*vec2(.034,.21)).b*.62+texture2D(driftMap,run*vec2(.061,.113)*1.7+vec2(seconds*.021,.4)).b*.52;
 float gust=smoothstep(.38,.66,texture2D(traffic,(p-wind*seconds*4.2)*.0042).a);
 float veil=smoothstep(.58,.92,snake)*gale*(.25+.75*gust)*(1.-smoothstep(38.,95.,d))*(1.-.8*(1.-under))*(1.-fixed_.b*.4);
 c=mix(c,vec3(.83,.865,.905)*(skyLight(vec3(0.,1.,0.))*skyGain*fixed_.a+keyTint*max(.2,toKey.y)*sunlit+lamps*.9+beams*.6),veil*.72);

 gl_FragColor=vec4(mix(c,haze,fog),1.);
}`})
 return material
}
