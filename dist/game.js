import {backlight,coldSky,sideGlass} from './glasslite.js'
import {windSheets} from './spindrift.js'
import {bakeYard,yardGLSL,shopGLSL} from './yard.js'
import {winterUniforms,enamel,windowFinish,slush,wheelPatina} from './coachfinish.js'
import {previousTraffic,windCrust,snowRelief} from './snowfinish.js'
import {bonnet} from './nose.js'
import {bumpers} from './bumpers.js'
import {doorFurniture,windowChannel} from './coachdetails.js'
import {estateGlass} from './estate.js'
import {gateLine} from './corners.js'
import {tailAssembly} from './tail.js'
import {snowfallStream,sprayStream,packSurface} from './streams.js'
import {testDrive} from './testdrive.js'
import {terrainPool,composite} from './terrain-pool.js'
import {makeRaster} from './raster.js'
import {softwareFloor} from './software.js'
import {prepareWorld,snowVisibility,sceneryVisibility} from './visibility.js'
import {variants,calibrate,halfTrack,stripRise} from './coachwork.js'
import {snowRadiance,grainsVertex,grainsFragment} from './snowlight.js'
import {chase,opticsGLSL} from './optics.js'
import {parked} from './fleet.js'
import {openGarage} from './garage.js'
import {roadField,roadside} from './road.js'
import {createFront} from './front.js'
import {cluster} from './dials.js'
import {Chassis,travel} from './chassis.js'
import {Driveline} from './driveline.js'
import {makeFlash} from './afterfire.js'
import {createMotor,preloadMotor} from './motor.js'
import {surroundings} from './road-audio.js'
import {buildDepot} from './depot.js'
import {badgeGeometry,makeMedallion} from './badges.js'
import {makeSnowpack,makeMist} from './winter.js'
import {parts} from './parts.js'
import {outlines} from './lettering.js'
import {RoundedBoxGeometry} from './rounded.js'
import {mergeGeometries} from './geometry.js'
import * as T from './three.module.js'
const $=id=>document.getElementById(id),R=renderer(),scene=new T.Scene,cam=new T.PerspectiveCamera(54,1,.05,320),V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max,atan2,hypot}=Math,cl=(a,b,c)=>max(b,min(c,a)),mix=(a,b,t)=>a+(b-a)*t
document.body.prepend(R.domElement)
const isTouch=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
const rig=chase()
const launchOptions=new URLSearchParams(globalThis.location?.search||'')
const testing=launchOptions.get('test')==='30'
const fixedScale=testing||launchOptions.get('quality')==='full'
let quality=1
function resize(){R.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt((isTouch?1790000:2950000)/(innerWidth*innerHeight)))*quality);R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:51;cam.updateProjectionMatrix()}
onresize=resize;resize();cam.layers.enable(1)
scene.fog=new T.FogExp2(0x567398,.006)
scene.background=new T.Color(0x567398)
let seed=745;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function canvas(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function mesh(g,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m.isMaterial?m:new T.MeshStandardMaterial({color:m}));g.add(a);a.position.set(x,y,z);return a}
let cube=new T.BoxGeometry,flat=c=>new T.MeshBasicMaterial({color:c}),black=0x141721,steel=0x858993
function box(g,x,y,z,w,h,d,m){let a=mesh(g,cube,m,x,y,z);a.scale.set(w,h,d);return a}
function cyl(g,x,y,z,r,d,m,n=24){return mesh(g,new T.CylinderGeometry(r,r,d,n),m,x,y,z)}
function group(g,x=0,y=0,z=0){let a=new T.Group;g.add(a);a.position.set(x,y,z);return a}
function label(g,x,y,z,w,h,s,col,bg){let t=canvas(768,144,(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}c.font='bold 119px Arial';c.fillStyle=col;c.translate(W/2,0);c.scale(.93*W/c.measureText(s).width,1);c.textAlign='center';c.shadowColor='#080a15';c.shadowBlur=6;c.shadowOffsetY=4;c.fillText(s,0,116)});return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true}),x,y,z)}
let halo=canvas(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);for(let [p,v] of [[0,1],[.08,.65],[.28,.22],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+v+')');c.fillStyle=a;c.fillRect(0,0,128,128)})
function glow(g,x,y,z,w,h,color,opacity){let a=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));a.scale.set(w,h,1);a.position.set(x,y,z);g.add(a);return a}
const loader=new T.TextureLoader(),pixels={}
function surface(name,key){
let t=loader.load('./art/'+name+'.jpg',a=>{
if(!R.isWebGLRenderer&&key){
let C=document.createElement('canvas');C.width=1024;C.height=key==='sky'?512:1024
let ctx=C.getContext('2d');ctx.drawImage(a.image,0,0,C.width,C.height)
pixels[key]=ctx.getImageData(0,0,C.width,C.height).data
if(key==='sky')coldSky(pixels[key])}
})
t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=isTouch?4:key==='sky'?2:8;return t}
let clouds=surface('dusk','sky'),snowMap=surface('snow_01_Diffuse','snow'),roadMap=surface('asphalt_02_Diffuse','road'),iceMap=surface('Ice003_1K-JPG_Color','ice')
const firn=R.isWebGLRenderer?loader.load('./art/firn.png'):null
if(firn){firn.wrapS=firn.wrapT=T.RepeatWrapping;firn.anisotropy=isTouch?2:4}
let farCity=R.isWebGLRenderer?surface('horizon'):null,park=farCity
const climate={day:{value:0},night:{value:0},storm:{value:0},horizon:{value:new V(.34,.45,.61)},raySun:{value:new V(-1,.03,-.39)},cloudCover:{value:.56}}
let sky=mesh(scene,new T.SphereGeometry(260,40,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...climate,clouds:{value:clouds},city:{value:farCity}},
vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}',
fragmentShader:`varying vec3 v;uniform sampler2D clouds,city;uniform float day,night,storm,cloudCover;uniform vec3 horizon,raySun;
void main(){
vec3 n=normalize(v);float h=max(0.,n.y);
vec3 skyCol=texture2D(clouds,vec2(.5+atan(n.x,-n.z)/6.283185,.5+asin(h)/3.141593)).rgb;
vec3 tint=mix(vec3(.43,.56,.77),vec3(.11,.18,.34),smoothstep(.0,.54,h));
gl_FragColor=vec4(mix(vec3(.34,.45,.61),tint*skyCol*1.08+vec3(.02,.04,.076),smoothstep(-.05,.05,n.y)),1.);
float lat=asin(clamp(n.y,-.999,.999))/3.141593;
vec2 coord=vec2(.123+atan(n.x,-n.z)/6.283185,.167+lat*6.86);
vec3 town=texture2D(city,vec2(coord.x,clamp(coord.y,.125,.99))).rgb;
vec3 back=town*vec3(.602,.775,1.052)+vec3(.052,.109,.213);
float lit=smoothstep(.64,.99,town.r);
back+=lit*vec3(.66,.34,.058);
gl_FragColor.rgb=mix(gl_FragColor.rgb,back,(1.-smoothstep(.021,.071,n.y))*.81);
vec3 skyDay=mix(vec3(.79,.871,.93),vec3(.244,.52,.8),smoothstep(.0,.68,h));
float over=smoothstep(.35,.91,skyCol.g)*cloudCover;
skyDay=mix(skyDay,vec3(.54,.622,.71)+skyCol*.284,over);
vec3 skyNight=mix(vec3(.095,.154,.247),vec3(.018,.035,.092),smoothstep(.0,.44,h));
skyNight+=vec3(.069,.075,.096)*(skyCol.g-.41)*cloudCover;
float disc=max(0.,dot(n,raySun));
float halo=pow(disc,8.)*(1.-cloudCover*.76);
float above=smoothstep(.015,.07,n.y);
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(town*vec3(.711,.78,.86)+vec3(.177,.224,.267),skyDay,above),day);
gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(back*.39+lit*vec3(.95,.44,.12),skyNight,above),night);
gl_FragColor.rgb+=halo*above*mix(vec3(.53,.225,.058),vec3(.24,.194,.113),day)*(1.-night);
gl_FragColor.rgb+=above*pow(disc,218.)*(1.-cloudCover)*vec3(.7,.57,.327)*(1.-night);
// City glow catches the underside of low stratus. Stars fade with cloud and light.
 float scatter=exp(-abs(h-.087)*8.7)*above;
 float amber=pow(max(0.,dot(n,normalize(vec3(-.212,.09,-.958)))),5.);
 gl_FragColor.rgb+=vec3(.184,.072,.022)*(1.-day)*scatter*(.247+amber)*(.46+skyCol.r*.72);
 gl_FragColor.rgb+=vec3(.104,.052,.023)*above*halo*(1.-night)*smoothstep(.18,.68,skyCol.r);
 gl_FragColor.rgb+=above*day*(skyCol-.51)*.101;
 vec2 stars=vec2(coord.x*567.,lat*281.);
 vec2 seed=fract(floor(stars)*vec2(.3287,.27655));
 float weight=fract((seed.x+seed.y*9.5)*(seed.y+seed.x*29.84));
 float pin=1.-smoothstep(.0,.106+min(.082,fwidth(stars.y)*.36),length(fract(stars)-.5));
 gl_FragColor.rgb+=vec3(.51,.61,.725)*pin*smoothstep(.986,1.,weight)*night*(1.-cloudCover)*smoothstep(.088,.217,h);
 float lunar=max(0.,dot(n,normalize(vec3(-.32,.37,-.69))));
gl_FragColor.rgb+=(smoothstep(.99989,.99995,lunar)+.17*pow(lunar,87.))*night*(1.-cloudCover)*vec3(.78,.89,1.);
// The last daylight is a narrow warm horizon under the snow clouds.
float duskSky=above*(1.-night)*(1.-day)*(1.-storm*.83);
float gap=exp(-abs(h-.081)*10.4);
float warm=pow(max(0.,dot(n,normalize(vec3(-.72,.091,-.74)))),3.);
gl_FragColor.rgb+=duskSky*gap*vec3(.284,.098,.029)*(.21+.79*warm);
gl_FragColor.rgb+=vec3(.093,.037,.008)*night*cloudCover*scatter*(.54+.46*amber);
gl_FragColor.rgb*=1.-duskSky*vec3(.136,.071,.003)*smoothstep(.028,.39,h);
gl_FragColor.rgb=mix(gl_FragColor.rgb,horizon*(.88+.12*skyCol),storm*.58);
gl_FragColor=sRGBTransferEOTF(gl_FragColor);
}`}))
let lastReflection=-1,previousEye=new V(),previousView=new T.Quaternion()
let mirrored=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(640,384,{type:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),mirrorView=new T.Matrix4(),reflectAim=new V
function reflect(){
let w=Math.min(isTouch?514:850,Math.round(innerWidth*.54*quality))
const height=Math.round(w/cam.aspect)
const now=performance.now(),stable=previousEye.distanceToSquared(cam.position)<.045&&previousView.angleTo(cam.quaternion)<.024
if(isTouch&&lastReflection>=0&&target.width===w&&target.height===height&&stable&&now-lastReflection<(playing?31:46))return
lastReflection=now;previousEye.copy(cam.position);previousView.copy(cam.quaternion)
target.setSize(w,height)
mirrored.copy(cam);mirrored.layers.set(0);mirrored.position.y*=-1;cam.getWorldDirection(reflectAim);reflectAim.y*=-1
mirrored.lookAt(reflectAim.add(mirrored.position));mirrored.updateMatrixWorld()
mirrorView.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
ground.visible=marks.visible=false
visibleWorld.prepare(mirrored)
frontUnit.aim(mirrored,body)
R.setRenderTarget(target);R.render(scene,mirrored);R.setRenderTarget(null)
ground.visible=marks.visible=true}
const hemi=new T.HemisphereLight(0xc0d8ff,0x48576c,1.21);scene.add(hemi)
let sun=new T.DirectionalLight(0xffe6ca,1.31);sun.position.set(-5,5,7);scene.add(sun)
const headlight=new T.SpotLight(0xffe6ba,0,65,.435,.74,1.6)
if(R.isWebGLRenderer)scene.add(headlight,headlight.target)
let lamp=new T.PointLight(0xffb073,0,64);scene.add(lamp)
const fillLamp=new T.PointLight(0xff9852,0,60)
if(R.isWebGLRenderer)scene.add(fillLamp)
const streetBloom=[]
let car,body,red,wheels,tails,models=[745,244,245,744],choice=0,trim=0
// Compose solid parts once so each material needs only one draw per moving group.
// Vertex colour batches preserve paint differences without a draw call per part.
// Animated objects, mapped materials, the interactive cars and glass stay separate.
// Use world coordinates on the merged shells and local coordinates on cart prototypes.
// Roughness and colour are sampled separately, preserving the underlying enamel tint.
function scuff(m,type,staticWorld){
 m.customProgramCacheKey=()=>'patina-'+type+staticWorld
 m.onBeforeCompile=shader=>{
  shader.uniforms.snowDirt={value:firn};shader.uniforms.outdoorDay=climate.day
  shader.uniforms.pitting={value:roadMap}
  shader.uniforms.spray={value:drops}
  shader.vertexShader='varying vec3 exposed;varying float upFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nexposed=position;upFace=normal.y;')
  shader.fragmentShader='varying vec3 exposed;varying float upFace;uniform sampler2D pitting,spray,snowDirt;uniform float outdoorDay;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 panelUV=vec2(exposed.x+exposed.z*.79,exposed.y+exposed.z*.34-exposed.x*.19);
   float grain=texture2D(pitting,panelUV*.78).r-.5;
   float oxide=texture2D(pitting,panelUV*.123).g;
   float runoff=texture2D(spray,vec2(exposed.x+exposed.z*.83,exposed.y*.161)).r;
   float splash=(1.-smoothstep(.06,1.05,exposed.y))*(.36+1.6*runoff+grain);
   float crest=smoothstep(.72,.958,upFace)*smoothstep(.26,.55,exposed.y)*smoothstep(.32,.653,oxide+.53*grain-runoff*.19);
   float rimWet=exp(-abs(exposed.y-.094-grain*.058)*11.);
   float rust=smoothstep(.57,.846,oxide+.37*runoff+.24*grain)*.33;
   diffuseColor.rgb*=clamp(.988+grain*.38+.13*(oxide-.41)-splash*.245-runoff*.106,.48,1.31);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.181,.089,.043),rust*(.34+.66*splash));
   ${staticWorld?`
   diffuseColor.rgb*=1.-.49*exp(-max(0.,exposed.y)*5.5)-.108*rimWet;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.789,.92),.69*crest);
   roughnessFactor+=.39*crest-.17*rimWet;
   `:''}
   ${staticWorld?`
   // Raised ribs on warehouse panels, dirty freeze line at the base,
   // traces of zinc streaks and a dry crust on narrow horizontal ledges.
   float vertical=1.-smoothstep(.25,.68,abs(upFace));
   float nearHall=smoothstep(69.,74.,-exposed.z);
   float yard=smoothstep(87.,96.,abs(exposed.x))+smoothstep(142.,154.,exposed.z);
   float board=(abs(exposed.x)>99.?exposed.z:exposed.x)*5.5;
   float crease=fract(board);
   float rib=1.-smoothstep(.03,.13+fwidth(board)*.42,abs(crease-.245));
   float relief=smoothstep(.35,.52,crease)*(1.-smoothstep(.65,.84,crease));
   float ironWall=vertical*min(1.,nearHall+yard)*(1.-smoothstep(.22,.74,fwidth(board)));
   diffuseColor.rgb*=1.+ironWall*(relief*.132-.323*rib);
   vec3 spatter=texture2D(snowDirt,panelUV*.412).rgb;
   float sleet=smoothstep(.39,.66,spatter.b+grain*.39);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.65,.749),sleet*.29*exp(-abs(exposed.y-.211)*6.));
   diffuseColor.rgb*=1.+vertical*(spatter.b-.49)*.163;
   roughnessFactor+=.09*vertical*(spatter.g-.47);
   `:slush}
   float graze=abs(dot(normalize(vViewPosition),normalize(vNormal)));
   float wear=texture2D(pitting,panelUV*vec2(1.48,5.1)).r;
   float sandband=1.-smoothstep(.18,.612,exposed.y);
   float grey=smoothstep(.27,.67,oxide+.53*grain+.39*runoff)*sandband;
   diffuseColor.rgb+=vec3(.029,.032,.035)*grey*(.46+.76*wear);
   diffuseColor.rgb*=1.+.118*(wear-.46);
   roughnessFactor=clamp(roughnessFactor+.104*grain+.259*runoff+.079*splash+.098*(wear-.45)-.066*(1.-graze),.107,.953);
  `)
 }
}

function batchSolids(parent,staticWorld=false,pickup=null){
 if(!R.isWebGLRenderer)return
 let packs=new Map()
 parent.updateMatrixWorld(true)
 function pick(o){
  let m=o.material
  if(!o.isMesh||o.isInstancedMesh||o.userData.noBatch||!m||m.map||m.transparent||m.vertexColors||m.userData?.shared||m.side===T.BackSide||!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)return
  if(staticWorld&&banners.includes(o))return
  let region=staticWorld?Math.round(o.matrixWorld.elements[12]/50)+' '+Math.round(o.matrixWorld.elements[14]/42):'local'
  let type=m.isMeshBasicMaterial?'flat':m.metalness>.55?'gloss':m.metalness>.16?'satin':'matte'
  let key=region+type
  if(!packs.has(key))packs.set(key,{type,items:[]})
  packs.get(key).items.push(o)
 }
 if(staticWorld){
  for(let o of [...parent.children])if(!cars.some(c=>o===c.car))o.traverse(pick)
 }else parent.children.forEach(pick)
 for(let {type,items} of packs.values()){
  if(items.length<2)continue
  let list=[],double=false
  for(let o of items){
   let m=o.material,p=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   double=double||m.side===T.DoubleSide
   p.applyMatrix4(staticWorld?o.matrixWorld:o.matrix)
   let n=p.attributes.position.count,color=new Float32Array(n*3)
   for(let j=0;j<n;j++)m.color.toArray(color,j*3)
   p.setAttribute('color',new T.BufferAttribute(color,3))
   if(p.attributes.uv)p.deleteAttribute('uv')
   list.push(p)
  }
  let g=mergeGeometries(list)
  if(g){
   let m=type==='flat'?flat(0xffffff):type==='gloss'?std(0xffffff,.235,.77):type==='satin'?std(0xffffff,.33,.32):std(0xffffff,.54,.088)
   if(type!=='flat'){
    if(pickup)wheelPatina(m,pickup,firn)
    else scuff(m,type,staticWorld)
   }
   m.vertexColors=true;m.side=double?T.DoubleSide:T.FrontSide
   items.forEach(o=>o.removeFromParent())
   let a=mesh(parent,g,m)
   a.userData.noBatch=true
  }
 }
}

function fuse(parent){
 if(!R.isWebGLRenderer)return
 let by=new Map()
 for(let item of [...parent.children]){
  if(!item.isMesh||item.material.isShaderMaterial||item.isInstancedMesh||item.material.transparent||item.material.map&&!item.material.emissiveMap||item.userData.noBatch)continue
  let material=item.material,key=material.isMeshBasicMaterial||material.map?material.uuid:material.userData.shared?material.uuid:material.color.getHex()+'-'+material.roughness+'-'+material.metalness
  if(!by.has(key))by.set(key,[material,[]])
  by.get(key)[1].push(item)
 }
 for(let [m,objects] of by.values()){
  if(objects.length<2&&!m.userData.shared)continue
  let parts=objects.map(obj=>{
   obj.updateMatrix()
   let p=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()
   p.applyMatrix4(obj.matrix)
   if(!p.attributes.uv)p.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.attributes.position.count*2),2))
   parent.remove(obj);return p
  })
  let g=mergeGeometries(parts)
  if(g)mesh(parent,g,m)
 }
}
// Software path: move static fittings into indexed, material-local
// batches before the first frame. Keep each light, map and moving part
// independent, and do not duplicate vertices on the CPU.
function batchFittings(parent){
 const batches=new Map()
 for(const o of parent.children){
  const m=o.material
  if(!o.isMesh||o.userData.noBatch||o.userData.lens||!o.geometry.index||
     !m||m.map||m.userData.shared||m.transparent)continue
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(o)
 }
 for(const [m,parts] of batches){
  if(parts.length<2)continue
  const joined=mergeGeometries(parts.map(o=>{
   o.updateMatrix()
   return o.geometry.clone().applyMatrix4(o.matrix)
  }))
  if(!joined||joined.attributes.position.count>65536)continue
  for(const o of parts)parent.remove(o)
  mesh(parent,joined,m)
 }
}
function rounded(o,x,y,z,w,h,d,m,r=.012,n=1){
 if(!R.isWebGLRenderer&&n<2)return box(o,x,y,z,w,h,d,m)
 return mesh(o,new RoundedBoxGeometry(w,h,d,R.isWebGLRenderer&&(!isTouch||r>.026)?n:1,r),m,x,y,z)
}
function tube(o,pts,r,m,closed=false){
 let path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),closed,'catmullrom',.16)
 return mesh(o,new T.TubeGeometry(path,Math.max(3,pts.length*2),r,R.isWebGLRenderer?7:4,closed),m)
}
function loft(o,profiles,material){
 let data=[],uv=[],faces=[],width=profiles[0].length
 for(let j=0;j<profiles.length;j++)for(let i=0;i<width;i++){
  data.push(...profiles[j][i]);uv.push(i/(width-1),j/(profiles.length-1))
  let a=j*width+i
  if(i&&j)faces.push(a-width-1,a-width,a,a-width-1,a,a-1)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
 return mesh(o,g,material)
}
const std=(color,roughness=.45,metalness=.1,extras={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extras})
const rubber=std(0x101217,.78,0),mould=std(0x171820,.47,.12),alloy=std(0xa6abad,.24,.8),bright=std(0xd5d9de,.13,.86),shadowTrim=std(0x090b0f,.65,.14)
const lens=canvas(256,128,(c,w,h)=>{
 let g=c.createRadialGradient(127,66,2,127,66,146);g.addColorStop(0,'#fff');g.addColorStop(.24,'#eeeeee');g.addColorStop(.66,'#aaa');g.addColorStop(1,'#676767');c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<256;i+=9){c.fillStyle='#1114';c.fillRect(i,0,2,h);c.fillStyle='#fffa';c.fillRect(i+2,0,1,h)}
 for(let j=0;j<h;j+=8){c.fillStyle='#fff5';c.fillRect(0,j,w,1);c.fillStyle='#1114';c.fillRect(0,j+5,w,2)}
})
// Prismatic lens and reflector behind the filament.
const litLens=canvas(256,128,(c,w,h)=>{
 c.translate(128,64);c.scale(1.48,1)
 let g=c.createRadialGradient(0,0,1,0,0,91)
 for(let [r,col] of [[0,'#fffada'],[.065,'#fff9d8'],[.11,'#ffd3ab'],[.21,'#fd6341'],[.32,'#eb3220'],[.51,'#c5160d'],[.69,'#aa0f12'],[.84,'#760607'],[1,'#340105']])g.addColorStop(r,col)
 c.fillStyle=g;c.fillRect(-90,-65,180,130)
 for(let k=6;k<=74;k+=7){
  c.strokeStyle=k<26?'#ffcd9088':'#fa621957';c.lineWidth=2;c.beginPath();c.arc(0,0,k,0,2*pi);c.stroke()
 }
 for(let x=-86;x<=86;x+=7){c.fillStyle='#ffbe9d66';c.fillRect(x,-64,1,128);c.fillStyle='#1602005e';c.fillRect(x+4,-64,2,128)}
 for(let h=-62;h<64;h+=9){c.fillStyle='#3b0f2144';c.fillRect(-90,h,180,2)}
})
function lensMat(color,lum){
 const m=std(color,.191,.19,{map:R.isWebGLRenderer?lens:null,emissive:color,emissiveIntensity:lum,emissiveMap:R.isWebGLRenderer?lens:null})
 if(!R.isWebGLRenderer)return m
 m.customProgramCacheKey=()=> 'pressed-lens-3'
 m.onBeforeCompile=shader=>{
  shader.uniforms.skylight=climate.day
  shader.fragmentShader='uniform float skylight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
   'vec2 glassUV=vMapUv;',
   'vec2 flutes=glassUV*vec2(23.,13.);',
   'vec2 resolve=1.-smoothstep(vec2(.28),vec2(.89),fwidth(flutes));',
   'vec2 optic=cos(flutes*6.283185)*resolve;',
   'float border=min(min(glassUV.x,glassUV.y),min(1.-glassUV.x,1.-glassUV.y));',
   'float cap=1.-smoothstep(.0,.051,abs(glassUV.y-.907));',
   'float core=exp(-19.*dot(glassUV-.5,glassUV-.5));',
   'float nV=abs(dot(normal,normalize(vViewPosition)));',
   'vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
   'float sky=smoothstep(.03,.25,reflected.y);',
   'float mirror=exp(-abs(reflected.y-.17-.029*optic.x)*13.);',
   'outgoingLight*=1.+.118*optic.x+.09*optic.y+.082*optic.x*optic.y;',
   'outgoingLight+=diffuse*(.085+.26*skylight)*(.46+.52*core+.28*sky+.097*optic.x);',
   'outgoingLight+=vec3(.124,.163,.22)*(.46*mirror+.39*sky+.59*cap+.32*pow(1.-nV,2.))*(.36+.64*skylight);',
   'outgoingLight*=.58+.42*smoothstep(.005,.052,border);',
   '#include <opaque_fragment>'
  ].join('\n'))
 }
 return m
}
const clearPrism=R.isWebGLRenderer?canvas(256,144,(c,w,h)=>{
 c.translate(128,72);c.scale(1.43,1)
 let g=c.createRadialGradient(0,0,1,0,0,92)
 for(let [v,k] of [[0,'#fff'],[.14,'#fffce7'],[.37,'#e3dbcd'],[.63,'#877e6b'],[1,'#23202a']])g.addColorStop(v,k)
 c.fillStyle=g;c.fillRect(-94,-72,188,144)
 for(let z=6;z<80;z+=7){c.beginPath();c.arc(0,0,z,0,pi*2);c.strokeStyle='#fffb';c.stroke()}
 for(let j=-88;j<90;j+=6){c.fillStyle='#25232980';c.fillRect(j,-72,2,144)}
 for(let j=-72;j<72;j+=8){c.fillStyle='#fff7';c.fillRect(-90,j,180,1.4)}
}):null
let unlitRed=lensMat(0xc50b12,.202)
// Salt drops left by the tyres, from small pinheads to thicker aggregates.
const drops=R.isWebGLRenderer?canvas(1024,512,(c,w,h)=>{
 let state=17293,random=()=>((state=(1664525*state+1013904223)>>>0)/4294967296)
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 for(let j=0;j<390;j++){
  const a=random()*w,b=random()*h,s=random()
  c.fillStyle='rgba(255,255,255,'+(.34+random()*.66)+')'
  c.beginPath()
  for(let k=0;k<34;k++){
   let x=(random()-.5)*random()*159,y=random()-.5,r=.4+random()**6*(s*3.1+.44)
   let px=(a+x+w)%w,py=(b+y*random()*64+x*.29+h)%h
   c.moveTo(px+r,py);c.ellipse(px,py,r*1.41,r,.42,0,2*pi)
  }
  c.fill()
 }
}):null
if(drops){drops.wrapS=drops.wrapT=T.RepeatWrapping;drops.colorSpace=T.NoColorSpace;drops.anisotropy=4}
const parkedSalt={value:new T.Vector4(.16,.18,0,0)}
function weather(m,glass=false,body=null,old=false,wagon=false){
 if(!R.isWebGLRenderer)return m
 m.userData.shared=true
 m.customProgramCacheKey=()=>glass?'frost':'salt'
 m.onBeforeCompile=shader=>{
 shader.uniforms.residue=body?.userData.residue??parkedSalt
 shader.uniforms.crustMap={value:firn}
 shader.uniforms.earlyCar={value:+old}
 shader.uniforms.stationWagon={value:+wagon}
 shader.uniforms.spray={value:roadMap};shader.uniforms.flecks={value:drops}
 shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPos=position;')
 shader.fragmentShader=winterUniforms+'varying vec3 localPos; uniform sampler2D spray,flecks;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 vec2 co=vec2(localPos.x+localPos.z,localPos.y);
 float grain=texture2D(spray,co*vec2(.77,1.56)).g;
 float splash=texture2D(spray,co*vec2(2.4,.74)).g;
 float sn=texture2D(spray,co*vec2(.383,.39)).r;
 float dirt=smoothstep(.315,.547,grain*.63+splash*.48);
 float drizzle=smoothstep(.264,.619,texture2D(spray,co*vec2(4.,.278)).r);
 float grainSalt=smoothstep(.321,.576,sn*.87+splash*.34);
 float boot=abs(localPos.z)>2.24?1.:0.;
 float isRear=smoothstep(1.86,2.28,localPos.z);
 float h=localPos.y;
 ${glass?`
 float baseLine=.913-mix(mix(.041,.063,stationWagon),mix(.012,.023,stationWagon),earlyCar);
 float rim=1.-smoothstep(.0,.087,min(h-baseLine,1.343-h));
 float frost=smoothstep(.367,.782,sn*.56+dirt*.34+grain*.25)*rim;
 diffuseColor.rgb+=vec3(.084,.116,.157)*frost;
 float crystal=smoothstep(.25,.68,texture2D(flecks,co*vec2(.793,1.655)).r+.17*grain);
 float drip=texture2D(flecks,co*vec2(2.42,.489)).r;
 float freeze=rim*clamp(.142+1.4*crystal+.189*drip,0.,1.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.691,.786),freeze*.29);
 roughnessFactor+=.18*frost+.28*freeze+.083*drip;
 float dust=(rim+.08)*(.022+.145*dirt+.09*drizzle);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.42,.46),dust);
 roughnessFactor+=dust;
 `:`
 float along=localPos.z;
 float crust=smoothstep(.386,.663,sn*.64+grain*.59);
 float gritEdge=exp(-abs(h-.417-sin(along*4.8)*.026-sn*.124-.075*drizzle)*29.);
 float edgeCap=smoothstep(1.405,1.485,h)*smoothstep(.498,.704,abs(localPos.x));
 float speckle=texture2D(flecks,vec2(localPos.x+.61*along,h+.763*along)*2.17).r;
 float enamel=.8*edgeCap*crust+.17*gritEdge*crust;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.756,.848),enamel);
 roughnessFactor+=.42*enamel-.042*speckle;
 float sprayTrail=exp(-abs(abs(along)-1.36)*2.65);
 float run=texture2D(spray,co*vec2(1.9,.24)+vec2(0.,along*.037)).r;
 float saltLine=.463+.165*sprayTrail+.14*grain+.24*(run-.53);
 float wetDirt=(1.-smoothstep(.26,saltLine+.16,h))*(.14+.27*dirt+.235*drizzle+.33*grainSalt);
 float bead=smoothstep(.58,.773,splash*.46+sn*.59);
 float dip=co.x+along*along*.012;
 float speck=texture2D(flecks,vec2(dip*.612,h*1.224+.184*along)).r;
 float deposit=(1.-smoothstep(.36,.794+.086*sprayTrail,h))*(.36+sprayTrail*.55+.33*run);
 float salt=wetDirt+bead*(1.-smoothstep(.42,.88,h))*.21+deposit*speck;
 diffuseColor.rgb*=1.-.33*speck*deposit;
 salt+=isRear*(1.-smoothstep(.72,1.13,h))*(dirt*.096+.042*drizzle);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.085,.069,.056),vec3(.29,.268,.24),.32+.51*run+.21*bead),min(.86,salt));
 roughnessFactor=clamp(roughnessFactor+salt*.87+grain*.052,.16,.92);
 diffuseColor.rgb*=mix(.63,1.,smoothstep(.26,.95,h));
 `}`)
 shader.uniforms.weatherSky={value:clouds};shader.uniforms.nearPark={value:park};shader.uniforms.noon=climate.day;shader.uniforms.incident=climate.raySun;shader.uniforms.overcast=climate.cloudCover;shader.uniforms.midnight=climate.night
 shader.fragmentShader='uniform sampler2D weatherSky,nearPark; uniform float noon,midnight,overcast; uniform vec3 incident;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 eyeRay=normalize(vViewPosition);
 float winterLight=.58+noon*.42-midnight*.34;
 float nearField=1.-smoothstep(.004,.033,length(fwidth(localPos)));
 float micro=texture2D(flecks,(localPos.xz+localPos.y*vec2(.7,1.3))*1.38).r;
 float gritZone=smoothstep(.57,.84,abs(localPos.x))*(1.-smoothstep(.31,.82,h));
 float grainS=texture2D(spray,co*vec2(.371,1.81)+vec2(.166*localPos.z,h*h*.34)).r;
 vec3 refl=normalize(inverseTransformDirection(reflect(-eyeRay,normal),viewMatrix));
 vec3 eyeWorld=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
 float fogSky=smoothstep(-.075,.061,refl.y);
 vec3 sheen=texture2D(weatherSky,vec2(.5+atan(refl.x,-refl.z)/6.283185,.50+asin(clamp(refl.y,.0,.999))/3.141593)).rgb;
 vec2 parkUV=vec2(.123+atan(refl.x,-refl.z)/6.283185,.165+clamp(refl.y*2.46,-.134,.79));
 vec3 buildings=texture2D(nearPark,parkUV).rgb;
 float fresnel=pow(1.-clamp(dot(normal,eyeRay),0.,1.),3.);
 float blink=0.;
 // Project the illuminated façade only onto surfaces facing the store.
 float distanceToStore=(-74.45-eyeWorld.z)/min(-.0001,refl.z);
 vec2 hit=eyeWorld.xy+refl.xy*distanceToStore;
 vec2 frontEdge=abs(hit-vec2(-45.,5.72));
 float signBand=(1.-smoothstep(12.,14.1,frontEdge.x))*(1.-smoothstep(1.28,1.67,frontEdge.y));
 vec2 pane=abs(hit-vec2(-19.,2.15));
 float paneBand=(1.-smoothstep(58.,62.,pane.x))*(1.-smoothstep(1.4,2.1,pane.y));
 vec3 frontRadiance=(vec3(.65,.35,.048)*signBand+vec3(.16,.109,.075)*paneBand*(.5+.5*cos(hit.x*2.094)))*step(.0,distanceToStore)*smoothstep(.12,.35,-refl.z);

 for(int i=0;i<6;i++){
   vec3 lampVector=vec3(float(i/2-1)*58.,15.85,mod(float(i),2.)*68.-34.)-eyeWorld;
   float hot=max(0.,dot(normalize(lampVector),refl));
   blink+= (.84*pow(hot,1510.)+.126*pow(hot,128.)) / (1.+.001*dot(lampVector,lampVector));
 }
 // Reflected LED fascias and the rows of recessed lights over the fuel islands.
 float ceilDist=(4.49-eyeWorld.y)/max(.0001,refl.y);
 vec2 ceilPoint=abs(eyeWorld.xz+refl.xz*ceilDist-vec2(0.,129.));
 float roofGlow=(1.-smoothstep(10.24,11.37,ceilPoint.x))*(1.-smoothstep(5.1,5.87,ceilPoint.y))*smoothstep(.0,.13,refl.y);
 frontRadiance+=roofGlow*(vec3(.033,.23,.222)*smoothstep(4.62,5.24,ceilPoint.y)+vec3(.57,.84,.93)*exp(-abs(ceilPoint.y-3.35)*4.57)*(.58+.42*cos(ceilPoint.x*1.65)));
 // Reflections of the shorter approach lights on the connecting road.
 vec3 roadVector=vec3(eyeWorld.x<0.?-51.53:51.53,8.35,88.)-eyeWorld;
 float lampDot=max(0.,dot(normalize(roadVector),refl));
 blink+=(1.04*pow(lampDot,791.)+.173*pow(lampDot,54.))/(1.+.009*dot(roadVector,roadVector));
 float sideTint=smoothstep(.72,.875,abs(localPos.x));
 float dull=clamp(roughnessFactor,0.,.95);
 float polish=smoothstep(.34,.62,.48*splash+.48*grain+.15*sn);
 outgoingLight+=frontRadiance*(1.-dull)*(.18+.71*fresnel)*(.6+.4*polish);
 float skyline=exp(-abs(refl.y-.051)*12.5);
 float ribbon=exp(-abs(refl.y-.033)*41.);
 float lightLine=pow(max(0.,dot(refl,incident)),459.)*noon*(1.-overcast);
 float whiteSky=smoothstep(.024,.125,refl.y)*(1.-smoothstep(.16,.88,refl.y));
 vec3 reflectionLine=(vec3(.124,.163,.216)*ribbon+vec3(.083,.103,.144)*whiteSky)*(.33+.84*fresnel+.24*sheen.r);
 outgoingLight+=reflectionLine*(1.-dull)*winterLight+lightLine*vec3(.922,.755,.512)*(1.-dull);
 float fromLow=1.-smoothstep(-.348,-.052,refl.y);
 outgoingLight+=vec3(.076,.097,.132)*fromLow*(1.-dull)*winterLight*(.36+fresnel*.87);
 blink*=1.-noon*.917;
 float grad=smoothstep(.15,.83,buildings.r*.8+buildings.g*.55);
 outgoingLight+=vec3(.039,.065,.114)*(grad*.67+.11)*skyline*(.65+fresnel)*(.92-dull);
 vec3 gloss=(.11+.17*fresnel)*sheen*sheen*vec3(.69,.85,1.08)*fogSky;
 outgoingLight+=(1.-dull)*(gloss*${glass?'.79':'.95'}+blink*vec3(1.,.61,.27));
 ${glass?`
 float grime=smoothstep(.46,.681,grain*.76+splash*.48);
 float polar=abs(dot(eyeRay,normal));
 outgoingLight=outgoingLight/(1.+outgoingLight*1.72);
 outgoingLight*=vec3(.414,.591,.734);
 float frostRim=exp(-abs(h-baseLine)*28.)+exp(-abs(h-1.343)*48.);
 float clearArc=length(vec2(localPos.x-.014*earlyCar,(h-baseLine-mix(.034,.009,earlyCar))*1.047));
 float rimScrape=stationWagon*(1.-smoothstep(.0,.013,abs(clearArc-.578)));
 float defog=smoothstep(.955,1.06,h)*(1.-smoothstep(1.256,1.36,h));
 float dew=smoothstep(.366,.703,grain*.62+.47*splash+.35*drizzle)*frostRim;
 outgoingLight+=vec3(.16,.202,.263)*(.131*dew+.08*rimScrape*isRear+.292*micro*nearField*frostRim);
 outgoingLight+=vec3(.054,.096,.142)*skyline*(.41+.47*fresnel)*winterLight;
 outgoingLight+=vec3(.019,.032,.054)*whiteSky*(.64+.47*sheen.g);
 outgoingLight*=.95+.054*defog;
 outgoingLight+=buildings*buildings*vec3(.107,.155,.191)*(.65+1.03*fresnel)*(.85+.21*polish-grime*.29);
 float topSeal=smoothstep(1.34,1.413,h);
 outgoingLight*=1.-topSeal*.44;
 float wipe=1.-smoothstep(.59,.62,length(vec2(localPos.x-.014*earlyCar,(h-baseLine-mix(.034,.009,earlyCar))*1.047)));
 float grit=(1.-wipe*isRear*stationWagon)*grime;
 outgoingLight+=vec3(.024,.045,.059)*grit*(.33+.67*noon);
 diffuseColor.a=clamp(diffuseColor.a+rim*.12+grit*.13+fresnel*.16,.51,.91);
 ${windowFinish}
 `:`
 // The painted hollow under each 700 handle is shadowed on its upper lip.
 if(earlyCar<.5 && abs(localPos.x)>.883 && h>.716 && h<.88){
  float dz=min(abs(localPos.z-.126),abs(localPos.z-mix(1.049,1.037,stationWagon)));
  float center=mix(.789,.771,stationWagon);
  vec2 rel=abs(vec2(dz/.055,(h-center)/.035));
  float bowl=1.-smoothstep(.42,1.04,dot(rel*rel,rel));
  outgoingLight*=1.-bowl*(.33+.36*smoothstep(center-.014,center+.009,h));
 }
 vec3 gt=buildings*buildings*vec3(.104,.145,.186);
 outgoingLight+=gt*(.16+fresnel*.91)*(1.-dull)*(.36+.92*polish);
 outgoingLight+=vec3(.236,.209,.185)*speck*deposit;
 float stream=exp(-abs(h-.354-.095*sn-.03*sin(.85*localPos.z)) * 11.6);
 float saltFan=smoothstep(.04,.44,grainS)*stream*gritZone*(.51+.65*speck);
 outgoingLight=mix(outgoingLight,vec3(.158,.146,.133)*winterLight,.374*saltFan);
 outgoingLight+=vec3(.071,.077,.081)*speckle*nearField*gritZone;
 float flakeLight=smoothstep(.51,.68,splash*.76+grain*.55+.33*micro);
 outgoingLight+=vec3(.036,.038,.041)*(flakeLight-.41)*nearField*(.31+skyline+.93*blink)*winterLight;
 float seam=1.-smoothstep(.002,.021,abs(h-.856));
 outgoingLight+=.008*seam;
 float sideCurve=smoothstep(.78,.85,abs(localPos.x))*(1.-smoothstep(.88,.9,h));
 float archAO=smoothstep(.29,.397,h)*(1.-smoothstep(.362,.457,length(vec2(abs(localPos.z)-1.356,h-.318))));
 outgoingLight*=1.-archAO*.235*sideCurve;
 outgoingLight+=sideCurve*vec3(.011,.016,.024)*smoothstep(.38,.655,h)*(1.-smoothstep(.64,.84,h))*(.4+grad+blink);
 float baseSnow=(.5+.5*grainSalt)*smoothstep(.07,.28,sn)*sideCurve*(1.-smoothstep(.28,.565,h));
 outgoingLight+=vec3(.047,.054,.062)*baseSnow*(.42+.5*drizzle);
 float lip=1.-smoothstep(.0,.034,abs(localPos.y-.908));
 float frost=smoothstep(.424,.703,splash*.75+grain*.57)*lip;
 float pile=smoothstep(1.374,1.451,localPos.y)*smoothstep(.45,.707,sn*.7+grain*.5+splash*.3);
 float arch=length(vec2(abs(localPos.z)-1.385,h-.317));
 float chip=(1.-smoothstep(.012,.036,abs(arch-.383)))*smoothstep(.84,.9,abs(localPos.x))*smoothstep(.495,.616,grain*.56+splash*.77);
 outgoingLight=mix(outgoingLight,vec3(.135,.040,.009),chip*.8);
 outgoingLight=mix(outgoingLight,vec3(.37,.45,.57),(.58+.42*noon)*max(frost*.392,pile*.196));
 ${enamel}
 `}
 #include <opaque_fragment>`)

 }
 return m
}
const steeringFace=R.isWebGLRenderer?new T.MeshBasicMaterial({map:loader.load('./art/r-sport.webp'),alphaTest:.5,color:0xbbbbc0}):null
if(steeringFace)steeringFace.map.colorSpace=T.SRGBColorSpace
const rearIndicators=[lensMat(0xff7108,.15),lensMat(0xff7108,.15)]
for(let m of rearIndicators){m.userData.shared=true;m.emissive.set(0xff9215)}
const shield=canvas(384,384,makeMedallion)
shield.anisotropy=4
const frontUnit=createFront({mesh,box,cyl,tube,loft,rounded,glow,std,flat,bright,alloy,mould,rubber,shadowTrim,shield,badgeGeometry,R,day:climate.day})
function build(model,color){
 const spec=variants[model],wagon=model%10===5,old=model<500,ax=spec.base*.5
 let car=group(scene),body=group(car),wheels=[],tails=[],red=lensMat(0xdd0a05,1.96)
 if(R.isWebGLRenderer){red.emissiveMap=litLens;red.emissive.set(0xffdfd1)}
 const brakeChamber=lensMat(0x9f0011,.08),backChamber=lensMat(0xe1e6e5,.054)
 if(R.isWebGLRenderer){
  brakeChamber.emissiveMap=litLens;brakeChamber.emissive.set(0xffcec1)
  backChamber.emissiveMap=clearPrism;backChamber.emissive.set(0xfff8e6)
 }
 for(const m of [backChamber,brakeChamber,red])m.userData.shared=true
 const stops=[],backs=[]
 body.userData.rear={red,brakeChamber,backChamber,stops,backs}
 body.userData.residue={value:new T.Vector4(.043,.043,0,0)}
 let paint=weather(new T.MeshPhysicalMaterial({color,metalness:old?.164:.386,roughness:old?.265:.211,clearcoat:.91,clearcoatRoughness:old?.185:.139,envMapIntensity:1.06,side:T.DoubleSide}),false,body,old,wagon)
 let glass=weather(std(0x10212e,.155,.33,{transparent:true,opacity:.512,side:T.DoubleSide,envMapIntensity:.91,depthWrite:false}),true,body,old,wagon)
 paint.userData.carFinish=true
 glass.forceSinglePass=true
 // The 244's rain channel sweeps into a rounded quarter light. The
 // backlight and side opening share one measured C-pillar profile.
 const sidePane=R.isWebGLRenderer?glass:new T.MeshBasicMaterial({map:sideGlass(canvas,wagon,old)})
 const sedan240=model===244
 const width=old?.884:.895,top=old?1.423:1.408
 const {roofEnd:back,sillEnd:base,screen:fw,header:front,bPost:b,cPost:c}=spec
 let gap=std(0x090a0d,.38,.12,{side:T.DoubleSide})
 // Rounded, slightly crowned fenders with actual openings for the wheels.
 let zlist=[-2.32,-2.27,-2.22,-2.175,-2.16,-2.11,-1.89]
 for(let a of [-ax,ax]){
  for(let i=0;i<=30;i++)zlist.push(a-.368*cos(i*pi/30))
  if(a<0)zlist.push(-.89,-.63,-.44,-.21,0,.25,.58,.82)
 }
 zlist.push(1.94,2.134,2.178,2.195,2.241,2.29,2.324,2.337)
 function sideX(h){return width-(old?.028:.018)*Math.pow((h-.649)*3.1,2)-.018*Math.pow(max(0,(.449-h)*4.45),2)}
 function panel(z,s){
  let q=abs(abs(z)-ax),low=q>.3681?.277+.075*cl((z-ax-.39)/.44,0,1):.317+Math.sqrt(max(0,.368**2-q*q))
  let end=max(0,z-2.182,-2.17-z),sub=.103*Math.pow(end/.154,1.9)
  return [0,.16,.33,.51,.73,.841,.91,.93,.96,.981,1].map(t=>{
   if(!old&&!wagon&&z< -1.88)low=max(low,.316)
   let h=mix(low,.91,t),w=sideX(h)-sub-.04*Math.pow(max(0,(h-.845)/.066),2)
   w+=.007*sin((z+.41)*1.39)-.006*Math.pow(cos(z*2.27),2);
   w-=.021*cl((h-.838)/.065,0,1)*cl((-z-1.715)/.395,0,1);let bevel=cl((-z-1.11)/1.16,0,1)*cl((h-.786)/.124,0,1);return [s*w,h-.064*bevel,z]})
 }
 for(let s of [-1,1]){
  loft(body,zlist.map(z=>panel(z,s)),paint)
  for(let a of [-ax,ax]){
   let rings=[]
   for(let i=0;i<=36;i++){
    let q=i*pi/36
    rings.push([[.360,-.016],[.362,.012],[.37,.016],[.39,.013],[.418,-.003]].map(([r,off])=>{
     let h=.317+r*sin(q);return [s*(sideX(h)+off),h,a+r*cos(q)]}))
   }
   loft(body,rings,paint)
   cyl(body,s*.542,.347,a,.348,.134,shadowTrim,40).rotation.z=pi/2
   const liner=Array.from({length:39},(_,i)=>{
    const t=i*pi/38,h=.317+.36*sin(t),q=a+.36*cos(t)
    return [[s*.548,h-.024,q],[s*.782,h-.012,q],[s*(sideX(h)-.002),h,q]]
   })
   loft(body,liner,gap)
  }
  for(let [from,to] of old?[[-2.192,wagon?2.194:2.281]]:[[-2.176,-ax-.335],[-ax+.335,ax-.335],[ax+.335,2.191]]){
   let h=old?.769:.503
   if(!old&&from>0){
    const row=(v,d)=>Array.from({length:11},(_,i)=>{
     const z=mix(from,to,i/10)
     return [s*(sideX(h+v)+d),h+v+stripRise(z,wagon),z]
    })
    loft(body,[row(-.023,-.01),row(-.024,.012),row(-.016,.016),row(.02,.016),row(.024,.009),row(.023,-.01)],gap)
    loft(body,[row(.009,.0163),row(.014,.0163)],alloy)
    continue
   }
   rounded(body,s*(sideX(h)+.002),h,(from+to)/2,.027,old?.033:.051,to-from,mould,.01)
   rounded(body,s*(sideX(h)+.016),h+.011,(from+to)/2,.004,.006,to-from,old?bright:alloy,.001)}

  rounded(body,s*.845,.273,0,.048,.061,2*ax-.742,rubber)
  if(!old){
   // Pressed sill in front of the rear bumper and the rubber cap below
   // the rear rail. Leave the slot around the 700's ribbed corner insert.
   for(const direction of [-1,1]){
    const h=.375,q=direction<0?-2.014:2.022
    rounded(body,s*.862,h,q,.041,.172,.434,mould,.012)
    rounded(body,s*.875,.446,q,.021,.057,.434,rubber,.008)
    if(direction>0){
     const rows=[1.809,1.849,1.896,1.955,2.035,2.09,2.15,2.185,2.214,2.238,2.265,2.29].map(z=>{
      const height=.486+stripRise(z,wagon)-.062*cl((z-2.182)/.105,0,1)
      return [[s*.876,.411,z],[s*.894,.447,z],[s*.896,height-.011,z],[s*.884,height,z],[s*.864,height,z]]
     })
     loft(body,rows,gap)
    }
   }
  }
  if(old){
   for(let [a,z] of [[-ax+.383,ax-.383],[-2.219,-ax-.384],[ax+.384,2.211]]){
    rounded(body,s*.843,.324,(a+z)*.5,.055,.086,z-a,mould,.014)
    rounded(body,s*.864,.365,(a+z)*.5,.019,.013,z-a,0x414044,.005)
    rounded(body,s*.863,.29,(a+z)*.5,.015,.013,z-a,rubber,.005)
   }
  }
  if(R.isWebGLRenderer)for(let k of [-ax,ax]){
   const arc=Array.from({length:26},(_,j)=>{
    let a=j*pi/25,h=.317+.365*sin(a)
    return [s*(sideX(h)+.014),h,k+.365*cos(a)]})
   tube(body,arc,old?.0058:.008,old?alloy:mould)
  }

  for(let zz of [fw+.018,b,c]){
   let heights=zz===c?[.288,.388,.458,.516,.568,.618,.668,.701,.731,.749,.815,.864,.894]:[.278,.38,.53,.73,.855,.903]
   tube(body,heights.map(h=>[s*(sideX(h)+.007),h,zz+(zz===c?min(0,ax-Math.sqrt(max(.044,.447**2-max(0,h-.317)**2))-c)*cl((.73-h)/.045,0,1):.012*(.8-h))]),.0041,gap)}
  doorFurniture({body,old,s,b,c,fw,loft,box,cyl,tube,rounded,bright,rubber,mould,alloy,gap,paint,std,gpu:R.isWebGLRenderer,park,clouds,day:climate.day})
  rounded(body,s*.858,.908,(fw+base)*.5-(wagon?.061:0),.026,.028,base-fw-(wagon?.122:0),rubber)
  rounded(body,s*.86,.923,(fw+base)*.5-(wagon?.061:0),.017,.006,base-fw-(wagon?.121:0),old?bright:alloy)
  let ws=h=>.839-.224*(h-.917),frame=(lo,hi,wide,m)=>{
   let pts=[.915,.953,1.235,top].map(h=>{
    let t=(h-.915)/(top-.915),a=lo+t*(hi-lo)
    return [[s*(ws(h)+(m===paint?.019:.008)),h,a-wide/2],[s*(ws(h)+(m===paint?.023:.012)),h,a],[s*(ws(h)+(m===paint?.019:.008)),h,a+wide/2]]})
   loft(body,pts,m)}
  frame(fw,front,old?.079:.089,paint);frame(b,b+.051,old?.106:.121,gap)
  frame(b-.009,b+.042,old?.042:.069,old?mould:paint)
  if(wagon)frame(c,c-(old?.085:.093),old?.08:.096,paint)
  if(sedan240){
   // Each station sets the height and the rear edge of the side glass.
   // Return the painted metal into the backlight instead of laying a
   // straight strap over the glass, which left a triangular cutout.
   const stations=[[.908,1.466],[.938,1.464],[.96,1.45],[1.025,1.395],
    [1.12,1.318],[1.215,1.235],[1.285,1.172],[1.32,1.131],[1.346,1.092],
    [1.363,1.052],[1.373,1.009],[1.379,.956],[1.383,.89]]
   let belt=(h,z,d=0)=>[s*(ws(h)+.015+d),h,z]
   let cover=[...stations,[1.403,.89],[1.422,.89]]
   let pillar=cover.map(([h,z])=>{
    let t=(h-.914)/(top-.914),outer=mix(base,back,t)
    return [[-.009,-.009],[.002,.001],[.013,.003],[.32,.004],[.74,.005],[.94,.003],[1,-.005]].map(([f,d])=>belt(h,f<.02?z+f:mix(z,outer+.005,f),d))
   })
   loft(body,pillar,paint)
   const edge=stations.slice(1).map(([h,z])=>belt(h,z,.005))
   tube(body,[belt(.937,1.015),belt(.937,1.33),belt(.937,1.414),...edge,
    belt(1.386,.7),belt(1.388,.48),belt(1.387,b+.075),belt(1.38,b+.052),
    belt(1.36,b+.043),belt(1.16,b+.012),belt(.971,b-.01),belt(.942,b+.001),belt(.937,b+.025),belt(.937,1.017)],.013,mould)
   // Quarter vent divider is fixed to the door and meets the curved seal.
   const post=[[.932,1.131],[1.069,1.093],[1.225,1.051],[1.378,1.009]]
   loft(body,post.map(([h,z])=>[belt(h,z-.029,.002),belt(h,z-.017,.009),
    belt(h,z+.018,.01),belt(h,z+.027,.002)]),gap)
   tube(body,post.map(([h,z])=>belt(h,z+.017,.01)),.0045,alloy)
   tube(body,post.map(([h,z])=>belt(h,z-.022,.01)),.006,mould)
   tube(body,[[s*.852,.929,b+.001],[s*.814,1.12,b+.006],[s*.753,1.383,b+.047]],.005,alloy)
  }else if(wagon)frame(base-.086,back-.084,old?.11:.102,paint)
  else {
   const profile=[[.915,1.445],[.949,1.425],[1.012,1.387],[1.252,1.242],[1.341,1.189],[1.382,1.165],[1.409,1.149]]
   loft(body,profile.map(([h,z])=>{
    const f=cl((h-.914)/(top-.914),0,1),outside=mix(base,back,f)
    return [[z-.007,.003],[z,.017],[z+.011,.024],[mix(z,outside,.71),.022],[outside+.007,.006]].map(([u,a])=>[s*(ws(h)+a),h,u])
   }),paint)
  }
  const channel=(shape,metal=false)=>windowChannel({body,s,loft,ws,old,gpu:R.isWebGLRenderer,rubber,bright,gap},shape,metal)
  const low=.938,high=top-.028
  channel([[fw+.075,low,.028],[b-.059,low,.023],[b-.009,high,.026],[front+.042,high,old?.075:.046]],old)
  if(!sedan240){
   const end=wagon?c-.052:1.425,upper=wagon?c-.134:1.157
   channel([[b+.058,low,.023],[end,low,.023],[upper,high,.027],[b+.103,high,.023]],old)
   if(wagon)channel([[c+.054,low,old?.049:.022],[base-.129,low,old?.067:.037],
    [back-.136,high,old?.079:.032],[c-.032,high,old?.049:.022]],old)
   const q0=wagon?c-(old?.218:.237):.964
   const q1=q0-.024
   const points=[.936,1.027,1.33,top-.026].map(h=>{
    let u=mix(q0,q1,(h-.936)/.45)
    return [[u-.022,.009],[u-.018,.019],[u+.015,.02],[u+.021,.009]].map(([z,d])=>[s*(ws(h)+d),h,z])
   })
   loft(body,points,gap)
   if(R.isWebGLRenderer)tube(body,points.map(row=>row[1]),.004,old?alloy:mould)
   if(!wagon){
    frame(c,c-.114,.063,paint)
    for(let edge of [-1,1])tube(body,[.932,1.102,1.272,1.382].map(h=>[s*(ws(h)+.023),h,c+.036*edge-(h-.925)*.237]),.007,mould)
   }
  }
 if(R.isWebGLRenderer){
  // Rolled trim at the gutter, pinch welds and shoulder crease.
  if(!sedan240)tube(body,[[s*.748,top+.011,front+.008],[s*.749,top+.019,front+.15],[s*.748,top+.018,back-.11],[s*.749,top+.012,back+.012]],.0065,old?bright:alloy)
  if(wagon){
   if(old){
    // Louvered extractor immediately behind the rear quarter window.
    const ventZ=2.061
    rounded(body,s*.874,.841,ventZ,.02,.071,.18,rubber,.009)
    rounded(body,s*.882,.841,ventZ,.006,.064,.173,gap,.003)
    for(let i=-6;i<=6;i++){
     rounded(body,s*.886,.841,ventZ+.012*i,.009,.061,.0044,0x494848,.001).rotation.y=s*.23
    }
   }else{
    // Black vertical insert at the back end of the roof gutter.
    loft(body,[[1.271,back-.036],[1.312,back-.053],[1.369,back-.07]].map(([h,z])=>
     [[s*(ws(h)+.024),h,z-.027],[s*(ws(h)+.025),h,z+.008]]),gap)
   }
  }
  if(s===(old?1:-1)){
   let a=old?1.856:1.812,h=old?.626:.719
   let flap=[[-.087,-.048],[-.086,-.063],[-.068,-.071],[.067,-.071],[.086,-.062],[.087,-.048],[.087,.052],[.086,.066],[.069,.071],[-.068,.071],[-.087,.062],[-.087,.052]]
   tube(body,flap.map(([u,v])=>[s*(sideX(h+v)+.007),h+v,a+u]),.0036,gap,true)
   rounded(body,s*(sideX(h)+.009),h,a+.088,.008,.027,.005,mould,.002)
  }
 }

  let sides=[0,.09,.31,.52,.71,.85,1].map(t=>[0,.13,.29,.45,.57,.72,.88,1].map(u=>{
   let h=mix(.916,top,t)
   return [s*(ws(h)+.005*sin(t*pi)+.004*sin(u*pi*3.13)),h,mix(mix(fw,front,t),mix(base,back,t),u)]}))
  loft(body,sides,sidePane)
  tube(body,[[s*.838,.909,fw],[s*.789,1.144,mix(fw,front,.47)],[s*.724,top,front]],.019,old?bright:paint)
  if(sedan240){
   tube(body,[[s*.845,.912,base+.008],[s*.821,1.031,base-.093],
    [s*.772,1.26,back+.136],[s*.745,1.393,back+.025],[s*.741,1.413,back-.005]],.013,paint)
  }else if(!wagon)tube(body,[[s*.722,top,back],[s*.837,.91,base]],.022,paint)
  if(!sedan240){
   tube(body,[[s*.739,top+.018,front],[s*.74,top+.022,back]],.011,old?bright:mould)
   tube(body,[[s*.735,top-.004,front],[s*.738,top+.003,.32],[s*.738,top-.002,back]],.023,paint)
  }
  tube(body,[[s*.852,.935,fw+.04],[s*.852,.935,base-.12]],.0036,bright)
 }
 // Shaped glass, rubber gaskets, rear demister, hood & roof pressings.
 let samples=[-1,-.974,-.905,-.73,-.47,-.25,0,.25,.47,.73,.905,.974,1]
 let highStop
 if(wagon)highStop=estateGlass({body,old,base,back,top,loft,tube,box,cyl,rounded,paint,mould,rubber,bright,glass,gap,alloy,gpu:R.isWebGLRenderer,
  software(pane,cuts,samples,lo,hi){
   pane.material=new T.MeshBasicMaterial({map:backlight(canvas,true,old)})
   const uv=pane.geometry.attributes.uv
   cuts.forEach((t,j)=>samples.forEach((k,i)=>uv.setXY(j*samples.length+i,(k+1)/2,(t-lo)/(hi-lo))))
  }})
 for(let rear of wagon?[false]:[false,true]){
  let s=rear?1:-1,start=rear?base:fw,stop=rear?back:front
  // Rounded screen corners and a painted return around the aperture. The 245
  // has an inset backlight, the 745 glass sits much closer to the D pillars.
  let sedanScreen=rear&&sedan240
  let lo=sedanScreen?.063:rear?.043:.014,hi=sedanScreen?.94:rear?.948:.971
  function screen(t,k,d=0){
   let inset=sedanScreen?.059+.03*t:rear?.047:.028
   let edge=min((t-lo)/(hi-lo),(hi-t)/(hi-lo)),r=sedanScreen?.139:rear?.061:.079
   let corner=r*(1-Math.sqrt(max(0,1-Math.pow(max(0,1-max(0,edge)/r),2))))
   let half=.837-.112*t-inset-corner*(top-.914)
   let bow=(1-k*k)*(sedanScreen?.051:rear?.048:.072)
   return [half*k,mix(.914,top,t),mix(start,stop,t)+s*(bow+d)]}
  const cuts=[0,.006,.02,.046,.09,.16,.29,.45,.6,.81,.9,.962,.987,.997,1].map(t=>mix(lo,hi,t))
  const pane=loft(body,cuts.map(t=>samples.map(k=>screen(t,k))),glass)
  if(rear){
   const t=sedan240?.173:.204
   highStop=screen(t,0,R.isWebGLRenderer?-.018:.009)
   const [x,y,z]=highStop
   rounded(body,x,y-.009,z-.048,.249,.075,.09,rubber,.018)
   rounded(body,x,y-.055,z-.069,.282,.041,.139,mould,.014)
  }
  if(rear&&!R.isWebGLRenderer){
   pane.material=new T.MeshBasicMaterial({map:backlight(canvas,wagon,old)})
   const uv=pane.geometry.attributes.uv
   cuts.forEach((t,j)=>samples.forEach((k,i)=>uv.setXY(j*samples.length+i,(k+1)/2,(t-lo)/(hi-lo))))
  }
  for(let k of [-1,1]){
   let edges=[-.016,...cuts,1.022].map(t=>{let [x,y,z]=screen(t,k),outer=(.848-.108*t)*k
    return [[x,y,z],[mix(x,outer,.68),y,z+s*.009],[outer,y,mix(start,stop,t)+s*.014]]})
   loft(body,edges,paint)
   tube(body,cuts.map(t=>screen(t,k,.005)),rear?.013:.015,rubber)
   if(old)tube(body,cuts.map(t=>screen(t,k,.018)),sedanScreen?.0068:.0052,bright)
  }
  for(let t of [lo,hi]){
   let border=t===lo?-.018:1.027
   loft(body,[0,.28,.75,1].map(f=>samples.map(k=>{
    let [x,y,z]=screen(t,k),q=mix(t,border,f)
    return [mix(x,k*(.843-.112*q),f),mix(.914,top,q),z+(q-t)*(stop-start)+s*f*(.014-.017*k*k)]
   })),paint)
   tube(body,samples.map(k=>screen(t,k,.007)),rear?.013:.014,rubber)
   if(old)tube(body,samples.map(k=>screen(t,k,.019)),sedanScreen?.0068:.0047,bright)
  }
  if(rear){
   if(R.isWebGLRenderer){
    for(let k of [-.958,.958]){
     const low=screen(lo+.057,k,.004),high=screen(hi-.061,k,.004)
     tube(body,[low,screen(.5,k,.004),high],.0024,0x714737)
     box(body,...screen(.25,k,.005),.014,.028,.009,steel)
    }
   }
   if(R.isWebGLRenderer)for(let i=1;i<=13;i++)tube(body,[-.962,-.7,-.36,0,.36,.7,.962].map(k=>screen(mix(lo,hi,i/14),k,.003)),.00122,0x704b36)
  }else for(let off of [-.38,.331]){
   const blade=[-.238,-.144,0,.114,.244].map(u=>screen(.143+u*.125,(u+off)/.812,.016))
   tube(body,blade,.007,rubber)
   tube(body,[screen(.031,off/.812+.191,.018),screen(.067,off/.812+.145,.026),screen(.143,off/.812,.024)],.008,mould)}
 }
 if(sedan240){
  // The roof is slightly crowned front to back. Roll off the rear
  // corners and drop the gutters toward the C pillars.
  let arch=[[front-.023,1.451,1.396],[front+.002,1.468,1.409],[front+.05,1.481,1.418],
   [front+.135,1.489,1.425],[.21,1.498,1.435],[.505,1.498,1.434],[.752,1.494,1.427],
   [.918,1.486,1.417],[1.015,1.478,1.412],[1.095,1.469,1.409],
   [1.144,1.458,1.405],[1.177,1.437,1.401],[1.193,1.414,1.389]]
  let crown=(z,y,hem,k)=>[k*.75,y-(y-hem)*(.58*k*k+.42*k**14),z+cl((z-.98)/.2,0,1)*.044*(1-k*k)]
  loft(body,arch.map(([z,y,hem])=>samples.map(k=>crown(z,y,hem,k))),paint)
  for(let side of [-1,1]){
   let gutter=arch.slice(0,-2)
   loft(body,gutter.map(([z,y,hem])=>[[side*.727,hem+.029,z],[side*.749,hem+.003,z],
    [side*.756,hem-.009,z],[side*.755,1.393,z],[side*.737,1.378,z]]),paint)
   let points=[[side*.848,.913,fw-.03],[side*.792,1.18,mix(fw,front,.51)-.036],[side*.76,1.377,front-.038],
    ...gutter.slice(0,-1).map(([z,y,hem])=>[side*.758,hem-.001,z]),[side*.754,1.402,1.115]]
   tube(body,points,.009,mould)
   tube(body,points.map(([x,y,z])=>[x+side*.006,y+.002,z]),.005,bright)
  }
 }else loft(body,[front-.012,front+.017,front+.112,.21,back-.126,back-.027,back+.015].map((z,i)=>samples.map(k=>{
  let bend=[.051,.026,.008,0,.009,.026,.051][i]
  return [.749*k,top+(old?.078:.073)-.033*k*k-.031*Math.pow(k,16)-bend,z]})),paint)
 for(let s of [-1,1]){
  if(sedan240)continue
  tube(body,[[s*.716,top+.037,front],[s*.715,top+.053,.1],[s*.713,top+.037,back]],.011,paint)
  if(old){
   // Continuous stainless rain gutter and folded roof flange.
   tube(body,[[s*.742,top-.004,front-.009],[s*.748,top+.011,front+.082],[s*.75,top+.016,(front+back)*.5],[s*.748,top+.012,back-.045],[s*.746,top,back+.012]],.019,paint)
   tube(body,[[s*.848,.913,fw-.03],[s*.789,1.175,mix(fw,front,.51)-.039],[s*.753,top-.006,front-.041],[s*.75,top+.014,front+.01],[s*.751,top+.024,front+.064],[s*.752,top+.024,back-.06],[s*.748,top+.018,back-.009]],.008,bright)
  }
  if(wagon&&!old){
   // Continuous raised rail with a radiused bend returning into the
   // two rubber feet, visible in the chase view above the tailgate.
   const x=s*.605
   const rail=[[-.105,1.473],[-.098,1.497],[-.081,1.516],[-.056,1.532],
    [-.021,1.539],[.064,1.542],[.58,1.547],[1.307,1.548],[1.763,1.545],
    [1.821,1.542],[1.857,1.534],[1.885,1.516],[1.898,1.495],[1.905,1.466]]
   tube(body,rail.map(([z,y])=>[x,y,z]),.0182,alloy)
   for(const z of [-.09,1.893]){
    const f=z<1?1:-1
    rounded(body,x,1.458,z+.029*f,.071,.043,.177,rubber,.015)
    rounded(body,x,1.474,z+.026*f,.059,.034,.151,mould,.012)
    rounded(body,x,1.488,z,.047,.029,.064,alloy,.01)
    if(R.isWebGLRenderer)for(const d of [-.038,.079])cyl(body,x,1.492,z+d*f,.006,.003,steel,8)
   }
  }
 }
 bonnet({body,loft,tube,old,fw,paint,gap})
 if(R.isWebGLRenderer){
  for(let s of [-1,1])for(let i=0;i<16;i++){
   let x=s*(.084+i*.03)
   rounded(body,x,.96-.026*x*x,fw-.177,.011,.006,.069,mould,.003)
  }
  for(let s of [-1,1])rounded(body,s*.374,.944,fw-.29,.027,.014,.031,mould,.005)
 }
 let deckEdge
 if(!wagon){
  let h=old?.939:.954
  let sections=[[base-.062,h-.003],[base+.107,h],[1.984,h-.003],[2.219,h-.01],[2.301,h-.014],[2.333,h-.019],[2.353,h-.031],[2.362,h-.053],[2.365,.817],[2.361,.791],[2.356,.773],[2.344,.764],[2.314,.761]]
  const e=(old?.782:.767)/.857
  const side=[.475,.736,.763,.784,.83,e-.009,e]
  const profile=[...side.map(t=>-t).reverse(),0,...side]
  function boot(z,y,k){
   let f=cl((y-.79)/.125,0,1)
   if(sedan240)y+=f*.018*cl((2.295-z)/.67,0,1)
   return [.857*k,y-f*(.009*k*k+.026*k**14+.004*cl((abs(k)-.741)*35,0,1)),z-.014*k*k-.019*k**14]
  }
  loft(body,sections.map(([z,y])=>profile.map(k=>boot(z,y,k))),paint)
  deckEdge=sections.map(([z,y])=>boot(z,y,e))
  for(let side of [-1,1]){
   const seam=deckEdge.slice(1,11).map(([x,y,z],i)=>[side*x,y+.001*cl(7-i,0,1),z+.001*cl(i-3,0,1)+.0065*cl((i-5)/2,0,1)])
   tube(body,seam,.00335,gap)
   tube(body,sections.slice(1,6).map(([z,y])=>boot(z,y,side*.753)),.0056,paint)
  }
 }
 // Lower body, inset licence plate and bumper corners.
 rounded(body,0,.424,.018,1.48,.33,4.59,rubber,.062);rounded(body,0,.493,2.321,1.506,.04,.063,paint,.009);rounded(body,0,.506,-2.334,1.572,.053,.079,paint,.009)
 rounded(body,0,.655,-2.262,1.652,.351,.159,paint,.043,2)
 rounded(body,0,.68,wagon?2.213:old?2.209:2.245,1.672,wagon?.45:.425,.166,paint,.036,2)
 if(wagon){
  // Drawn sheet metal with a continuous radiused well behind the licence plate.
  let W=gateLine(old,.708)
  let loop=(x0,y0,z,w,h,r)=>{
   let pts=[]
   for(let i=0;i<4;i++)for(let j=0;j<=6;j++){
    let a=(i+j/6)*pi*.5
    pts.push([x0+(i===0||i===3?w-r:r-w)+cos(a)*r,y0+(i<2?h-r:r-h)+sin(a)*r,z])}
   return [...pts,pts[0]]
  }
  let shell=(h,z,w,a,r)=>loop(0,h,z,w,a,r).map(([x,y,z])=>{
   const crown=old?0:cl((y-.857)/.072,0,1)
   // The glass sits lower in the 700 door. Roll the panel back
   // underneath the chrome strip so the two corners never clip it.
   return [x+Math.sign(x)*(gateLine(old,y)-W)*cl((abs(x)-.414)/.25,0,1),
    y-.031*crown,z-.022*crown*(x/.742)**2]
  })
  const ph=old?.727:.703,well=(w,h,r,z)=>shell(ph,z,w,h,r)
  // Two sets of draw radii: the early upright plate panel and the wider,
  // soft-cornered recess of the 700. Return the lip underneath the lamps.
  const stations=old?
   [[.391,.153,.055,2.376],[.373,.133,.049,2.376],[.359,.123,.046,2.372],
    [.351,.118,.043,2.364],[.344,.11,.038,2.334],[.332,.101,.031,2.325],[.319,.099,.026,2.324]]:
   [[.418,.149,.063,2.377],[.394,.13,.052,2.376],[.384,.124,.05,2.373],
    [.376,.116,.047,2.367],[.362,.105,.043,2.337],[.351,.097,.038,2.328],[.33,.092,.032,2.327]]
  loft(body,[shell(.708,2.3,W+.023,.223,.041),shell(.708,2.345,W+.009,.222,.042),
   shell(.708,2.365,W,.218,.048),shell(.708,2.371,W-.014,.211,.05),shell(.708,2.374,W-.054,.202,.048),
   shell(.711,2.377,.484,.178,.072),...stations.map(v=>well(...v)),
   well(.222,.074,.016,2.322),well(.002,.002,.001,2.321)],paint)
  // Lower fold, upper break line and gasket at the base of the screen.
  if(old)tube(body,[[-.633,.912,2.37],[-.427,.914,2.379],[0,.917,2.39],[.427,.914,2.379],[.633,.912,2.37]],.004,paint)
  for(let s of [-1,1])tube(body,[.91,.854,.727,.602,.536,.509,.494].map(h=>[s*(gateLine(old,h)+.002-.014*cl((.523-h)/.029,0,1)),h,2.362]),.0036,gap)
 }
 bumpers({body,loft,rounded,box,old,wagon,paint,mould,rubber,bright,alloy,shadowTrim,gpu:!!R.isWebGLRenderer,std})
 // Lip around the number plate and the thin ridge below the rear screen.
 if(wagon){
  tube(body,[[-.65,.496,2.366],[0,.491,2.37],[.65,.496,2.366]],.0048,gap)
 }else{
  if(old){
   // Continuous pressed surround, with a folded step beneath the number
   // plate. The inboard ends of both lenses drop into this pressing.
   function pressing(y,z,w,h,r){
    let out=[]
    for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
     let a=(i+j*.25)*pi/2,k=sin(a),m=cos(a)
     let dy=(i<2?h-r:r-h)+k*r
     out.push([((i===0||i===3?w-r:r-w)+m*r)*(1-.017*dy/h),y+dy,z-.002*dy/h])
    }
    return out.concat([out[0]])
   }
   loft(body,[[.621,2.318,.353,.14,.012],[.623,2.357,.346,.137,.012],
    [.623,2.363,.333,.133,.014],[.625,2.363,.318,.123,.018],
    [.628,2.359,.296,.107,.017],[.626,2.317,.286,.088,.011],
    [.627,2.307,.28,.084,.008],[.627,2.305,.265,.077,.006]].map(a=>pressing(...a)),paint)
   rounded(body,0,.629,2.308,.56,.165,.011,rubber,.007)
   rounded(body,0,.495,2.35,1.56,.019,.033,paint,.006)
   rounded(body,0,.744,2.36,.635,.019,.013,mould,.004)
  }else rounded(body,0,.637,2.343,.621,.25,.034,mould,.012)
  if(!old)rounded(body,0,.508,2.333,1.668,.055,.048,paint,.011)
 }
 let ph=wagon?(old?.727:.713):old?.626:.644,pz=wagon?(old?2.334:2.336):old?2.319:2.358
 rounded(body,0,ph,pz-.004,wagon?.533:.55,wagon?.126:.138,.016,mould,.009,2)
 rounded(body,0,ph,pz+.005,wagon?.527:.536,wagon?.118:.123,.009,shadowTrim,.004)
 let plate=canvas(832,176,(c,w,h)=>{
  let gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#93958f');gradient.addColorStop(.21,'#eeeeda');gradient.addColorStop(1,'#c7c9bd')
  c.fillStyle=gradient;c.fillRect(0,0,w,h);c.fillStyle='#192027';c.font='bold 151px Arial';c.textAlign='center';c.fillText('GBG',210,141,312);c.fillText(String(model),622,141,300)
  c.fillStyle='#414544';c.fillRect(377,27,73,121);c.fillStyle='#c39838';c.fillRect(380,30,67,114)
  c.font='900 34px Arial';c.fillStyle='#563c2b';c.fillText(old?'86':'89',414,66);c.fillRect(388,79,51,2);c.fillStyle='#d9d4bb';c.fillRect(390,91,47,37)
  for(let x of [214,618]){
   let pool=c.createRadialGradient(x,2,6,x,0,206);pool.addColorStop(0,'#ffffee99');pool.addColorStop(.51,'#fffbc220');pool.addColorStop(1,'#ffdea600')
   c.fillStyle=pool;c.fillRect(x-207,0,414,h)
  }
  c.lineWidth=3;c.strokeStyle='#49515b';c.strokeRect(4,4,w-8,h-8)
  for(let x of [22,807]){c.fillStyle='#b9bcaa';c.beginPath();c.arc(x,81,8,0,2*pi);c.fill();c.stroke();c.beginPath();c.moveTo(x-4,85);c.lineTo(x+4,77);c.stroke()}
 })
 plate.anisotropy=4;plate.minFilter=T.LinearMipmapLinearFilter
 mesh(body,new T.PlaneGeometry(.516,.111),new T.MeshStandardMaterial({map:plate,roughness:.41,metalness:.132,emissiveMap:plate,emissive:0xfff6df,emissiveIntensity:.59}),0,ph,pz+.011)
 for(let s of [-1,1]){
  const y=ph+(sedan240?.091:wagon?(old?.089:.086):.078)
  const z=wagon?2.366:pz+(sedan240?.044:.018)
  rounded(body,s*.125,y,z,.075,.015,.025,black,.004)
  box(body,s*.125,y-.007,z+.012,.063,.005,.009,flat(0xffefb7))}
 if(wagon){
  const y=old?.587:.838
  if(old){
   // Black pad under a separate chrome pull with a right-hand barrel.
   rounded(body,0,y-.008,2.383,.293,.059,.022,rubber,.009)
   rounded(body,0,y+.004,2.411,.307,.025,.036,bright,.011,2)
   rounded(body,0,y+.012,2.426,.278,.006,.004,alloy,.002)
   for(let q of [-1,1])rounded(body,q*.151,y+.004,2.403,.033,.031,.053,bright,.01)
   rounded(body,0,y-.02,2.402,.097,.026,.022,mould,.006)
  }else{
   // Die-cast end caps, recessed centre and the two down-facing lamps.
   rounded(body,0,y,2.387,.451,.055,.039,rubber,.009)
   rounded(body,0,y,2.405,.432,.048,.029,alloy,.008)
   rounded(body,0,y+.001,2.413,.268,.044,.024,mould,.008)
   rounded(body,0,y+.021,2.417,.433,.004,.005,bright,.001)
   rounded(body,0,.49,2.371,1.376,.012,.02,rubber,.004)
   for(let q of [-1,1]){
    rounded(body,q*.172,y,2.421,.078,.036,.009,bright,.004)
    box(body,q*.162,y-.027,2.4,.06,.004,.021,flat(0xffe8b3))
   }
  }
  const lock=old?.205:.092,depth=old?2.381:2.429
  for(const [d,r,m] of [[0,.017,mould],[.004,.014,bright],[.008,.01,alloy]])cyl(body,lock,y,depth+d,r,.009,m,18).rotation.x=pi/2
  box(body,lock,y,depth+.013,.0027,.012,.002,gap)
 }else{
  rounded(body,0,.763,2.365,old?1.573:1.55,old?.032:.013,.023,mould,.004)
  if(old)rounded(body,0,.771,2.377,1.575,.008,.006,bright,.002)
  if(!old){
   box(body,0,.758,2.369,.379,.012,.014,mould)
   for(let s of [-1,1])box(body,s*.168,.751,2.379,.041,.004,.012,steel)
  }
  rounded(body,0,.845,2.368,.054,.072,.013,bright,.006)
  rounded(body,0,.845,2.378,.042,.058,.012,mould,.006)
  cyl(body,0,.844,2.388,.016,.009,alloy).rotation.x=pi/2
  if(R.isWebGLRenderer)mesh(body,new T.PlaneGeometry(.041,.045),new T.MeshBasicMaterial({map:shield}),0,.852,2.395)
  if(!old){
   // Compact boot lip with cast end returns.
   loft(body,[-1,-.984,-.947,-.889,-.745,-.36,0,.36,.745,.889,.947,.984,1].map(k=>{
    let h=.977-.034*k**10,z=2.295-.044*k*k
    return [[.809*k,h-.047,z-.087],[.809*k,h-.018,z-.068],[.811*k,h+.014,z+.036],[.811*k,h+.013,z+.045],[.809*k,h-.023,z+.043],[.809*k,h-.033,z+.015],[.809*k,h-.047,z-.087]]
   }),paint)
   for(let q of [-1,1])rounded(body,q*.764,.95,2.24,.099,.063,.151,paint,.022,2)
   rounded(body,.817,.942,1.884,.049,.022,.063,rubber,.009)
   cyl(body,.815,.957,1.884,.009,.023,alloy,10)
   cyl(body,.815,1.373,1.884,.003,.848,black,8)
   cyl(body,.815,1.801,1.884,.005,.012,rubber,8)}}
 let hy=wagon?(old?.578:.596):old?.837:.838,hz=wagon?2.38:2.367
 if(R.isWebGLRenderer){
  let chrome=std(0xecefe9,.197,.54,{emissive:0xafa998,emissiveIntensity:.31})
  for(const [stamp,x] of [['VOLVO',wagon?-.555:-.606],[old?'240 GL':'740 GL',wagon?.55:.61]]){
   const geo=badgeGeometry(stamp,stamp==='VOLVO'?(wagon?.239:.242):.246,stamp==='VOLVO'?.038:.035)
   const stamped=mesh(body,geo,chrome,x,hy,hz+.0025)
   const shadow=mesh(body,geo.clone(),gap,x,hy-.0027,hz-.0009)
   shadow.scale.set(1.015,1.126,1)
  }
 }else{
 label(body,-.49,hy,hz,.336,.087,'VOLVO','#f6f5f0')
 label(body,.485,hy,hz,.295,.084,old?'240 GL':'740 GL','#eee5d9')}
 tailAssembly({body,loft,mesh,deckEdge,indicators:rearIndicators,old,wagon,day:climate.day,gpu:!!R.isWebGLRenderer,paint,gap,rubber,mould,alloy,bright,red,brakeChamber,backChamber,unlitRed,glow,tails,stops,backs})
 for(let s of [-1,1]){
  rounded(body,s*(halfTrack(spec,1)*1.046),.221,ax+.387,.218,.268,.022,rubber).rotation.x=-.113
 }
 frontUnit.fit(body,model,paint,fw)
 rounded(body,0,.378,old?-2.488:-2.478,.543,.124,.018,shadowTrim,.006)
 let frontPlate=mesh(body,new T.PlaneGeometry(.52,.111),new T.MeshStandardMaterial({map:plate,roughness:.41,metalness:.132,emissiveMap:plate,emissive:0xfff6df,emissiveIntensity:.59}),0,.378,old?-2.499:-2.489);frontPlate.rotation.y=pi
 if((old||wagon)&&R.isWebGLRenderer){
  let mat=new T.MeshStandardMaterial({map:canvas(512,92,(c,w,h)=>{
   c.fillStyle='#11151c';c.fillRect(0,0,w,h);c.fillStyle='#c9c8b7';c.font='bold 74px Georgia';c.textAlign='center';c.fillText('V O L V O',256,73,468)
  }),roughness:.72})
  for(const s of [-1,1])mesh(body,new T.PlaneGeometry(.171,.034),mat,s*halfTrack(spec,1)*1.046,.129,ax+.409).rotation.x=-.113
 }
 // Exhaust bore, silencer, towbar, knee joint and polished ball.
 let pipeSide=old?-1:1,tipX=pipeSide*(wagon?(old?.717:.673):old?.623:.612)
 const radius=old?.0265:.0285
 rounded(body,pipeSide*.389,.218,1.96,.513,.152,.429,mould,.044)
 // Follow the crosswise bend beneath the valance. The rolled edge and
 // black bore share the tip tangent with the condensation emitter.
 const tipY=old?.159:.157
 let tip=[[pipeSide*.274,.209,2.033],[pipeSide*.306,.202,2.213],[pipeSide*.369,.199,2.274],
  [tipX-pipeSide*.169,.195,2.304],[tipX-pipeSide*.058,.186,2.338],[tipX-pipeSide*.016,tipY+.012,2.419],[tipX,tipY,2.51]]
 tube(body,tip,radius,std(0x7d7770,.43,.58))
 tube(body,tip.slice(-3),radius+.0009,std(0x91918b,.385,.66))
 const endMatrix=new T.Quaternion().setFromUnitVectors(new V(0,0,1),new V(pipeSide*.016,-.012,.091).normalize())
 let lip=mesh(body,new T.TorusGeometry(radius,.0028,6,24),steel,tipX,tipY,2.51)
 lip.quaternion.copy(endMatrix)
 const bore=cyl(body,tipX,tipY,2.51,radius-.001,.003,0x040505,22)
 bore.quaternion.copy(endMatrix);bore.rotateX(pi/2)
 body.userData.outlet=new V(tipX,tipY-.002,2.525)
 tube(body,[[0,.221,2.254],[0,.209,2.464],[0,.241,2.538],[0,.331,2.551]],.037,mould)
 mesh(body,new T.SphereGeometry(.033,16,10),alloy,0,.349,2.551)
 if(R.isWebGLRenderer){
  // Trailer connector, hinged dust cover and the machined neck of the ball.
  rounded(body,.087,.216,2.417,.207,.082,.043,mould,.014)
  cyl(body,.146,.221,2.46,.049,.069,mould,20).rotation.x=pi/2
  cyl(body,.146,.221,2.499,.045,.009,black,20).rotation.x=pi/2
  rounded(body,.146,.256,2.501,.061,.012,.017,steel,.004)
  cyl(body,0,.32,2.551,.026,.024,steel,16)
 }

 // Letter moulds sit between raised shoulders and bead protection.
 const sidewall=R.isWebGLRenderer?std(0xffffff,.82,.024,{map:canvas(512,512,c=>{
  c.translate(256,256);c.textAlign='center'
  function stamp(word,angle,step,font,r){
   c.font='900 '+font+'px Arial'
   for(let i=0;i<word.length;i++){
    c.save();c.rotate(angle+(i-(word.length-1)/2)*step)
    c.fillStyle='#030610';c.fillText(word[i],-1,-r+1)
    c.fillStyle='#45464a';c.fillText(word[i],0,-r);c.restore()
   }
  }
  stamp('VINTER  •  NORD',0,.116,23,213)
  stamp(old?(wagon?'185 R14  •  M+S':'185/70 R14  •  M+S'):'185/65 R15  •  M+S',pi,.082,17,216)
  for(let k of [-1,1])for(let i=-5;i<=5;i++){
   c.save();c.rotate(k*pi*.5+.068*i);c.fillStyle=i%2?'#333741':'#1c1c21';c.fillRect(-2,-236,4,19);c.restore()
  }
 }),transparent:true,depthWrite:false,alphaTest:.1}):null
 // Sidewalls, bead, stamped steel rim, valve and five lugs.
 for(let s of [-1,1])for(let z of [-ax,ax]){
  let pivot=group(car,s*halfTrack(spec,z),spec.rolling,z),wheel=group(pivot)
  wheel.scale.set(old?.896:.932,spec.rolling/.323,spec.rolling/.323)
  const pickup={value:.058}
  wheels.push({pivot,wheel,z,radius:spec.rolling,pickup})
  let N=R.isWebGLRenderer?(isTouch?28:40):24
  let rim=(r,d,m,q=0)=>{let a=cyl(wheel,s*q,0,0,r,d,m,N);a.rotation.z=pi/2}
  let tor=(r,d,m,q)=>{let a=mesh(wheel,new T.TorusGeometry(r,d,isTouch?4:6,N),m,s*q,0,0);a.rotation.y=pi/2}
  rim(.322,.145,rubber)
  if(R.isWebGLRenderer){for(let radius of [.218,.241,.287,.298])tor(radius,.0024,mould,.104);rim(.205,.012,shadowTrim,.099)}
  for(let i of [-1,1])tor(.283,.039,rubber,i*.064)
  rim(.269,.194,rubber);tor(.231,.033,rubber,.072);tor(.26,.003,mould,.101)
  let stamped=model===745||model===244,classic=model===244,disc=model===245
  rim(.206,.195,alloy);rim(.194,.011,shadowTrim,.101)
  tor(.199,.008,bright,.105)
  // Dished steel centre, vent slots, rim lips, lugs and separate hubcaps.
  let wheelSilver=std(0xa6aaac,.319,.5),hub=std(0xbac0bf,.27,.68)
  if(stamped||disc){
   const enamel=classic?std(0xb7b9b5,.41,.42):disc?wheelSilver:std(0x747979,.47,.44)
   if(R.isWebGLRenderer){
    // Curved stamped sections either side of the ventilation holes.
    function dish(profile,a=0,len=2*pi,tess=N,m=enamel){
     let g=new T.LatheGeometry(profile.map(([r,d])=>new T.Vector2(r,d)),tess,a,len)
     let part=mesh(wheel,g,m);part.rotation.z=-s*pi*.5
    }
    dish([[.197,.11],[.19,.113],[.186,.104],[.175,.101],[.165,.104],[.159,.111],[.155,.117]])
    dish([[.126,.129],[.117,.137],[.108,.14],[.099,.14],[.083,.129],[.065,.128],[.052,.137],[.042,.146],[.019,.148]])
    let slots=classic?14:12
    for(let i=0;i<slots;i++){
     let theta=i*2*pi/slots
     dish([[.155,.117],[.152,.12],[.143,.126],[.132,.127],[.126,.129]],theta,2*pi/slots*.51,3)
     for(let [r,d] of [[.155,.117],[.126,.129]]){
      const o=r>.14?-.004:.004
      dish([[r,d],[r+o,d-.002],[r+o*1.35,d-.009]],theta+2*pi/slots*.51,2*pi/slots*.49,3)
     }
    }
    tor(.187,.003,mould,.105)
    tor(.173,.002,alloy,.102)
   }else{
    rim(.177,.018,enamel,.106)
    for(let i=0;i<12;i++){
     let a=i*pi/6
     cyl(wheel,s*.115,sin(a)*.143,cos(a)*.143,.019,.005,shadowTrim,10).rotation.z=pi/2}
   }
   if(disc){
    tor(.111,.009,bright,.139);rim(.109,.021,hub,.141);tor(.08,.004,alloy,.152)
    rim(.048,.011,mould,.153);rim(.037,.013,bright,.158)
    if(R.isWebGLRenderer){
     let disk=mesh(wheel,new T.PlaneGeometry(.057,.057),new T.MeshBasicMaterial({map:shield}),s*.165,0,0)
     disk.rotation.y=s*pi*.5
    }
   }else{
    rim(.046,.025,mould,.139);rim(.038,.013,classic?alloy:steel,.15);tor(.031,.003,bright,.157)
    for(let i=0;i<5;i++){
     let a=i*2*pi/5,y=sin(a)*.07,z=cos(a)*.07
     cyl(wheel,s*.131,y,z,.017,.007,mould,10).rotation.z=pi/2
     cyl(wheel,s*.144,y,z,.011,.019,alloy,6).rotation.z=pi/2
     cyl(wheel,s*.154,y,z,.006,.003,steel,6).rotation.z=pi/2
    }
   }
  }else{
   let count=16,rad=.126
   rim(.185,.008,shadowTrim,.113)
   tor(.177,.011,wheelSilver,.118)
   rim(rad,.029,wheelSilver,.117);tor(rad,.006,bright,.132)
   for(let i=0;i<count;i++){
    let angle=2*pi*i/count,r=(.18+rad)/2
    let spoke=box(wheel,s*.123,r*sin(angle),r*cos(angle),.019,classic?.014:.023,.189-rad,wheelSilver)
    spoke.rotation.x=-angle
   }
   rim(rad-.015,.009,hub,.134)
   tor(rad-.028,.003,alloy,.139)
   rim(.044,.014,classic?alloy:mould,.141);tor(.042,.004,bright,.147)
   rim(.031,.01,0x243044,.146)
   box(wheel,s*.153,0,0,.003,.008,.057,bright)
  }
  if(R.isWebGLRenderer){
   if(classic||!old){
    const x0=classic?.165:stamped?.165:.155
    let disc=mesh(wheel,new T.PlaneGeometry(.049,.049),new T.MeshBasicMaterial({map:shield,transparent:true,color:0x9ca5ab}),s*x0,0,0)
    disc.rotation.y=s*pi*.5
   }
   for(let j=0;j<5;j++){
    const a=pi*.4*j
    if(stamped)box(wheel,s*.152,.069*sin(a),.069*cos(a),.006,.007,.006,0x313336).rotation.x=-a
    else cyl(wheel,s*.148,.071*sin(a),.071*cos(a),.008,.007,alloy,6).rotation.z=pi/2
   }
  }
  cyl(wheel,s*.112,.178,.018,.005,.029,rubber,8).rotation.z=pi/2
  if(sidewall){
   mesh(wheel,new T.RingGeometry(.24,.298,52),sidewall,s*.109,0,0).rotation.y=s*pi*.5
   box(wheel,s*.125,-.198,0,.014,.013,.052,alloy)
   box(wheel,s*.134,-.196,.006,.003,.016,.009,steel)
  }
  if(R.isWebGLRenderer)for(let i=0;i<52;i++){
   let a=i*pi/26
   for(let j of [-1,1]){
    let b=a+j*.022
    let tread=box(wheel,j*.043,.319*sin(b),.319*cos(b),.092,.018,.009,((i*7+j*19+56)%17<2)?0x68717d:mould)
    tread.rotation.order='XYZ';tread.rotation.x=-b;tread.rotation.z=j*.32
   }
  }
  fuse(wheel);batchSolids(wheel,false,pickup)
  if(!R.isWebGLRenderer)batchFittings(wheel)
 }
 // The CPU renderer paints the cabin on opaque UV-mapped glass.
 // Only the transparent WebGL windows can expose the seats underneath.
 if(R.isWebGLRenderer){
  rounded(body,0,.909,fw+.159,1.48,.124,.303,mould,.048)
  for(let s of [-1,1])for(let z of [.114,.978]){
   rounded(body,s*.387,.863,z,.516,.491,.161,0x231e21,.054,2).rotation.x=.109
   for(let i of [-1,1])cyl(body,s*.387+i*.091,1.132,z,.009,.165,alloy,8)
   const head=old?0x262325:0x272731,wx=old?.152:.164
   for(let k of [-1,1]){
    rounded(body,s*.387+k*(wx-.024),1.208,z,.047,.165,.099,head,.02,2)
    rounded(body,s*.387,1.208+.071*k,z,2*wx-.026,.042,.101,head,.019,2)
   }
   for(let j of [-1,0,1])rounded(body,s*.387,1.208+j*.034,z,2*wx-.06,.017,.089,head,.008)
  }
  // Matt parcel shelf in the shade of the roof. It cannot catch the
  // full street lamp reflection through a closed steel roof.
  const carpet=flat(wagon?0x191c24:0x1f2229)
  if(wagon)rounded(body,0,.899,1.611,1.524,.069,1.26,carpet)
  else rounded(body,0,.887,1.302,1.545,.043,.481,carpet)
  const weave=flat(0x282b30)
  for(const s of [-1,1]){
   const y=wagon?.937:.912,z=wagon?1.92:1.324
   rounded(body,.583*s,y,z,.218,.019,wagon?.43:.215,weave,.007)
   for(let j=-3;j<=3;j++)box(body,s*.583+.022*j,y+.01,z,.009,.005,wagon?.374:.169,carpet)
  }
  // Dashboard, steering wheel with spokes, belt catches, and the headliner.
  rounded(body,0,top-.009,(front+back)*.5,1.434,.034,back-front,0x35383c,.013)
  rounded(body,-.387,.974,fw+.226,.502,.127,.252,rubber,.053,2)
  const mount=group(body,-.378,1.039,-.371)
  mount.rotation.x=-.56
  const rs=group(mount)
  body.userData.rs=rs
  let sw=mesh(rs,new T.TorusGeometry(.175,.0178,9,42),rubber)
  rounded(rs,0,.009,0,.183,.059,.038,mould,.018)
  for(let s of [-1,1]){
   tube(rs,[[s*.064,.01,0],[s*.121,.006,0],[s*.17,0,0]],.016,mould)
   tube(rs,[[s*.078,.012,0],[s*.021,-.054,0],[s*.01,-.166,0]],.013,mould)
  }
  fuse(rs)
  mesh(rs,new T.PlaneGeometry(.389,.389),steeringFace,0,0,.021)
  rounded(body,0,1.30,front+.049,.245,.073,.054,shadowTrim,.023)
  tube(body,[[0,1.393,front+.048],[0,1.3,front+.048]],.01,mould)
  for(let s of [-1,1]){
   rounded(body,s*.71,1.152,b+.017,.066,.451,.04,mould,.016)
   tube(body,[[s*.709,1.278,b+.021],[s*.645,1.149,b+.18],[s*.616,.916,b+.257]],.016,mould)
  }
 }
 const brakeLight=rounded(body,...highStop,wagon?.164:.198,.03,.016,brakeChamber,.005)
 body.userData.stop=brakeLight;brakeLight.userData.noBatch=true
 fuse(body);batchSolids(body)
 calibrate(body,spec,T,cube)
 if(!R.isWebGLRenderer)batchFittings(body)
 body.userData.spec=spec
 return {car,body,red,wheels,tails,paint}
}

