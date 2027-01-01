import {winterModels} from './winterModels.js'
import {winterBody,winterWheel} from './winterBody.js'
import {modelY} from './modelY.js'
import {coldSky,glWheelCover} from './glasslite.js'
import {coachLight,preparePanes} from './coachlight.js'
import {carShade,casterMesh} from './occlusion.js'
import {surroundView} from './nearby.js'
import {pressSeams} from './seams.js'
import {finishSkin} from './skin.js'
import {pressedGlass} from './lampglass.js'
import {lacquer,setPigment,trimFinish,glazing,roofEdge,updatePatina} from './lacquer.js'
import {makeLampRig,rearLens} from './lamps.js'
import {finishRegistration} from './registration.js'
import {cabin,seatDriver,ninetiesCabin} from './cabin.js'
import {winterTyre,softwareTyre,sidewallBand} from './tyres.js'
import {windSheets} from './spindrift.js'
import {vergeDetail} from './verge.js'
import {createTrials,trials} from './contests.js'
import {sprayedLines,springPoles} from './courses.js'
import {scoreboard} from './scoreboard.js'
import {createFeats,FIRST} from './feats.js'
import {openAlbum} from './album.js'
import {createSnowmen,blotsFor} from './snowmen.js'
import {createBlots} from './blots.js'
import {rearStickers} from './decals.js'
import {lastTree} from './spruce.js'
import {createFilm,deepColour} from './film.js'
import {createDaylight} from './daylight.js'
import {CAST,yardLight} from './yardlight.js'
import {makeTerrain,planTextures} from './terrain.js'
import {snowTextures} from './snowtex.js'
import {lampField,mixSurfaces,snowfield} from './snowfield.js'
import {wheelTracks} from './tracks.js'
import {slush,wheelPatina} from './coachfinish.js'
import {previousTraffic} from './snowfinish.js'
import {bonnet} from './nose.js'
import {bumpers} from './bumpers.js'
import {doorFurniture,windowChannel,estateStrips,fillerDoor} from './coachdetails.js'
import {estateGlass,estatePressing,roofRails,blendPosts} from './estate.js'
import {gateLine} from './corners.js'
import {tailAssembly} from './tail.js'
import {createAir} from './air.js'
import {createAbove,makeGrains,landing} from './grains.js'
import {makeSnowfall} from './snowfall.js'
import {iceDust} from './icedust.js'
import {createCockpit} from './cockpit.js'
import {testDrive} from './testdrive.js'
import {createEyes} from './eyes.js'
import {track,tracks,skogen,atLake,atDepot,folkrace,vidd,moved,go as travel} from './bana.js'
import {createHeat} from './rivals.js'
import {sunbeams} from './sunbeams.js'
import {letGo,leave,lost,watchOver} from './release.js'
import {startNumbers} from './numbers.js'
import {visitors,finish as finishLine} from './forestplan.js'
import {terrainPool,composite} from './terrain-pool.js'
import {makeRaster} from './raster.js'
import {softwareFloor,siteChart} from './software.js'
import {prepareWorld,staticScenery} from './visibility.js'
import {variants,calibrate,halfTrack,stripRise,archLift,wingSection,wheelHousings} from './coachwork.js'
import {chase} from './optics.js'
import {parkFleet,MIRROR} from './fleet.js'
import {cast} from './wild.js'
import {surprises,createHunt} from './surprises.js'
import {openGarage,factoryPaint} from './garage.js'
import {fingers,thumbsticks} from './thumbsticks.js'
import {createGamepadInput,navigatePanel} from './gamepad.js'
import {createStage} from './stage.js'
import {createMusic} from './music.js'
import {createMenu,trimLabel} from './menu.js'
import {DriveFeedback} from './haptics.js'
import {survey,lines,woods,shore,obstacles as siteObstacles,extras,heaps,masts,lampSites,zones,station,wreck as stranded,rise,upon} from './site.js'
import {lakeFleet} from './lakeside.js'
import {lakeMap} from './minimap.js'
import {groundMesh} from './groundmesh.js'
import {buildWorld} from './scenery.js'
import {reserveScenery} from './reserve.js'
import {reserveLake} from './lakereserve.js'
import {createFront} from './front.js'
import {createNinetiesOptics} from './optics90.js'
import {cluster,odometers} from './dials.js'
import {classicSpecs,allModels as models,modelName} from './classics.js'
import {pv544} from './pv544.js'
import {series140} from './series140.js'
import {nineties,alloyWheel} from './nineties.js'
import {series940} from './series940.js'
import {series850} from './series850.js'
import {classicTrim,classicWheel} from './classicTrim.js'
import {trimsOf,charged,DIESEL,specification} from './specifications.js'
import {fitTyres} from './tyreChoice.js'
import {Chassis,pedalRate} from './chassis.js'
import {createCrash,formOf,crumpled,heft,bankContact,drivingClock} from './crash.js'
import {createBreakables} from './breakables.js'
import {createRuin,treeGives} from './ruin.js'
import {createDrifts} from './drifts.js'
import {createShards} from './shards.js'
import {caliper,engineRoom,innerLid} from './engineroom.js'
import {createSparks} from './sparks.js'
import {createDamage,keepMirrors,looseLenses,looseTrim,bonnetOf} from './damage.js'
import {free,watch} from './sightline.js'
import {Driveline,opening} from './driveline.js'
import {makeFlash} from './afterfire.js'
import {Soot,sootMarks} from './soot.js'
import {createMotor,preloadMotor} from './motor.js'
import {createAround} from './around.js'
import {surroundings} from './road-audio.js'
import {badgeGeometry,makeMedallion} from './badges.js'
import {makeSnowpack} from './winter.js'
import {createFooting} from './footing.js'
import {makePowder,makeMist,makeCrumbs,throwsChips} from './powder.js'
import {outlines} from './lettering.js'
import {RoundedBoxGeometry} from './rounded.js'
import {mergeGeometries} from './geometry.js'
import {makePace} from './pace.js'
import * as T from './three.module.js'
// Let the curtain start to move before everything is built in one go.
await globalThis.curtain?.building()
const $=id=>document.getElementById(id),R=renderer(),scene=new T.Scene,cam=new T.PerspectiveCamera(54,1,.16,vidd?4200:900),V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max,atan2,hypot}=Math,cl=(a,b,c)=>max(b,min(c,a)),mix=(a,b,t)=>a+(b-a)*t
// The plain renderer keeps a whole place in one map, and Roxen is too large for
// that. Such a phone gets the smaller lake.
if(vidd&&!R.isWebGLRenderer)travel('ammern')
document.body.prepend(R.domElement)
const isTouch=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches
const rig=chase()
const launchOptions=new URLSearchParams(globalThis.location?.search||'')
const testing=launchOptions.get('test')==='30'
const fixedScale=testing||launchOptions.get('quality')==='full'
// Fewer points in the picture on a phone where the game has been shut down.
const lean=isTouch?watchOver():0
// The screen has more points than the world is drawn with. The last pass draws it
// up to size, see enlarged() in film.js, so what is laid on top of the picture
// is always sharp, and a phone that gets warm can do with fewer points without
// the screen being set up anew.
const sizes={screen:0,world:0}
function resize(){
 const most=n=>Math.sqrt(n/(innerWidth*innerHeight)),finest=(ratio,points)=>min(devicePixelRatio,ratio,most(points))
 if(isTouch&&R.isWebGLRenderer){sizes.screen=finest(2,[1900000,1300000,900000][lean]);sizes.world=min(sizes.screen,finest(1.8,[1790000,1240000,860000][lean])*.92)}
 else sizes.screen=sizes.world=finest(1.8,isTouch?[1790000,1240000,860000][lean]:2950000)
 R.setPixelRatio(sizes.screen);R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:51;cam.updateProjectionMatrix()
}
// Every place keeps what this device could manage there the last time.
const PACE='brestall-takt-'+track,pace=makePace(testing?{}:{saved:(()=>{try{return JSON.parse(localStorage.getItem(PACE))}catch{return null}})(),
 keep:levels=>{try{localStorage.setItem(PACE,JSON.stringify(levels))}catch{}}})
