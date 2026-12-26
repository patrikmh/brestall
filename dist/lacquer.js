import {winterModels} from './winterModels.js'
// Automotive finish in four layers: pigment, aluminium flake, clear lacquer
// and whatever the road has thrown at it. Dirt and frost replace the lacquer
// instead of being painted on top of its reflections, so a clean panel stays
// deep and wet while the sills go dry and matt.
//
// Everything is evaluated in the coordinates of the body. Nothing swims when
// the car moves and no unwrapped texture is needed.
import {variants,waistDrop} from './coachwork.js'
import {classicSpecs} from './classics.js'
import {nineties} from './nineties.js'
import {masts,station} from './site.js'
import {dentShift} from './occlusion.js'

// All panels on one car share the same history, even after changing paint.
// The four channels are loose powder, bonded frost, heat and meltwater.
const patina=body=>body.userData.patina??={value:[0,0,0,0]}
const clamp01=x=>Math.min(1,Math.max(0,x))
// Lip of the rear pressing, in local body coordinates. The rounded PV
// sheds its snow at the shoulder before the roof slopes into the glass.
const lips={1036:.803,1089:.903,360:1.055,1201:.778,1300:.898,1079:.871,1083:1.015,960:.993,2026:.64,144:1.19,145:2.25,544:.82,940:1.14,945:2.25,850:1.17,855:2.10}
const roofs={}
export function roofEdge(model){
 const spec=winterModels[model]||variants[model]||classicSpecs[model]||nineties[model]
 return roofs[model]??={z:spec.roofEnd??lips[model],y:spec.height-(model===544?.064:.02),half:model===544?.41:spec.width*.36}
}
function exposure(x,z,cx,cz,w,d){
 // Smooth the canopy edge over roughly one car width.
 return clamp01(.5+.5*Math.max(Math.abs(x-cx)-w,Math.abs(z-cz)-d))
}
// Deposition fills the bare patches, wind and warmth remove a fraction of
// the existing layer. Solve both rates together, independently of frame rate.
function settle(q,dt,deposit,loss){
 const k=deposit+loss
 return k?q+(deposit/k-q)*(1-Math.exp(-dt*k)):q
}
export function updatePatina(body,dt,mode,speed,playing,x,z){
 const p=patina(body).value
 const sky=exposure(x,z,station.x,station.z,5.5,10.9)*exposure(x,z,station.truck[0],station.truck[1],2.7,7.5)
 const rush=clamp01((Math.abs(speed)-1.2)/14)
 const fall=sky*(mode===3?1:mode===2?.5:0)*(1-rush)**3
 const heat=settle(p[2],dt,playing?.27:0,playing?0:.092)
 const warm=(heat+p[2])*.5
 const wind=1.57*rush*rush,loss=.009+wind+.013*warm,deposit=.126*fall
 const loose=settle(p[0],dt,deposit,loss)
 const bound=settle(p[1],dt,.036*fall,.004+.047*rush+.024*warm)
 const thaw=warm*(loose+p[0]+bound+p[1])*.25
 // Integrate wind * loose(t) over this frame. Melt and sublimation
 // never turn into airborne flakes.
 const shed=wind*(p[0]-loose+deposit*dt)/(deposit+loss)
 p[0]=loose
 p[1]=bound
 p[2]=heat
 p[3]=settle(p[3],dt,.86*thaw,.117+.39*rush)
 return Math.max(0,shed)
}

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