let cars=models.map((m,i)=>build(m,[0x961124,0xd19a22,0x83bada,0xb3bac0][i]))
function select(n){choice=(n+4)%4;cars.forEach((v,i)=>v.car.visible=i==choice);({car,body,red,wheels,tails}=cars[choice]);$('model').textContent='Volvo '+models[choice]+' GL';reset();garage?.sync()}
let white=flat(0xfff3cf),poles=[],obstacles=[]
for(let x of [-58,0,58])for(let z of [-34,34]){
poles.push(new T.Vector2(x,z));obstacles.push([x,z,.48,.48])
}
let size=512,data=new Uint8Array(size*size)
function noise(n,a){let v=Array.from({length:n*n},rnd);for(let i=0;i<size*size;i++){let x=i%size*n/size,y=(i>>9)*n/size,f=(u,w)=>v[(u%n)+(w%n)*n],j=x|0,k=y|0;data[i]+=a*mix(mix(f(j,k),f(j+1,k),x-j),mix(f(j,k+1),f(j+1,k+1),x-j),y-k)}}
noise(8,132);noise(20,65);noise(60,25);noise(160,16);noise(512,17)
let map=new T.DataTexture(data,size,size,T.RedFormat);map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
const pack=makeSnowpack(data,isTouch)
function snow(x,z){
 let u=x*4,v=z*4,i=Math.floor(u),j=Math.floor(v)
 let cell=(a,b)=>data[(a&511)+((b&511)<<9)]
 let d=mix(mix(cell(i,j),cell(i+1,j),u-i),mix(cell(i,j+1),cell(i+1,j+1),u-i),v-j)
 return max(cl((d-94)/36,0,1),cl(pack.sample(x,z)*10,0,1))
}
// Compacted tyre ribbons and arcs left by traffic before the snowfall.
const worn=canvas(2048,2048,(c,w,h)=>{
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 c.scale(16,16);c.translate(64,64)
 const draw=(pts,al)=>{
  for(let k=0;k<4;k++){
   c.strokeStyle='rgba(255,0,0,'+al*[.19,.25,.44,.47][k]+')'
   c.lineWidth=[.49,.32,.178,.073][k];c.stroke(pts)}}
 for(let i=0;i<28;i++){
  let x=rnd()*122-61,y=rnd()*120-60,r=6+rnd()*14,a=rnd()*pi*2,l=.92+rnd()*4.1
  for(let s of [-1,1]){
   c.beginPath();c.arc(x,y,r+s*.76,a,a+l)
   for(let j=0;j<3;j++){c.strokeStyle='rgba(255,0,0,'+(.085+j*.032)+')';c.lineWidth=[.39,.208,.09][j];c.stroke()}}}
 for(let i=0;i<12;i++){
  let X=rnd()*108-54,Y=rnd()*108-54
  for(let s of [-1,1]){
    c.strokeStyle='rgba(255,0,0,.21)';c.lineWidth=.2;c.beginPath();c.moveTo(X+s*.77,-64)
    c.bezierCurveTo(X+s*.77,-24,Y+s*.77,21,X+s*.77,64);c.stroke()}}
 previousTraffic(c)
})
worn.wrapS=worn.wrapT=T.RepeatWrapping;worn.anisotropy=4;worn.colorSpace=T.NoColorSpace

