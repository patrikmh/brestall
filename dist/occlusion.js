import * as T from './three.module.js'

// Ambient visibility and cast shadows for the car on screen. Both are measured
// from the finished bodywork, so there is no painted map to keep in step when
// a mirror, a lamp or a bumper changes.
//
// The visibility field is a small volume around the car. Every cell stores how
// much of the surroundings it can see and in which direction the opening lies
// (the first four spherical harmonics). One filtered fetch then gives diffuse
// occlusion along the normal and specular occlusion along the reflection.
const cells=[48,40,96],tiles=[12,8]
const reach=3.12

// Collect the solid parts before they are merged by material. Badges, screws
// and hairline mouldings cost triangles without casting anything that can be
// seen. calibrate() reshapes this mesh together with the body.
export function casterMesh(body,skip=null,smallest=.16,thinnest=.034){
 const points=[],faces=[],box=new T.Box3(),size=new T.Vector3(),p=new T.Vector3()
 for(const o of body.children){
  const g=o.geometry,m=o.material
  if(!o.isMesh||!g||!m||m.transparent||m.isShaderMaterial||m.map||g.type==='ExtrudeGeometry'||g.type==='TubeGeometry'&&g.parameters.radius<.0185||skip?.includes(o))continue
  o.updateMatrix()
  if(!g.boundingBox)g.computeBoundingBox()
  const [,mid,long]=box.copy(g.boundingBox).applyMatrix4(o.matrix).getSize(size).toArray().sort((a,b)=>a-b)
  if(long<smallest||mid<thinnest)continue
  const base=points.length/3,at=g.attributes.position
  for(let i=0;i<at.count;i++){p.fromBufferAttribute(at,i).applyMatrix4(o.matrix);points.push(p.x,p.y,p.z)}
  if(g.index)for(const i of g.index.array)faces.push(base+i)
  else for(let i=0;i<at.count;i++)faces.push(base+i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces)
 const caster=new T.Mesh(g,new T.MeshBasicMaterial())
 caster.visible=false;caster.userData.noBatch=true
 return caster
}

// How far a dent has moved a corner of the bodywork, see damage.js. A car that
// is whole has no such list, and then the numbers are zero, zero, zero and one.
export const dentShift=`
#ifndef DENT_SHIFT
#define DENT_SHIFT
attribute vec4 shift;
#endif
`
// A lens that has been smashed: splinters with bright edges, half of them gone,
// and the dark inside of the lamp behind.
export const shatterGLSL=`
vec3 shatter(vec3 lit,vec2 p){
 vec2 cell=floor(p),f=fract(p);float a=9.,b=9.,who=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 c=vec2(float(x),float(y)),h=fract(sin(vec2(dot(cell+c,vec2(127.1,311.7)),dot(cell+c,vec2(269.5,183.3))))*43758.5453);
  float d=length(f-c-h);
  if(d<a){b=a;a=d;who=fract(h.x*7.3+h.y*3.7);}else if(d<b)b=d;
 }
 float seam=b-a,rim=1.-smoothstep(.015,.05+fwidth(p.x),seam),gone=step(.44,who);
 return mix(lit*(.42+.5*who)+vec3(.34,.38,.42)*rim*(.3+who),lit*.10+vec3(.010,.011,.013)+vec3(.10,.11,.12)*rim*.5,gone);
}
`
// Declarations and the shared lookup. Injected in every material on the cars.
const declare=`
varying vec3 dented;
uniform highp sampler3D skyField;
uniform mat4 intoField;
uniform vec3 fieldLow,fieldSpan;
`
const casting=`
uniform highp sampler2DShadow sunMap,lampMap;
uniform mat4 sunView,lampView;
uniform vec4 shadowInfo;
float castShade(highp sampler2DShadow map,mat4 view,vec3 w,float soft){
 vec4 h=view*vec4(w,1.);
 vec3 s=h.xyz/h.w;
 // Ground beyond the far plane still lies in the long shadow of the car.
 if(max(abs(s.x-.5),abs(s.y-.5))>=.5||s.z<=0.)return 1.;
 s.z=min(s.z,.9999);
 float turn=6.283185*fract(52.982919*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float lit=0.;
 for(int i=0;i<SHADE_TAPS;i++){
  float r=sqrt((float(i)+.5)/float(SHADE_TAPS))*soft,a=turn+float(i)*2.399963;
  lit+=texture(map,vec3(s.xy+r*vec2(cos(a),sin(a)),s.z-shadowInfo.z));
 }
 return lit/float(SHADE_TAPS);
}
`
// The same question on the car itself. Where the light only grazes a panel the
// samples follow the slope of the metal, so that it does not shade itself.
const onPanel=`
float panelShade(highp sampler2DShadow map,mat4 view,vec3 w,float soft){
 vec4 h=view*vec4(w,1.);vec3 s=h.xyz/h.w,a=dFdx(s),b=dFdy(s);
 float area=a.x*b.y-a.y*b.x;
 vec2 slope=abs(area)<1e-12?vec2(0.):vec2(b.y*a.z-a.y*b.z,a.x*b.z-b.x*a.z)/area;
 slope*=min(1.,2.6/max(.001,length(slope)));
 if(max(abs(s.x-.5),abs(s.y-.5))>=.5||s.z<=0.)return 1.;
 float turn=6.283185*fract(52.982919*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),lit=0.;
 for(int i=0;i<SHADE_TAPS;i++){
  float r=sqrt((float(i)+.5)/float(SHADE_TAPS))*soft,a=turn+float(i)*2.399963;vec2 o=r*vec2(cos(a),sin(a));
  lit+=texture(map,vec3(s.xy+o,min(s.z+dot(slope,o),.9999)-shadowInfo.z));
 }
 return lit/float(SHADE_TAPS);
}
`
const measure=`
 // A dent lies inside the car as it was measured, so look where it used to be.
 vec3 shadeWorld=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition-dented;
 vec3 shadeNormal=inverseTransformDirection(normal,viewMatrix);
 vec3 fieldNormal=normalize(mat3(intoField)*shadeNormal);
 vec4 skyView=texture(skyField,((intoField*vec4(shadeWorld,1.)).xyz+fieldNormal*.055-fieldLow)/fieldSpan);
 vec3 opening=(skyView.yzw-.5)*.5;
 vec3 fieldRay=normalize(mat3(intoField)*inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix));
 float openSky=clamp(skyView.x+2.*dot(opening,fieldNormal),0.,1.);
 float openRay=clamp(skyView.x+3.*dot(opening,fieldRay),0.,1.);
 vec2 castLight=mix(vec2(1.),vec2(panelShade(sunMap,sunView,shadeWorld+shadeNormal*.014,shadowInfo.x),panelShade(lampMap,lampView,shadeWorld+shadeNormal*.014,shadowInfo.y)),shadowInfo.w);
 // Four neighbouring pixels have each taken different samples. Share them, or
 // the soft edge of a shadow shows as a pattern of dots on a smooth panel.
 vec2 sideways=1.-4.*fract(floor(gl_FragCoord.xy)*.5);
 castLight+=.5*sideways.x*dFdx(castLight);castLight+=.5*sideways.y*dFdy(castLight);
 float sunLit=clamp(castLight.x,0.,1.),lampLit=clamp(castLight.y,0.,1.);
`
// Light that bounces between pale panels fills a corner more than light
// between dark ones. Fit from Jimenez et al., Practical Realtime Strategies
// for Accurate Indirect Occlusion.
const apply=`
 vec3 fillIn=max(vec3(openSky),((openSky*(2.0404*diffuseColor.rgb-.3324)+(-4.7951*diffuseColor.rgb+.6417))*openSky+(2.7552*diffuseColor.rgb+.6903))*openSky);
 reflectedLight.indirectDiffuse*=fillIn;
 reflectedLight.indirectSpecular*=openRay;
 #ifdef USE_CLEARCOAT
  clearcoatSpecularIndirect*=openRay;
 #endif
`

export function carShade({R,climate,coarse,around}){
 if(!R.isWebGLRenderer)return null
 const gl=R.getContext()
 const canAccumulate=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'))
 // The two light directions that matter for a car: daylight and the
 // nearest mast. One tap already filters four texels in hardware.
 const edge=coarse?768:1536
 function depthTarget(n,compare){
  const depth=new T.DepthTexture(n,n,T.UnsignedIntType)
  if(compare){depth.compareFunction=T.LessEqualCompare;depth.minFilter=depth.magFilter=T.LinearFilter}
  else depth.minFilter=depth.magFilter=T.NearestFilter
  return new T.WebGLRenderTarget(n,n,{depthTexture:depth,format:T.RedFormat,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 }
 const sunTarget=depthTarget(edge,true),lampTarget=depthTarget(edge,true)
 // Allocate and clear both maps now. The first environment capture samples
 // them before any car has been drawn.
 for(const t of [sunTarget,lampTarget]){R.initRenderTarget(t);R.setRenderTarget(t);R.clear();R.setRenderTarget(null)}
 // Fully open until the first car has been measured.
 const open=new T.Data3DTexture(new Uint8Array([255,128,128,128]),1,1,1)
 open.needsUpdate=true
 const uniforms={
  skyField:{value:open},intoField:{value:new T.Matrix4()},fieldLow:{value:new T.Vector3()},fieldSpan:{value:new T.Vector3(1,1,1)},
  sunMap:{value:sunTarget.depthTexture},lampMap:{value:lampTarget.depthTexture},
  sunView:{value:new T.Matrix4()},lampView:{value:new T.Matrix4()},
  shadowInfo:{value:new T.Vector4(.0045,.0065,.0011,0)}
 }
 const taps=coarse?4:9

 // Insert the lookup in a material that already has its own shader edits.
 function attach(material){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey
  material.onBeforeCompile=(shader,renderer)=>{
   compile.call(material,shader,renderer)
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader=dentShift+'varying vec3 dented;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ndented=mat3(modelMatrix)*shift.xyz;')
   around?.patch(shader)
   shader.fragmentShader='#define CAR_SHADE\n#define SHADE_TAPS '+taps+'\n'+declare+casting+onPanel+shader.fragmentShader
    .replace('#include <lights_fragment_begin>',measure+'\n#include <lights_fragment_begin>')
    .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+apply)
  }
  const base=Object.hasOwn(material,'customProgramCacheKey')?key.call(material):compile.toString()
  material.customProgramCacheKey=()=>'shade-'+base
  return material
 }

 // Shadow one point light (the nearest mast) and the sun in Three's own loop.
 const chunk=T.ShaderChunk
 chunk.lights_fragment_begin=chunk.lights_fragment_begin
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );\n\t\t#if defined( CAR_SHADE ) && UNROLLED_LOOP_INDEX == 0\n\t\tdirectLight.color *= lampLit;\n\t\t#endif')
  .replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\t#ifdef CAR_SHADE\n\t\tdirectLight.color *= sunLit;\n\t\t#endif')

 // A stage with only the simplified solid parts, used for every depth pass.
 const stage=new T.Scene(),depthOnly=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.4,polygonOffsetUnits:3})
 stage.matrixWorldAutoUpdate=false
 const roll=new T.CylinderGeometry(1,1,1,28).rotateZ(Math.PI/2)
 const solids=Array.from({length:5},(_,i)=>{
  const m=new T.Mesh(i?roll:new T.BufferGeometry(),depthOnly)
  m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.frustumCulled=false;stage.add(m);return m
 })
 const view=new T.OrthographicCamera(-reach,reach,reach,-reach,0,2*reach),mastView=new T.PerspectiveCamera(30,1,1,40)
 const into=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
 const wheelBox=new T.Matrix4(),hold=new T.Vector3(),axis=new T.Vector3()
 function look(from,centre){
  axis.copy(from).normalize()
  view.up.set(0,1,0);if(Math.abs(axis.y)>.94)view.up.set(0,0,1)
  view.position.copy(centre).addScaledVector(axis,reach);view.lookAt(centre);view.updateMatrixWorld()
 }
 function lookFrom(mast,centre){
  const away=Math.max(reach+1,mast.distanceTo(centre)),c=mastView
  c.up.set(0,1,0);if(Math.hypot(mast.x-centre.x,mast.z-centre.z)<away*.2)c.up.set(0,0,1)
  c.near=away-reach;c.far=away+reach;c.fov=2*Math.asin(reach/away)*180/Math.PI
  c.position.copy(mast);c.lookAt(centre);c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 function drawDepth(target,from=view){
  const old=R.getRenderTarget()
  R.setRenderTarget(target);R.clear(true,true,false);R.render(stage,from);R.setRenderTarget(old)
 }

 // Bake. One small depth map per direction, spread evenly over the sphere.
 const quadScene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false;quadScene.add(quad)
 const flat='void main(){gl_Position=vec4(position.xy,0.,1.);}'
 const rays=coarse?44:80,probe=canAccumulate?depthTarget(coarse?256:512,false):null
 const gather=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,
  uniforms:{depths:{value:probe?.depthTexture},aim:{value:new T.Matrix4()},ray:{value:new T.Vector3()},low:{value:null},span:{value:null},plan:{value:new T.Vector2()}},
  vertexShader:flat,fragmentShader:`
  uniform highp sampler2D depths;uniform mat4 aim;uniform vec3 ray,low,span;uniform vec2 plan;
  const vec3 cells=vec3(${cells.map(n=>n+'.').join()});
  void main(){
   vec2 px=floor(gl_FragCoord.xy),tile=floor(px/cells.xy);
   vec3 p=low+(vec3(px-tile*cells.xy,tile.x+tile.y*${tiles[0]}.)+.5)/cells*span;
   p.y=max(p.y,.006);
   vec3 s=(aim*vec4(p,1.)).xyz;
   vec2 t=1.4/vec2(textureSize(depths,0));
   vec4 z=vec4(texture2D(depths,s.xy+t*vec2(-.4,.9)).r,texture2D(depths,s.xy+t*vec2(.9,.4)).r,
    texture2D(depths,s.xy+t*vec2(.4,-.9)).r,texture2D(depths,s.xy+t*vec2(-.9,-.4)).r);
   float seen=dot(step(vec4(s.z-.0036),z),vec4(.25));
   if(ray.y<0.){
    // Downward rays end on the snow, which is itself dark below the car.
    vec2 g=abs(p.xz-ray.xz*p.y/min(ray.y,-.03))-plan;
    float away=length(max(g,vec2(0.)))+min(max(g.x,g.y),0.);
    seen*=mix(.06,1.,smoothstep(-.31,.79,away));
   }
   gl_FragColor=vec4(seen,seen*ray)/${rays}.;
  }`})
 const store=new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{sums:{value:null},slice:{value:0}},
  vertexShader:flat,fragmentShader:`
  uniform highp sampler2D sums;uniform float slice;
  void main(){
   vec2 tile=vec2(mod(slice,${tiles[0]}.),floor(slice/${tiles[0]}.));
   vec4 v=texelFetch(sums,ivec2(gl_FragCoord.xy)+ivec2(tile*vec2(${cells[0]}.,${cells[1]}.)),0);
   gl_FragColor=vec4(v.x,v.yzw*2.+.5);
  }`})
 function pass(material,target,layer=0){
  const old=R.getRenderTarget();quad.material=material
  R.setRenderTarget(target,layer);R.render(quadScene,quadCam);R.setRenderTarget(old)
 }
 // rest: solid geometry, its scale, wheels as [x, z, radius] and the outer size.
 const jobs=new Map()
 function job(rest){
  let j=jobs.get(rest)
  if(!j){
   const [w,h,l]=rest.size
   j={next:0,done:!canAccumulate,sums:null,volume:null,low:new T.Vector3(-w*.5-.3,-.06,-l*.5-.3),span:new T.Vector3(w+.6,h+.32,l+.6)}
   jobs.set(rest,j)
  }
  return j
 }
 const poseOf=entry=>entry.rest??={geometry:entry.body.userData.caster,silhouette:entry.body.userData.silhouette,scale:entry.body.scale,size:[1.8,1.44,4.96],
  wheels:entry.wheels.map(w=>[w.pivot.position.x,w.z,entry.body.userData.spec.rolling])}
 function pose(rest,entry){
  solids[0].geometry=entry?rest.silhouette:rest.geometry
  if(entry)solids[0].matrixWorld.copy(entry.body.matrixWorld)
  else solids[0].matrixWorld.makeScale(rest.scale.x,rest.scale.y,rest.scale.z)
  rest.wheels.forEach(([x,z,r],i)=>{
   const m=solids[i+1].matrixWorld
   if(entry)m.copy(entry.wheels[i].pivot.matrixWorld);else m.makeTranslation(x,r,z)
   m.multiply(wheelBox.makeScale(.196,r*.985,r*.985))
  })
 }
 function advance(rest,count){
  const j=job(rest)
  if(j.done)return
  const auto=R.autoClear
  R.autoClear=false
  j.sums??=new T.WebGLRenderTarget(cells[0]*tiles[0],cells[1]*tiles[1],{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  if(!j.next){
   const old=R.getRenderTarget(),tone=R.getClearColor(new T.Color()),alpha=R.getClearAlpha()
   R.setRenderTarget(j.sums);R.setClearColor(0,0);R.clear();R.setClearColor(tone,alpha);R.setRenderTarget(old)
  }
  pose(rest)
  const u=gather.uniforms,[w,h,l]=rest.size
  u.depths.value=probe.depthTexture;u.low.value=j.low;u.span.value=j.span;u.plan.value.set(w*.5-.11,l*.5-.3)
  hold.set(0,h*.5,0)
  for(;count>0&&j.next<rays;count--,j.next++){
   const y=1-(2*j.next+1)/rays,r=Math.sqrt(1-y*y),a=j.next*2.399963
   u.ray.value.set(Math.cos(a)*r,y,Math.sin(a)*r)
   look(u.ray.value,hold)
   drawDepth(probe)
   u.aim.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).premultiply(into)
   pass(gather,j.sums)
  }
  if(j.next===rays){
   j.volume=new T.WebGL3DRenderTarget(...cells,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
   store.uniforms.sums.value=j.sums.texture
   for(let i=0;i<cells[2];i++){store.uniforms.slice.value=i;pass(store,j.volume,i)}
   j.sums.dispose();j.sums=null;j.done=true
  }
  R.autoClear=auto
 }
 // The car on screen is always measured at once. The rest of the garage is
 // finished a few directions at a time.
 // Shadow maps are stored in the space of the body. A map that is one frame
 // old still sits exactly on the car; only its angle to the light has aged.
 const sunLocal=new T.Matrix4(),lampLocal=new T.Matrix4(),back=new T.Matrix4()
 let sunKey='',lampKey='',turn=0,shown=null
 function update(entry,others,sun,mast,x,z,sunLevel=1,mastLevel=1){
  const rest=poseOf(entry),{body}=entry
  advance(rest,rays)
  const next=others.map(poseOf).find(r=>!job(r).done)
  if(next)advance(next,coarse?2:6)
  const j=job(rest)
  uniforms.skyField.value=j.volume?.texture??open
  uniforms.fieldLow.value=j.low;uniforms.fieldSpan.value=j.span
  back.copy(body.matrixWorld).invert()
  uniforms.intoField.value.copy(back).premultiply(wheelBox.makeScale(body.scale.x,body.scale.y,body.scale.z))
  if(shown!==entry){shown=entry;sunKey=lampKey='';turn=0}
  const stance=[...body.matrixWorld.elements,entry.wheels[0].pivot.rotation.y].map(v=>v.toFixed(3)).join()
  const sunNow=stance+sun.toArray().map(v=>v.toFixed(3)),lampNow=stance+mast.toArray().map(v=>v.toFixed(2))
  // Phones redraw one of the two maps per frame.
  const drawSun=sunLevel>.02&&sunNow!==sunKey&&(!coarse||turn%2===0||!sunKey)
  const drawLamp=mastLevel>.05&&lampNow!==lampKey&&(!coarse||turn%2===1||!lampKey)
  turn++
  if(drawSun||drawLamp){
   pose(rest,entry)
   const auto=R.autoClear,centre=hold.set(x,.72+entry.car.position.y,z)
   R.autoClear=false
   if(drawSun){
    sunKey=sunNow;look(sun,centre);drawDepth(sunTarget)
    sunLocal.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse).premultiply(into).multiply(body.matrixWorld)
   }
   if(drawLamp){
    lampKey=lampNow;lookFrom(mast,centre);drawDepth(lampTarget,mastView)
    lampLocal.multiplyMatrices(mastView.projectionMatrix,mastView.matrixWorldInverse).premultiply(into).multiply(body.matrixWorld)
   }
   R.autoClear=auto
  }
  uniforms.sunView.value.multiplyMatrices(sunLocal,back);uniforms.lampView.value.multiplyMatrices(lampLocal,back)
  uniforms.shadowInfo.value.w=1
 }
 return {attach,update,uniforms,declare:declare+casting,taps}
}
