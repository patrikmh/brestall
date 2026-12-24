import * as T from './three.module.js'
import {skyLightGLSL,keyGLSL} from './daylight.js'
import {siteGLSL} from './site.js'

// Soft shadows under small things that move about. Each thing is taken for one
// ball or a few, and for a ball it can be worked out at every spot on the snow
// what it takes of the sun and of the sky. The light map of the yard knows
// nothing about them before they lie still.
const {hypot,max,min}=Math
const material=uniforms=>new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8,
 vertexShader:'attribute vec4 ball;attribute vec2 rim,force;varying vec3 w;varying vec4 f,e;void main(){w=position;f=ball;e=vec4(rim,force);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 w;varying vec4 f,e;uniform float skyGain;uniform vec3 lampTint;uniform sampler2D yardMap;${siteGLSL}${skyLightGLSL}${keyGLSL}
 void main(){
  vec2 rim=1.-e.xy*e.xy;float edge=smoothstep(0.,.45,rim.x)*smoothstep(0.,.45,rim.y);
  vec3 c=f.xyz-w;float r=f.w,along=dot(c,keyDir),off=length(c-keyDir*along),l=length(c),soft=.24*r+.035*max(0.,along);
  float sun=1.-edge*e.z*(1.-smoothstep(r-soft,r+soft,off))*smoothstep(-.8*r,.5*r,along),open=1.-edge*e.w*min(.85,1.35*max(0.,c.y/l+.2)*r*r/(l*l));
  vec4 y=texture2D(yardMap,siteUV(w.xz));
  vec3 key=keyTint*(keyDir.y+.09)/1.09*yardShade(w,vec3(0.,1.,0.)),sky=skyLight(vec3(0.,1.,0.))*skyGain*y.a,lamps=lampTint*y.r*y.r*2.;
  gl_FragColor=vec4((key*sun+sky*open+lamps*(.5+.5*open)+.0004)/(key+sky+lamps+.0004),1.);
 }`})
// How far a shadow reaches: from just behind the ball to its far end, along the
// way that the light goes. high: how far above the ground its middle is.
export function stretch(r,high,dir){
 const flat=hypot(dir.x,dir.z),up=max(.05,dir.y),off=max(0,high)*flat/up,half=min(6*r,r/up)*1.25,low=high<3.2*r
 return off>7?low?[-2.6*r,2.6*r]:null:[low?-2.6*r:off-half,max(low?2.6*r:0,off+half)]
}
// fixed: how many have a place of their own, for those that keep count
// themselves. shared: how many more there are to claim.
const across=3,along=6,each=across*along
export function createBlots({scene,uniforms,at,fixed=0,shared=0}){
 const most=fixed+shared,data={position:3,ball:4,force:2},rim=new Int8Array(most*each*2),index=[],list=Array.from({length:most},()=>null),dir={x:0,y:1,z:0},g=new T.BufferGeometry
 for(let k=0;k<most;k++)for(let j=0;j<along;j++)for(let i=0;i<across;i++){
  const o=k*each+j*across+i;rim[o*2]=(j/(along-1)*2-1)*127;rim[o*2+1]=(i/(across-1)*2-1)*127
  if(i&&j)index.push(o-across-1,o-across,o-1,o-1,o-across,o)
 }
 for(const [name,w] of Object.entries(data))g.setAttribute(name,new T.BufferAttribute(new Float32Array(most*each*w),w).setUsage(T.DynamicDrawUsage))
 g.setAttribute('rim',new T.BufferAttribute(rim,2,true));g.setIndex(index)
 const {position:P,ball:B,force:F}=g.attributes,parts=[[0,fixed],[fixed,most]].map(([from,to])=>({from,to,lo:1e9,hi:-1}))
 const mesh=new T.Mesh(g,material(uniforms));mesh.layers.set(1);mesh.userData.noBatch=true;mesh.matrixAutoUpdate=false;mesh.renderOrder=1;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 let count=0
 // Lay the patch on the ground, turned the way the light goes.
 function lay(k){
  const s=list[k],q=parts[k<fixed?0:1],o=k*each;q.lo=min(q.lo,k);q.hi=max(q.hi,k)
  const span=s&&stretch(s.r,s.y-at(s.x,s.z),dir);if(!span)return void P.array.fill(0,o*3,(o+each)*3)
  const flat=hypot(dir.x,dir.z)||1,u=-dir.x/flat,v=-dir.z/flat,[a,b]=span,wide=2.6*s.r
  for(let j=0;j<along;j++)for(let i=0;i<across;i++){
   const n=o+j*across+i,p=a+(b-a)*j/(along-1),w=(i/(across-1)*2-1)*wide,x=s.x+u*p-v*w,z=s.z+v*p+u*w
   P.array[n*3]=x;P.array[n*3+1]=at(x,z)+.012;P.array[n*3+2]=z
   B.array[n*4]=s.x;B.array[n*4+1]=s.y;B.array[n*4+2]=s.z;B.array[n*4+3]=s.r;F.array[n*2]=s.sun;F.array[n*2+1]=s.sky
  }
 }
 // One under a ball at x, y, z. sun and sky: how much it takes of each.
 function set(k,x,y,z,r,sun=1,sky=1){if(!list[k])count++;const s=list[k]??={};s.x=x;s.y=y;s.z=z;s.r=r;s.sun=sun;s.sky=sky;lay(k)}
 function drop(k){if(!list[k])return;list[k]=null;count--;lay(k)}
 // Whoever claims some when all are taken gets the oldest ones.
 const claims=[];let turn=0
 function claim(n){
  const out=[]
  for(let i=0;i<min(n,shared);i++){
   const k=turn;turn=(turn+1)%shared;const j=claims[k]?.indexOf(fixed+k)??-1
   if(j>=0)claims[k][j]=-1
   drop(fixed+k);claims[k]=out;out.push(fixed+k)
  }
  return out
 }
 function release(mine){for(const k of mine??[])if(k>=0){drop(k);claims[k-fixed]=null}}
 function aim(d){dir.x=d.x;dir.y=d.y;dir.z=d.z;list.forEach((s,k)=>s&&lay(k))}
 function flush(){
  for(const q of parts)if(q.hi>=q.lo){
   for(const a of [P,B,F]){a.addUpdateRange(q.lo*each*a.itemSize,(q.hi-q.lo+1)*each*a.itemSize);a.needsUpdate=true}
   q.lo=1e9;q.hi=-1
  }
  mesh.visible=count>0
 }
 return {set,drop,claim,release,aim,flush,mesh,get count(){return count}}
}