let uni={...climate,yardMap:{value:null},flame:{value:new T.Vector4(0,0,0,0)},pairedMaps:{value:false},axlePoints:{value:new V(.735,.73,1.385)},rv:{value:0},flash:{value:0},mainBeam:frontUnit.powerBeam,depthField:{value:pack.texture},firn:{value:firn},worn:{value:worn},powder:{value:snowMap},asphalt:{value:roadMap},ice:{value:iceMap},snowNormal:{value:surface('snow_01_nor_gl')},iceNormal:{value:surface('Ice003_1K-JPG_NormalGL')},reflection:{value:target.texture},mirrorView:{value:mirrorView},poles:{value:poles},tex:{value:map},pos:{value:new T.Vector2},dir:{value:new T.Vector2},br:{value:0}}
let ground=mesh(scene,R.isWebGLRenderer?pack.geometry():new T.PlaneGeometry(340,340),new T.ShaderMaterial({uniforms:uni,vertexShader:'varying vec3 v;uniform sampler2D depthField;void main(){v=(modelMatrix*vec4(position,1.)).xyz;v.y+=.714*texture2D(depthField,(v.xz*4.+vec2(384.5,320.5))/vec2(768.,928.)).r;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',fragmentShader:`
varying vec3 v;uniform bool pairedMaps;uniform vec2 poles[6],pos,dir;uniform vec3 axlePoints;uniform vec4 flame;uniform mat4 mirrorView;uniform sampler2D depthField,worn,firn,yardMap,tex,powder,asphalt,ice,snowNormal,iceNormal,reflection;uniform float br,rv,flash,mainBeam,day,night,storm;uniform vec3 horizon,raySun;uniform float cloudCover;
void main(){
vec2 p=v.xz;
float d=distance(v,cameraPosition);
if(d>165.-storm*95.+1.){
 gl_FragColor=sRGBTransferEOTF(vec4(horizon,1.));return;
}
vec2 cell=1./vec2(768.,928.);
vec2 field=(p*4.+vec2(384.5,320.5))*cell;
float depth=.714*texture2D(depthField,field).r;
vec2 slope=1.428*vec2(texture2D(depthField,field+vec2(cell.x,0.)).r-texture2D(depthField,field-vec2(cell.x,0.)).r,
 texture2D(depthField,field+vec2(0.,cell.y)).r-texture2D(depthField,field-vec2(0.,cell.y)).r);
float rise=smoothstep(.018,.138,depth);
float n=texture2D(tex,p/128.+.5/512.).r;
float f=texture2D(tex,p*.08).r-.5;float g=fract(sin(dot(floor(p*95.),vec2(12.9898,78.233)))*43758.5453)-.5;
float focus=1.-smoothstep(.012,.068,max(fwidth(p.x),fwidth(p.y)));
g*=.35+.65*focus;
float s=smoothstep(.339,.51,n+f*.118);
vec2 uv=p/5.5;
float sand=texture2D(asphalt,p/4.).g;
vec2 cut=mat2(.8,.6,-.6,.8)*p;
float grit=texture2D(asphalt,cut*.49).g;
float grit2=texture2D(asphalt,cut*.081).r;
float aggregate=clamp(sand*.69+grit*.52+grit2*.18-.144,0.,1.);
float frostField=texture2D(tex,cut*.020+vec2(.31,.18)).r;
float gritField=texture2D(tex,p*.051-.17).r;
// De-correlate the high-frequency powder from the repeating large patch.
float mask=smoothstep(.241,.663,frostField*.89+gritField*.24);
vec2 crossing=mat2(.312,.950,-.950,.312)*p;
vec3 nmSnow=texture2D(snowNormal,uv).rgb;
vec3 nmIce=texture2D(iceNormal,p/7.).rgb;
float powderBase=pairedMaps?nmSnow.b:texture2D(powder,uv).g;
float flakes=mix(powderBase,texture2D(powder,crossing*.138+.36).g,.64*mask);
float churn=texture2D(powder,vec2(crossing.x*.327,crossing.y*1.596)+vec2(.014*grit2,.022*grit)).r;
float dustFilm=texture2D(ice,vec2(crossing.x*.415,crossing.y*.782)+f*.037).g;
float cracks=pairedMaps?nmIce.b:texture2D(ice,p/7.).g;
float vein=texture2D(ice,cut*.069).b;
float brine=smoothstep(.55,.94,grit2+.182*gritField)*smoothstep(.37,.84,aggregate);
float haze=smoothstep(.363,.58,frostField*.67+gritField*.33+.18*(cracks-.47)+.074*(vein-.5));
float milky=clamp(.06+.88*haze+.13*(vein-.34)+.10*f,0.,1.);
float clearIce=1.-milky;
float abrasion=smoothstep(.65,.97,aggregate+f*.23);
float pockets=texture2D(tex,cut*.423).r;
vec2 normal=mix(nmIce.xy,nmSnow.xy,s)-.5;
vec3 travel=texture2D(worn,p/128.+.5).rgb;
float grooves=travel.r*.66;
s=smoothstep(.06,.91,s+(flakes-.74)*.56+(sand-.4)*.26);
s=max(s,.98*smoothstep(.009,.058,depth));
s*=1.-grooves*.59*(1.-rise);
${windCrust}
float crust=texture2D(powder,vec2(p.x*.122+p.y*.037,p.y*.65-p.x*.176)+.025*flakes).g;
float rim=dot(slope,vec2(.57,.82));
float facing=dot(slope,dir);
float rough=smoothstep(.018,.069,depth);
// A granular substrate under transparent ice and opaque, aerated patches.
vec3 base=vec3(.183,.22,.276)+aggregate*.219+clamp(grit-.41,-.25,.25)*.27;
base+=vec3(.037,.029,.017)*smoothstep(.41,.6,grit2);
vec3 rime=vec3(.311,.38,.462)+cracks*.162+(vein-.41)*.153+(pockets-.5)*.117;
vec3 frozen=mix(base+cracks*.104,rime,milky);
float pearls=smoothstep(.79,.965,grit+g*.284)*smoothstep(.31,.54,gritField);
frozen+=pearls*.122+normal.x*.073;frozen*=1.-brine*.125;
float lode=1.-smoothstep(.0,.015+fwidth(pockets),abs(pockets-.462));
frozen+=lode*milky*.044;
float floes=1.-smoothstep(.002,.014+fwidth(dustFilm),abs(dustFilm-.638));
frozen+=vec3(.061,.077,.093)*floes*milky*smoothstep(.22,.71,gritField);
frozen+=vec3(.08,.091,.092)*(dustFilm-.45)*(.59+.85*milky);
frozen*=1.-.112*smoothstep(.61,.871,aggregate)*clearIce*(.36+focus*.64);
vec3 c=mix(frozen,vec3(.61,.668,.739)*(.427+.55*flakes+.102*crust),s);
c+=f*.105+g*.021+normal.y*.07;
c*=1.-grooves*.35*(1.-rise);
c+=s*(vec3(.04,.04,.034)*rise+vec3(.015,.016,.018)*rough+(crust-.65)*.11);
float rippleEdge=exp(-abs(depth-.039)*27.);
float shavings=(churn-.693)*s*(.15+.19*rise+.116*rippleEdge);
c+=vec3(.88,.961,1.)*shavings;
c+=vec3(.127,.146,.172)*s*focus*smoothstep(.69,.94,sand+.243*g)*(.38+.81*rise);
c+=vec3(.017,.024,.036)*s*rippleEdge*clamp(.05-6.*rim,.0,1.1);
float lee=texture2D(depthField,field+cell*vec2(1.7,3.8)).r*.714-depth;
${snowRelief}
float crystals=smoothstep(.446,.49,g)*max(0.,normal.x)*s;
c+=crystals*(.22+rise*.64);
float teardrop=dot(normalize(cameraPosition-v),normalize(vec3(normal.x,.695,normal.y)));
c+=s*vec3(.137,.165,.22)*smoothstep(.393,.49,g)*smoothstep(.48,.97,teardrop);
c*=1.-.076*grooves*smoothstep(.43,.79,grit);

// Compact salt granules along the edge where wheel marks cut through the crust.
 float cutEdge=max(0.,4.*grooves*(1.-grooves));
 float chips=smoothstep(.417,.695,grit+.18*grit2-.12*flakes);
 c+=vec3(.096,.118,.145)*cutEdge*chips*(.47+.53*s);
 vec2 wind=vec2(dot(p,vec2(.963,.27)),dot(p,vec2(-.27,.963)));
 float ripples=sin((wind.y+.17*f+.085*crust)*17.3+1.6*sin(.92*wind.x));
 float flurry=smoothstep(.235,.733,gritField)*(.43+.57*crust)*(1.-smoothstep(.047,.23,fwidth(wind.y)));
 // Break up the ridge in the lee of each ripple using world texels
 // already resident in this fragment. Keep frost coherent during pans.
 float crest=smoothstep(.49,.99,ripples+.56*(churn-.67));
 float scud=(.72+.28*focus)*flurry*s*(1.-grooves);
 c+=vec3(.012,.017,.024)*ripples*scud;
 c+=scud*(crest-.38)*(.041+.074*rise)*(.28+.62*chips+crumbs);
 float lipShade=smoothstep(.023,.132,shoulder)*s;
 c+=vec3(.021,.028,.034)*lipShade*clamp(-5.*rim,-.72,.87)*(.67+.47*chips);
 float hoar=smoothstep(.18,.67,n+.21*(flakes-.8)-.115*grooves)*(1.-s);
 c+=hoar*vec3(.054,.068,.083)*(crust+.45*milky);
 c-=vec3(.045,.047,.049)*hoar*smoothstep(.47,.67,grit2)*clearIce;
 float shard=smoothstep(.405,.486,g)*smoothstep(.15,.43,abs(normal.x+.65*normal.y))*focus;
 c+=vec3(.11,.155,.21)*shard*(s+.35*milky);
 c+=vec3(.038,.054,.084)*(1.-s)*milky*cracks*(.4+vein);
 c*=1.-.049*lipShade*smoothstep(.03,.176,lee)*(.68+.32*grit);
 float skyLight=.9+day*.194-night*.497+storm*.031;
c*=skyLight*mix(vec3(.934,.97,1.016),vec3(1.),day);
c+=vec3(.019,.032,.069)*s*(1.-day)*(.36+.51*milky);
c+=day*vec3(.076,.045,.009)*s;
c+=s*vec3(.05,.048,.045)*smoothstep(.73,.88,sand+g*.26)*rise;
vec4 mp=mirrorView*vec4(v,1.);
float roughIce=clamp(milky*.79+.14+grooves*.38+abrasion*.27,0.,1.);
vec2 st=mp.xy/max(mp.w,.001)*.5+.5+normal*(.035+roughIce*.125)+vec2(f,g)*(.006+.012*roughIce);
float fres=pow(1.-clamp(normalize(cameraPosition-v).y,0.,1.),3.);
float blur=.84+roughIce*4.25+min(1.18,abs(f)*3.54);
if(s<1.){
vec3 ref=textureLod(reflection,clamp(st,.002,.998),blur).rgb;
ref=sRGBTransferOETF(vec4(ref,1.)).rgb;
float spec=(.013+.217*clearIce*clearIce)*(.574+.657*dustFilm)*(.29+.71*fres)*(1.-s)*(1.-grooves*.71);
c=mix(c,ref,spec);
}
vec2 ray=normalize(p-cameraPosition.xz);
vec2 lane=abs(mod(p,vec2(3.,16.))-vec2(1.5,8.));
float line=min(max(lane.x-.059,lane.y-4.8),lane.y-.058);
c*=(1.-.085*smoothstep(69.,74.,p.y));
c+=(1.-smoothstep(66.,72.,p.y))*(1.-smoothstep(-.012,.013+fwidth(line),line))*(1.-s*.79)*(1.-rise)*(.17+.163*sand)*(.66+.34*clearIce)*smoothstep(.115,.614,grit+grit2*.36+crumbs*.39);
float twinkle=(smoothstep(.71,.95,grit+.29*g)*.19+shard*.85)*s;
float streak=(1.-s*.92)*(.109+.473*clearIce)*(1.-grooves*.59);
for(int i=0;i<6;i++){
vec2 a=poles[i]-p;float r=length(a);float u=dot(ray,a);float b=abs(dot(vec2(ray.y,-ray.x),a)+f*.83+g*.45);
float sheen=0.;
if(u> -2.)sheen=exp(-b*(.82+1.26*clearIce))*smoothstep(-2.,2.,u)*exp(-r*.069)*streak;
float falloff=exp(-r*r*.00426);
float shoulderLight=1.-smoothstep(6.7,17.9,r+.87*f);
float pool=(.318*falloff+.185*shoulderLight+.082*exp(-r*r*.029))*(.908+.115*crust+twinkle);
c+=(1.-.934*day)*vec3(1.,.494,.147)*(pool*clamp(1.-dot(slope-bedNormal*.68,a)*.118,.37,1.54)+sheen*.92);
c+=vec3(.113,.061,.018)*falloff*s*(normal.y+normal.x)*(.91-day*.82);
}
if(p.y>62.){
 float track=length(max(abs(p)-vec2(24.,93.),vec2(0.)))-23.;
 float aa=abs(track);
 float shoulder=smoothstep(4.85,7.3,aa);
 float highway=smoothstep(66.,74.,p.y);
 float bay=smoothstep(107.,115.,p.y)*(1.-smoothstep(19.,25.,abs(p.x)));
 float heading=p.x*.177+p.y*.239+sign(track)*1.233;
 float meander=sin(heading)*.111+.19*sin(p.x*.081-p.y*.118+sign(track)*1.65);
 float ruts=abs(abs(aa-3.1+meander)-.79+normal.y*.087+.15*f);
 float ridge=1.-smoothstep(.017,.137+fwidth(ruts),abs(ruts-.419-f*.129));
 float furrow=sin(ruts*81.+f*5.2)*.5+.5;
 c+=highway*(1.-bay)*(1.-rise)*(ridge*vec3(.113,.132,.16)*(.31+flakes*.52)
    -.067*furrow*(1.-smoothstep(.032,.19,ruts))*(1.-smoothstep(.008,.047,fwidth(ruts))));
 float path=(1.-smoothstep(.105,.43+fwidth(ruts),ruts))*(1.-bay*.7);
 float arc=atan(max(0.,p.y-93.),max(.001,abs(p.x)-24.))*23.+min(0.,p.y-93.)+max(0.,24.-abs(p.x));
 float dash=(1.-smoothstep(.045,.078+fwidth(aa),min(aa,abs(aa-5.73))))*max(step(3.,aa),step(3.,mod(arc,7.)));
 c*=1.-highway*((1.-shoulder)*.13+.326*path)*(1.-rise);
 c+=vec3(.28,.29,.26)*dash*highway*(1.-s*.83)*(1.-bay);
 vec2 fore=abs(p-vec2(0.,129.));
 float slab=1.-smoothstep(-1.,1.,max(fore.x-10.8,fore.y-5.54));
 c=mix(c,frozen*.745+.043*grit,slab*.84);
 c+=vec3(.127,.219,.242)*exp(-length(max(fore-vec2(9.,3.25),vec2(0.)))*.32)*(1.-day*.71);
 c+=vec3(.072,.081,.104)*exp(-abs(fore.x-6.57)*.83-abs(fore.y-2.67)*.51);
 c*=.43+.57*smoothstep(.12,1.43,length(max(vec2(abs(fore.x-6.6)-1.46,fore.y-.47),vec2(0.))));
 c+=vec3(.92,.56,.14)*.26*exp(-length(vec2(abs(p.x)-52.8,abs(p.y-88.)))*.14);
}
vec2 q=p-pos;float z=dot(dir,q),x=abs(dot(vec2(dir.y,-dir.x),q));
float beamDist=max(0.,z-2.36);
if(beamDist>0.){
float cutoff=1.-smoothstep(.02+.097*beamDist,.38+.445*beamDist,abs(x-.591));
float distribution=smoothstep(.0,2.4,beamDist)*exp(-beamDist*.077);
float hotSpot=exp(-abs(x-.56)/(.36+beamDist*.124));
float lobes=(.23+.085*flakes)*cutoff+.086*hotSpot;
float reach=0.;
if(mainBeam>0.){
float highFall=smoothstep(1.65,11.8,beamDist)*exp(-beamDist*.025);
float laneSpread=exp(-pow(abs(x-.48)/(.51+.115*beamDist),2.));
reach=mainBeam*highFall*(.165*cutoff+laneSpread*.316+.104*hotSpot);
}
float breakUp=clamp(1.+facing*2.37-dot(bedNormal,dir)*1.01+shard*(.59+.87*s),.24,1.93);
c+=(vec3(1.,.817,.512)*distribution*lobes*(1.-.225*mainBeam)+vec3(1.,.883,.672)*reach)*breakUp*(1.-.77*day);
c+=vec3(.97,.745,.35)*smoothstep(0.,3.8,beamDist)*exp(-beamDist*.104)*exp(-x*.58)*.147*(1.-.72*day);
c+=vec3(.184,.164,.122)*reach*(1.-s)*clearIce*(.5+.5*cracks);
}
if(z< -2.){
if(flame.w>0.){
 vec3 d=v-flame.xyz;
 float pool=exp(-dot(d,d)*3.78+dot(d.xz,dir)*dot(d.xz,dir)*1.84);
 c+=vec3(1.,.352,.068)*flame.w*pool*(.53+.25*s+.13*grit);
}
// Amber and red light catch ice grains and diffuse through piled snow.
float rearDist=-z-2.41;
float lampTrail=abs(x-.755-.05*rearDist+normal.x*.17);
float reflected=exp(-lampTrail*5.7-abs(rearDist)*1.26)*clearIce*(1.-s);
float scatter=exp(-length(vec2(lampTrail*1.16,rearDist-.34))*1.54);
c+=vec3(.76,.029,.008)*(scatter*(.374+br*.94)+reflected*(.45+br*.76))*smoothstep(-.18,.16,rearDist)
    *(.96+.48*crumbs+.18*grit+.29*normal.y)*(1.-.776*day);
if(rv>0.){
float reverseBeam=max(0.,-z-2.29);
c+=rv*vec3(.49,.462,.39)*smoothstep(.0,.68,reverseBeam)*exp(-reverseBeam*.32)*exp(-abs(x-.71)/(.54+reverseBeam*.26));
}
if(flash!=0.){
float nearSide=dot(vec2(-dir.y,dir.x),q);
c+=abs(flash)*vec3(.59,.218,.019)*exp(-length(vec2(nearSide-.77*flash,z+2.55))*2.2)*smoothstep(2.17,2.63,-z);
}
}
vec2 footprint=vec2(x-.819,abs(z)-2.156);
float sdf=length(max(footprint,0.))+min(max(footprint.x,footprint.y),0.);
vec2 contact=vec2(x-(z>0.?axlePoints.x:axlePoints.y),abs(z)-axlePoints.z);
float tyre=length(contact*vec2(1.24,1.));
if(tyre<.63){
 // A low broken ridge on the outside of each tyre, just beyond the
 // dark footprint. It grows over deeper snow and all but disappears on ice.
 float heel=length(vec2((contact.x-.096)*1.46,contact.y*.73));
 float furrow=1.-smoothstep(.04,.23,heel-.081*crumbs);
 float lip=smoothstep(.04,.16,contact.x+.061*crumbs)*furrow;
 c+=vec3(.34,.423,.556)*lip*(s*.55+.85*rise)*(.74+.63*crumbs);
 c*=1.-.235*(1.-smoothstep(.0,.275,tyre));
}
float shade=.613*(1.-smoothstep(-.32,.68,sdf))+.185*(1.-smoothstep(-.44,1.31,sdf))+.43*exp(-tyre*2.85);
c*=1.-clamp(shade,0.,.935);
c*=1.-.286*(1.-smoothstep(-.044,.33,sdf));
c*=.205+.795*smoothstep(.071,.353,tyre);
 // Soft penumbra cast away from the six tall lamps.
 vec2 nearest=vec2(58.*clamp(round(pos.x/58.),-1.,1.),pos.y>0.?34.:-34.);
 vec2 offset=pos-nearest;
 vec2 pen=q-offset*.043;
 if(dot(pen,pen)<pow(3.62+.026*length(offset),2.)){
 vec2 shpos=abs(vec2(dot(dir,pen),dot(vec2(dir.y,-dir.x),pen)));
 vec2 penExtent=abs(vec2(dot(dir,offset),dot(vec2(dir.y,-dir.x),offset)))*.026;
 vec2 sh=shpos-vec2(1.86,.64)-penExtent;
 float sd=length(max(sh,0.))+min(max(sh.x,sh.y),0.);
 float amount=exp(-dot(offset,offset)*.00149)*(1.-smoothstep(-.36,.71,sd));
 c*=1.-vec3(.557,.413,.264)*amount*(1.-.81*day);
 }
 // Broad directional shadow in pale winter sunlight.
 if(day>0.&&dot(q,q)<36.){
 vec2 ds=q+raySun.xz*1.034;
 vec2 dsAxes=abs(vec2(dot(dir,ds),dot(vec2(dir.y,-dir.x),ds)));
 vec2 dsSize=abs(vec2(dot(dir,raySun.xz),dot(vec2(dir.y,-dir.x),raySun.xz)));
 vec2 edges=dsAxes-vec2(2.19,.814)-.803*dsSize;
 float penumbra=length(max(edges,vec2(0.)))+min(max(edges.x,edges.y),0.);
 c*=1.-day*vec3(.405,.319,.208)*(1.-.78*cloudCover)*(1.-smoothstep(-.152,.49,penumbra));
 }

 vec2 pole=abs(mod(p,vec2(58.,68.))-vec2(29.,34.));
 float baseOccl=length(p-nearest);
 c*=.38+.62*smoothstep(.246,1.25,baseOccl);
 if(abs(p.y-34.)<1.6 || abs(p.y+34.)<1.6){
    float stem=exp(-abs(p.x-round(p.x/58.)*58.)*15.);
    c*=1.-.4*stem*exp(-abs(abs(p.y)-34.)*2.);
 }
float iceLip=max(0.,depth-.064);
 c+=vec3(.076,.124,.168)*min(.51,iceLip*1.14)*smoothstep(.0,.13,-rim);
 float awning=exp(-abs(p.y+72.5)*.8)*smoothstep(-61.,-55.,p.x)*(1.-smoothstep(-36.,-30.,p.x));
 c+=vec3(.47,.32,.151)*awning*(.79+.14*cos(p.x*2.094));
 vec2 shelter=abs(vec2(abs(p.x)-75.,abs(p.y)-31.));
 float covered=length(max(shelter-vec2(1.95,.72),vec2(0.)));
 covered=min(covered,length(max(vec2(min(abs(p.x+35.),abs(p.x-4.)),abs(p.y+55.))-vec2(2.,.72),vec2(0.))));
 c*=.53+.47*smoothstep(.08,1.11,covered);
 c+=vec3(.275,.246,.196)*exp(-covered*1.079)*smoothstep(.0,1.21,covered)*(1.-.77*day);
 vec2 apart=p-(p.y<0.?vec2(7.67,-52.74):vec2(-71.33,33.26));
 if(dot(apart,apart)<1.){
 vec2 wheelbase=abs(mat2(.869,-.494,.494,.869)*apart);
 float shadowCart=length(wheelbase*vec2(1.37,1.));
 float caster=length(wheelbase-vec2(.235,.313));
 c*=1.-.35*(1.-smoothstep(.086,.862,shadowCart))-.55*(1.-smoothstep(.027,.137,caster));
 }
 float baseDistance=baseOccl;
 c*=.39+.61*smoothstep(.385,.91,baseDistance);
 float lighting=exp(-abs(p.y+70.)*.32)*(1.-.84*day);
c+=vec3(1.,.55,.18)*lighting*(.27+.21*cos(p.x*.51));
${yardGLSL}
vec3 hot=max(vec3(0.),c-.67);
c=mix(c,min(c,vec3(.67))+hot/(1.+hot*2.96),s*.94);
gl_FragColor=vec4(mix(c,horizon,smoothstep(52.-storm*31.,165.-storm*95.,d)),1.);
gl_FragColor=sRGBTransferEOTF(gl_FragColor);
}`}))
ground.rotation.x=-pi/2
// Shade the sky only after opaque surfaces populate the depth buffer.
sky.renderOrder=2
function artwork(name){
 let a=loader.load('./art/'+name+'.png');a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a}
