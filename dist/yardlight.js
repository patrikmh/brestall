import * as T from './three.module.js'
import {handOver} from './release.js'
import {pass} from './film.js'
import {skogen,atLake,atDepot} from './bana.js'
import {site,cell,siteGLSL,halls,masts,streetLamps,station,shelters,doorways,lampSites} from './site.js'
import {lanterns} from './ammern.js'

// Light that stands still. Every mast, canopy lamp and patch of open sky is
// traced once against the real buildings, carts and parked cars and stored in
// a map of the ground. The snow then gets soft shadows for one texture read.
//   red    sodium light from the masts       green  tungsten from the shop
//   blue   cold light from the filling station
//   alpha  how much of the sky the ground can see
const {sin,cos,PI,sqrt,max,min}=Math
export const CAST=3
// The snow as a net with two metres between the knots. Only places are needed.
function flatland(){
 const n=cell>1?24:2,g=new T.PlaneGeometry(site.w,site.h,site.w/n,site.h/n);g.deleteAttribute('normal');g.deleteAttribute('uv');return handOver(g)
}
const area={w:site.w,h:site.h}
// On the large lake one picture of the shadows could not hold them all. There it
// is only made of what lies this far from the car, and made anew on the way.
const local=cell>1,NEAR=190
// Lamps under the canopies and on the walls, shared with the models of them.
export const stationPanels=[-8,-3.45,0,3.45,8].flatMap(k=>[-1,1].map(s=>[station.x+s*3.35,4.33,station.z+k]))
export const truckPanels=[-5,-1.7,1.7,5].map(k=>[station.truck[0],4.6,station.truck[1]+k])
export const canopyBars=Array.from({length:9},(_,i)=>[7+3*i,3.64,-73.06])
export const dockLamps=[2.6,14.6,26.6,38.6,50.6].map(x=>[x,5.3,-196.3])
export const wallLamps=skogen?Object.entries(halls).flatMap(([k,[x,z,w,d]])=>/barn|hay|mill/.test(k)?[[x,4.2,z+d+.7]]:k==='tower'?[]:k==='church'?[[x+6.8,3,z+d+1]]:[[x+.7,2.2,z+d+1.3],[x-w*.6,1.7,z+d+1],[x+w*.6,1.7,z+d+1]]):[[76,4.6,-178],[76,4.6,-148],[76,4.6,-118],[76,4.6,-90],[-28.8,4.2,-150],[-28.8,4.2,-124],[-17.8,4.8,-181],[38.7,2.7,45.2],[34.4,2.6,37],[205.5,3,50.4],[200,3,59],[129.3,4.6,176],[129.3,4.6,200],[-51.4,4,190],[-51.4,4,214],[149.7,2.2,-174.6],[145.9,1.7,-174.9],[152.1,1.7,-174.9],[171.6,4.2,-175.1]]
// kind 0 is a flood light with its strongest light out to the sides,
// kind 1 a diffuse panel that shines straight down.
const sites=[]
if(!skogen)for(const [x,z] of masts)for(let k=0;k<4;k++)sites.push({at:[x+1.06*sin(k*PI/2),15.5,z+1.06*cos(k*PI/2)],power:.27,kind:0,channel:0,near:.35,far:66,cast:true})
for(const [x,z,u,v] of streetLamps)sites.push({at:[x+u*1.4,7.9,z+v*1.4],power:.8,kind:0,channel:0,near:.3,far:33,cast:true})
if(!skogen)for(const at of [...stationPanels,...truckPanels])sites.push({at,power:.4,kind:1,channel:2,near:.06,far:24,cast:true})
if(!skogen)for(const [x,z] of shelters)for(const s of [-1,1])sites.push({at:[x+1.21*s,2.47,z+.28],power:.34,kind:1,channel:1,near:.05,far:14,cast:true})
if(!skogen)for(const x of doorways)for(const s of [-1,1])sites.push({at:[x+1.6*s,4.3,-72.3],power:.72,kind:1,channel:1,near:.05,far:20,cast:true})
if(!skogen)for(const at of canopyBars)sites.push({at,power:.36,kind:1,channel:1})
if(!skogen)for(const at of dockLamps)sites.push({at,power:.95,kind:0,channel:1})
for(const at of wallLamps)sites.push({at,power:.6,kind:0,channel:1})

