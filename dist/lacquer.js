// Automotive finish in four layers: pigment, aluminium flake, clear lacquer
// and whatever the road has thrown at it. Dirt and frost replace the lacquer
// instead of being painted on top of its reflections, so a clean panel stays
// deep and wet while the sills go dry and matt.
//
// Everything is evaluated in the coordinates of the body. Nothing swims when
// the car moves and no unwrapped texture is needed.
import {waistDrop} from './coachwork.js'
import {masts,doorways,station} from './site.js'
import {dentShift} from './occlusion.js'

// Texture coordinates in metres on the panel that is actually being shaded.
// Horizontal pressings use the plan view, the ends use the front view.
export const panelMapping=`
vec2 panelPlane(vec3 p,vec3 n){
 vec3 a=abs(n);
 return a.y>max(a.x,a.z)*1.04?p.xz:a.x>a.z?p.zy:p.xy;
}
vec3 cellNoise(vec3 p){
 p=fract(floor(p)*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);
 return fract((p.xxy+p.yxx)*p.zyx);
}
`

// Radiance of the lit things around the lot, in the reflected direction from
// the exact position of the car. The environment capture is taken from one
// spot; these keep sliding over the panels while driving. The places come
// from the site plan.
const number=v=>v.toFixed(2),lamps=masts.length
export const localLights=`
const vec3 mastHeads[${lamps}]=vec3[${lamps}](${masts.map(([x,z])=>`vec3(${number(x)},15.6,${number(z)})`).join()});
float inside(vec2 p,vec2 middle,vec2 half_,float soft){vec2 d=abs(p-middle)-half_;return 1.-smoothstep(-soft,soft,max(d.x,d.y));}
vec3 yardLights(vec3 at,vec3 ray){
 float front=(-74.5-at.z)/min(-.0001,ray.z);
 vec2 hit=at.xy+ray.xy*front;
 vec3 sum=vec3(0.);
 if(front>0.&&ray.z<-.08){
  float shop=inside(hit,vec2(29.5,2.2),vec2(24.5,1.75),.16)+inside(hit,vec2(70.4,2.2),vec2(4.8,1.75),.16);
  float doors=inside(hit,vec2(${number(doorways[0])},2.4),vec2(3.1,2.3),.2)+inside(hit,vec2(${number(doorways[1])},2.4),vec2(3.1,2.3),.2);
  float towers=inside(hit,vec2(${number(doorways[0])},5.7),vec2(5.4,5.6),.2)+inside(hit,vec2(${number(doorways[1])},5.3),vec2(5.1,5.2),.2);
  sum=vec3(.80,.47,.045)*inside(hit,vec2(12.2,5.86),vec2(6.5,1.42),.3)+vec3(.03,.12,.38)*inside(hit,vec2(25.9,5.86),vec2(6.7,1.42),.3)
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
 return sum+canopy*(vec3(.033,.23,.222)*smoothstep(4.9,5.4,max(roof.x,roof.y-5.4))+vec3(.62,.86,.93)*exp(-abs(roof.x-3.35)*4.57)*(.45+.55*cos(roof.y*1.68)));
}
`