let wallMap=artwork('mantorp'),orange=artwork('foyer')
function lightbox(g,x,y,z,w,h,tex,level=1){
 let a=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,color:new T.Color(level,level,level)}),x,y,z)
 if(R.isWebGLRenderer&&tex===wallMap){
  a.material.onBeforeCompile=shader=>{
   shader.uniforms.retailDay=climate.day
   shader.uniforms.frosted={value:firn}
   shader.uniforms.vehicle=uni.pos;shader.uniforms.heading=uni.dir
   shader.uniforms.fullBeam=uni.mainBeam;shader.uniforms.stopNow=uni.br
   shader.uniforms.street={value:farCity}
   shader.fragmentShader='uniform float retailDay,fullBeam,stopNow;uniform vec2 vehicle,heading;uniform sampler2D street,frosted;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
    '#include <map_fragment>',
    'vec2 facade=vMapUv*vec2(122.,8.);',
    'float height=facade.y;',
    'float diff=mod(facade.x+2.55,9.)-4.5;',
    'float pool=exp(-abs(height-3.63)*.78-diff*diff/(.65+max(0.,4.35-height)*.96));',
    'float seam=abs(fract(facade.x/1.49)-.5);',
    'float panel=1.-smoothstep(.004,.027+fwidth(seam),seam);',
    'float heel=1.-smoothstep(.0,1.15,height);',
    'vec2 glassP=vec2(facade.x-80.,height);',
    'vec3 sight=normalize(cameraPosition-vec3(glassP.x,height,-74.79));',
    'vec2 localUV=vec2(atan(sight.x,sight.z)/6.283185+.123,.178-.67*sight.y);',
    'vec3 windowRef=texture2D(street,vec2(localUV.x,clamp(localUV.y,.126,.79))).rgb;',
    'float glazing=smoothstep(.35,.91,height)*(1.-smoothstep(3.1,3.98,height));',
    'float reflectance=.124+.38*pow(1.-clamp(sight.z,.0,1.),3.);',
    'diffuseColor.rgb+=glazing*reflectance*windowRef*vec3(.39,.634,.97)*(.87+.16*cos(facade.x*2.1));',
    'diffuseColor.rgb*=(.921+.42*retailDay-.082*panel-.49*heel);',
    'diffuseColor.rgb+=vec3(.23,.129,.054)*pool*(1.-.89*retailDay);',
    'diffuseColor.rgb+=vec3(.031,.053,.085)*(.4+.6*sin(facade.x*.35))*smoothstep(3.2,6.,height);',shopGLSL
   ].join('\n'))
  }
 }
 a.userData.scenery=true;return a}
