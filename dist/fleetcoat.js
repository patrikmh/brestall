import * as T from './three.module.js'
import {siteGLSL,masts,doorways,station} from './site.js'
import {atLake} from './bana.js'
import {skyLightGLSL,keyGLSL} from './daylight.js'
import {carLightGLSL} from './snowfield.js'
import {creaseGLSL} from './lacquer.js'
import {dentShift,shatterGLSL} from './occlusion.js'

// Finish of the parked cars. All solid parts of a car are one mesh, and every
// corner knows what it is made of. A second mesh holds the glass. The light is
// the same as on the rest of the yard: the measured sky, the nearest lamps,
// the lit snow around the car and the headlamps of whoever drives past.
export const LAMPS=4
// Radiance of the lit things around the lot, in the reflected direction from
// the exact position of the car. The parked cars share one picture of the
// surroundings, taken from one spot, and these sit right for each of them. The
// places come from the site plan.
const number=v=>v.toFixed(2),lamps=masts.length
const localLights=`
const vec3 mastHeads[${lamps}]=vec3[${lamps}](${masts.map(([x,z])=>`vec3(${number(x)},15.6,${number(z)})`).join()});
float inside(vec2 p,vec2 middle,vec2 half_,float soft){vec2 d=abs(p-middle)-half_;return 1.-smoothstep(-soft,soft,max(d.x,d.y));}
vec3 yardLights(vec3 at,vec3 ray){
 float front=(-74.5-at.z)/min(-.0001,ray.z);
 vec2 hit=at.xy+ray.xy*front;
 vec3 sum=vec3(0.);
 if(${atLake?'false&&':''}front>0.&&ray.z<-.08){
  float shop=inside(hit,vec2(29.5,2.2),vec2(24.5,1.75),.16)+inside(hit,vec2(70.4,2.2),vec2(4.8,1.75),.16);
  float doors=inside(hit,vec2(${number(doorways[0])},2.4),vec2(3.1,2.3),.2)+inside(hit,vec2(${number(doorways[1])},2.4),vec2(3.1,2.3),.2);
  float towers=inside(hit,vec2(${number(doorways[0])},5.7),vec2(5.4,5.6),.2)+inside(hit,vec2(${number(doorways[1])},5.3),vec2(5.1,5.2),.2);
  sum=vec3(.80,.47,.045)*inside(hit,vec2(12.2,5.86),vec2(6.5,1.42),.3)+vec3(.03,.12,.38)*inside(hit,vec2(25.9,5.86),vec2(6.7,1.42),.3)+vec3(.46,.016,.022)*inside(hit,vec2(49.1,5.98),vec2(4.7,1.9),.3)
   +vec3(.44,.42,.36)*inside(hit,vec2(28.7,11.7),vec2(16.6,1.2),.9)
   +vec3(.34,.25,.15)*shop*(.62+.38*cos(hit.x*1.282))+vec3(.52,.42,.28)*doors+vec3(.14,.022,.008)*towers*(1.-min(1.,doors));
  sum*=smoothstep(.08,.24,-ray.z);
 }
 for(int i=0;i<${lamps};i++){
  vec3 mast=mastHeads[i]-at;
  float d2=dot(mast,mast),hot=dot(mast*inversesqrt(d2),ray);
  if(hot>.93)sum+=vec3(1.,.72,.42)*(1.9*pow(hot,2600.)+.2*pow(hot,190.))/(1.+.0009*d2);
 }
 float up=(4.55-at.y)/max(.0001,ray.y);
 vec2 roof=abs(at.xz+ray.xz*up-vec2(${number(station.x)},${number(station.z)}));
 float canopy=(1.-smoothstep(5.3,5.7,roof.x))*(1.-smoothstep(10.6,11.1,roof.y))*smoothstep(0.,.13,ray.y);
 return sum+canopy*(vec3(.31,.16,.014)*smoothstep(4.9,5.4,max(roof.x,roof.y-5.4))+vec3(.62,.86,.93)*exp(-abs(roof.x-3.35)*4.57)*(.45+.55*cos(roof.y*1.68)));
}
`
// Shut lines and the edges of the panes are kept as distances on a sheet with
// four views of each car: side, front, tail and top. Lengths in metres.
export const sheet={cell:.008,w:944,h:376,reach:[.032,.064],
 views:[{at:[0,0],low:[-2.72,.1],size:[680,245]},{at:[684,0],low:[-.02,.1],size:[128,245]},{at:[816,0],low:[-.02,.1],size:[128,245]},{at:[0,248],low:[-2.72,-.02],size:[680,128]}]}

