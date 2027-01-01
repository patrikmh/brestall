import * as T from './three.module.js'
import {atDepot,folkrace} from './bana.js'

// Fresh wheel tracks, in two square windows that follow the car: a sharp one
// close by, where a texel is a centimetre and the tread can be read, and a
// wide one for the road behind. They share a texture, one above the other.
// Each window wraps around like a chart recorder: world position picks the
// texel, and the strip that enters at one edge is wiped where the old one left.
//   red    how hard the snow has been pressed    green  loose snow pushed up
//   blue   the pattern of the tread
export const trackGLSL=`
uniform sampler2D trackMap;uniform vec4 trackInfo[2];
// Where p lies inside a window: 0 in the middle and 1 at the rim.
float trackRim(vec2 p,int k){vec2 q=abs(p-trackInfo[k].xy);return 2.*max(q.x,q.y)/trackInfo[k].z;}
float trackReach(vec2 p){return trackInfo[1].w*(1.-smoothstep(.86,.97,trackRim(p,1)));}
vec4 trackLod(vec2 p,int k,float level){
 vec2 t=p/trackInfo[k].z;t.y=(fract(t.y)+float(k))*.5;
 return textureLod(trackMap,t,level);
}
// Which copy of the map has one texel per footprint.
float trackLevel(int k,float footprint){return max(0.,log2(footprint/trackInfo[k].z*float(textureSize(trackMap,0).x)));}
// A small copy tells whether there is anything to look at here.
bool trackNear(vec2 p,float footprint){
 int k=trackRim(p,0)<.9?0:1;
 return dot(trackLod(p,k,max(4.,trackLevel(k,footprint)+1.)),vec4(1.))>.004;
}
vec4 trackAt(vec2 p,int k,vec4 slant){
 vec2 t=p/trackInfo[k].z;t.y=(fract(t.y)+float(k))*.5;
 return textureGrad(trackMap,t,slant.xy/trackInfo[k].z*vec2(1.,.5),slant.zw/trackInfo[k].z*vec2(1.,.5));
}`

// World-space grains stay fixed at the joins even when a wheel locks or spins.
// The three compounds leave fine ribs, studded blocks or wider racing lugs.
const winterPrint=`
   float x=at.x,half_=work.x*.5+.064*abs(lean.y),lane=x/(2.*half_);
   float grit=noise(ground*39.),clump=noise(ground*8.);
   float edge=abs(x)-half_+(.014*(grit-.5)+.011*(clump-.5))*(1.+1.7*work.z);
   float inside=1.-smoothstep(-.014,.011,edge);
   float studs=step(.5,lean.x),race=step(1.5,lean.x);
   float pitch=.053+.012*studs+.014*race;
   float cycle=(at.y+abs(x)*(.62-.28*race)+lean.y*x*.5)/pitch;
   float rib=abs(fract(lane*(3.+studs+race)+.5)-.5)*2.;
   float phase=abs(fract(cycle)-.5);
   float block=(1.-smoothstep(.20,.41,phase))*smoothstep(.09,.34,rib);
   // The wide map cannot resolve individual blocks, especially at high slip.
   float clearPrint=1.-smoothstep(.33,.80,fwidth(cycle));
   float brush=noise(vec2((x+lean.y*(clump-.5)*.045)*46.,clump*1.6));
   float tread=mix(mix(.40,block,clearPrint),brush,smoothstep(.04,.79,work.z));
   // On bare ice the rubber polishes; only metal tips scratch the surface.
   float ice=1.-smoothstep(.61,.80,work.y);
   float dots=studs*(1.-smoothstep(.02,.09,abs(abs(lane)-.34)));
   dots+=race*(1.-smoothstep(.012,.07,abs(abs(lane)-.16)));
   dots*=mix(.34,1.-smoothstep(.07,.26,phase),clearPrint*(1.-work.z));
   tread=mix(tread,.08*brush+.85*dots,ice);
   float pressure=work.y*mix(.91+.14*grit,.42+.45*brush+.70*dots,ice);
   float ridge=smoothstep(-.018,.032,edge)*exp(-max(0.,edge-.021)*13.);
   float loose=ridge*(.24+1.57*grit*clump)*(1.+lean.y*sign(x))*lean.z;
   gl_FragColor=vec4(inside*pressure,loose,inside*tread,inside);`

