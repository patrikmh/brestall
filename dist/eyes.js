import * as T from './three.module.js'

// Somebody looks out from between the trees when it is dark. Nobody has seen
// more of them than their eyes, and those are gone when a car comes near.
const {sin,cos,hypot,min,max,floor}=Math
export function createEyes({scene,plan,trees,at,coarse}){
 let k=6113;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 // Under the outermost boughs of a tall tree, looking at the open ground.
 const list=[]
 for(const [x,z,h,kind] of trees){
  if(h<9||kind===2||rand()>.6)continue
  const e=plan.inside(x,z);if(e>-1.6||e<-6.5)continue
  const u=plan.inside(x+2,z)-plan.inside(x-2,z),v=plan.inside(x,z+2)-plan.inside(x,z-2),l=hypot(u,v)||1,s=rand()<.5?-1:1
  const a=x-v/l*.9*s+u/l*h*.10,b=z+u/l*.9*s+v/l*h*.10;if(plan.inside(a,b)>-.3)continue;if(list.some(q=>hypot(q.x-a,q.z-b)<11))continue
  const big=rand();list.push({x:a,z:b,y:at(a,b)+.4+1.5*big,u:v/l,v:-u/l,gap:.07+.10*big,size:.075+.07*big,hue:rand(),next:rand()*6,shut:0,open:0})
 }
 const n=list.length*2,place=new Float32Array(n*3),tone=new Float32Array(n*3),size=new Float32Array(n)
 list.forEach((e,i)=>{for(const [j,s] of [[0,-1],[1,1]]){place.set([e.x+e.u*e.gap*s,e.y,e.z+e.v*e.gap*s],(i*2+j)*3);size[i*2+j]=e.size}})
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(place,3));g.setAttribute('tone',new T.BufferAttribute(tone,3).setUsage(T.DynamicDrawUsage));g.setAttribute('wide',new T.BufferAttribute(size,1))
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:{tall:{value:400}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute vec3 tone;attribute float wide;uniform float tall;varying vec3 c;void main(){vec4 q=viewMatrix*vec4(position,1.);c=tone;gl_Position=projectionMatrix*q;gl_PointSize=dot(tone,tone)>0.?clamp(tall*wide*4.4/max(.5,-q.z),3.,70.):0.;}',
  fragmentShader:'varying vec3 c;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p*vec2(1.,1.25)),slit=1.-.85*exp(-pow(p.x*9.,2.))*step(d,.42);gl_FragColor=vec4(c*((1.-smoothstep(.34,.46,d))*slit+.22*exp(-d*d*6.)),1.);}'}))
 m.frustumCulled=false;m.userData.noBatch=true;m.layers.set(1);m.renderOrder=3;scene.add(m)
 const reach=coarse?70:95
 return (dt,cam,x,z,night)=>{
  m.visible=night>.02;if(!m.visible)return
  m.material.uniforms.tall.value=innerHeight*.5/Math.tan(cam.fov*Math.PI/360)
  list.forEach((e,i)=>{
   const d=hypot(e.x-x,e.z-z),on=d<reach&&d>13+6*e.hue?1:0;e.open+=(on-e.open)*min(1,dt*(on?1.6:9))
   // They blink, all in their own time.
   if((e.next-=dt)<0){e.shut=.14;e.next=1.5+7*rand()}e.shut=max(0,e.shut-dt)
   const l=e.open<.02||e.shut>0?0:e.open*night*min(1,(reach-d)/22+.05)*2.4;for(const j of [0,1])tone.set([l,l*(.55+.4*e.hue),l*.10],(i*2+j)*3)
  })
  g.attributes.tone.needsUpdate=true
 }
}