const quality=()=>fixedScale?1:pace.level,worldShare=()=>sizes.world*quality()/sizes.screen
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
let t=loader.load('./art/'+name+'.webp',a=>{
if(!R.isWebGLRenderer&&key){
let C=document.createElement('canvas');C.width=1024;C.height=key==='sky'?512:1024
let ctx=C.getContext('2d');ctx.drawImage(a.image,0,0,C.width,C.height)
pixels[key]=ctx.getImageData(0,0,C.width,C.height).data
if(key==='sky')coldSky(pixels[key])}
})
t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=isTouch?4:key==='sky'?2:8;return t}
let clouds=surface('dusk','sky'),snowMap=surface('snow_01_Diffuse','snow'),roadMap=surface('asphalt_02_Diffuse','road'),iceMap=surface('Ice003_1K-JPG_Color','ice')
const firn=R.isWebGLRenderer?loader.load('./art/firn.webp'):null
if(firn){firn.wrapS=firn.wrapT=T.RepeatWrapping;firn.anisotropy=isTouch?2:4}
const climate={day:{value:0},night:{value:0},storm:{value:0},horizon:{value:new V(.34,.45,.61)},raySun:{value:new V(-1,.03,-.39)},cloudCover:{value:.56}}
const daylight=R.isWebGLRenderer?createDaylight({R,scene,climate,clouds,coarse:isTouch}):null
const sky=daylight?.sky??group(scene)
let lastReflection=-1,idle=false;const taken=new V,carried={value:new T.Vector2}
let previousEye=new V(),previousView=new T.Quaternion()
// The mirror picture needs smaller copies of itself in every frame. Phones can
// make those on the GPU for half floats, but not always for the packed format.
let mirrored=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(640,384,{...R.isWebGLRenderer?deepColour(R,false):{},generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),mirrorView=new T.Matrix4(),reflectAim=new V
function reflect(){
let w=Math.min(isTouch?514:850,Math.round(innerWidth*.54*max(.7,quality())))
const height=Math.round(w/cam.aspect)
const now=performance.now(),stable=previousEye.distanceToSquared(cam.position)<.045&&previousView.angleTo(cam.quaternion)<.024
if(isTouch&&lastReflection>=0&&target.width===w&&target.height===height){
 // On a phone the picture is taken every other time. Whatever stands still is
 // looked up where it was, and the car's own image is carried along with it.
 if(stable&&now-lastReflection<(playing?31:46)||(idle=!idle)){carried.value.set(x-taken.x,z-taken.z);return false}
}
idle=false;carried.value.set(0,0);taken.set(x,0,z)
lastReflection=now;previousEye.copy(cam.position);previousView.copy(cam.quaternion)
target.setSize(w,height)
mirrored.copy(cam);mirrored.far=vidd?900:atLake?430:130;mirrored.updateProjectionMatrix();mirrored.layers.set(0);mirrored.layers.enable(MIRROR);mirrored.position.y*=-1;cam.getWorldDirection(reflectAim);reflectAim.y*=-1
mirrored.lookAt(reflectAim.add(mirrored.position));mirrored.updateMatrixWorld()
mirrorView.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
ground.visible=marks.visible=false
frontUnit.aim(mirrored,body)
R.setRenderTarget(target);R.render(scene,mirrored);R.setRenderTarget(null)
ground.visible=marks.visible=true;return true}
const hemi=new T.HemisphereLight(0xc0d8ff,0x48576c,1.21);scene.add(hemi)
let sun=new T.DirectionalLight(0xffe6ca,1.31);sun.position.set(-5,5,7);scene.add(sun)
const headlight=new T.SpotLight(0xffe6ba,0,65,.435,.74,1.6)
if(R.isWebGLRenderer)scene.add(headlight,headlight.target)
let lamp=new T.PointLight(0xffb073,0,64);scene.add(lamp)
const fillLamp=new T.PointLight(0xff9852,0,60)
if(R.isWebGLRenderer)scene.add(fillLamp)
let car,body,wheels,tails,choice=0,trim=0
// Compose solid parts once so each material needs only one draw per moving group.
// Vertex colour batches preserve paint differences without a draw call per part.
// Animated objects, mapped materials, the interactive cars and glass stay separate.
// Roughness and colour are sampled separately, preserving the underlying enamel tint.
function scuff(m,type){
 m.customProgramCacheKey=()=>'patina-'+type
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
   ${slush}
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

function batchSolids(parent,pickup=null,driven=false){
 if(!R.isWebGLRenderer)return
 let packs=new Map()
 parent.updateMatrixWorld(true)
 function pick(o){
  let m=o.material
  if(!o.isMesh||o.isInstancedMesh||o.userData.noBatch||!m||m.map||m.transparent||m.vertexColors||m.userData?.shared||m.side===T.BackSide||!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)return
  let type=m.isMeshBasicMaterial?'flat':m.metalness>.55?'gloss':m.metalness>.16?'satin':'matte'
  if(!packs.has(type))packs.set(type,{type,items:[]})
  packs.get(type).items.push(o)
 }
 parent.children.forEach(pick)
 for(let {type,items} of packs.values()){
  if(items.length<2)continue
  let list=[],double=false
  for(let o of items){
   let m=o.material,p=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   double=double||m.side===T.DoubleSide
   p.applyMatrix4(o.matrix)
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
    if(pickup)wheelPatina(m,pickup,firn,pickup.radius,climate.day)
    else if(driven)trimFinish(m,{climate,spray:roadMap,flecks:drops,crust:firn,...driven})
    else scuff(m,type)
    if(pickup||driven)shade.attach(m)
   }
   m.vertexColors=true;m.side=double?T.DoubleSide:T.FrontSide
   items.forEach(o=>o.removeFromParent())
   let a=mesh(parent,g,m)
   keepMirrors(a,items,list)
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
  if(g)keepMirrors(mesh(parent,g,m),objects,parts)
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
 // Thin dark lines on the paint are gaps between panels. They are made last,
 // when the skin they lie on is finished.
 if(m.userData?.joints&&r<.0049)return m.userData.joints.push(closed?[...pts,pts[0]]:pts)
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
 g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();g.userData.grid=[profiles.length,width]
 return mesh(o,g,material)
}
const std=(color,roughness=.45,metalness=.1,extras={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extras})
const rubber=std(0x101217,.78,0),mould=std(0x171820,.47,.12),alloy=std(0xa6abad,.24,.8),bright=std(0xd5d9de,.13,.86),shadowTrim=std(0x090b0f,.65,.14)
// Coloured glass over a bulb, for the lamps that are not part of the large
// clusters. The strength of the lamp is that of the emission.
function lensMat(color,lum,guide=false){
 const m=std(color,.191,.19,{emissive:color,emissiveIntensity:lum})
 return R.isWebGLRenderer?pressedGlass(m,()=>around,climate.day,guide):m
}
const unlitRed=lensMat(0xc50b12,.03)
unlitRed.userData.shared=true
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
const around=surroundView({R,coarse:isTouch}),shade=carShade({R,climate,coarse:isTouch,around})
// The windows are drawn once more into the depth of the picture. Otherwise the
// snow smoke on the far side would lie on top of the panes, cut out around the
// seats and the wires of the heated rear window.
const paneDepth=R.isWebGLRenderer?new T.MeshBasicMaterial({colorWrite:false,transparent:true,side:T.DoubleSide,fog:false}):null
// Finish for a car: lacquer on the panels, frosted glazing in the windows.
function weather(m,glass=false,body=null,old=false,wagon=false){
 if(!R.isWebGLRenderer)return m
 const place={climate,spray:roadMap,flecks:drops,crust:firn,body,old,wagon}
 if(glass)glazing(m,place)
 else lacquer(m,{...place,metallic:m.userData.metallic})
 shade.attach(m)
 return m
}
const steeringFace=R.isWebGLRenderer?new T.MeshBasicMaterial({map:loader.load('./art/r-sport.webp'),alphaTest:.5,color:0xbbbbc0}):null
if(steeringFace)steeringFace.map.colorSpace=T.SRGBColorSpace
const rearIndicators=[lensMat(0xff7108,.15),lensMat(0xff7108,.15)]
for(let m of rearIndicators){m.userData.shared=true;m.userData.road=false;m.emissive.set(0xff9215)}
const shield=canvas(384,384,makeMedallion)
const shield90=canvas(384,384,(c,w,h)=>makeMedallion(c,w,h,true))
shield90.anisotropy=4
shield.anisotropy=4
const frontUnit=createFront({mesh,box,cyl,tube,loft,rounded,glow,std,flat,bright,alloy,mould,rubber,shadowTrim,shield,badgeGeometry,R,day:climate.day,around})
const optics90=createNinetiesOptics({gpu:!!R.isWebGLRenderer,day:climate.day,powerBeam:frontUnit.powerBeam,around})
function build(model,color){
 const vintage=classicSpecs[model],modern=nineties[model],winter=winterModels[model],direct=winter||vintage||modern,spec=direct||variants[model]
 const wagon=model%10===5,old=model<500||model===544,ax=spec.base*.5
 let car=group(scene),body=group(car),wheels=[],tails=[],red=lensMat(0xdd0a05,1.96,model===2026)
 const brakeChamber=lensMat(0xac0b05,.08,model===2026),backChamber=lensMat(0xe1e6e5,.054)
 for(const m of [backChamber,brakeChamber,red])m.userData.shared=true
 const stops=[],backs=[]
 if(direct)body.userData.classic=direct
 // The probe around the car holds the real surroundings, so the wing mirrors
 // show the shop, the lamps and the forest without a shader of their own.
 if(R.isWebGLRenderer){
  const wing=body.userData.wingGlass=around.attach(std(0x8198a8,.078,.907,{envMapIntensity:1.98,side:T.DoubleSide}))
  wing.userData.shared=true
 }
 body.userData.model=model
 body.userData.rear={red,brakeChamber,backChamber,stops,backs,turns:[]}
 body.userData.residue={value:new T.Vector4(.043,.043,0,0)}
 // The colour lies under the lacquer, which takes nearly all of the shine.
 let paint=weather(new T.MeshPhysicalMaterial({color,metalness:.12,roughness:.46,specularIntensity:.32,clearcoat:1,clearcoatRoughness:.055,envMapIntensity:1.5,side:T.DoubleSide}),false,body,old,wagon)
 let glass=weather(std(0x10212e,.155,.33,{transparent:true,opacity:.512,side:T.DoubleSide,envMapIntensity:1,depthWrite:false}),true,body,old,wagon)
 paint.userData.carFinish=true
 glass.forceSinglePass=true
 const sedan240=model===244
 const width=old?.884:.895,top=old?1.423:1.408
 const gap=std(0x090a0d,.38,.12,{side:T.DoubleSide}),joints=[]
 if(R.isWebGLRenderer)gap.userData.joints=joints
 let highStop
 if(direct){
  const fittings=classicTrim({T,model,body,box,rounded,gpu:R.isWebGLRenderer,mesh,canvas,std,gap,bright,mould})
  const make=winter?(model===2026?modelY:winterBody):modern?(modern.fwd?series850:series940):model===544?pv544:series140
  const lamps=winter?optics90.winter(model):modern?optics90.get(modern.fwd):{headlamp:frontUnit.round,driving:frontUnit.driving}
  make({T,model,spec,body,group,mesh,loft,tube,box,cyl,rounded,std,flat,canvas,paint,glass,sidePane:glass,
   gap,rubber,mould,alloy,bright,black,steel,gpu:!!R.isWebGLRenderer,red,brakeChamber,backChamber,
   unlitRed,lens:lensMat,wing:body.userData.wingGlass,indicators:rearIndicators,...lamps,shield:modern?shield90:shield,...fittings})
  body.userData.rear.bus={stopLamp:{value:0},reverseLamp:{value:0},signalSide:{value:0}}
  const {front,rear,brake,reverse}=body.userData.classicLights
  const stop=brake||rearLens(body,brakeChamber)||rear
  const turn=body.userData.classicLights.turn||rearLens(body,rearIndicators[1])||rear
  body.userData.rear.head=new V(...front)
  if(modern||winter)optics90.fit(body,lamps)
  frontUnit.addRound(body,front,body.userData.classicLights.high??body.userData.classicLights.aux)
  if(modern&&R.isWebGLRenderer)ninetiesCabin({body,spec,box,rounded,cyl,loft,std,dark:gap,alloy,mould})
  seatDriver({body,group,mesh,loft,tube,rounded,std,shade:R.isWebGLRenderer?shade:null,model,b:winter?.bPost??modern?.bPost??(model===544?.514:.194),dark:gap})
  if(body.userData.rs)fuse(body.userData.rs)
  for(const s of [-1,1]){
   const [x,y,z]=rear,[bx,by,bz]=stop,[u,v,w]=reverse
   body.userData.rear.turns.push(glow(body,s*turn[0],turn[1],turn[2]+.025,.39,.29,model===544?0xff2506:0xff7306,0))
   tails.push(glow(body,s*x,y,z+.016,.37,.31,0xff2605,.51))
   stops.push(glow(body,s*bx,by,bz+.022,.48,.41,0xff1708,0))
   backs.push(glow(body,s*u,v,w+.013,.31,.26,0xfff3d9,0))
  }
 }else buildLaterBody()
 // The 200 and 700 shells use pre-calibration dimensions.
 function buildLaterBody(){
 const {roofEnd:back,sillEnd:base,screen:fw,header:front,bPost:b,cPost:c,dWidth}=spec
 const roof=wagon?estatePressing(old,spec,top):null
 // Rounded, slightly crowned fenders with actual openings for the wheels.
 let zlist=[-2.32,-2.27,-2.22,-2.175,-2.16,-2.11,-1.89]
 for(let a of [-ax,ax]){
  for(let i=0;i<=30;i++)zlist.push(a-.368*cos(i*pi/30))
  if(a<0)zlist.push(-.89,-.63,-.44,-.21,0,.25,.58,.82)
 }
 zlist.push(1.94,2.134,2.178,2.195,2.241,2.29,2.324,2.337)
 const sideX=h=>wingSection(old,width,h)
 wheelHousings({body,model,spec,loft,rounded,gap,rubber,old,width})
 function panel(z,s){
  let q=abs(abs(z)-ax),low=q>.3681?.277+.075*cl((z-ax-.39)/.44,0,1):.317+Math.sqrt(max(0,.368**2-q*q))
  low+=archLift(old,q/.368)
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
   const lip=[[.358,-.021],[.36,.009],[.364,old?.02:.016],[.371,old?.022:.0175],[.395,.015],[.415,.003],[.426,-.006]]
   let rings=[]
   for(let i=0;i<=36;i++){
    let q=i*pi/36
    rings.push(lip.map(([r,off])=>{
     let h=.317+r*sin(q)+archLift(old,cos(q));return [s*(sideX(h)+off),h,a+r*cos(q)]}))
   }
   loft(body,rings,paint)
  }
  estateStrips({body,s,old,wagon,fw,b,c,ax,loft,bright,alloy,gap,mould})
  rounded(body,s*.845,.273,0,.048,.061,2*ax-.742,rubber)
  if(old){
   // Individual clipped sill plates. The stepped lower edge curves back
   // under the body. Keep the two vertical breaks on the door shut lines.
   const cuts=[-ax+.4,fw+.018,b+.005,ax-.445,ax-.4]
   for(let [a,z] of [[ax+.397,2.211],...cuts.slice(1).map((end,i)=>[cuts[i],end])]){
    const rows=[a+.003,a+.009,z-.009,z-.003].map((u,i)=>{
     const x=.874-(i===0||i===3?.008:0)
     return [[.818,.235],[x-.014,.249],[x-.004,.267],[x,.296],
      [x,.329],[x-.005,.333],[x,.337],[x,.371],[x-.006,.379],[.814,.379]].map(([w,h])=>[s*w,h,u])
    })
    loft(body,s<0?rows.reverse():rows,mould)
    rounded(body,s*.873,.333,(a+z)*.5,.004,.005,z-a-.018,gap,.001)
   }
  }else{
   // Stainless return above the dark rocker panel on the 700.
   rounded(body,s*.878,.28,0,.017,.024,2*ax-.785,mould,.006)
   rounded(body,s*.887,.292,0,.007,.006,2*ax-.796,alloy,.002)
  }
  if(R.isWebGLRenderer)for(let k of [-ax,ax]){
   const arc=Array.from({length:26},(_,j)=>{
    let a=j*pi/25,h=.317+.365*sin(a)+archLift(old,cos(a))
    return [s*(sideX(h)+(old?.018:.0095)),h,k+.365*cos(a)]})
   tube(body,arc,old?.0058:.008,old?alloy:mould)
  }

  for(let zz of [fw+.018,b,c]){
   let heights=zz===c?[.288,.388,.458,.516,.568,.618,.668,.701,.731,.749,.815,.864,.894]:[.278,.38,.53,.73,.855,.903]
   tube(body,heights.map(h=>[s*(sideX(h)+.007),h,zz+(zz===c?min(0,ax-Math.sqrt(max(.044,.447**2-max(0,h-.317)**2))-c)*cl((.73-h)/.045,0,1):.012*(.8-h))]),.0041,gap)}
  doorFurniture({body,old,s,b,c,fw,loft,box,cyl,tube,rounded,bright,rubber,mould,alloy,gap,paint,std,gpu:R.isWebGLRenderer})
  const {bLean=.051,cLean}=spec
  const sillEnd=base-(wagon?dWidth:0)
  rounded(body,s*.858,.908,(fw+sillEnd)*.5,.026,.028,sillEnd-fw,rubber)
  rounded(body,s*.86,.923,(fw+sillEnd)*.5,.017,.006,sillEnd-fw,old?bright:alloy)
  let ws=h=>.839-.224*(h-.917),frame=(lo,hi,wide,m)=>{
   let pts=[.915,.953,1.235,top].map(h=>{
    let t=(h-.915)/(top-.915),a=lo+t*(hi-lo)
    return [[s*(ws(h)+(m===paint?.019:.008)),h,a-wide/2],[s*(ws(h)+(m===paint?.023:.012)),h,a],[s*(ws(h)+(m===paint?.019:.008)),h,a+wide/2]]})
   loft(body,pts,m)}
  frame(fw,front,old?.079:.089,paint)
  frame(b,b+bLean,.116,gap)
  frame(b-.009,b+bLean-.009,old?.042:.069,old?mould:paint)
  if(wagon)frame(c,c-cLean,old?.071:.085,paint)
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
   const post=[[.932,.99],[1.069,.953],[1.225,.91],[1.378,.869]]
   loft(body,post.map(([h,z])=>[belt(h,z-.029,.002),belt(h,z-.017,.009),
    belt(h,z+.018,.01),belt(h,z+.027,.002)]),gap)
   tube(body,post.map(([h,z])=>belt(h,z+.017,.01)),.0045,alloy)
   tube(body,post.map(([h,z])=>belt(h,z-.022,.01)),.006,mould)
   tube(body,[[s*.852,.929,b+.001],[s*.814,1.12,b+.006],[s*.753,1.383,b+.047]],.005,alloy)
  }else if(!wagon){
   const profile=[[.915,1.445],[.949,1.425],[1.012,1.387],[1.252,1.242],[1.341,1.189],[1.382,1.165],[1.409,1.149]]
   loft(body,profile.map(([h,z])=>{
    const f=cl((h-.914)/(top-.914),0,1),outside=mix(base,back,f)
    return [[z-.007,.003],[z,.017],[z+.011,.024],[mix(z,outside,.71),.022],[outside+.007,.006]].map(([u,a])=>[s*(ws(h)+a),h,u])
   }),paint)
  }
  const channel=(shape,metal=false,quarter=false)=>windowChannel({body,s,loft,ws,old,quarter,gpu:R.isWebGLRenderer,rubber,bright,gap},shape,metal)
  const low=.938,high=top-(wagon?.035:.028)
  channel([[fw+.075,low,.028],[b-.059,low,.023],[b+bLean-.06,high,.026],[front+.042,high,old?.075:.046]],old)
  if(!sedan240){
   const end=wagon?c-.052:1.425,upper=wagon?c-.047-cLean:1.157
   channel([[b+.058,low,.023],[end,low,.023],[upper,high,.027],[b+bLean+.052,high,.023]],old)
   if(wagon){
    channel([[c+.054,low,old?.044:.022],[roof.sideEnd(low),low,old?.086:.028],
     [roof.sideEnd(high),high,old?.069:.031],[c+.055-cLean,high,old?.038:.021]],old,true)
   }
   // Single roll-down pane on the 245. The 745 has a fixed quarter light.
   if(!old||!wagon){
    const q0=wagon?c-.25:.964
    const q1=q0-(wagon?.006:.024)
    const points=[.936,1.027,1.33,top-.026].map(h=>{
     let u=mix(q0,q1,(h-.936)/.45)
     return [[u-.022,.009],[u-.018,.019],[u+.015,.02],[u+.021,.009]].map(([z,d])=>[s*(ws(h)+d),h,z])
    })
    loft(body,points,gap)
    if(R.isWebGLRenderer)tube(body,points.map(row=>row[1]),.004,old?alloy:mould)
   }
   if(!wagon){
    frame(c,c-.114,.063,paint)
    for(let edge of [-1,1])tube(body,[.932,1.102,1.272,1.382].map(h=>[s*(ws(h)+.023),h,c+.036*edge-(h-.925)*.237]),.007,mould)
   }
  }
  if(wagon){
   if(old){
    // Louvered extractor immediately behind the rear quarter window.
    const ventZ=2.108
    rounded(body,s*.874,.841,ventZ,.02,.071,.18,rubber,.009)
    rounded(body,s*.882,.841,ventZ,.006,.064,.173,gap,.003)
    for(let i=-6;i<=6;i++){
     rounded(body,s*.886,.841,ventZ+.012*i,.009,.061,.0044,0x494848,.001).rotation.y=s*.23
    }
   }else{
    // Telescoping whip and its angled foot on the left D-pillar.
    if(s<0&&R.isWebGLRenderer){
     const y=1.332,u=-ws(y)-.009,z=roof.sideEnd(y)+.062
     cyl(body,u,y,z,.027,.039,rubber,16).rotation.z=pi/2
     cyl(body,u-.021,y,z,.019,.012,alloy,16).rotation.z=pi/2
     rounded(body,u-.029,y+.009,z,.027,.044,.026,mould,.01)
     const mast=t=>[u-.032+.02*t,y+.014+t*.323,z+.054*t]
     tube(body,[mast(0),mast(.12)],.009,mould)
     tube(body,[mast(.1),mast(.52)],.0046,alloy)
     tube(body,[mast(.52),mast(1)],.0032,bright)
     rounded(body,...mast(1),.012,.018,.012,mould,.005)
    }
   }
  }
  if(s===(old?1:-1))fillerDoor({body,s,old,wagon,loft,paint,gap})

  const along=wagon?[0,.13,.29,.45,.57,.72,.8,.85,.89,.93,.97,1]:[0,.13,.29,.45,.57,.72,.88,1]
  let sides=[0,.09,.31,.52,.71,.85,1].map(t=>along.map(u=>{
   let h=mix(.916,top,t)
   return [s*(ws(h)+.005*sin(t*pi)+.004*sin(u*pi*3.13)),h,mix(mix(fw,front,t),wagon?roof.sideEnd(h)+.004:mix(base,back,t),u)]}))
  loft(body,sides,glass)
  tube(body,[[s*.838,.909,fw],[s*.789,1.144,mix(fw,front,.47)],[s*.724,top,front]],.019,old?bright:paint)
  if(sedan240){
   tube(body,[[s*.845,.912,base+.008],[s*.821,1.031,base-.093],
    [s*.772,1.26,back+.136],[s*.745,1.393,back+.025],[s*.741,1.413,back-.005]],.013,paint)
  }else if(!wagon&&!R.isWebGLRenderer)tube(body,[[s*.722,top,back],[s*.837,.91,base]],.022,paint)
  tube(body,[[s*.852,.935,fw+.04],[s*.852,.935,base-(wagon?dWidth+.026:.12)]],.0036,bright)
 }
 // Shaped glass, rubber gaskets, rear demister, hood & roof pressings.
 let samples=wagon?roof.samples:[-1,-.974,-.905,-.73,-.47,-.25,0,.25,.47,.73,.905,.974,1]
 const headers=[]
 let joins
 if(wagon)({pos:highStop,joins}=estateGlass({body,old,roof,back,loft,tube,box,cyl,rounded,paint,mould,rubber,bright,glass,gap,alloy,gpu:R.isWebGLRenderer}))
 for(let rear of wagon?[false]:[false,true]){
  let s=rear?1:-1,start=rear?base:fw,stop=rear?back:front
  // Rounded front and saloon rear screens with painted returns.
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
  loft(body,cuts.map(t=>samples.map(k=>screen(t,k))),glass)
  if(rear){
   const t=sedan240?.173:.204
   highStop=screen(t,0,R.isWebGLRenderer?-.018:.009)
   const [x,y,z]=highStop
   rounded(body,x,y-.009,z-.048,.249,.075,.09,rubber,.018)
   rounded(body,x,y-.055,z-.069,.282,.041,.139,mould,.014)
  }
  for(let k of [-1,1]){
   let edges=[-.016,...cuts,1.022].map(t=>{let [x,y,z]=screen(t,k),outer=(.848-.108*t)*k
    return [[x,y,z],[mix(x,outer,.68),y,z+s*.009],[outer,y,mix(start,stop,t)+s*.014]]})
   loft(body,edges,paint)
   // Metal between the rear pillar and the backlight. The side glass used to
   // show through as a small triangle below the gutter.
   if(rear&&!sedan240&&R.isWebGLRenderer)loft(body,[0,.2,.4,.6,.75,.88,.97,1.035].map(t=>{
    const h=mix(.914,top,t),edge=.839-.224*(h-.917),z=mix(base,back,min(1,t))
    const b=[k*(.838-.108*t),h,mix(start,stop,t)+s*.0175]
    return [[k*(edge+.011),h,z-.03],[k*(edge+.0165),h,z-.012],[k*(edge+.0155),h,z+.004],[k*(edge+.007),h,z+.0155],[mix(k*(edge+.007),b[0],.6),h,mix(z+.0155,b[2],.6)+.002],b]
   }),paint)
   tube(body,cuts.map(t=>screen(t,k,.005)),rear?.013:.015,rubber)
   if(old)tube(body,cuts.map(t=>screen(t,k,.018)),sedanScreen?.0068:.0052,bright)
  }
  for(let t of [lo,hi]){
   const border=t===lo?-.018:1
   const surround=[0,.28,.75,1].map(f=>samples.map(k=>{
    let [x,y,z]=screen(t,k),q=mix(t,border+(t===hi?.021*(1-k*k):0),f)
    const lip=t===hi?.014-.006*k*k:.014-.017*k*k
    return [mix(x,k*(.843-.112*q),f),mix(.914,top,q),z+(q-t)*(stop-start)+s*f*lip]
   }))
   loft(body,surround,paint)
   if(t===hi)headers.push(surround[3])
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
 let roofSkin,rail
 if(sedan240){
  // The roof is slightly crowned front to back. Roll off the rear
  // corners and drop the gutters toward the C pillars.
  let arch=[[front-.004,1.451,1.425],[front+.012,1.468,1.427],[front+.05,1.481,1.429],
   [front+.135,1.489,1.432],[.21,1.498,1.435],[.505,1.498,1.434],[.752,1.494,1.427],
   [.918,1.486,1.417],[1.015,1.478,1.412],[1.081,1.47,1.425],
   [1.121,1.461,1.424],[1.145,1.452,1.423],[1.159,1.442,1.422]]
  let crown=(z,y,hem,k)=>{
   const sweep=cl((z-.98)/.2,0,1)*.044-.06*max(0,1-(z-front+.004)/.29)**2
   return [k*.75,y-(y-hem)*(.54*k*k+.46*k**14),z+sweep*(1-k*k)]
  }
  roofSkin=arch.map(([z,y,hem])=>samples.map(k=>crown(z,y,hem,k)))
  rail=roofSkin.slice(0,-2).map(row=>row.at(-1))
 }else if(wagon){
  roofSkin=roof.skin
  rail=[...roof.rail.slice(0,-6),roof.rail.at(-1)]
 }else{
  // 744: short, almost level roof with a folded edge, dropping into
  // the rear window at a much sharper angle than on the 244.
  const arch=[[front-.004,.043,.001],[front+.01,.03,.003],
   [front+.046,.016,.005],[front+.13,.008,.01],[.12,.002,.013],
   [.39,0,.014],[.67,.0006,.014],[.92,.003,.012],
   [back-.134,.008,.008],[back-.062,.016,.005],[back-.029,.029,.003],[back-.008,.048,.001]]
  roofSkin=arch.map(([z,bend,hem])=>samples.map(k=>{
   const crown=spec.stockRoof-bend
   const sweep=-.062*max(0,1-(z-front+.004)/.31)**2+.042*cl((z-back+.2)/.192,0,1)**2
   return [.746*k,crown-(crown-top-hem)*(.55*k*k+.45*k**16),z+sweep*(1-k*k)]
  }))
  rail=roofSkin.map(row=>row.at(-1))
 }
 roofRails({body,rail,old,fw,front,top,loft,tube,paint,mould,bright,alloy})
 // Roll the actual roof sheet down onto the screen surround. The
 // transition shares vertices and normals with the crown on both ends.
 for(const [i,to] of headers.entries()){
  const edge=i?roofSkin.at(-1):roofSkin[0]
  const transition=[.5,1].map(f=>edge.map(([x,y,z],j)=>
   [mix(x,to[j][0],f),mix(y,to[j][1],f*f),mix(z,to[j][2],f*(2-f))]))
  if(i)roofSkin.push(...transition)
  else roofSkin.unshift(...transition.reverse())
 }
 // Wind the roof outwards so the local paint normal faces the sky.
 const pressing=loft(body,roofSkin.slice().reverse(),paint)
 if(wagon)blendPosts(pressing,roof,joins)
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
 rounded(body,0,.493,2.321,1.506,.04,.063,paint,.009);rounded(body,0,.506,-2.334,1.572,.053,.079,paint,.009)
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
    y-.031*crown,z-.009*crown*(x/.742)**2]
  })
  const ph=old?.724:.708,well=(w,h,r,z)=>shell(ph,z,w,h,r)
  // Two sets of draw radii: the early upright plate panel and the wider,
  // soft-cornered recess of the 700. Return the lip underneath the lamps.
  const stations=old?
   [[.394,.138,.059,2.376],[.376,.124,.051,2.376],[.363,.112,.046,2.373],
    [.356,.106,.042,2.367],[.341,.097,.038,2.336],[.328,.092,.03,2.325],[.31,.089,.023,2.324]]:
   [[.419,.152,.069,2.377],[.397,.137,.057,2.376],[.386,.129,.054,2.373],
    [.377,.119,.052,2.367],[.361,.103,.045,2.338],[.35,.098,.039,2.328],[.33,.092,.032,2.327]]
  loft(body,[shell(.708,2.3,W+.023,.223,.041),shell(.708,2.345,W+.009,.222,.042),
   shell(.708,2.365,W,.218,.038),shell(.708,2.371,W-.014,.211,.044),shell(.708,2.374,W-.054,.202,.046),
   shell(.711,2.377,.484,.178,.072),...stations.map(v=>well(...v)),
   well(.222,.074,.016,2.322),well(.002,.002,.001,2.321)],paint)
  // Lower fold, upper break line and gasket at the base of the screen.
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
 let ph=wagon?(old?.724:.709):old?.626:.644,pz=wagon?(old?2.334:2.336):old?2.319:2.358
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
  const y=ph+(sedan240?.091:wagon?(old?.085:.091):.078)
  const z=wagon?2.366:pz+(sedan240?.044:.018)
  rounded(body,s*.125,y,z,.075,.015,.025,black,.004)
  box(body,s*.125,y-.007,z+.012,.063,.005,.009,flat(0xffefb7))}
 if(wagon){
  const y=old?.579:.823
  if(old){
   // Black pad under a separate chrome pull with a right-hand barrel.
   rounded(body,0,y-.008,2.382,.37,.047,.021,rubber,.007)
   rounded(body,0,y+.004,2.411,.36,.027,.032,bright,.009,2)
   rounded(body,0,y+.012,2.426,.347,.005,.004,alloy,.002)
   if(R.isWebGLRenderer)for(const d of [-1,1]){
    box(body,d*.058,y-.01,2.426,.004,.013,.005,rubber)
    cyl(body,d*.168,y+.004,2.43,.004,.004,alloy,8).rotation.x=.5*pi
   }
   for(let q of [-1,1])rounded(body,q*.168,y+.004,2.403,.027,.03,.053,bright,.01)
   rounded(body,0,y-.02,2.402,.097,.026,.022,mould,.006)
  }else{
   // Die-cast end caps, recessed centre and the two down-facing lamps.
   rounded(body,0,y,2.387,.451,.055,.039,rubber,.009)
   rounded(body,0,y,2.405,.432,.048,.029,alloy,.008)
   rounded(body,0,y+.001,2.413,.268,.044,.024,mould,.008)
   rounded(body,0,y+.021,2.417,.433,.004,.005,bright,.001)
   rounded(body,0,.509,2.376,1.401,.013,.024,rubber,.005)
   for(let q of [-1,1]){
    rounded(body,q*.172,y,2.421,.078,.036,.009,bright,.004)
    box(body,q*.162,y-.027,2.4,.06,.004,.021,flat(0xffe8b3))
   }
  }
  const lock=old?.224:.111,depth=old?2.381:2.429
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
 let hy=wagon?(old?.584:.603):old?.837:.838,hz=wagon?2.38:2.367
 if(R.isWebGLRenderer){
  let chrome=std(wagon?0xb7bdc3:0xecefe9,.197,wagon?.78:.54,{emissive:0xafa998,emissiveIntensity:wagon?.105:.31})
  for(const [stamp,x] of [['VOLVO',wagon?(old?-.538:-.583):-.606],[old?'240 GL':'740 GLE',wagon?(old?.539:.565):.61]]){
   const geo=badgeGeometry(stamp,stamp==='VOLVO'?(wagon?.239:.242):.246,stamp==='VOLVO'?.038:.035)
   const stamped=mesh(body,geo,chrome,x,hy,hz+.0025)
   const shadow=mesh(body,geo.clone(),gap,x,hy-(wagon?.0039:.0027),hz-.0009)
   shadow.scale.set(1.015,wagon?1.24:1.126,1)
  }
  if(old){
   // The diesel says so on the boot lid.
   const geo=badgeGeometry('D6',.074,.035),at=(wagon?.539:.61)-.208
   body.userData.diesel=[mesh(body,geo,chrome,at,hy,hz+.0025),mesh(body,geo.clone(),gap,at,hy-(wagon?.0039:.0027),hz-.0009)]
   for(const o of body.userData.diesel){o.userData.noBatch=true;o.visible=false}
  }
 }else{
 label(body,-.49,hy,hz,.336,.087,'VOLVO','#f6f5f0')
 label(body,.485,hy,hz,.295,.084,old?'240 GL':'740 GLE','#eee5d9')}
 tailAssembly({body,loft,mesh,deckEdge,indicators:rearIndicators,old,wagon,day:climate.day,gpu:!!R.isWebGLRenderer,around,paint,gap,rubber,mould,alloy,bright,red,brakeChamber,backChamber,unlitRed,glow,tails,stops,backs})
 const flapAngle=wagon?(old?-.347:-.246):-.113
 const flapY=wagon?(old?.274:.253):.221,flapZ=ax+(wagon?.399:.387)
 for(let s of [-1,1]){
  const cx=s*halfTrack(spec,1)*1.046
  rounded(body,cx,flapY,flapZ,.218,.268,.022,rubber).rotation.x=flapAngle
  if(wagon&&R.isWebGLRenderer){
   if(old)rounded(body,s*.75,.227,-ax+.395,.188,.186,.018,rubber,.006).rotation.x=-.41
   // Ribbed bottom edge, captive washers and a mounting strap.
   const flap=(v,d)=>[flapY+v*cos(flapAngle)-d*sin(flapAngle),flapZ+v*sin(flapAngle)+d*cos(flapAngle)]
   for(const v of [-.118,-.108,.066])box(body,cx,...flap(v,.011),.196,.004,.005,mould).rotation.x=flapAngle
   for(const sign of [-1,1])cyl(body,cx+.072*sign,...flap(.064,.014),.006,.005,alloy,8).rotation.x=pi*.5+flapAngle
  }
 }
 frontUnit.fit(body,model,paint,fw)
 rounded(body,0,.378,old?-2.488:-2.478,.543,.124,.018,shadowTrim,.006)
 let frontPlate=mesh(body,new T.PlaneGeometry(.52,.111),new T.MeshStandardMaterial({map:plate,roughness:.41,metalness:.132,emissiveMap:plate,emissive:0xfff6df,emissiveIntensity:.59}),0,.378,old?-2.499:-2.489);frontPlate.rotation.y=pi
 if((old||wagon)&&R.isWebGLRenderer){
  let mat=new T.MeshStandardMaterial({map:canvas(512,92,(c,w,h)=>{
   c.fillStyle='#11151c';c.fillRect(0,0,w,h);c.fillStyle='#c9c8b7';c.font='bold 74px Georgia';c.textAlign='center';c.fillText('V O L V O',256,73,468)
  }),roughness:.72})
  for(const s of [-1,1])mesh(body,new T.PlaneGeometry(.171,.034),mat,s*halfTrack(spec,1)*1.046,
   wagon?flapY-.081*cos(flapAngle)-.012*sin(flapAngle):.129,
   wagon?flapZ-.081*sin(flapAngle)+.012*cos(flapAngle):ax+.409).rotation.x=flapAngle
 }
 // Exhaust bore, silencer, towbar, knee joint and polished ball.
 let pipeSide=old?-1:1,tipX=pipeSide*(wagon?(old?.717:.673):old?.623:.612)
 const radius=wagon?(old?.0285:.031):old?.0265:.0285
 if(wagon){
  // The silencer is tucked crosswise under the load floor. The axle,
  // driveshaft and pressed sill seams show below the doors in profile.
  rounded(body,pipeSide*.319,.274,1.988,.516,.117,.336,mould,.052)
  if(R.isWebGLRenderer){
   for(const s of [-1,1]){
    rounded(body,s*.565,.229,.16,.083,.086,2*ax-.424,rubber,.014)
    rounded(body,s*.79,.245,0,.018,.046,2*ax-.753,mould,.006)
    if(old){
     rounded(body,s*.87,.322,0,.016,.009,2*ax-.766,alloy,.003)
     // Rolled return between the mud flap and the bumper end.
     const lower=[[1.719,.214],[1.784,.203],[1.973,.21],[2.133,.239],[2.27,.284],[2.352,.331]]
     const skirt=lower.map(([z,h])=>[[s*.852,.344,z],[s*.843,h+.031,z],
      [s*.832,h+.008,z],[s*.802,h,z],[s*.642,h+.009,z]])
     loft(body,s>0?skirt.reverse():skirt,mould)
    }
    tube(body,[[s*.573,.215,.726],[s*.548,.2,.961],[s*.545,.27,ax]],.026,rubber)
   }
   cyl(body,0,.287,ax,.051,1.344,mould,14).rotation.z=pi/2
   rounded(body,0,.27,ax,.267,.239,.293,rubber,.083)
   tube(body,[[0,.221,-.93],[0,.225,.46],[0,.27,ax]],.041,rubber)
   tube(body,[[pipeSide*.257,.218,-1],[pipeSide*.256,.212,.97],[pipeSide*.293,.319,ax],[pipeSide*.312,.241,1.93]],.028,mould)
  }
 }else rounded(body,pipeSide*.389,.218,1.96,.513,.152,.429,mould,.044)
 // Follow the crosswise bend beneath the valance. The rolled edge and
 // black bore share the tip tangent with the condensation emitter.
 const tipY=wagon?(old?.208:.222):old?.159:.157
 let tip=[[pipeSide*.274,.209,2.033],[pipeSide*.306,.202,2.213],[pipeSide*.369,.199,2.274],
  [tipX-pipeSide*.169,wagon?.235:.195,2.304],[tipX-pipeSide*.058,wagon?tipY+.017:.186,2.338],[tipX-pipeSide*.016,tipY+.012,2.419],[tipX,tipY,2.51]]
 tube(body,tip,radius,std(0x7d7770,.43,.58))
 tube(body,tip.slice(-3),radius+.0009,std(0x91918b,.385,.66))
 const endMatrix=new T.Quaternion().setFromUnitVectors(new V(0,0,1),new V(pipeSide*.016,-.012,.091).normalize())
 let lip=mesh(body,new T.TorusGeometry(radius,.0028,6,24),steel,tipX,tipY,2.51)
 lip.quaternion.copy(endMatrix)
 const bore=cyl(body,tipX,tipY,wagon?2.512:2.51,radius-.001,wagon?.004:.003,0x040505,22)
 bore.quaternion.copy(endMatrix);bore.rotateX(pi/2)
 body.userData.outlet=new V(tipX,tipY-.002,2.525)
 if(model!==245){
  // On the 745 the plug lives on the left of the raised swan neck.
  const side=wagon?-1:1,ball=wagon?.391:.349,plug=wagon?.275:.221
  tube(body,[[0,.221,2.254],[0,.209,2.464],[0,.241,2.538],[0,ball-(wagon?.038:.018),2.551]],wagon?.028:.037,mould)
  mesh(body,new T.SphereGeometry(wagon?.028:.033,16,10),alloy,0,ball,2.551)
  if(R.isWebGLRenderer){
   rounded(body,side*.087,plug-.005,2.417,.207,.082,.043,mould,.014)
   cyl(body,side*.146,plug,2.46,.049,.069,mould,20).rotation.x=pi/2
   cyl(body,side*.146,plug,2.499,.045,.009,black,20).rotation.x=pi/2
   rounded(body,side*.146,plug+.035,2.501,.061,.012,.017,steel,.004)
   cyl(body,0,ball-.029,2.551,wagon?.021:.026,.024,steel,16)
   if(wagon){
    cyl(body,0,ball-.054,2.551,.031,.009,alloy,16)
    box(body,-.066,plug,2.449,.015,.072,.016,0x972d19)
    for(const k of [-1,1])cyl(body,-.036,plug+.026*k,2.45,.006,.006,alloy,6).rotation.x=pi/2
   }
  }
 }

 }
 // Letter moulds sit between raised shoulders and bead protection.
 const tyreLettering=size=>canvas(512,512,c=>{
  c.translate(256,256);c.textAlign='center'
  function stamp(word,angle,step,font,r){
   c.font='900 '+font+'px Arial'
   for(let i=0;i<word.length;i++){
    c.save();c.rotate(angle+(i-(word.length-1)/2)*step)
    c.fillStyle='#030610';c.fillText(word[i],-1,-r+1)
    c.fillStyle='#45464a';c.fillText(word[i],0,-r);c.restore()
   }
  }
  stamp('NOKIAN TYRES',0,.128,25,211)
  stamp(size?size+'  •  M+S':modern?(modern.fwd?'205/50 R16  •  M+S':'195/65 R15  •  M+S'):model===544?'5.90–15  •  M+S':vintage?'165 SR15  •  M+S':old?(wagon?'185 R14  •  M+S':'185/70 R14  •  M+S'):'185/65 R15  •  M+S',pi,.082,17,216)
  for(let k of [-1,1])for(let i=-5;i<=5;i++){
   c.save();c.rotate(k*pi*.5+.068*i);c.fillStyle=i%2?'#333741':'#1c1c21';c.fillRect(-2,-236,4,19);c.restore()
  }
 })
 const sidewall=R.isWebGLRenderer?std(0xffffff,.82,.024,{map:tyreLettering(winter?.size),transparent:true,depthWrite:false,alphaTest:.1}):null
 const rearWall=model===2026&&sidewall?sidewall.clone():sidewall
 // Sidewalls, bead, stamped steel rim, valve and five lugs.
 // Narrow vent slots run around a smooth, slightly domed GL cover.
 // The 745 keeps its exposed winter steels and separate five-bolt centre.
 const glCap=model===245?(R.isWebGLRenderer?new T.MeshStandardMaterial({
  map:canvas(256,256,(c,w,h)=>{
   c.clearRect(0,0,w,h)
   c.strokeStyle='#5e6061';c.lineWidth=7
   c.beginPath();c.arc(119,134,85,0,2*pi);c.stroke()
   c.beginPath();c.moveTo(179,74);c.lineTo(211,42);c.lineTo(211,65)
   c.moveTo(211,42);c.lineTo(188,42);c.stroke()
   c.fillStyle='#b9bbbc';c.fillRect(0,103,w,55)
   c.fillStyle='#1a1e21';c.font='900 48px Georgia, serif';c.textAlign='center'
   c.fillText('VOLVO',w/2,147,229)
  }),alphaTest:.5,roughness:.43,metalness:.27}):new T.MeshBasicMaterial({map:glWheelCover(canvas)})):null
 // The painted PV rims follow the selected colour, with a satin finish.
 const coat=model===544?std(color,.43,.21,{side:T.DoubleSide,envMapIntensity:1.04}):null
 if(coat){coat.color=paint.color;coat.userData.shared=true}
 const tyreShape=R.isWebGLRenderer?winterTyre(+isTouch):softwareTyre(),band=sidewall?sidewallBand():null
 for(let s of [-1,1])for(let z of [-ax,ax]){
  let pivot=group(car,s*halfTrack(spec,z),spec.rolling,z),wheel=group(pivot)
  wheel.scale.set(winter||modern ? spec.tyre/.2234 : vintage ? .785 : old ? .896 : .932,spec.rolling/.323,spec.rolling/.323)
  const pickup={value:.058,radius:spec.rolling,hub:model===544?.123:vintage?.096:0}
  wheels.push({pivot,wheel,z,radius:spec.rolling,pickup})
  let N=R.isWebGLRenderer?(isTouch?28:40):24
  let rim=(r,d,m,q=0)=>{let a=cyl(wheel,s*q,0,0,r,d,m,N);a.rotation.z=pi/2}
  let tor=(r,d,m,q)=>{let a=mesh(wheel,new T.TorusGeometry(r,d,isTouch?4:6,N),m,s*q,0,0);a.rotation.y=pi/2}
  mesh(wheel,tyreShape,rubber).rotation.x=s*.13+z
  let stamped=model===745||model===244,classic=model===244
  if(!vintage&&!modern&&!winter){
   rim(.206,.195,alloy);rim(.194,.011,shadowTrim,.101)
   tor(.199,.008,bright,.105)
  }
  // Dished steel centre, vent slots, rim lips, lugs and separate hubcaps.
  let wheelSilver=std(0xa6aaac,.319,.5),hub=std(0xbac0bf,.27,.68)
  if(winter){
   winterWheel({T,spec,model,wheel,loft,tor,rim,bright,mould,std,mesh,cyl,s,alloy,rubber})
  }else if(vintage){
   classicWheel({model,s,wheel,loft,tor,rim,T,gpu:R.isWebGLRenderer,bright,mould,shadowTrim,std,coat})
  }else if(modern){
   alloyWheel({T,fwd:modern.fwd,s,wheel,loft,tor,rim,bright,mould,std,mesh,cyl,canvas,gpu:R.isWebGLRenderer,rear:z>0})
  }else if(glCap&&!R.isWebGLRenderer){
   mesh(wheel,new T.CircleGeometry(.196,N),glCap,s*.131,0,0).rotation.y=s*pi*.5
  }else if(glCap){
   // The radial bridges fold into the shadow behind the vents.
   const spins=20
   const skin=(profile,m,n=N)=>{
    const rows=Array.from({length:n+1},(_,j)=>{
     const a=2*pi*j/n
     return profile.map(([r,d])=>[s*d,r*sin(a),r*cos(a)])
    })
    loft(wheel,s>0?rows.reverse():rows,m)
   }
   skin([[.001,.151],[.05,.151],[.054,.151],[.06,.146],[.118,.137],[.137,.134],[.145,.131],[.147,.119]],wheelSilver)
   skin([[.179,.116],[.182,.127],[.186,.129],[.195,.128],[.199,.121],[.201,.112]],wheelSilver)
   for(let j=0;j<spins;j++){
    const a=2*pi*j/spins
    const rows=[[-.04,.113],[-.034,.13],[0,.131],[.034,.13],[.04,.113]].map(([u,d])=>
     [[.144,d],[.16,d-.001],[.184,d-.004]].map(([r,v])=>[s*v,r*sin(a+u),r*cos(a+u)]))
    loft(wheel,s>0?rows.reverse():rows,wheelSilver)
   }
   tor(.146,.0026,bright,.13);tor(.182,.0024,bright,.126);tor(.056,.0024,mould,.15)
   mesh(wheel,new T.PlaneGeometry(.099,.099),glCap,s*.153,0,0).rotation.y=s*pi*.5
  }else if(stamped){
   const enamel=classic?std(0xb7b9b5,.41,.42):std(0x747979,.47,.44)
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
   rim(.046,.025,mould,.139);rim(.038,.013,classic?alloy:steel,.15);tor(.031,.003,bright,.157)
   for(let i=0;i<5;i++){
    let a=i*2*pi/5,y=sin(a)*.07,z=cos(a)*.07
    cyl(wheel,s*.131,y,z,.017,.007,mould,10).rotation.z=pi/2
    cyl(wheel,s*.144,y,z,.011,.019,alloy,6).rotation.z=pi/2
    cyl(wheel,s*.154,y,z,.006,.003,steel,6).rotation.z=pi/2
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
  if(!vintage&&!modern&&!winter&&R.isWebGLRenderer){
   if(classic||!old){
    const x0=classic?.165:stamped?.165:.155
    let disc=mesh(wheel,new T.PlaneGeometry(.049,.049),new T.MeshBasicMaterial({map:shield,transparent:true,color:0x9ca5ab}),s*x0,0,0)
    disc.rotation.y=s*pi*.5
   }
   if(!glCap)for(let j=0;j<5;j++){
    const a=pi*.4*j
    if(stamped)box(wheel,s*.152,.069*sin(a),.069*cos(a),.006,.007,.006,0x313336).rotation.x=-a
    else cyl(wheel,s*.148,.071*sin(a),.071*cos(a),.008,.007,alloy,6).rotation.z=pi/2
   }
  }
  if(glCap)cyl(wheel,s*.126,.16,.026,.0048,.033,rubber,8).rotation.z=pi/2
  else if(!modern&&!winter)cyl(wheel,s*.112,.178,.018,.005,.029,rubber,8).rotation.z=pi/2
  if(sidewall){
   mesh(wheel,band,z>0?rearWall:sidewall).rotation.y=s*pi*.5
   box(wheel,s*.125,-.198,0,.014,.013,.052,alloy)
   box(wheel,s*.134,-.196,.006,.003,.016,.009,steel)
  }
  // The caliper hangs behind the axle at the front and ahead of it at the
  // back. It turns with the steering but not with the wheel.
  if((modern||winter&&model!==2026&&model!==1079)&&R.isWebGLRenderer)caliper({T,pivot,s,front:z<0,radius:spec.rolling*.44,mesh,iron:std(0x4e5053,.58,.5),shade})
  fuse(wheel);batchSolids(wheel,pickup)
  if(!R.isWebGLRenderer)batchFittings(wheel)
 }
 if(!direct){
  const {rs}=cabin({body,group,mesh,loft,tube,rounded,box,cyl,std,canvas,shade:R.isWebGLRenderer?shade:null,model,old,wagon,spec,top})
  fuse(rs);fuse(rs.parent)
  if(steeringFace)mesh(rs,new T.PlaneGeometry(.389,.389),steeringFace,0,0,.021)
 }
 if(highStop){
  const brakeLight=rounded(body,...highStop,wagon?.164:.198,.03,.016,brakeChamber,.005)
  body.userData.stop=brakeLight;brakeLight.userData.noBatch=true
 }
 finishRegistration({body,model,canvas,day:climate.day,night:climate.night,gpu:!!R.isWebGLRenderer})
 // Keep the solid shell for shadow and occlusion passes. It follows the same
 // calibration as the visible panels and is then stored away from the scene.
 // The shadow maps are redrawn while driving and leave out the seats.
 for(const surface of [paint,glass])finishSkin({body,paint:surface})
 const hidden=R.isWebGLRenderer?{caster:casterMesh(body),silhouette:casterMesh(body,body.children.filter(o=>o.userData.cabin))}:{}
 for(const m of Object.values(hidden))body.add(m)
 if(R.isWebGLRenderer){gap.userData.joints=null;pressSeams({body,paint,joints,mesh,cord:pts=>tube(body,pts,.003,gap)})}
 fuse(body);batchSolids(body,null,{body,old,wagon})
 if(!direct)calibrate(body,spec,T,cube)
 for(const [name,m] of Object.entries(hidden)){body.remove(m);body.userData[name]=m.geometry}
 const windows=preparePanes(body,glass,model,!R.isWebGLRenderer)
 if(paneDepth){
  const panes=windows.map(item=>item.o)
  for(const o of panes){const p=new T.Mesh(o.geometry,paneDepth);p.renderOrder=60;p.layers.set(1);o.add(p)}
  body.userData.panes=panes
 }
 if(!R.isWebGLRenderer){
  body.userData.softwareWindows=windows
  if(body.userData.driver)batchFittings(body.userData.driver)
  batchFittings(body)
 }
 if(model===2026||modern?.fwd||model===744||model===745){
  const walls=new Map()
  if(sidewall&&winter)walls.set(winter.size,sidewall.map)
  const lettering=size=>{
   if(!walls.has(size))walls.set(size,tyreLettering(size))
   return walls.get(size)
  }
  body.userData.fitWheels=tr=>{
   const setup=specification(model,tr)
   for(const w of wheels){
    const front=w.z<0,width=front?setup.width:setup.rearWidth??setup.width
    const track=front?setup.frontTrack:setup.rearTrack
    if(track)w.pivot.position.x=Math.sign(w.pivot.position.x)*track/2
    if(model===2026)w.radius=w.pickup.radius=setup.rolling
    w.wheel.scale.set(width/.2234,w.radius/.323,w.radius/.323)
    w.pivot.position.y=w.radius+(w.sink||0)
   }
   if(sidewall){
    const size=model===2026?[winter.size,'255/45 R19','255/35 R21'][tr]:
     modern?.fwd?(tr===1?'205/50 R16':'195/60 R15'):(tr===1?'195/60 R15':'185/70 R14')
    sidewall.map=lettering(size)
    if(model===2026)rearWall.map=tr===2?lettering('275/35 R21'):sidewall.map
   }
  }
 }
 body.userData.spec=spec
 return {car,body,wheels,tails,paint}
}

// Keep the initial garage footprint unchanged on phones. Each added car is
// built on its first selection and then reused on subsequent visits.
const cars=models.map((m,i)=>variants[m]?build(m,factoryPaint[i]):null)
function select(n){
 choice=(n+models.length)%models.length
 if(!cars[choice]){
  const item=cars[choice]=build(models[choice],factoryPaint[choice])
  prepareWorld(item.car,[item],sky,headlight.target,!!film)
 }
 cars.forEach((v,i)=>{if(v)v.car.visible=i===choice})
 ;({car,body,wheels,tails}=cars[choice])
 const title=modelName(models[choice])
 $('model').textContent=title
 $('model').style?.setProperty('--letters',Math.max(14,title.length+1))
 tune();reset();garage?.sync();if(garage)decorate()
}
const poles=masts.map(([x,z])=>new T.Vector2(x,z))
let size=512,data=new Uint8Array(size*size)
function noise(n,a){let v=Array.from({length:n*n},rnd);for(let i=0;i<size*size;i++){let x=i%size*n/size,y=(i>>9)*n/size,f=(u,w)=>v[(u%n)+(w%n)*n],j=x|0,k=y|0;data[i]+=a*mix(mix(f(j,k),f(j+1,k),x-j),mix(f(j,k+1),f(j+1,k+1),x-j),y-k)}}
noise(8,132);noise(20,65);noise(60,25);noise(160,16);noise(512,17)
let map=new T.DataTexture(data,size,size,T.RedFormat);map.magFilter=map.minFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
const plan=survey(),footing=createFooting((s=>()=>((s=(1664525*s+1013904223)>>>0)/4294967296))(5077),plan),pack=makeSnowpack(data,plan,footing),obstacles=[...siteObstacles(),...extras()],trees=woods(plan)
// Where the kit builds the world the signs can be knocked down, see breakables.js.
if(!daylight)for(const t of trials)for(const [x,z] of t.signs)obstacles.push([x,z,.08,.08,'post'])
for(const [x,z,,,solid] of trees)if(solid)obstacles.push([x,z,.16,.16,'tree',0])
// How much trodden snow there is on the ground, in steps of a few metres.
function trodden(x,z){
 const u=x*4,v=z*4,i=Math.floor(u),j=Math.floor(v),a=i&511,b=(i+1)&511,c=(j&511)<<9,d=((j+1)&511)<<9
 return cl((mix(mix(data[a+c],data[b+c],u-i),mix(data[a+d],data[b+d],u-i),v-j)-94)/36,0,1)
}
// The part of it that is still there once the wind has been. On Ämmern the plan
// tells where that is.
const packed=(x,z)=>atLake?plan.driven(x,z)*trodden(x,z):shore(x,z)<-.5?0:trodden(x,z)
const lyingAt=(x,z)=>cl(pack.sample(x,z)*10,0,1)
// What the wheels can throw up. There is little of it on bare asphalt and on ice.
function snow(x,z){
 // Nothing but polished ice out on the lake, where the wind has swept it.
 return max(packed(x,z)*(1-.9*min(1,1.1*footing.at(x,z)**2)),lyingAt(x,z))
}
// What the tyres have to hold on to there, see footing.js.
const hold=(x,z)=>footing.hold(x,z,packed(x,z),lyingAt(x,z))
// Compacted tyre ribbons and arcs left by traffic before the snowfall.
// The forest and lake bake their own detail in these channels. Skip both
// the 2048² canvas and its upload outside the depot.
const worn=atDepot?canvas(2048,2048,(c,w,h)=>{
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
}):null
if(worn){worn.wrapS=worn.wrapT=T.RepeatWrapping;worn.anisotropy=4;worn.colorSpace=T.NoColorSpace}

// Everything about the car that lights or shades its surroundings.
const lampRig=makeLampRig()
const uni={...lampRig.uniforms,pos:{value:new T.Vector2},dir:{value:new T.Vector2},mainBeam:frontUnit.powerBeam,flame:{value:new T.Vector4},alive:{value:new T.Vector4(1,1,1,1)},bonfire:{value:new T.Vector4(0,0,0,0)}}
const axlePoints={value:new V(.735,.73,1.385)}
const maps=daylight?planTextures(plan):null,terrain=daylight?makeTerrain(R,isTouch,maps.map,plan):null,surfaces=daylight?snowTextures(R,isTouch):null
maps?.lay(footing)
const wheelMarks=daylight?wheelTracks(R,isTouch):null,seconds={value:0}
const land=daylight?vidd?groundMesh(isTouch,9,50):groundMesh(isTouch):null,ground=land?.mesh??mesh(scene,new T.PlaneGeometry(8,8),flat(0x9fb0c8))
if(land)scene.add(ground)
ground.userData.noBatch=true
// Shade the sky only after opaque surfaces populate the depth buffer.
// Whatever hides the ground is drawn before it, since a pixel of ground is the
// most expensive one there is. The sky comes last of all that is solid.
ground.renderOrder=1;sky.renderOrder=2
function artwork(name){
 let a=loader.load('./art/'+name+'.webp');a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a}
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
// Colours and levels that the yard, the props and the snow have in common.
const glare={lampTint:{value:new V},shopTint:{value:new V},coldTint:{value:new V},eve:{value:1},fogDensity:{value:.006},yardMap:{value:null},sunMask:{value:null},lampNear:{value:1}}
const shared=daylight?{...climate,...daylight.uniforms,...uni,...glare,seconds}:null
// Without a graphics card the lake lies in flat country.
const hill=daylight?rise:()=>0
const above=(x,z)=>pack.sample(x,z)+terrain.height(x,z)+hill(x,z)
const world=daylight?buildWorld({R,scene,coarse:isTouch,climate,uniforms:shared,textures:surfaces,plan,at:above,trees,surface}):null
let fixedScenery
if(world&&atDepot){
 const rail=std(0x1d2534,.49,.5),face=new T.MeshBasicMaterial({color:0xffefc9,fog:false})
 scene.userData.depotSign=face
 letters(scene,'depot',16.65,4.52,.47,20.4,11.42,-74.2,face,rail);letters(scene,'Mantorp',15.8,3.04,.36,37.4,11.06,-74.16,face,rail)
}else if(!world){
 const backdrop=new T.Group()
 ;(atLake?reserveLake:reserveScenery)({scene:backdrop,group,mesh,box,cyl,label,canvas,std,flat,T,artwork,trees,plan})
 fixedScenery=staticScenery(backdrop)
}
// Slots in front of the shop: sixteen metres between the columns, cars nose to
// nose across the line in the middle. Some have stood there since yesterday,
// some have just been brushed off and a few have only just arrived. The dealer
// in the south has not touched his cars all week.
const bay=(column,side,row)=>[-58+16*column+side*2.6,-60.7+2.6*row,side*pi/2]
const guests=skogen?visitors:atLake?lakeFleet:[
 {at:bay(1,1,0),model:'saloon',name:'VIKA|1.8 GLi',colour:0x1f3a2c,metallic:.4,number:'BSE 85P',dirt:.75,frost:.5,snow:1,cover:'deep',askew:.03},
 {at:bay(1,-1,3),model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.4,cover:'swept',askew:-.04},
 {at:bay(2,1,1),model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.7,cover:'deep',askew:.02},
 {at:bay(2,-1,2),model:'hatch',name:'TRANA|1.4',colour:0x9a1418,number:'MTP 883',dirt:.55,frost:.45,snow:.95,cover:'deep',askew:.05},
 {at:bay(3,-1,0),model:'volt',name:'LYS|77',colour:0x24414a,metallic:.6,number:'XEL 04K',dirt:.5,frost:.12,snow:.75,askew:-.03},
 {at:bay(3,1,4),model:'cross',name:'RIMNER|4×4',colour:0x8298a8,metallic:.8,number:'ATJ 07B',dirt:.8,frost:.05,snow:.3,awake:1,cover:'thawed',askew:.04},
 {at:bay(5,-1,1),model:'rover',name:'SKARV|3.0 D',colour:0x9c8f74,number:'CRT 628',dirt:.9,frost:.5,snow:1,cover:'deep',askew:-.02},
 {at:bay(5,1,0),model:'hatch',name:'TRANA|1.6',colour:0x8e969c,metallic:1,number:'LWX 24R',dirt:.7,frost:.4,snow:.4,cover:'swept',askew:-.05},
 {at:bay(7,-1,1),model:'estate',name:'FALKA|D4',colour:0x14171b,metallic:.6,number:'BRG 16U',dirt:.6,frost:.55,snow:1,cover:'deep',askew:.03},
 {at:[165.2,70.6,pi],model:'saloon',name:'VIKA|1.6 GL',colour:0x561a20,metallic:.5,number:'KDL 516',dirt:.95,frost:.05,snow:.7},
 // The furniture shop by Runvägen.
 {at:[-98.4,-92.6,pi/2],model:'cross',name:'RIMNER|2.0',colour:0x5b1f1c,metallic:.7,number:'FSN 330',dirt:.6,frost:.6,snow:.9,cover:'deep',askew:.04},
 {at:[-98.2,-49.4,pi/2],model:'estate',name:'FALKA|1.8',colour:0xb9bfc3,metallic:1,number:'HUG 72E',dirt:.8,frost:.5,snow:.7,cover:'swept',askew:-.05},
 // Somebody took a short cut through the woods. That was before the snow.
 {at:[...stranded],model:'saloon',name:'VIKA|1.6 GL',colour:0xa8641e,number:'OJD 013',dirt:1,frost:.5,snow:1,cover:'buried'},
 // Used cars in a row outside the dealer's hall.
 ...[['saloon','VIKA|2.0 GLi',0x7d1a1c,'NAO 118'],['hatch','TRANA|1.2',0x1d5a86,'OLF 604'],['estate','FALKA|2.4',0x2f3d33,'RPB 39C'],['rover','SKARV|2.5 D',0x27465c,'ESG 551'],['volt','LYS|60',0xc9ced2,'YKW 90B'],['cross','RIMNER|D',0x3a3f45,'TDH 247']]
  .map(([model,name,colour,number],i)=>({at:[116.6,173.6+5.9*i,pi/2],model,name,colour,metallic:.6,number,dirt:.35,frost:.42+.12*(i%3),snow:1,cover:'buried',askew:.03*sin(i*2.4)}))]
// Where the others in the race are, for their shadows on the ground.
const rivalAt={value:Array.from({length:5},()=>new T.Vector4(9999,9999,0,1))}
const standing=obstacles.length,fleet=await parkFleet({scene,R,obstacles,uniforms:shared,textures:{spray:roadMap,flecks:drops,crust:firn},kit:world?.kit,at:above,pack,coarse:isTouch,canvas,std,rows:guests})
// What hides out there. Those who have been found are remembered.
const FOUND='brestall-paskagg-1',hunt=createHunt({saved:(()=>{try{return JSON.parse(localStorage.getItem(FOUND))}catch{return null}})(),
 keep:list=>{try{localStorage.setItem(FOUND,JSON.stringify(list))}catch{}}})
const secrets=world?surprises({scene,kit:world.kit,uniforms:shared,coarse:isTouch,canvas,at:above,plan,trees,obstacles,models:await cast()??{},hunt}):null
world?.kit.flush()
const watchers=world&&track==='skogen'?createEyes({scene,plan,trees,at:above,coarse:isTouch}):null
if(!world){fuse(scene)}

if(R.isWebGLRenderer){
let env=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
// It is black until it has been drawn. That it is there from the start saves
// building every shader twice, once without reflections and once with them.
if(R.isWebGLRenderer){scene.environment=env.texture;scene.environmentIntensity=.58}
let probe=new T.CubeCamera(.15,270,env)
probe.layers.enable(MIRROR)

let captured=false,settled=false
const photos={snow:snowMap,asphalt:roadMap,ice:iceMap,snowNormal:surface('snow_01_nor_gl'),iceNormal:surface('Ice003_1K-JPG_NormalGL')}
const loaded=()=>[clouds,firn,...Object.values(photos)].every(t=>t.image)
// Measure the sky, aim the sun and take the picture that everything mirrors.
// It is taken once more when the shadows of all the lamps are in place.
function bake(){
 if(yard.ready&&!settled){settled=true;captured=false}
 if(captured||!loaded())return
 captured=true
 if(!ground.material.uniforms.mixed.value){
  for(const [name,texture] of Object.entries(mixSurfaces(R,photos,worn,map,isTouch)))ground.material.uniforms[name].value=texture
  // They have been baked into the new ones and nobody else asks for them.
  photos.snowNormal.dispose();photos.iceNormal.dispose();if(worn){worn.dispose();worn.image.width=worn.image.height=0}
 }
 if(relight){relight=false;settled=false;daylight.gather(.8);yard.relight();snowmen.aim(daylight.uniforms.keyDir.value);blots.aim(daylight.uniforms.keyDir.value)}
 probe.position.set(x,1.25+lift,z);sky.position.copy(probe.position);car.visible=false
 probe.update(R,scene);car.visible=true;scene.environment=env.texture;scene.environmentIntensity=.58
 around.whole(outside(),x,z)
}
scene.userData.loaded=loaded;scene.userData.bake=bake;scene.userData.refresh=()=>{captured=false;relight=true}}
// Everything solid that stands still throws a shadow on the snow.
let relight=true,yard=null
if(daylight){
 for(const root of scene.children){
  if(root===ground||root===sky||cars.some(c=>c?.car===root))continue
  root.traverse(o=>{if(o.isLight||o.isMesh&&!o.material.transparent&&!o.material.isShaderMaterial&&o.material.length!==0)o.layers.enable(CAST)})
 }
 yard=yardLight({R,scene,coarse:isTouch,uniforms:daylight.uniforms,field:pack.texture,relief:terrain.texture,show:world.show})
 glare.yardMap.value=yard.map.texture;glare.sunMask.value=yard.sunMap.texture
 ground.material=snowfield({coarse:isTouch,climate,light:daylight,yard,textures:surfaces,field:pack.texture,relief:terrain.texture,plan:maps,tracks:wheelMarks,car:uni,
  centre:land.centre,grid:land.N,reflection:target.texture,mirrorView,shade,extra:{carried,axlePoints,seconds,rivalAt,...glare}})
}
const verge=daylight&&vergeDetail({scene,plan,footing,uniforms:ground.material.uniforms,coarse:isTouch})
if(daylight&&track==='skogen')sunbeams({scene,uniforms:{...climate,...daylight.uniforms,seconds},lines,at:above,coarse:isTouch})
const lightField={...climate,...shared,lampSites:lampField,center:uni.pos,forward:uni.dir,power:frontUnit.powerBeam,back:uni.rv,stop:uni.br,signalDir:uni.flash,flame:uni.flame,seconds}
// The picture of the world, the air in front of it and what flies closest to
// the lens. See film.js, air.js and grains.js.
const film=R.isWebGLRenderer?createFilm({R,coarse:isTouch,rig,climate}):null
const snowOn=film&&{field:{value:pack.texture},relief:{value:terrain.texture}}
const air=film&&createAir({R,coarse:isTouch,film,rig,light:lightField,ground:snowOn,drift:surfaces.drift}),foreground=film&&createAbove({R,cam,depth:air.depth,rig})
if(film)windSheets(air,lightField,firn,pack.texture,isTouch)
if(R.isWebGLRenderer&&terrain&&!atLake)sprayedLines({scene,light:lightField,field:pack.texture,relief:terrain.texture,coarse:isTouch})
const springs=world?[world.course].flat().map(springPoles):null,swayPoles=springs&&((dt,me)=>springs.reduce((n,sway)=>n+sway(dt,me),0))
// Shadows under what moves on the snow: lumps, trolleys and the like.
const blots=world?createBlots({scene,uniforms:shared,at:above,fixed:blotsFor(isTouch),shared:isTouch?36:96}):null
const snowmen=createSnowmen({kit:world?.kit,at:world?above:(x,z)=>pack.sample(x,z),scene,uniforms:shared,burst:burstSnow,blots,coarse:isTouch,simple(m,balls){
 const g=group(scene);g.position.set(m.x,m.y,m.z);for(const [y,r] of balls)mesh(g,new T.SphereGeometry(r,12,9),std(0xe9eef4,.9),0,y,0);return g
}})
if(world)rig.ground=(a,b)=>above(a,b)-lift
// The snowfall. On the graphics card the flakes move by themselves. The
// processor has its own, simpler set.
const snowfall=film?makeSnowfall({above:foreground,light:lightField,coarse:isTouch}):null
const crystals=film&&(vidd||folkrace)?iceDust({above:foreground,light:lightField,coarse:isTouch}):null
const N=film?0:isTouch?8170:12840,flakes=new Float32Array(N*3),flakeType=new Float32Array(N)
let numSnow=0,mode=2
for(let i=0;i<N;i++){flakes[i*3]=rnd()*50-25;flakes[i*3+1]=rnd()*12;flakes[i*3+2]=rnd()*50-25;flakeType[i]=rnd()}
function skyChange(hour,weather){
 mode=weather
 const day=cl(min(hour-7.5,16.5-hour)/1.8,0,1),night=cl(max(7.5-hour,hour-16.5)/1.95,0,1)
 const storm=[0,.16,.12,1][mode],cloudCover=[.025,1,.62,1][mode]
 let a=(hour-7.5)*pi/9
 Object.assign(climate.day,{value:day});climate.night.value=night;climate.storm.value=storm;climate.cloudCover.value=cloudCover
 climate.raySun.value.set(cos(a),max(.026,(vidd?.20:.38)*sin(a)),vidd?.56:-.56).normalize()
 climate.horizon.value.set(.34+.458*day-.259*night,.45+.413*day-.33*night,.61+.291*day-.396*night)
 scene.fog.color.setRGB(...climate.horizon.value.toArray(),T.SRGBColorSpace);scene.fog.density=(daylight?skogen?.0072:vidd?.00085:.0021:.00397)+storm*.0099+cloudCover*(daylight?vidd?.0003:.0005:.00137)
 scene.background.copy(scene.fog.color)
 scene.userData.depotSign?.color.setHex(0xffe9bd).multiplyScalar(2.1).lerp(new T.Color(0x273342),T.MathUtils.smoothstep(day,.046,.928))
 hemi.color.set(0xc0d8ff).lerp(new T.Color(0xe4f0ff),day)
 hemi.intensity=1.19+day*1.03-night*.74+storm*.13
 sun.color.set(0xffdbad).lerp(new T.Color(0xaccaff),night)
 sun.position.copy(climate.raySun.value).multiplyScalar(15);sun.position.y=max(4,sun.position.y)
 sun.intensity=(1.61+day*1.65-night*1.13)*(1-.48*cloudCover)
 if(daylight){
  daylight.change(hour)
  // After sunset only the glow in the sky is left of the sun.
  const gone=(1-day)*(1-night);sun.intensity*=1-.55*gone;sun.color.lerp(new T.Color(1,.5,.42),.6*gone)
  const eve=glare.eve.value=1-.935*day
  glare.lampTint.value.set(1,.76+.07*night,.49+.15*night).multiplyScalar((.76+.32*night)*eve)
  glare.shopTint.value.set(1,.73,.46).multiplyScalar(.78*eve+.03)
  glare.coldTint.value.set(.64,.87,1).multiplyScalar(1.35*eve+.02)
  glare.fogDensity.value=scene.fog.density
 }
 numSnow=mode<2?0:Math.round(N*(mode===2?.21:.55))
 $('dial').hour=hour
 lastReflection=-1;scene.userData.refresh?.()
}
skyChange(16.5,2)
// The flakes are kept where the camera looks. On the road that is ahead.
const gaze=new V
function blizzard(dt){
 if(!playing||stage.leads)cam.getWorldDirection(gaze);else gaze.set(-sin(view),0,-cos(view))
 snowfall?.(dt,{amount:mode<2?0:mode===2?.5:1,storm:climate.storm.value,time,view:atan2(-gaze.x,-gaze.z),vx:playing?vx:0,vz:playing?vz:0,rush:playing&&!overlay?rig.stretch:0})
 crystals?.(atan2(-gaze.x,-gaze.z))
 if(!numSnow)return
 let squall=climate.storm.value,wind=.31+squall*(4.1+1.6*sin(time*1.3)),lift=min(1,speed*.08)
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
let playing=false,keys={},axis=0,muted=false,motor=null,impact=0
const tunes=models.map(()=>0)
// The car and the tunes are the same as last time.
const parked=(()=>{try{return testing?{}:JSON.parse(localStorage.getItem('brestall-car-1'))??{}}catch{return {}}})()
models.forEach((id,i)=>{const t=parked.trims?.[id];if(trimsOf(id).includes(t))tunes[i]=t})
let fetching=0
function tune(){
 trim=tunes[choice]
 body.userData.fitWheels?.(trim)
 // Fetch the sound of its engine, unless he is only leafing through.
 if(typeof fetch==='function'&&!testing){clearTimeout(fetching);fetching=setTimeout(()=>preloadMotor(models[choice],trim),700)}
 $('trimName').textContent=trimLabel(models[choice],trim)
 for(const o of body.userData.diesel??[])o.visible=trim===DIESEL
 menu.car(models[choice],trim)
 if(!testing)try{localStorage.setItem('brestall-car-1',JSON.stringify({model:models[choice],trims:Object.fromEntries(models.map((id,i)=>[id,tunes[i]]).filter(([,t])=>t))}))}catch{}
}
const menu=createMenu({get:$,best:()=>referee.saved})
$('tune').onclick=e=>{const pick=e.target.closest?.('[data-trim]'),list=trimsOf(models[choice]);if(pick&&!list.includes(+pick.dataset.trim))return;tunes[choice]=pick?+pick.dataset.trim:list[(list.indexOf(trim)+1)%list.length];tune();garage?.sync()}
// The camera loses its focus, and finds the next car. Quick taps add up.
let ahead=0
const browse=d=>{ahead+=d;stage.refocus(()=>{const n=choice+ahead;ahead=0;select(n)})}
$('prev').onclick=()=>browse(-1)
$('next').onclick=()=>browse(1)
let blocked=false,overlay=false,garage,stage
const feedback=new DriveFeedback({mobile:isTouch||globalThis.navigator?.maxTouchPoints>0})
const controller=createGamepadInput()
let controls=null,unfocused=false,preferPhone=false
let touchMode,padMode=false
function usePad(on){
 if(on)touchMode?.controller()
 if(padMode===on)return
 padMode=on
 document.documentElement.classList.toggle('gamepad',on)
}
function readControls(){
 if(testing||unfocused||document.hidden)return
 controls=controller.poll(playing&&!overlay)
 if(controls.active){preferPhone=false;usePad(true)}
 if(!controls.pad&&padMode){usePad(false);touchMode?.restore()}
 feedback.device(controls.pad,preferPhone)
 if(overlay)garage?.syncFeedback()
 if(stage?.leads){if(controls.start||controls.confirm)stage.begin();return}
 if(controls.start){
  if(album.shown)album.close()
  else if(overlay)garage?.close()
  else if(playing)garage?.open(false)
  else show(true)
  return
 }
 if(overlay){
  if(controls.reset){if(album.shown)album.close();else garage.close()}
  else if(!album.shown)navigatePanel($('panel'),controls)
  return
 }
 if(controls.lights)toggleLights()
 if(playing){
  if(controls.view){show(false);return}
  if(controls.camera)garage.cycleCamera()
  if(controls.shoulder)indicate(controls.shoulder)
  if(controls.moveY)garage.toggleDials()
  if(controls.reset)restart()
  return
 }
 if(controls.confirm)show(true)
 else if(controls.view)garage.openCars()
 else if(controls.reset)garage.open(true)
 else if(controls.camera)$('tune').click()
 else if(controls.shoulder||controls.moveX)browse(controls.shoulder||controls.moveX)
 else if(controls.moveY<0)garage.open(false)
 else if(controls.moveY>0)garage.openTrials()
}
const handbrake=()=>!!(keys.Space||controls?.hand||sticks.hand)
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
if(typeof window!=='undefined'&&typeof fetch==='function')preloadMotor(models[choice],trim)
// The place he is in, as it sounds.
const place=createAround();let listened=0
function updateMotor(ignition=false,now){
 if(stage?.leads)return
 place.step(cl(time-listened,0,.1),{x,z,view,speed,plan,night:climate.night.value,storm:climate.storm.value,fire:secrets?.by.goat?.heat??0});listened=time
 const pop=driveUnit.takePop()
 if(pop){exhaustFlash.fire(pop);bang=pop}
 if(now!==undefined&&!testing&&!unfocused&&!document.hidden)
  feedback.update(now,chassis,speed,heavy,plough,impact,pop||pat,handbrake()&&!chassis.engine.electric,reverse,footBrake)
 if(motor&&!muted)motor.set({
  ...surroundings(chassis,wheels,x,z,view,footing),
  session:trip,model:models[choice],ignition,trim,boost:charged(trim,models[choice])?driveUnit.spool:0,
  rpm,rpmLimit:chassis.engine.limit,speed,gear:reverse?-1:gear,throttle:chassis.engine.electric&&footBrake?0:throttle*(1-chassis.tc),regen:chassis.regen,frontDrive:chassis.frontDrive,frontRPM:chassis.frontRPM,grip,slip,plough,heave,
  brake:footBrake,hand:handbrake()&&!chassis.engine.electric,high,flash:indicatorPhase(),impact,pop,
  storm:climate.storm.value,camera:rig.view,inside:rig.inside?1:0,hurt:battered(),chime,crash:noises.length?noises:null,alarm:wailing,siren:howling,pack:heat?others():null,air:place.air,calls:place.take()
 })
 impact=chime=pat=wailing=howling=0;noises=[]
}
function clear(){
 controller.reset();feedback.stop();keys={};axis=0
 sticks.clear();driveUnit.cancel();exhaustFlash.clear()
}
// The driver sits in the car when it moves.
const aboard=on=>{for(const c of cars)if(c?.body.userData.driver)c.body.userData.driver.visible=on}
function show(on){
 stage?.settle()
 homeView();playing=on
 aboard(on)
 if(!R.isWebGLRenderer)resize()
 $('menu').hidden=on;$('hud').hidden=!on
 clear();reset();sound(on);stage?.turn(on)
 menu.results();if(!on)menu.sweep()
}
// The other places, from the menu or from the settings.
$('tag').textContent=tracks.find(t=>t.id===track).place
document.body.classList.toggle('lake',atLake)
// Nothing to win here, so nothing is said about it either.
if(!trials.length)for(const el of [$('contests'),$('trialList'),$('trialList')?.previousElementSibling])if(el)el.hidden=true
for(const b of document.querySelectorAll('[data-bana]')){b.setAttribute('aria-pressed',b.dataset.bana===track);b.onclick=()=>{if(b.dataset.bana===track){if(!$('glass').hidden)garage.close();return}if(travel(b.dataset.bana)){motor?.pause();document.body.classList.add('leaving');leave(R)}}}
$('go').onclick=()=>show(true);$('back').onclick=()=>show(false);$('reset').onclick=restart
$('view').onclick=()=>{garage?.cycleCamera();document.activeElement?.blur?.()}
$('mute').onclick=()=>{muted=blocked?false:!muted;sound()}
// Music in the title and the menu, until he turns it off.
const songKey='brestall-music';let song=(()=>{try{return localStorage.getItem(songKey)!=='0'}catch{return true}})()
const music=testing||typeof window==='undefined'?null:createMusic(on=>{const b=$('music');b.setAttribute?.('aria-pressed',on);b.setAttribute?.('aria-label',on?'Stäng av musiken':'Slå på musiken')})
const band=()=>music?.want(song&&!muted&&!document.hidden&&/title|menu/.test(stage?.act))
function toggleMusic(heard=music?.heard){
 // It may be on but not heard, since nobody has touched the page yet.
 song=!heard;if(song)muted=false;try{localStorage.setItem(songKey,+song)}catch{}
 band();music?.wake()
}
// The touch itself may set it going, so what counts is how it was before that.
let playedBefore=null
$('music').onpointerdown=()=>{playedBefore=!!music?.heard}
$('music').onclick=()=>{toggleMusic(playedBefore??music?.heard);playedBefore=null}
if(typeof window!=='undefined')for(const name of ['pointerup','touchend','keydown'])window.addEventListener(name,e=>{if(!e.target?.closest?.('#music')&&e.code!=='KeyN')music?.wake()},{passive:true})
onkeydown=e=>{let k=e.code
if(testing){
 if(k==='Escape'){demo.cancel();return}
 if(playing||demo.idle)return
 if(k==='Enter'||k==='Space'){e.preventDefault();if(!e.repeat)demo.begin();return}
 if(!['ArrowLeft','ArrowRight','KeyT'].includes(k))return
}
if(overlay){if(album.shown){if(k==='Escape'||k==='KeyB')album.close()}else if(k==='Escape'||k==='KeyV'||k==='KeyF')garage.close();return}
if(!playing&&e.target===$('tyreQuick')&&(k==='Space'||k==='Enter'))return
if(k==='KeyB'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){album.open();return}
if(!playing&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(k==='KeyG'||(e.target===$('carName')&&(k==='Space'||k==='Enter')))){
 e.preventDefault();garage?.openCars();return
}
if(k==='KeyC'&&playing&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garage?.cycleCamera();return}
if(k==='KeyN'&&stage?.act!=='drive'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){toggleMusic();return}
if(k==='KeyM'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garage?.toggleDials();return}
if(k==='KeyP'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){meter.toggle();return}
if(!e.repeat&&(k==='KeyV'||k==='KeyF'&&!playing)){garage?.open(k==='KeyF');return}
if(!playing&&!e.repeat&&k==='KeyU'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){garage?.openTrials();return}
if(!e.repeat&&(k==='KeyQ'||k==='KeyE'))indicate(k==='KeyQ'?-1:1)
if(k=='Space'||k.startsWith('Arrow')||k=='Enter')e.preventDefault()
if(!playing){if(e.repeat)return;if(k==='KeyR'||k==='Escape')homeView();if(k==='KeyH')toggleLights();if(k=='Enter'||k=='Space'||k=='KeyW'||k=='ArrowUp')show(true);if(k=='ArrowLeft')$('prev').click();if(k=='ArrowRight')$('next').click();if(k=='KeyT')$('tune').click()}
else if(k=='Escape')show(false);else if(k=='KeyR')restart();else if(k==='KeyH'&&!e.repeat)toggleLights();keys[k]=true}
onkeyup=e=>keys[e.code]=false
onblur=()=>{unfocused=true;inspect.pointers.clear();clear();motor?.pause()};onfocus=()=>{unfocused=false;if(playing&&!overlay&&!muted&&!demo?.finished)motor?.unlock()}
if(typeof window!=='undefined'){
 const resume=()=>{if(playing&&!overlay&&!muted&&!demo?.finished)motor?.unlock()}
 for(const name of ['pointerdown','pointerup','touchend','keydown','pageshow'])window.addEventListener(name,resume,{passive:true})
 window.addEventListener('pagehide',clear)
 window.addEventListener('gamepaddisconnected',e=>{
  if(controls?.pad?.index===e.gamepad.index){controller.reset();feedback.device(null)}
 })
 document.addEventListener?.('visibilitychange',()=>{band();if(document.hidden){clear();motor?.pause()}else resume()})
}
oncontextmenu=e=>e.preventDefault()
const lights=$('lights')
const sticks=thumbsticks({
 get:$,enabled:()=>playing&&!testing&&!overlay&&!unfocused&&!document.hidden,
 begin:()=>{preferPhone=true},cancel:()=>driveUnit.cancel(),
 listen:typeof window==='undefined'?undefined:(type,f)=>window.addEventListener(type,f,{capture:true,passive:true})
})
if(typeof window!=='undefined'){
 window.addEventListener('orientationchange',clear)
 for(const name of ['keydown','pointerdown'])window.addEventListener(name,()=>usePad(false),true)
 touchMode=fingers({root:document.documentElement,touch:isTouch,busy:()=>sticks.held,listen:(type,f)=>window.addEventListener(type,f,{capture:true,passive:true})})
}
const chassisSet=models.map(m=>new Chassis(m,winterModels[m]||classicSpecs[m]||nineties[m]||variants[m]))
fitTyres({track,cars:chassisSet,get:$,buttons:document.querySelectorAll('[data-tyre]'),testing})
$('tyreQuick').onclick=()=>garage.open(false)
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
function updateBeams(dt){
 flash=indicatorPhase()
 const blink=lampRig.update(body,tails,x,z,sin(yaw),cos(yaw),cam.position,dt,
  footBrake||(playing&&(handbrake()||chassis.regenLights)),reverse,flash,!!film)
 for(let i=0;i<2;i++){
  const m=rearIndicators[i],lit=max(0,blink*(i*2-1))
  // Older amber glass is dark when the filament is cold.
  const vintage=!!classicSpecs[models[choice]]
  const clear=models[choice]===960||models[choice]===2026
  m.emissiveIntensity=mix(clear?.008:vintage?.022:.166,3.65,lit)
  m.color.set(!R.isWebGLRenderer&&lit?0xffe379:clear?0xc1c5c6:vintage?0xb54b09:R.isWebGLRenderer?0xff7108:0xdd6e09)
 }
 frontUnit.update(beam,blink)
 optics90.update(blink)
}

function toggleLights(){
 high=!high;if(!playing&&cos(orbit+.59)>-.47)showFront=true
 lights.setAttribute('aria-pressed',String(high))
 lights.title=(high?'Slå av':'Slå på')+' helljuset (H)'
}
lights.onclick=toggleLights
let x,z,vx,vz,yaw,omega,steer,throttle,view,speed,slip,rpm,gear,grip,reverse,roll,pitch
let delayR=0,heavy=0,pedalDisplay=0,analogSteer=false
let heave=0,snowPitch=0,snowRoll=0,plough=0
function followSnow(dt){
 // Four individual contact patches sink into soft snow. The sprung
 // shell catches up after the wheels crest a ridge.
 let wall=0,a=sin(yaw),b=cos(yaw),nose=0,tail=0,lean=0,load=0
 for(const w of wheels){
  let j=w.pivot.position.x,k=w.z,px=x+a*k+b*j,pz=z+b*k-a*j
  let d=pack.sample(px,pz),newPath=w.lastX==null||(w.lastX-px)**2+(w.lastZ-pz)**2>.097**2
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
   const hubSpeed=hypot(dx,dz),denom=max(1,hubSpeed)
   let virgin=max(d,pack.sample(px+dx*ahead/denom,pz+dz*ahead/denom))
   if(!atDepot)w.chips=throwsChips(plan,footing,px,pz,virgin)
   w.bank=cl((virgin-.207)*4.65,0,1)
   w.powder=cl((virgin-.034)*6.7,0,1)
   if(speed>.28){
    // Put the displaced shoulder on the outside of the actual wheel path.
    const div=1/max(.35,hubSpeed)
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
  const surface=newPath&&speed>.28?pack.sample(px,pz):d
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
// The four challenges. They only look at how the car moves.
const RESULTS=folkrace||track==='roxen'?'brestall-'+track+'-1':skogen?'brestall-skogen-1':atLake?'brestall-ammern-1':'brestall-trials-1',referee=createTrials({edge:(x,z)=>-plan.paved(x,z),saved:(()=>{try{return JSON.parse(localStorage.getItem(RESULTS))}catch{return null}})(),
 keep:saved=>{try{localStorage.setItem(RESULTS,JSON.stringify(saved))}catch{}}})
const board=scoreboard({get:$,again:t=>jumpTo(t.at)})
let chime=0,bang=0,pat=0
const before=[0,0]
// Badges to win at any time while driving about, and their page.
const BADGES='brestall-feats-1',badges=createFeats({things:(a,b)=>closeTo(a,b),parked:obstacles.slice(standing),men:snowmen.men.filter(m=>!m.pin),
 saved:(()=>{try{return JSON.parse(localStorage.getItem(BADGES))}catch{return null}})(),keep:saved=>{try{localStorage.setItem(BADGES,JSON.stringify(saved))}catch{}}})
// They also sit as stickers on the rear window of the car.
const vinyl=film?rearStickers({scene,coarse:isTouch,material:map=>{const m=std(0xffffff,.42,0,{map,alphaTest:.4,alphaToCoverage:true});shade.attach(m);return m}}):null
const decorate=()=>vinyl?.apply(body,badges.saved.won)
const spruce=world&&atDepot?lastTree({woods:world.woods,scene,std,shade,at:above,spot:[199.3,52]}):null
if(badges.got('granen'))spruce?.stand()
const album=openAlbum({get:$,game:badges,onOpen(b){if($('glass').hidden)rest(b)}})
// Dents, see damage.js. The paint is cut most finely, the inside not at all.
const damage=world?createDamage({fits(mesh){
 const m=mesh.material,k=Array.isArray(m)?'':m.customProgramCacheKey?.()??''
 // The parked cars are not cut any finer, but their parts come off as well.
 if(/fleet/.test(k))return {cell:9,split:true}
 if(mesh.parent?.userData.turned)return null
 const optics=m.isShaderMaterial&&(m.uniforms?.kind||mesh.geometry.attributes.circuit)
 if(optics||/pressed-glass/.test(k))return {cell:.09,lens:true}
 return {painted:/lacquer/.test(k),cell:mesh.userData.cabin?9:/lacquer/.test(k)?.13:/trim/.test(k)?.26:/glazing/.test(k)?.24:mesh.geometry.attributes.position.count<400?.12:9}
}}):null
const measures={}
// Lamps that are broken don't shine, and neither does what they lit.
function darken(){
 const gone=s=>!!damage?.lampAt(body,s.position)?.broken,r=body.userData.rear
 frontUnit.darken(body,gone);for(const s of [...tails,...r.stops,...r.backs,...r.turns])s.userData.dead=gone(s)
 const works=(side,front)=>+!damage?.lamps(body).some(l=>l.broken&&l.side===side&&(l.z<0)===front&&l.main)
 uni.alive.value.set(works(1,true),works(-1,true),works(1,false),works(-1,false))
}
// How much on the car has come loose, for what is heard of it: from 0 to 1.
const battered=()=>min(1,.18*dented.size+.5*min(1,(min(1,fallen.front)+min(1,fallen.rear))))
const fallen={front:0,rear:0,lid:0},steam={left:0,due:0},dented=new Set
const bumperAt=front=>{
 const f=forms[choice],wide=q=>q.x1-q.x0>1.5,there=q=>q.y1<.668&&(front?q.z1<.8-f.nose&&q.z0<.3-f.nose:q.z0>f.tail-.85&&q.z1>f.tail-.35),near=q=>q.y0>.16&&q.y1>.36&&there(q)
 // The beam goes all the way across. What starts above it is grille or badge.
 let top=0,low=1;for(const p of damage.survey(body).parts)if(!p.lens)for(const q of p.pieces??[])if(wide(q)&&near(q)){top=max(top,q.y1);low=min(low,q.y0)}
 // Its lower lip and the opening in it go along. The tow bar stays.
 return q=>there(q)&&(wide(q)?near(q)||q.y0>low-.07:q.y0<top-.012&&(near(q)||front&&q.y0>low-.02&&q.z0<.1-f.nose))
}
// from: the car it falls off. Without one it is the one that is driven.
// extra: more that goes with it, as a group on the body.
function drop(inside,kind,mass,push,from=null,extra=null){
 const root=from?from.car.group:body,near=from?new Set(from.car.sets[0]):null
 const off=damage.tear(root,inside,kind==='lamp',near?m=>near.has(m):undefined);if(!off)return false
 const g=new T.Group,wide=root.scale.x,m=off.box.min,n=off.box.max,mid=[(m.x+n.x)/2*wide,(m.y+n.y)/2,(m.z+n.z)/2],half=[(n.x-m.x)/2*wide,(n.y-m.y)/2,(n.z-m.z)/2]
 // It still wears the finish of the car, which mirrors the small pictures of
 // the surroundings. On this layer it is left out of them, see nearby.js.
 if(extra){extra.updateMatrix();for(const c of extra.children){c.updateMatrix();const o=new T.Mesh(c.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(extra.matrix,c.matrix)),c.material);o.userData.noBatch=true;off.meshes.push(o)}}
 for(const o of off.meshes){o.matrixAutoUpdate=false;o.frustumCulled=false;o.layers.set(1);g.add(o)}
 g.matrixAutoUpdate=false;scene.add(g)
 // A bumper has a bar across and an arm along each side.
 const end=mid[2]<0?-1:1,boxes=kind==='bumper'?[[mid[0],mid[1],mid[2]+end*(half[2]-.09),half[0],half[1],.09],[mid[0]-half[0]+.04,mid[1],mid[2],.04,half[1]*.7,half[2]],[mid[0]+half[0]-.04,mid[1],mid[2],.04,half[1]*.7,half[2]]]:[[...mid,...half.map(v=>max(.02,v))]]
 const spec={kind,mass,boxes,grip:.34,bounce:.2,hold:0},M=new T.Matrix4,q=new T.Quaternion,p=new V,one=new V(1,1,1)
 if(!from)car.updateMatrixWorld(true)
 const at=new V,turn=new T.Quaternion;root.matrixWorld.decompose(at,turn,new V)
 // A parked car is drawn the other way round.
 if(root.userData.turned)turn.multiply(new T.Quaternion(0,1,0,0))
 const form=boxes.reduce((a,b)=>{const w=b[3]*b[4]*b[5];return [a[0]+b[0]*w,a[1]+b[1]*w,a[2]+b[2]*w,a[3]+w]},[0,0,0,0]),com=new V(form[0]/form[3],form[1]/form[3],form[2]/form[3])
 spec.draw=b=>{q.set(...b.q);M.compose(p.set(b.x,b.y,b.z),q,one).multiply(new T.Matrix4().makeTranslation(-com.x,-com.y,-com.z)).scale(new V(wide,1,1));g.matrix.copy(M);g.updateMatrixWorld(true)}
 spec.drop=()=>{scene.remove(g);for(const o of off.meshes)o.geometry.dispose()}
 // Include the spin of the car at the mounting point. Shed velocity
 // into the obstacle, retaining travel along it on a grazing blow.
 const w=com.clone().applyQuaternion(turn).add(at),me=from??{x,z,yaw,vx,vz,omega},c=cos(me.yaw),s=sin(me.yaw)
 const dx=me.vx+me.omega*(w.z-me.z),dz=me.vz-me.omega*(w.x-me.x)
 const nx=push.nu*c+push.nv*s,nz=-push.nu*s+push.nv*c
 const fly=.35+min(1.8,push.force*.07)-min(0,.82*(dx*nx+dz*nz))
 // The bonnet goes up and off to one side, clear of the roof.
 const toss=(rnd()<.5?-1:1)*(2.4+1.6*rnd())
 spec.draw(loose.adopt(spec,{x:w.x,y:w.y,z:w.z,q:turn.toArray(),vx:dx*.82+nx*fly+(kind==='bonnet'?c*toss:0),vy:(kind==='bonnet'?3.6:.35)+min(1.2,.045*push.force),vz:dz*.82+nz*fly-(kind==='bonnet'?s*toss:0),wx:(rnd()-.5)*2.4,wy:(rnd()-.5)*2.4,wz:(rnd()-.5)*3}));return true
}
function comeLoose(h,d){
 const front=h.v<0,name=front?'front':'rear',before=fallen[name],side=Math.sign(h.u)||1
 if(h.made==='snow'||h.made==='twigs')return
 if(h.mirror){
  if(drop(q=>q.mirrorSide===h.mirror,'mirror',1.1,h))hear('plast',5)
  return
 }
 if(h.force>=8){
  const lenses=looseLenses(damage.lamps(body),{...h,u:h.u/body.scale.x},d)
  // A wall can take both lights. Give each corner its own rigid body.
  const corners=new Set([...lenses].map(l=>l.side+2*Math.sign(l.z)))
  for(const k of corners)drop(q=>lenses.has(q.lamp)&&q.lamp.side+2*Math.sign(q.lamp.z)===k,'lamp',.48,h)
 }
 for(const t of looseTrim(damage.survey(body).parts,{...h,u:h.u/body.scale.x},d,measures,min(isTouch?3:4,1+Math.floor(h.force/6))))if(drop(t.inside,'trim',t.mass,h))hear('plast',3+4*t.mass)
 if(d.part==='side')return
 const now=fallen[name]=before+d.deep*(front?1:1.5)
 if(front)raise(h,d)
 if(now>.36&&before<9){if(drop(bumperAt(front),'bumper',9,h)){fallen[name]=99;hear('debris',7)}}
 else if(now>.12&&before<=.12){const a=.10+.35*d.deep;damage.hang(body,bumperAt(front),(X,Y,Z)=>{const far=max(0,X*side+.72);return [0,-far*a,(front?-1:1)*far*far*.022]})}
 if(front&&d.deep>.13)steam.left=max(steam.left,min(1,d.deep*3)*26)
}
// The lock of the bonnet gives way in a hard blow from the front. It springs up
// on its hinges, and after some more the wind takes it.
let engineBay=null,innerSide=null
function raise(h,d){
 if(fallen.lid>9)return
 const before=fallen.lid,now=fallen.lid=before+d.deep*(h.wide>.6?1:.8)
 if(now<.15)return
 const lid=bonnetOf(damage.survey(body).parts,measures);if(!lid)return
 const {x0,x1,y1,z0,z1}=lid.lid
 if(!engineBay){
  // The nose may be pushed in further later on, so all of what is below it
  // is measured from the hinges. See engineroom.js.
  engineBay=new T.Group;const id=models[choice],kind=id===2026?'electric':[850,855].includes(id)?'five':[1036,960].includes(id)?'six':[144,145,544].includes(id)?'push':id<1000?'red':'four'
  for(const o of engineRoom({w:(x1-x0)*(kind==='electric'?.70:.86),l:z1-z0,top:min(y1-.11,.79),kind,paint:cars[choice].paint.color}))engineBay.add(o)
  engineBay.position.z=z1;engineBay.rotation.x=-lid.fall*.85;body.add(engineBay)
 }
 engineBay.scale.z=max(.45,1-(crush.nose+.13)/(z1-z0))
 if(innerSide)innerSide.scale.z=max(.45,1-(crush.nose+.08)/(z1-z0))
 if(now>.42){if(drop(lid.inside,'bonnet',17,h,null,innerSide)){if(innerSide){innerSide.removeFromParent();innerSide=null}fallen.lid=99;hear('metal',9);hear('debris',6)}}
 else if(before<.15){
  const a=.34+min(.42,d.deep*1.1),c=cos(a),s=sin(a),hinge=y1-.02
  damage.hang(body,lid.inside,(X,Y,Z)=>{const u=Z-z1,v=Y-hinge;return [0,(v*c-u*s)-v,(u*c+v*s)-u]});hear('metal',6)
  innerSide=new T.Group;for(const o of innerLid({w:(x1-x0)*.82,l:z1-z0,paint:cars[choice].paint.color})){o.position.y=-.055;innerSide.add(o)}
  innerSide.position.set(0,hinge,z1);innerSide.rotation.x=a-lid.fall;innerSide.scale.z=max(.45,1-(crush.nose+.08)/(z1-z0));body.add(innerSide)
 }
}
// What a blow does to the way the car stands and rolls: it nods and leans on
// its springs, and a wheel that has been hit no longer points straight ahead.
const knock={p:0,r:0,vp:0,vr:0,pull:0,
 hit(h){
  const f=min(16,h.force);this.vp+=h.nv*f*.075;this.vr-=h.nu*f*.085
  if(h.force>6&&h.made!=='snow'&&h.made!=='twigs'&&abs(h.u)>.35&&(h.v<-.7||h.v>1.2))this.pull=cl(this.pull+Math.sign(h.u)*min(.03,(h.force-6)*.0035)*(h.v<0?1:-.5),-.07,.07)
 },
 step(dt){for(const [a,b,k] of [['p','vp',95],['r','vr',80]]){this[b]+=(-this[a]*k-this[b]*8.5)*dt;this[a]=cl(this[a]+this[b]*dt,-.11,.11)}},
 reset(){this.p=this.r=this.vp=this.vr=this.pull=0}}
const coming=[]
function strike(h){
 if(!damage)return
 // The body is a little narrower than it was drawn.
 const wide=body.scale.x,f=forms[choice];Object.assign(measures,{w:f.w/wide,nose:f.nose,tail:f.tail})
 const d=damage.dent(body,{...h,u:h.u/wide},measures,true)
 // What was in the way flies in pieces: glass, lamps, plastic and paint.
 const c=cos(yaw),s=sin(yaw),out=(tone,x0,y0,z0,n,fast)=>{
  for(let i=0;i<n;i++){
   const u=(x0+(rnd()-.5)*.3)*wide,v=z0+(rnd()-.5)*.12,a=(rnd()-.5)*fast*1.1-h.nu*fast*(.2+.6*rnd()),b=(rnd()-.5)*fast*1.1-h.nv*fast*(.2+.6*rnd())
   shards.fling(tone,x+u*c+v*s,lift+y0+(rnd()-.5)*.14,z-u*s+v*c,vx*.5+a*c+b*s,.6+fast*.45*rnd(),vz*.5-a*s+b*c)
  }
 }
 const some=isTouch?.6:1
 if(d.broken.length)hear('lamp',5+h.force*.4)
 for(const l of d.broken){const n=Math.round(some*(l.main?16:7));l.z<0?out(l.main?'lens':'amber',l.x,l.y,l.z,n,1.4+h.force*.16):(out('red',l.x,l.y,l.z,n,1.4+h.force*.14),out('amber',l.x,l.y,l.z,n>>1,1.4+h.force*.14))}
 if(d.deep>.03){const flakes=Math.round(some*min(14,4+d.deep*40));out(cars[choice].paint.color.toArray(),h.u/wide,min(.9,(h.low+min(h.top,1))/2+.1),h.v,flakes,1.2+h.force*.14);out('black',h.u/wide,.45,h.v,flakes>>1,1.2+h.force*.14)}
 if(d.broken.length)darken()
 // Wait for deformation to finish before lifting out individual pieces.
 if(d.deep>.02)coming.push([h,d])
 if(h.wide>.9&&(d.part==='nose'||d.part==='rear')){crush[d.part]=max(crush[d.part],d.deep*.85);hull=crumpled(f,crush.nose,crush.rear)}
 if(d.deep>.03)dented.add(d.part==='nose'||d.part==='rear'?d.part:abs(h.nu)>.5?h.u<0?'left':'right':h.v<0?'nose':'rear')
 return d
}
// The camera stands behind the car and never sees a broken nose. When the car
// has come to rest after a crash it goes round to show it, until the driver
// wants to go on.
const peek={angle:0,want:0,still:9,seen(h){if(h.v<.9&&h.force>4)this.still=0},reset(){this.angle=this.want=0;this.still=9},
 step(dt){
  const busy=speed>.7||pedalDisplay!==0||abs(steer)>.3||handbrake()
  if(busy){if(this.want)this.still=9;this.want=0;if(this.still<9)this.still=0}
  else if(this.still<9&&(this.still+=dt)>1.1){
   this.still=9;let best=.93
   for(const w of [2.25,-2.25,1.6,-1.6]){const b=view+w,f=free(x,z,x+sin(b)*7.6,z+cos(b)*7.6);if(f>best){best=f;this.want=w;break}}
  }
  this.angle=approach(this.angle,this.want,this.want?1.5:6,dt);return this.angle
 }}
// The parked cars get their share: dents, bare metal where the snow was, and
// some of them have an alarm.
function wreck(p){
 const h=p.hit,c=p.car,s=-sin(p.yaw),k=-cos(p.yaw),dx=h.x-c.x,dz=h.z-c.z
 if(p.struck>1.6)hear('metal',p.struck,h.x,h.z)
 if(p.struck>3.2)p.shed(true,(a,b,e,r)=>burstSnow(a,b,e,r,{vx:p.vx,vz:p.vz,speed:p.struck*.5}))
 if(p.alarmed&&p.struck>1.2&&!(p.alarm>0))p.alarm=24
 if(p.struck<1.6)return
 // Also one that was hit where it stood has to be mended afterwards.
 p.moved=true
 const d=damage.dent(c.group,{u:dx*k-dz*s,v:dx*s+dz*k,nu:h.nx*k-h.nz*s,nv:h.nx*s+h.nz*k,wide:h.wide,low:.28,top:1.05,force:p.struck*.72},p.size,true)
 if(d.deep>.02)shaken.push([p,{...h,u:dx*k-dz*s,v:dx*s+dz*k,nu:h.nx*k-h.nz*s,nv:h.nx*s+h.nz*k,low:.28,top:1.05,force:p.struck},d])
 if(d.deep>.03)for(let i=0;i<(isTouch?8:16);i++)shards.fling(i%3?'red':'lens',h.x+(rnd()-.5)*.8,.55+.3*rnd(),h.z+(rnd()-.5)*.8,(rnd()-.5)*4,1+2*rnd(),(rnd()-.5)*4)
}
// Once the dents of a parked car are done, what hung loose on it falls off.
const shaken=[]
function shakeOff(p,h,d){
 const parts=damage.survey(p.car.group).parts,end=h.v<0?-1:1,tip=end<0?p.size.nose:p.size.tail
 p.torn??={}
 if(h.force>4.6&&abs(h.nv)>.5&&!p.torn[end]){
  // Both halves of the bumper, with everything that is fixed to it.
  const low=q=>q.y0>.15&&q.y1<.74&&q.z0*end>-9&&min(q.z0*end,q.z1*end)>tip-.62&&(q.z1-q.z0)<.42
  if(drop(low,'bumper',8,h,p)){p.torn[end]=true;hear('debris',6,h.x,h.z)}
 }
 for(const t of looseTrim(parts,h,d,p.size,h.force>9?2:1))drop(t.inside,'trim',t.mass,h,p)
}
// A tree that is hit lets go of the snow on its branches, a load at a time.
const loads=[]
function shower(h){
 const tree=trees.filter(t=>t[4]).reduce((a,b)=>hypot(b[0]-h.x,b[1]-h.z)<hypot(a[0]-h.x,a[1]-h.z)?b:a),tall=min(9,tree[2]),n=Math.round(min(isTouch?6:11,2+h.force))
 // A pine has its branches high up, a spruce all the way down.
 const low=tree[3]===3?min(7,tree[2]*.55):tall*.24,deep=tree[3]===3?2.4:tall*.58
 for(let i=0;i<n;i++){const t=rnd(),a=rnd()*2*pi,r=(.35+.9*rnd())*(1.3-t)*tall*.17;loads.push({at:.04+.95*rnd()*t+.12*t,x:tree[0]+sin(a)*r,y:above(tree[0],tree[1])+low+deep*t,z:tree[1]+cos(a)*r,r:.16+.3*rnd()})}
}
function unload(dt){for(let i=loads.length-1;i>=0;i--){const l=loads[i];if((l.at-=dt)>0)continue;loads.splice(i,1);burstSnow(l.x,l.y,l.z,l.r,{vx:0,vz:0,speed:0});hear('snow',2.5,l.x,l.z)}}
// Snow that is thrown out of a heap: a cloud, lumps, and the clods on top.
let edge=0,rested=0,puffed=0,rushed=0
function ploughed({gone,deep,v,dx,dz}){
 const c=cos(yaw),s=sin(yaw),nose=(dx*-s+dz*-c)>=0?-1:1,big=min(1,gone*.22),me={vx:vx*.75,vz:vz*.75,speed:max(3,v)}
 // A deep bank goes over the bonnet in one long rush.
 if(--rushed<0&&deep>.55&&v>6){rushed=5;hear('plough',min(14,4+v*.5+deep*2))}else hear('snow',min(12,3+v*.45+deep*2)*(rushed>0?.6:1))
 ruin.scatterClods(x+s*nose*1.4,z+c*nose*1.4,1.7,vx*.6,vz*.6)
 if((puffed+=big)>.35){puffed=0;for(const u of [-.6,.6]){const a=x+u*c+s*nose*2.1+dx*.4,b=z-u*s+c*nose*2.1+dz*.4;burstSnow(a,lift+min(1.3,.3+deep*.45),b,.35+.3*big,me,(isTouch?.4:.6)*min(1.3,.4+deep*.5))}}
 for(let i=0,n=Math.round((isTouch?4:9)*min(1.4,deep*.8));i<n;i++){const u=(rnd()-.5)*1.9,side=(u<0?-1:1)*(1+2.6*rnd());shards.fling('lump',x+u*c+s*nose*2.2,lift+.3+min(1.1,deep*.6)*rnd(),z-u*s+c*nose*2.2,vx*(.3+.6*rnd())+side*c,1.4+.16*v*rnd()+2*rnd(),vz*(.3+.6*rnd())-side*s)}
}
// Something tall has come down along this line. Whatever stood there is hit.
function crushed(x0,z0,x1,z1,force){
 const ex=x1-x0,ez=z1-z0,l=hypot(ex,ez),off=(a,b)=>{const q=cl(((a-x0)*ex+(b-z0)*ez)/(l*l),0,1);return [hypot(a-x0-ex*q,b-z0-ez*q),x0+ex*q,z0+ez*q]}
 for(const p of sleds){const [d,a,b]=off(p.x,p.z);if(d>1.7)continue;const k=max(.2,hypot(a-p.x,b-p.z));p.struck=max(p.struck,force);p.hit={x:a,z:b,nx:-(a-p.x)/k,nz:-(b-p.z)/k,wide:.4,speed:force};hear('metal',force*1.2,a,b)}
 for(let i=1;i<=l/2;i++){const a=x0+ex*i*2/l,b=z0+ez*i*2/l;burstSnow(a,above(a,b)+.15,b,.35,{vx:0,vz:0,speed:3},.5);for(const t of loose.near(a,b))if(!t.loose&&off(t.cx,t.cz)[0]<.7&&t.mass<120)loose.loosen(t,{vx:ex/l*2,vz:ez/l*2,speed:2,yaw:0})}
 rig.jolt(cl(force*1.1-hypot(x1-x,z1-z)*.12,0,9),0)
}
let wailing=0,howling=0,noises=[],shoved=false,rubbed=0
// What can be heard of something at this place: how loud and from which side.
function hear(kind,force,px=x,pz=z){
 const dx=px-x,dz=pz-z,d=hypot(dx,dz),f=force/(1+d*.10);if(f<.35)return
 const same=noises.find(q=>q[0]===kind);if(same){same[1]=min(16,hypot(same[1],f));return}
 if(noises.length<8)noises.push([kind,f,d>2?(cos(view)*dx-sin(view)*dz)/d:0])
}
function wail(p,dt){
 p.alarm-=dt;const on=p.alarm>0&&p.alarm%.74>.37;p.car.own.awake.value=on?1.3:p.car.awake
 if(p.alarm>0){const near=1/(1+hypot(p.x-x,p.z-z)*.09);if(sleds.indexOf(p)%2)howling=max(howling,near);else wailing=max(wailing,near)}
}
// Once a picture: what has come loose moves on, and what the car hit shows.
function crashed(dt){
 Object.assign(mover,{x,z,yaw,vx,vz,omega})
 if(heat){
  mover.speed=speed
  for(const e of heat.step(dt,mover)){
   if(e.kind==='end'){const r=referee.award('heat',7-e.place,'Tre varv på '+shownTime(e.time)+(e.early?', tjuvstart':''),heat.nth(e.place)+' plats');chime=3+(r?.medal??0)}
   else if(e.kind==='go')chime=2
   else if(e.kind==='tick'||e.kind==='ready'||e.kind==='lap')chime=1
   else if(e.kind==='out')hear('metal',5,e.car.x,e.car.z)
  }
  crew.forEach(rut)
  // Their wheels throw snow about as well.
  crew.forEach((p,i)=>{
   const v=hypot(p.vx,p.vz);if(v<4||hypot(p.x-cam.position.x,p.z-cam.position.z)>85)return
   const s=sin(p.yaw),c=cos(p.yaw),skid=abs(p.vx*c-p.vz*s),back=p.size.tail-.7
   for(thrown[i]+=dt*(isTouch?16:34)*min(1.4,.18+skid*.26+v*.012);thrown[i]>=1;thrown[i]--){
    const side=(rnd()<.5?-1:1)*(p.size.w-.16),X=p.x-s*back+c*side,Z=p.z-c*back-s*side
    fling(X,.12+.1*rnd(),Z,p.vx*.35-s*(1+2*rnd())+(rnd()-.5)*1.6,.7+1.9*rnd(),p.vz*.35-c*(1+2*rnd())+(rnd()-.5)*1.6)
    if(rnd()<.45)mist.spawn(false,X,.24,Z,p.vx*.22+(rnd()-.5),.35+.5*rnd(),p.vz*.22+(rnd()-.5),.9+.6*rnd(),.20+.16*min(1,skid*.3),.9+.8*rnd())
   }
  })
 }
 const flew=crash.settle(dt,mover,hull,cam.position);({vx,vz,omega}=mover);chassis.omega=omega
 // Light things don't end a slide.
 for(const k of flew)impact=max(impact,min(k.mass<60?1.1:3,k.force*heft(k.mass)))
 for(const p of sleds){if(p.moving||p.resting===false){p.resting=!p.moving;p.draw();p.traced=false;shoved=true}if(p.struck>.8){heat?.hit(p,p.struck);wreck(p)}p.struck=0;if(p.alarm>0)wail(p,dt)}
 crew.forEach((p,i)=>rivalAt.value[i]?.set(p.x,p.z,sin(p.yaw),cos(p.yaw)))
 passing?.forEach((o,i)=>{const p=i?crew[i-1]:{x,z,vx,vz};o.x=p.x;o.z=p.z;o.speed=hypot(p.vx,p.vz)})
 shards?.update(dt)
 if(sparks){
  // Steel on steel or stone. A blow throws them out from where it landed, and
  // a scrape draws them along for as long as it goes on.
  for(const h of met)if(flinty.has(h.made)){
   const y=lift+max(.35,min(.75,(h.low+min(h.top,1))/2)),hard=h.speed>5?h.speed*2.4:0,rub=h.along>4?h.along*.45:0
   if(hard+rub>1)sparks.burst(hard+rub,h.x,y,h.z,vx*.45+h.wx*2,1.2+h.speed*.12,vz*.45+h.wz*2,2+h.speed*.28)
  }
  // A bumper that hangs by one end drags on bare tarmac.
  if(speed>7&&(fallen.front>.12&&fallen.front<9||fallen.rear>.12&&fallen.rear<9)&&rnd()<dt*26){
   const f=fallen.front>.12&&fallen.front<9?-1:1,v=f<0?-hull.nose+.25:hull.tail-.25,c=cos(yaw),s=sin(yaw),X=x+.7*c+v*s,Z=z-.7*s+v*c
   if(footing.at(X,Z)>.3&&pack.sample(X,Z)<.012)sparks.burst(4,X,above(X,Z)+.03,Z,vx*.5,.9,vz*.5,1.6)
  }
  sparks.update(dt,cam.aspect)
 }
 // Once everything lies still the shadows on the snow are drawn anew.
 const settled=ruin?.news();if(loose?.news()||settled||shoved&&!sleds.some(p=>p.moving)){
  const list=[...loose.scars(),...ruin.scars()];for(const p of sleds)if(p.moved&&!p.traced){p.traced=true;for(const [a,b] of [p.home,[p.x,p.z]])list.push({x0:a-6,z0:b-6,x1:a+6,z1:b+6})}
  shoved=false;yard?.retrace(list,(a,b)=>loose.dark(a,b)||ruin.dark(a,b))
 }
 for(const h of met)if(h.speed>.35)hear(h.made,h.speed*(h.made==='snow'?.8:1),h.x,h.z)
 // Metal that is dragged along something hard, for as long as it lasts.
 if((rubbed-=dt)<0){const h=met.find(h=>h.along>2.4&&(h.made==='metal'||h.made==='pole'||h.made==='rail'));if(h){rubbed=.42+.2*rnd();hear('scrape',min(9,h.along*.6),h.x,h.z)}}
 for(const e of loose?.listen()??[])hear(e.kind,e.force,e.x,e.z)
 met.sort((a,b)=>b.force-a.force)
 if(met[0]?.force>1.5)knock.hit(met[0])
 if(met[0]?.force>1){rig.jolt(met[0].force,cl(-met[0].nu+(rnd()-.5)*.4,-1,1));peek.seen(met[0])}
 for(const h of met.slice(0,2))if(h.force>1.5&&(!h.broke||h.kind==='tree'))strike(h)
 if(ruin){
  const paint_=cars[choice].paint.color.toArray(),seen=new Set
  for(const h of met){if(seen.has(h.o??h))continue;seen.add(h.o??h);if(h.broke||h.force>1.1)ruin.strike(h,paint_,mover);else ruin.graze(h,paint_)}
  const left=ruin.brush(mover,hull);vx*=left;vz*=left;ruin.update(dt)
  const over=ruin.bumped;if(over){impact=max(impact,1.4);rig.jolt(over.tree?1.5:3,.3)}
  Object.assign(mover,{x,z,yaw,vx,vz,omega});if(edge>1.6)drifts.ram(mover,hull,edge);edge=0
  const held=drifts.step(dt,mover,hull);({vx,vz,omega}=mover);chassis.omega=omega;if(held>2.5)impact=max(impact,min(2.4,held*.13))
  if(drifts.news&&speed<1.2&&(rested+=dt)>.7){rested=0;yard?.retrace(drifts.scars(),(a,b)=>loose.dark(a,b)||ruin.dark(a,b))}else if(speed>=1.2)rested=0
 }
 if(film){const h=met.find(h=>h.kind==='tree'&&h.force>1.2);if(h&&loads.length<4)shower(h);if(loads.length)unload(dt)}
 met.length=0
}
const shownTime=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0').replace('.',',')
function judge(dt){
 crashed(dt)
 const me={x,z,yaw,vx,vz,speed,slip,hand:handbrake(),impact}
 if(!heat?.busy)for(const e of referee.update(dt,me))chime=e.kind==='end'?3+e.medal:e.kind==='point'?2:e.kind==='start'?1:chime
 if(swayPoles?.(dt,me))impact=max(impact,.9)
 const now=referee.view(),news=hunt.view(dt,!!referee.running)
 if(news?.fresh)chime=5 // One more troll is down. The clock starts with the first of them.
 if(trolls.length){
  const n=trolls.reduce((a,t)=>a+(t.loose?1:0),0);hunted.show-=dt;if(hunted.n&&!hunted.done)hunted.time+=dt
  if(n>hunted.n){hunted.n=n;hunted.show=4.2;chime=2;if(n===trolls.length&&!hunted.done){hunted.done=true;const r=referee.award('troll',max(1,600-hunted.time),'Alla trollen ligger ner');chime=3+(r?.medal??0)}}
 }
 const chase=hunted.show>0&&!hunted.done?{state:'run',t:trials.find(t=>t.id==='troll'),score:hunted.n+' av '+trolls.length,note:shownTime(hunted.time)+(hunted.n===1?', klockan går':''),bar:hunted.n/trolls.length,medal:0}:null
 board.draw(news??chase??(heat?.busy?{t:trials[0],...heat.view()}:now))
 const {man,felled,score}=snowmen.update(dt,me)
 if(man!==null){impact=max(impact,1.6);vx*=.93;vz*=.93;hear('snow',7)}
 // The skittles are small. A slide goes on right through them.
 if(felled){impact=max(impact,.9);vx*=.985**felled;vz*=.985**felled;hear('snow',4+felled)}
 if(score===snowmen.pins.length&&badges.got('strike'))chime=6
 // Untouched snow in front of the car, off the roads and the yards.
 const ahead=reverse?-3:3,ax=x-sin(yaw)*ahead,az=z-cos(yaw)*ahead
 Object.assign(me,{spin:chassis.spin,reverse,pop:bang,man:man===null?man:man+FIRST,score,carts:loose?.tally.carts,torn:loose?.tally.shelters,sides:dented.size,model:choice,deep:plan.paved(ax,az)>.6?pack.sample(ax,az):0,busy:throttle>.05,
  night:climate.night.value>.9,storm:mode===3,clear:mode===0,golds:trials.filter(t=>referee.saved[t.id]?.medal===3).length});bang=0
 for(const e of badges.update(dt,me)){
  if(e.kind==='won'){album.won(e.id);chime=7;pat=.8;decorate();if(e.id==='granen'){spruce?.clear();spruce?.stand()}}
  else if(e.kind==='tree'){chime||=2;badges.carrying?spruce?.load(body):spruce?.drop({...me,omega,vx0:before[0],vz0:before[1]},body)}
  else if(e.kind==='step')chime||=2
 }
 before[0]=vx;before[1]=vz;spruce?.update(dt,x,z)
 album.draw(dt,badges.view(),!!referee.running)
}
// The picture stands still while a page lies on top of it.
function rest(b){
 overlay=b;clear()
 if(b)motor?.pause();else if(playing&&!muted)motor?.unlock()
}
// Start over. As long as the plate shows a challenge that means the start of
// the challenge, and from there the start of the game.
function restart(){const t=referee.view()?.t;if(t&&hypot(x-t.at[0],z-t.at[1])>2)jumpTo(t.at);else reset()}
function jumpTo(at){
 if(!playing)show(true);else reset()
 ;[x,z,yaw]=at;view=yaw
 stand()
}
// The ground under the car. Round the lake it rises and leans where the course
// goes ashore, and a crest that is taken fast enough lets go of the wheels.
// aloft: how far they have let go, from nought to one.
let lift=0,fall=0,flight=0,aloft=0,climb=0,bank=0
function stand(dt=0){
 if(atLake&&world){
  const sn=sin(yaw),cs=cos(yaw),b=body.userData.spec.base*.5,t=.74
  const nose=rise(x-sn*b,z-cs*b),tail=rise(x+sn*b,z+cs*b),left=rise(x-cs*t,z+sn*t),right=rise(x+cs*t,z-sn*t)
  const ground=(nose+tail)/2,up=atan2(nose-tail,2*b),side=atan2(right-left,2*t)
  if(dt){
   const rate=cl((ground-(stand.ground??ground))/dt,-9,9);fall-=9.81*dt
   if(lift+fall*dt>ground){lift+=fall*dt;flight+=dt}
   else{
    const blow=rate-fall
    if(flight>.09&&blow>.7){impact=max(impact,blow*.42);heave-=min(.075,blow*.024)}
    lift=ground;fall=rate;flight=0
   }
   aloft=cl((lift-ground-.03)/.05,0,1)
   climb=approach(climb,up,mix(24,1.6,aloft),dt);bank=approach(bank,side,mix(24,.8,aloft),dt)
  }else{lift=ground;climb=up;bank=side;fall=flight=aloft=0}
  stand.ground=ground
  const c=Math.tan(climb),k=Math.tan(bank);uni.lie.value.set(cs*k-sn*c,-sn*k-cs*c,lift)
 }
 car.rotation.order='YXZ';car.position.set(x,lift,z);car.rotation.set(climb,yaw,bank)
}
const clock120=drivingClock()
function reset(){clock120.reset();met.length=coming.length=shaken.length=0;crash?.reset();heat?.reset(x,z);Object.assign(hunted,{n:0,time:0,show:0,done:false});ruin?.reset();if(drifts){drifts.reset();terrain.heal();edge=0}crush.nose=crush.rear=0;for(const p of sleds)if(p.moved){p.shed(false);p.alarm=0;p.car.own.awake.value=p.car.awake;damage.repair(p.car.group);p.torn=null;p.draw();p.moved=false}yard?.restore();shards?.clear();loads.length=0;if(damage){damage.repair(body);darken()}fallen.front=fallen.rear=fallen.lid=steam.left=0;knock.reset();for(const g of [engineBay,innerSide])if(g){g.removeFromParent();for(const o of g.children){o.geometry.dispose();o.material.dispose()}}engineBay=innerSide=null;sparks?.clear();dented.clear();peek.reset();feedback.stop();referee.reset();badges.reset();bang=0;album.clear();snowmen.stand();spruce?.clear();trip++;footBrake=false;body.userData.residue.value.set(.043,.043,0,0);chassis=chassisSet[choice];chassis.reset(trim);hull=Object.assign(forms[choice],{mass:chassis.mass,offset:chassis.offset,turn:chassis.inertia});driveUnit.reset(chassis.model);exhaustFlash.clear();rig.reset();signal=flash=axis=pedalDisplay=0;sticks.clear();if(body.userData.rs)body.userData.rs.rotation.z=0;lastReflection=-1;impact=0;clearTrail();pack.reset();heave=snowPitch=snowRoll=plough=body.position.y=0;for(let w of wheels){w.pickup.value=.058;w.lastX=null;w.bank=w.powder=w.sink=w.air=w.specks=0;w.pivot.position.y=w.radius} lampRig.reset();delayR=heavy=0;for(let w of wheels)w.pivot.rotation.y=0;[x,z,yaw]=zones[0].at;view=yaw;vx=vz=omega=steer=throttle=speed=slip=roll=pitch=0;rpm=chassis.rpm;gear=chassis.gear;grip=.5;reverse=false;stand();body.rotation.set(0,0,0)}
function clearTrail(){previous=null;wheelMarks?.clear();mark=marks.count=0;grainPos.fill(0);mist.clear();flying?.clear();crumbs?.clear();breath=roofFlakes=roofMist=0;soot.reset();reek=sooty=0;stains?.clear()}
// Obstacles sorted into squares of eight metres. Each is in every square that
// it is within three metres of, so the badges can see what the car just missed.
const squares=new Map(),none=[]
for(const o of obstacles){
 const [cx,cz]=o,far=o[5]?hypot(o[2],o[3]):0,w=max(o[2],far),h=max(o[3],far)
 for(let i=Math.floor((cx-w-3)/8);i<=(cx+w+3)/8;i++)for(let j=Math.floor((cz-h-3)/8);j<=(cz+h+3)/8;j++){const k=i*4096+j;squares.has(k)?squares.get(k).push(o):squares.set(k,[o])}
}
const nearby=(x,z)=>squares.get(Math.floor(x/8)*4096+Math.floor(z/8))??none
// Everything that the car can run into: what stands firm, what comes loose and
// the parked cars, which are pushed along. See crash.js.
const shards=world?createShards({kit:world.kit,at:above,coarse:isTouch}):null
const sparks=world?createSparks({scene,at:above,coarse:isTouch}):null,flinty=new Set(['metal','pole','rail','stone'])
const loose=world?createBreakables({kit:world.kit,cart:world.cart,far:world.far,at:above,scene,blots,coarse:isTouch,burst:burstSnow,chips:(...a)=>shards.fling(...a),
 shelters:obstacles.filter(o=>o[4]==='shelter'),walls:(a,b)=>nearby(a,b).filter(o=>!o.off)}):null
// The marks that a crash leaves on everything that stays where it is, and what
// it takes to bring down a fence or a thin tree.
if(world)for(const o of obstacles){if(o[4]==='fence')Object.assign(o,{give:3.2,take:900});if(o[4]==='stones')Object.assign(o,{give:7,take:4200});if(o[4]==='straw')Object.assign(o,{give:3.6,take:1500});if(o[4]==='hedge')Object.assign(o,{give:3.4,take:900});if(o[4]==='rail')Object.assign(o,{give:7.5,take:2400});if(o[4]==='tree'){const t=world.woods.near(o[0],o[1]);if(t)Object.assign(o,treeGives(t.h))}}
const ruin=world?createRuin({world,scene,obstacles,trees,at:above,coarse:isTouch,burst:burstSnow,chips:(...a)=>shards.fling(...a),hear:(...a)=>hear(...a),fallen:(...a)=>crushed(...a)}):null
// Deep snow is no wall: the car ploughs through it. See drifts.js.
const drifts=world?createDrifts({height:terrain.height,carve:terrain.carve,free:(a,b)=>plan.inside(a,b),thrown:s=>ploughed(s)}):null
for(const o of obstacles)if(world&&(o[4]==='bale'||o[4]==='heap'&&heaps.some(([a,b])=>a===o[0]&&b===o[1])))o.off=true
const sleds=fleet?.sleds?.(obstacles.slice(standing))??[]
// The camera looks out for the shelters as long as they stand, and for what is
// left of them afterwards.
if(loose){watch(obstacles.filter(o=>o[4]==='shelter'));rig.ground=(x,z)=>max(above(x,z),loose.lid(x,z))-lift}
const crash=createCrash({nearby,loose,parked:sleds,ground:(a,b)=>upon(above,a,b,.7),ice:(a,b)=>cl(-footing.at(a,b)*1.6,0,1)}),forms=models.map((m,i)=>formOf(m,winterModels[m]||classicSpecs[m]||nineties[m]||variants[m],chassisSet[i])),mover={},met=[]
// The others in the heat in Kisa: five of the parked cars have a driver.
const crew=folkrace?sleds.filter((p,i)=>guests[i]?.rival):[]
const heat=crew.length?createHeat({cars:crew,line:lines[0].line,start:zones[0].at,finish:finishLine,plan}):null
if(heat)startNumbers({cars:crew,canvas,numbers:guests.filter(g=>g.rival).map(g=>g.name.split('|')[1])})
const thrown=crew.map(()=>0)
// The ruts of the others. Where they cut a corner through the snow it is
// pressed down for good, and the one who comes next has it easier.
const treads=crew.map(()=>Array.from({length:4},()=>({x:NaN,z:0,rolled:0})))
function rut(p,i){
 if(!wheelMarks)return
 const v=hypot(p.vx,p.vz),s=sin(p.yaw),c=cos(p.yaw),seen=v>.5&&hypot(p.x-x,p.z-z)<(isTouch?31:44),skid=abs(p.vx*c-p.vz*s)
 treads[i].forEach((w,k)=>{
  if(!seen){w.x=NaN;return}
  const side=(k%2?1:-1)*(p.size.w-.17),along=k<2?.75-p.size.tail:p.size.nose-.75,X=p.x+s*along+c*side,Z=p.z+c*along-s*side,l=hypot(X-w.x,Z-w.z)
  if(l<.10)return
  if(l<3){
   const deep=pack.sample(X,Z);w.rolled+=l
   wheelMarks.add(4+i*4+k,w.x,w.z,X,Z,.20,min(1,.66+deep*1.6),min(1,skid*.17),w.rolled,cl(skid*.12,0,.6)*(k%2?1:-1),.35+min(.65,deep*4+skid*.08),'studded')
   if(k<2&&deep>.03)pack.crush(X,Z,-(Z-w.z)/l,(X-w.x)/l,(k%2?1:-1)*.25)
  }
  w.x=X;w.z=Z
 })
}
// Whom the audience in the stand looks at: the one who plays, and the others.
const passing=world?.crowd?[null,...crew].map(()=>({x:9999,z:9999,speed:0})):null
if(passing)world.racing.list=passing
// What is heard of the three nearest: how loud, from where, and how they rev.
function others(){
 return crew.map((p,i)=>{
  const dx=p.x-cam.position.x,dz=p.z-cam.position.z,d=hypot(dx,dz),v=hypot(p.vx,p.vz),out=heat.crew[i].out,gears=[0,8,13,18.5,26];let g=1;while(g<4&&v>gears[g])g++
  const rpm=out?0:v<1?1050+(heat.state==='count'?1500+900*sin(time*5+i*2):0):2300+3900*(v-gears[g-1]*.55)/(gears[g]-gears[g-1]*.55)
  return [out?0:.62/(1+(d/9)**1.5),d>2?(cos(view)*dx-sin(view)*dz)/d*min(1,d/6):0,rpm/30*(1+.03*i),v<1?.25:.9]
 }).sort((a,b)=>b[0]-a[0]).slice(0,3)
}
// The trolls in the woods, and how long it has taken since the first one fell.
const trolls=skogen&&!folkrace&&world?world.kit.things.filter(t=>t.kind==='troll'):[],hunted={n:0,time:0,show:0,done:false}
// How much shorter the car is after its crashes, and the size that is left.
const crush={nose:0,rear:0};let hull=forms[0]
// What the badges see: everything that still stands, where it stands now.
const closeTo=(x,z)=>{const list=nearby(x,z).filter(o=>!o.off);for(const p of sleds)if(p.moved&&!list.includes(p.box)&&hypot(p.x-x,p.z-z)<12)list.push(p.box);return list}
let approach=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k)),angle=a=>atan2(sin(a),cos(a))
function drive(dt){
const pedal=keys.KeyW||keys.ArrowUp?1:max(sticks.pedal,controls?.gas||0)
const pressure=keys.KeyS||keys.ArrowDown?1:max(-sticks.pedal,controls?.brake||0)
pedalDisplay=pressure>0?-pressure:pedal
const gas=pedal>.01,stop=pressure>.01,hand=handbrake()
// Standard axes are positive right. Our steering rack is positive left.
const stick=controls?.steer||0
const digital=Number(!!(keys.KeyA||keys.ArrowLeft))-Number(!!(keys.KeyD||keys.ArrowRight))
const input=cl(axis+sticks.steer-stick+digital+knock.pull*min(1,speed/8),-1,1)
beam=approach(beam,high?1:0,26,dt)
let fx=-sin(yaw),fz=-cos(yaw),rx=-fz,rz=fx,u=vx*fx+vz*fz,l=vx*rx+vz*rz
// Preserve each control's return rate when the driver lets go.
if(testing||digital)analogSteer=false
else if(sticks.steering||stick)analogSteer=true
chassis.rack(dt,input,false,analogSteer,u)
steer=chassis.steer
speed=hypot(u,l);kilometres[choice]+=speed*dt*.001;slip=atan2(l,max(1.6,abs(u)))
if(!stop||gas||hand){delayR=0;reverse=false}
else if(!reverse){
 // A broadside slide can have next to no forward velocity.
 // A resting thumb can hold the car on the brake. A deliberate pull
 // engages reverse, then even light pressure can be used to creep back.
 const request=sticks.pedal>=0||Math.round(pressure*100)>=50||controls?.brake>.01
 delayR=request&&u<.22&&abs(l)<.65?delayR+dt:0
 reverse=delayR>=.4
}
const brake=gas&&u<-.4?pedal:stop&&!reverse?pressure:0
footBrake=!!brake||!!(chassis.engine.electric&&hand)
const open=(gas||reverse)&&!brake
throttle=approach(throttle,open?(reverse?pressure:opening(pedal,chassis.cruise,chassis.model,trim)):0,pedalRate(open),dt)
const partial=pedal>0&&pedal<.87
const spool=driveUnit.step(dt,gas,reverse||stop||(hand&&!chassis.fwd)||brake,rpm,throttle,trim,partial)
for(let i=0;i<4;i++)chassis.contacts[i].bank=wheels[i].bank||0
chassis.step(dt,u,l,x,z,-fx,rx,hold,throttle,spool,trim,brake,hand,reverse,plough)
grip=chassis.grip
omega=mix(chassis.omega,omega,aloft)
vx+=dt*(fx*chassis.ax+rx*chassis.ay)*(1-aloft);vz+=dt*(fz*chassis.ax+rz*chassis.ay)*(1-aloft)
// Slopes pull at the car. Snow holds one that has been left standing.
if(lift&&(speed>.35||gas||reverse)){const pull=9.81*(1-aloft)*dt;vx-=pull*uni.lie.value.x;vz-=pull*uni.lie.value.y}
if(heavy>.001){
 let resist=Math.exp(-heavy*(1.05+.08*speed)*dt)
 vx*=resist;vz*=resist;omega*=Math.sqrt(resist)
}
yaw+=omega*dt
x+=vx*dt+chassis.offset*(fx+sin(yaw))
z+=vz*dt+chassis.offset*(fz+cos(yaw))
Object.assign(mover,{x,z,yaw,vx,vz,omega})
const wallHit=bankContact(mover,hull,plan)
if(wallHit){impact=max(impact,wallHit);edge=max(edge,wallHit)}
const turning=omega,struck=crash.touch(mover,hull,damage?.mirrors(body));({x,z,vx,vz,omega}=mover)
if(struck.length&&abs(omega-turning)>.5)chassis.tossed=1
for(const h of struck){
 if(h.mirror){
  if(!coming.some(([other])=>other.mirror===h.mirror))coming.push([h])
  continue
 }
 impact=max(impact,h.kind==='shelter'?h.force:h.speed);met.push(h)}
rpm=chassis.rpm;gear=chassis.gear;roll=chassis.roll;pitch=chassis.pitch
chassis.omega=omega
followSnow(dt);knock.step(dt);body.rotation.set(pitch+snowPitch+knock.p,0,roll+snowRoll+knock.r);stand(dt)
for(let j=0;j<4;j++){
 const w=wheels[j],t=chassis.contacts[j]
 w.pivot.rotation.y=t.angle
 w.turning=t.velocity/chassis.rolling;w.wheel.rotation.x-=dt*w.turning
}
if(body.userData.rs)body.userData.rs.rotation.z=steer*chassis.travel
// Follow the path through a drift. Anticipate a turn while the tyres
// grip, then release the lead so countersteering doesn't jerk the camera.
const forward=cl(u/4,0,1),sliding=cl((abs(slip)-.04)*2.4,0,1)
const path=yaw-cl(slip,-1.24,1.24)*(.78+.09*sliding)*forward
const lead=cl(omega*.075,-.079,.079)*(1-sliding)*forward
const swing=angle(path+lead-view)*(1-Math.exp(-dt*(7.6-2.2*sliding)))
view+=cl(swing,-2.58*dt,2.58*dt)
}
// While the title shows nobody drives. The car is put where the stage wants it
// and everything that follows from its motion works as on the road.
function lead(dt,p){
 ({x,z,yaw,vx,vz,omega}=p);view=yaw
 const fx=-sin(yaw),fz=-cos(yaw),u=vx*fx+vz*fz,l=vx*-fz+vz*fx
 speed=hypot(u,l);slip=atan2(l,max(1.6,abs(u)));throttle=.86;rpm=4400;reverse=false;roll=p.roll;pitch=p.pitch
 Object.assign(chassis,{spin:p.spin,powerSlip:min(.75,p.spin*.1),slide:abs(slip),slip,omega})
 followSnow(dt);body.rotation.set(pitch+snowPitch,0,roll+snowRoll);car.position.set(x,0,z);car.rotation.y=yaw
 for(const w of wheels){
  const front=w.z<0;w.pivot.rotation.y=front?p.lock:0
  w.turning=(speed*(front?1:cos(slip))+(chassis.awd||front===chassis.fwd?p.spin:0))/chassis.rolling;w.wheel.rotation.x-=dt*w.turning
 }
 if(body.userData.rs)body.userData.rs.rotation.z=p.lock/chassis.lock*chassis.travel
 trail()
}
// The driver's seat: 0 outside, 1 in the seat and 2 close to the glass.
const cockpit=film?createCockpit({shade,around,climate,coarse:isTouch}):null
let seat=0,shownSeat=0
function sit(dt,a){
 const inside=!!cockpit&&seat>0&&playing&&!stage.leads
 const place=inside?seat:0;rig.inside=inside
 if(place!==shownSeat){shownSeat=place;if($('hud').dataset)$('hud').dataset.seat=place}
 if(!inside){cockpit?.leave();return}
 film.lens.set(0,0,0,0)
 cockpit.enter(body,{color:cars[choice].paint.color.getHex(),boost:charged(trim,models[choice]),diesel:chassis.engine.diesel})
 cockpit.aim(cam,dt,{mode:seat,slide:a-yaw,side:-speed*omega,push:chassis.ax,shake:rig.shake,motion:rig.intensity})
 cockpit.update(dt,{reverse,signal,power:chassis.drivePower-chassis.regenPower,assist:chassis.stability,kmh:speed*3.6,rpm,bar:charged(trim,models[choice])?driveUnit.pressure:-.5,hour:$('dial').hour??12,wheel:body.userData.rs?.rotation.z??0,km:odometers[choice]+kilometres[choice],trip:kilometres[choice],hand:handbrake(),high,flash,cold:-6,snowing:max(0,mode-1),broken:!!crash})
}
const instruments=cluster($('dial')),kilometres=models.map(()=>0)
let assistLamp=false
const spinLamp=$('spinLamp')
let spinLevel=0
function gauge(){
 // Three steps with hysteresis so the lamp doesn't flicker between
 // levels. A sideways slide alone never lights it.
 const spin=chassis.powerSlip,assist=chassis.stability>(assistLamp?.045:.10)
 if(assist!==assistLamp){
  assistLamp=assist
  spinLamp.title=assist?'Förarstöd aktivt':'Hjulspinn'
  spinLamp.setAttribute?.('aria-label',spinLamp.title)
 }
 const level=spin>(spinLevel===3?.67:.78)?3:spin>(spinLevel>=2?.34:.46)?2:assist||spin>(spinLevel?.06:.16)?1:0
 if(level!==spinLevel){
  spinLevel=level
  spinLamp.setAttribute?.('data-level',String(level))
 }
 if(!testing)sticks.draw(steer,pedalDisplay,reverse,handbrake(),delayR/.4,chassis.roadAngle,chassis.lock)
 if($('hud').dataset?.size==='2'||shownSeat===1)return
 instruments(choice,models[choice]<500||models[choice]===544,speed*3.6,rpm,reverse?'R':chassis.engine.electric?'D':'D'+gear,handbrake(),high,kilometres[choice],flash,charged(trim,models[choice])?driveUnit.pressure:null,$('hud').dataset?.mode==='rpm',chassis.engine.diesel?chassis.engine.powerAt+200:0,Math.round((chassis.drivePower-chassis.regenPower)*chassis.engine.kw))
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
// Older tracks stay as ribbons. Close to the car the snow itself has the marks.
if(wheelMarks)marks.material.onBeforeCompile=shader=>{
 shader.uniforms.trackInfo={value:wheelMarks.info[1]}
 shader.vertexShader='varying vec2 trackAt;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ntrackAt=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;')
 shader.fragmentShader='varying vec2 trackAt;uniform vec4 trackInfo;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  vec2 away=abs(trackAt-trackInfo.xy)/trackInfo.z;diffuseColor.a*=smoothstep(.42,.475,max(away.x,away.y))*trackInfo.w;`)
}
const stamp=new T.Object3D(),tintMark=new T.Color()
stamp.rotation.order='YXZ'
marks.instanceMatrix.setUsage(T.DynamicDrawUsage)
// Establish the INSTANCING_COLOR program and reserve the full tyre track
// ring during garage startup. The first tyre impression now updates 4 slots.
if(R.isWebGLRenderer){
 marks.setColorAt(0,tintMark)
 marks.instanceColor.setUsage(T.DynamicDrawUsage)
}
let rolled=0
function trail(){if(aloft>.4){previous=null;return}
if(!previous||hypot(previous.x-x,previous.z-z)>3){previous={x,z,yaw};return}
if(hypot(previous.x-x,previous.z-z)<.21)return
const start=mark%1800,sn=sin(yaw),cs=cos(yaw),prevSn=sin(previous.yaw),prevCs=cos(previous.yaw)
rolled+=hypot(previous.x-x,previous.z-z)
for(let side of [-1,1])for(let s of [-1,1]){
const spec=body.userData.spec,offset=side*spec.base*.5,track=halfTrack(spec,side)
const driven=chassis.awd||(side<0)===chassis.fwd
const u=x+sn*offset+s*track*cs,v=z+cs*offset-s*track*sn
const a=previous.x+prevSn*offset+s*track*prevCs,b=previous.z+prevCs*offset-s*track*prevSn
if(wheelMarks){
 // Angle between where the tyre points and where it is going.
 const heading=yaw+(side<0?wheels[s<0?0:2].pivot.rotation.y:0),way=atan2(a-u,b-v)
 const skid=abs(sin(way-heading)),deep=pack.sample(u,v),spun=driven?chassis.powerSlip:0
 const push=cl(sin(heading-way)*1.4,-.8,.8),loose=min(1.25,(.24+deep*4.2)*(1+skid*.9+spun*.5))
 if(atDepot)wheelMarks.add(side+1+(s+1)/2,a,b,u,v,chassis.spec.width+.15*skid,min(1,.8+deep*1.6),min(1,skid*1.3+spun),rolled,push,loose)
 else{
  // The wheel mesh and the four chassis contacts are ordered FL, RL, FR, RR.
  // Use actual rotation so the inner and outer wheels roll different lengths.
  const index=s+1+(side+1)/2,t=chassis.contacts[index],w=wheels[index]
  const locked=w.turning===0&&speed>.7,slide=locked?1:min(1,skid*1.3+spun+(t.brakeSlip||0))
  const ice=(atLake?plan.ice(u,v)>.65:footing.at(u,v)<-.32)?cl(1-(deep-.002)/.026,0,1):0
  const score=(chassis.tyre==='ice'?.40:chassis.tyre==='studded'?.29:.18)+.21*slide
  const pressure=mix(min(1,.80+deep*1.6),score,ice)
  const roll=-w.wheel.rotation.x*chassis.rolling
  // The stamp’s right edge becomes the car’s left edge in reverse.
  wheelMarks.add(index,a,b,u,v,chassis.spec.width,pressure,slide,roll,cos(heading-way)<0?-push:push,loose*(1-ice),chassis.tyre)
 }
}
let o=stamp,ha=pack.sample(a,b)+hill(a,b),hb=pack.sample(u,v)+hill(u,v),length=hypot(u-a,v-b)
 o.position.set((u+a)/2,(ha+hb)*.5+.012,(v+b)/2)
 o.rotation.set(-pi/2-atan2(hb-ha,length),atan2(u-a,v-b),0)
 o.scale.set(chassis.spec.width+.047*min(1,abs(slip)),hypot(length,hb-ha)+.038,1);o.updateMatrix();if(R.isWebGLRenderer){
 let onSnow=snow(u,v)
 const scuff=driven?min(1,chassis.powerSlip+abs(slip)):abs(slip)*.52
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
// Snow smoke, crumbs in the air and lumps that have landed.
const mist=film?makePowder({R,air,coarse:isTouch,light:lightField,ground:snowOn,loader}):makeMist(lightField)
const flying=film?makeGrains({above:foreground,light:lightField,most:isTouch?4200:9000}):null
const crumbs=film?makeCrumbs({scene,light:lightField,focal:{get value(){return foreground.uniforms.focal.value*film.share}},most:isTouch?420:1200}):null
// The processor moves its own crumbs one by one.
const grains=film?0:isTouch?2180:4390,grainPos=new Float32Array(grains*3),grainVel=new Float32Array(grains*3)
const grainChip=grains&&!atDepot?new Uint8Array(grains):null
let speck=0,breath=0,roofFlakes=0,roofMist=0
// A computer has room for more snow smoke than a phone. The plain round clouds
// of the processor have to be larger to hang together.
const dust=isTouch?1:1.25,plump=film?1:1.35
// A crumb leaves the tyre. Where and when it comes down is known at once, so
// after this only the graphics card has to think about it.
function fling(px,py,pz,ax,ay,az,chip=false){
 if(!film){
  const i=speck++%grains*3;if(grainChip)grainChip[i/3]=chip
  grainPos[i]=px;grainPos[i+1]=py;grainPos[i+2]=pz;grainVel[i]=ax;grainVel[i+1]=ay;grainVel[i+2]=az;return
 }
 const own=flying.own(),rest=landing(px,py,pz,ax,ay,az,own,climate.storm.value,above)
 flying.spawn(px,py,pz,ax,ay,az,rest.time,chip)
 if(!chip&&(own>.93||own>.62&&own<.70))crumbs.drop(rest.x,rest.y,rest.z,time+rest.time)
}
// A ball of rolled snow is hit: a cloud, a shower of grains and a few jets the
// way the car is going.
// much: how much snow there is in it.
function burstSnow(px,py,pz,r,car,much=1){
 const n=(film?isTouch?34:70:60)*much,k=min(1,.35+car.speed*.09)
 for(let i=0;i<n;i++){
  const a=rnd()*2*pi,h=rnd()*2-1,l=Math.sqrt(1-h*h),out=(1.4+4.2*rnd())*k,push=.35+.85*rnd()
  fling(px+cos(a)*l*r,py+h*r,pz+sin(a)*l*r,car.vx*push+cos(a)*l*out,(.8+3.9*rnd())*k+h*.9,car.vz*push+sin(a)*l*out)
 }
 for(let i=0;i<(film?isTouch?5:7:3)*much;i++){
  const a=rnd()*2*pi,push=.45+.75*rnd(),out=1.6+2.2*rnd()
  mist.spawn(false,px+cos(a)*r*.6,py-hill(px,pz)+(rnd()-.5)*r,pz+sin(a)*r*.6,car.vx*push+cos(a)*out,.9+2.6*rnd()*k,car.vz*push+sin(a)*out,.9+1.2*rnd(),.78+.22*rnd(),(1.6+1.7*rnd())*(.62+r)*(.4+.6*much))
 }
}
function powder(dt,sn,cs){
 if(playing&&!overlay&&(speed>.72||chassis.spin>1.3))for(let w of wheels){
  const side=Math.sign(w.pivot.position.x),front=w.z<0
  const depth=w.powder,fast=min(1,speed*.095)
  const drift=min(1,abs(slip)*1.18+abs(omega)*.18+.41*chassis.slide)
  const spin=chassis.awd||front===chassis.fwd?chassis.powerSlip:0,wall=w.bank||0
  if(aloft>.4)continue
  const surface=snow(w.px,w.pz)
  // A pair of narrow, fast fans starts at the contact patches, even
  // before the car gets moving. Clear ice throws fewer, finer grains.
  const thrown=spin*(.16+.49*surface)
  let force=min(1.52,depth*1.32+surface*((front?.043:.089)+drift*(front?.28:.65))+thrown+(front?.07:.17)*drift)
  // A hard contact dislodges only a little material, mostly under slip.
  // Sample each tyre separately when two wheels cut into a bank.
  const chips=w.chips
  if(chips)force=min(force,(skogen?.04:.023)*fast+.16*drift+.14*spin)
  if(force<.025)continue
  let ejection=(fast+.39*heavy+.46*spin)*(.24+force)
  // Incoming loose snow goes over the shoulders of the tyres. A sliding
  // axle throws most of the powder toward the outside of its track.
  let slide=(vx*cs-vz*sn+omega*w.z)
  let amount=force*min(1.37,fast+.38*heavy+.85*spin)
  if(chips)amount*=skogen?.33:.54
  w.specks+=dt*amount*(isTouch?1500:2700)
  // A cloud for every half metre makes the trail hang together at speed.
  if(chips)w.air+=dt*amount*(front?25:42)*dust
  else{
   w.air+=dt*(film?(min(front?30:50,amount*(front?34:54)*(1-.42*spin))+speed*(front?.7:1.7)*min(1,force*7))*dust:amount*(front?55:74)*(1-.26*spin))
   w.jet=(w.jet||0)+dt*min(1.2,amount*1.5)*(front?9:28)*dust
  }
  const jet=spin*min(12,chassis.spin)
  // The driven front tyres throw snow along their steering angle.
  const lateralJet=front?jet*sin(w.pivot.rotation.y)*(reverse?-1:1):0
  // The clouds count their height from the ground, the grains from the ice.
  let base=chips?.038+w.sink:.073+w.sink+depth*.097,up=hill(w.px,w.pz)
  while(w.specks>=1){
   w.specks--
   let scatter=rnd(),off=(rnd()-.5)*.24
   // The leading axle cuts a bow wave in a bank. Fine grains trail
   // along the rut while the heavier pieces tumble out of the lip.
   const bow=wall*(front?1:.21)*min(1,speed*.18)
   const clump=(film?flying.own():(speck*.618034)%1)>.863
   let sideKick=side*(.91+(1.97+3.1*depth+drift*1.4+3.3*bow)*rnd())-slide*.57
   let back=(reverse?-1:1)*((.18+rnd()*.67)*speed+jet*(.58+.49*scatter))-bow*4.2
   sideKick+=side*spin*(.72+1.34*scatter)+lateralJet*(.58+.49*scatter)
   const lift=chips?.18+(.65+ejection+.33*drift+.39*spin)*scatter*scatter:
    .46+(1.07+2.24*ejection+1.26*depth+drift*.85+bow*2+spin*(.7+surface))*scatter**(clump?1.18:1.75)
   fling(w.px+sn*off+cs*side*(.08+rnd()*.073),base+up+rnd()*(chips?.052:.16),w.pz+cs*off-sn*side*(.08+rnd()*.073),
    sn*back+cs*sideKick+vx*.49,lift,cs*back-sn*sideKick+vz*.49,chips)
  }
  // Sheets of snow straight from the tyre.
  while(w.jet>=1){
   w.jet--
   if(!film)continue
   const back=(reverse?-1:1)*(.55*speed+jet*(.8+.3*rnd()))+.6,kick=side*(.5+1.3*rnd()+2.2*depth+wall*2)-slide*.62+side*spin*.8+lateralJet*.9
   mist.spawn(false,w.px+cs*side*.10,base+.02,w.pz-sn*side*.10,sn*back+cs*kick+vx*.30,.32+(.8+.9*ejection+1.6*depth+.7*spin)*(.30+.70*rnd()),cs*back-sn*kick+vz*.30,
    .40+.26*rnd()+.12*depth,min(1,.48+.62*force)*(front?.5:1),(.80+.035*speed+.45*force)*(.75+.5*rnd())*(front?.8:1),2+(rnd()<.5))
  }
  while(w.air>=1){
   w.air--
   let kick=side*(.82+rnd()*1.78+depth*(1.06+3.67*rnd())+drift*1.31+wall*1.2)-slide*.49
   let back=(reverse?-1:1)*((.12+rnd()*.41)*speed+jet*.64)-wall*(front?2:0)
   kick+=side*spin*.96+lateralJet*.64
   if(chips){
    // Damp grit settles at once. The finer spray off the ice hangs a
    // fraction longer, always below the snow fan from an adjacent bank.
    mist.spawn(false,w.px+cs*side*.17,base+.04,w.pz-sn*side*.17,
     sn*back+cs*kick+vx*.38,.15+.46*rnd(),cs*back-sn*kick+vz*.38,
     (skogen?.28:.41)+.21*rnd(),(.088+.43*force)*(front?.68:1),(.48+.42*rnd())*plump,4+(rnd()<.5))
    continue
   }
   mist.spawn(false,w.px+cs*side*.17,base+.04,w.pz-sn*side*.17,
    sn*back+cs*kick+vx*.38,.25+(film?.72:1)*(.84+depth*3.1+spin*1.22+wall*1.44)*rnd(),cs*back-sn*kick+vz*.38,
    (film?.82:1.05)+depth*.6+rnd()*.7-.15*spin,min(1,.12+.95*force)*(.62+.55*rnd())*(front?.72:1),(1.15+depth*1.2-.2*spin)*(.65+.8*rnd())*plump)
   if((!front||spin>.15)&&rnd()<(film?.13:.24)+spin*.10){
    // Fine mist stays suspended after larger chunks have hit the ground.
    mist.spawn(false,w.px+cs*side*.17,base,w.pz-sn*side*.17,
     sn*back*.56+cs*kick*.59+vx*.31,.57+1.8*rnd()+depth*.61,cs*back*.56-sn*kick*.59+vz*.31,
     2.2+rnd()*1.3,.17+.17*depth,2.5+depth*.8+rnd()*1.4)
   }
  }
 }
 for(let i=0;i<grainPos.length;i+=3){
  if(grainPos[i+1]<=0)continue
  const drag=dt*(.34+1.19*(1-(i/3*.618034)%1))
  grainVel[i]+=(.74+climate.storm.value*3.23-grainVel[i])*drag
  grainVel[i+2]+=(-climate.storm.value-grainVel[i+2])*drag
  grainVel[i+1]-=(9.81+grainVel[i+1]*.27)*dt
  grainPos[i]+=grainVel[i]*dt;grainPos[i+1]+=grainVel[i+1]*dt;grainPos[i+2]+=grainVel[i+2]*dt
  if(grainPos[i+1]<.71&&grainVel[i+1]<0&&grainPos[i+1]<=pack.sample(grainPos[i],grainPos[i+2])+.012)grainPos[i+1]=-2
 }
 flying?.update(time)
}
// Only material stripped from the roof gets into the wake. Use the
// existing airborne pools so this adds no render passes or textures.
const lip=new V
function roofWake(shed){
 if(!playing||shed<=0)return
 roofFlakes+=shed*(isTouch?102:178);roofMist+=shed*(isTouch?11:15)
 if(roofFlakes<1&&roofMist<1)return
 const edge=roofEdge(models[choice]),sn=sin(yaw),cs=cos(yaw)
 const lateral=vx*cs-vz*sn+omega*edge.z,forward=-vx*sn-vz*cs
 const side=cl(-lateral/max(2,speed)*1.6,-1,1)
 while(roofFlakes>=1||roofMist>=1){
  const cloud=roofMist>=1
  if(cloud)roofMist--;else roofFlakes--
  const k=mix(2*rnd()-1,Math.sign(side),abs(side)*.8)
  const lipZ=forward<0?-.19:edge.z
  const along=mix(lipZ,.06,rnd()*abs(side))
  lip.set(k*edge.half,edge.y+.036-.025*k*k,along).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
  const px=x+sn*lip.z+cs*lip.x,pz=z+cs*lip.z-sn*lip.x
  const across=k*(.4+rnd()*1.25)-lateral*.46
  const downwind=forward*(.37+.35*rnd())
  const ax=vx+cs*across+sn*downwind,az=vz-sn*across+cs*downwind
  if(cloud)mist.spawn(false,px,lip.y-body.position.y,pz,ax,.32+rnd()*.41,az,.53+rnd()*.34,.23,.69+rnd()*.54)
  else fling(px,lip.y+lift,pz,ax,.63+rnd()*1.33,az)
 }
}
const outlet=new V
// The diesel, see soot.js. How black it is just now, the clouds that are due,
// and what has fallen on the snow.
const soot=new Soot,stains=film&&world?sootMarks({scene,at:above,coarse:isTouch}):null
let reek=0,sooty=0
function smoke(dt,ox,oz,sn,cs){
 reek=playing?soot.step(dt,{throttle,rpm,limit:chassis.engine.limit,shift:chassis.shift>0&&chassis.spec.manual}):0
 if(reek<.015)return
 sooty+=dt*(3+(isTouch?29:38)*reek)
 while(sooty>=1){
  sooty--
  const jet=.8+1.1*rnd()+reek*1.9,across=(rnd()-.5)*(.5+1.5*reek)
  mist.spawn(true,ox+sn*jet*dt*rnd(),outlet.y+.03*rnd(),oz+cs*jet*dt*rnd(),
   sn*jet+cs*across+vx*.88+climate.storm.value*1.5,.25+rnd()*.9+reek*.65,cs*jet-sn*across+vz*.88,
   2.2+1.6*rnd()+1.2*reek,min(.94,(.30+.80*reek)*(.74+.42*rnd())),1.2+1.2*rnd()+1.6*reek,16+(rnd()<.5))
 }
 // Most of what is heavy enough to fall lands about a metre behind the car.
 const reach=.35+reek*(.5+.9*rnd());stains?.fall(dt/(1+speed*speed*.6),ox+sn*reach,oz+cs*reach,yaw,reek,rnd)
}
function plume(dt){
 let sn=sin(yaw),cs=cos(yaw)
 powder(dt,sn,cs)
 exhaustFlash.update(dt,body,car,vx,vz)
 const fire=exhaustFlash.p
 uni.flame.value.set(fire.x+sn*.33,fire.y,fire.z+cs*.33,exhaustFlash.energy*(1-.7*climate.day.value))
 // Cold, moisture-rich exhaust. Each puff is born at the actual outlet,
 // inherits the car's velocity and then decelerates toward the crosswind.
 let revs=cl((rpm-820)/4500,0,1),load=throttle*.73+revs*.27
 let pulse=sin(time*13.4+sin(time*3.1)*.52)
 let flow=chassis.engine.electric?0:(24+load*23+revs*9)*(1+.22*pulse+.12*sin(time*6.2))
 // A diesel burns with air to spare, so there is less water in what it breathes
 // out, and none that can be seen through the soot.
 const oily=trim===DIESEL;if(oily)flow*=.8*(1-.85*reek)
 // Simulated clouds have more to them than round ones, so fewer are needed,
 // and in the garage only a thin veil, which leaves the car in view.
 if(film)flow*=.46
 breath+=dt*flow+(exhaustFlash.energy>.5?exhaustFlash.energy*dt*(film?50:130):0)
 outlet.copy(body.userData.outlet).multiply(body.scale).applyEuler(body.rotation).add(body.position)
 let ox=x+sn*outlet.z+cs*outlet.x,oz=z+cs*outlet.z-sn*outlet.x
 while(breath>=1){
  breath--
  let age=breath/flow,jet=.96+.36*rnd()+load*3.27+exhaustFlash.energy*6.4+.22*pulse,across=(rnd()-.53)*(.58+load*1.52)+sin(time*7.9)*.26
  mist.spawn(true,ox+age*sn*jet,outlet.y+.02*rnd(),oz+age*cs*jet,
   sn*jet+cs*across+vx*.66+climate.storm.value*1.86,.086+rnd()*.37+load*.16,cs*jet-sn*across+vz*.66,
   1.89+rnd()*.87+load*.19,(film?(playing?.31:.24)+.36*load:.65+.29*load)*(.84+.16*pulse)/(1.+speed*.057),(1.51+.73*rnd()+load*.61)*(film?1.12:1))
 }
 // A radiator that has been hit boils for a while.
 if(steam.left>0){
  steam.left-=dt;const rate=min(1,steam.left/9)*(isTouch?9:16),f=forms[choice]
  for(steam.due+=dt*rate;steam.due>=1;steam.due--){
   const u=(rnd()-.5)*.9,v=-f.nose+.34+.25*rnd();mist.spawn(true,x+u*cs+v*sn,.74+.1*rnd(),z-u*sn+v*cs,vx*.55+(rnd()-.5)*.5+climate.storm.value*1.4,.75+.7*rnd(),vz*.55+(rnd()-.5)*.5,1.5+.9*rnd(),.34+.2*rnd(),.9+.7*rnd())
  }
 }
 if(oily)smoke(dt,ox,oz,sn,cs)
 fleet?.breathe?.(dt,x,z,rnd,(...a)=>mist.spawn(true,...a))
 wake(dt)
 world?.breathe?.(dt,x,z,rnd,(...a)=>mist.spawn(true,...a))
 film?mist.update(time):mist.update(dt,x,z,sn,cs,uni.br.value)
}
// What the small pictures around the car are taken of, and what is left out.
const outside=()=>({scene,sky,land,car,layer:MIRROR})
// What the ones out there need to know about the car and about who is looking.
const aimed=new V,passer={say:(...a)=>place.say(...a),eye:cam.position,ahead:aimed,flame:{},spawn:(...a)=>mist.spawn(true,...a),shows:p=>{p.project(cam);return p.z<1&&abs(p.x)<.92&&abs(p.y)<1}}
function wake(dt){
 if(!secrets)return
 cam.getWorldDirection(aimed);const half=Math.tan(cam.fov*pi/360),{p,energy}=exhaustFlash
 Object.assign(passer.flame,{x:p.x,y:p.y,z:p.z,energy})
 watchers?.(dt,cam,x,z,climate.night.value)
 secrets.step(dt,Object.assign(passer,{x,z,vx,vz,speed,playing:playing&&!overlay,zoom:max(1,.8/half),tall:.5*R.domElement.height*(film?.share??1)/half,night:climate.night.value,sky:mode}))
}
// Resolve the 3D view in linear light before lens diffusion and the final display transform.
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
}
const updateWorld=prepareWorld(scene,cars.filter(Boolean),sky,headlight.target,!!film)
const exhaustFlash=makeFlash(scene,glow,film&&mist.spawn)
const noDisplayCars=[]
let cold=!!film
// Build every shader before the first picture. The driver can work on many of
// them at once as long as nobody asks for one, and the page stays awake.
let warming=0
function warm(){
 if(warming===2)return true
 if(warming||!scene.userData.loaded())return false
 warming=1;updateWorld(car);film.resize(worldShare())
 R.setRenderTarget(film.movie)
 const jobs=[R.compileAsync(scene,cam),wheelMarks.prepare(),air.prepare(cam),foreground.prepare()]
 R.setRenderTarget(null)
 Promise.race([Promise.all(jobs),new Promise(go=>setTimeout(go,20000))]).catch(()=>{}).then(()=>{warming=2})
 return false
}
let waited=0
function drawFrame(dt){
 rig.update(cam,dt,playing&&!overlay,x,z,yaw,speed,time,beam,[0,.09,.63,1.24][mode])
 if(!film)return R.render(scene,cam)
 if(stage.loading&&!warm())return
 // The frames behind the curtain say nothing about how fast the device is.
 if(!fixedScale&&!stage.loading)pace.frame(dt,playing&&!overlay,!yard.ready)
 // The mirror and main view use the same poses. Update transforms once.
 updateWorld(car);rig.turn(wheels,playing&&!overlay)
 shade.update(cars[choice],playing?noDisplayCars:cars.filter(Boolean),sun.position,lamp.position,x,z,sun.intensity,1-climate.day.value)
 scene.matrixWorldAutoUpdate=false
 wheelMarks.update(x,z)
 yard.look(x,z)
 if(stage.loading)yard.step(isTouch?2:8)
 scene.userData.bake()
 // A phone gets the picture in the ice in one frame and the shadows and the
 // surroundings in the next, so that no frame has to wait for all of them.
 const mirroredNow=reflect()
 if(!isTouch||!mirroredNow){
  // The lamps work out their shadows a little at a time. Every time takes a
  // part of a picture, so a device that has nothing to spare takes them seldom.
  if(!stage.loading&&(dt<.024||++waited>1)){waited=0;yard.step()}
  around.step(outside(),x,z,[beam.toFixed(1),uni.br.value,uni.rv.value].join())
 }
 frontUnit.aim(cam,body)
 world.update(cam);world.crowd?.update(seconds.value,cam.position);fleet?.update(cam);snowmen.view(cam.position);blots.flush()
 land.prepare(cam);verge?.prepare(cam)
 film.resize(worldShare())
 cold=false
 R.setRenderTarget(film.movie);R.render(scene,cam);R.setRenderTarget(null)
 verge?.finish();land.finish()
 scene.matrixWorldAutoUpdate=true
 air.render(cam);film.develop();foreground.render(dt)
}

const shownRate={on:false,changed:null}
select(max(0,models.indexOf(parked.model)))
garage=openGarage({cars,feedback,onPedalFeel:sticks.setPedalFeel,onSteerFeel:sticks.setSteerFeel,pick:n=>stage.refocus(()=>select(n)),onResults:()=>menu.results(),setPigment,choice:()=>choice,trimFor:i=>tunes[i],onSky(hour,mode){skyChange(hour,mode);menu.weather(hour,mode)},onCamera:i=>{rig.view=i>2?0:i;seat=max(0,i-2)},seats:!!cockpit,onRate(on){shownRate.on=on;shownRate.changed?.()},onMotion:i=>rig.intensity=[0,1,1.54][i],jump:jumpTo,best:()=>referee.saved,finds:secrets&&hunt.got,onPause:rest})
$('albumLink').onclick=album.open;$('contests').onclick=garage.openTrials;menu.results();decorate()
// The lake from above, in a corner of the picture.
const overview=atLake?lakeMap({get:$}):null
// Optional local readout. Use unmodified frame timestamps, not the clamped
// physics delta. The gauge is inactive by default and sends no measurements.
function frameMeter(){
 const el=$('frameStats')
 let enabled=testing||launchOptions.get('fps')==='1'||shownRate.on
 let total=0,n=0,previous=null
 const times=new Float64Array(512)
 function clear(){total=n=0;previous=null;el.textContent='… FPS'}
 function toggle(on=!enabled){enabled=on;el.hidden=!on;clear()}
 shownRate.changed=()=>toggle(shownRate.on)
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
   el.textContent=Math.round(1000*n/total)+' FPS   '+(R.isWebGLRenderer?Math.round(quality()*100)+' %':'CPU')+'\nP95 '+p95.toFixed(1).replace('.',',')+' ms'
   total=n=0
  }
 }
 return {update,toggle,reset:clear}
}
const meter=frameMeter()
function benchmarkStep(j){
 // Look ahead along a clockwise circle on the open part of the car park.
 const u=x-26,v=z+6,t=atan2(-v,u)-.51,aim=atan2(u-16*cos(t),v+16*sin(t))
 axis=cl(angle(aim-yaw)*1.57-omega*.18,-1,1)
 keys.KeyW=speed<8.4
 keys.Space=j>990&&j<1045
 drive(1/120)
}
const demo=testing?testDrive({
 canvas:R.domElement,gl:!!film,move:benchmarkStep,
 name:()=>modelName(models[choice])+' · '+$('trimName').textContent,
 start(){show(true);beam=1;high=true;meter.reset();last=performance.now()},
 stop(){show(false);meter.reset()}
}):null
if(testing){skyChange(18,3);high=true;beam=1}
// The way into the game: the curtain, the title and the camera of the menu.
stage=createStage({
 cam,film,scene,coarse:isTouch,get:$,beat:()=>music?.time()??null,wake:()=>music?.wake(),uniforms:shared,textures:surfaces,halo,quick:testing||moved,show,
 still:typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches,
 panel:()=>overlay&&!$('glass').hidden?$('panel').getBoundingClientRect():null,shine(on){high=on},park(){playing=false;aboard(false);clear();reset()},// The lamps finish their shadows behind the title. Waiting for all of them
 // kept phones behind the curtain on the car park, which has the most.
 ready:()=>film?!cold:true
})
if(stage.leads){playing=true;aboard(true);$('menu').hidden=true}
let last=performance.now(),time=0
// One bad picture must not stop all the ones after it. Say so if they all are.
let failures=0
function tick(now){
 try{const wait=frame(now);failures=0;return wait}
 catch(e){
  console.error(e);last=now
  if(++failures===20)globalThis.curtain?.fail(e?.message)
  if(failures<400)requestAnimationFrame(tick)
 }
}
R.domElement.addEventListener?.('webglcontextlost',e=>{e.preventDefault();lost(why=>globalThis.curtain?.fail(why))})
function frame(now){
if(demo){
 const done=demo.finished
 demo.update(now)
 if(demo.idle){last=now;requestAnimationFrame(tick);return}
 if(demo.finished){
  if(!done)motor?.pause()
  requestAnimationFrame(tick);return
 }
}
meter.update(now)
sticks.check()
readControls()
let dt=cl((now-last)/1000,0,R.isWebGLRenderer?.08:.148);last=now;time+=dt
if(stage.leads){const steps=stage.steps(dt);for(const p of steps)lead(dt/steps.length,p)}else
if(playing&&!overlay){if(!demo){
 const elapsed=clock120.advance(dt,drive)
 if(elapsed>0)judge(elapsed)
}
trail();
updateMotor(false,now)
if(damage&&!damage.work(isTouch?2.5:4)){while(coming.length)comeLoose(...coming.shift());if(shaken.length)shakeOff(...shaken.shift())}
// A little every picture, so that the first crash doesn't have to wait.
if(damage?.prepare(body,dt<.02?4:2)&&speed>1){
 // The parked cars close by are cut ahead of time as well, one after the other.
 let best=null,away=34;for(const p of sleds){const d=hypot(p.x-x,p.z-z);if(d<away&&!p.cut){away=d;best=p}}
 if(best&&damage.prepare(best.car.group,dt<.02?3:1.5))best.cut=true
}}
if(!playing&&showFront)orbit+=angle(2.23-orbit)*(1-Math.exp(-7*dt))
let a=playing?view+peek.step(dt):yaw+orbit+.59+(inspect.active?0:.064*sin(time*.27))
rig.lift=lift;rig.slope=playing&&!stage.leads?climb*cos(yaw-a)*.42:0
rig.pose(cam,dt,playing,x,z,a,speed,omega,slip,heave,roll,plough,time,isTouch||innerWidth<=950||innerHeight<=550,yaw-a,playing?chassis.jab:0)
if(!playing&&(inspect.lift!==0||inspect.zoom!==1)){
 cam.position.y+=inspect.lift
 cam.lookAt(x,.786+inspect.lift*.078+lift,z)
 cam.fov=2*Math.atan(Math.tan(cam.fov*pi/360)/inspect.zoom)*180/pi
 cam.updateProjectionMatrix()
}
band();stage.camera(dt,{x,z,yaw,angle:a,lift:inspect.lift,zoom:inspect.zoom})
sit(dt,a)
sky.position.copy(cam.position)
if(!playing)beam=approach(beam,high?1:0,26,dt)
pack.follow?.(x,z);pack.flush(R)
updateBeams(dt)
if(!film)R.launchFloor(cam)
uni.pos.value.set(x,z);uni.dir.value.set(-sin(yaw),-cos(yaw));seconds.value=time
if(daylight){daylight.look.cloudTurn.value=(daylight.look.cloudTurn.value+dt*(.00006+.0007*climate.storm.value))%1;daylight.shimmer(time)}
// The two lamps that give most light here become real ones for the car.
let best=0,next=0,first=lampSites[0],runner=first
for(const l of lampSites){
 const d2=(x-l[0])**2+(z-l[2])**2,e=l[3]*(l[3]>.9?1:.5)/(1+d2*(l[3]>.9?.0021:.006))
 if(e>best){runner=first;next=best;first=l;best=e}else if(e>next){runner=l;next=e}
}
const eve=(1-.935*climate.day.value),under=cl(1-(hypot(max(0,abs(x-station.x)-6),max(0,abs(z-station.z)-11))/9),0,1)
lamp.position.set(first[0],first[1]+.1,first[2]);fillLamp.position.set(runner[0],runner[1]+.1,runner[2])
lamp.intensity=(first[3]>.9?1032:300)*eve*(1-under);fillLamp.intensity=(runner[3]>.9?927:270)*eve*cl(next/max(.001,best)*1.6-.25,0,1)
if(daylight){
 // The same tint as on the snow, so that a car under a lamp belongs there.
 const {x:r,y:g,z:b}=glare.lampTint.value
 lamp.color.setRGB(1,g/r,b/r);fillLamp.color.copy(lamp.color);lamp.intensity*=.74;fillLamp.intensity*=.74
}else{lamp.color.set(0xffad5f);fillLamp.color.set(0xff9852)}
if(under>0){fillLamp.position.set(station.x,4.3,z<station.z?57:70);fillLamp.color.set(0xdaefff);fillLamp.intensity=150*under*(1-.68*climate.day.value)}
glare.lampNear.value=cl(best*1.5-.12,0,1)
if(playing&&!stage.leads){gauge();overview?.draw(now,x,z,yaw)}
const pattern=body.userData.spec
 axlePoints.value.set(wheels[2].pivot.position.x,wheels[3].pivot.position.x,.5*pattern.base)
 const lightHeight=uni.lampFront.value.y+lift,slope=Math.tan(climb),reach=-uni.lampFront.value.z+.16
headlight.position.set(x-sin(yaw)*reach,lightHeight+slope*reach,z-cos(yaw)*reach)
headlight.target.position.set(x-sin(yaw)*18,lightHeight-1.6+beam*1.44+cl(pitch+snowPitch,-.037,.037)*8.+slope*18,z-cos(yaw)*18)
headlight.intensity=(18+beam*(models[choice]===745?329:258))*(uni.alive.value.x+uni.alive.value.y)/2
headlight.distance=29+beam*64
headlight.angle=.472-beam*.203
blizzard(dt)
if(film&&!overlay)roofWake(updatePatina(body,dt,mode,speed,playing,x,z))
plume(dt)
const pendingFrame=drawFrame(dt)
if(pendingFrame)return pendingFrame.then(()=>{requestAnimationFrame(tick)})
requestAnimationFrame(tick)}
requestAnimationFrame(tick)
function renderer(){
// The scene already has a multisampled colour and depth target. Only a
// full-screen post pass goes to the canvas. No second MSAA resolve there.
let el=document.createElement('canvas'),gl=el.getContext('webgl2',{antialias:false,depth:false})
if(gl)return new T.WebGLRenderer({canvas:el,context:gl,antialias:false,depth:false})
const terrain=terrainPool()
let c=el.getContext('2d'),W,H,img,buf,depth,fast=null,output
const pending=makeRaster().then(r=>{fast=r}).catch(()=>{fast=null})
let sweep=null,veil=null,exposure=null,chart=null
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
function tri(a,b,d,shine,index,normals,ma,e){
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
const finish=coachLight()
const cullVP=new T.Frustum(),cc=new T.Matrix4(),screenMVP=new T.Matrix4(),print=new T.Matrix4(),snorm=new T.Matrix3(),temp=new T.Vector3(),tempCol=new T.Color(),projected=[]
// Dispatch after physics and camera placement. The CPU can update the
// lights, instruments and all snow particles while the workers shade ice.
let job=null
function launchFloor(cam){
 chart??=siteChart(plan,trees,footing)
 if(!terrain)return
 cam.updateMatrixWorld()
 job=terrain.start(W,H,cam.position,cam.matrixWorld.elements,H*.5/Math.tan(cam.fov*Math.PI/360),x,z,-sin(yaw),-cos(yaw),beam,reverse,uni.br.value,climate.day.value,pixels,data,pack.texture,chart)
}
function render(scene,cam){
updateWorld(car)
let mat=cam.matrixWorldInverse,eye=cam.position,f=H*.5/Math.tan(cam.fov*Math.PI/360),e=cam.matrixWorld.elements
if(fast){
 fast.start(W,H,e,view,pixels)
 buf=fast.rgba
 depth=fast.depth
}
const visibleWindows=car.visible&&body.visible?body.userData.softwareWindows:null
finish.begin(cam,{rgba:buf,depth},W,H,f,climate.day.value,lamp,car)
depth.fill(0,0,W*H);cullVP.setFromProjectionMatrix(cc.multiplyMatrices(cam.projectionMatrix,mat))
let fx=-sin(yaw),fz=-cos(yaw)

if(!job)paintFloor(buf,W,H,eye,e,f,x,z,fx,fz,beam,reverse,uni.br.value,climate.day.value,pixels,data,pack.texture,chart)
function proj(p){let q=-1/p.z;return [W/2+p.x*f*q,H/2-p.y*f*q,q]}

function draw(o,m){
let mvp=screenMVP.multiplyMatrices(mat,m),g=o.geometry,att=g.attributes.position,idx=g.index?.array,ma=o.material
if(o.userData.window)return
if(ma.userData.carFinish)return finish.draw(o)
const pane=o.userData?.lens
if(fast&&!ma.map&&!pane&&fast.draw(g,mvp,snorm.getNormalMatrix(m),f,tempCol.copy(ma.color).convertLinearToSRGB(),ma))return
// Model-view matrices are affine. Keep the inner loop in scalar
// coordinates so there is only one perspective division per vertex.
const pts=projected,mv=mvp.elements
for(let i=0;i<att.count;i++){
 const a=att.getX(i),b=att.getY(i),d=att.getZ(i)
 const t=pts[i]??=([0.1,0.1,0.1,0.1,0.1]),q=-1/(mv[2]*a+mv[6]*b+mv[10]*d+mv[14])
 t[0]=W/2+(mv[0]*a+mv[4]*b+mv[8]*d+mv[12])*f*q
 t[1]=H/2-(mv[1]*a+mv[5]*b+mv[9]*d+mv[13])*f*q
 t[2]=q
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
 tri(pts[a],pts[b],pts[d],shine,a,g.attributes.normal,ma,e)
}}
scene.traverseVisible(o=>{if(!o.isMesh||o==sky||o==ground||o.isInstancedMesh||!cullVP.intersectsObject(o))return;draw(o,o.matrixWorld)})
fixedScenery?.(cullVP,draw)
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
if(visibleWindows)finish.drawWindows(visibleWindows,output)
// Blend tyre prints only once the asynchronous ground strips have joined
// the foreground. Reject distant and out-of-frame quads before projecting.
for(let i=max(0,mark-450);i<mark;i++){
 const start=i%1800*16,d=marks.instanceMatrix.array
 temp.fromArray(d,start+12).applyMatrix4(mat)
 if(temp.z>-.66||temp.z< -58||abs(temp.x)>1-W*.5*temp.z/f||abs(temp.y)>1-H*.5*temp.z/f)continue
 draw(marks,print.fromArray(d,start))
}
c.putImageData(img,0,0);speedFilter()
const modernLamps=body.userData.classicLights?.high
function hidden(u,v,q){
 return u>=0&&u<W&&v>=0&&v<H&&q+.0008<depth[(v|0)*W+(u|0)]
}
function spot(x,y,z,size,color,checkDepth=false){
 const p=temp.set(x,y,z).applyMatrix4(mat)
 if(p.z>-.08)return
 const k=-f/p.z,u=W*.5+p.x*k,v=H*.5-p.y*k,r=size*k
 if(u+r<0||v+r<0||u-r>W||v-r>H||(checkDepth&&hidden(u,v,-1/p.z)))return
 const grad=c.createRadialGradient(u,v,0,u,v,r)
 // Preserve each puff's hue as its alpha falls. Blending towards
 // transparent black gives overlapping snow clouds a sooty rim.
 grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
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
// A distant lamp behind a solid pillar or a door should not shine
// through the silhouette in the garage or while driving.
for(let p of poles){
 c.globalAlpha=1-climate.day.value*.91
 spot(p.x,10.48,p.y,10,'#ff912a32',true);spot(p.x,15.7,p.y,6,'#ff912adb',true)}c.globalAlpha=1
// Soft spill around the entrance, pumps and the closed supermarket.
if(atDepot&&(z<0||abs(z)<30)){
 c.globalAlpha=.73*(1.-climate.day.value*.84)
 for(const sx of [-64,30])spot(sx,4.27,-71.66,6.1,'#f8964045',true)
 for(const sx of [-35,4])spot(sx,1.81,-54.23,3.8,'#ffe7c42e',true)
 spot(-43,6.09,-74.26,14.7,'#ffb74225',true)
 c.globalAlpha=1
}
if(e[8]*fx+e[10]*fz<.1){
 const {stops,backs,turns}=body.userData.rear
 for(const group of [tails,stops,backs,turns]){
  if(group===turns&&!winterModels[body.userData.model])continue
  const tint=group===turns?'#ff83004c':group===backs?'#fff5d84b':'#ff12004a'
  for(const a of group){
   if(!a.visible||!a.material.opacity)continue
   const p=a.getWorldPosition(temp)
   spot(p.x,p.y,p.z,.109+.197*a.material.opacity,tint,true)
  }
 }
}
// The CPU renderer draws no sprites. Place the two halos exactly on
// each pair of bowls, and test the centre against the car's depth.
if(modernLamps){
 const weight=T.MathUtils.smoothstep(e[8]*fx+e[10]*fz,.35,.92)
 if(weight>0){
  const lights=body.userData.classicLights
  c.globalAlpha=weight*(1-.56*climate.day.value)
  for(const s of [-1,1])for(const point of [lights.front,lights.high]){
   const high=point===lights.high
   if(high&&beam<.01)continue
   const p=temp.fromArray(point)
   p.x*=s;p.z-=.02;p.applyMatrix4(body.matrixWorld)
   spot(p.x,p.y,p.z,high?.21*beam:.17+.08*beam,high?'#ffcd803c':'#ffdc8636',true)
  }
  c.globalAlpha=1
 }
}
c.globalCompositeOperation='source-over'
for(let puff of mist.pool)if(puff.life>0){
 let p=puff.position;c.globalAlpha=puff.alpha*(puff.soot?.62:puff.steam?.29:.24)
 spot(p.x,p.y,p.z,puff.radius*.5,puff.shade||'#d7e1ef',puff.steam)}
{
 c.globalAlpha=.78;c.fillStyle='#e2edfa'
 let prevChip=0
 for(let i=0;i<grainPos.length;i+=6)if(grainPos[i+1]>0){
  let [u,v,q]=proj(temp.fromArray(grainPos,i).applyMatrix4(mat))
  if(q>0&&q<1&&u>=0&&u<W&&v>=0&&v<H&&q>depth[(v|0)*W+(u|0)]){
   const chip=grainChip&&grainChip[i/3]
   if(grainChip&&chip!==prevChip){prevChip=chip;c.fillStyle=chip?(skogen?'#897965':'#bde0f7'):'#e2edfa'}
   const size=chip?(skogen?1.35:1.05):1.7
   c.fillRect(u,v,size,size)
  }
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