// Sheet metal that has been crushed: flat facets with sharp creases between.
// creases() gives which way the surface leans there. scar: how bad it is.
export const creaseGLSL=`
float crease(vec2 p){
 vec2 q=p+.05*vec2(sin(p.y*13.+p.x*5.),sin(p.x*11.+2.));
 float a=abs(sin(q.x*7.3+2.1*sin(q.y*4.7))),b=abs(sin(q.y*8.1+1.7*sin(q.x*5.3+1.))),c=abs(sin(q.x*15.+q.y*17.+2.*sin(q.y*9.-q.x*7.)));
 return min(a,b)*.105+c*.018;
}
vec2 creases(vec2 p,float scar,float pixel){
 float e=.003+pixel*.7,c=crease(p);
 return -vec2(crease(p+vec2(e,0.))-c,crease(p+vec2(0.,e))-c)/e*smoothstep(.03,.75,scar)*(1.-smoothstep(.01,.06,pixel));
}
`
const declare=`
uniform sampler2D spray,flecks,crustMap;
uniform float stationWagon,earlyCar,noon,midnight,overcast,noseSign,axle,panelDrop;
uniform vec4 residue;
uniform vec2 pigment,opening,glassFeatures;
uniform vec4 rearOptics;
uniform vec2 plateDatum;
varying vec3 localPos,localNor;varying float scarred;
${panelMapping}${localLights}
${creaseGLSL}`
// How much slush, dried salt and frost sits on this point of the body.
const weathering=`
 float h=localPos.y,along=localPos.z*noseSign,across=abs(localPos.x);
 vec2 co=panelPlane(localPos,localNor);
 bool lid=abs(localNor.y)>.72;
 float pixel=max(length(dFdx(localPos)),length(dFdy(localPos)));
 float grain=texture2D(spray,co*1.37).g;
 float broad=texture2D(spray,co*.37+.21).r;
 vec3 crust=texture2D(crustMap,co*.91).rgb;
 vec3 fineCrust=texture2D(crustMap,co*3.7+.13).rgb;
 float speck=texture2D(flecks,co*vec2(.93,1.86)+vec2(.11*along,0.)).r;
 float runs=lid?broad:texture2D(spray,vec2(co.x*2.3,co.y*.19+.05*co.x)).r;
 // Slush leaves the tyre and climbs the panel behind each arch. The two
 // sides keep separate loads while driving.
 float load=mix(residue.x,residue.y,step(0.,localPos.x));
 float fan=exp(-abs(along+axle-.57)*2.35)+1.18*exp(-abs(along-axle-.55)*2.1);
 float tide=.352+.175*fan*smoothstep(.45,.8,across)+.27*(broad-.37)+.13*(crust.b-.45)+.2*load;
 float film=(1.-smoothstep(tide-.13,tide+.155,h))*(.38+.62*crust.b+.5*(runs-.36));
 float drops=smoothstep(.16,.62,speck)*(1.-smoothstep(tide+.02,tide+.31+.16*fan,h));
 film=clamp(max(film,.74*drops)*(.74+.5*load),0.,.93);
 float dryness=clamp(1.7*(fineCrust.b-.3)+.55*drops-.35*(1.-smoothstep(.2,.42,h)),0.,1.);
 vec3 slushTone=mix(vec3(.071,.066,.062),vec3(.4,.405,.42),dryness);
`
const layers=`
 #include <roughnessmap_fragment>
 ${weathering}
 // Hoar frost holds on along the gutters, the cowl and the lid shoulders.
 float roofLine=h-opening.y;
 // Diffuse sky on the horizontal lacquer, with a tighter highlight
 // on the rolled edges and on the vertical faces beside the glass.
 float roofFilm=smoothstep(-.046,.034,roofLine)*smoothstep(.48,.96,localNor.y);
 float seat=smoothstep(-.054,.02,roofLine)*smoothstep(.46,.72,across)
  +smoothstep(-.022,.043,roofLine)*smoothstep(0.,.16,along-mix(1.0,1.96,stationWagon))
  +exp(-abs(along-mix(1.63,2.33,stationWagon))*20.)*smoothstep(.858,.938,h)*(1.-smoothstep(.96,1.036,h));
 float frost=smoothstep(.43,.71,fineCrust.b*.62+crust.b*.45-.05*grain)*clamp(seat,0.,1.);
 float covered=max(film,frost);
 // Where something has scraped along, the lacquer is gone first, then the
 // colour, and in the worst places the steel shows.
 float scrape=0.,bare=0.,scar=clamp(scarred,0.,1.);
 if(scar>.002){
  vec2 along_=lid?co*vec2(3.1,1.3):co*vec2(1.1,6.3);
  float lines_=texture2D(flecks,along_*1.7).r*.55+texture2D(spray,along_*2.9+.3).g*.6,patch_=texture2D(spray,co*2.3+.17).r;
  scrape=smoothstep(.72,.98,scar*.74+1.15*(lines_-.40)+.80*(patch_-.36));
  bare=smoothstep(.94,1.10,scar*.74+1.30*(lines_-.40)+1.10*(patch_-.36));
  film*=1.-.55*scar;frost*=1.-scar;covered=max(film,frost);
 }
 diffuseColor.rgb=mix(diffuseColor.rgb,slushTone,film);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.69,.79),frost);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,diffuseColor.rgb*.55+vec3(.085,.088,.092),scrape),vec3(.36,.365,.375),bare);
 roughnessFactor=clamp(mix(mix(roughnessFactor,.88,covered),.46,max(scrape*.6,bare))+.05*(grain-.4)+.04*roofFilm,.08,.96);
`
const reflections=`
 vec3 eyeRay=normalize(vViewPosition);
 vec3 at=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 #ifdef USE_CLEARCOAT
  vec3 polished=clearcoatNormal;float gloss=material.clearcoat;
 #else
  vec3 polished=normal;float gloss=1.-covered;
 #endif
 #ifndef CAR_SHADE
  float openRay=smoothstep(-.05,.62,h+.4*localNor.y);
 #endif
 vec3 ray=inverseTransformDirection(reflect(-eyeRay,polished),viewMatrix);
 float facing=1.-clamp(dot(polished,eyeRay),0.,1.),schlick=.068+.932*facing*facing*facing*facing*facing;
 outgoingLight+=yardLights(at,ray)*schlick*gloss*openRay*5.4*(1.-.93*noon);
 // Roll off high sun reflections in linear light before the display
 // clamps the channels separately and blows out the roof colour.
 float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
 float energy=max(0.,peak-.46);
 outgoingLight*=1.-roofFilm*energy*energy/((.46+energy)*(.52+energy));
 float winterLight=.58+noon*.42-midnight*.34;
`
// The brake lamps, reversing lamps and number plate light spill on the metal
// right beside them, never on the entire tailgate.
const spill=`
 float tailMask=smoothstep(plateDatum.y-.087,plateDatum.y,along);
 // Body coordinates have already been adjusted by calibrate(). Locate the
 // light pools in the original panel coordinates shared with tailAssembly.
 float panelY=h+panelDrop;
 float plateY=mix(mix(.634,.626,earlyCar),mix(.709,.724,earlyCar),stationWagon);
 if(plateDatum.x>0.)plateY=plateDatum.x;
 vec2 plate=vec2(across,panelY-plateY);
 vec2 edgeOfPlate=max(abs(plate)-vec2(.268,.063),vec2(0.));
 outgoingLight*=1.-tailMask*.38*exp(-length(edgeOfPlate)*46.);
 vec2 recess=abs(plate+vec2(.0,.009))-vec2(mix(.323,.299,earlyCar),.068);
 float borderDistance=length(max(recess,0.))+min(0.,max(recess.x,recess.y))-.047;
 float fold=exp(-abs(borderDistance)*73.);
 float handle=exp(-abs(panelY-mix(.813,.566,earlyCar))*76.)*(1.-smoothstep(.128,.232,across));
 outgoingLight*=1.-tailMask*stationWagon*(.222*fold+.45*handle);
 vec2 brake=vec2(mix(mix(.721,.427,earlyCar),.795,stationWagon),mix(mix(.585,.682,earlyCar),.581,stationWagon));
 vec2 reversing=vec2(mix(mix(.515,.59,earlyCar),.792,stationWagon),mix(.692,.743,stationWagon));
 vec2 running=vec2(mix(mix(.643,.501,earlyCar),.78,stationWagon),.575);
 if(plateDatum.x>0.){
  brake=running=rearOptics.xy;
  reversing=rearOptics.zw;
 }
 vec2 panel=vec2(across,panelY);
 vec3 lit=vec3(.108,.065,.022)*exp(-15.*abs(across-.124)-21.*abs(plate.y+.043))
  +vec3(.199,.003,.001)*exp(-12.4*length(panel-running))
  +vec3(.576,.008,.001)*residue.z*exp(-13.6*length(panel-brake))
  +vec3(.56,.468,.321)*residue.w*exp(-13.*length(panel-reversing));
 outgoingLight+=lit*tailMask*(1.-.86*noon)*(.42+diffuseColor.rgb);
`

