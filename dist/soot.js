import * as T from './three.module.js'

// Black smoke. A diesel has no throttle: the pedal gives it more fuel, and the
// air stays what it is. When the pump gives more than the air can burn, the
// rest comes out as soot. That happens in three cases: the moment the pedal
// goes down, when the engine is asked to pull from low revs, and to some extent
// all the time at full throttle.
const {PI,cos,exp,max,min,sin,hypot}=Math
const clip=x=>max(0,min(1,x))
export class Soot{
 constructor(){this.reset()}
 reset(){this.last=this.puff=this.level=0}
 // Returns how black the exhaust is, from 0 to 1.
 step(dt,{throttle,rpm,limit,shift=false}){
  // The governor takes away the fuel close to the limit. So does the driver
  // for as long as the clutch is down.
  const fuel=shift?0:throttle*clip((limit-rpm)/260)
  this.puff=min(1.15,this.puff+1.15*max(0,fuel-this.last))*exp(-dt/.62);this.last=fuel
  const pulling=clip((2700-rpm)/1500),want=clip(fuel*fuel*(.66+.26*pulling)+.75*this.puff*fuel)
  this.level+=(want-this.level)*(1-exp(-dt*(want>this.level?16:5)))
  return this.level
 }
}

// Where the car stands still and works, the soot falls on the snow behind it.
// Each mark is a soft patch that darkens what lies under it.
export function sootMarks({scene,at,coarse}){
 const most=coarse?70:140,side=5,each=side*side,geo=new T.BufferGeometry,uv=new Float32Array(most*each*3),pos=new Float32Array(most*each*3),index=[]
 for(let k=0;k<most;k++)for(let j=1;j<side;j++)for(let i=1;i<side;i++){const o=k*each+j*side+i;index.push(o-side-1,o-1,o-side,o-side,o-1,o)}
 const P=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage),U=new T.BufferAttribute(uv,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',P);geo.setAttribute('stain',U);geo.setIndex(index)
 const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-10,
  vertexShader:'attribute vec3 stain;varying vec3 f;varying vec2 w;void main(){f=stain;w=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  // Grains and streaks, so that it looks strewn and not airbrushed.
  fragmentShader:`varying vec3 f;varying vec2 w;
  float dice(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float soft(vec2 p){vec2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);return mix(mix(dice(i),dice(i+vec2(1.,0.)),u.x),mix(dice(i+vec2(0.,1.)),dice(i+1.),u.x),u.y);}
  void main(){
   float d=length(f.xy),fall=1.-smoothstep(.08,1.,d+.34*(soft(w*7.)-.5)+.16*(soft(w*19.)-.5)),k=f.z*fall*(.72+.5*soft(w*46.));
   gl_FragColor=vec4(mix(vec3(1.),vec3(.085,.078,.07),clamp(k,0.,.93)),1.);
  }`}))
 mesh.layers.set(1);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=1;mesh.userData.noBatch=true;mesh.visible=false;scene.add(mesh)
 let head=0,count=0,now=null
 function write(s){
  const o=s.k*each
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
   const n=o+j*side+i,u=i/(side-1)*2-1,v=j/(side-1)*2-1,a=u*s.wide,b=v*s.long,x=s.x+cos(s.turn)*a+sin(s.turn)*b,z=s.z-sin(s.turn)*a+cos(s.turn)*b
   pos[n*3]=x;pos[n*3+1]=at(x,z)+.014;pos[n*3+2]=z;uv[n*3]=u;uv[n*3+1]=v;uv[n*3+2]=s.dark
  }
  for(const q of [P,U]){q.addUpdateRange(o*3,each*3);q.needsUpdate=true}
 }
 return {
  // Soot falls here for dt seconds. turn: the way that the pipe points.
  fall(dt,x,z,turn,level,rnd){
   if(level<.05)return
   if(!now||hypot(now.x-x,now.z-z)>.42||now.dark>.86){
    now={k:head,x,z,turn:turn+(rnd()-.5)*.7,wide:.34+.22*rnd(),long:.62+.45*rnd(),dark:0,shown:0}
    head=(head+1)%most;count=min(most,count+1);geo.setDrawRange(0,count*(side-1)**2*6);mesh.visible=true
   }
   now.dark+=dt*level*.62
   // No need to send it over for a change that nobody can see.
   if(now.dark-now.shown>.012){now.shown=now.dark;write(now)}
  },
  clear(){head=count=0;now=null;mesh.visible=false;geo.setDrawRange(0,0)},
  mesh
 }
}