// On the lake there are fewer lamps, but they stand at different heights.
const lakeSites=()=>[
 ...lampSites.slice(masts.length).map(([x,y,z])=>({at:[x,y,z],power:.8,kind:0,channel:0,near:.3,far:33,cast:true})),
 ...lanterns().map(([x,y,z,power,kind])=>({at:[x,y,z],power,kind,channel:1,near:.05,far:16}))]

const spread=`
float spread(vec3 site,float kind,vec3 p){
 vec3 d=site-p;
 if(d.y<=.02)return 0.;
 float c=d.y/length(d);
 if(kind>.5)return c*c*c*c;
 float t=acos(min(c,1.));
 return (1.+.45*smoothstep(0.,1.1,t))*c*c*c*(1.-smoothstep(1.06,1.33,t));
}
// The whole glazed front is a tall, dim area light.
float frontage(vec3 p){
 float sum=0.,s=p.z+74.7;
 if(s<=0.)return 0.;
 for(int i=0;i<28;i++){
  float x=-15.+3.25*float(i),shop=x>4.&&x<33.?1.:.4;
  vec3 d=vec3(x-p.x,1.9-p.y,s);
  float q=dot(d,d)+.9;
  sum+=shop*s*2.1/(q*q)*3.25;
 }
 return sum*.42;
}`