// Solid enamel or metallic base coat under the same lacquer.
export function setPigment(material,metallic){
 material.metalness=.03+.5*metallic;material.roughness=.52-.15*metallic
 const p=material.userData.pigment
 if(p)p.value[0]=metallic,p.value[1]=.09*metallic
}

const surroundings=({climate,spray,flecks,crust,body,old,wagon,sill=.905,header=1.372})=>({
 panelDrop:{value:body&&!body.userData.classic?waistDrop(old,wagon):0},
 // The PV has a high waist and plain glass. None of the early shells
 // carries the later high-mounted stop lamp behind the rear window.
 opening:{value:body?.userData.classic?.opening??[sill+.02+.02*!!old,header]},
 glassFeatures:{value:[+!body?.userData.classic?.plainGlass,+!body?.userData.classic]},
 spray:{value:spray},flecks:{value:flecks},crustMap:{value:crust},stationWagon:{value:+!!wagon},earlyCar:{value:+!!old},
 noon:climate.day,midnight:climate.night,overcast:climate.cloudCover,noseSign:{value:1},axle:{value:body?.userData.classic?body.userData.classic.base*.5:1.33+.055*!old},
 residue:body?.userData.residue,pigment:{value:[0,0]}})
const varyings=shader=>{
 // A dented corner remembers how far it has been pushed, so that dirt and flake
 // stay where they were. The last number is one where the finish is whole, which
 // is also what a car without a dent gets.
 shader.vertexShader=dentShift+'varying float scarred;varying vec3 localPos,localNor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position-shift.xyz;localNor=normal;scarred=1.-shift.w;')
}