// Colour, roughness, metal, lacquer and how well dirt and frost hold on. The
// order is the one in native/fleet/kinds.mjs.
const stuff=[
 [[1,1,1],.46,.1,1,1],[[.006,.008,.010],.05,0,1,.6],[[.0062,.0064,.007],.10,0,1,.75],[[.021,.022,.024],.66,0,0,1.1],[[.0125,.0125,.0135],.86,0,0,1.2],
 [[.78,.80,.82],.11,1,0,.5],[[.46,.475,.495],.32,.88,0,1.25],[[.0095,.010,.0115],.82,0,0,.8],[[.30,.006,.011],.09,0,1,.5],[[.60,.155,.011],.09,0,1,.5],
 [[.30,.33,.35],.05,0,1,.5],[[.55,.57,.60],.05,1,0,.35],[[.030,.032,.037],.95,0,0,0],[[.019,.020,.023],.78,0,0,0],[[.8,.8,.78],.42,0,.4,.8],
 [[.72,.76,.80],.25,0,.5,.05],[[.085,.087,.092],.5,.6,0,1.3],[[.60,.63,.65],.09,0,1,.5],[[.0035,.0035,.004],1,0,0,.2],[[.03,.031,.033],.4,0,0,.8],[[.26,.30,.34],.03,.35,1,.05],[[.70,.72,.74],.16,1,0,.6]]
const n=v=>v.toFixed(4),list=(type,rows)=>`const ${type} `+rows
const tables=`
${list('vec3',`tone[${stuff.length}]=vec3[${stuff.length}](${stuff.map(([c])=>`vec3(${c.map(n)})`)});`)}
${list('vec4',`make_[${stuff.length}]=vec4[${stuff.length}](${stuff.map(([,...v])=>`vec4(${v.map(n)})`)});`)}
${list('vec4',`plan[4]=vec4[4](${sheet.views.map(v=>`vec4(${[...v.at,...v.low].map(n)})`)});`)}`