export function yardLight({R,scene,coarse,uniforms,field,relief,show=()=>{}}){
 const lit=atLake?lakeSites():sites,tall=atLake?34:18
 const W=skogen?Math.round((coarse?2.2:4.4)*area.w):coarse?1024:2048,H=Math.round(W*area.h/area.w)
 const plain={depthBuffer:false,type:T.HalfFloatType}
 const W2=local?4:W*2,H2=local?4:H*2,sum=new T.WebGLRenderTarget(W,H,plain)
 // The sun gets a finer map of its own. Its sums only exist while it moves.
 let sunSum=null
 const finish={depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:2}
 const map=new T.WebGLRenderTarget(W,H,finish),sunMap=new T.WebGLRenderTarget(W2,H2,{...finish,format:T.RedFormat})
 const shade=new T.Color
 function wipe(target){
  R.getClearColor(shade);const alpha=R.getClearAlpha()
  R.setClearColor(0,0);R.setRenderTarget(target);R.clear();R.setRenderTarget(null)
  R.setClearColor(shade,alpha)
 }
 const depthSize=coarse?[2048,1024]:[4096,2048]
 function depthTarget(){
  const t=new T.WebGLRenderTarget(...depthSize,{format:T.RedFormat})
  t.depthTexture=new T.DepthTexture(...depthSize,T.UnsignedIntType)
  t.depthTexture.compareFunction=T.LessEqualCompare
  t.depthTexture.minFilter=t.depthTexture.magFilter=T.LinearFilter
  wipe(t)
  return t
 }
 const work=depthTarget(),noon=depthTarget()
 for(const t of [sum,map,sunMap])wipe(t)
 // The shadows are looked up where they are needed, so this says sun everywhere.
 if(local){R.getClearColor(shade);const alpha=R.getClearAlpha();R.setClearColor(0xffffff,1);R.setRenderTarget(sunMap);R.clear();R.setRenderTarget(null);R.setClearColor(shade,alpha)}
 const solid=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 // The snow itself also throws shadows when the sun is low.
 const land=new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,uniforms:{depthField:{value:field},relief:{value:relief}},
  vertexShader:`uniform sampler2D depthField,relief;${siteGLSL}
  void main(){vec3 v=vec3(position.x,0.,-position.y)+vec3(SITE.x+SITE.z*.5,0.,SITE.y+SITE.w*.5);
   v.y=.714*texture2D(depthField,fieldUV(v.xz)).r+texture2D(relief,siteUV(v.xz)).r-.05;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
 const country=new T.Scene(),field_=new T.Mesh(flatland(),land)
 field_.frustumCulled=false;field_.layers.enableAll();country.add(field_)
 const common={depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}'}
 const place=`varying vec2 vUV;uniform sampler2D depthField,relief;${siteGLSL}
  vec3 spot(){
   vec2 p=vUV*SITE.zw+SITE.xy;
   return vec3(p.x,.714*texture2D(depthField,fieldUV(p)).r+texture2D(relief,vUV).r+.05,p.y);
  }`
 const spotAt={value:new T.Vector4},kind={value:0},channel={value:new T.Vector4},view={value:new T.Matrix4},bias={value:.002}
 const trace=new T.ShaderMaterial({...common,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  uniforms:{depthField:{value:field},relief:{value:relief},shadow:{value:work.depthTexture},view,site:spotAt,kind,channel,bias},
  fragmentShader:`${place}
  uniform highp sampler2DShadow shadow;uniform highp mat4 view;uniform vec4 site,channel;uniform float kind,bias;
  ${spread}
  void main(){
   vec3 p=spot();
   vec4 h=view*vec4(p,1.);vec3 s=h.xyz/h.w;
   bool inside=h.w>0.&&max(abs(s.x-.5),abs(s.y-.5))<.5&&s.z<1.;
   float lit=inside?texture(shadow,vec3(s.xy,s.z-bias)):kind<1.5?0.:1.;
   gl_FragColor=channel*lit*site.w*(kind<1.5?spread(site.xyz,kind,p):1.);
  }`})
 const batch=40
 const plainLight=new T.ShaderMaterial({...common,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
  uniforms:{depthField:{value:field},relief:{value:relief},list:{value:Array.from({length:batch},()=>new T.Vector4)},info:{value:Array.from({length:batch},()=>new T.Vector2)},front:{value:0}},
  fragmentShader:`${place}
  uniform vec4 list[${batch}];uniform vec2 info[${batch}];uniform float front;
  ${spread}
  void main(){
   vec3 p=spot(),c=vec3(0.);
   for(int i=0;i<${batch};i++){
    vec3 d=list[i].xyz-p;
    if(list[i].w<=0.||dot(d,d)>4900.)continue;
    float e=list[i].w*spread(list[i].xyz,info[i].x,p);
    if(info[i].y<.5)c.r+=e;else if(info[i].y<1.5)c.g+=e;else c.b+=e;
   }
   if(front>.5&&p.z<-10.&&p.z>-75.)c.g+=frontage(p);
   gl_FragColor=vec4(c,0.);
  }`})
 function shine(some,into=sum){
  for(let i=0;i<some.length||!i;i+=batch){
   for(let k=0;k<batch;k++){
    const s=some[i+k];plainLight.uniforms.list.value[k].set(...s?[...s.at,s.power]:[0,0,0,0]);if(s)plainLight.uniforms.info.value[k].set(s.kind,s.channel)
   }
   plainLight.uniforms.front.value=i||!atDepot?0:1
   pass(R,plainLight,into,false)
  }
 }
 // part: where on the map the source lies, when it is only a patch. A patch
 // melts into the old map along its rim, and fades in.
 const store=new T.ShaderMaterial({...common,uniforms:{source:{value:null},scale:{value:new T.Vector4},part:{value:new T.Vector4(0,0,1,1)},old:{value:null},rim:{value:new T.Vector3}},
  fragmentShader:`varying vec2 vUV;uniform sampler2D source,old;uniform vec4 scale,part;uniform vec3 rim;
  void main(){
   vec2 q=(vUV-part.xy)*part.zw;vec4 c=texture2D(source,q);
   float grain=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)/255.;
   gl_FragColor=vec4(sqrt(clamp(c.rgb*scale.rgb*.5,0.,1.)),scale.a<0.?1.:clamp(c.a*scale.a,0.,1.))+grain;
   if(rim.x>0.){vec2 e=min(q,1.-q)/rim.xy;gl_FragColor=mix(texture2D(old,q),gl_FragColor,smoothstep(0.,1.,min(e.x,e.y))*rim.z);}
  }`})
 const plate=new T.ShaderMaterial({...common,uniforms:{source:{value:null}},fragmentShader:'varying vec2 vUV;uniform sampler2D source;void main(){gl_FragColor=texture2D(source,vUV);}'})
 const half=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 const spot=new T.PerspectiveCamera(152,1,.05,60),ortho=new T.OrthographicCamera(-1,1,1,-1,1,400)
 for(const c of [spot,ortho]){c.layers.set(CAST);c.matrixAutoUpdate=false}
 const middle=new T.Vector3(site.x0+site.w/2,3,site.z0+site.h/2),p=new T.Vector3
 // lookAt starts from the matrix, not from the position, so that comes first.
 const aim=(c,at)=>{c.updateMatrix();c.updateMatrixWorld(true);c.lookAt(at);c.updateMatrix();c.updateMatrixWorld(true)}
 // Fit an orthographic view tightly around everything that can cast.
 function face(dir,box={x0:site.x0,z0:site.z0,x1:site.x0+site.w,z1:site.z0+site.h}){
  ortho.position.copy(dir).multiplyScalar(420).add(middle)
  ortho.up.set(0,1,0);if(dir.y>.97)ortho.up.set(0,0,-1)
  aim(ortho,middle)
  const inv=ortho.matrixWorldInverse,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
  for(let i=0;i<8;i++){
   p.set(i&1?box.x1:box.x0,i&2?tall:-.2,i&4?box.z1:box.z0).applyMatrix4(inv)
   p.toArray().forEach((v,k)=>{lo[k]=min(lo[k],v);hi[k]=max(hi[k],v)})
  }
  Object.assign(ortho,{left:lo[0],right:hi[0],bottom:lo[1],top:hi[1],near:-hi[2]-1,far:-lo[2]+1})
  ortho.updateProjectionMatrix()
  return [hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]+2]
 }
 function depth(camera,target,withLand){
  const old=scene.overrideMaterial,auto=scene.matrixWorldAutoUpdate,bg=scene.background,fog=scene.fog
  scene.matrixWorldAutoUpdate=false;scene.background=null;scene.fog=null
  scene.overrideMaterial=solid
  // Let the first render clear. R.clear() alone respects the depth mask, which
  // the pass before has turned off, so old shadows would stay behind.
  R.setRenderTarget(target);R.autoClear=true
  R.render(scene,camera);R.autoClear=false
  if(withLand)R.render(country,camera)
  R.autoClear=true
  R.setRenderTarget(null)
  Object.assign(scene,{overrideMaterial:old,matrixWorldAutoUpdate:auto,background:bg,fog})
 }
 const dir=new T.Vector3,side=new T.Vector3,over=new T.Vector3
 function lampTask(s,into=sum){
  spot.position.set(...s.at);spot.up.set(0,0,-1);spot.near=s.near;spot.far=s.far
  aim(spot,p.set(s.at[0],0,s.at[2]));spot.updateProjectionMatrix()
  depth(spot,work,false)
  view.value.copy(half).multiply(spot.projectionMatrix).multiply(spot.matrixWorldInverse)
  spotAt.value.set(...s.at,s.power);kind.value=s.kind;bias.value=.00035
  channel.value.set(+(s.channel===0),+(s.channel===1),+(s.channel===2),0)
  pass(R,trace,into,false)
 }
 const skyCount=coarse?40:72
 function skyTask(i,into=sum,count=skyCount,box){
  // Cosine-weighted directions, evenly spread over the hemisphere.
  const u=(i+.5)/count,a=i*2.399963,r=sqrt(u)
  dir.set(r*cos(a),sqrt(1-u),r*sin(a)).normalize()
  const [,,deep]=face(dir,box)
  depth(ortho,work,false)
  view.value.copy(half).multiply(ortho.projectionMatrix).multiply(ortho.matrixWorldInverse)
  spotAt.value.set(0,0,0,1);kind.value=2;bias.value=.16/deep;channel.value.set(0,0,0,1)
  pass(R,trace,into,false)
 }
 const sunCount=coarse?6:12
 let sunDone=0,lampsDone=false,quiet=false
 function sunTask(i){
  const a=i*2.399963,r=i?sqrt(i/sunCount)*.0125:0
  side.set(-uniforms.keyDir.value.z,0,uniforms.keyDir.value.x).normalize()
  over.crossVectors(uniforms.keyDir.value,side)
  dir.copy(uniforms.keyDir.value).addScaledVector(side,r*cos(a)).addScaledVector(over,r*sin(a)).normalize()
  const target=i?work:noon,[wide,tall,deep]=face(dir)
  depth(ortho,target,true)
  const m=half.clone().multiply(ortho.projectionMatrix).multiply(ortho.matrixWorldInverse)
  if(!i){
   uniforms.yardSunView.value.copy(m)
   uniforms.yardSunInfo.value.set(1/depthSize[0],1/depthSize[1],.06,1)
  }
  view.value.copy(m);trace.uniforms.shadow.value=target.depthTexture
  spotAt.value.set(0,0,0,1);kind.value=2;bias.value=.075/deep;channel.value.set(1,0,0,0)
  if(!i){sunSum??=new T.WebGLRenderTarget(W2,H2,{...plain,format:T.RedFormat});wipe(sunSum)}
  pass(R,trace,sunSum,false)
  trace.uniforms.shadow.value=work.depthTexture
  sunDone=i+1
  // The stored value is squared again when it is read.
  if(!quiet||sunDone===sunCount){store.uniforms.source.value=sunSum.texture;store.uniforms.scale.value.set(2/sunDone,0,0,-1);pass(R,store,sunMap)}
  if(sunDone===sunCount){sunSum.dispose();sunSum=null}
 }
 // Only what stands near the car. Those who stand in the way of a low sun may
 // well be outside, so the view begins far up along the light.
 const eye={x:0,z:0,at:null}
 function sunNear(){
  eye.at=[eye.x,eye.z];face(uniforms.keyDir.value,{x0:eye.x-NEAR,x1:eye.x+NEAR,z0:eye.z-NEAR,z1:eye.z+NEAR});ortho.near-=260;ortho.updateProjectionMatrix();depth(ortho,noon,false)
  uniforms.yardSunView.value.copy(half).multiply(ortho.projectionMatrix).multiply(ortho.matrixWorldInverse);uniforms.yardSunInfo.value.set(1/depthSize[0],1/depthSize[1],.06,1)
 }
 function look(x,z){
  eye.x=x;eye.z=z
  if(local&&uniforms.yardSunInfo.value.w&&!sunQueue.length&&eye.at&&Math.hypot(x-eye.at[0],z-eye.at[1])>NEAR*.3)sunQueue.push(sunNear)
 }
 // Until the tracing has finished the lamps shine through everything.
 function rough(){
  wipe(sum)
  shine(lit)
  store.uniforms.source.value=sum.texture;store.uniforms.scale.value.set(1,1,1,-1)
  pass(R,store,map)
 }
 const lampTasks=[()=>{
   wipe(sum)
   shine(lit.filter(s=>!s.cast))
  },...lit.filter(s=>s.cast).map(s=>()=>lampTask(s)),...Array.from({length:skyCount},(_,i)=>()=>skyTask(i)),()=>{
   store.uniforms.source.value=sum.texture;store.uniforms.scale.value.set(1,1,1,1/skyCount)
   pass(R,store,map);sum.dispose();lampsDone=true
  }]
 let sunQueue=[]
 uniforms.yardSun.value=noon.depthTexture
 // calm: the old shadows stay until all of the new ones are ready.
 function relight(calm=false){
  quiet=calm;sunQueue=uniforms.keyTint.value.length()>.002?local?[sunNear]:Array.from({length:sunCount},(_,i)=>()=>sunTask(i)):[]
  if(!sunQueue.length){
   uniforms.yardSunInfo.value.w=0
   if(!local)wipe(sunMap)
  }
 }
 // Something has been knocked down or pushed away. The ground around it is
 // traced again, a little in every picture, and laid over the old map. dark(x,z)
 // tells whether a lamp there has been broken.
 let saved=null,patches=[],queue=[],dark=()=>false
 function patchTasks(box){
  const at=(v,a,n,N)=>max(0,min(N,Math.round((v-a)/n*N))),i0=at(box.x0,site.x0,site.w,W),i1=at(box.x1,site.x0,site.w,W),j0=at(box.z0,site.z0,site.h,H),j1=at(box.z1,site.z0,site.h,H),w=i1-i0,h=j1-j0
  if(w<6||h<6)return []
  const reach=s=>sqrt(max(0,box.x0-s.at[0],s.at[0]-box.x1)**2+max(0,box.z0-s.at[2],s.at[2]-box.z1)**2),works=s=>!dark(s.at[0],s.at[2]),count=coarse?20:36,fades=14;let part,before
  return [()=>{
    part=new T.WebGLRenderTarget(w,h,plain);part.viewport.set(-i0,-j0,W,H);part.scissorTest=true;wipe(part)
    shine(lit.filter(s=>!s.cast&&works(s)&&reach(s)<60),part)
   },...lit.filter(s=>s.cast&&works(s)&&reach(s)<s.far*.8).map(s=>()=>lampTask(s,part)),...Array.from({length:count},(_,i)=>()=>skyTask(i,part,count,box)),()=>{
    before=new T.WebGLRenderTarget(w,h,{depthBuffer:false});before.viewport.set(-i0,-j0,W,H);plate.uniforms.source.value=map.texture;pass(R,plate,before)
   },...Array.from({length:fades},(_,k)=>()=>{
    const u=store.uniforms;u.source.value=part.texture;u.scale.value.set(1,1,1,1/count);u.part.value.set(i0/W,j0/H,W/w,H/h);u.old.value=before.texture;u.rim.value.set(9/w,9/h,(k+1)/fades)
    map.scissor.set(i0,j0,w,h);map.scissorTest=true;pass(R,store,map,false);map.scissorTest=false;map.scissor.set(0,0,W,H)
    u.part.value.set(0,0,1,1);u.rim.value.set(0,0,0);u.old.value=null;if(k===fades-1){part.dispose();before.dispose()}
   })]
 }
 function retrace(boxes,broken=()=>false){
  if(!lampsDone||!boxes.length)return false
  if(!saved){saved=new T.WebGLRenderTarget(W,H,{depthBuffer:false});plate.uniforms.source.value=map.texture;pass(R,plate,saved)}
  dark=broken
  // Patches that touch each other become one, or the seams would show.
  for(let box of boxes){
   for(let again=true;again;){again=false;patches=patches.filter(q=>{if(q.x0>box.x1||q.x1<box.x0||q.z0>box.z1||q.z1<box.z0)return true;again=true;box={x0:min(q.x0,box.x0),z0:min(q.z0,box.z0),x1:max(q.x1,box.x1),z1:max(q.z1,box.z1)};return false})}
   patches.push(box);queue=queue.filter(q=>!q.started&&patches.includes(q.box)||q.started);queue.push({box,tasks:null,started:false})
  }
  if(uniforms.keyTint.value.length()>.002)relight(true)
  return true
 }
 // Everything stands where it did.
 function restore(){
  if(!saved||!patches.length)return
  patches=[];queue=[];plate.uniforms.source.value=saved.texture;pass(R,plate,map);relight(true)
 }
 // Trace a little every frame, the sun before the lamps.
 function step(count=coarse?1:3){
  if(!sunQueue.length&&!lampTasks.length&&!queue.length)return true
  // Details that are hidden at a distance still throw shadows.
  show(true)
  while(count-->0){
   const task=sunQueue.shift()??lampTasks.shift();if(task){task();continue}
   const q=queue[0];if(!q)break
   if(!q.started){q.started=true;q.tasks=patchTasks(q.box)}
   q.tasks.shift()?.();if(!q.tasks.length)queue.shift()
  }
  show(false)
  return !sunQueue.length&&!lampTasks.length&&!queue.length
 }
 rough()
 return {map,sunMap,step,look,relight,retrace,restore,get ready(){return lampsDone&&!sunQueue.length}}
}
