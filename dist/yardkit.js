import * as T from './three.module.js'
import {CAST} from './yardlight.js'
import {skyLightGLSL,keyGLSL} from './daylight.js'
import {snowGLSL,carLightGLSL} from './snowfield.js'
import {siteGLSL,lampSites} from './site.js'

// Everything built stands in a few large meshes with one shared material. A
// vertex carries its own colour, gloss, metal and kind of surface, so a zinc
// post, a brick wall and a cushion of snow can be drawn in the same call.
const {max,min,abs,hypot,sin,cos,PI,floor,sqrt}=Math
export const kinds={paint:0,zinc:1,concrete:2,plastic:3,cladding:4,wood:5,brick:6,steel:7,light:8,pane:9,snow:10,reflex:11,ice:12,cloth:13,tiles:14,print:15,render:16,bark:17,leaf:18,straw:19,stone:20}
const colour=new T.Color
// night: a lamp that is only lit after dark. glow: 1 is as bright as paper.
export function paint(hex,rough=.5,metal=0,kind='paint',{glow=0,night=0,wear=.5}={}){
 colour.setHex(hex)
 const e=min(127,Math.round(sqrt(max(glow,night)/14)*127))
 return {c:[sqrt(colour.r)*255,sqrt(colour.g)*255,sqrt(colour.b)*255,rough*255].map(Math.round),t:[Math.round(metal*255),kinds[kind],night?e+128:e,Math.round(wear*255)]}
}
export const paints={
 zinc:paint(0xb4bbc0,.42,.85,'zinc'),dull:paint(0x8d959b,.55,.7,'zinc'),steel:paint(0xc9ced2,.22,.95,'steel'),iron:paint(0x2b3038,.5,.35),black:paint(0x15171b,.55,.05),
 rubber:paint(0x121316,.86,0,'plastic'),plastic:paint(0x24262b,.55,0,'plastic'),concrete:paint(0x8d8c88,.9,0,'concrete'),kerb:paint(0x9d9b95,.86,0,'concrete'),
 white:paint(0xe6e7e4,.45,0),yellow:paint(0xf0b323,.45,0),red:paint(0xa92318,.45,0),blue:paint(0x174a94,.42,0),orange:paint(0xd2541c,.5,0),
 snow:paint(0xe9eef4,.9,0,'snow'),lump:paint(0xe9eef4,.9,0,'snow',{wear:1}),ice:paint(0xcfe2ee,.08,0,'ice'),wood:paint(0x8a6a48,.75,0,'wood'),reflex:paint(0xf4f0e4,.3,0,'reflex'),
 lamp:paint(0xffe3b8,.4,0,'light',{night:9}),tube:paint(0xeaf4ff,.4,0,'light',{glow:5}),warm:paint(0xffd9a0,.4,0,'light',{night:6})
}

// Words on a plate. Equal words give the same function back, so that a sign
// that is used many times only takes one place on the printed sheet.
const words=new Map
export function lettering(text,ink,back=null,{size=.8,font='900',face='Arial',rim=0,wide=false}={}){
 const key=[text,ink,back,size,font,face,rim,wide].join('|')
 if(!words.has(key))words.set(key,(c,W,H)=>{
  c.clearRect(0,0,W,H)
  if(back){c.fillStyle=back;c.fillRect(0,0,W,H)}
  if(rim){c.strokeStyle=ink;c.lineWidth=H*rim;c.strokeRect(H*rim*1.2,H*rim*1.2,W-H*rim*2.4,H-H*rim*2.4)}
  c.fillStyle=ink;c.textAlign='center';c.font=font+' '+H*size+'px '+face
  const room=W-H*(rim?.5:.12),long=c.measureText(text).width
  c.translate(W/2,H*(.5+size*.36));if(long>room||wide)c.scale(room/long,1);c.fillText(text,0,0)
 })
 return words.get(key)
}