const common=`
varying vec2 made;varying vec3 localPos,localNor,kitAt;varying float skySeen,scarred;
uniform sampler2D spray,flecks,crustMap,yardMap;uniform highp sampler2DArray shutMap;
uniform float layer,day,skyGain;uniform vec4 wear,frame;uniform vec2 turn;
uniform vec3 lampTint,shopTint,coldTint;uniform vec4 lampSpot[${LAMPS}],lampWay[${LAMPS}];
${tables}
${siteGLSL}${skyLightGLSL}${keyGLSL}${carLightGLSL}${localLights}${creaseGLSL}${shatterGLSL}
vec3 toLocal(vec3 v){return vec3(turn.x*v.x-turn.y*v.z,v.y,turn.x*v.z+turn.y*v.x);}
vec3 toWorld(vec3 v){return vec3(turn.x*v.x+turn.y*v.z,v.y,turn.x*v.z-turn.y*v.x);}
// Place on the view that this triangle belongs to, and how far away the
// nearest shut line and the nearest edge of a pane are.
vec2 onView(){float w=abs(localPos.x);return made.y<.5?localPos.zy:made.y>2.5?vec2(localPos.z,w):vec2(w,localPos.y);}
vec2 seams(vec2 q){
 vec4 v=plan[int(made.y+.5)];
 return texture(shutMap,vec3((v.xy+(q-v.zw)/${n(sheet.cell)})/vec2(${sheet.w}.,${sheet.h}.),layer)).rg*vec2(${sheet.reach.map(n)});
}
vec3 lampsOn(vec3 w,vec3 n){
 vec3 sum=vec3(0.);
 for(int i=0;i<${LAMPS};i++){
  vec3 d=lampSpot[i].xyz-w;float d2=dot(d,d)+.05,l=sqrt(d2),down=d.y/l,face=dot(n,d)/l;
  if(lampSpot[i].w<=0.||down<.06||face<=0.)continue;
  float t=min(1.,acos(min(1.,down))/1.1),spread=mix(down,(1.+.45*t*t*(3.-2.*t))*min(1.,(down-.06)*7.),lampWay[i].w);
  sum+=(lampTint*lampWay[i].x+shopTint*lampWay[i].y+coldTint*lampWay[i].z)*lampSpot[i].w*spread*face*min(3.,lampSpot[i].y*lampSpot[i].y/d2);
 }
 return sum;
}
// Everything but the sun that falls on a matt white surface.
vec3 lightOn(vec3 w,vec3 n,float open){
 // The map is dark below the car itself, so look at the snow beside it.
 vec3 yard=textureLod(yardMap,siteUV(w.xz+n.xz*1.35),clamp(log2(1.+w.y*3.),0.,4.)).rgb;yard*=yard*2.;
 vec3 snow=lampTint*yard.r+shopTint*yard.g+coldTint*yard.b;
 // Low light from the windows of the shop.
 vec3 front=vec3(clamp(w.x,4.,68.),2.,-74.7)-w;float away=dot(front,front);
 vec3 shop=${atLake?'0.*':''}shopTint*step(-74.,w.z)*max(0.,dot(n,front*inversesqrt(away))+.1)*.72/(1.+.016*away);
 return (skyLight(n)*skyGain+snow*max(0.,.42-.42*n.y)*.75+shop)*open+lampsOn(w,n)*(.35+.65*open)+(headlamps(w,n,.04,day)+taillamps(w,n,day)+blaze(w,n))*(.5+.5*open);
}
// What sends light back the way it came shines at the driver.
float returned(vec3 w,vec3 n,vec3 v){
 vec3 toCar=normalize(vec3(pos.x,.75${atLake?'+lie.z':''},pos.y)-w);vec2 off=w.xz-pos;float away=length(off);
 return smoothstep(.80,.995,dot(toCar,v))*smoothstep(.0,.35,dot(n,toCar))*smoothstep(.55,.9,dot(off/max(.01,away),dir))*(.95+4.1*mainBeam)*(1.-.85*day)/(1.+away*away*.0011);
}
`
// Salt, slush and frost. wear is dirt, frost, snow and a number for the car.
const weather=`
 float h=localPos.y,z=localPos.z,across=abs(localPos.x);
 vec3 flat_=abs(localNor);bool lid=flat_.y>.72;
 vec2 co=(flat_.y>max(flat_.x,flat_.z)*1.04?localPos.xz:flat_.x>flat_.z?localPos.zy:localPos.xy)+wear.w*vec2(1.7,.9);
 float pixel=max(length(dFdx(localPos)),length(dFdy(localPos)));
 float grain=texture2D(spray,co*1.37).g,broad=texture2D(spray,co*.37+.21).r;
 vec3 crust=texture2D(crustMap,co*.91).rgb,fine=texture2D(crustMap,co*3.7+.13).rgb;
 float speck=texture2D(flecks,co*vec2(.93,1.86)).r,runs=lid?broad:texture2D(spray,vec2(co.x*2.3,co.y*.19)).r;
 // Slush leaves the tyre and climbs the panel behind each arch.
 float fan=exp(-abs(z-frame.x+.55)*2.3)+1.15*exp(-abs(z+frame.x+.55)*2.1);
 float tide=.33+.18*fan*smoothstep(.45,.8,across)+.27*(broad-.37)+.13*(crust.b-.45)+.17*wear.x;
 float film=(1.-smoothstep(tide-.13,tide+.16,h))*(.38+.62*crust.b+.5*(runs-.36));
 float drops=smoothstep(.16,.62,speck)*(1.-smoothstep(tide+.02,tide+.34+.16*fan,h));
 // The air behind a moving car carries it up over the tail.
 float wake=smoothstep(.35,.8,-localNor.z)*(1.-smoothstep(.5,frame.z*.95,h))*(.3+.55*crust.b+.6*(runs-.36));
 film=clamp(max(max(film,.74*drops),wake*wear.x*1.15)*(.55+.6*wear.x),0.,.93);
 float dryness=clamp(1.7*(fine.b-.3)+.55*drops-.35*(1.-smoothstep(.2,.42,h)),0.,1.);
 vec3 slush=mix(vec3(.071,.066,.062),vec3(.4,.405,.42),dryness);
 // Frost has no large patches. Needles a few millimetres long make an even
 // coat that is only a little denser here and there.
 float needles=texture2D(crustMap,co.yx*21.+.31).b,lace=needles*.46+texture2D(crustMap,co*8.3+.07).b*.34+crust.b*.20;
`
const rime=`
// First an even veil, then crystals that grow together.
float rime(float cold,float lace,float grain){
 float coat=cold*(.24+.50*cold)*(.70+.58*lace),fern=smoothstep(.54,.78,lace*.85+grain*.18)*smoothstep(.35,.95,cold)*.24;
 return clamp(coat+fern,0.,.90);
}
`