let shop=group(scene,-19,0,-75)
box(shop,0,4,-8,122,8,16,0x535e6c)
box(shop,0,8.07,-8,122.4,.15,16.3,0xe7f0ff)
lightbox(shop,0,4,.21,122,8,wallMap,1.08)
for(let i=-20;i<=20;i++){
 let a=i*3,door=i>=-13&&i<=-7
 if(!R.isWebGLRenderer){box(shop,a,2,.07,2.95,3.8,.14,flat(door?i%2?0x79432b:0xc78750:0x233d52))}
 box(shop,a,4,.24,.055,7.99,.088,mould)
 if(door){
  box(shop,a,3.42,.27,2.98,.49,.11,0xac2b20)
  box(shop,a,1.4,.29,.061,2.79,.06,0x74251f)}
 if((i+20)%4===0){
  box(shop,a,7.76,.48,.65,.116,.42,black)
  box(shop,a,7.7,.58,.52,.06,.27,white)
  let eave=glow(shop,a,7.61,.71,4.92,3.87,0xffc270,.59)
  eave.userData.nightBrightness=.59;streetBloom.push(eave)}
}
for(let h of [1.35,3.14,4,5.9,7.88])box(shop,0,h,.28,122,.056,.083,steel)
for(let a of [-45,49]){
 box(shop,a,5,-1,9,10,5,0xd35821);lightbox(shop,a,5,1.51,9,10,orange)
 box(shop,a,2.31,1.66,6.1,4.62,.24,flat(0x87572e))
 for(let dx of [-2,0,2])box(shop,a+dx,2.3,1.83,.11,4.6,.12,steel)
 box(shop,a,4.72,2,7,.2,2.8,black);box(shop,a,4.59,3.3,6.8,.075,.1,white)
 if(R.isWebGLRenderer){
  const metal=std(0x5c4235,.298,.36),door=std(0x943022,.6,.16)
  const inner=canvas(768,512,(c,w,h)=>{
   const bg=c.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,'#1b2431');bg.addColorStop(.24,'#484039');bg.addColorStop(.65,'#846244');bg.addColorStop(1,'#433834');c.fillStyle=bg;c.fillRect(0,0,w,h)
   for(let i=0;i<11;i++){
    let yy=54+22*i
    for(let j=0;j<4;j++){
     let xx=j*215+i*1.6
     c.fillStyle='#211f20';c.fillRect(xx,yy,147,9)
     c.fillStyle=i%4==0?'#ffe6b1':'#9a8055';c.fillRect(xx+3,yy+4,142,5)
    }
   }
   for(let i=0;i<19;i++){c.fillStyle='#352a27';c.fillRect(2+i*44,166+i%4*22,4,h)}
   for(let j=0;j<5;j++){
    for(let i=0;i<97;i++){
     let x=i*8
     if(Math.abs(x-w*.5)<115)continue
     c.fillStyle=['#a9763e','#676463','#8b9b84','#9c392b','#d29a49'][(i*13+j*31)%5]
     c.fillRect(x,258+j*33+5*sin(x),6,25)
    }
    c.fillStyle='#342615';c.fillRect(0,281+j*33,257,7);c.fillRect(w-252,281+j*33,252,7)
   }
  })
  lightbox(shop,a,2.25,1.79,6.12,4.52,inner,1.13)
  let glass=std(0x33404c,.09,.75,{transparent:true,opacity:.46,envMapIntensity:1.75,depthWrite:false})
  mesh(shop,new T.PlaneGeometry(6.11,4.53),glass,a,2.27,1.894)
  for(let off of [-3,-1.47,0,1.47,3])box(shop,a+off,2.25,1.95,.072,4.5,.117,metal)
  for(let ht of [.14,1.02,2.65,3.8,4.49])box(shop,a,ht,1.976,6.16,ht===2.65?.21:.092,.12,door)
  for(let t of [-1,1]){
    box(shop,a+t*.109,1.15,2.051,.045,.58,.047,alloy)
    box(shop,a+t*2.85,2.42,2.08,.24,4.8,.46,metal)
    box(shop,a+t*2.13,1.49,1.993,.58,.9,.026,0xece1cd)
    box(shop,a+t*2.13,1.724,2.019,.526,.28,.018,0x97261d)
    for(let u=0;u<4;u++)box(shop,a+t*2.13,1.23+u*.065,2.022,.412,.016,.026,mould)
    tube(shop,[[a+t*3.59,.05,1.885],[a+t*3.59,.36,1.885],[a+t*3.59,.68,1.728],[a+t*3.59,9.975,1.728]],.068,metal)
    for(let y of [2,5.1,8.35])cyl(shop,a+t*3.59,y,1.728,.088,.055,alloy,9)
  }
  for(let x=-2.56;x<2.66;x+=.19)box(shop,a+x,1.43,2.023,.095,.044,.017,0xddd9c6)
  box(shop,a,5.273,1.74,4.37,.91,.36,metal)
  label(shop,a,5.28,1.943,3.45,.741,a<0?'ENTRÉ':'UTGÅNG','#fff7cc')
  for(let x of [-2.32,0,2.32])box(shop,a+x,4.583,3.33,1.94,.081,.19,white)
  box(shop,a,10.06,-.317,9.05,.156,4.11,0xc0cce3)
 }

 glow(shop,a,4.35,3.45,12,5,0xffac55,.26)
 for(let dx of [-2.7,-1.7,1.7,2.7]){
  cyl(shop,a+dx,.51,4,.105,1.02,0xc88f27,10)
  cyl(shop,a+dx,.83,4,.113,.112,0xc6cbcf,10)}
 for(let dx of [-3,0,3])glow(shop,a+dx,8.01,1.72,2.8,3,0xffb258,.4)
}
box(shop,-46,6,-5,11,12,6,0x1c2933)
if(!R.isWebGLRenderer)for(let i=-4;i<=4;i++)box(shop,6+i*4,9.79,.04,.055,3.71,.08,black)
box(shop,6,9.25,.13,35,.07,.1,black)
for(let a of [-12,0,12,24]){box(shop,a,5,.41,.057,12,.052,0x505c68).rotation.z=1.24}
function letters(parent,word,w,h,d,x,y,z,face,bezel){
 let path=new T.ShapePath()
 for(let [op,...a] of outlines[word]){
  if(op==='M')path.moveTo(...a)
  if(op==='L')path.lineTo(...a)
  if(op==='Q')path.quadraticCurveTo(...a)
  if(op==='Z')path.currentPath.closePath()
 }
 let geo=new T.ExtrudeGeometry(path.toShapes(false),{depth:1,bevelEnabled:false,curveSegments:4})
 geo.computeBoundingBox();let dims=geo.boundingBox.getSize(new V)
 geo.center();geo.scale(w/dims.x,h/dims.y,d)
 let m=mesh(parent,geo,face,x,y,z);if(w<1)m.layers.set(1);m.material=[face,bezel];m.userData.noBatch=true
 // Consolidate cap and edge groups across all characters.
 let groups=[[],[]]
 for(let range of geo.groups)for(let k=range.start;k<range.start+range.count;k++)groups[range.materialIndex].push(k)
 geo.clearGroups();geo.setIndex(groups[0].concat(groups[1]))
 geo.addGroup(0,groups[0].length,0);geo.addGroup(groups[0].length,groups[1].length,1)
 return m
}
function utilities(){
 let atlas=surface('industrial');scene.userData.atlas=atlas
 atlas.colorSpace=T.SRGBColorSpace
 const mat=std(0xc0cce2,.64,.26,{map:atlas,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 tex;varying vec3 st;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nst=tex;')
  s.fragmentShader='varying vec3 st;\n'+s.fragmentShader.replace('#include <map_fragment>',`
   float cell=floor(st.z+.5);
   vec2 lookup=(vec2(mod(cell,4.),floor(cell*.25))+.004+.992*fract(st.xy))*.25;
   diffuseColor*=texture2D(map,vec2(lookup.x,1.-lookup.y));
   if(cell>9.5) diffuseColor.rgb=vec3(1.,.8,.4);
  `).replace('#include <opaque_fragment>',`
   if(st.z>9.5)outgoingLight=vec3(1.48,.78,.28);
   #include <opaque_fragment>`)
 }
 let draws={}
 function place(name,x,y,z,scale,rot=0){
  let a=new T.Object3D()
  a.position.set(x,y,z);a.scale.setScalar(scale);a.rotation.y=rot;a.updateMatrix()
  ;(draws[name]??=[]).push(a.matrix)
 }
 function flush(){
  function decode(t,Type){let bytes=Uint8Array.from(atob(t),v=>v.charCodeAt(0));return new Type(bytes.buffer)}
  for(let [name,arr] of Object.entries(draws)){
   let [buf,idx]=parts[name],data=decode(buf,Int16Array),g=new T.BufferGeometry()
   for(let [field,offset,s] of [['position',0,2048],['normal',3,32767],['tex',6,1024]]){
    let out=new Float32Array(data.length/3)
    for(let i=0;i<out.length;i++)out[i]=data[Math.floor(i/3)*9+i%3+offset]/s
    g.setAttribute(field,new T.BufferAttribute(out,3))
   }
   g.setIndex(new T.BufferAttribute(decode(idx,Uint16Array),1))
   let a=new T.InstancedMesh(g,mat,arr.length);arr.forEach((v,i)=>a.setMatrixAt(i,v));scene.add(a);if(name!=='garage')a.layers.set(1)
  }
 }
 // Recessed loading docks at the side of the main hall.
 let zinc=std(0x526071,.57,.53),concrete=std(0x848582,.83,.04)
 box(scene,60,2.52,-81,36,5.04,11.8,zinc)
 for(let i=0;i<4;i++){
  let a=46.5+i*9
  place('garage',a+4.5,.19,-74.26,1.5)
  box(scene,a,4.87,-74.71,9.05,.29,1.25,zinc)
  box(scene,a,5.09,-74.66,9.05,.174,1.32,0xc1d4e5)
  box(scene,a,.14,-74.2,9,.29,1.2,concrete)
  place('light',a+3.09,2.83,-74.21,1.28)
  glow(scene,a+3.09,2.83,-73.985,2.9,3,0xffac41,.62)
  label(scene,a,4.396,-74.085,1.013,.44,'0'+(i+1),'#222933','#ffd376')
  for(let k of [-1,1]){
   cyl(scene,a+k*2.71,.56,-73.33,.183,1.12,0xffc246,10)
   cyl(scene,a+k*2.71,.896,-73.33,.187,.134,0x191d29,10)}
 }
 for(let a of [-57,-55,-52,-12,-10,11,13,16,19,21]){
  place('fan',a,8.68,-77.51,1.68)
  box(scene,a,9.735,-77.51,1.37,.092,.742,0xc7d7e8)
  place('duct',a-.7,8.54,-78.79,1,pi/2)}
 for(let i=-16;i<=15;i+=2){
  let x=-19+i*3
  place('vent',x,7.3,-74.79,1.61)
  if(i%4===0)place('light',x,2.92,-74.685,1.19)
 }
 for(let x of [-76,-55,-33,-8,17,43,69,94]){
  place('mast',x,0,152,1.846)
 }
 const wire=std(0x181c23,.79)
 for(let s of [-1,1])for(let [x,j] of [[-76,-55],[-55,-33],[-33,-8],[-8,17],[17,43],[43,69],[69,94]]){
  tube(scene,[[x,10.48,152+s*.44],[(x+j)*.5,9.09,152+s*.44],[j,10.48,152+s*.44]],.03,wire)
 }
 flush()
}

function sign(x,y,w,h,word,bg,ink,bold){
 let tex=canvas(1024,224,(c,W,H)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
 c.font=(bold?'900':'300')+' 189px Arial';c.fillStyle=ink;c.textAlign='center';c.shadowColor='#080c22';c.shadowBlur=10;c.shadowOffsetY=3;c.translate(W/2,0);c.scale((W-36)/c.measureText(word).width,1);if(bold){c.lineWidth=4;c.strokeStyle=ink;c.strokeText(word,0,179)}c.fillText(word,0,179)})
 mesh(shop,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false}),x,y,.61)}
if(R.isWebGLRenderer){
 const rail=std(0x1d2534,.49,.5)
 let face=new T.MeshBasicMaterial({color:0xffefc9,fog:false})
 scene.userData.depotSign=face
 letters(shop,'depot',16.65,4.52,.47,-5.27,11.32,.56,face,rail)
 letters(shop,'Mantorp',15.8,3.04,.36,11.74,10.96,.6,face,rail)
 for(let x=-13;x<=19;x+=2.58){
  box(shop,x,9.25,0,.098,2.38,.096,rail)
  box(shop,x,9.1,-.8,.089,2.74,.083,rail).rotation.x=.74
 }
 box(shop,3.01,9.64,.18,33,.089,.129,rail)
 box(shop,3.01,8.52,.18,33,.089,.129,rail)
}else{
sign(-5.3,11.38,16.9,6.23,'depot',null,'#fef5d6',true)
sign(11.9,10.96,15.45,4.25,'Mantorp',null,'#fff2dc',false)
}
box(shop,-26.2,5.77,.4,27.03,3.24,.31,0x292d3a)
sign(-33,5.79,13,2.93,'CITY GROSS','#ffcf22','#154d92',true)
sign(-19.4,5.79,13.4,2.93,'7–22  ALLA DAGAR','#145293','#ffda34',true)
const letterHalo=glow(shop,2,11,.85,42,10,0xffde9c,.16)
if(R.isWebGLRenderer){
 const sill=std(0x323642,.34,.46)
 const frame=std(0x883224,.57,.11)
 const white=flat(0xffdfae)
 // Shop front. The texture and the real outer glazing are separated by a narrow cavity.
 let windows=std(0x416178,.148,.64,{transparent:true,opacity:.206,depthWrite:false,envMapIntensity:1.32})
 for(let [a,w] of [[-53,15],[-26,27],[15.4,55.6],[57.5,6.6]]){
  mesh(shop,new T.PlaneGeometry(w,3.63),windows,a,1.91,.307)
 }
 for(let i=-13;i<=-5;i++){
  let x=3*i
  for(let j of [-.78,.78]){
   box(shop,x+j,.26,.355,1.45,.32,.11,frame)
   box(shop,x+j,2.96,.35,1.45,.11,.16,frame)
   for(let s of [-1,1])box(shop,x+j+s*.695,1.59,.369,.063,2.79,.099,frame)
  }
  box(shop,x,3.845,1.197,3.01,.26,2.02,sill)
  box(shop,x,4.009,1.197,3.01,.083,2.025,0xdce9fa)
  box(shop,x,3.684,1.92,2.39,.047,.155,white)
  glow(shop,x,3.61,1.99,4.3,1.44,0xffbb5c,.48)
 }
 for(let i=-39;i<=-15;i+=6){
  cyl(shop,i,1.88,2.01,.086,3.78,sill,10)
  cyl(shop,i,.56,2.01,.152,1.11,frame,10)
 }
 for(let i=-12;i<=42;i+=3){
  box(shop,i,4.01,.384,.11,8.16,.144,sill)
  for(let h of [1.01,2.97,4.16,7.84])box(shop,i+1.5,h,.487,3,.079,.13,sill)
  if(i%6===0){
   box(shop,i,6.02,.512,.061,7.05,.069,sill).rotation.z=1.018
   box(shop,i,6.02,.514,.061,7.05,.069,sill).rotation.z=-1.018
  }
 }
}
const flagMaps=[0,1].map(n=>canvas(192,512,(c,w,h)=>{
 c.fillStyle=n?'#e7b533':'#215394';c.fillRect(0,0,w,h)
 c.translate(0,h);c.rotate(-pi/2);c.fillStyle=n?'#153882':'#ffce2a'
 c.fillRect(0,10,512,6);c.fillRect(0,177,512,6)
 c.font='900 83px Arial';c.fillText('CITY GROSS',20,123,472)
}))
let banners=[]
for(let i=0;i<10;i++){
 let x=40+i*4.45,z=-60+i*1.72
 cyl(scene,x,6.3,z,.074,12.6,steel,8)
 let a=mesh(scene,new T.PlaneGeometry(1.47,3.88,10,8),std(flagMaps?0xffffff:i<5?0x237a98:0xf9bd29,.62,0,{side:T.DoubleSide,map:flagMaps?flagMaps[i<5?0:1]:null}),x-.74,10.52,z)
 a.rotation.y=-.23;banners.push(a);obstacles.push([x,z,.2,.2])}
function wave(t){
 for(let [i,f] of banners.entries()){
 let a=f.geometry.attributes.position
 for(let j=0;j<a.count;j++){
 let q=.74-a.getX(j)
 a.setZ(j,q*(.12*sin(5*q+3*i-4*t+a.getY(j))+.04*sin(t*5-q*11)))}
 a.needsUpdate=true;f.geometry.computeVertexNormals()}}