export function wheelTracks(R,coarse){
 const size=coarse?1024:2048,spans=coarse?[14.336,57.344]:[20.48,81.92]
 const map=new T.WebGLRenderTarget(size,size*2,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,
  wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:coarse?4:8})
 const info=spans.map(s=>new T.Vector4(0,0,s,0)),windows=spans.map((span,k)=>({span,cell:span/size,at:info[k],top:k*size,cx:null,cz:null}))
 const most=folkrace?80:48,ends=new Float32Array(most*4),press=new Float32Array(most*4),twist=new Float32Array(most*4)
 const quad=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=quad.index;geo.setAttribute('position',quad.attributes.position)
 for(const [name,data] of [['ends',ends],['press',press],['twist',twist]])geo.setAttribute(name,new T.InstancedBufferAttribute(data,4).setUsage(T.DynamicDrawUsage))
 const stamp=new T.Mesh(geo,new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{corner:{value:new T.Vector2},span:{value:1}},
  // ends: from and to in the world. press: tyre + width, pressure, slip,
  // roll at the end. twist: signed roll increment, push, loose snow and
  // the change in angle from the previous stamp. Depot keeps its old layout.
  vertexShader:`attribute vec4 ends,press,twist;uniform vec2 corner;uniform float span;
  varying vec2 at;varying vec4 work,lean;${atDepot?'':'varying vec2 ground;'}
  void main(){
   vec2 a=ends.xy,b=ends.zw,run=b-a;float l=max(length(run),.001);
   vec2 u=run/l,v=vec2(-u.y,u.x);float wide=${atDepot?'press.x':'fract(press.x)'}*.5+.27,c=cos(twist.w),s=sin(twist.w);
   vec2 p=mix(a+vec2(c*v.x-s*v.y,s*v.x+c*v.y)*position.x*2.*wide,b+v*position.x*2.*wide,position.y+.5)${atDepot?'+u*(position.y*.003)':''};
   work=press;lean=twist;
   ${atDepot?'at=vec2(position.x*2.*wide,press.w+(position.y+.5)*l);':`
   ground=p;work.x=fract(press.x);lean.x=floor(press.x);
   at=vec2(position.x*2.*wide,press.w+(position.y-.5)*twist.x);`}
   gl_Position=vec4((p-corner)/span*2.-1.,0.,1.);
  }`,
  fragmentShader:`varying vec2 at;varying vec4 work,lean;${atDepot?'':'varying vec2 ground;'}
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
  void main(){
   ${atDepot?`float half_=work.x*.5,x=at.x,y=at.y,ragged=((noise(vec2(x*9.,y*9.))-.5)*.010+(noise(vec2(x*41.,y*47.))-.5)*.014)*(1.+2.*work.z);
   float inside=1.-smoothstep(half_-.014,half_+.012,abs(x)+ragged);
   // Blocks in a shallow V, three ribs, and a smear when the wheel slides.
   float v=fract((y+abs(x)*.62)/.034),rib=abs(fract(x/work.x*4.)-.5)*2.;
   float block=smoothstep(.12,.3,v)*(1.-smoothstep(.74,.92,v))*smoothstep(.1,.34,rib);
   float smear=noise(vec2(x*46.,y*2.6));
   float tread=mix(block,smear,clamp(work.z*1.5,0.,1.));
   float beside=abs(x)-half_,out_=smoothstep(-.02,.03,beside)*exp(-max(0.,beside-.02)*11.);
   float lumps=.35+1.1*noise(vec2(x*17.+lean.x,y*11.))*noise(vec2(x*7.,y*5.));
   float loose=out_*lumps*(1.+lean.y*sign(x))*lean.z;
   gl_FragColor=vec4(inside*work.y,loose,inside*tread,inside);`:winterPrint}
  }`}))
 stamp.frustumCulled=false
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);scene.add(stamp)
 const shade=new T.Color
 let n=0
 // Scissor and viewport are given in the pixels of the target.
 function wipe(x,y,w,h){
  if(w<=0||h<=0)return
  map.scissor.set(x,y,w,h);map.scissorTest=true
  R.setRenderTarget(map);R.clear()
 }
 // Clear n columns or rows from a texel index that may lie outside the map.
 function band(top,from,count,rows){
  from=((from%size)+size)%size
  const first=Math.min(count,size-from)
  for(const [a,b] of [[from,first],[0,count-first]])rows?wipe(0,top+a,size,b):wipe(a,top,b,size)
 }
 const last=Array.from({length:folkrace?24:4},()=>[NaN,NaN,0,0]),{atan2,PI,hypot}=Math
 function clear(){for(const w of windows)w.cx=null;for(const l of last)l[0]=NaN;n=0}
 function add(wheel,x0,z0,x1,z1,width,depth,slide,rolled,side,loose,tyre='friction'){
  if(n>=most)return
  const i=n++*4,way=atan2(z1-z0,x1-x0),before=last[wheel]
  const joined=hypot(before[0]-x0,before[1]-z0)<.02
  let bend=joined?before[2]-way:0
  bend-=2*PI*Math.round(bend/(2*PI));if(Math.abs(bend)>.9)bend=0
  before[0]=x1;before[1]=z1;before[2]=way
  ends[i]=x0;ends[i+1]=z0;ends[i+2]=x1;ends[i+3]=z1
  // Widths are metres below 1. Pack the compound in the integer part to
  // keep all three instance attributes and both atlas passes unchanged.
  press[i]=width+(atDepot?0:tyre==='ice'?2:tyre==='studded'?1:0);press[i+1]=depth;press[i+2]=slide;press[i+3]=rolled
  twist[i]=atDepot?rolled*3.1:joined?rolled-before[3]:hypot(x1-x0,z1-z0)
  before[3]=rolled
  twist[i+1]=side;twist[i+2]=loose;twist[i+3]=bend
 }
 // Move both windows with the car, then press the latest tracks into them.
 function update(x,z){
  if(!n&&windows.every(w=>w.cx===Math.round(x/w.cell)&&w.cz===Math.round(z/w.cell)))return
  const alpha=R.getClearAlpha();R.getClearColor(shade);R.setClearColor(0,0)
  for(const w of windows){
   const i=Math.round(x/w.cell),j=Math.round(z/w.cell),half=size/2,dx=i-w.cx,dz=j-w.cz
   if(w.cx===null||Math.abs(dx)>=size||Math.abs(dz)>=size)wipe(0,w.top,size,size)
   else{
    if(dx)band(w.top,dx>0?w.cx+half:i-half,Math.abs(dx),false)
    if(dz)band(w.top,dz>0?w.cz+half:j-half,Math.abs(dz),true)
   }
   w.cx=i;w.cz=j;w.at.set(i*w.cell,j*w.cell,w.span,1)
  }
  if(n){
   for(const name of ['ends','press','twist']){const a=geo.attributes[name];a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}
   geo.instanceCount=n
   const auto=R.autoClear,jobs=[];R.autoClear=false
   for(const {span,at,top} of windows){
    // A mark near the seam of the wrapped map belongs to more than one copy.
    const x0=Math.floor((at.x-span*.5)/span),z0=Math.floor((at.y-span*.5)/span)
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
     const X=(x0+a)*span,Z=(z0+b)*span
     let touch=false
     for(let k=0;k<n&&!touch;k++){
      const j=k*4,u=ends[j],v=ends[j+1],s=ends[j+2],t=ends[j+3]
      touch=Math.max(u,s)>X-.5&&Math.min(u,s)<X+span+.5&&Math.max(v,t)>Z-.5&&Math.min(v,t)<Z+span+.5
     }
     if(touch)jobs.push([X,Z,span,top])
    }
   }
   // The smaller copies of the texture are only made after the last one.
   jobs.forEach(([X,Z,span,top],i)=>{
    map.viewport.set(0,top,size,size);map.scissor.set(0,top,size,size);map.scissorTest=true
    stamp.material.uniforms.corner.value.set(X,Z);stamp.material.uniforms.span.value=span
    map.texture.generateMipmaps=i===jobs.length-1;R.setRenderTarget(map);R.render(scene,cam)
   })
   R.autoClear=auto;n=0
  }
  map.viewport.set(0,0,size,size*2);map.scissor.set(0,0,size,size*2);map.scissorTest=false
  R.setClearColor(shade,alpha);R.setRenderTarget(null)
 }
 const prepare=()=>{R.setRenderTarget(map);return R.compileAsync(scene,cam)}
 return {texture:map.texture,info,add,update,clear,prepare}
}