const surface=`
 vec3 kitN=inverseTransformDirection(normal,viewMatrix),kitBase=kitN,kitV=normalize(cameraPosition-kitAt);
 int kitKind=int(kitTrait.y*255.+.5);
 float kitFar=length(cameraPosition-kitAt),kitPix=max(length(dFdx(kitAt)),length(dFdy(kitAt))),kitWear=kitTrait.w;
 vec3 kitA=abs(kitN);
 // Lay the detail textures on the side that the surface faces most.
 bool kitTop=kitA.y>.66,kitSide=kitA.x>kitA.z;
 vec2 kitUV=kitTop?kitAt.xz:kitSide?vec2(kitAt.z,kitAt.y):vec2(kitAt.x,kitAt.y);
 vec3 kitX=kitTop?vec3(1.,0.,0.):kitSide?vec3(0.,0.,1.):vec3(1.,0.,0.),kitY=kitTop?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec4 worn=texture2D(wearMap,kitUV*.5),stain=texture2D(wearMap,kitUV*.113+.37);
 vec2 dent=worn.xy*2.-1.;
 float runs=worn.a,near_=1.-smoothstep(.004,.03,kitPix);
 vec3 base=diffuseColor.rgb;
 float splash=(1.-smoothstep(.1,1.1,kitAt.y))*(1.-kitTop_)*(.35+.9*stain.a);
 if(kitKind==0){base*=.93+.14*stain.a;roughnessFactor+=.12*(worn.a-.5)*kitWear;dent*=.10;}
 else if(kitKind==1){
  // Hot-dip zinc: flakes at close range, grey stains further away.
  base*=mix(1.,.72+.5*worn.b,near_*.8+.1)*(.86+.24*stain.a);roughnessFactor+=.22*(worn.b-.45)*near_+.14*(stain.a-.4);dent*=.12;
 }else if(kitKind==2){
  float pore=texture2D(wearMap,kitUV*1.7).a;
  base*=.72+.36*stain.a+.22*(pore-.5)*near_;dent*=.55;
  float damp=1.-smoothstep(.0,.35+.3*stain.a,kitAt.y);
  base*=1.-.38*damp*(1.-kitTop_);roughnessFactor-=.25*damp;
 }else if(kitKind==3){base*=.92+.16*stain.a;dent*=.16;}
 else if(kitKind==4){
  // Profiled steel sheet with 25 cm ribs, joints and running dirt.
  float u=kitSide?kitAt.z:kitAt.x,w=fract(u*4.),blur=clamp(kitPix*4.*2.2,0.,1.);
  float rise=smoothstep(.0,.12,w)-smoothstep(.5,.62,w),slope_=(1.-smoothstep(.05,.075,abs(w-.06)))-(1.-smoothstep(.05,.075,abs(w-.56)));
  kitN=normalize(kitN-kitX*slope_*.8*(1.-blur));
  base*=mix(1.,.80+.28*rise,1.-blur*.65)*(.84+.3*texture2D(wearMap,vec2(u*.41,kitAt.y*.07)).a);
  float joint=abs(fract(kitAt.y/3.1)-.5);base*=1.-.35*(1.-smoothstep(.002,.006+kitPix*.3,joint));
  roughnessFactor+=.1*(stain.a-.5);dent*=.06;
 }else if(kitKind==5){
  float grainline=texture2D(wearMap,vec2(kitUV.y*.22,kitUV.x*1.9)).a;
  base*=.6+.75*grainline;dent*=.35;
 }else if(kitKind==6){
  float row=kitUV.y/.075,shift=mod(floor(row),2.)*.5,col=kitUV.x/.25+shift;
  vec2 m=min(fract(vec2(col,row)),1.-fract(vec2(col,row)))*vec2(.25,.075);
  float gap=1.-smoothstep(.004,.008+kitPix*.7,min(m.x,m.y)),id=fract(sin(dot(floor(vec2(col,row)),vec2(12.99,78.23)))*4375.5);
  gap*=1.-smoothstep(.02,.07,kitPix);
  base=mix(base*(.72+.5*id),vec3(.36,.345,.33),gap*.85)*(.85+.25*stain.a);dent*=.6;
 }else if(kitKind==7){roughnessFactor+=.12*(worn.a-.5);dent*=.05;}
 else if(kitKind==9){base*=.5;dent*=.02;}
 else if(kitKind==11){dent*=0.;}
 else if(kitKind==12){dent*=.8;}
 else if(kitKind==13){base*=.84+.3*texture2D(wearMap,kitUV*2.3).a;dent*=.4;}
 else if(kitKind==14){
  // Clay tiles in rows down the roof.
  float u=(kitSide?kitAt.z:kitAt.x)/.24,r=(kitSide?kitAt.x:kitAt.z)/.36,blur=smoothstep(.05,.2,kitPix);
  base*=mix(.62+.5*sin(3.14159*fract(u))*(.55+.45*smoothstep(0.,.25,fract(r))),.9,blur)*(.8+.35*stain.a);
  kitN=normalize(kitN+(kitSide?vec3(0.,0.,1.):vec3(1.,0.,0.))*cos(3.14159*fract(u))*.5*(1.-blur));dent*=.3;
 }else if(kitKind==15){
  vec4 ink=texture2D(printMap,kitUV2);
  if(ink.a<.4)discard;
  base=ink.rgb*base;dent*=.02;
 }else if(kitKind==16){base*=.9+.15*stain.a;dent*=.25;}
 else if(kitKind==19){
  // Straw: stalk beside stalk along the bundle, with dark gaps in between.
  // Bales and reeds have no ink UVs. Give the sampler a real footprint
  // on these faces or invalid HDR values can bleed into the car's reflection.
  vec2 strawUV=dot(kitUV2,kitUV2)>0.?kitUV2:kitUV.yx;
  float stalk=texture2D(wearMap,vec2(strawUV.x*9.,strawUV.y*.21)).a,clump=texture2D(wearMap,vec2(strawUV.x*2.3+.4,strawUV.y*.13+strawUV.x*.3)).a;
  base*=(.34+.95*smoothstep(.12,.72,stalk))*(.72+.55*clump);base=mix(base,base.rgr*vec3(1.05,.86,.42),.35*clump);dent*=.8;
 }
 else if(kitKind==20){
  // Granite: pale feldspar and dark mica, old cracks, and moss and lichen on
  // the shoulders where it stays damp.
  vec4 g=texture2D(grainMap,kitUV*1.3),w=texture2D(driftMap,kitUV*.47+.2),k=texture2D(driftMap,kitUV.yx*1.9+.6);
  float close_=1.-smoothstep(.006,.035,kitPix),speck=smoothstep(.54,.76,g.b)*close_,mica=(1.-smoothstep(.20,.40,g.b))*close_;
  base*=.70+.62*w.b;base=mix(base,vec3(.46,.42,.39),speck*.42);base*=1.-.52*mica;
  float crack=(1.-smoothstep(.006,.040,abs(w.a-.47+.05*(k.b-.5))))*(1.-smoothstep(.02,.09,kitPix));base*=1.-.66*crack;
  float lichen=smoothstep(.60,.78,k.b*.6+w.a*.45)*.55,moss=smoothstep(.25,.85,kitBase.y*.75+(w.b-.42)*1.7+(k.b-.5)*.5)*(.22+.78*kitWear);
  base=mix(base,vec3(.40,.42,.35),lichen*(1.-moss));base=mix(base,mix(vec3(.036,.047,.014),vec3(.105,.118,.030),g.b*.6+k.b*.5),moss*.88);
  dent=dent*.3+(g.xy*2.-1.)*.55*close_+(k.xy*2.-1.)*(.85+.6*moss);roughnessFactor=.93-.12*speck;
 }
 else if(kitKind==17){base*=.4+1.1*texture2D(wearMap,vec2(kitUV.x*3.1,kitUV.y*.35)).a;dent*=1.2;}
 else if(kitKind==18){
  // Clipped branches: dark gaps, dull green tips and frost on the outermost.
  float tuft=texture2D(driftMap,kitUV*1.9).b,tip=texture2D(wearMap,kitUV*2.7).b*texture2D(wearMap,kitUV*1.3+.4).a;
  base*=.35+3.4*tuft*tip;base=mix(base,vec3(.62,.67,.72),smoothstep(.40,.72,tuft*.8+tip*.4+.26*kitBase.y+.12*stain.a)*.8);dent*=1.6;
 }
 if(kitKind!=10)kitN=normalize(kitN-(kitX*dent.x+kitY*dent.y)*.5*(1.-smoothstep(.01,.06,kitPix)));
 // Road film and salt at the bottom, rust where water runs from bolts.
 if(kitKind<8||kitKind==16){
  base=mix(base,vec3(.24,.225,.205),splash*.42*(.4+.6*kitWear));roughnessFactor+=splash*.2;
  float rust=smoothstep(.62,.8,runs*.6+stain.a*.55)*kitWear*(kitKind==1||kitKind==0?1.:0.);
  base=mix(base,vec3(.16,.066,.028),rust*.35);
  // Hoar frost on the windward side and fresh snow on every ledge.
  float ledge=smoothstep(.62,.93,kitBase.y),blown=smoothstep(.25,.95,dot(kitBase,vec3(-.94,.18,-.27)));
  // Two scales at once, so that no patch of snow comes back along a wall.
  float cling=texture2D(driftMap,kitUV*.31+kitBase.xz).b*.6+texture2D(driftMap,kitUV.yx*.083+.37).b*.4;
  float white=max(ledge*smoothstep(.22,.5,cling+ledge*.22),blown*smoothstep(.36,.66,cling)*.24)*(1.-kitShelter);
  base=mix(base,vec3(.78,.82,.86),white*.93);metalnessFactor*=1.-white;roughnessFactor=mix(roughnessFactor,.9,white);
 }
 diffuseColor.rgb=base;roughnessFactor=clamp(roughnessFactor,.05,1.);
`