function fleet(g,van,w,l,col,x){
 const p=weather(std(col,.348,.24,{side:T.DoubleSide})),win=weather(std(0x192737,.156,.52,{side:T.DoubleSide}),true),ice=std(0xc9d6e5,.72,.01,{side:T.DoubleSide})
 const c=w*.5,h=van?2.16:1.425,f=l*.5,ax=van?1.67:1.347,back=van?-f+.108:-1.456,rake=van?1.53:.618,rimT=van?1.148:.934,front=van?2.14:1.315
 const dark=std(0x0c131d,.52,.09),sidecol=std(0x303641,.41,.13)
 const y=van?.93:.81
 g.rotation.y=(x===-65||x===22||x===-24?pi:0)+sin(x*.5)*.084
 const barrel=van?.35:.313
 const band=(levels,material)=>loft(g,levels.map(([y,w,f,b,r])=>[[w-r,y,b],[w,y,b+r],[w,y,f-r],[w-r,y,f],[0,y,f+.035],[-w+r,y,f],[-w,y,f-r],[-w,y,b+r],[-w+r,y,b],[0,y,b-.021],[w-r,y,b]]),material)
 band([[.27,c-.085,f-.13,-f+.09,.07],[.43,c-.023,f-.024,-f+.026,.079],[.68,c,f,-f,.096],[y+.008,c-.027,f-.03,-f+.04,.063],[y+.046,c-.063,f-.107,-f+.078,.07]],p)
 rounded(g,0,y+.031,0,w-.166,.058,l-.245,p,.026)
 if(van){
  rounded(g,0,1.395,-1.082,w-.056,1.454,3.137,p,.098,2)
  rounded(g,0,1.044,1.266,w-.079,.291,1.87,p,.087,2)
 }else{
  rounded(g,0,.91,-.054,w-.149,.073,2.966,p,.031)
  rounded(g,0,.863,1.66,w-.237,.027,.749,ice)
  rounded(g,0,.863,-1.739,w-.248,.023,.639,ice)
 }
 let q=van?.125:.198
 band([[rimT,c-.066,front,back,.097],[h-.127,c-q+.028,rake+.115,back+(van?.021:.526),.1],[h-.063,c-q,rake,back+(van?.024:.643),.07]],win)
 let end=van?back+.032:back+.633
 rounded(g,0,h-.045,(rake+end)*.5,w-2*q+.106,.142,rake-end+.158,p,.062,2)
 rounded(g,0,h+.033,(rake+end)*.5,w-2*q+.096,.064,rake-end+.143,ice,.03,2)
 for(let s of [-1,1]){
  tube(g,[[s*(c-.075),rimT,front-.05],[s*(c-q+.054),h-.136,rake+.031],[s*(c-q+.021),h-.02,rake-.036]],.047,p)
  tube(g,[[s*(c-.062),rimT,back+.052],[s*(c-q+.03),h-.063,end+.067]],.067,p)
  let bz=van?.498:-.123
  tube(g,[[s*(c-.042),rimT-.01,bz],[s*(c-q+.02),h-.025,bz-.04]],.049,van?p:dark)
  rounded(g,s*c,rimT+.086,front-.156,.197,van?.227:.113,.168,mould,.04)
  box(g,s*(c-.007),rimT-.092,bz+.19,.049,.043,.173,dark)
  box(g,s*c,.574,0,.033,.077,2*ax-.72,mould)
  box(g,s*(c-.031),.431,0,.035,.013,2*ax-.74,alloy)
  if(van){
   for(let h of [.816,1.883])box(g,s*.839,h,-f-.023,.1,.132,.066,alloy)
   box(g,s*.382,.702,-f+.002,.676,.029,.043,sidecol)
   box(g,s*.41,1.11,-f-.028,.758,.037,.034,mould)
   box(g,s*.74,1.269,-f-.089,.149,.097,.022,0xd66a26)
   for(let i=-4;i<=4;i++)box(g,s*c*.634+i*.039,y-.102,f+.048,.011,.143,.009,alloy)
   tube(g,[[s*.34-.26,1.209,2.131],[s*.34+.21,1.278,2.084]],.014,mould)
   const side=s<0?pi:0
   label(g,0,.39,(f+.115)*s,.492,.097,x<0?'BKL 361':'JDN 49S','#111c26','#e1e1dc').rotation.y=side
   rounded(g,s*(c-.022),1.534,-1.158,.032,.79,2.713,sidecol,.014)
   rounded(g,s*(c-.01),1.534,-1.158,.036,.753,2.658,p,.015)
   box(g,s*c,1.032,-1.229,.018,.036,2.334,alloy)
   box(g,s*(c-.018),1.15,.473,.015,1.27,.028,mould)
  }
  for(let a of [-1,1]){
   function wheel(r,d,x,m){cyl(g,s*x,barrel,a*ax,r,d,m,20).rotation.z=pi/2}
   wheel(barrel+.042,.104,c-.05,shadowTrim)
   wheel(barrel,.169,c-.064,rubber)
   wheel(.194,.068,c-.006,alloy)
   wheel(.153,.03,c+.023,mould)
   wheel(.109,.026,c+.036,steel)
   wheel(.058,.021,c+.049,dark)
  }
  rounded(g,s*c*.634,y-.102,f-.015,w*.229,.172,.121,0xbec5c8,.038)
  rounded(g,s*c*.852,y-.129,f-.011,w*.052,.133,.122,0xb5671c,.019)
  rounded(g,s*c*.738,van?1.079:.711,-f+.013,van?.182:.401,van?.593:.212,.134,0x821111,.031)
  rounded(g,s*c*.738,van?1.126:.751,-f-.036,van?.183:.353,.063,.071,0xca9e78)
  rounded(g,0,.382,f*s,w+.026,.167,.187,mould,.062)
  rounded(g,0,.414,f*s,w+.03,.031,.196,sidecol,.012)
  box(g,0,.388,(f+.103)*s,.509,.105,.018,0xd4d3bb)
  if(van)rounded(g,s*.407,1.506,-f+.031,.751,.738,.095,win,.04)
 }
 if(van){
  box(g,0,1.24,-f-.025,.022,1.65,.039,mould)
  box(g,.141,.948,-f-.062,.204,.069,.067,mould)
  box(g,0,1.991,-f-.024,.359,.041,.044,0xb70c1b)
 }
 rounded(g,0,y-.129,f+.013,w*.43,.24,.122,dark,.055)
 for(let j=0;j<4;j++)box(g,0,y-.187+j*.05,f+.078,w*.36,.012,.014,alloy)
 box(g,0,.237,0,w*.84,.193,l*.935,rubber)
 fuse(g)
}

const occlusion=canvas(128,256,(c,w,h)=>{
 c.filter='blur(8px)';c.fillStyle='#fff';c.fillRect(22,28,84,200)
})
const parkShadow=new T.MeshBasicMaterial({map:occlusion,depthWrite:false,transparent:true,color:0x07101b,opacity:.83})
for(let [x,z,col,van,type] of [
 [-65,-61,0xd9d3bb,0,'Toyota'],[-61,-61,0x193950,0,'Saab'],[-43,-62,0xeeeeee,1],
 [-28,-62,0xad2c1e,0,'Saab'],[-24,-62,0x6a7280,0,'Tesla'],[9,-61,0xe9eff5,0,'Tesla'],
 [22,-61,0x34415a,1],[29,-61,0xcca572,0,'Toyota'],[1.6,139.1,0x324646,0,'Saab']]){
let g=group(scene,x,0,z),w=van?2:1.82,l=van?5.4:4.4
if(type){
 l=type==='Saab'?4.68:4.71;w=type==='Saab'?1.7:1.876
 obstacles.push([x,z,w*.5,l*.5])
 if(R.isWebGLRenderer){let shade=mesh(g,new T.PlaneGeometry(w*1.65,l*1.29),parkShadow,0,.079,0);shade.rotation.x=-pi/2}
 parked({g,type,x,col,weather,std,flat,mesh,tube,cyl,box,loft,rounded,label,canvas,fuse,alloy,bright,mould,rubber,R,isTouch})
 continue
}
obstacles.push([x,z,w*.5,l*.5])
if(R.isWebGLRenderer){let shade=mesh(g,new T.PlaneGeometry(w*1.52,l*1.28),parkShadow,0,.026,0);shade.rotation.x=-pi/2;fleet(g,van,w,l,col,x);continue}
rounded(g,0,.61,0,w,.65,l,col,.147,2)
rounded(g,0,1.15,van?0:-.12,w-.16,.52,van?l-.12:2.72,0x1b2937,.172)
box(g,0,van?1.54:1.435,van?0:-.12,w-.12,van?.29:.1,van?l-.13:2.76,0xc0cfdd)
if(van)box(g,0,1.37,-.76,2,1.36,3.83,col)
for(let s of [-1,1]){
for(let a of [-1,1])cyl(g,s*(w/2-.075),.32,a*l*.31,.31,.205,black,12).rotation.z=pi/2
box(g,.65*s,.71,l/2,.38,.16,.08,0xb7bac3)
box(g,.65*s,.71,-l/2,.38,.16,.08,0x751523)}
rounded(g,0,.39,l/2,w,.15,.13,mould,.034)
rounded(g,0,.622,l/2+.011,.647,.219,.041,shadowTrim)
for(let s of [-1,1]){
 for(let sign of [-1,1])cyl(g,s*(w/2+.03),.321,sign*l*.31,.198,.121,alloy,16).rotation.z=pi/2
 rounded(g,s*.95,1.01,1.14,.176,.125,.129,mould)
 box(g,s*.76,.647,l/2+.045,.118,.074,.032,0xd66f16)}
if(van){
 rounded(g,0,1.702,1.23,w,.83,2.95,col,.079)
 let wind=rounded(g,0,1.339,2.399,1.833,.831,.25,0x0c1722)
 wind.rotation.x=-.588
 for(let s of [-1,1])box(g,s*.994,1.309,1.38,.043,.639,1.39,0x151f28)
}else{
 for(let k of [-1,1]){let wind=rounded(g,0,1.145,k*1.336,1.628,.73,.279,0x121e2c,.085)
 wind.rotation.x=-k*.795}
}
box(g,0,.581,l/2+.011,.524,.116,.016,steel)
box(g,0,.17,.1,w*.89,.19,l*.92,shadowTrim)
for(let s of [-1,1])box(g,s*w*.454,1.09,.21,.057,.63,.079,mould)
fuse(g)}
buildDepot({streetBloom,scene,shop,group,mesh,box,cyl,tube,loft,rounded,label,canvas,glow,std,flat,white,alloy,mould,rubber,batchSolids,obstacles,poles,R,isTouch})
roadside({streetBloom,scene,group,mesh,box,cyl,tube,loft,rounded,label,canvas,glow,std,flat,white,alloy,mould,rubber,obstacles,R,isTouch,snowMap,roadMap})
if(R.isWebGLRenderer)uni.yardMap.value=bakeYard(canvas,obstacles,isTouch)
let rock=new T.IcosahedronGeometry(1,1)
let banks=[]
for(let i=0;i<420;i++){
for(let s of [-1,1])banks.push(i%2?[s*(91+rnd()),0,rnd()*142-71,2,.6+rnd(),3]:[rnd()*182-91,0,s*(71+rnd()),3,s<0?.135+rnd()*.21:.55+rnd(),2])}
function berms(){
 if(!R.isWebGLRenderer)return
 let tg=1742,pr=()=>((tg=Math.imul(tg,1664525)+1013904223>>>0)/4294967296)
 // Snowplough berms with height, overhangs and longitudinal ridges.
 const m=std(0x9daec7,.96,.04,{side:T.DoubleSide,bumpMap:uni.snowNormal.value,bumpScale:.079,map:snowMap,vertexColors:true})
 let heaps=[]
 for(let side of [-1,1])for(let horizontal of [false,true]){
  if(horizontal&&side===1)continue
  let half=horizontal?92:72,n=half*(isTouch?2:4),rows=isTouch?7:10,verts=[],colors=[],uv=[],faces=[]
  for(let k=0;k<=n;k++){
   let f=k/n,L=(2*f-1)*half
   let height=(horizontal&&side<0?.29:1.04)*(.8+.32*sin(L*.73)+.21*cos(L*1.7)+pr()*.325)
   for(let j=0;j<=rows;j++){
    let t=j/rows,ease=sin(t*pi),v=height*ease**.62*(.84+pr()*.29)
    let w=side*((horizontal?71.71:91.9)+t*3.94-1.54+.43*sin(.57*L)+.35*pr())
    let a=L+pr()*.15
    verts.push(...(horizontal?[a,v-.12,w]:[w,v-.12,a]))
    let grey=.69+.39*t+.157*pr()
    colors.push(grey*.92,grey*.963,grey)
    uv.push(L*.38,t)
    if(j&&k){let i=k*(rows+1)+j;faces.push(i-rows-2,i-rows-1,i,i-rows-2,i,i-1)}
   }
  }
  let g=new T.BufferGeometry
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();heaps.push(g)
 }
 let bank=mesh(scene,mergeGeometries(heaps),m)
 bank.userData.noBatch=true
}

let drift=std(0xc3cfe0,.95,0,{bumpMap:snowMap,bumpScale:.21})
let ridge=new T.SphereGeometry(1,9,6)
let rp=ridge.attributes.position
for(let i=0;i<rp.count;i++){let p=rp.getX(i),z=rp.getZ(i);rp.setY(i,rp.getY(i)*(.95+.084*sin(p*15+z*13)+.061*sin(z*17-p*9)))}
ridge.computeVertexNormals()
let banksMesh=new T.InstancedMesh(ridge,drift,banks.length)
banks.forEach(([x,y,z,w,h,d],i)=>{if(z>69&&abs(abs(x)-47)<11)h=0;let o=new T.Object3D;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=rnd()*.16;o.updateMatrix();banksMesh.setMatrixAt(i,o.matrix)})
berms();if(R.isWebGLRenderer)utilities();else scene.add(banksMesh)
fuse(shop);fuse(scene);batchSolids(scene,true)

if(R.isWebGLRenderer){
let env=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
let probe=new T.CubeCamera(.15,270,env)

let captured=false,packed=false
function bake(){
 if(!packed&&isTouch&&snowMap.image&&iceMap.image&&uni.snowNormal.value.image&&uni.iceNormal.value.image){
  packed=true
  try{
   uni.pairedMaps.value=packSurface(uni.snowNormal.value,snowMap)&&packSurface(uni.iceNormal.value,iceMap)
  }catch{uni.pairedMaps.value=false}
 }
 if(captured||![clouds,farCity,firn,roadMap,snowMap,iceMap,wallMap,scene.userData.atlas,orange].every(t=>t.image))return
 captured=true
probe.position.set(x,1.25,z);sky.position.copy(probe.position);car.visible=false
probe.update(R,scene);car.visible=true;scene.environment=env.texture;scene.environmentIntensity=.58}
scene.userData.bake=bake;scene.userData.refresh=()=>{captured=false}}
const lightField={...climate,flame:uni.flame,center:uni.pos,forward:uni.dir,power:frontUnit.powerBeam,back:uni.rv,stop:uni.br,signalDir:uni.flash,seconds:{value:0}}
if(R.isWebGLRenderer)windSheets(scene,climate,lightField.seconds,firn,pack.texture,isTouch)
const N=isTouch?8170:12840,flakes=new Float32Array(N*3),flakeType=new Float32Array(N)
let numSnow=0,mode=2
for(let i=0;i<N;i++){flakes[i*3]=rnd()*50-25;flakes[i*3+1]=rnd()*12;flakes[i*3+2]=rnd()*50-25;flakeType[i]=rnd()}
let geom=new T.BufferGeometry;geom.setAttribute('position',new T.BufferAttribute(flakes,3));geom.setAttribute('kind',new T.BufferAttribute(flakeType,1))
const uploadStorm=R.isWebGLRenderer?snowfallStream(geom,N):null
let fall=new T.Points(geom,new T.ShaderMaterial({
 uniforms:{...lightField,px:{value:innerHeight},wind:{value:new T.Vector2()}},
 vertexShader:`${snowRadiance}
 attribute float kind;uniform vec2 wind;uniform float px;
 varying vec4 tone;varying vec2 drift;
 void main(){
  vec3 p=position;
  vec2 rel=p.xz-center;
  vec4 point=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*point;
  if(-point.z<.24||dot(rel,rel)>625.1||any(greaterThan(abs(gl_Position.xy),vec2(gl_Position.w*1.22)))){
   gl_Position=vec4(0.,2.,0.,1.);gl_PointSize=1.;tone=vec4(0.);drift=vec2(0.);return;
  }
  float d=dot(rel,forward),across=dot(rel,vec2(-forward.y,forward.x));
  float reach=max(0.,d-2.37);
  float cone=(1.-smoothstep(.15,.55,abs(abs(across)-.58)/(.96+reach)))*(1.-smoothstep(.06,.27,abs(p.y-.7+reach*(.07-.062*power))/(1.12+reach)));
  cone*=smoothstep(2.42,3.54,d)*exp(-reach*(.116-.069*power));

  vec3 velocity=mat3(viewMatrix)*vec3(wind.x,-1.7-kind,wind.y);
  vec2 motion=velocity.xy+velocity.z*point.xy/max(.82,-point.z);
  drift=motion*(.010+.005*kind);
  drift*=min(1.,.42/max(.01,length(drift)));
  float elongate=1.+min(1.24,length(drift)*3.5);
  float under=step(4.75,p.y)+smoothstep(.0,.32,max(abs(p.x)-10.85,abs(p.z-129.)-5.5));
  vec2 hut=abs(vec2(abs(p.x)-75.,abs(p.z)-31.));
  float shelter=min(max(hut.x-2.69,hut.y-1.42),max(min(abs(p.x+35.),abs(p.x-4.))-2.69,abs(p.z+55.)-1.42));
  under*=max(step(2.75,p.y),smoothstep(-.05,.14,shelter));
  float alpha=min(1.,under)*smoothstep(.24,1.58,-point.z)*(1.-smoothstep(17.,25.,length(rel)))*smoothstep(.0,.24,p.y);
  alpha*=.33+kind*.48+cone*.43;
  vec3 snow=scatterAt(p,0.);
  float glimmer=pow(.5+.5*cos(seconds*(3.+kind*3.)+kind*841.),12.);
  snow*=.92+glimmer*.64;
  tone=vec4(snow,alpha*(.71+.337*kind+.23*glimmer));
  gl_PointSize=clamp((.014+.044*kind+cone*.056)*px*elongate/max(1.,-point.z),1.2,21.);
 }`,
 fragmentShader:`varying vec4 tone;varying vec2 drift;
 void main(){
  vec2 c=gl_PointCoord-.5;
  vec2 flow=vec2(drift.x,-drift.y);
  float k=clamp(dot(c,flow)/max(.000001,dot(flow,flow)),-.71,.71);
  float radius=length(c-flow*k);
  gl_FragColor=vec4(tone.rgb,tone.a*(1.-smoothstep(.01,.41,radius)));
 }`,transparent:true,depthWrite:false}))
fall.frustumCulled=false;fall.layers.set(1);scene.add(fall)
function skyChange(hour,weather){
 mode=weather
 const day=cl(min(hour-7.5,16.5-hour)/1.8,0,1),night=cl(max(7.5-hour,hour-16.5)/1.95,0,1)
 const storm=[0,.16,.12,1][mode],cloudCover=[.025,1,.62,1][mode]
 let a=(hour-7.5)*pi/9
 Object.assign(climate.day,{value:day});climate.night.value=night;climate.storm.value=storm;climate.cloudCover.value=cloudCover
 climate.raySun.value.set(cos(a),max(.026,.38*sin(a)),-.56).normalize()
 climate.horizon.value.set(.34+.458*day-.259*night,.45+.413*day-.33*night,.61+.291*day-.396*night)
 scene.fog.color.setRGB(...climate.horizon.value.toArray(),T.SRGBColorSpace);scene.fog.density=.00397+storm*.0099+cloudCover*.00137
 scene.background.copy(scene.fog.color)
 scene.userData.depotSign?.color.setHex(0xffefc9).lerp(new T.Color(0x273342),T.MathUtils.smoothstep(day,.046,.928))
 letterHalo.material.opacity=(.204+.136*night)*(1.-day)
 hemi.color.set(0xc0d8ff).lerp(new T.Color(0xe4f0ff),day)
 hemi.intensity=1.19+day*1.03-night*.74+storm*.13
 sun.color.set(0xffdbad).lerp(new T.Color(0xaccaff),night)
 sun.position.copy(climate.raySun.value).multiplyScalar(15);sun.position.y=max(4,sun.position.y)
 sun.intensity=(1.61+day*1.65-night*1.13)*(1-.48*cloudCover)
 numSnow=mode<2?0:mode===2?Math.round(N*.38):N
 if(!R.isWebGLRenderer)numSnow=Math.round(numSnow*.55)
 geom.setDrawRange(0,numSnow);fall.visible=numSnow>0
 $('dial').hour=hour
 lastReflection=-1;scene.userData.refresh?.()
}
skyChange(16.5,2)
function blizzard(dt){
 if(!numSnow)return
 let squall=climate.storm.value,wind=.31+squall*(4.1+1.6*sin(time*1.3)),lift=min(1,speed*.08)
 fall.material.uniforms.px.value=innerHeight*(isTouch?1.12:1)
 fall.material.uniforms.wind.value.set(wind-vx,-vz-squall)
 for(let j=0;j<numSnow;j++){
  const i=j*3,r=flakeType[j],dx=flakes[i]-x,dz=flakes[i+2]-z
  const near=dx*dx+dz*dz
  const gust=near<37&&flakes[i+1]<2.73?lift*(1-near/37):0
  flakes[i]+=dt*(wind*(.58+r*.77)+.375*sin(time*2.7+j)+gust*(dx*1.8+vx*.31))
  flakes[i+2]+=dt*(-squall+.213*sin(time*1.7+124*r)+gust*(dz*1.72+vz*.32))
  flakes[i+1]-=dt*(.87+1.12*r+squall-.95*gust)
  if(flakes[i+1]<0)flakes[i+1]+=12
  flakes[i]-=50*Math.round((flakes[i]-x)/50);flakes[i+2]-=50*Math.round((flakes[i+2]-z)/50)
 }

}
// Inspection is separate from the driving camera. Preserve the angle when
// switching cars so a grille or a roof can be compared from the same view.
let orbit=0,showFront=false
const inspect={active:false,zoom:1,lift:0,distance:0,pointers:new Map(),tap:null}
function homeView(){
 orbit=0;showFront=false;inspect.active=false;inspect.zoom=1;inspect.lift=0;inspect.pointers.clear();inspect.tap=null
}
function grabSize(){
 const [a,b]=inspect.pointers.values()
 return b?max(12,hypot(a.x-b.x,a.y-b.y)):0
}
function freezeOrbit(){
 if(!inspect.active)orbit+=.064*sin(time*.27)
 inspect.active=true;showFront=false
}
R.domElement.onpointerdown=e=>{
 if(playing||overlay||inspect.pointers.size>=2)return
 freezeOrbit()
 if(inspect.pointers.size){
  inspect.tap=null
  for(const p of inspect.pointers.values())p.canTap=false
 }
 inspect.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,start:e.timeStamp,travel:0,canTap:e.pointerType==='touch'&&!inspect.pointers.size})
 inspect.distance=grabSize();R.domElement.setPointerCapture(e.pointerId)
}
R.domElement.onpointermove=e=>{
 const p=inspect.pointers.get(e.pointerId)
 if(!p||playing||overlay)return
 const dx=e.clientX-p.x,dy=e.clientY-p.y
 p.travel+=hypot(dx,dy)
 p.x=e.clientX;p.y=e.clientY
 if(inspect.pointers.size===2){
  const next=grabSize()
  inspect.zoom=cl(inspect.zoom*next/max(12,inspect.distance),.79,2.38)
  inspect.distance=next
 }else{
  orbit-=dx*.012/Math.sqrt(inspect.zoom)
  inspect.lift=cl(inspect.lift+dy*.0085,-1.082,3.54)
 }
}
R.domElement.onlostpointercapture=R.domElement.onpointercancel=e=>{inspect.pointers.delete(e.pointerId)}
R.domElement.onpointerup=e=>{
 const p=inspect.pointers.get(e.pointerId)
 inspect.pointers.delete(e.pointerId)
 if(!p?.canTap||p.travel>12||e.timeStamp-p.start>280||playing||overlay)return
 const tap=inspect.tap
 if(tap&&e.timeStamp-tap.at<320&&hypot(p.x-tap.x,p.y-tap.y)<36)homeView()
 else inspect.tap={x:p.x,y:p.y,at:e.timeStamp}
}
R.domElement.onwheel=e=>{
 if(playing||overlay)return
 e.preventDefault()
 freezeOrbit()
 inspect.zoom=cl(inspect.zoom*Math.exp(-e.deltaY*(e.deltaMode===1?.051:.00154)),.79,2.38)
}
R.domElement.ondblclick=()=>{if(!playing&&!overlay)homeView()}
let playing=false,keys={},finger=null,axis=0,muted=false,motor=null,impact=0
let tunes=[0,0,0,0]
function tune(){trim=tunes[choice];$('trimName').textContent=['Original','Turbo','Busbygge'][trim]}
$('tune').onclick=()=>{tunes[choice]=(trim+1)%3;tune()}
$('prev').onclick=()=>{select(choice-1);tune()}
$('next').onclick=()=>{select(choice+1);tune()}
let blocked=false,overlay=false,garage
function audioState(state){
 const problem=state==='blocked'&&playing&&!muted
 if(problem===blocked&&state!=='off')return
 blocked=problem
 $('retrySound').hidden=!blocked
 $('mute').classList?.toggle('off',muted||blocked)
 $('mute').setAttribute?.('aria-label',blocked||muted?'Aktivera ljud':'Stäng av ljudet')
}
$('retrySound').onclick=()=>{muted=false;sound()}
function sound(ignition=false){
 if(playing&&!muted&&!motor){
  try{motor=createMotor(audioState)}catch{motor=null;audioState('blocked')}
 }
 if(playing&&!muted)updateMotor(ignition)
 motor?.active(playing&&!muted)
}
const driveUnit=new Driveline()
let trip=0,footBrake=false
const indicatorPhase=()=>signal&&(time-signalStart)%.733<.37?signal:0
if(typeof window!=='undefined'&&typeof fetch==='function')preloadMotor()
function updateMotor(ignition=false){
 const pop=driveUnit.takePop()
 if(pop)exhaustFlash.fire(pop)
 if(motor&&!muted)motor.set({
  ...surroundings(chassis,wheels,x,z,view),
  session:trip,model:models[choice],ignition,trim,boost:trim?driveUnit.spool:0,
  rpm,speed,gear:reverse?-1:gear,throttle,grip,slip,plough,heave,
  brake:footBrake,hand:!!keys.Space,high,flash:indicatorPhase(),impact,pop,
  storm:climate.storm.value,camera:rig.view
 })
 impact=0
}
function clear(){keys={};gasTouch=null;for(const drop of pedalReset)drop();driveUnit.cancel();exhaustFlash.clear();releaseWheel();document.querySelectorAll('.down').forEach(a=>a.classList.remove('down'))}
function show(on){homeView();playing=on;if(!R.isWebGLRenderer)resize();$('menu').hidden=on;$('hud').hidden=!on;clear();reset();sound(on)}
$('go').onclick=()=>show(true);$('back').onclick=()=>show(false);$('reset').onclick=()=>reset()
$('mute').onclick=()=>{muted=blocked?false:!muted;sound()}
onkeydown=e=>{let k=e.code
if(testing){
 if(k==='Escape'){demo.cancel();return}
 if(playing||demo.idle)return
 if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)demo.begin();return}
 if(!['ArrowLeft','ArrowRight','KeyT'].includes(k))return
}
if(overlay){if(k==='Escape'||k==='KeyV'||k==='KeyF')garage.close();return}
if(k==='KeyC'&&playing&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garage?.cycleCamera();return}
if(k==='KeyM'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garage?.toggleDials();return}
if(k==='KeyP'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){meter.toggle();return}
if(!e.repeat&&(k==='KeyV'||k==='KeyF'&&!playing)){garage?.open(k==='KeyF');return}
if(!e.repeat&&(k==='KeyQ'||k==='KeyE'))indicate(k==='KeyQ'?-1:1)
if(k=='Space'||k.startsWith('Arrow')||k=='Enter')e.preventDefault()
if(!playing){if(e.repeat)return;if(k==='KeyR'||k==='Escape')homeView();if(k==='KeyH')toggleLights();if(k=='Enter'||k=='Space'||k=='KeyW'||k=='ArrowUp')show(true);if(k=='ArrowLeft')$('prev').click();if(k=='ArrowRight')$('next').click();if(k=='KeyT')$('tune').click()}
else if(k=='Escape')show(false);else if(k=='KeyR')reset();else if(k==='KeyH'&&!e.repeat)toggleLights();keys[k]=true}
onkeyup=e=>keys[e.code]=false
onblur=()=>{inspect.pointers.clear();clear();motor?.pause()};onfocus=()=>{if(playing&&!overlay&&!muted&&!demo?.finished)motor?.unlock()}
if(typeof window!=='undefined'){
 const resume=()=>{if(playing&&!overlay&&!muted&&!demo?.finished)motor?.unlock()}
 for(const name of ['pointerdown','pointerup','touchend','keydown','pageshow'])window.addEventListener(name,resume,{passive:true})
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden){clear();motor?.pause()}else resume()})
}
oncontextmenu=e=>e.preventDefault()
// Press anywhere on the accelerator for full throttle. Slide down to trim
// it during a slide. A lift is always a physical release of the pointer.
let gasTouch=null
const pedalReset=[]
for(let [id,k] of [['gas','pedal'],['stop','KeyS'],['hand','Space']]){
 const el=$(id)
 let owner=null
 function setGas(value){
  gasTouch.amount=value
  el.style?.setProperty?.('--load',Math.round(value*100)+'%')
 }
 el.onpointerdown=e=>{
  if(!playing||overlay||owner!==null||e.button>0)return
  owner=e.pointerId;el.setPointerCapture(owner);keys[k]=true;el.classList.add('down')
  if(id==='gas'){gasTouch={y:e.clientY};setGas(1)}
 }
 el.onpointermove=e=>{
  if(id==='gas'&&owner===e.pointerId&&gasTouch)setGas(cl(1-(e.clientY-gasTouch.y-5)/71,.06,1))
 }
 pedalReset.push(()=>{owner=null})
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
  if(owner===null||e.pointerId!=null&&e.pointerId!==owner)return
  owner=null;keys[k]=false;el.classList.remove('down')
  if(id==='gas'){
   if(e.type==='pointercancel')driveUnit.cancel()
   gasTouch=null
  }
 }
}
const pad=$('pad'),boss=$('boss'),rsport=$('rsport'),lights=$('lights')
// 1.75 revolutions to either lock. A horizontal drag remains a quick way to countersteer.
const chassisSet=models.map((m,i)=>new Chassis(m,cars[i].body.userData.spec))
let chassis
let high=false,beam=0,signal=0,signalStart=0,flash=0
function indicate(s){
 signal=signal===s?0:s;signalStart=time
}
const dashCanvas=$('dial')
dashCanvas.onclick=e=>{
 const b=dashCanvas.getBoundingClientRect()
 const t=(e.clientX-b.left)/b.width
 if(t<.4||t>.6)indicate(t<.5?-1:1)
 else garage?.toggleDials()
}
function updateBeams(){
 flash=indicatorPhase()
 for(let i=0;i<2;i++){
  const m=rearIndicators[i],lit=flash===i*2-1
  m.emissiveIntensity=lit?3.65:.166
  if(!R.isWebGLRenderer)m.color.set(lit?0xffe379:0xdd6e09)
 }
 uni.flash.value=flash;body.userData.rear.bus.signalSide.value=flash;frontUnit.update(beam,flash)
}