// Glints from the lamps in the masts. A lamp is a couple of pixels in the
// picture of the surroundings (nearby.js), so its hot core is added from the
// exact place of the car. The places come from the site plan.
const number=v=>v.toFixed(2),lamps=masts.length
export const localLights=`
const vec3 mastHeads[${lamps}]=vec3[${lamps}](${masts.map(([x,z])=>`vec3(${number(x)},15.6,${number(z)})`).join()});
vec3 mastGlints(vec3 at,vec3 ray){
 float sum=0.;
 if(ray.y>.02)for(int i=0;i<${lamps};i++){
  vec3 mast=mastHeads[i]-at;
  float d2=dot(mast,mast),hot=dot(mast*inversesqrt(d2),ray);
  if(hot>.99)sum+=(1.7*pow(hot,3200.)+.05*pow(hot,420.))/(1.+.0009*d2);
 }
 return vec3(1.,.72,.42)*sum;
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
uniform vec4 residue,patina,wireGrid;
uniform vec2 pigment,opening,glassFeatures;
uniform vec4 rearOptics;
uniform vec2 brakeOptics;
uniform vec2 plateDatum,plateLight;
uniform vec3 flasher;
uniform float turnLevel;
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
 // Lofted panels are double sided, with opposite winding on the boot
 // and roof. Use their inclination and reject low or vertical surfaces.
 float upward=abs(localNor.y);
 float roofFilm=smoothstep(-.046,.034,roofLine)*smoothstep(.48,.96,upward);
 float seat=smoothstep(-.054,.02,roofLine)*smoothstep(.46,.72,across)
  +smoothstep(-.022,.043,roofLine)*smoothstep(0.,.16,along-mix(1.0,1.96,stationWagon))
  +exp(-abs(along-mix(1.63,2.33,stationWagon))*20.)*smoothstep(.858,.938,h)*(1.-smoothstep(.96,1.036,h));
 float pocket=clamp(seat,0.,1.);
 float frost=smoothstep(.43,.71,fineCrust.b*.62+crust.b*.45-.05*grain)*pocket;
 // Flakes catch first in creases. The warm centre of the bonnet thaws
 // faster than the shoulders and the sheltered strip below the screen.
 float ledge=smoothstep(.68,.81,h)*smoothstep(.52,.96,upward);
 float bonnet=smoothstep(.76,1.14,-along)*(1.-smoothstep(.32,.68,across));
 float heat=bonnet*patina.z*patina.z;
 float tooth=.58*crust.b+.31*fineCrust.b+.31*(broad-.36)+.18*grain;
 float loose=patina.x*(1.-.86*heat);
 float fresh=loose*(.06+.34*smoothstep(.68,.85,tooth+.23*loose+.09*pocket));
 float hoar=patina.y*(.14+.62*pocket)*smoothstep(.48,.76,tooth)*(1.-heat);
 float dusting=ledge*(fresh+hoar*(1.-fresh));
 frost+=dusting*(1.-frost);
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
 float beads=ledge*heat*patina.w*smoothstep(.09,.47,speck)*(1.-covered)*(1.-bare);
 roughnessFactor=mix(roughnessFactor,.09,beads);
 // Lacquer swallows a part of the light on its way in and out again. What the
 // pigment loses comes back as reflections on top of it.
 diffuseColor.rgb*=mix(.8,1.,covered);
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
 outgoingLight+=mastGlints(at,ray)*schlick*gloss*openRay*5.4*(1.-.93*noon);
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
  running=rearOptics.xy;
  brake=brakeOptics;
  reversing=rearOptics.zw;
 }
 vec2 panel=vec2(across,panelY);
 vec3 lit=vec3(.108,.065,.022)*exp(-15.*abs(across-plateLight.x)-21.*abs(plate.y-plateLight.y*.68))
  +vec3(.199,.003,.001)*exp(-12.4*length(panel-running))
  +vec3(.576,.008,.001)*residue.z*exp(-13.6*length(panel-brake))
  +vec3(.56,.468,.321)*residue.w*exp(-13.*length(panel-reversing));
 // A short amber reflection on the lip beside the lit lens. The PV
 // has ruby glass over its rear indicators.
 if(turnLevel*localPos.x>0.){
  float turn=abs(turnLevel)*exp(-14.6*distance(vec2(across,h),flasher.xy));
  lit+=vec3(.39,flasher.z,.002)*turn;
 }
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
const varyings=(shader,ribbons=false)=>{
 // A dented corner remembers how far it has been pushed, so that dirt and flake
 // stay where they were. The last number is one where the finish is whole, which
 // is also what a car without a dent gets.
 shader.vertexShader=dentShift+'varying float scarred;varying vec3 localPos,localNor;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position-shift.xyz;localNor=normal;scarred=1.-shift.w;')
 // The folded edges along the gaps lie on the panels. Count them as four
 // millimetres closer, or the facets underneath would break through.
 if(!ribbons)return
 shader.vertexShader='varying float onSeam;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nonSeam=step(1.5,uv.x);gl_Position.z-=.00128*onSeam/gl_Position.w;')
 shader.fragmentShader='varying float onSeam;\n'+shader.fragmentShader
}

export function lacquer(material,options){
 const {body,metallic=0}=options,own=surroundings(options)
 own.patina=patina(body)
 material.userData.shared=true;material.userData.pigment=own.pigment
 setPigment(material,metallic)
 material.customProgramCacheKey=()=>'lacquer'
 material.onBeforeCompile=shader=>{
  // The actual lamp and plate positions are known once the shell is built.
  const lamps=body?.userData.classicLights,cluster=body?.userData.rear
  const turn=cluster?.turns?.[1]?.position
  own.turnLevel=cluster?.bus?.signalSide??{value:0}
  own.flasher={value:[turn?.x??0,turn?.y??0,body?.userData.model===544?.014:.105]}
  own.plateLight={value:body?.userData.plateLight??[.125,.084]}
  own.plateDatum={value:lamps?[body.userData.plateY,lamps.rear[2]-.064]:[0,2.305]}
  own.brakeOptics={value:lamps?(lamps.brake??lamps.rear).slice(0,2):[0,0]}
  own.rearOptics={value:lamps?[...lamps.rear.slice(0,2),...lamps.reverse.slice(0,2)]:[0,0,0,0]}
  Object.assign(shader.uniforms,own);varyings(shader,true)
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
  vec3 beadNormal=vec3(dFdx(speck),dFdy(speck),0.)*beads;
  clearcoatNormal=normalize(clearcoatNormal+(viewMatrix*vec4(wave+peel,0.)).xyz-.64*beadNormal+crinkle);
 }
 #endif`)
   .replace('#include <lights_physical_fragment>',`
 #include <lights_physical_fragment>
 #ifdef USE_CLEARCOAT
  material.clearcoat*=(1.-.95*covered)*(1.-.34*roofFilm)*(1.-max(scrape*.85,bare));
  material.clearcoatF0=vec3(.055);
  material.clearcoatRoughness=min(1.,material.clearcoatRoughness+.52*covered+roofFilm*(.064+.043*broad)*(1.-.7*noon)+.05*smoothstep(.36,.6,grain)*(1.-smoothstep(.0,.9,h)));
 #endif`)
   .replace('#include <lights_fragment_maps>',`geometryNormal=calmNormal;
 #include <lights_fragment_maps>
 // The fill light is several times brighter than the visible evening sky.
 // Keep reflections in the same proportion or dark paint looks like primer.
 radiance*=mix(1.6,1.3,noon)*(1.-.34*roofFilm*(1.-noon));irradiance*=1.-.14*noon;
 // A flat roof seen along its length would otherwise turn the colour of the
 // lamps from end to end.
 // A fold along a gap is thinner than a pixel from a few metres away. Its
 // glints would come and go as the car moves.
 float calmRoof=(1.-.74*roofFilm*(1.-noon))*(1.-.8*onSeam*smoothstep(.0007,.0024,pixel));
 // The pigment lies under the lacquer, where light never runs along the
 // surface. Without this a low sun would lay a wide veil over the roof.
 float slant=saturate(dot(geometryNormal,geometryViewDir)),under=sqrt(1.-(1.-slant*slant)/2.2);
 reflectedLight.directSpecular*=calmRoof*mix(mix(.16,.62,pigment.x)*(.25+.75*smoothstep(.74,.95,under)),1.,max(covered,bare));
 #ifdef USE_CLEARCOAT
  clearcoatSpecularDirect*=calmRoof;
  // A clean panel is a mirror. Lamps, lit windows and the bright edge of the
  // sky stand out from it, and an even field of snow stays in the background.
  // The first pictures are drawn before there is anything to mirror.
  #ifdef USE_ENVMAP
  vec3 shine=getIBLRadiance(geometryViewDir,geometryClearcoatNormal,.02+.6*covered)*1.724;
  clearcoatRadiance=shine*sqrt(dot(shine,vec3(.24,.69,.07))+.0001)*mix(2.05,1.3,noon)*(1.-mix(.5,.3,noon)*roofFilm);
  #endif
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
 material.customProgramCacheKey=()=>'trim'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,own);varyings(shader)
  shader.fragmentShader=declare+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 ${weathering}
 float bright=smoothstep(.2,.6,metalness);
 // Chrome and polished steel are mirrors. Castings and brushed strips, which
 // are darker and share the batch, keep their blurred shine.
 float polish=bright*smoothstep(.4,.58,diffuseColor.r);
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
 polish*=1.-covered;
 roughnessFactor=mix(clamp(mix(roughnessFactor+.34*pebble*(1.-bright),.9,covered)+.06*(grain-.4),.09,.97),.055+.12*smoothstep(.42,.75,grain)*(1.-smoothstep(.2,.8,h)),polish);`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor*(1.-covered),1.,polish);')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\nradiance*=mix(mix(1.7,1.12,noon),1.6,polish);\n// Fine scratches spread a little of all the light from that side.\nradiance+=polish*.3*nearbyLight(inverseTransformDirection(normal,viewMatrix));')
   .replace('#include <opaque_fragment>',`
 vec3 at=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float facing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),glaze=(1.-roughnessFactor)*(1.-roughnessFactor);
 // The narrow rolled stainless edges catch the light even from behind.
 float stripe=smoothstep(-.35,.17,ray.y)*(1.-smoothstep(.32,.94,ray.y));
 outgoingLight+=bright*(1.-polish)*glaze*(.075+.38*stripe)*vec3(.77,.85,1.)*(.22+.78*noon)*(1.-covered);
 outgoingLight+=mastGlints(at,ray)*mix(vec3(.05),material.specularColor,bright)*(1.+7.*facing*facing*facing)*glaze*openRay*2.6*(1.-.93*noon);
 #include <opaque_fragment>`)
 }
 return material
}