function lampUniforms(spots){
 return {lampSpot:{value:Array.from({length:LAMPS},(_,i)=>new T.Vector4(...spots[i]?.slice(0,4)??[0,9,0,0]))},
  lampWay:{value:Array.from({length:LAMPS},(_,i)=>{const s=spots[i];return new T.Vector4(+(s?.[4]===0),+(s?.[4]===1),+(s?.[4]===2),+!!s?.[5])})}}
}
// A car with somebody at the wheel: its wheels turn and steer, and the body
// leans on them. ride: how far the wheels have rolled, which way they point,
// and how the body leans to the side and forward. hub: where a wheel sits.
export const ridingGLSL=`
uniform vec4 ride;uniform vec3 hub;
vec2 swing(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
void riding(inout vec3 p,float wheel,float place,float side){
 if(wheel>.5){
  vec3 at=place*vec3(side*hub.x,hub.y,wheel<1.5?hub.z:-hub.z);p-=at;p.yz=swing(p.yz,ride.x);
  if(wheel<1.5)p.zx=swing(p.zx,ride.y);p+=at;
 }else{p.y-=place*.34;p.xy=swing(p.xy,ride.z);p.yz=swing(p.yz,ride.w);p.y+=place*.34;}
}`
const vertex=shader=>{
 shader.vertexShader=dentShift+ridingGLSL+'attribute vec4 mark;varying vec2 made;varying vec3 localPos,localNor,kitAt;varying float skySeen,scarred;\n'+shader.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nriding(objectNormal,mark.w,0.,sign(position.x));')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nriding(transformed,mark.w,1.,sign(position.x));made=mark.xy;skySeen=mark.z/255.;localPos=position-shift.xyz;scarred=1.-shift.w;localNor=normal;kitAt=(modelMatrix*vec4(position,1.)).xyz;')
}