function toggleLights(){
 high=!high;if(!playing&&cos(orbit+.59)>-.47)showFront=true
 lights.setAttribute('aria-pressed',String(high))
 lights.title=(high?'Slå av':'Slå på')+' helljuset (H)'
}
lights.onclick=toggleLights
function releaseWheel(e){
 if(e&&e.pointerId!==finger?.id)return
 finger=null;axis=0
}
pad.onpointerdown=e=>{
 if(finger||!playing||overlay||e.button>0)return
 const b=boss.getBoundingClientRect?.(),r=(b?.width||0)*.5
 const cx=(b?.left||0)+r,cy=(b?.top||0)+r,dx=e.clientX-cx,dy=e.clientY-cy
 const d=hypot(dx,dy),circular=r>0&&d>r*.49&&d<r*1.14
 finger={id:e.pointerId,x:e.clientX,cx,cy,r,circular,angle:atan2(dy,dx),initial:circular?steer:0}
 axis=finger.initial;pad.setPointerCapture(e.pointerId)
}
pad.onpointermove=e=>{
 const f=finger
 if(!f||e.pointerId!==f.id)return
 if(f.circular){
  const u=e.clientX-f.cx,v=e.clientY-f.cy
  if(hypot(u,v)<f.r*.29){f.angle=null;return}
  const a=atan2(v,u)
  if(f.angle!=null)axis=cl(axis-angle(a-f.angle)/travel,-1,1)
  f.angle=a
 }else axis=cl(f.initial+(f.x-e.clientX)/cl(f.r*.81,54,78),-1,1)
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=releaseWheel
let x,z,vx,vz,yaw,omega,steer,throttle,view,speed,slip,rpm,gear,grip,reverse,roll,pitch
let delayR=0,heavy=0
function rearLights(braking,reverseGear){
 const coating=body.userData.residue.value
 coating.z=+braking;coating.w=+reverseGear
 const r=body.userData.rear
 uni.br.value=r.bus.stopLamp.value=+braking;uni.rv.value=r.bus.reverseLamp.value=+reverseGear
 red.emissiveIntensity=braking?5.8:1.06
 r.brakeChamber.emissiveIntensity=braking?7.2:.037
 r.backChamber.emissiveIntensity=reverseGear?4.8:.048
 for(let t of tails)t.material.opacity=braking?.93:.51
 for(let t of r.stops){t.visible=braking;t.material.opacity=braking?1:0}
 for(let t of r.backs){t.visible=reverseGear;t.material.opacity=reverseGear?.85:0}
 if(!R.isWebGLRenderer){
  red.color.set(braking?0xff5843:0xf7231b)
  r.backChamber.color.set(reverseGear?0xfffced:0x9f9e9c)
  r.brakeChamber.color.set(braking?0xff3722:0x760611)
 }
}
let heave=0,snowPitch=0,snowRoll=0,plough=0
function followSnow(dt){
 // Four individual contact patches sink into soft snow. The sprung
 // shell catches up after the wheels crest a ridge.
 let wall=0,a=sin(yaw),b=cos(yaw),nose=0,tail=0,lean=0,load=0
 for(const w of wheels){
  let j=w.pivot.position.x,k=w.z,px=x+a*k+b*j,pz=z+b*k-a*j
  let d=pack.sample(px,pz),newPath=w.lastX==null||hypot(w.lastX-px,w.lastZ-pz)>.097
  w.px=px;w.pz=pz
  // Different amounts of caked snow are deposited by the left and
  // right tyres. A few wet patches wash it back off slowly.
  if(speed>.6&&k>0){
   const salt=body.userData.residue.value,side=j<0?'x':'y'
   const thrown=min(1,d*6.4)*min(1,speed*.128)*(.38+abs(slip)*.37+throttle*.23)
   salt[side]=cl(salt[side]+dt*(thrown*.57-.013),.043,.934)
  }
  if(newPath){
   w.lastX=px;w.lastZ=pz
   let ahead=min(.26,.021*speed)
   let dx=vx+omega*(b*k-a*j),dz=vz-omega*(a*k+b*j)
   let denom=max(1,hypot(dx,dz))
   let virgin=max(d,pack.sample(px+dx*ahead/denom,pz+dz*ahead/denom))
   w.bank=cl((virgin-.207)*4.65,0,1)
   w.powder=cl((virgin-.034)*6.7,0,1)
   if(speed>.28){
    // Put the displaced shoulder on the outside of the actual wheel path.
    const div=1/max(.35,hypot(dx,dz))
    pack.crush(px,pz,-dz*div,dx*div,cl((dx*b-dz*a)*.095+Math.sign(j)*.25,-.84,.84))
   }
  }
  // Snow adheres quickly, then works loose under sustained rotation.
  if(speed>.14){
   const frost=w.pickup.value
   w.pickup.value=cl(frost+dt*((w.powder*1.14+w.bank*.81)*(1-frost)-frost*min(.7,speed*.031)),0,1)
  }
  w.powder*=Math.exp(-dt*3.2)
  w.bank=(w.bank||0)*Math.exp(-dt*2.7)
  wall+=w.bank
  load+=w.powder
  let surface=pack.sample(px,pz)
  w.sink=approach(w.sink,surface*.76,39,dt)
  if(k<0)nose+=w.sink;else tail+=w.sink
  lean+=Math.sign(j)*w.sink
  w.pivot.position.y=w.radius+w.sink
 }
 heavy=approach(heavy,min(1,wall*.58),18,dt)
 if(speed>.32&&heavy>.05){
  for(let n=-2;n<=2;n++)pack.crush(x+n*b*.215,z-n*a*.215)
 }
 plough=approach(plough,.25*load,17,dt)
 heave=approach(heave,(nose+tail)*.25,15,dt)
 snowRoll=approach(snowRoll,cl(lean/3.03,-.078,.078),12,dt)
 snowPitch=approach(snowPitch,cl((nose-tail)/(abs(wheels[0].z)*4),-.06,.06),13,dt)
 body.position.y=heave
}
function jumpTo(where){
 if(!playing)show(true);else reset()
 if(!where)return
 x=where===1?-47:-23;z=where===1?52:113.5
 yaw=view=where===1?pi:-2.16
 car.position.set(x,0,z);car.rotation.y=yaw
}
function reset(){trip++;footBrake=false;body.userData.residue.value.set(.043,.043,0,0);chassis=chassisSet[choice];chassis.reset();driveUnit.reset();exhaustFlash.clear();rig.reset();signal=flash=0;releaseWheel();if(body.userData.rs)body.userData.rs.rotation.z=0;lastReflection=-1;impact=0;clearTrail();pack.reset();heave=snowPitch=snowRoll=plough=body.position.y=0;for(let w of wheels){w.pickup.value=.058;w.lastX=null;w.bank=w.powder=w.sink=w.air=w.specks=0;w.pivot.position.y=w.radius} rearLights(false,false);delayR=heavy=0;for(let w of wheels)w.pivot.rotation.y=0;x=15;z=4;vx=vz=omega=steer=throttle=speed=slip=roll=pitch=0;yaw=view=.16;rpm=850;gear=1;grip=.5;reverse=false;car.position.set(x,0,z);car.rotation.y=yaw;body.rotation.set(0,0,0)}
function clearTrail(){previous=null;mark=marks.count=0;grainPos.fill(0);mist.clear();sprayCloud.visible=false;breath=0}
let approach=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k)),angle=a=>atan2(sin(a),cos(a))
function drive(dt){
let pedal=keys.KeyW||keys.ArrowUp?1:(keys.pedal?gasTouch?.amount??0:0)
let gas=pedal>.01,stop=!!(keys.KeyS||keys.ArrowDown),hand=!!keys.Space
let input=cl(axis+Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight)),-1,1)
beam=approach(beam,high?1:0,26,dt)
let fx=-sin(yaw),fz=-cos(yaw),rx=-fz,rz=fx,u=vx*fx+vz*fz,l=vx*rx+vz*rz
chassis.rack(dt,input,!!finger?.circular,!!finger&&!finger.circular,u)
steer=chassis.steer
speed=hypot(u,l);kilometres[choice]+=speed*dt*.001;slip=atan2(l,max(1.6,abs(u)))
if(!stop||gas||hand){delayR=0;reverse=false}
else if(!reverse){
 delayR=u<.22?delayR+dt:0
 reverse=delayR>=.4
}
let brake=(stop&&!reverse)||(gas&&u<-.4)
footBrake=brake
const open=(gas||reverse)&&!brake
throttle=approach(throttle,open?(reverse?1:pedal):0,open?22:33,dt)
const torque=driveUnit.step(dt,gas,reverse||stop||hand||brake||pedal>0&&pedal<.87,rpm,throttle,trim)
for(let i=0;i<4;i++)chassis.contacts[i].bank=wheels[i].bank||0
chassis.step(dt,u,l,x,z,-fx,rx,snow,throttle,torque,trim,brake,hand,reverse,plough)
grip=chassis.grip
omega=chassis.omega
vx+=dt*(fx*chassis.ax+rx*chassis.ay);vz+=dt*(fz*chassis.ax+rz*chassis.ay)
if(heavy>.001){
 let resist=Math.exp(-heavy*(1.55+.118*speed)*dt)
 vx*=resist;vz*=resist;omega*=Math.sqrt(resist)
}
yaw+=omega*dt
x+=vx*dt+chassis.offset*(fx+sin(yaw))
z+=vz*dt+chassis.offset*(fz+cos(yaw))
for(let offset of [-1.52,0,1.52]){
let px=x+fx*offset,pz=z+fz*offset
function hit(dx,dz){
 const d=hypot(dx,dz)
 if(d<.00001)return
 const nx=dx/d,nz=dz/d
 // Apply the impact at the struck end of the car. A side tap on the
 // rear quarter rotates it the other way to the same tap on the nose.
 const arm=-(offset-chassis.offset)*(rx*nx+rz*nz)
 const v=min(0,nx*vx+nz*vz+arm*omega)
 const impulse=-1.16*v/(1+arm*arm/chassis.inertia)
 x+=dx;z+=dz;impact=max(impact,-v)
 vx+=impulse*nx;vz+=impulse*nz
 omega=cl(omega+arm*impulse/chassis.inertia,-2.36,2.36)
}
if(pz<67)hit(cl(px,-88,88)-px,max(-68,pz)-pz)
else{
 const dist=roadField(px,pz)+1.08
 if(dist>0){
  let dx=roadField(px+.03,pz)-roadField(px-.03,pz),dz=roadField(px,pz+.03)-roadField(px,pz-.03)
  const n=dist/max(.001,hypot(dx,dz))
  hit(-dx*n,-dz*n)
 }
}
for(let [cx,cz,w,h] of obstacles){let a=px-cl(px,cx-w,cx+w),b=pz-cl(pz,cz-h,cz+h),d=hypot(a,b);if(d<.93&&d>.001)hit(a*(.93/d-1),b*(.93/d-1))}
}
rpm=chassis.rpm;gear=chassis.gear;roll=chassis.roll;pitch=chassis.pitch
chassis.omega=omega
followSnow(dt);body.rotation.set(pitch+snowPitch,0,roll+snowRoll);car.position.set(x,0,z);car.rotation.y=yaw
for(let j=0;j<4;j++){
 const w=wheels[j],t=chassis.contacts[j]
 w.pivot.rotation.y=t.angle
 w.wheel.rotation.x-=dt*t.velocity/w.radius
}
rearLights(brake||hand,reverse)
if(body.userData.rs)body.userData.rs.rotation.z=steer*travel
view+=angle(yaw-cl(slip,-1.25,1.25)*.83*cl(u/4,0,1)-view)*(1-Math.exp(-dt*5.2))
}
const instruments=cluster($('dial')),kilometres=[0,0,0,0]
function gauge(){
 if(rsport.style&&gauge.lastSteer!==steer){rsport.style.transform='rotate('+(-steer*travel)+'rad)';gauge.lastSteer=steer}
 if($('hud').dataset?.size==='2')return
 instruments(choice,models[choice]<500,speed*3.6,rpm,reverse?'R':'D'+gear,!!keys.Space,high,kilometres[choice],flash,trim?driveUnit.pressure:null,$('hud').dataset?.mode==='rpm')
}
const tread=canvas(128,192,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w,0)
 for(let [x,v] of [[0,0],[.09,.75],[.18,.87],[.29,.43],[.37,.91],[.67,.75],[.71,.56],[.83,.94],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+v+')')
 c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='destination-out'
 c.lineWidth=4;c.strokeStyle='#0007'
 for(let i=-1;i<=8;i++){
  const y=i*24
  c.beginPath();c.moveTo(0,y);c.lineTo(28,y+9);c.lineTo(53,y+18);c.lineTo(64,y+17);c.lineTo(93,y+11);c.lineTo(128,y);c.stroke()
  c.lineWidth=2;c.strokeStyle='#0005';c.beginPath();c.moveTo(10,y+11);c.lineTo(34,y+19);c.moveTo(95,y+19);c.lineTo(118,y+11);c.stroke()
  c.lineWidth=4;c.strokeStyle='#0007'
 }
 for(let x of [36,56,73,92])c.fillRect(x,0,2,h)
 for(let j=0;j<620;j++){
  const k=j%2===0
  let x=(((j*37)%109)/109)**2*39
  c.fillStyle=j%3?'#0004':'#0008'
  c.fillRect(k?x:w-x,(j*67)%h,1+j%4,2+j%5)
 }
})
tread.anisotropy=isTouch?4:8
let marks=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:R.isWebGLRenderer?0xe0eaff:0x0d1828,map:tread,transparent:true,opacity:.42,depthWrite:false}),1800),mark=0,previous=null
marks.count=0;marks.frustumCulled=false;scene.add(marks)
const stamp=new T.Object3D(),tintMark=new T.Color()
stamp.rotation.order='YXZ'
marks.instanceMatrix.setUsage(T.DynamicDrawUsage)
// Establish the INSTANCING_COLOR program and reserve the full tyre track
// ring during garage startup. The first tyre impression now updates 4 slots.
if(R.isWebGLRenderer){
 marks.setColorAt(0,tintMark)
 marks.instanceColor.setUsage(T.DynamicDrawUsage)
}
function trail(){if(!previous||hypot(previous.x-x,previous.z-z)>3){previous={x,z,yaw};return}
if(hypot(previous.x-x,previous.z-z)<.21)return
const start=mark%1800
for(let side of [-1,1])for(let s of [-1,1]){
const spec=body.userData.spec,offset=side*spec.base*.5,track=halfTrack(spec,side)
let pos=(x,z,a)=>[x+sin(a)*offset+s*track*cos(a),z+cos(a)*offset-s*track*sin(a)]
let [u,v]=pos(x,z,yaw),[a,b]=pos(previous.x,previous.z,previous.yaw)
let o=stamp,ha=pack.sample(a,b),hb=pack.sample(u,v),length=hypot(u-a,v-b)
 o.position.set((u+a)/2,(ha+hb)*.5+.012,(v+b)/2)
 o.rotation.set(-pi/2-atan2(hb-ha,length),atan2(u-a,v-b),0)
 o.scale.set((models[choice]<500?.218:.229)+.047*min(1,abs(slip)),hypot(length,hb-ha)+.038,1);o.updateMatrix();if(R.isWebGLRenderer){
 let onSnow=snow(u,v)
 const scuff=side===1?min(1,chassis.spin*.11+abs(slip)):abs(slip)*.52
 marks.setColorAt(mark%1800,tintMark.setScalar((.082+.051*scuff)*(1-onSnow)+onSnow*(.082-.059*scuff)))}
 marks.setMatrixAt(mark++%1800,o.matrix)}
// One four-wheel stamp never straddles the end of the 1800-slot ring.
if(R.isWebGLRenderer){
 marks.instanceColor.addUpdateRange(start*3,12)
 marks.instanceColor.needsUpdate=true
 marks.instanceMatrix.addUpdateRange(start*16,64)
}
marks.count=min(1800,mark);marks.instanceMatrix.needsUpdate=true
previous.x=x;previous.z=z;previous.yaw=yaw}
const mist=makeMist(scene,R.isWebGLRenderer,isTouch,canvas,lightField)
const grains=isTouch?2180:4390,grainPos=new Float32Array(grains*3),grainVel=new Float32Array(grains*3)
const flecks=new T.BufferGeometry(),bits=new T.BufferAttribute(grainPos,3).setUsage(T.DynamicDrawUsage)
flecks.setAttribute('position',bits)
const grainSeed=new Float32Array(grains)
for(let i=0;i<grains;i++)grainSeed[i]=(i*.618034)%1
flecks.setAttribute('seed',new T.BufferAttribute(grainSeed,1))
const uploadSpray=R.isWebGLRenderer?sprayStream(flecks,grains):null
let grainMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...lightField,focalPx:{value:700}},vertexShader:snowRadiance+grainsVertex,fragmentShader:grainsFragment})
const sprayCloud=new T.Points(flecks,grainMaterial)
sprayCloud.layers.set(1);sprayCloud.frustumCulled=false;sprayCloud.renderOrder=5;scene.add(sprayCloud)
let speck=0,breath=0
function powder(dt,sn,cs){
 let any=false
 lightField.seconds.value=time
 if(playing&&!overlay&&(speed>.72||chassis.spin>1.3))for(let w of wheels){
  const side=Math.sign(w.pivot.position.x),front=w.z<0
  const depth=w.powder,fast=min(1,speed*.095)
  const drift=min(1,abs(slip)*1.18+abs(omega)*.18+.41*chassis.slide)
  const spin=front?0:min(1,chassis.spin*.118),wall=w.bank||0
  const surface=snow(w.px,w.pz)
  let force=min(1.52,depth*1.32+surface*((front?.043:.089)+drift*(front?.28:.65)+spin*.278)+.057*drift)
  if(force<.025)continue
  let ejection=(fast+.39*heavy+.13*spin)*(.24+force)
  // Incoming loose snow goes over the shoulders of the tyres. A sliding
  // axle throws most of the powder toward the outside of its track.
  let slide=(vx*cs-vz*sn+omega*w.z)
  let amount=force*min(1.37,fast+.38*heavy+.39*spin)
  w.specks+=dt*amount*(isTouch?1130:2070)
  w.air+=dt*amount*(front?55:74)
  let base=.073+w.sink+depth*.097
  while(w.specks>=1){
   w.specks--
   let i=speck++%grains*3,scatter=rnd(),off=(rnd()-.5)*.24
   // The leading axle cuts a bow wave in a bank. Fine grains trail
   // along the rut while the heavier pieces tumble out of the lip.
   const bow=wall*(front?1:.21)*min(1,speed*.18)
   const clump=grainSeed[i/3]>.863
   let sideKick=side*(.91+(1.97+3.1*depth+drift*1.4+3.3*bow)*rnd())-slide*.57
   let back=(reverse?-1:1)*(.18+rnd()*.67)*speed+spin*3.86-bow*4.2
   grainPos[i]=w.px+sn*off+cs*side*(.08+rnd()*.073)
   grainPos[i+1]=base+rnd()*.16
   grainPos[i+2]=w.pz+cs*off-sn*side*(.08+rnd()*.073)
   grainVel[i]=sn*back+cs*sideKick+vx*.49
   grainVel[i+1]=.46+(1.07+2.24*ejection+1.26*depth+drift*.85+bow*2+spin)*scatter**(clump?1.18:1.75)
   grainVel[i+2]=cs*back-sn*sideKick+vz*.49
  }
  while(w.air>=1){
   w.air--
   let kick=side*(.82+rnd()*1.78+depth*(1.06+3.67*rnd())+drift*1.31+wall*1.2)-slide*.49
   let back=(reverse?-1:1)*((.12+rnd()*.41)*speed+spin*2.88)-wall*(front?2:0)
   mist.spawn(false,w.px+cs*side*.17,base+.04,w.pz-sn*side*.17,
    sn*back+cs*kick+vx*.38,.3+(.84+depth*3.1+spin*1.22+wall*1.44)*rnd(),cs*back-sn*kick+vz*.38,
    1.01+depth*.57+rnd()*.46,.56+.42*force,1.21+depth*1.29+rnd()*.85)
   if(!front&&rnd()<.28+spin*.12){
    // Fine mist stays suspended after larger chunks have hit the ground.
    mist.spawn(false,w.px+cs*side*.17,base,w.pz-sn*side*.17,
     sn*back*.56+cs*kick*.59+vx*.31,.57+1.8*rnd()+depth*.61,cs*back*.56-sn*kick*.59+vz*.31,
     1.63+rnd()*.67,.21+.17*depth,2.18+depth*.76+rnd()*.98)
   }
  }
 }
 let firstLive=grainPos.length,lastLive=-3
 for(let i=0;i<grainPos.length;i+=3){
  if(grainPos[i+1]<=0)continue
  const r=grainSeed[i/3],drag=dt*(.34+1.19*(1-r))
  grainVel[i]+=(.74+climate.storm.value*3.23-grainVel[i])*drag
  grainVel[i+2]+=(-climate.storm.value-grainVel[i+2])*drag
  grainVel[i+1]-=(9.81+grainVel[i+1]*.27)*dt
  grainPos[i]+=grainVel[i]*dt;grainPos[i+1]+=grainVel[i+1]*dt;grainPos[i+2]+=grainVel[i+2]*dt
  if(grainPos[i+1]<.71&&grainVel[i+1]<0&&grainPos[i+1]<=pack.sample(grainPos[i],grainPos[i+2])+.012){
   if(r>.858&&grainVel[i+1]<-2.31){
    grainPos[i+1]=pack.sample(grainPos[i],grainPos[i+2])+.019
    grainVel[i+1]*=-.221;grainVel[i]*=.64;grainVel[i+2]*=.64;any=true
   }else grainPos[i+1]=-2
  }
  else any=true
  if(grainPos[i+1]>.0){firstLive=min(i,firstLive);lastLive=i}
 }
 sprayCloud.visible=any&&lastLive>=firstLive
 if(sprayCloud.visible){
  if(uploadSpray)uploadSpray(grainPos,grainSeed,firstLive,lastLive)
  grainMaterial.uniforms.focalPx.value=.5*R.domElement.height/Math.tan(cam.fov*pi/360)
 }
}
const outlet=new V
function plume(dt){
 let sn=sin(yaw),cs=cos(yaw)
 powder(dt,sn,cs)
 exhaustFlash.update(dt,body,car)
 const fire=exhaustFlash.p
 uni.flame.value.set(fire.x+sn*.33,fire.y,fire.z+cs*.33,exhaustFlash.energy)
 // Cold, moisture-rich exhaust. Each puff is born at the actual outlet,
 // inherits the car's velocity and then decelerates toward the crosswind.
 let revs=cl((rpm-820)/4500,0,1),load=throttle*.73+revs*.27
 let pulse=sin(time*13.4+sin(time*3.1)*.52)
 let flow=(24+load*23+revs*9)*(1+.22*pulse+.12*sin(time*6.2))
 breath+=dt*flow+(exhaustFlash.energy>.5?exhaustFlash.energy*dt*130:0)
 outlet.copy(body.userData.outlet).multiply(body.scale).applyEuler(body.rotation).add(body.position)
 let ox=x+sn*outlet.z+cs*outlet.x,oz=z+cs*outlet.z-sn*outlet.x
 while(breath>=1){
  breath--
  let age=breath/flow,jet=.96+.36*rnd()+load*3.27+exhaustFlash.energy*6.4+.22*pulse,across=(rnd()-.53)*(.58+load*1.52)+sin(time*7.9)*.26
  mist.spawn(true,ox+age*sn*jet,outlet.y+.02*rnd(),oz+age*cs*jet,
   sn*jet+cs*across+vx*.66+climate.storm.value*1.86,.086+rnd()*.37+load*.16,cs*jet-sn*across+vz*.66,
   1.89+rnd()*.87+load*.19,(.65+.29*load)*(.84+.16*pulse)/(1.+speed*.057),1.51+.73*rnd()+load*.61)
 }
 mist.update(dt,x,z,sn,cs,uni.br.value)
}
// Resolve the 3D view in linear light before lens diffusion and the final display transform.
const screenSize=new T.Vector2(),postScene=new T.Scene(),lensCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
let movie,slow=0,headroom=0,coarse=isTouch
if(R.isWebGLRenderer){
 // Three computes attenuation before evaluating GGX. Skip the lighting
 // integral when attenuation or the clamped incident cosine is exactly zero.
 // Outside a light's finite cutoff Three's distance attenuation is zero.
 // Short-circuit before the power function, for all materials including glass.
 const chunks=T.ShaderChunk
 chunks.lights_pars_begin=chunks.lights_pars_begin.replace(
  'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );',
  'if(cutoffDistance>0.0 && lightDistance>=cutoffDistance)return 0.0;\n'+
  'float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );')
 const lit=T.ShaderChunk.lights_physical_pars_fragment
 const start=lit.indexOf('void RE_Direct_Physical('),bodyStart=lit.indexOf('{',start)
 if(start>=0&&bodyStart>start)T.ShaderChunk.lights_physical_pars_fragment=lit.slice(0,bodyStart+1)+
  '\nif(!directLight.visible)return;\n#ifndef USE_CLEARCOAT\nif(dot(geometryNormal,directLight.direction)<=0.0)return;\n#endif\n'+lit.slice(bodyStart+1)
 movie=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:Math.min(coarse?2:4,R.capabilities.maxSamples)})
 {movie.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);movie.depthTexture.minFilter=T.NearestFilter;movie.depthTexture.magFilter=T.NearestFilter}
 let film=new T.ShaderMaterial({depthTest:false,depthWrite:false,defines:coarse?{}:{DEPTH_DETAIL:1},uniforms:{...rig.U,...climate,picture:{value:movie.texture},distZ:{value:movie.depthTexture}},
 vertexShader:`varying vec2 vUV;
 void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 vUV;uniform sampler2D picture;
 ${opticsGLSL}
 #ifdef DEPTH_DETAIL
 float Z(vec2 co){float s=texture2D(distZ,co).x;return 16./(320.-s*319.95);}
 float cavity(){
  vec2 slope=1./vec2(textureSize(distZ,0));
  float z=Z(vUV);
  if(z>85.)return 0.;
  float occ=0.;
  float worldSize=.11+.005*z;
  const vec2 v=vec2(.7071068,.7071068);
  vec2 dir=vec2(.978,.208);
  float stepSize=clamp(.053/(z*slope.y),1.2,12.);
  for(int j=0;j<4;j++){
   vec2 offset=(1.+float(j)*.24)*stepSize*slope*dir;
   vec2 dz=vec2(z-Z(vUV-offset),z-Z(vUV+offset));

   vec2 w=dz*inversesqrt(vec2(worldSize*worldSize*.36)+dz*dz);
   float cutoff=1.-smoothstep(.42*worldSize,4.*worldSize,max(abs(dz.x),abs(dz.y)));
   occ+=max(0.,w.x+w.y-.092)*cutoff;
   dir=vec2(dir.x-dir.y,dir.x+dir.y)*v;
  }
  return min(.425,occ*.121);
 }
 #endif
 void main(){
 float zBuffer=texture2D(distZ,vUV).r;
 vec3 sceneColor=movingExposure(texture2D(picture,vUV).rgb,zBuffer);
 #ifdef DEPTH_DETAIL
 sceneColor*=1.-cavity();
 #endif
 vec3 closeBlur=textureLod(picture,vUV,2.4).rgb;
 vec3 haze=textureLod(picture,vUV,4.35).rgb;
 vec3 wide=textureLod(picture,vUV,5.7).rgb;
 vec3 b=closeBlur*.27+haze*.44+wide*.29;
 vec3 diff=max(sceneColor-closeBlur,vec3(-.06));
 vec3 c=sceneColor+max(vec3(.0),b-.28)*.24+max(closeBlur-.52,0.)*.16+diff*.094;
 // Scatter saturated reds on the lens without lifting all the shadows.
 vec3 lit=max(vec3(0.),closeBlur-vec3(.41,.44,.49));
 float ember=max(0.,lit.r-closeBlur.g*.91);
 c+=vec3(.38,.022,.006)*ember;
 c+=max(vec3(0.),haze-.38)*(.087+.13*storm);
 c+=max(vec3(0.),haze-.155)*vec3(.069,.073,.098);
 c+=scattering(zBuffer);
 float lum=dot(c,vec3(.24,.69,.07));
 float dusk=1.-day;
 c=mix(vec3(lum),c,1.033+.074*dusk);
 float shadow=(1.-smoothstep(.007,.382,lum));
 c*=mix(vec3(1.),vec3(.938,.973,1.027),dusk*shadow);
 c+=vec3(.016,.006,.001)*dusk*smoothstep(.367,.82,lum);
 c=mix(c,c*(1.09-.155*shadow),dusk*.59);
 vec3 over=max(c-.69,vec3(0.));
 c=min(c,vec3(.69))+over/(1.+over*1.72);

 c*=vec3(1.015,1.,.992);
 vec2 p=vUV-.5;
 c*=1.047-(.548+.142*softness)*dot(p,p);
 c=max(c,vec3(0.));
 c=pow(c,vec3(1.089));
 c+=vec3(.002,.003,.006);
 vec3 display=sRGBTransferOETF(vec4(c,1.)).rgb;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor=vec4(display+(grain-.5)*.011,1.);
 }`})
 let quad=mesh(postScene,new T.PlaneGeometry(2,2),film);quad.frustumCulled=false
}
const visibleSnow=movie?snowVisibility(ground):null
const updateWorld=prepareWorld(scene,cars,sky,headlight.target,!!movie)
const visibleWorld=movie?sceneryVisibility(scene,[sky,ground,marks,...cars.map(c=>c.car)]):null
const exhaustFlash=makeFlash(scene,glow,!!movie)
let warmDust=!!movie
function drawFrame(dt){
 rig.update(cam,dt,playing&&!overlay,x,z,yaw,speed,time,beam,[0,.09,.63,1.24][mode])
 if(!movie)return R.render(scene,cam)
 // Keep full scale at a stable 30 Hz. Recover one step at a time after a
 // sustained period of headroom, with a long dead band to avoid oscillation.
 if(dt>.034)slow+=dt;else slow=max(0,slow-dt*1.6)
 if(!fixedScale&&slow>2.6&&quality>.64){quality=max(.64,quality*.85);headroom=slow=0;resize()}
 if(quality<1&&playing&&!overlay){
  if(dt>0&&dt<.021)headroom+=dt
  else headroom=max(0,headroom-6*dt)
  if(headroom>8){
   quality=quality<.7?.85*.85:quality<.8?.85:1
   headroom=slow=0;resize()
  }
 }
 scene.userData.bake()
 // The mirror and main view use the same poses. Update transforms once.
 updateWorld(car)
 scene.matrixWorldAutoUpdate=false
 reflect()
 frontUnit.aim(cam,body)
 visibleWorld.prepare(cam)
 visibleSnow.prepare(cam)
 if(numSnow)uploadStorm(cam,flakes,flakeType,numSnow,x,z)
 R.getDrawingBufferSize(screenSize)
 movie.setSize(screenSize.x,screenSize.y)
 // Submit the real powder shader once before the tyres start moving.
 // A single zero-strength point with depth writes disabled is invisible.
 const prime=warmDust&&!sprayCloud.visible
 if(prime){sprayCloud.visible=true;flecks.setDrawRange(0,1)}
 R.setRenderTarget(movie);R.render(scene,cam);R.setRenderTarget(null)
 if(prime){sprayCloud.visible=false;flecks.setDrawRange(0,0)}
 warmDust=false
 visibleSnow.finish()
 visibleWorld.restore()
 scene.matrixWorldAutoUpdate=true
 R.render(postScene,lensCam)
}