// Window glass is drawn premultiplied: reflections are added in full while the
// pane itself only dims the cabin a little. Frost, dried salt and the marks
// from the wipers decide how much of the inside is hidden.
export function glazing(material,options){
 const own=surroundings(options)
 own.patina=patina(options.body)
 // Height and span of the wire grid after calibrate(), followed by
 // offsets at its outer ends from the crown of the window (metres).
 const {body,old,wagon}=options,[sill,header]=own.opening.value
 const grid=body.userData.classic?[sill+.028,header-sill-.043,0,0]
  :wagon?old?[.941,.395,.008,-.009]:[.914,.426,.001,-.010]
  :old?[.932,.410,0,0]:[.885,.435,0,0]
 own.wireGrid={value:grid}
 const car=options.body?.userData.classic
 const series=car?.year===1995
 // Origin and height of the demister grid, followed by the centre of
 // the high stop lamp. The 850 carries its lamp in the spoiler.
 const pane=series?(car.fwd?
  (options.wagon?[.989,.358,1.399,1]:[1.018,.289,1.044,1]):
  (options.wagon?[.928,.413,.959,1]:[1.028,.304,1.058,1])):[0,0,0,0]
 own.rearGrid={value:pane}
 if(series)own.wireGrid.value=[pane[0],pane[1],0,0]
 material.userData.shared=true;material.premultipliedAlpha=true
 material.customProgramCacheKey=()=>'glazing'
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,own);varyings(shader)
  // The screens have been calibrated and fitted by the first compile.
  // Keep the original optically bowed heater grid on the Volvo shells.
  const id=body.userData.model,fit=material.userData.screenBounds
  const screen=fit?.front??[sill,header,.76,.66]
  const rear=fit?.rear??[sill,header,.76,.65]
  const winter=winterModels[id],single=id===1201,rearBlade=wagon||id===360||id===1089
  if(winter&&fit?.rear)own.wireGrid.value=[rear[0],rear[1]-rear[0],0,0]
  shader.uniforms.frontBounds={value:screen}
  shader.uniforms.rearBounds={value:rear}
  shader.uniforms.wipeFit={value:[+single,+!!rearBlade,winter?(id===2026?15:12):14,id===2026?1:0]}
  shader.fragmentShader='uniform vec4 rearGrid,frontBounds,rearBounds,wipeFit;\n'+declare+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 float h=localPos.y,along=localPos.z*noseSign,across=abs(localPos.x);
 vec2 co=panelPlane(localPos,localNor);
 vec3 crust=texture2D(crustMap,co*1.27+.31).rgb;
 vec3 fineCrust=texture2D(crustMap,co*4.3).rgb;
 float grain=texture2D(spray,co*1.9).g;
 float speck=texture2D(flecks,co*vec2(1.47,2.9)+.4).r;
 // Compare the horizontal components so a shallow hatch still registers
 // as a rear screen while its tapering quarter windows stay side glass.
 float ends=smoothstep(.39,.75,abs(localNor.z)/(.0001+abs(localNor.x)+abs(localNor.z)));
 float rearPane=ends*step(.5,along),windscreen=ends-rearPane;
 vec4 bounds=mix(frontBounds,rearBounds,step(.5,along));
 float paneT=clamp((h-bounds.x)/max(.001,bounds.y-bounds.x),0.,1.);
 float edgeBase=mix(.916,.9,stationWagon)-panelDrop;
 float sill=mix(opening.x-panelDrop,bounds.x,ends);
 float top=min(h-sill,mix(opening.y,bounds.y,ends)-h);
 float side=mix(1.,mix(bounds.z,bounds.w,paneT)-across,ends);
 float rim=min(top,side);
 // Ice grows in from the seals and thins out over the heated middle.
 float lace=.62*crust.b+.5*fineCrust.b;
 float ice=smoothstep(.0,1.,clamp((.021+.115*(lace-.36)-rim)*17.,0.,1.));
 float haze=.05+.16*smoothstep(.5,.75,lace)*(1.-smoothstep(0.,.27,rim));
 // Scale the cleared arcs to each screen. The 190 E has a central
 // blade. The Sierra and 360 also wipe their hatch glass.
 vec2 uv=vec2(localPos.x*noseSign/bounds.z,paneT*.67);
 float pairArc=min(length(uv+vec2(.15,.018))-.704,length(uv-vec2(.66,-.018))-.69);
 float frontArc=mix(pairArc,length(uv+vec2(.012,.036))-.871,wipeFit.x);
 float backArc=length(uv-vec2(.018*earlyCar,.04))-.72;
 float sweep=mix(frontArc,backArc,step(.5,along))*bounds.z;
 float wiped=max(windscreen,rearPane*wipeFit.y)*step(sill,h);
 float line=wiped*(1.-smoothstep(.003,.017,abs(sweep)))*(.35+.65*grain);
 float clean=wiped*(1.-smoothstep(-.012,.004,sweep));
 float dried=(.09+.34*smoothstep(.12,.7,speck)*(1.-.6*rearPane)+.2*(grain-.33))*(1.-.93*clean);
 // The clear bands grow outward from the heater wires. Average
 // them when their spacing gets close to a pixel to avoid moire in motion.
 float rise=(h-wireGrid.x)/wireGrid.y;
 float bow=mix(wireGrid.z,wireGrid.w,rise)*across*across*1.72;
 float bend=.034*rise*(1.-rise)*(1.-rise)*(1.-stationWagon)*(1.-earlyCar)*glassFeatures.y;
 float heater=(rise+(bend-bow)/wireGrid.y)*wipeFit.z;
 float widthAA=fwidth(heater);
 float distanceToWire=abs(fract(heater+.5)-.5);
 float widthHot=patina.z*(.54+.12*grain);
 float blur=.05+.44*widthAA;
 float stripe=1.-smoothstep(widthHot-blur,widthHot+blur,distanceToWire);
 float heatGrid=glassFeatures.x*rearPane*smoothstep(.22,.85,min(heater,wipeFit.z-heater))*smoothstep(.004,.045,side);
 float cleared=heatGrid*min(1.,7.*patina.z)*mix(stripe,min(1.,2.*widthHot),smoothstep(.25,.78,widthAA));
 // A rim of crystalline ice survives beside the seals. Snow on sloped
 // screens is heaviest outside the wiper arcs and along the lower edge.
 float coldRim=1.-smoothstep(.008,.113,rim);
 float catchment=.16+.64*abs(localNor.y)+.4*(1.-smoothstep(.0,.081,h-sill));
 float dust=patina.x*catchment*(.09+.35*smoothstep(.44,.77,lace))*(1.-.82*clean*patina.z);
 float rime=patina.y*(.07+.45*coldRim)*smoothstep(.35,.73,lace+.12*grain);
 ice=clamp(ice+rime,0.,1.)*(1.-.83*cleared);
 float fogged=(haze*(1.-.8*clean)+dust+.05*patina.y)*(1.-.9*cleared);
 haze=(haze+dust+.05*patina.y)*(1.-.9*cleared);
 float beads=patina.w*smoothstep(.045,.31,speck)*max(cleared,windscreen*(1.-.8*clean));
 float cover=clamp(max(ice*.9,fogged+.42*dried+(.3-.196*stationWagon*rearPane)*line),0.,.93);
 diffuseColor.rgb=mix(vec3(.31,.32,.335),vec3(.56,.655,.77),clamp(ice+haze*2.2,0.,1.));
 roughnessFactor=mix(.06,.7,cover)*(1.-.48*beads);`)
   .replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 // A drop bends the same sky and lamp reflections as the pane below it.
 normal=normalize(normal-vec3(dFdx(speck),dFdy(speck),0.)*(.74*beads));`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n#ifdef USE_ENVMAP\nradiance=getIBLRadiance(geometryViewDir,geometryNormal,.05+.4*cover)*mix(2.1,1.35,noon);\n#endif')
   .replace('#include <opaque_fragment>',`
 vec3 eyeRay=normalize(vViewPosition),at=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 #ifndef CAR_SHADE
  float openRay=smoothstep(.3,1.05,h),openSky=openRay;
 #endif
 vec3 ray=inverseTransformDirection(reflect(-eyeRay,normal),viewMatrix);
 float facing=1.-clamp(abs(dot(normal,eyeRay)),0.,1.),f=facing*facing;
 // Both sides of the pane reflect, so twice as much as the lacquer.
 float mirror=clamp(.086+.92*f*f*facing+.17*beads,0.,1.);
 vec3 gloss=(radiance*openRay+min(mastGlints(at,ray)*2.6,vec3(4.))*openRay*(1.-.92*noon))*mirror*(1.-.86*cover);
 vec3 crystals=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*cover;
 crystals+=vec3(.248,.003,.001)*glassFeatures.y*rearPane*residue.z*exp(-across*8.-abs(h-mix(.979,edgeBase+.083,stationWagon))*31.);
 float traceWidth=max(.021,fwidth(heater));
 float copper=rearGrid.w*rearPane*(1.-smoothstep(.0,.032+.46*traceWidth,abs(fract(heater+.5)-.5)));
 copper*=step(.5,heater)*step(heater,wipeFit.z-.5)*min(1.,.07/traceWidth)*(1.-smoothstep(.43,1.,traceWidth));
 crystals+=vec3(.23,.005,.002)*rearGrid.w*rearPane*residue.z*exp(-across*10.-abs(h-rearGrid.z)*32.);
 crystals+=copper*vec3(.091,.042,.016);
 cover+=copper*.36*(1.-cover);
 // Darker glass around the load space. Keep the centre brake light visible
 // through the heated pane.
 float cargo=max(stationWagon,wipeFit.w)*max(rearPane,(1.-ends)*smoothstep(.59,1.24,along));
 float tint=mix(.2,.27,rearPane)+.05*(1.-ends)+cargo*(.122+.085*smoothstep(.86,1.28,h));
 gl_FragColor=vec4(crystals+gloss+min(reflectedLight.directSpecular*mix(.13,.4,noon),vec3(.5))*(1.-cover),1.-(1.-tint)*(1.-cover)*(1.-mirror));`)
   .replace('#include <fog_fragment>',`
 #ifdef USE_FOG
  float hazeWay=length(vHazeRay)*fogDensity,fogFactor=1.-exp(-hazeWay*hazeWay);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,hazeAt(vHazeRay)*gl_FragColor.a,fogFactor);
 #endif`)
   .replace('#include <premultiplied_alpha_fragment>','')
 }
 return material
}