export function lacquer(material,options){
 const {body,metallic=0}=options,own=surroundings(options)
 material.userData.shared=true;material.userData.pigment=own.pigment
 setPigment(material,metallic)
 material.customProgramCacheKey=()=>'lacquer'
 material.onBeforeCompile=shader=>{
  // The actual lamp and plate positions are known once the shell is built.
  const lamps=body?.userData.classicLights
  own.plateDatum={value:lamps?[body.userData.plateY,lamps.rear[2]-.064]:[0,2.305]}
  own.rearOptics={value:lamps?[...lamps.rear.slice(0,2),...lamps.reverse.slice(0,2)]:[0,0,0,0]}
  Object.assign(shader.uniforms,own);varyings(shader)
  shader.fragmentShader='uniform mat3 normalMatrix;\n'+declare+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',layers)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(mix(metalnessFactor,0.,covered),.35,bare);')
   .replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 // Aluminium flake. The grid doubles in size with distance, so the sparkle
 // is always about a pixel wide and never turns into shimmer. Only lamps
 // and the sun pick out single flakes; the sky sees their average.
 vec3 crinkle=vec3(0.);
 if(scar>.002){
  vec2 d=creases(co,scar,pixel);
  vec3 a=abs(localNor);crinkle=normalMatrix*(lid?vec3(d.x,0.,d.y):a.x>a.z?vec3(0.,d.y,d.x):vec3(d.xy,0.));
  normal=normalize(normal+crinkle);
 }
 vec3 calmNormal=normal;
 if(pigment.y>0.){
  float octave=max(0.,log2(pixel*1.3/.0011)),o=floor(octave);
  vec3 a=cellNoise(localPos/(.0011*exp2(o))),b=cellNoise(localPos/(.0022*exp2(o))+19.);
  normal=normalize(normal+(mix(a,b,octave-o)-.5)*pigment.y*(1.-covered));
 }`)
   .replace('#include <clearcoat_normal_fragment_maps>',`
 #include <clearcoat_normal_fragment_maps>
 #ifdef USE_CLEARCOAT
 {
  // Sheet metal is never perfectly flat, and lacquer dries with a faint
  // orange peel that only shows in the reflections up close.
  vec3 w=localPos*vec3(17.,21.,15.),flatness=abs(localNor);
  vec3 wave=vec3(sin(w.y+1.7*sin(w.z*.63)),sin(w.z+1.3*sin(w.x*.71)),sin(w.x+1.9*sin(w.y*.57)))*.0019;
  vec2 dimple=(texture2D(crustMap,co*5.3).rg-.505)*.021*(1.-smoothstep(.0009,.0046,pixel));
  vec3 peel=lid?vec3(dimple.x,0.,dimple.y):flatness.x>flatness.z?vec3(0.,dimple.y,dimple.x):vec3(dimple.xy,0.);
  clearcoatNormal=normalize(clearcoatNormal+(viewMatrix*vec4(wave+peel,0.)).xyz+crinkle);
 }
 #endif`)
   .replace('#include <lights_physical_fragment>',`
 #include <lights_physical_fragment>
 #ifdef USE_CLEARCOAT
  material.clearcoat*=(1.-.95*covered)*(1.-.34*roofFilm)*(1.-max(scrape*.85,bare));
  material.clearcoatF0=vec3(.057);
  material.clearcoatRoughness=min(1.,material.clearcoatRoughness+.52*covered+roofFilm*(.064+.043*broad)+.05*smoothstep(.36,.6,grain)*(1.-smoothstep(.0,.9,h)));
 #endif`)
   .replace('#include <lights_fragment_maps>',`geometryNormal=calmNormal;
 #include <lights_fragment_maps>
 // The fill light is several times brighter than the visible evening sky.
 // Keep reflections in the same proportion or dark paint looks like primer.
 radiance*=mix(1.6,1.3,noon)*(1.-.34*roofFilm*(1.-noon));irradiance*=1.-.14*noon;
 // A flat roof seen along its length would otherwise turn the colour of the
 // lamps from end to end.
 float calmRoof=1.-.74*roofFilm*(1.-noon);reflectedLight.directSpecular*=calmRoof;
 #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect*=calmRoof;
  clearcoatRadiance*=mix(2.05,1.62,noon)*(1.-mix(.62,.35,noon)*roofFilm);
 #endif`)
   .replace('#include <opaque_fragment>',reflections+spill+'\n#include <opaque_fragment>')
 }
 return material
}

