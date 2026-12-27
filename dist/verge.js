import * as T from './three.module.js'
import {skogen,atDepot} from './bana.js'
import {site,siteGLSL,countryGLSL} from './site.js'
import {skyLightGLSL} from './daylight.js'
import {carLightGLSL,splineGLSL} from './snowfield.js'
import {throwsChips} from './powder.js'

// Snow thrown off the blade falls in groups. The larger fragments form
// the skyline. Around each of them lie a few smaller pieces. On gravel,
// the tyres also sweep loose chips to the outer edges of the two ruts.
// Tiles belong to the ground, not the camera. Re-entering a tile in the
// opposite direction gives exactly the same arrangement and orientation.
const {floor,cos,sin,abs,imul,PI}=Math
const pitch=2.5
export function vergeDetail({scene,plan,footing,uniforms,coarse}){
 if(atDepot)return null
 const ring=5,limit=coarse?820:1590
 const placements=new Float32Array(8*limit)
 const data=new T.InstancedInterleavedBuffer(placements,8)
 data.setUsage(T.DynamicDrawUsage)
 // A chipped wedge, wider at the buried end. Each instance has its own
 // shear, taper and height. Face normals come from the displaced vertices.
 const geo=new T.InstancedBufferGeometry()
 const shape=[-.94,-1,-.38, -.51,-1,-.88, .68,-1,-.76, 1,-1,.21, .19,-1,.92, -.73,-1,.76,
  -.84,.09,-.26, -.43,.17,-.74, .52,.14,-.63, .80,.01,.23, .13,.13,.70, -.62,.04,.55,
  -.60,.35,-.19, -.29,.41,-.49, .28,.39,-.44, .59,.28,.18, .16,.32,.49, -.41,.26,.38,
  -.22,.49,-.10, .26,.41,.13]
 const faces=[]
 for(let i=0;i<12;i++){
  const j=i%6===5?i-5:i+1
  faces.push(i,i+6,j,j,i+6,j+6)
 }
 faces.push(12,18,13, 13,18,14, 14,18,19, 14,19,15, 15,19,16, 16,19,17, 17,19,18, 17,18,12)
 geo.setIndex(faces)
 geo.setAttribute('position',new T.Float32BufferAttribute(shape,3))
 geo.setAttribute('anchor',new T.InterleavedBufferAttribute(data,4,0))
 geo.setAttribute('cutStone',new T.InterleavedBufferAttribute(data,4,4))
 const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Plogkant'
 mesh.visible=false
 mesh.frustumCulled=false
 mesh.userData.noBatch=true
 scene.add(mesh)
 let cx=Infinity,cz=Infinity,count=0,seed=1
 function random(){
  seed=(imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 function add(x,z,r,rock){
  if(count>=limit)return
  const angle=random()*2*PI,tone=.18+.82*random(),aspect=.49+.51*random(),tilt=random()
  // The camera may move half a tile along both axes before the next fill.
  // Reject only beyond the fading radius plus that diagonal. Always draw
  // the same random numbers, so clipping never relocates the next cluster.
  const dx=x-(cx+.5)*pitch,dz=z-(cz+.5)*pitch
  if(dx*dx+dz*dz>(rock?8.8**2:13.8**2))return
  const i=8*count++
  placements[i]=x;placements[i+1]=z;placements[i+2]=r
  placements[i+3]=rock?-tone:tone
  placements[i+4]=cos(angle);placements[i+5]=sin(angle)
  placements[i+6]=aspect
  placements[i+7]=tilt
 }
 function tile(i,j){
  const u=i*pitch,v=j*pitch
  if(u<site.x0||v<site.z0||u+pitch>site.x0+site.w||v+pitch>site.z0+site.h)return
  const far=plan.paved(u+pitch*.5,v+pitch*.5)
  if(far>3.4||far< -3.2&&!skogen)return
  seed=(imul(i,73856093)^imul(j,19349663)^145433)>>>0
  const tries=coarse?7:10
  for(let n=0;n<tries;n++){
   const x=u+random()*pitch,z=v+random()*pitch,d=plan.paved(x,z)
   if(d< -1.26||d>1.18)continue
   const near=d<-.34
   const r=(near?.038:.073)+(near?.088:.16)*random()**2
   add(x,z,r,false)
   const loose=random()<.54?1:3
   for(let k=0;k<loose;k++){
    const a=2*PI*random(),spread=r*(1.04+random()*1.75)
    add(x+spread*cos(a),z+spread*sin(a),r*(.24+.42*random()),false)
   }
  }
  if(!skogen||far>1.18||abs(i-cx)>3||abs(j-cz)>3)return
  // Use a separate sequence: the denser gravel never moves the snow.
  seed=(imul(i,16777619)^imul(j,2246822519)^81311)>>>0
  for(let n=0;n<(coarse?24:36);n++){
   const x=u+random()*pitch,z=v+random()*pitch
   // The live snow cover is applied in the vertex shader.
   if(!throwsChips(plan,footing,x,z,0))continue
   const off=abs(plan.read(plan.across,x,z))
   const ridge=abs(off-1.11)<.24||abs(off-.47)<.15
   if(!ridge&&random()<.77)continue
   const r=.012+random()**2*(ridge?.037:.022)
   add(x,z,r,true)
   if(ridge&&random()<.61)add(x+random()*.14-.07,z+random()*.16-.08,r*.58,true)
  }
 }
 // Fill the inner tiles first. There are no allocations on a normal frame,
 // and a stationary camera never resubmits the instance buffer.
 function prepare(cam){
  const a=floor(cam.position.x/pitch),b=floor(cam.position.z/pitch)
  if(cx!==a||cz!==b){
   cx=a;cz=b;count=0
   for(let r=0;r<=ring&&count<limit;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    if((abs(i)===r||abs(j)===r)&&i*i+j*j<=42)tile(cx+i,cz+j)
   }
   geo.instanceCount=count
   if(count){data.clearUpdateRanges();data.addUpdateRange(0,count*8);data.needsUpdate=true}
  }
  mesh.visible=count>0
 }
 // No second copy in the reflection, light maps or environment probe.
 function finish(){mesh.visible=false}
 return {mesh,prepare,finish}
}

const vertexShader=`
 uniform sampler2D depthField,relief,mixed,planMap;
 attribute vec4 anchor,cutStone;
 varying vec3 world,facet;
 varying vec2 radial;
 ${siteGLSL}${splineGLSL}${countryGLSL}
 void main(){
  vec2 p=anchor.xy;
  bool rock=anchor.w<0.;
  float d=distance(cameraPosition.xz,p);
  float near=1.-smoothstep(rock?4.:8.,rock?7.:12.,d);
  if(near<=0.){gl_Position=vec4(0.,2.,0.,1.);return;}
  vec4 land=textureLod(relief,siteUV(p),0.);
  float snow=.714*smoothDepth(fieldUV(p));
  // Sink as the pack is crushed. Stones vanish beneath fresh powder.
  float show=rock?1.-smoothstep(.007,.033,snow):smoothstep(.026,.12,snow);
  if(show<=0.){gl_Position=vec4(0.,2.,0.,1.);return;}
  float e=textureLod(planMap,planUV(p),0.).x;
  float lip=smoothstep(-1.08,-.24,e)*(1.-smoothstep(.35,2.1,e));
  float lump=textureLod(mixed,p/8.,2.6).a-.29;
  float mass=lip*(.29*smoothstep(.024,.10,snow)+.57*smoothstep(.11,.29,snow));
  float h=land.x+country(p)+snow+max(-.45*snow,.41*mass*lump);
  float size=anchor.z*near*show;
  vec3 local=position;
  // A rounded, sheared crust rather than a pointed cone. Vary the
  // fracture plane of each cap without a texture lookup per vertex.
  float split=fract(dot(position.xz,vec2(4.23,7.77))+cutStone.w*8.6)-.5;
  local.xz*=1.+.29*split;
  local.x+=(cutStone.w-.5)*local.y*.72;
  local.z*=cutStone.z;
  local.y+=dot(position.xz,cutStone.xy)*.10+.15*split;
  local.y*=rock?.60:.62+.57*cutStone.w;
  vec2 s=mat2(cutStone.xy,vec2(-cutStone.y,cutStone.x))*local.xz;
  world=vec3(p.x+s.x*size,h+(local.y-.078)*size,p.y+s.y*size);
  radial=s;
  facet=vec3(anchor.w,local.y,smoothstep(.03,.36,snow));
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`

const fragmentShader=`
 varying vec3 world,facet;
 varying vec2 radial;
 uniform float day,skyGain;
 uniform vec3 keyTint,keyDir,lampTint,shopTint,coldTint;
 uniform sampler2D sunMask,yardMap,grainMap,mixed,dents;
 ${siteGLSL}${skyLightGLSL}${carLightGLSL}
 void main(){
  vec3 face=cross(dFdx(world),dFdy(world));
  face*=inversesqrt(max(1.e-19,dot(face,face)));
  vec2 crust=world.xz+world.y*vec2(.73,.43);
  vec3 fleck=texture2D(grainMap,crust*1.58).xyz-.5;
  vec2 dent=texture2D(dents,crust*.89).xy-.5;
  vec3 arc=vec3(radial.x,.25+facet.y,radial.y);
  vec3 n=normalize(face+(facet.x<0.?.17:1.13)*arc+vec3(fleck.x,.07,fleck.y)*.52+vec3(dent.x,0.,dent.y)*1.3);
  vec2 uv=siteUV(world.xz);
  vec4 lights=texture2D(yardMap,uv);
  float sun=texture2D(sunMask,uv).r;
  float frost=texture2D(mixed,crust*.89).r;
  float base=smoothstep(-.06,.43,facet.y+.10*fleck.z);
  vec3 rock=mix(vec3(.055,.042,.032),vec3(.31,.263,.206),-facet.x);
  vec3 snow=mix(vec3(.30,.39,.49),vec3(.82,.86,.92),.57*base+.26*facet.x);
  snow*=.72+.54*frost*frost;
  ${skogen?'snow=mix(snow,vec3(.25,.219,.184),(.72-.24*base)*(1.-facet.z));':''}
  vec3 albedo=facet.x<0.?rock:snow;
  float soft=facet.x<0.?.04:.21;
  vec3 light=skyLight(n)*skyGain*(.19+.81*lights.a);
  light+=keyTint*sun*sun*max(0.,(dot(keyDir,n)+soft)/(1.+soft));
  light+=2.*(lampTint*lights.r*lights.r+shopTint*lights.g*lights.g+coldTint*lights.b*lights.b);
  light+=headlamps(world,n,.22,day)*1.46+taillamps(world,n,day);
  gl_FragColor=vec4(albedo*(.62+.39*base+.34*fleck.z)*light,1.);
 }`
