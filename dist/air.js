import * as T from './three.module.js'
import {vidd} from './bana.js'
import {pass,metresGLSL} from './film.js'
import {shaftsGLSL} from './optics.js'
import {snowRadiance,cloudLight} from './snowlight.js'

// Everything soft that hangs in the air: light in the haze, snow smoke, drift
// and exhaust. None of it has sharp edges, so it is drawn on a picture of its
// own with a quarter of the pixels, after the world and with the depth of the
// world at hand. That way a cloud can lie half in front of a car, and it costs
// little to have many of them.
export const depthGLSL=`
uniform highp sampler2D sceneDepth;${metresGLSL}`
export const airDepth=depthGLSL+`
float sceneZ(){return metres(texelFetch(sceneDepth,min(ivec2(gl_FragCoord.xy*2.),textureSize(sceneDepth,0)-1),0).x);}`
// Colour that already carries its own cover.
export const overlay={transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}

// Falling snow seen from the side, as specks of three sizes. It repeats.
function flurry(R){
 const size=256,out=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping})
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUV;
  vec3 dice(vec2 p){return fract(sin(vec3(dot(p,vec2(12.99,78.23)),dot(p,vec2(39.35,11.14)),dot(p,vec2(73.16,52.24))))*43758.5453);}
  void main(){
   float sum=0.;
   for(int k=0;k<3;k++){
    float n=k==0?14.:k==1?29.:53.;vec2 p=vUV*n,c=floor(p);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=c+vec2(float(i),float(j));vec3 r=dice(mod(g,n)+float(k)*31.7);sum+=step(.45,r.z)*(1.-smoothstep(.0,.24+.2*r.z,length(p-g-r.xy)))*(k==0?.9:k==1?.6:.45);}
   }
   gl_FragColor=vec4(min(1.,sum));
  }`})
 pass(R,m,out);m.dispose();return out.texture
}

// What the stored clouds are too small to hold: threads and folds in red, and
// powder in green. It repeats too.
function wisps(R){
 const size=256,out=new T.WebGLRenderTarget(size,size,{format:T.RGFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping})
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 vUV;
  vec2 way(vec2 c,float n,float k){c=mod(c,n);float a=6.2832*fract(sin(dot(c,vec2(127.1,311.7))+k*17.3)*43758.5453);return vec2(cos(a),sin(a));}
  // Slopes between random directions in the corners of a grid of n by n.
  float hills(vec2 u,float n,float k){
   vec2 p=u*n,c=floor(p),f=p-c,w=f*f*f*(f*(f*6.-15.)+10.);
   return mix(mix(dot(way(c,n,k),f),dot(way(c+vec2(1.,0.),n,k),f-vec2(1.,0.)),w.x),mix(dot(way(c+vec2(0.,1.),n,k),f-vec2(0.,1.)),dot(way(c+1.,n,k),f-1.),w.x),w.y)*1.42;
  }
  void main(){
   vec2 u=vUV,bend=vec2(hills(u,5.,1.)+.5*hills(u,10.,2.),hills(u,5.,3.)+.5*hills(u,10.,4.))*.10;
   float fold=0.,g=.5,n=5.;
   for(int i=0;i<5;i++){float h=hills(u+bend,n,5.+float(i));fold+=g*(1.-min(1.,abs(h)*2.1));g*=.56;n*=2.;}
   float dust=.5+.30*hills(u+bend*.3,31.,11.)+.46*hills(u,61.,12.)+.40*hills(u,101.,13.);
   gl_FragColor=vec4(clamp(fold*.78,0.,1.),clamp(dust,0.,1.),0.,1.);
  }`})
 pass(R,m,out);m.dispose();return out.texture
}