// Bumpers, mouldings, seals and bright trim share one batch per gloss level.
// Moulded plastic gets a fine grain and dries grey along its lower edges.
// Snow settles on the flat top of the bumpers.
export function trimFinish(material,options){
 const own=surroundings(options)
 const plated=!!options.body?.userData.classic&&material.metalness>.55
 material.customProgramCacheKey=()=>plated?'trim-polished':'trim'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,own);varyings(shader)
  shader.fragmentShader=declare+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 ${weathering}
 float bright=smoothstep(.2,.6,metalness);
 float shelf=smoothstep(.74,.93,localNor.y)*smoothstep(2.17,2.27,abs(along))*smoothstep(.41,.45,h)*(1.-smoothstep(.5,.55,h));
 float settled=shelf*smoothstep(.4,.62,fineCrust.b*.55+crust.b*.5)*(1.-.7*bright);
 // Salt clings to the bottom lip. The upper bead sheds most of it.
 float bar=stationWagon*smoothstep(1.74,2.1,abs(along))*smoothstep(.24,.35,h);
 film=max(film-.34*drops,0.)*mix(1.,.41,bright)*(1.-.61*bar);
 float covered=max(film,settled);
 float pebble=texture2D(spray,co*7.3).r-.36;
 diffuseColor.rgb*=1.+(.42*pebble*(1.-smoothstep(.002,.012,pixel))+.22*(broad-.36))*(1.-bright);
 // Sun-bleached plastic is a touch lighter where it faces the sky.
 diffuseColor.rgb+=vec3(.012,.0125,.0135)*(1.-bright)*max(0.,localNor.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,slushTone*(.8+.4*bright),film);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.71,.81),settled);
 roughnessFactor=clamp(mix(roughnessFactor+.34*pebble*(1.-bright),.9,covered)+.06*(grain-.4),.09,.97);`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-covered;')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nradiance*=mix(1.7,1.12,noon);')
   .replace('#include <opaque_fragment>',`
 vec3 at=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float facing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),glaze=(1.-roughnessFactor)*(1.-roughnessFactor);
 // The narrow rolled stainless edges catch the light even from behind.
 float stripe=smoothstep(-.35,.17,ray.y)*(1.-smoothstep(.32,.94,ray.y));
 outgoingLight+=bright*glaze*(.075+.38*stripe)*vec3(.77,.85,1.)*(.22+.78*noon)*(1.-covered);
 ${plated?`
 // Thin chrome on the classic bumpers reflects a band of the dark
 // horizon between snow and sky. Frost and road salt dull the return.
 float iceField=1.-smoothstep(-.28,-.091,ray.y);
 float openField=smoothstep(.04,.17,ray.y+.022*ray.x);
 float sunline=exp(-24.*abs(ray.y-.139-.041*ray.z));
 vec3 frostSky=vec3(.345,.418,.52)*iceField+vec3(.527,.603,.764)*openField+vec3(.59,.55,.457)*sunline;
 float coat=smoothstep(.24,.56,diffuseColor.r)*glaze*(1.-covered);
 outgoingLight=mix(outgoingLight,outgoingLight*(.49+.26*openField)+frostSky*(.08+.94*noon),coat);
 `:''}
 outgoingLight+=yardLights(at,ray)*mix(vec3(.05),material.specularColor,bright)*(1.+7.*facing*facing*facing)*glaze*openRay*2.6*(1.-.93*noon);
 #include <opaque_fragment>`)
 }
 return material
}