select(0);tune()
garage=openGarage({cars,choice:()=>choice,onSky:skyChange,onCamera:i=>rig.view=i,onMotion:i=>rig.intensity=[0,1,1.54][i],jump:jumpTo,onPause(b){overlay=b;clear()
 if(b)motor?.pause();else if(playing&&!muted)motor?.unlock()
}})
// Optional local readout. Use unmodified frame timestamps, not the clamped
// physics delta. The gauge is inactive by default and sends no measurements.
function frameMeter(){
 const el=$('frameStats')
 let enabled=testing||launchOptions.get('fps')==='1'
 let total=0,n=0,previous=null
 const times=new Float64Array(512)
 function clear(){total=n=0;previous=null;el.textContent='… FPS'}
 function toggle(){enabled=!enabled;el.hidden=!enabled;clear()}
 el.hidden=!enabled
 if(enabled)clear()
 document.addEventListener?.('visibilitychange',clear)
 function update(now){
  if(!enabled)return
  if(!playing||overlay||document.hidden){if(previous!==null)clear();return}
  if(previous===null){previous=now;return}
  const ms=now-previous;previous=now
  if(ms<=0)return
  times[n++]=ms;total+=ms
  if(total>=1000||n===times.length){
   const p95=times.subarray(0,n).sort()[Math.ceil(n*.95)-1]
   el.textContent=Math.round(1000*n/total)+' FPS   '+(R.isWebGLRenderer?Math.round(quality*100)+' %':'CPU')+'\nP95 '+p95.toFixed(1).replace('.',',')+' ms'
   total=n=0
  }
 }
 return {update,toggle,reset:clear}
}
const meter=frameMeter()
function benchmarkStep(j){
 // Look ahead along a counterclockwise circle on the open lot.
 const t=atan2(-z,x)+.51,aim=atan2(x-16*cos(t),z+16*sin(t))
 axis=cl(angle(aim-yaw)*1.57-omega*.18,-1,1)
 keys.KeyW=speed<8.4
 keys.Space=j>990&&j<1045
 drive(1/120)
}
const demo=testing?testDrive({
 canvas:R.domElement,gl:!!movie,move:benchmarkStep,
 name:()=>'Volvo '+models[choice]+' · '+$('trimName').textContent,
 start(){show(true);beam=1;high=true;meter.reset();last=performance.now()},
 stop(){show(false);meter.reset()}
}):null
if(testing){skyChange(18,3);high=true;beam=1}
let last=performance.now(),time=0
function frame(now){
if(demo){
 const done=demo.finished
 demo.update(now)
 if(demo.idle){last=now;requestAnimationFrame(frame);return}
 if(demo.finished){
  if(!done)motor?.pause()
  requestAnimationFrame(frame);return
 }
}
meter.update(now)
let dt=cl((now-last)/1000,0,R.isWebGLRenderer?.08:.148);last=now;time+=dt
if(playing&&!overlay){if(!demo){let n=Math.ceil(dt*120);for(let i=0;i<n;i++)drive(dt/n)}trail();
updateMotor()}
if(!playing&&showFront)orbit+=angle(2.23-orbit)*(1-Math.exp(-7*dt))
wave(time*(1+.9*climate.storm.value))
let a=playing?view:yaw+orbit+.59+(inspect.active?0:.064*sin(time*.27))
rig.pose(cam,dt,playing,x,z,a,speed,omega,slip,heave,roll,plough,time,isTouch||innerWidth<=650)
if(!playing&&(inspect.lift!==0||inspect.zoom!==1)){
 cam.position.y+=inspect.lift
 cam.lookAt(x,.786+inspect.lift*.078,z)
 cam.fov=2*Math.atan(Math.tan(cam.fov*pi/360)/inspect.zoom)*180/pi
 cam.updateProjectionMatrix()
}
sky.position.copy(cam.position)
if(!playing)beam=approach(beam,high?1:0,26,dt)
pack.flush(R)
if(!movie)R.launchFloor(cam)
uni.pos.value.set(x,z);uni.dir.value.set(-sin(yaw),-cos(yaw))
let near=200,second=220,first=null,runner=null
for(let p of poles){let d=hypot(x-p.x,z-p.y);if(d<near){runner=first;second=near;first=p;near=d}else if(d<second){runner=p;second=d}}
const eve=(1-.935*climate.day.value)
lamp.position.set(first.x,15.65,first.y)
fillLamp.position.set(runner.x,15.65,runner.y)
lamp.intensity=1032*eve
fillLamp.intensity=927*eve*cl((56-second)/21,0,1)
if(z>64){
 let fore=z>108&&abs(x)<26,entry=cl((z-64)/12,0,1)
 fillLamp.position.set(first.x,15.65,first.y);fillLamp.intensity=934*eve*(1-entry)
 lamp.color.set(fore?0xdaefff:0xffae5f)
 lamp.position.set(fore?(x>0?6.6:-6.6):Math.sign(x)*51.53,fore?4.25:8.24,fore?129:88)
 lamp.intensity=(fore?108:269)*(1-.68*climate.day.value)*entry
}else lamp.color.set(0xffad5f)
for(const s of streetBloom)s.material.opacity=s.userData.nightBrightness*eve
updateBeams();if(playing)gauge()
const pattern=body.userData.spec
 uni.axlePoints.value.set(.5*pattern.frontTrack,.5*pattern.rearTrack,.5*pattern.base)
 const lightHeight=.653+heave,reach=2.49
headlight.position.set(x-sin(yaw)*reach,lightHeight,z-cos(yaw)*reach)
headlight.target.position.set(x-sin(yaw)*18,lightHeight-1.6+beam*1.44+cl(pitch+snowPitch,-.037,.037)*8.,z-cos(yaw)*18)
headlight.intensity=18+beam*(models[choice]===745?329:258)
headlight.distance=29+beam*64
headlight.angle=.472-beam*.203
blizzard(dt)
plume(dt)
const pendingFrame=drawFrame(dt)
if(pendingFrame)return pendingFrame.then(()=>{requestAnimationFrame(frame)})
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function renderer(){
// The scene already has a multisampled colour and depth target. Only a
// full-screen post pass goes to the canvas. No second MSAA resolve there.
let el=document.createElement('canvas'),gl=el.getContext('webgl2',{antialias:false,depth:false})
if(gl)return new T.WebGLRenderer({canvas:el,context:gl,antialias:false,depth:false})
const terrain=terrainPool()
let c=el.getContext('2d'),W,H,img,buf,depth,fast=null,output
const pending=makeRaster().then(r=>{fast=r}).catch(()=>{fast=null})
let sweep=null,veil=null,exposure=null,bankBatch=null
function speedFilter(){
 const weight=rig.stretch
 if(weight<.036||!playing||overlay)return
 if(!sweep||sweep.width!==W||sweep.height!==H){
  sweep=document.createElement('canvas');sweep.width=W;sweep.height=H
  const veilCanvas=document.createElement('canvas');veilCanvas.width=W;veilCanvas.height=H
  const context=veilCanvas.getContext('2d'),u=W*.5,v=H*.51
  const gradient=context.createRadialGradient(u,v,0,u,v,Math.min(W,H)*.8)
  gradient.addColorStop(0,'#0000');gradient.addColorStop(.465,'#0000');gradient.addColorStop(1,'#000')
  context.fillStyle=gradient;context.fillRect(0,0,W,H)
  veil=new Uint32Array(context.getImageData(0,0,W,H).data.buffer)
  exposure=new Uint32Array(img.data.buffer)
 }
 const b=sweep.getContext('2d')
 if(exposure.buffer!==img.data.buffer)exposure=new Uint32Array(img.data.buffer)
 for(let i=0;i<exposure.length;i++)exposure[i]=(exposure[i]&0xffffff)|veil[i]
 b.putImageData(img,0,0)
 c.save();c.globalAlpha=.255*Math.min(weight,1.)
 for(let j=1;j<=3;j++){
  const t=.0081*j*weight
  c.drawImage(sweep,-W*t*.5,-H*t*.46,W*(1+t),H*(1+t))
 }
 c.restore()
}
function size(w,h){let driving=!fixedScale&&typeof document!=='undefined'&&document.getElementById('menu')?.hidden,k=driving?Math.min(1,705/w,482/h):Math.min(1,996/w,700/h);W=el.width=w*k|0;H=el.height=h*k|0;el.style.width=w+'px';el.style.height=h+'px';img=c.createImageData(W,H);buf=output=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H)}
function rgb(r,g,b){return 0xff000000|cl(r,0,255)|cl(g,0,255)<<8|cl(b,0,255)<<16}
// Delay per-face lighting until a triangle actually wins a depth test.
function faceLight(a,normals,ma,e){
 const n=temp.fromBufferAttribute(normals,a).applyMatrix3(snorm).normalize()
 let k=ma.isMeshBasicMaterial?1:.69+n.y*.29-n.x*.15+n.z*.085
 if(ma.isMeshStandardMaterial&&ma.metalness>.3){
  let dot=n.x*e[8]+n.z*e[10]+n.y*e[9]
  k+=.02+.14*(1-abs(dot))-.17*max(0,n.y)
  if(ma.metalness>.6)k-=.28
 }
 return rgb(tempCol.r*255*k,tempCol.g*255*k,tempCol.b*255*k+5)
}
function tri(a,b,d,shine,index,normals,ma,e,f){
let color=0
let x=a[0],y=a[1],z=a[2],u=b[0]-x,v=b[1]-y,j=d[0]-x,k=d[1]-y,det=u*k-v*j
if(abs(det)<.01||z<=0||b[2]<=0||d[2]<=0)return
let L=max(0,Math.ceil(min(x,x+u,x+j))),E=min(W-1,max(x,x+u,x+j)|0),top=max(0,Math.ceil(min(y,y+v,y+k))),bot=min(H-1,max(y,y+v,y+k)|0)
if(E<L||bot<top)return
u/=det;v/=det;j/=det;k/=det
for(let r=top;r<=bot;r++){
let l=(L-x)*k-(r-y)*j,m=(r-y)*u-(L-x)*v
for(let i=L;i<=E;i++,l+=k,m-=v)if(l>=0&&m>=0&&l+m<=1.00001){let t=r*W+i,q=z+(b[2]-z)*l+(d[2]-z)*m;if(q>depth[t]){
if(color===0)color=faceLight(index,normals,ma,e)
depth[t]=q;buf[t]=color
if(shine&&pixels.sky){
let h=cl((r/H)*1.5-.33,0,1),ySky=(155+h*106)|0
let j=((ySky*1024)+((i*0.52+840+view*164)&1023))*4
let l=shine*(.17+.54*Math.pow(h,4))*(pixels.sky[j+2]*.005)
let blue=color>>>16&255,red=color&255,green=color>>>8&255
buf[t]=rgb(red+l*64,green+l*86,blue+l*100)}
if(ma.userData?.carFinish){
 const h=cam.position.y+(cam.matrixWorld.elements[1]*(i-W/2)/f+cam.matrixWorld.elements[5]*(H/2-r)/f-cam.matrixWorld.elements[9])/q
 const panel=cl((h-.3)*2.1,0,1),edge=cl(1-abs(h-.853)*38,0,1)
 const b=buf[t],g=.62+.37*panel,light=17*edge+max(0,h-1.08)*61
 buf[t]=rgb((b&255)*g+light,(b>>8&255)*g+light,(b>>16&255)*g+light*1.16)
}
}}}}
// Fallback for WebGL-disabled browsers. Perspective-correct texture sampling
// uses the same inverse-depth buffer as bodywork, buildings and snow banks.
function mapped(a,b,d,tex,track=false){
 let x=a[0],y=a[1],z=a[2],u=b[0]-x,v=b[1]-y,j=d[0]-x,k=d[1]-y,det=u*k-v*j
 if(abs(det)<.01||z<=0||b[2]<=0||d[2]<=0)return
 let L=max(0,Math.ceil(min(x,x+u,x+j))),E=min(W-1,max(x,x+u,x+j)|0)
 let top=max(0,Math.ceil(min(y,y+v,y+k))),bot=min(H-1,max(y,y+v,y+k)|0)
 if(E<L||bot<top)return
 u/=det;v/=det;j/=det;k/=det
 // Shared, zero-copy RGBA view. The framebuffer packs red in the low byte.
 const w=tex.width,h=tex.height,bytes=tex.data
 const pix=tex.words??=new Uint32Array(bytes.buffer,bytes.byteOffset,w*h)
 const nearest=max(z,b[2],d[2])*1.00002
 for(let r=top;r<=bot;r++){
  let l=(L-x)*k-(r-y)*j,m=(r-y)*u-(L-x)*v
  for(let i=L;i<=E;i++,l+=k,m-=v){
   if(l<0||m<0||l+m>1.00001)continue
   const t=r*W+i
   if(depth[t]>nearest)continue
   const c0=(1-l-m)*z,c1=b[2]*l,c2=d[2]*m,q=c0+c1+c2
   if(q<depth[t])continue
   let px=cl((w*(a[3]*c0+b[3]*c1+d[3]*c2)/q)|0,0,w-1)
   let py=cl((h*(1-(a[4]*c0+b[4]*c1+d[4]*c2)/q))|0,0,h-1)
   const rgba=pix[px+w*py]
   if(track){
    // Compress the colour of the underlying snow. Keep the amber lamp
    // falloff, ice and grit visible through the gaps between tread blocks.
    if(depth[t]||q>.75)continue
    const base=output[t],k=(rgba>>>24)*.00096
    output[t]=rgb((base&255)*(1-k)+28*k,(base>>>8&255)*(1-k)+46*k,(base>>>16&255)*(1-k)+75*k)
    continue
   }
   if((rgba>>>24)<60)continue
   depth[t]=q
   buf[t]=rgba|0xff000000
  }
 }
}
function sampleMap(t){
 let im=t.image
 if(!im||!im.width)return
 if(!t.userData.bitmap){
  let c=document.createElement('canvas'),s=Math.min(1,1536/im.width)
  c.width=im.width*s;c.height=im.height*s
  let ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height)
  t.userData.bitmap=ctx.getImageData(0,0,c.width,c.height)
 }
 return t.userData.bitmap
}
const paintFloor=softwareFloor()
const cullVP=new T.Frustum(),cc=new T.Matrix4(),screenMVP=new T.Matrix4(),snorm=new T.Matrix3(),temp=new T.Vector3(),tempCol=new T.Color(),projected=[]
// Dispatch after physics and camera placement. The CPU can update the
// lights, instruments and all snow particles while the workers shade ice.
let job=null
function launchFloor(cam){
 if(!terrain)return
 cam.updateMatrixWorld()
 job=terrain.start(W,H,cam.position,cam.matrixWorld.elements,H*.5/Math.tan(cam.fov*Math.PI/360),x,z,-sin(yaw),-cos(yaw),beam,reverse,uni.br.value,climate.day.value,pixels,data,pack.texture)
}
function render(scene,cam){
updateWorld(car)
let mat=cam.matrixWorldInverse,eye=cam.position,f=H*.5/Math.tan(cam.fov*Math.PI/360),e=cam.matrixWorld.elements
if(fast){
 fast.start(W,H,e,view,pixels)
 buf=fast.rgba
 depth=fast.depth
}
depth.fill(0,0,W*H);cullVP.setFromProjectionMatrix(cc.multiplyMatrices(cam.projectionMatrix,mat))
let fx=-sin(yaw),fz=-cos(yaw)

if(!job)paintFloor(buf,W,H,eye,e,f,x,z,fx,fz,beam,reverse,uni.br.value,climate.day.value,pixels,data,pack.texture)
function proj(p){let q=-1/p.z;return [W/2+p.x*f*q,H/2-p.y*f*q,q]}

function draw(o,m){
let mvp=screenMVP.multiplyMatrices(mat,m),g=o.geometry,att=g.attributes.position,idx=g.index?.array,ma=o.material
const pane=o.userData?.lens
if(fast&&!ma.map&&!pane&&fast.draw(g,mvp,snorm.getNormalMatrix(m),f,tempCol.copy(ma.color).convertLinearToSRGB(),ma))return
let pts=projected,p=temp
for(let i=0;i<att.count;i++){
 p.fromBufferAttribute(att,i).applyMatrix4(mvp)
 let t=pts[i]??=([0.1,0.1,0.1,0.1,0.1]),q=-1/p.z
 t[0]=W/2+p.x*f*q;t[1]=H/2-p.y*f*q;t[2]=q
}
if(ma.map||pane){
 let tex=pane?pane():sampleMap(ma.map)
 if(!tex)return
 let uv=g.attributes.uv
 for(let i=0;i<att.count;i++){pts[i][3]=uv.getX(i);pts[i][4]=uv.getY(i)}
 for(let i=0;i<idx.length;i+=3)mapped(pts[idx[i]],pts[idx[i+1]],pts[idx[i+2]],tex,o===marks)
 return
}
tempCol.copy(ma.color).convertLinearToSRGB()
snorm.getNormalMatrix(m)
const shine=ma.metalness>.6?1:ma.metalness>.3?.57:0
for(let i=0;i<(idx?idx.length:att.count);i+=3){
 let a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,d=idx?idx[i+2]:i+2
 tri(pts[a],pts[b],pts[d],shine,a,g.attributes.normal,ma,e,f)
}}
scene.traverseVisible(o=>{if(!o.isMesh||o==sky||o==ground||o.isInstancedMesh||!cullVP.intersectsObject(o))return;draw(o,o.matrixWorld)})
let m=new T.Matrix4

if(!bankBatch){
 bankBatch=banks.filter(([a,b,c],i)=>i%3==0&&(c<69||abs(abs(a)-47)>11)).map(([x,y,z,w,h,d])=>{
  const bankMatrix=new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)
  if(!rock.boundingSphere)rock.computeBoundingSphere()
  return {matrix:bankMatrix,sphere:rock.boundingSphere.clone().applyMatrix4(bankMatrix),
    geometry:rock,material:{color:new T.Color(0xc3d7fa)}}
 })
}
for(const bank of bankBatch)if(cullVP.intersectsSphere(bank.sphere))draw(bank,bank.matrix)
if(job){
 const target=img
 return job.then(rows=>{
  if(!rows||target!==img)return
  composite(output,depth,buf,rows,W,H)
  present()
 })
}
if(fast)output.set(buf.subarray(0,W*H))
present()
function present(){
// Blend tyre prints only once the asynchronous ground strips have joined
// the foreground. Reject distant and out-of-frame quads before projecting.
for(let i=max(0,mark-450);i<mark;i++){
 marks.getMatrixAt(i%1800,m)
 temp.setFromMatrixPosition(m).applyMatrix4(mat)
 if(temp.z>-.66||temp.z< -58||abs(temp.x)>1-W*.5*temp.z/f||abs(temp.y)>1-H*.5*temp.z/f)continue
 draw(marks,m)
}
c.putImageData(img,0,0);speedFilter()
function spot(x,y,z,size,color){
 const p=temp.set(x,y,z).applyMatrix4(mat)
 if(p.z>-.08)return
 const k=-f/p.z,u=W*.5+p.x*k,v=H*.5-p.y*k,r=size*k
 if(u+r<0||v+r<0||u-r>W||v-r>H)return
 const grad=c.createRadialGradient(u,v,0,u,v,r)
 grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
 c.fillStyle=grad;c.fillRect(u-r,v-r,2*r,2*r)
}
c.globalCompositeOperation='lighter'
if(exhaustFlash.energy>0){
 const {p,axis,extent,energy}=exhaustFlash
 const flame=new V()
 for(let j=0;j<=7;j++){
  const t=j/7
  flame.copy(p).addScaledVector(axis,extent*t)
  let [i,k,q]=proj(temp.copy(flame).applyMatrix4(mat))
  if(i<0||i>=W||k<0||k>=H||q<=depth[(k|0)*W+(i|0)]-.0008)continue
  c.globalAlpha=min(1,energy*(1.4-t))
  spot(flame.x,flame.y+.012*sin(2*j),flame.z,.147-.052*t,j<2?'#fff5b4':j<5?'#ff8b23':'#ff4210')
 }
 c.globalAlpha=min(1,energy)
 spot(p.x,p.y,p.z,.61,'#ff630d85')
 spot(p.x+axis.x*.38,max(.018,p.y-.18),p.z+axis.z*.38,.59,'#ff6d164d')
 c.globalAlpha=1
}
for(let p of poles){
 c.globalAlpha=1-climate.day.value*.91
 spot(p.x,10.48,p.y,10,'#ff912a32');spot(p.x,15.7,p.y,6,'#ff912adb')}c.globalAlpha=1
// Soft spill around the entrance, pumps and the closed supermarket.
if(z<0||abs(z)<30){
 c.globalAlpha=.73*(1.-climate.day.value*.84)
 for(const sx of [-64,30])spot(sx,4.27,-71.66,6.1,'#f8964045')
 for(const sx of [-35,4])spot(sx,1.81,-54.23,3.8,'#ffe7c42e')
 spot(-43,6.09,-74.26,14.7,'#ffb74225')
 c.globalAlpha=1
}
for(let a of [...tails,...body.userData.rear.stops,...body.userData.rear.backs]){if(!a.material.opacity)continue;let p=a.getWorldPosition(new V);if(e[8]*fx+e[10]*fz<.1){spot(p.x,p.y,p.z,.109+.197*a.material.opacity,body.userData.rear.backs.includes(a)?'#fff5d84b':'#ff12004a')}}
c.globalCompositeOperation='source-over'
for(let puff of mist.pool)if(puff.life>0){
 let p=puff.position;c.globalAlpha=puff.alpha*.56
 spot(p.x,p.y,p.z,puff.radius*.5,puff.shade||'#d7e1ef')}
if(sprayCloud.visible){
 c.globalAlpha=.78;c.fillStyle='#e2edfa'
 for(let i=0;i<grainPos.length;i+=6)if(grainPos[i+1]>0){
  let [u,v,q]=proj(temp.fromArray(grainPos,i).applyMatrix4(mat))
  if(q>0&&q<1&&u>=0&&u<W&&v>=0&&v<H&&q>depth[(v|0)*W+(u|0)])c.fillRect(u,v,1.7,1.7)
 }
}
c.globalAlpha=1;c.fillStyle=climate.day.value>.1?'rgba(234,245,255,'+(.25*climate.day.value)+')':'rgba(0,7,24,'+(.42*climate.night.value)+')';c.fillRect(0,0,W,H);c.fillStyle='#fffd'
let prevLit=-1
for(let i=0;i<numSnow*3;i+=3){
 temp.fromArray(flakes,i).applyMatrix4(mat)
 const q=-1/temp.z,a=W/2+temp.x*f*q,b=H/2-temp.y*f*q;if(q>0&&a>=0&&b>=0&&a<W&&b<H&&q>depth[(b|0)*W+(a|0)]){
 const dx=flakes[i]-x,dz=flakes[i+2]-z,fy=flakes[i+1],reach=dx*fx+dz*fz
 if(abs(flakes[i])<10.85&&abs(flakes[i+2]-129)<5.5&&fy<4.7)continue
 const lit=reach>2.42&&reach<13+12*beam&&fy<.92+reach*(.07+.115*beam)&&abs(dx*fz-dz*fx)<.6+.26*reach
 if(prevLit!==lit){c.fillStyle=lit?'#fffbdc':'#d8e6ffac';prevLit=lit}
 let r=(lit?.99+.57*beam:.594)+flakeType[i/3]*.71
 c.fillRect(a,b,r,r*(1.16+speed*.029))}}}
}
return {domElement:el,setSize:size,setPixelRatio(){},render,pending,launchFloor,updateSnow:terrain?.update}
}