// Loose snow that the wind drives along the ground in long, winding streaks.
// It hovers a hand's breadth up, so the ground is seen to move behind it, and
// it lies thicker the lower one looks across the yard.
const reach=vidd?800:110
const drifting=`
uniform sampler2D driftMap,field,relief;
vec4 snakes(vec3 ray,float farZ){
 vec3 P=eye+ray*farZ;
 if(P.y>2.4||farZ>${reach}.)return vec4(0.);
 // It follows the banks but does not climb the cars.
 float over=P.y<.06?0.:P.y-.714*textureLod(field,fieldUV(P.xz),0.).r${vidd?'*(1.-smoothstep(180.,240.,farZ))':''}-textureLod(relief,siteUV(P.xz),0.).x;
 if(over>.7)return vec4(0.);
 const vec2 wind=vec2(.963,.27);
 vec2 p=P.xz+ray.xz*max(-1.5,.13/min(-.02,ray.y)),q=vec2(dot(p,wind),dot(p,vec2(-wind.y,wind.x)));
 // Two layers of the tongues that the wind has cut into the crust, see
 // snowtex.js, drawn out and slid past each other.
 vec2 run=vec2(q.x-seconds*(2.6+6.*storm),q.y+.7*sin(q.x*.11+seconds*.31)+.25*sin(q.x*.31-seconds*.7));
 float level=log2(farZ*fine*inversesqrt(max(.05,-ray.y))*float(textureSize(driftMap,0).x)*.058)+.6;
 float snake=textureLod(driftMap,run*vec2(.017,.058),max(2.,level)).a*.72+textureLod(driftMap,(run-vec2(seconds*1.9,0.))*vec2(.029,.093)+.4,max(1.6,level+.68)).a*.5;
 float gust=smoothstep(.20,.44,textureLod(driftMap,(p-wind*seconds*4.2)*.0042,2.).b);
 float veil=smoothstep(.10,.80,snake)*(${vidd?'.34+.66*storm':'.10+.9*storm'})*(${vidd?'.12+.88*gust':'.25+.75*gust'})*(1.-smoothstep(${vidd?'300.,800.':'60.,110.'},farZ))*exp(-5.*max(0.,over-.05));
 if(veil<.004)return vec4(0.);
 vec4 near=yardAt(P);float lit=textureLod(sunMask,siteUV(P.xz),0.).r;
 vec3 light=skyLight(vec3(0.,1.,0.))*skyGain*near.a+keyTint*max(.2,keyDir.y)*lit*lit+lampTint*near.r*.9+shopTint*near.g+coldTint*near.b
  +headlamps(P,vec3(-forward.x,0.,-forward.y),.55,day)*.8;
 return vec4(vec3(.83,.865,.905)*light,1.-exp(-veil*.24/max(${vidd?'.11':'.07'},-ray.y)));
}`

export function createAir({R,coarse,film,rig,light,ground,drift}){
 const half=R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float')
 const target=new T.WebGLRenderTarget(2,2,{type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false})
 const scene=new T.Scene(),depth={value:film.movie.depthTexture};scene.matrixWorldAutoUpdate=true
 const specks={value:flurry(R)},threads={value:wisps(R)}
 const shafts=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
  defines:{BEAM_STEPS:coarse?10:14},uniforms:{...rig.U,...light,...ground,sceneDepth:depth,flurry:specks,driftMap:{value:drift}},
  fragmentShader:`varying vec2 vUV;${depthGLSL}${snowRadiance}${cloudLight}${shaftsGLSL}${drifting}
  void main(){
   float farZ;vec3 ray=lookAlong(texelFetch(sceneDepth,min(ivec2(gl_FragCoord.xy*2.),textureSize(sceneDepth,0)-1),0).x,farZ);vec4 veil=snakes(ray,farZ);
   gl_FragColor=vec4(veil.rgb*veil.a+shafts(ray,farZ),veil.a);
  }`})
 film.uniforms.air.value=target.texture
 function render(cam){
  const {width,height}=film.movie,w=width+1>>1,h=height+1>>1
  if(target.width!==w||target.height!==h)target.setSize(w,h)
  pass(R,shafts,target,true,true)
  const auto=R.autoClear;R.autoClear=false;R.render(scene,cam);R.setRenderTarget(null);R.autoClear=auto
 }
 function prepare(cam){R.setRenderTarget(target);return R.compileAsync(scene,cam)}
 return {scene,depth,threads,subject:rig.U.subject,target,render,prepare}
}