// lofty: for things that lie on top of something and see the whole sky.
export function kitMaterial({uniforms,textures,coarse,pane=false,lofty=false}){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:1,side:pane?T.DoubleSide:T.FrontSide,...pane?{transparent:true,depthWrite:false,premultipliedAlpha:true}:{}})
 m.customProgramCacheKey=()=>'kit'+coarse+pane+lofty
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms,{wearMap:{value:textures.wear},grainMap:{value:textures.grain},driftMap:{value:textures.drift}})
  shader.vertexShader=`attribute vec4 tint,lamp;attribute vec4 trait;attribute vec2 inkUV;
  #ifdef USE_INSTANCING
  attribute vec4 instLamp,instTint;
  #endif
  varying vec4 kitTint,kitLamp;varying vec4 kitTrait;varying vec3 kitAt;varying vec2 kitUV2;varying float kitTop_;
  `+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vec4 kitWorld=vec4(transformed,1.);vec3 kitUp=objectNormal;kitTint=tint;kitTint.rgb*=tint.rgb;kitLamp=lamp;
  #ifdef USE_INSTANCING
  kitWorld=instanceMatrix*kitWorld;kitUp=mat3(instanceMatrix)*kitUp;kitLamp*=instLamp;kitTint.rgb*=instTint.rgb;
  #endif
  kitAt=(modelMatrix*kitWorld).xyz;kitTrait=trait;kitUV2=inkUV;kitTop_=smoothstep(.5,.85,normalize(kitUp).y);`)
  shader.fragmentShader=`${coarse?'#define COARSE_LIGHT\n':''}varying vec4 kitTint,kitLamp;varying vec4 kitTrait;varying vec3 kitAt;varying vec2 kitUV2;varying float kitTop_;
  uniform sampler2D wearMap,grainMap,driftMap,yardMap,printMap;uniform float day,skyGain,eve;uniform vec3 lampTint,shopTint,coldTint;
  ${siteGLSL}${skyLightGLSL}${keyGLSL}${snowGLSL}${carLightGLSL}
  `+shader.fragmentShader
   .replace('#include <color_fragment>','diffuseColor.rgb*=kitTint.rgb;')
   .replace('#include <metalnessmap_fragment>',`float metalnessFactor=kitTrait.x;roughnessFactor=kitTint.a;
   vec4 kitYard=texture2D(yardMap,siteUV(kitAt.xz)),kitWide=textureLod(yardMap,siteUV(kitAt.xz),clamp(log2(1.+kitAt.y*4.),0.,5.));kitYard.rgb*=kitYard.rgb*2.;kitWide.rgb*=kitWide.rgb*2.;
   // The map holds the light on the ground. Higher up a thing sees over what
   // stands next to it, and gets the light from a wider patch below.
   kitYard.a=mix(kitYard.a,max(kitYard.a,textureLod(yardMap,siteUV(kitAt.xz),3.4).a),smoothstep(.12,.7,kitAt.y));${lofty?'kitYard.a=1.;':''}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   // How closed in a place is. Ledges high above the ground are always open.
   float kitShelter=(1.-smoothstep(.2,.55,kitYard.a))*(1.-smoothstep(2.4,5.2,kitAt.y));
   ${surface}
   normal=normalize((viewMatrix*vec4(kitN,0.)).xyz);`)
   .replace('#include <lights_fragment_begin>',`
   vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
   float kitOpen=mix(kitYard.a,1.,smoothstep(1.,6.,kitAt.y)*smoothstep(-.4,.4,kitBase.y));
   // The snow on a parked car throws its shadow with a coarser copy, which
   // reaches out through the fine one here and there.
   float kitSun=yardShade(kitAt+(kitBase+keyDir)*(kitKind==10?.06:0.),kitBase),kitFace=max(0.,dot(kitN,keyDir));
   vec3 kitGround=lampTint*kitWide.r+shopTint*kitWide.g+coldTint*kitWide.b;
   vec3 kitLamps=lampTint*kitLamp.r*kitLamp.r*2.5+shopTint*kitLamp.g*kitLamp.g*2.5+coldTint*kitLamp.b*kitLamp.b*2.5;
   vec3 kitBeams=headlamps(kitAt,kitN,.02,day)+taillamps(kitAt,kitN,day)+blaze(kitAt,kitN);
   // Light from the sky, from the lamps and what the snow throws back up.
   vec3 kitDiffuse=skyLight(kitN)*skyGain*kitOpen+kitGround*max(0.,.42-.42*kitN.y)*.7+kitLamps+kitBeams;
   reflectedLight.directDiffuse+=kitDiffuse*material.diffuseColor;
   if(kitFace>0.&&dot(keyTint,vec3(1.))>.001){
    IncidentLight directLight;directLight.direction=normalize((viewMatrix*vec4(keyDir,0.)).xyz);directLight.color=keyTint*PI*kitSun;directLight.visible=true;
    RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
   }
   vec3 iblIrradiance=vec3(0.),irradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.);`)
   .replace('#include <lights_fragment_maps>',`
   #ifdef USE_ENVMAP
   radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*(.3+.7*kitOpen);
   #endif`)
   .replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',`
   vec3 outgoingLight=totalDiffuse+totalSpecular;
   if(kitKind==10||kitKind==12){
    // Snow that lies on things follows the same rules as snow on the ground.
    vec4 g=texture2D(grainMap,kitUV/.8),k=texture2D(driftMap,kitUV*.11+.2);
    vec2 s=(g.xy*2.-1.)*.42*near_+(k.xy*2.-1.)*.3*(1.-smoothstep(.02,.16,kitPix));
    // A loose block is rough. It is lit from above and dark where it meets the
    // ground, and gets the same light from the lamps as the snow around it.
    float block=step(.9,kitWear),foot=1.;
    if(block>0.){s+=(texture2D(driftMap,kitUV*.83+.1).xy*2.-1.)*.62*(1.-smoothstep(.01,.08,kitPix));foot=.66+.34*smoothstep(-.7,.3,kitBase.y);}
    vec3 n=normalize(kitBase-kitX*s.x-kitY*s.y),bleed=vec3(.07,.12,.19);
    vec3 key=max(vec3(0.),(dot(n,keyDir)+bleed)/(1.+bleed));
    vec3 light_=(skyLight(n)*skyGain*kitOpen*(.86+.28*k.b)+kitGround*max(0.,.4-.4*n.y)+(block>0.?kitGround*(.62+.5*max(0.,n.y*.75+.25)):kitLamps))*foot+kitBeams+keyTint*key*kitSun;
    vec3 c=vec3(.83,.865,.905)*kitTint.rgb*1.16*light_*(.97+.06*(g.b-.5));
    vec3 h=normalize(kitV+keyDir);
    if(kitFar<30.)c+=keyTint*kitSun*glint(kitUV,normalize(vec3(dot(h,kitX),dot(h,kitBase),dot(h,kitY))),kitPix)*4.*(1.-smoothstep(16.,30.,kitFar));
    if(kitKind==12){
     // Clear ice. What shows is the light behind it, bent on the way in and
     // coloured by the ice, with clouds of air and old cracks inside.
     float rim=pow(1.-abs(dot(kitN,kitV)),2.6);vec3 in_=refract(-kitV,kitN,.76);
     vec2 inside=vec2(dot(in_,kitX),dot(in_,kitY))*.16;
     vec4 deep_=texture2D(driftMap,(kitUV+inside)*.61+.13),fine_=texture2D(driftMap,(kitUV+inside*.45)*2.3+.4);
     float air=smoothstep(.50,.86,deep_.b*.72+fine_.b*.36),split=(1.-smoothstep(.004,.030,abs(fine_.a-.47)))*smoothstep(.45,.7,deep_.a)*near_;
     vec3 water=pow(kitTint.rgb,vec3(1.5)),through=skyLight(normalize(vec3(in_.x,abs(in_.y)*.6+.12,in_.z)))*skyGain*(.3+.7*kitOpen)*(.24+.30*max(0.,kitBase.y*.5+.5));
     c=through*water+light_*(air*.42+split*.30)*vec3(.62,.74,.78)+keyTint*kitSun*water*pow(max(0.,dot(-kitV,keyDir)),4.)*1.1;
     // Water that froze as it ran is white with air, in streaks down the fall.
     if(kitWear<.3){float run_=texture2D(driftMap,vec2(kitUV.x*1.7,kitUV.y*.16)+.3).b,milk=clamp(.34+.75*(run_-.35)+.30*air,.12,.85);c=mix(c,light_*vec3(.60,.75,.82)*(.72+.40*run_),milk);}
     c=mix(c,skyLight(reflect(-kitV,kitN))*skyGain*(.3+.7*kitOpen),.04+.62*rim)+totalSpecular*1.6;
    }
    outgoingLight=c;
   }
   if(kitKind==11){
    // Reflective tape sends the headlights straight back to the car.
    vec3 toCar=normalize(vec3(pos.x,.75,pos.y)-kitAt);
    float back=smoothstep(.80,.995,dot(toCar,kitV))*smoothstep(.0,.35,dot(kitBase,toCar)),ahead=smoothstep(.55,.9,dot(normalize(kitAt.xz-pos),dir)),away=length(kitAt.xz-pos);
    outgoingLight+=kitTint.rgb*back*ahead*(.95+4.1*mainBeam)*(1.-.85*day)/(1.+away*away*.0011);
   }
   // Lit surfaces: lamps that follow the hour, and signs that never sleep.
   float kitLevel=kitTrait.z*255.;bool kitNight=kitLevel>127.5;kitLevel=(kitNight?kitLevel-128.:kitLevel)/127.;
   // A lamp that somebody has driven into is out.
   outgoingLight+=diffuseColor.rgb*kitLevel*kitLevel*14.*kitLamp.a*(kitNight?eve:mix(1.,.62,day));`)
   .replace('#include <opaque_fragment>',pane?`
   // Glass adds its reflection and frost, and lets the rest through.
   float edgeOn=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
   float rime=clamp(kitTint.a*smoothstep(.34,.78,texture2D(driftMap,kitUV*.7).b+worn.a*.25)+.04,0.,.9);
   vec3 frosted=vec3(.8,.85,.9)*(skyLight(kitN)*skyGain*kitOpen+kitGround*.4+kitLamps+kitBeams+keyTint*kitSun*.4)*rime;
   float cover=clamp(rime*.8+.08+.5*edgeOn,0.,1.);
   gl_FragColor=vec4(totalSpecular+frosted*.8+kitTint.rgb*.015*(1.-rime),cover);`:'#include <opaque_fragment>')
   .replace('#include <fog_fragment>',pane?`
   #ifdef USE_FOG
   float hazeWay=length(vHazeRay)*fogDensity;
   gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vHazeRay)*gl_FragColor.a,1.-exp(-hazeWay*hazeWay));
   #endif`:'#include <fog_fragment>')
   .replace('#include <premultiplied_alpha_fragment>',pane?'':'#include <premultiplied_alpha_fragment>')
 }
 return m
}