// Window glass is drawn premultiplied: reflections are added in full while the
// pane itself only dims the cabin a little. Frost, dried salt and the marks
// from the wipers decide how much of the inside is hidden.
export function glazing(material,options){
 const own=surroundings(options)
 material.userData.shared=true;material.premultipliedAlpha=true
 material.customProgramCacheKey=()=>'glazing'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,own);varyings(shader)
  shader.fragmentShader=declare+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 float h=localPos.y,along=localPos.z*noseSign,across=abs(localPos.x);
 vec2 co=panelPlane(localPos,localNor);
 vec3 crust=texture2D(crustMap,co*1.27+.31).rgb;
 vec3 fineCrust=texture2D(crustMap,co*4.3).rgb;
 float grain=texture2D(spray,co*1.9).g;
 float speck=texture2D(flecks,co*vec2(1.47,2.9)+.4).r;
 float ends=smoothstep(.3,.5,abs(localNor.z)),rearPane=ends*step(.5,along),windscreen=ends*step(along,.5);
 float edgeBase=mix(.916,.9,stationWagon)-panelDrop;
 float sill=mix(opening.x,mix(.905,.914,earlyCar),rearPane*stationWagon)-panelDrop;
 float top=min(h-sill,opening.y-h);
 float side=mix(1.,mix(.79-.1*clamp((h-.92)*2.2,0.,1.),.76-.11*clamp((h-.92)*2.2,0.,1.),rearPane)-across,ends);
 float rim=min(top,side);
 // Ice grows in from the seals and thins out over the heated middle.
 float lace=.62*crust.b+.5*fineCrust.b;
 float ice=smoothstep(.0,1.,clamp((.021+.115*(lace-.36)-rim)*17.,0.,1.));
 float haze=.05+.16*smoothstep(.5,.75,lace)*(1.-smoothstep(0.,.27,rim));
 // Two overlapping sweeps on the windscreen, one on the tailgate.
 vec2 a=vec2(localPos.x*noseSign+.12,h-.94)*vec2(1.,1.16),b=vec2(localPos.x*noseSign-.55,h-.94)*vec2(1.,1.16);
 vec2 blade=vec2(localPos.x-.014*earlyCar,(h-edgeBase-mix(.045,-.016,earlyCar))*1.047);
 float sweep=windscreen*min(length(a),length(b))+(1.-windscreen)*length(blade)-mix(mix(.49,.54,earlyCar),.545,windscreen);
 float wiped=max(windscreen,rearPane*stationWagon)*step(sill,h);
 float line=wiped*(1.-smoothstep(.003,.017,abs(sweep)))*(.35+.65*grain);
 float clean=wiped*(1.-smoothstep(-.012,.004,sweep));
 float dried=(.09+.34*smoothstep(.12,.7,speck)*(1.-.6*rearPane)+.2*(grain-.33))*(1.-.93*clean);
 // Thirteen heater wires melt narrow bands across the rear window.
 vec2 heating=mix(vec2(.018*earlyCar,.465-.069*earlyCar),mix(vec2(.021,.48),vec2(.036,.409),earlyCar),stationWagon);
 float heater=(h-edgeBase-heating.x)*14./heating.y;
 float wire=.5+.5*cos(6.283185*heater);
 haze+=glassFeatures.x*rearPane*.09*(1.-wire*(1.-smoothstep(.2,.9,fwidth(heater))));
 float cover=clamp(max(ice*.9,haze*(1.-.8*clean)+.42*dried+(.3-.196*stationWagon*rearPane)*line),0.,.93);
 diffuseColor.rgb=mix(vec3(.31,.32,.335),vec3(.56,.655,.77),clamp(ice+haze*2.2,0.,1.));
 roughnessFactor=mix(.06,.7,cover);`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nradiance=getIBLRadiance(geometryViewDir,geometryNormal,.05+.4*cover)*mix(2.1,1.35,noon);\n#endif')
   .replace('#include <opaque_fragment>',`
 vec3 eyeRay=normalize(vViewPosition),at=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 #ifndef CAR_SHADE
  float openRay=smoothstep(.3,1.05,h),openSky=openRay;
 #endif
 vec3 ray=inverseTransformDirection(reflect(-eyeRay,normal),viewMatrix);
 float facing=1.-clamp(abs(dot(normal,eyeRay)),0.,1.),f=facing*facing;
 float mirror=clamp(.075+.93*f*f*facing,0.,1.);
 vec3 gloss=(radiance*openRay+min(yardLights(at,ray)*2.6,vec3(4.))*openRay*(1.-.92*noon))*mirror*(1.-.86*cover);
 vec3 crystals=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*cover;
 crystals+=vec3(.248,.003,.001)*glassFeatures.y*rearPane*residue.z*exp(-across*8.-abs(h-mix(.979,edgeBase+.083,stationWagon))*31.);
 // The long side lights and tailgate pick up the blue horizon above
 // the car. Keep the centre brake light visible through the heated pane.
 float cargo=stationWagon*max(rearPane,(1.-ends)*smoothstep(.59,1.24,along));
 float tint=mix(.2,.27,rearPane)+.05*(1.-ends)+cargo*(.122+.085*smoothstep(.86,1.28,h));
 vec3 horizon=mix(vec3(.026,.06,.113),vec3(.098,.189,.244),noon);
 float band=smoothstep(.01,.13,ray.y)*(1.-.73*smoothstep(.26,.65,ray.y));
 // Retain the warm reflection of the lamps in the side panes.
 gloss*=1.+cargo*(.18+.31*(1.-noon));
 gloss+=horizon*(.032+.158*band)*cargo*openRay*(1.-cover);
 gl_FragColor=vec4(crystals+gloss+min(reflectedLight.directSpecular*.4,vec3(.5))*(1.-cover),1.-(1.-tint)*(1.-cover)*(1.-mirror));`)
   .replace('#include <fog_fragment>',`
 #ifdef USE_FOG
  float hazeWay=length(vHazeRay)*fogDensity,fogFactor=1.-exp(-hazeWay*hazeWay);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vHazeRay)*gl_FragColor.a,fogFactor);
 #endif`)
   .replace('#include <premultiplied_alpha_fragment>','')
 }
 return material
}
