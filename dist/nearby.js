import * as T from './three.module.js'

// What the car sees around it. A small picture in all six directions is taken
// from the middle of the car and renewed one side at a time while it moves, so
// lacquer, glass and chrome mirror the place where the car really is: the lit
// shop front, the canopy at the pumps, the other cars, the dark line of the
// forest. The smallest copies of the same picture hold the average light from
// each direction, which is what matt surfaces need.
export const nearbyGLSL=`
uniform samplerCube nearby;uniform vec4 nearbyInfo;
// Which of the smaller copies to read: as blurred as the surface is rough, and
// never sharper than one texel per pixel where a panel curves away.
float nearbyLevel(vec3 ray,float rough){
 vec3 a=dFdx(ray),b=dFdy(ray);
 float spread=.5*log2(max(max(dot(a,a),dot(b,b))*nearbyInfo.x*nearbyInfo.x*.25,1.));
 return min(max(spread,(nearbyInfo.y-1.)*rough*(1.7-.7*rough)),nearbyInfo.y);
}
vec3 nearbyLight(vec3 n){return mix(textureLod(nearby,n,nearbyInfo.y-1.).rgb,textureLod(nearby,n,nearbyInfo.y).rgb,.34)*nearbyInfo.z;}
vec3 nearbyMirror(vec3 ray,float rough){return textureLod(nearby,ray,nearbyLevel(ray,rough)).rgb*nearbyInfo.z;}
`
// The same two questions that Three asks its own environment map.
const lookup=`
#ifdef USE_ENVMAP
 vec3 getIBLIrradiance(const in vec3 normal){return PI*nearbyLight(inverseTransformDirection(normal,viewMatrix))*envMapIntensity;}
 vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){
  vec3 ray=reflect(-viewDir,normal);
  ray=inverseTransformDirection(normalize(mix(ray,normal,roughness*roughness)),viewMatrix);
  return nearbyMirror(ray,roughness)*envMapIntensity;
 }
#endif
`
// The four sides that show the horizon are renewed twice as often as the sky
// above and the ground below.
const order=[0,4,1,5,3,0,4,1,5,2]

export function surroundView({R,coarse}){
 if(!R.isWebGLRenderer)return null
 const size=coarse?128:256
 const target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.15,270,target)
 probe.coordinateSystem=R.coordinateSystem;probe.updateCoordinateSystem()
 const uniforms={nearby:{value:target.texture},nearbyInfo:{value:new T.Vector4(size,Math.log2(size),1,0)}}
 let turn=0,left=0,signature='',ready=false,rest=false
 // stage: what has to be moved out of the way, and back, for each picture.
 function take(face,{scene,sky,land,car,layer}){
  const camera=probe.children[face],eye=sky.position.clone(),seen=car.visible
  camera.layers.mask=1;camera.layers.enable(layer)
  car.visible=false;sky.position.copy(probe.position);sky.updateMatrixWorld()
  land.prepare(camera,true)
  R.setRenderTarget(target,face);R.render(scene,camera);R.setRenderTarget(null)
  land.finish()
  sky.position.copy(eye);sky.updateMatrixWorld();car.visible=seen
 }
 function stand(x,z){probe.position.set(x,1.02,z);probe.updateMatrixWorld(true)}
 // All six sides at once: before the first picture and when the light changes.
 function whole(stage,x,z){
  stand(x,z);target.texture.generateMipmaps=false
  for(let i=0;i<6;i++){if(i===5)target.texture.generateMipmaps=true;take(i,stage)}
  ready=true;left=0
 }
 // One side per picture on the screen, or per second one on phones. A car
 // that stands still in unchanged light needs no new ones.
 function step(stage,x,z,light=''){
  if(!ready)return
  const now=x.toFixed(1)+z.toFixed(1)+light
  if(now!==signature){signature=now;left=order.length}
  if(!left||coarse&&(rest=!rest))return
  left--;stand(x,z);take(order[turn++%order.length],stage)
 }
 const patch=shader=>{
  Object.assign(shader.uniforms,uniforms)
  shader.fragmentShader=nearbyGLSL+shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',lookup)
 }
 // For materials that have no other reason to be changed.
 function attach(material){
  const compile=material.onBeforeCompile,key=Object.hasOwn(material,'customProgramCacheKey')?material.customProgramCacheKey.call(material):compile.toString()
  material.onBeforeCompile=(shader,renderer)=>{compile.call(material,shader,renderer);patch(shader)}
  material.customProgramCacheKey=()=>'nearby-'+key
  return material
 }
 return {uniforms,patch,attach,whole,step,target,get ready(){return ready}}
}