// ── Builder ──
// Simple solids go straight into arrays, already in world position. A box has
// its corners cut and its normals smoothed over the cut, which costs nothing
// and gives every edge a highlight.
const M=new T.Matrix4,Q=new T.Matrix4,v=new T.Vector3,e=new T.Euler,one=new T.Vector3(1,1,1),q=new T.Quaternion,o=new T.Vector3
class Batch{constructor(){this.p=[];this.n=[];this.c=[];this.t=[];this.u=[];this.f=[]}}
const boxCache=new Map
function chamfered(w,h,d,r){
 const key=[w,h,d,r].map(x=>x.toFixed(4)).join()
 if(boxCache.has(key))return boxCache.get(key)
 const p=[],n=[],f=[],s=[w/2,h/2,d/2],id=[]
 for(let a=0;a<3;a++)for(const k of [-1,1]){
  const b=(a+1)%3,c=(a+2)%3,start=p.length/3
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const q=[0,0,0],m=[0,0,0];q[a]=k*s[a];q[b]=i*(s[b]-r);q[c]=j*(s[c]-r);m[a]=k
   p.push(...q);n.push(...m);id.push([a,k,b,i,c,j])
  }
  k>0?f.push(start,start+1,start+2,start,start+2,start+3):f.push(start,start+2,start+1,start,start+3,start+2)
 }
 if(r>0){
  const at=(a,k,b,i,c,j)=>id.findIndex(q=>q[0]===a&&q[1]===k&&(q[2]===b?q[3]===i&&q[5]===j:q[3]===j&&q[5]===i))
  const face=(...l)=>{
   const [A,B,C]=l.slice(0,3).map(i=>new T.Vector3().fromArray(p,i*3)),N=new T.Vector3().subVectors(B,A).cross(C.clone().sub(A))
   const flip=N.dot(A.add(B).add(C))<0
   for(let i=1;i+1<l.length;i++)flip?f.push(l[0],l[i+1],l[i]):f.push(l[0],l[i],l[i+1])
  }
  for(let a=0;a<3;a++){
   const b=(a+1)%3,c=(a+2)%3
   for(const k of [-1,1])for(const i of [-1,1])face(at(a,k,b,i,c,-1),at(a,k,b,i,c,1),at(b,i,a,k,c,1),at(b,i,a,k,c,-1))
  }
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])face(at(0,i,1,j,2,k),at(1,j,0,i,2,k),at(2,k,0,i,1,j))
 }
 const g={p,n,f};boxCache.set(key,g);return g
}
const roundCache=new Map
function round(r0,r1,h,n,caps){
 const key=[r0,r1,h,n,caps].join()
 if(roundCache.has(key))return roundCache.get(key)
 const p=[],m=[],f=[],lean=(r0-r1)/h,l=hypot(1,lean)
 for(let i=0;i<=n;i++){
  const a=i/n*2*PI,s=sin(a),c=cos(a)
  p.push(r0*s,-h/2,r0*c,r1*s,h/2,r1*c);m.push(s/l,lean/l,c/l,s/l,lean/l,c/l)
  if(i){const k=i*2;f.push(k-2,k,k-1,k-1,k,k+1)}
 }
 if(caps)for(const [y,r,k] of [[-h/2,r0,-1],[h/2,r1,1]]){
  if(r<.0005||caps===1&&k<0)continue
  const start=p.length/3
  for(let i=0;i<n;i++){const a=i/n*2*PI;p.push(r*sin(a),y,r*cos(a));m.push(0,k,0)}
  for(let i=2;i<n;i++)k>0?f.push(start,start+i-1,start+i):f.push(start,start+i,start+i-1)
 }
 const g={p,n:m,f};roundCache.set(key,g);return g
}