// uniforms: what the whole yard shares. own: values for this car.
export function bodyFinish({colour,metallic,uniforms,own,spots,coarse}){
 const m=new T.MeshPhysicalMaterial({color:colour,specularIntensity:.4,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide})
 const mine={...own,...lampUniforms(spots),pigment:{value:new T.Vector2(metallic,.09*metallic)}}
 m.userData.shared=true;m.customProgramCacheKey=()=>'fleet-body'+coarse
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms,mine);vertex(shader)
  shader.fragmentShader=`${coarse?'#define COARSE_LIGHT\n':''}${common}
  uniform sampler2D plateMap;uniform vec4 plateAt,nameAt,sideAt;uniform vec3 sideTone;uniform vec2 pigment;uniform float awake,sideRow,braking;uniform vec4 livery;
  ${rime}
  // A second colour that somebody has rolled on, for those who race: stripes
  // from nose to tail, a pale lower half, a slanting tail or nose, or chequers.
  float rolled(vec3 p,float w){
   float x=abs(p.x),s=livery.w,y=p.y/frame.y;w=max(w,.004);
   if(s<1.5)return smoothstep(-w,w,x-.10)*(1.-smoothstep(-w,w,x-.33))*(1.-smoothstep(.62,.70,x));
   if(s<2.5){float d=p.y-(.60+.035*p.z)*frame.y;return max(1.-smoothstep(-w,w,d),smoothstep(-w,w,d-.035)*(1.-smoothstep(-w,w,d-.055)));}
   if(s<3.5){float d=-p.z-.62*(p.y-.6);return max(smoothstep(-w,w,d-.78),smoothstep(-w,w,d-.60)*(1.-smoothstep(-w,w,d-.70)));}
   if(s<4.5){float d=p.z-.45*(p.y-.6);return max(smoothstep(-w,w,d-.98),smoothstep(-w,w,d-.80)*(1.-smoothstep(-w,w,d-.90)));}
   float band=smoothstep(-w,w,p.y-.40*frame.y)*(1.-smoothstep(-w,w,p.y-.40*frame.y-.20));vec2 c=vec2(x>.62?p.z:p.x,p.y-.40*frame.y)/.10,q=abs(fract(c*.5)-.5)-.25;
   return band*mix(smoothstep(-w*9.,w*9.,-q.x*q.y*16.),.5,smoothstep(.03,.08,w));
  }
  vec3 flake(vec3 p){p=fract(floor(p)*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  `+shader.fragmentShader
   .replace('#include <color_fragment>',`
  int kind=int(made.x+.5);vec4 stuff=make_[kind];
  bool lining=!gl_FrontFacing&&(kind<4||kind==19);
  vec3 coatOf=diffuse;if(livery.w>.5)coatOf=mix(diffuse,livery.rgb,rolled(localPos,max(length(dFdx(localPos)),length(dFdy(localPos)))));
  diffuseColor.rgb=kind>0?tone[kind]:coatOf;
  if(kind==14){
   vec2 u=vec2((made.y<1.5?localPos.x:-localPos.x)/.52+.5,(localPos.y-(made.y<1.5?plateAt.x:plateAt.y))/.112+.5);
   diffuseColor.rgb=texture2D(plateMap,vec2(clamp(u.x,.004,.996)*.5,plateAt.z+clamp(u.y,.02,.98)*plateAt.w)).rgb;
  }
  // Letters lie on a strip that has the colour of the car between them.
  float ink=0.;bool label=kind==21;
  if(label){
   bool flank=abs(localNor.x)>.7;
   vec2 u=flank?vec2(localPos.x>0.?sideAt.y-localPos.z:localPos.z-sideAt.x,localPos.y-sideAt.z+sideAt.w*.5)/vec2(sideAt.y-sideAt.x,sideAt.w):vec2((nameAt.x-localPos.x)/nameAt.z+.5,(localPos.y-nameAt.y)/nameAt.w+.5);
   u=clamp(u,.006,.994);ink=smoothstep(.3,.7,texture2D(plateMap,flank?vec2(u.x,sideRow+u.y*plateAt.w*3.):vec2(.5+.5*u.x,plateAt.z+u.y*plateAt.w)).g)*(flank&&sideRow<0.?0.:1.);
   kind=0;stuff=mix(make_[0],flank?make_[0]:make_[21],ink);diffuseColor.rgb=mix(coatOf,flank?sideTone:tone[21],ink);if(flank)ink=0.;
  }
  if(lining){diffuseColor.rgb=localPos.y>frame.y+.12?vec3(.16,.155,.145):vec3(.022,.023,.026);stuff=vec4(.92,0.,0.,0.);}
`)
   .replace('#include <roughnessmap_fragment>',`
 float roughnessFactor=stuff.x,metalnessFactor=kind==0&&!lining?.03+.5*pigment.x:stuff.y,coat=stuff.z,cling=stuff.w;
 if(kind==0&&!lining)roughnessFactor=.52-.15*pigment.x;
 if(label){roughnessFactor=mix(roughnessFactor,.16,ink);metalnessFactor=mix(metalnessFactor,1.,ink);}
 ${weather}
 float open=clamp(skySeen,0.,1.);if(kind==11||kind==20)open=max(open,.62);vec3 eye=toLocal(normalize(cameraPosition-kitAt)),N0=normalize(localNor);
 vec2 q=onView(),seam=label?vec2(1.):seams(q);float shut=0.,guide=0.,ribs=0.;
 if(kind<4&&!lining){
  // The gap itself, three and a half millimetres of darkness.
  float half_=.0018;shut=clamp((half_+pixel*.5-seam.x)/max(pixel,1e-5),0.,1.)*min(1.,2.*half_/max(pixel,1e-5));
 }
 if(kind==8||kind==9||kind==17){
  // Moulded lenses: prisms on the inside, seen through a centimetre of
  // plastic, and a light guide that follows the outline.
  vec2 lean=(made.y<.5?eye.zy/max(.3,abs(eye.x)):made.y>2.5?eye.zx/max(.3,abs(eye.y)):vec2(eye.x*sign(localPos.x),eye.y)/max(.3,abs(eye.z)));
  vec2 deep=q-lean*.011;float near_=1.-smoothstep(.0012,.0048,pixel);
  vec2 cut_=abs(fract(deep/vec2(.0068,.0125))-.5)*2.;ribs=mix(.5,cut_.x*cut_.x*.62+cut_.y*.38,near_);
  float e=seams(q-lean*.006).y;guide=(1.-smoothstep(.0022,.0042+pixel*.5,abs(e-.0135)));
  float rim_=1.-smoothstep(.0014,.003+pixel*.5,seam.y);
  diffuseColor.rgb*=mix(.30+1.15*ribs,1.75,guide*.7)*(1.-.85*rim_);
  if(kind==8)diffuseColor.rgb+=vec3(.05,.004,.005)*guide;
 }
 if(kind==4)diffuseColor.rgb*=.75+.5*grain;
 // Dirt, then frost, then the snow that stays on every ledge.
 film*=cling;
 float haze=wear.x*(.07+.13*broad+.09*fine.b)*(1.-.4*float(lid))*min(1.,cling);
 float cold=wear.y*min(1.,cling)*smoothstep(.10,.42,open);
 float frost=rime(cold,lace+.22*max(0.,N0.y)+.10*(broad-.4),fine.b);
 float cavity=(1.-smoothstep(.0,.011,seam.x))*(kind<4?1.:0.);
 film=clamp(film+cavity*.30*wear.x*(.4+.6*crust.b)*(1.-smoothstep(.5,1.1,h)),0.,.95);
 float level=.17*smoothstep(.80,.97,N0.y)*wear.z,ledge=smoothstep(.66,.90,N0.y)*smoothstep(.62-.55*wear.z-level,.86-.55*wear.z-level,crust.b*.5+broad*.4+fine.b*.22)*smoothstep(.02,.2,wear.z)*smoothstep(.30,.62,open)*step(.05,cling);
 // Snow that the wind has pressed against one side of the car.
 float blown=smoothstep(.10,.92,dot(toWorld(N0),vec3(-.945,.12,-.30)))*wear.z*open*step(.05,cling);
 ledge=max(ledge,smoothstep(.68-.42*blown,.98-.46*blown,crust.b*.40+broad*.32+fine.b*.24+needles*.20)*smoothstep(.05,.45,blown)*.95);
 // What has been hit has no frost or snow left on it.
 float scar=clamp(scarred,0.,1.),loose=smoothstep(.05,.4,scar);frost*=1.-loose;ledge*=1.-loose;
 float covered=max(max(film,frost),ledge);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.365,.38),haze);
 diffuseColor.rgb=mix(diffuseColor.rgb,slush,film);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.68,.78)*mix(vec3(1.),.55+.9*diffuseColor.rgb/(.2+dot(diffuseColor.rgb,vec3(.33))),.22),frost*.94);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.88),ledge);
 diffuseColor.rgb*=1.-.95*shut;
 roughnessFactor=clamp(mix(roughnessFactor,.9,covered)+.05*(grain-.4)+.12*haze+shut,.04,1.);
 coat*=(1.-.95*covered)*(1.-.45*haze)*(1.-shut);metalnessFactor*=(1.-covered)*(1.-shut);
`)
   .replace('#include <metalnessmap_fragment>','')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {
  // The panels roll in towards the gap.
  float H=kind<4&&!lining&&pixel<.004?.0021*smoothstep(0.,.0052,seam.x)*(1.-smoothstep(.0016,.004,pixel)):0.;
  if(kind==8||kind==9||kind==17)H=.0011*smoothstep(0.,.006,seam.y);
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
  normal=normalize(abs(det)*normal-sign(det)*(dFdx(H)*r1+dFdy(H)*r2)+1e-9*normal);
  // Crystals and lumps make their own small slopes.
  vec2 tilt=(fine.rg-.505)*(.75*frost+.55*ledge+.35*film)*(1.-smoothstep(.003,.02,pixel));
  normal=normalize(normal+(viewMatrix*vec4(toWorld(lid?vec3(tilt.x,0.,tilt.y):flat_.x>flat_.z?vec3(0.,tilt.y,tilt.x):vec3(tilt,0.)),0.)).xyz);
 }
 vec3 crinkle=vec3(0.);
 if(scar>.002&&kind<4&&!lining){vec2 d=creases(q,scar,pixel);crinkle=(viewMatrix*vec4(toWorld(lid?vec3(d.x,0.,d.y):flat_.x>flat_.z?vec3(0.,d.y,d.x):vec3(d,0.)),0.)).xyz;normal=normalize(normal+crinkle);}
 vec3 calmNormal=normal;
 if(kind==0&&pigment.y>0.&&!lining){
  // Aluminium flakes, always about a pixel wide.
  float octave=max(0.,log2(pixel*1.3/.0011)),o=floor(octave);
  normal=normalize(normal+(mix(flake(localPos/(.0011*exp2(o))),flake(localPos/(.0022*exp2(o))+19.),octave-o)-.5)*pigment.y*(1.-covered));
 }`)
   .replace('#include <clearcoat_normal_fragment_maps>',`
 {
  clearcoatNormal=calmNormal;
  vec3 w=localPos*vec3(17.,21.,15.),wave=vec3(sin(w.y+1.7*sin(w.z*.63)),sin(w.z+1.3*sin(w.x*.71)),sin(w.x+1.9*sin(w.y*.57)))*.0017;
  clearcoatNormal=normalize(clearcoatNormal+(viewMatrix*vec4(toWorld(wave),0.)).xyz*step(float(kind),.5)+crinkle);
 }`)
   .replace('#include <lights_physical_fragment>',`
 #include <lights_physical_fragment>
 material.clearcoat*=coat;material.clearcoatF0=vec3(.055);
 material.clearcoatRoughness=min(1.,material.clearcoatRoughness+.5*covered+.22*haze+.05*smoothstep(.36,.6,grain)*(1.-smoothstep(0.,.9,h)));`)
   .replace('#include <lights_fragment_begin>',`
 vec3 geometryPosition=-vViewPosition,geometryNormal=calmNormal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=clearcoatNormal;
 vec3 N=inverseTransformDirection(calmNormal,viewMatrix),V=normalize(cameraPosition-kitAt);
 float shade_=mix(open,1.,.16)*(1.-.5*cavity);
 vec3 fallen=lightOn(kitAt,N,shade_);
 reflectedLight.directDiffuse+=fallen*material.diffuseColor*(1.-shut);
 if(dot(keyTint,vec3(1.))>.001&&dot(N,keyDir)>0.){
  IncidentLight directLight;directLight.direction=normalize((viewMatrix*vec4(keyDir,0.)).xyz);directLight.visible=true;
  directLight.color=keyTint*PI*yardShade(kitAt+keyDir*1.5,N)*smoothstep(.02,.42,open);
  RE_Direct(directLight,geometryPosition,normal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
 vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);
 float seen_=smoothstep(.02,.62,open)*(1.-shut);`)
   .replace('#include <lights_fragment_maps>',`
 #ifdef USE_ENVMAP
 radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(1.55,1.25,day)*seen_;
 clearcoatRadiance+=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,material.clearcoatRoughness)*mix(1.95,1.5,day)*seen_;
 #endif`)
   .replace('#include <opaque_fragment>',`
 vec3 ray=reflect(-V,inverseTransformDirection(clearcoatNormal,viewMatrix));
 float facing=1.-clamp(dot(N,V),0.,1.),f5=facing*facing*facing*facing*facing,gloss=(1.-roughnessFactor)*(1.-roughnessFactor);
 vec3 schlick=mix(vec3(.06+.94*f5)*max(material.clearcoat,.35*gloss),material.specularColor,metalnessFactor*gloss);
 outgoingLight+=yardLights(kitAt,ray)*schlick*seen_*(1.-covered)*4.6*(1.-.93*day);
 // Plates, lenses and the reflectors behind them answer the headlamps.
 float back=returned(kitAt,N,V)*(1.-covered*.8);
 if(kind==14)outgoingLight+=diffuseColor.rgb*back*.85;
 else if(kind==8)outgoingLight+=vec3(.95,.030,.020)*back*(.25+1.1*ribs);
 else if(kind==9)outgoingLight+=vec3(.75,.21,.012)*back*(.2+.7*ribs);
 else if(kind==17||kind==11||kind==20)outgoingLight+=vec3(.5,.48,.44)*back*.5;
 if(scar>.35&&(kind==8||kind==9||kind==15||kind==17||kind==20||kind==11))outgoingLight=shatter(outgoingLight,q*vec2(38.,34.));
 else if(awake>0.){
  if(kind==8)outgoingLight+=vec3(1.5,.024,.010)*awake*(.34*ribs+2.2*guide+.10+braking*(.9+2.2*ribs))*(1.-.8*covered);
  else if(kind==15)outgoingLight+=vec3(2.6,2.75,3.)*awake;
  else if((kind==20||kind==11)&&localPos.z>frame.x)outgoingLight+=vec3(1.5,1.3,1.)*awake*(kind==20?2.6:.5);
 }
 #include <opaque_fragment>`)
 }
 return m
}

