import * as T from './three.module.js'

// Sparks from steel against something hard. Each is a glowing thread between
// where it is and where it just was. They fall, bounce and burn out, and the
// newest take the place of the oldest.
const {exp,min,random}=Math
export function createSparks({scene,at,coarse}){
 const n=coarse?70:180,head=new Float32Array(n*12),tail=new Float32Array(n*12),heat=new Float32Array(n*4),index=[],side=new Float32Array(n*4)
 for(let i=0;i<n;i++){side.set([-1,1,1,-1],i*4);index.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)}
 // The first two corners are at the head and the last two at the tail.
 const g=new T.BufferGeometry,end=Float32Array.from({length:n*4},(_,i)=>+(i%4>1)),live=(a,k)=>{const q=new T.BufferAttribute(a,k);q.setUsage(T.DynamicDrawUsage);return q}
 g.setAttribute('position',live(head,3));g.setAttribute('tail',live(tail,3));g.setAttribute('heat',live(heat,1));g.setAttribute('side',new T.BufferAttribute(side,1));g.setAttribute('end',new T.BufferAttribute(end,1));g.setIndex(index)
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{aspect:{value:1.78}},
  vertexShader:`attribute vec3 tail;attribute float heat,side,end;uniform float aspect;varying float h,s,e;
  void main(){vec4 a=projectionMatrix*viewMatrix*vec4(position,1.),b=projectionMatrix*viewMatrix*vec4(tail,1.);
   vec2 d=(a.xy/max(.01,a.w)-b.xy/max(.01,b.w))*vec2(aspect,1.);d=length(d)>1e-5?normalize(d):vec2(0.,1.);
   vec4 q=end>.5?b:a;float wide=max(.012,.0028*q.w)*(.45+.55*min(1.,heat));q.xy+=vec2(-d.y/aspect,d.x)*side*wide;q.xy+=d/vec2(aspect,1.)*(end>.5?-wide:wide);
   gl_Position=heat>0.&&a.w>.1&&b.w>.1?q:vec4(2.,2.,2.,1.);h=heat;s=side;e=end;}`,
  fragmentShader:`varying float h,s,e;void main(){float core=1.-s*s;vec3 c=mix(vec3(2.4,.34,.03),vec3(9.,5.2,2.1),clamp(h,0.,1.));gl_FragColor=vec4(c*core*min(1.,h*2.)*(1.-.85*e),1.);}`})
 const o=new T.Mesh(g,material);o.frustumCulled=false;o.visible=false;o.userData.noBatch=true;o.layers.set(1);o.renderOrder=6;scene.add(o)
 const bits=Array.from({length:n},()=>({h:0}));let next=0,busy=false
 // vx, vy, vz: which way most of them go. wild: how much they spread.
 function burst(count,x,y,z,vx,vy,vz,wild=3){
  count=Math.round(min(coarse?26:70,count*(coarse?.5:1)))
  for(let i=0;i<count;i++){
   const b=bits[next];next=(next+1)%n;const k=.35+random()
   Object.assign(b,{x:x+(random()-.5)*.12,y:y+(random()-.5)*.1,z:z+(random()-.5)*.12,vx:vx*k+(random()-.5)*wild,vy:vy*k+random()*wild*.6,vz:vz*k+(random()-.5)*wild,h:.7+.7*random(),fade:1.3+2.2*random()})
  }
  if(count){busy=true;o.visible=true}
 }
 function update(dt,aspect){
  if(!busy)return
  busy=false;material.uniforms.aspect.value=aspect
  for(let i=0;i<n;i++){
   const b=bits[i];if(b.h>0){
    busy=true;b.h-=dt*b.fade;b.vy-=9.81*dt;const drag=exp(-dt*1.1);b.vx*=drag;b.vz*=drag;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
    const floor=at(b.x,b.z)+.012;if(b.y<floor){b.y=floor;b.vy*=-.42;b.vx*=.7;b.vz*=.7;b.h-=.12}
   }
   const on=b.h>0,t=.042
   for(let j=0;j<4;j++){const k=i*12+j*3;heat[i*4+j]=on?b.h:0;if(on){head[k]=b.x;head[k+1]=b.y;head[k+2]=b.z;tail[k]=b.x-b.vx*t;tail[k+1]=b.y-b.vy*t;tail[k+2]=b.z-b.vz*t}}
  }
  for(const a of ['position','tail','heat'])g.attributes[a].needsUpdate=true
  if(!busy)o.visible=false
 }
 return {burst,update,mesh:o,clear(){for(const b of bits)b.h=0;busy=true;update(0,1.78);o.visible=false},get live(){return bits.filter(b=>b.h>0).length}}
}