// Only the first count instances are drawn. A hidden mesh can go several
// camera updates without a draw, so replace any pending range.
export function updatePrefix(attribute,count){
 attribute.clearUpdateRanges()
 if(!count)return
 if(count<attribute.count)attribute.addUpdateRange(0,count*attribute.itemSize)
 attribute.needsUpdate=true
}

export function createKit({scene,uniforms,textures,coarse,anisotropy=8}){
 const tiles=new Map,atlasSize=coarse?2048:4096
 const page=document.createElement('canvas');page.width=page.height=atlasSize
 const pen=page.getContext('2d'),print=new T.CanvasTexture(page)
 Object.assign(print,{colorSpace:T.SRGBColorSpace,anisotropy,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,flipY:false})
 const shelves=[],inked=new Map
 const shared={...uniforms,printMap:{value:print}}
 const solid=kitMaterial({uniforms:shared,textures,coarse}),glass=kitMaterial({uniforms:shared,textures,coarse,pane:true})
 // Reserve room on the printed sheet. draw gets a context in pixels of w × h,
 // and the same drawing in the same size is only kept once.
 function ink(w,h,draw){
  const k=coarse?.5:1,W=Math.ceil(w*k),H=Math.ceil(h*k),seen=inked.get(draw)?.find(r=>r.W===W&&r.H===H)
  if(seen)return seen.uv
  const fits=l=>l.h>=H&&l.x+W+4<=atlasSize,close=shelves.filter(l=>fits(l)&&l.h<=H*1.25+6).sort((a,b)=>a.h-b.h)[0]
  let row=close
  if(!row){
   const y=shelves.length?shelves.at(-1).y+shelves.at(-1).h+4:2,tall=Math.ceil(H/12)*12
   if(y+tall+2<=atlasSize)shelves.push(row={x:2,y,h:tall})
   else row=shelves.filter(fits).sort((a,b)=>a.h-b.h)[0]
  }
  if(!row){console.warn('No room left on the sheet of signs');return [0,0,0,0]}
  const {x,y}=row;row.x+=W+4
  pen.save();pen.beginPath();pen.rect(x-1,y-1,W+2,H+2);pen.clip();pen.translate(x,y);pen.scale(k,k);draw(pen,w,h);pen.restore()
  const uv=[(x+.5)/atlasSize,(y+.5)/atlasSize,(x+W-.5)/atlasSize,(y+H-.5)/atlasSize]
  inked.set(draw,[...inked.get(draw)??[],{W,H,uv}]);return uv
 }
 // Things that can come loose lie in meshes of their own. Each one remembers
 // which corners are its, so that it can be moved, see breakables.js.
 const things=[]
 // Things that stand firm but can be bent out of shape, and every mesh that has
 // been built, for the marks that a crash leaves. See ruin.js.
 const pliants=[],meshes=[]
 let target=null,apart=null
 function batch(x,z,fine,pane){
  if(target)return target
  if(apart){x=apart.x;z=apart.z}
  const size=fine?36:apart?144:72,key=(apart?'l':'')+(pane?'p':fine?'f':'b')+floor(x/size)+','+floor(z/size)
  if(!tiles.has(key))tiles.set(key,Object.assign(new Batch,{fine,pane}))
  const b=tiles.get(key);if(apart&&!apart.spans.has(b))apart.spans.set(b,b.p.length/3)
  return b
 }
 function place(parent){
  const base=parent.clone(),det=base.determinant()<0
  let detail=false
  // Add a shape in local coordinates, moved by m and then by the base.
  function put(g,m,paint,pane=false,uv=null){
   M.multiplyMatrices(base,m);o.setFromMatrixPosition(M)
   const b=batch(o.x,o.z,detail,pane),start=b.p.length/3,el=M.elements,{p,n,f}=g
   for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    b.p.push(el[0]*x+el[4]*y+el[8]*z+el[12],el[1]*x+el[5]*y+el[9]*z+el[13],el[2]*x+el[6]*y+el[10]*z+el[14])
    const a=n[i],c=n[i+1],d=n[i+2]
    v.set(el[0]*a+el[4]*c+el[8]*d,el[1]*a+el[5]*c+el[9]*d,el[2]*a+el[6]*c+el[10]*d).normalize()
    b.n.push(v.x,v.y,v.z);b.c.push(...paint.c);b.t.push(...paint.t)
    if(uv)b.u.push(uv[i/3*2],uv[i/3*2+1]);else b.u.push(0,0)
   }
   for(let i=0;i<f.length;i+=3)det?b.f.push(start+f[i],start+f[i+2],start+f[i+1]):b.f.push(start+f[i],start+f[i+1],start+f[i+2])
  }
  const turn=(x,y,z,{rx=0,ry=0,rz=0}={})=>new T.Matrix4().compose(o.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one)
  const kit={
   // Details are only drawn close to the camera and never in reflections.
   fine(on=true){detail=on;return kit},
   at(x,y,z,ry=0,rx=0,rz=0){const k=place(Q.multiplyMatrices(base,turn(x,y,z,{rx,ry,rz})));k.fine(detail);return k},
   mirror(){return place(Q.multiplyMatrices(base,new T.Matrix4().makeScale(-1,1,1)))},
   box(x,y,z,w,h,d,paint,opt={}){
    const r=min(opt.r??min(.012,w*.16,h*.16,d*.16),w*.49,h*.49,d*.49)
    put(chamfered(w,h,d,r),turn(x,y,z,opt),paint);return kit
   },
   cyl(x,y,z,r,h,paint,opt={}){put(round(r,opt.r2??r,h,opt.n??(detail?8:12),opt.caps??2),turn(x,y,z,opt),paint);return kit},
   // A pipe through points in space.
   tube(points,r,paint,{n=6,closed=false,bend=.16,step=2,along=false}={}){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'catmullrom',bend)
    const g=new T.TubeGeometry(curve,max(1,Math.round(points.length*step)),r,n,closed)
    const uv=along?g.attributes.uv.array.map((_,i,a)=>a[i^1]):null
    put({p:g.attributes.position.array,n:g.attributes.normal.array,f:g.index.array},new T.Matrix4,paint,false,uv);g.dispose();return kit
   },
   // A straight bar between two points.
   bar(a,b,r,paint,n=6){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length()
    put(round(r,r,l,n,2),new T.Matrix4().compose(A.add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),one),paint);return kit
   },
   // Sheet between rows of points. flat keeps the facets. along tells the
   // material how far round and how far along each point is.
   sheet(rows,paint,{flat=false,flip=false,pane=false,along=false}={}){
    const p=[],f=[],w=rows[0].length
    rows.forEach((row,j)=>row.forEach((pt,i)=>{p.push(...pt);if(i&&j){const a=j*w+i;flip?f.push(a-w-1,a,a-w,a-w-1,a-1,a):f.push(a-w-1,a-w,a,a-w-1,a,a-1)}}))
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(f)
    if(flat)g=g.toNonIndexed();g.computeVertexNormals()
    put({p:g.attributes.position.array,n:g.attributes.normal.array,f:g.index?.array??Array.from({length:p.length&&g.attributes.position.count},(_,i)=>i)},new T.Matrix4,paint,pane,along?rows.flatMap((row,j)=>row.flatMap((_,i)=>[i/(w-1),j/(rows.length-1)])):null);return kit
   },
   mesh(g,paint,opt={}){
    put({p:g.attributes.position.array,n:g.attributes.normal.array,f:g.index?.array??Array.from({length:g.attributes.position.count},(_,i)=>i)},opt.matrix??turn(opt.x??0,opt.y??0,opt.z??0,opt),paint);return kit
   },
   quad(x,y,z,w,h,paint,opt={}){
    put({p:[-w/2,-h/2,0,w/2,-h/2,0,w/2,h/2,0,-w/2,h/2,0],n:[0,0,1,0,0,1,0,0,1,0,0,1],f:[0,1,2,0,2,3]},turn(x,y,z,opt),paint,opt.pane,opt.uv);return kit
   },
   pane(x,y,z,w,h,frost=.4,opt={}){return kit.quad(x,y,z,w,h,paint(0x9fc0cc,frost,0,'pane'),{...opt,pane:true})},
   // Printed text or graphics on a flat plate.
   print(x,y,z,w,h,px,draw,opt={}){
    const [a,b,c,d]=opt.ink??ink(px,Math.round(px*h/w),draw)
    return kit.quad(x,y,z,w,h,opt.paint??paint(opt.tone??0xffffff,opt.rough??.42,0,'print',{glow:opt.glow??0,night:opt.night??0}),{...opt,uv:[a,d,c,d,c,b,a,b]})
   },
   ink,
   // A cushion of snow with a soft rim that hangs over the edge a little.
   cap(x,y,z,w,d,h=.12,opt={}){
    const nx=opt.nx??max(2,min(coarse?14:26,Math.round(w/(opt.cell??.42)))),nz=opt.nz??max(2,min(coarse?14:26,Math.round(d/(opt.cell??.42))))
    const seed=x*3.7+z*1.9+y,over=opt.over??min(.05,h*.35),rows=[]
    const wob=(a,b)=>.5+.25*sin(a*2.1+seed)+.17*sin(b*2.7-seed*1.3+a)+.12*sin(a*5.3+b*4.1+seed*2)
    for(let j=-1;j<=nz+1;j++)rows.push(Array.from({length:nx+3},(_,k)=>{
     const i=k-1,rim=i<0||j<0||i>nx||j>nz,u=max(0,min(1,i/nx)),t=max(0,min(1,j/nz)),X=(u-.5)*(w+2*over),Z=(t-.5)*(d+2*over)
     const edge=min(1,min(u,1-u)*w/(h*1.5+.02),min(t,1-t)*d/(h*1.5+.02)),soft=sqrt(max(0,1-(1-edge)**2)),n=wob(X+x,Z+z)
     const pull=rim?0:(1-soft)*over*.9
     return [X-Math.sign(X)*pull,rim?-over*(.4+.9*n):h*(.32+.68*soft)*(.62+.76*n)*(edge<=0?.45:1),Z-Math.sign(Z)*pull]
    }))
    return kit.at(x,y,z,opt.ry??0,opt.rx??0,opt.rz??0).sheet(rows,opt.paint??paints.snow,{flip:true})
   },
   // Icicles along an edge, longest where the sun has reached.
   icicles(a,b,count,long=.4,seed=1){
    let k=(abs(seed)*9301+7)%233280;const rand=()=>((k=(k*9301+49297)%233280)/233280)
    const fine=detail;kit.fine()
    for(let i=0;i<count;i++){
     const t=(i+rand())/count,l=long*(.12+.88*rand()**2.2),r=.008+.02*l/long*rand()+.004
     const p=a.map((x,j)=>x+(b[j]-x)*t)
     kit.cyl(p[0],p[1]-l/2,p[2],.0015,l,paints.ice,{r2:r,n:5,caps:0,rx:.05*(rand()-.5),rz:.05*(rand()-.5)})
    }
    kit.fine(fine);return kit
   },
   // Everything that build adds is one thing that the car can knock loose.
   // spec says what it is like, in the coordinates of this place.
   loose(spec,build){
    const el=base.elements,own=apart;apart={x:el[12],z:el[14],spans:new Map}
    build(place(base).fine(detail));const thing={...spec,x:el[12],y:el[13],z:el[14],yaw:Math.atan2(el[8],el[0]),spans:[...apart.spans].map(([b,from])=>({b,from,to:b.p.length/3}))}
    apart=own;things.push(thing);return thing
   },
   // The same for what stands firm and only bends. id says which it is.
   pliant(spec,build){const n=things.length,t=kit.loose(spec,build);things.splice(n);pliants.push(t);return kit},
   // Collect everything that build adds as one shape that can be repeated.
   prototype(build){
    const old=target;target=new Batch;build(place(new T.Matrix4));const b=target;target=old
    return geometry(b,null)
   }
  }
  return kit
 }
 // Light from the fixed lamps is worked out once for every corner.
 const lights=[]
 const light=(x,y,z,power,channel,flood)=>lights.push([x,y,z,power,channel,flood])
 for(const [x,y,z,w] of lampSites)light(x,y,z,w,0,true)
 function lampAt(x,y,z,nx,ny,nz,near,out){
  out[0]=out[1]=out[2]=0
  for(const [a,b,c,power,channel,flood] of near){
   const dx=a-x,dy=b-y,dz=c-z,d2=dx*dx+dy*dy+dz*dz+.05,l=sqrt(d2)
   if(l>48)continue
   const down=dy/l,face=(nx*dx+ny*dy+nz*dz)/l
   if(down<.06||face<=0)continue
   const t=min(1,Math.acos(min(1,down))/1.1),spread=flood?(1+.45*t*t*(3-2*t))*min(1,(down-.06)*7):down
   out[channel]+=power*spread*face*min(3,b*b/d2)
  }
 }
 function geometry(b,near){
  const g=new T.BufferGeometry,n=b.p.length/3,lamp=new Uint8Array(n*4).fill(255),normal=new Int8Array(n*4),sum=[0,0,0]
  for(let i=0;i<n;i++){
   const x=b.n[i*3],y=b.n[i*3+1],z=b.n[i*3+2]
   normal[i*4]=x*127;normal[i*4+1]=y*127;normal[i*4+2]=z*127
   if(near){
    lampAt(b.p[i*3],b.p[i*3+1],b.p[i*3+2],x,y,z,near,sum)
    for(let k=0;k<3;k++)lamp[i*4+k]=min(255,sqrt(sum[k]/2.5)*255)
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,4,true));g.attributes.normal.itemSize=4
  g.setAttribute('tint',new T.BufferAttribute(new Uint8Array(b.c),4,true))
  g.setAttribute('trait',new T.BufferAttribute(new Uint8Array(b.t),4,true))
  g.setAttribute('lamp',new T.BufferAttribute(lamp,4,true))
  g.setAttribute('inkUV',new T.BufferAttribute(new Uint16Array(b.u.map(x=>x*65535)),2,true))
  g.setIndex(n>65535?new T.Uint32BufferAttribute(b.f,1):new T.Uint16BufferAttribute(b.f,1))
  return g
 }
 // Snow of any shape on top of something, given in world coordinates.
 let peak=null
 function heap({p,n,f}){
  const {c,t}=paints.snow,count=p.length/3,x=p[0],z=p[2],near=lights.filter(([a,,b])=>abs(a-x)<50&&abs(b-z)<50)
  const fill=v=>Array.from({length:count*4},(_,i)=>v[i&3])
  const m=new T.Mesh(geometry({p,n,f,c:fill(c),t:fill(t),u:new Array(count*2).fill(0)},near),peak??=kitMaterial({uniforms:shared,textures,coarse,lofty:true}))
  m.userData.noBatch=true;m.matrixAutoUpdate=false;scene.add(m);return m
 }
 const details=[]
 function flush(){
  for(const b of tiles.values()){
   let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
   for(let i=0;i<b.p.length;i+=3){x0=min(x0,b.p[i]);x1=max(x1,b.p[i]);z0=min(z0,b.p[i+2]);z1=max(z1,b.p[i+2])}
   const near=lights.filter(([x,,z])=>x>x0-46&&x<x1+46&&z>z0-46&&z<z1+46)
   const m=b.mesh=new T.Mesh(geometry(b,near),b.pane?glass:solid)
   m.userData.noBatch=true;m.matrixAutoUpdate=false
   if(b.pane){m.renderOrder=1;m.layers.set(1)}
   else if(b.fine)m.layers.set(1)
   if(!b.pane)m.layers.enable(CAST)
   if(b.fine||b.pane)details.push(m.userData.detail={m,x0,x1,z0,z1})
   b.p=b.n=b.c=b.t=b.u=b.f=null;scene.add(m);meshes.push(m)
  }
  tiles.clear();print.needsUpdate=true
 }
 // Repeat a prototype. rows are x, y, z and heading, tones an optional colour.
 // With near, only the ones within that distance are drawn, at most so many.
 const swarms=[]
 function repeat(proto,rows,{tones,fine=false,cast=true,pane=false,near=0,most=rows.length}={}){
  const g=proto.clone(),n=rows.length,lamp=new Uint8Array(n*4),tint=new Uint8Array(n*4).fill(255),sum=[0,0,0],spots=new Float32Array(n*16),M=new T.Matrix4
  rows.forEach(([x,y,z,a=0,scale=1,rx=0,rz=0],i)=>{
   M.compose(o.set(x,y,z),q.setFromEuler(e.set(rx,a,rz,'YXZ')),v.setScalar(scale)).toArray(spots,i*16)
   lampAt(x,y+1,z,0,.72,.0,lights,sum);const side=[...sum]
   for(let k=0;k<3;k++)lamp[i*4+k]=min(255,sqrt(side[k]*1.1/2.5)*255)
   lamp[i*4+3]=255
   if(tones){colour.setHex(tones[i%tones.length]);tint.set([colour.r*255,colour.g*255,colour.b*255,255],i*4)}
  })
  const size=near?min(most,n):n,m=new T.InstancedMesh(g,pane?glass:solid,size)
  const own=near?new Uint8Array(size*4):lamp,paint_=near?new Uint8Array(size*4).fill(255):tint
  g.setAttribute('instLamp',new T.InstancedBufferAttribute(own,4,true));g.setAttribute('instTint',new T.InstancedBufferAttribute(paint_,4,true))
  if(near){m.count=0;m.frustumCulled=false;swarms.push({m,near,spots,lamp,tint,n,x:1e9,z:1e9})}else m.instanceMatrix.array.set(spots)
  m.userData.copies=n;m.userData.noBatch=true;m.matrixAutoUpdate=false
  if(fine)m.layers.set(1)
  if(cast)m.layers.enable(CAST)
  scene.add(m);meshes.push(m);return m
 }
 // The same for things that the car can knock loose, one for each row.
 function scatter(proto,rows,spec,options){
  const mesh=repeat(proto,rows,options);mesh.frustumCulled=false
  rows.forEach(([x,y,z,yaw=0],i)=>things.push({...spec,x,y,z,yaw,copies:[{mesh,i}]}));return mesh
 }
 // They grow out of the snow at the rim, so nobody sees them arrive.
 function gather(s,x,z){
  const range=s.near*s.near
  if((x-s.x)**2+(z-s.z)**2<range*.0025)return
  s.x=x;s.z=z
  const {m,spots,n}=s,at=m.instanceMatrix.array,own=m.geometry.attributes.instLamp,paint_=m.geometry.attributes.instTint;let k=0
  for(let i=0;i<n&&k<m.instanceMatrix.count;i++){
   const d2=(spots[i*16+12]-x)**2+(spots[i*16+14]-z)**2
   if(d2>range)continue
   // Only the fading outer band needs a linear distance.
   const f=d2<=range*.49?1:(s.near-sqrt(d2))/(s.near*.3)
   for(let j=0;j<16;j++)at[k*16+j]=spots[i*16+j]*(j<12?f:1)
   for(let j=0;j<4;j++){own.array[k*4+j]=s.lamp[i*4+j];paint_.array[k*4+j]=s.tint[i*4+j]}
   k++
  }
  m.count=k
  updatePrefix(m.instanceMatrix,k);updatePrefix(own,k);updatePrefix(paint_,k)
 }
 // One of the copies: where it stands, and a way to put it somewhere else.
 const piece=(m,i)=>{
  const s=swarms.find(s=>s.m===m);return {mesh:m,i,get:M=>s?M.fromArray(s.spots,i*16):(m.getMatrixAt(i,M),M),put(M){if(s){M.toArray(s.spots,i*16);s.x=1e9}else{m.setMatrixAt(i,M);const a=m.instanceMatrix;a.addUpdateRange(i*16,16);a.needsUpdate=true}}}
 }
 // Hide details that would be smaller than a pixel.
 const reach=coarse?44:78
 let all=false
 function show(on){all=on;for(const d of details)d.m.visible=on||d.seen!==false}
 function update(cam){
  const {x,z}=cam.position,zoom=min(1.4,.8/Math.tan(cam.fov*PI/360))
  for(const s of swarms)gather(s,x,z)
  const radius2=(reach*max(1,zoom))**2
  for(const d of details){
   const dx=max(d.x0-x,0,x-d.x1),dz=max(d.z0-z,0,z-d.z1)
   d.seen=dx*dx+dz*dz<radius2
   if(!all)d.m.visible=d.seen
  }
 }
 return {...place(new T.Matrix4),light,lights,lampAt,heap,flush,repeat,scatter,update,show,solid,glass,sheetMap:print,shelves,things,pliants,meshes,piece,skin:options=>kitMaterial({uniforms:shared,textures,coarse,...options})}
}
