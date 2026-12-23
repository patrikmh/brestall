import * as T from './three.module.js'

// Fresh wheel tracks, in a square window that follows the car. The window
// wraps around like a chart recorder: world position picks the texel, and
// the strip that enters at one edge is wiped where the old one left.
//   red    how hard the snow has been pressed    green  loose snow pushed up
//   blue   the pattern of the tread
export const trackGLSL=`
uniform sampler2D trackMap;uniform vec4 trackInfo;
float trackReach(vec2 p){vec2 q=abs(p-trackInfo.xy);return trackInfo.w*(1.-smoothstep(.43,.485,max(q.x,q.y)/trackInfo.z));}`

export function wheelTracks(R,coarse){
 const size=coarse?1024:2048,span=coarse?36:51.2,cell=span/size
 const map=new T.WebGLRenderTarget(size,size,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
  wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:coarse?4:8})
 const info=new T.Vector4(0,0,span,0)
 const most=48,ends=new Float32Array(most*4),press=new Float32Array(most*4),twist=new Float32Array(most*4)
 const quad=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=quad.index;geo.setAttribute('position',quad.attributes.position)
 for(const [name,data] of [['ends',ends],['press',press],['twist',twist]])geo.setAttribute(name,new T.InstancedBufferAttribute(data,4).setUsage(T.DynamicDrawUsage))
 const stamp=new T.Mesh(geo,new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{corner:{value:new T.Vector2},span:{value:span}},
  // ends: from and to in the world. press: width, depth, slide, distance
  // rolled. twist: heading of the wheel and which side the snow goes.
  vertexShader:`attribute vec4 ends,press,twist;uniform vec2 corner;uniform float span;
  varying vec2 at;varying vec4 work,lean;
  void main(){
   vec2 a=ends.xy,b=ends.zw,run=b-a;float l=max(length(run),.001);
   vec2 u=run/l,v=vec2(-u.y,u.x);float wide=press.x*.5+.27;
   vec2 p=mix(a,b,position.y+.5)+u*(position.y*.02)+v*position.x*2.*wide;
   at=vec2(position.x*2.*wide,press.w+(position.y+.5)*l);work=press;lean=twist;
   gl_Position=vec4((p-corner)/span*2.-1.,0.,1.);
  }`,
  fragmentShader:`varying vec2 at;varying vec4 work,lean;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){
   float half_=work.x*.5,x=at.x,y=at.y,ragged=(noise(vec2(x*9.,y*14.))-.5)*.022*(1.+2.*work.z);
   float inside=1.-smoothstep(half_-.014,half_+.012,abs(x)+ragged);
   // Blocks in a shallow V, three ribs, and a smear when the wheel slides.
   float v=fract((y+abs(x)*.62)/.034),rib=abs(fract(x/work.x*4.)-.5)*2.;
   float block=smoothstep(.12,.3,v)*(1.-smoothstep(.74,.92,v))*smoothstep(.1,.34,rib);
   float smear=noise(vec2(x*46.,y*2.6));
   float tread=mix(block,smear,clamp(work.z*1.5,0.,1.));
   float beside=abs(x)-half_,out_=smoothstep(-.02,.03,beside)*exp(-max(0.,beside-.02)*11.);
   float lumps=.35+1.1*noise(vec2(x*17.+lean.x,y*11.))*noise(vec2(x*7.,y*5.));
   float loose=out_*lumps*(1.+lean.y*sign(x))*lean.z;
   gl_FragColor=vec4(inside*work.y,loose,inside*tread,inside);
  }`}))
 stamp.frustumCulled=false
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);scene.add(stamp)
 const shade=new T.Color
 let cx=null,cz=null,n=0
 // Scissor and viewport are given in the pixels of the target.
 function wipe(x,y,w,h){
  if(w<=0||h<=0)return
  map.scissor.set(x,y,w,h);map.scissorTest=true
  R.setRenderTarget(map);R.clear()
 }
 const whole=()=>{map.scissorTest=false;map.scissor.set(0,0,size,size)}
 // Clear n columns or rows from a texel index that may lie outside the map.
 function band(from,count,rows){
  from=((from%size)+size)%size
  const first=Math.min(count,size-from)
  for(const [a,b] of [[from,first],[0,count-first]])rows?wipe(0,a,size,b):wipe(a,0,b,size)
 }
 function clear(){cx=null;n=0}
 function add(x0,z0,x1,z1,width,depth,slide,rolled,side,loose){
  if(n>=most)return
  const i=n++*4
  ends.set([x0,z0,x1,z1],i);press.set([width,depth,slide,rolled],i);twist.set([rolled*3.1,side,loose,0],i)
 }
 // Move the window with the car, then press the latest tracks into it.
 function update(x,z){
  const i=Math.round(x/cell),j=Math.round(z/cell),alpha=R.getClearAlpha();R.getClearColor(shade)
  let changed=false
  const moved=cx===null||i!==cx||j!==cz
  if(moved||n){
   R.setClearColor(0,0)
   if(cx===null||Math.abs(i-cx)>=size||Math.abs(j-cz)>=size)wipe(0,0,size,size),changed=true
   else if(moved){
    const dx=i-cx,dz=j-cz,half=size/2
    if(dx)band(dx>0?cx+half:i-half,Math.abs(dx),false)
    if(dz)band(dz>0?cz+half:j-half,Math.abs(dz),true)
   }
   whole();cx=i;cz=j
   info.set(i*cell,j*cell,span,1)
  }
  if(n){
   for(const name of ['ends','press','twist']){const a=geo.attributes[name];a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}
   geo.instanceCount=n
   // A mark near the seam of the wrapped map belongs to more than one copy.
   const auto=R.autoClear;R.autoClear=false
   const x0=Math.floor((info.x-span*.5)/span),z0=Math.floor((info.y-span*.5)/span)
   for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    const X=(x0+a)*span,Z=(z0+b)*span
    let touch=false
    for(let k=0;k<n&&!touch;k++){
     const [u,v,s,t]=ends.subarray(k*4,k*4+4)
     touch=Math.max(u,s)>X-.5&&Math.min(u,s)<X+span+.5&&Math.max(v,t)>Z-.5&&Math.min(v,t)<Z+span+.5
    }
    if(!touch)continue
    stamp.material.uniforms.corner.value.set(X,Z)
    R.setRenderTarget(map);R.render(scene,cam)
   }
   R.autoClear=auto;n=0;changed=true
  }
  if(moved||changed)R.setClearColor(shade,alpha)
  R.setRenderTarget(null)
 }
 return {texture:map.texture,info,span,add,update,clear}
}