// Glass and the clear covers of the headlamps, drawn premultiplied.
export function glassFinish({uniforms,own,spots,coarse}){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.1,metalness:0,transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide})
 const mine={...own,...lampUniforms(spots)}
 m.forceSinglePass=true;m.userData.shared=true;m.customProgramCacheKey=()=>'fleet-glass'+coarse
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms,mine);vertex(shader)
  shader.fragmentShader=`${coarse?'#define COARSE_LIGHT\n':''}${common}${rime}`+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
 bool lens=made.x>9.5;
 ${weather}
 vec2 q=onView();float e=seams(q).y,open=clamp(skySeen,0.,1.);
 bool ends=abs(localNor.x)<.62,ahead_=ends&&z>-.2;
 // Black border where the glass is glued in, with a row of dots inside it.
 float wide=lens?0.:ends?.021:.005,border=(1.-smoothstep(wide-.0006,wide+.0006+pixel*.5,e))*step(.001,wide);
 if(ends&&!lens){vec2 g=fract(q/.0052)-.5;border=max(border,(1.-smoothstep(.0008,.0014+pixel,length(g)*.0052-.0016*(1.-smoothstep(wide,wide+.012,e))))*(1.-smoothstep(.002,.005,pixel)));}
 // Ice grows in from the seals. On a cold car it has closed the whole pane.
 float cold=wear.y*(lens?.55:1.);
 float ice=smoothstep(0.,1.,clamp((.004+.075*cold*(.3+lace)-e)*34.,0.,1.));
 float sheet_=rime(cold*.96,lace+.14*(runs-.36)-.08,fine.b)*(lens?.7:1.);
 // Two overlapping sweeps on a windscreen that has been used today.
 float up=(h-frame.w)*1.75;vec2 a=vec2(localPos.x-.50,up),b=vec2(localPos.x+.06,up);
 float swept=ahead_&&!lens?min(length(a),length(b))-.60:1.;
 float clean=(1.-smoothstep(-.015,.006,swept))*(1.-smoothstep(.45,.7,wear.y)),line=(1.-smoothstep(.003,.02,abs(swept)))*float(ahead_&&!lens);
 float salt=(wear.x*(.10+.30*smoothstep(.12,.7,speck)+.22*(grain-.3)+.10*broad)+.24*line*wear.x+film*.6)*(1.-.92*clean);
 float cover=clamp(max(max(ice*.93,sheet_*.95)*(1.-clean),salt),0.,.96);
 vec3 bloom_=mix(vec3(.33,.335,.35),vec3(.62,.70,.80),clamp(max(ice,sheet_)*1.2,0.,1.));
 float roughnessFactor=mix(.05,.75,cover);diffuseColor.rgb=bloom_;`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 tilt=(fine.rg-.505)*.8*cover*(1.-smoothstep(.003,.02,pixel));normal=normalize(normal+(viewMatrix*vec4(toWorld(flat_.x>flat_.z?vec3(0.,tilt.y,tilt.x):vec3(tilt.x,tilt.y,0.)),0.)).xyz);}`)
   .replace('#include <lights_fragment_begin>',`
 vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
 vec3 N=inverseTransformDirection(normal,viewMatrix),V=normalize(cameraPosition-kitAt);
 vec3 fallen=lightOn(kitAt,N,mix(open,1.,.3))+keyTint*max(0.,dot(N,keyDir)*.8+.12)*yardShade(kitAt+keyDir*1.5,N);
 vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);`)
   .replace('#include <lights_fragment_maps>',`
 #ifdef USE_ENVMAP
 radiance=getIBLRadiance(geometryViewDir,geometryNormal,.04+.5*cover)*mix(2.,1.35,day);
 #endif`)
   .replace('#include <opaque_fragment>',`
 vec3 ray=reflect(-V,N);float facing=1.-clamp(abs(dot(N,V)),0.,1.),f=facing*facing,mirror=clamp(.07+.93*f*f*facing,0.,1.);
 vec3 gloss=(radiance+min(yardLights(kitAt,ray)*2.6,vec3(4.))*(1.-.92*day))*mirror*(1.-.88*cover)*smoothstep(.05,.6,open);
 float sun_=pow(max(0.,dot(ray,keyDir)),900.)*(1.-cover);gloss+=keyTint*sun_*9.*mirror*8.;
 float tint=lens?.03:mix(.30,.20,float(ends));
 float solid=max(border,cover);
 gl_FragColor=vec4(bloom_*fallen*cover*(1.-border)+vec3(.0035)*border+gloss,1.-(1.-tint)*(1.-solid)*(1.-mirror));`)
   .replace('#include <fog_fragment>',`
 #ifdef USE_FOG
 float hazeWay=length(vHazeRay)*fogDensity;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vHazeRay)*gl_FragColor.a,1.-exp(-hazeWay*hazeWay));
 #endif`)
   .replace('#include <premultiplied_alpha_fragment>','')
 }
 return m
}
