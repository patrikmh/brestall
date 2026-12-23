import * as T from './three.module.js'
import {pass} from './film.js'
import {snowRadiance} from './snowlight.js'
import {masts} from './site.js'

const {min,max,cos,sin,sqrt,abs,hypot,exp}=Math
const lerp=(x,y,t)=>x+(y-x)*t

// Four different clouds of powder. Each one is a heap of round lumps that the
// wind has frayed. Red and green hold which way the surface faces, blue how
// deep in a fold it lies and alpha how much of the light it stops.
function cloudSheet(R,size){
 const out=new T.WebGLRenderTarget(size,size,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 at;void main(){at=uv*2.;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 at;
  vec4 dice(vec2 p){return fract(sin(vec4(dot(p,vec2(12.99,78.23)),dot(p,vec2(39.35,11.14)),dot(p,vec2(73.16,52.24)),dot(p,vec2(27.62,94.67))))*43758.5453);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(dice(i).x,dice(i+vec2(1.,0.)).x,f.x),mix(dice(i+vec2(0.,1.)).x,dice(i+1.).x,f.x),f.y);}
  float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.62,1.18,-1.18,1.62)*p+3.7;a*=.5;}return s;}
  float heap(vec2 p,float kind){
   p+=.42*(vec2(fbm(p*2.3+kind*7.),fbm(p*2.3+kind*7.+31.))-.5)+.13*(vec2(fbm(p*8.+kind),fbm(p*8.+kind+17.))-.5);
   float sum=1.;
   for(int i=0;i<30;i++){
    vec4 r=dice(vec2(float(i)+.5,kind*3.1+1.7));
    float size=.13+.30*r.z*r.z,turn=r.x*6.2832,far=sqrt(r.y)*(.74-size);
    vec2 q=p-vec2(cos(turn),sin(turn)*.86)*far;float k=1.-dot(q,q)/(size*size);
    if(k>0.)sum+=exp(9.*(sqrt(k)*size+r.w*.12))-1.;
   }
   return log(sum)/9.;
  }
  void main(){
   vec2 cell=floor(at),p=fract(at)*2.-1.;float kind=cell.x+2.*cell.y,e=.012,h=heap(p,kind);
   vec2 g=vec2(heap(p+vec2(e,0.),kind)-h,heap(p+vec2(0.,e),kind)-h)/e;
   vec3 n=normalize(vec3(-g*1.15,1.));
   float rim=1.-smoothstep(.72,.97,length(p)),around=(heap(p+.11,kind)+heap(p-.11,kind)+heap(p+vec2(.11,-.11),kind)+heap(p-vec2(.11,-.11),kind))*.25;
   float a=(1.-exp(-h*h*17.))*rim*(.42+1.05*fbm(p*4.1+kind*3.));
   gl_FragColor=vec4(n.xy*.5+.5,clamp(.62+(h-around)*3.4,0.,1.),clamp(a,0.,1.));
  }`})
 pass(R,m,out);m.dispose()
 return out.texture
}

// Billboards are instanced so a dense rooster tail costs one draw call.
// They have finite lives in world space, including after a sudden spin.
export function makeMist(scene,R,mobile,lightField,ground){
 const webgl=R.isWebGLRenderer,count=mobile?310:560
 let seed=910,random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const pool=Array.from({length:count},()=>({position:new T.Vector3(),v:new T.Vector3(),life:0}))
 let head=0,n=0,offsets,sizes,colors,geo,batch
 if(webgl){
  const quad=new T.PlaneGeometry(1,1)
  geo=new T.InstancedBufferGeometry()
  geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv)
  function attrib(name,k){
   let a=new T.InstancedBufferAttribute(new Float32Array(count*k),k)
   a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
  }
  offsets=attrib('centerP',3);sizes=attrib('extent',3);colors=attrib('mistTint',4)
  batch=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...lightField,...ground,puff:{value:cloudSheet(R,mobile?512:1024)}},
    vertexShader:snowRadiance+`attribute vec3 centerP,extent;uniform sampler2D field,relief;
    // How bright, how worn by the wind (below zero for vapour), which picture
    // and how thick.
    attribute vec4 mistTint;varying vec4 tint;varying vec3 tile;varying vec4 turn;varying vec3 sunward,past;varying float high;
    void main(){
     // Clouds roll over the snow as it lies, not over the asphalt below it.
     vec3 middle=centerP+vec3(0.,.714*textureLod(field,fieldUV(centerP.xz),0.).r,0.);
     vec4 mv=viewMatrix*vec4(middle,1.);
     float a=cos(extent.z),b=sin(extent.z);
     tile=vec3((uv*.97+.015+vec2(mod(mistTint.b,2.),floor(mistTint.b*.5)))*.5,mistTint.g);
     mv.xy+=mat2(a,b,-b,a)*(position.xy*extent.xy);
     vec3 point=middle+(vec4(mv.xy-(viewMatrix*vec4(middle,1.)).xy,0.,0.)*viewMatrix).xyz;
     tint=vec4(scatterAt(point,.98)*mistTint.r,mistTint.a);high=point.y-.714*textureLod(field,fieldUV(point.xz),0.).r-textureLod(relief,siteUV(point.xz),0.).x;
     turn=vec4(a,b,(viewMatrix*vec4(0.,1.,0.,0.)).yz);
     sunward=(viewMatrix*vec4(keyDir,0.)).xyz*min(1.,dot(keyTint,vec3(.6)));
     tint.a*=smoothstep(.76,2.1,-mv.z);
     vec3 toCar=(viewMatrix*vec4(center.x,.874,center.y,1.)).xyz;
     // Where the cloud would hide the car it is thinned out.
     past=vec3((mv.xy-toCar.xy*(mv.z/min(-.1,toCar.z)))*vec2(.756,1.14),smoothstep(.64,2.01,mv.z-toCar.z));
     gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`uniform sampler2D puff;varying vec4 tint;varying vec3 tile;varying vec4 turn;varying vec3 sunward,past;varying float high;
    void main(){
     // Vapour from the exhaust has no edges, only a soft middle.
     float vapour=step(tile.z,-.001),worn=abs(tile.z)*.62;
     vec4 t=texture2D(puff,tile.xy,vapour*3.4);
     vec2 f=t.xy*2.-1.;vec3 n=vec3(turn.x*f.x-turn.y*f.y,turn.y*f.x+turn.x*f.y,sqrt(max(.04,1.-dot(f,f))));
     // Bright on top, blue in the folds, and thin parts let the light through.
     float above=dot(n.yz,turn.zw),lit=mix(.66+.40*above+.34*(t.b-.62)+.42*dot(n,sunward),.86,.62*vapour);
     vec3 c=tint.rgb*mix(vec3(.74,.83,1.),vec3(1.04,1.03,1.),clamp(lit,0.,1.))*(.54+.62*max(0.,lit));
     float a=mix(smoothstep(worn+.03,worn+.78,t.a),t.a*t.a*1.3,vapour)*tint.a*smoothstep(-.01,.19,high)*(1.-.62*past.z*(1.-smoothstep(.3,1.35,length(past.xy))));
     gl_FragColor=vec4(c,a);
    }`}))
  batch.layers.set(1);batch.frustumCulled=false;batch.renderOrder=4;batch.visible=false
  scene.add(batch)
 }
 function spawn(steam,x,y,z,vx,vy,vz,lifetime,strength,span){
  let p=pool[head++%count]
  p.position.set(x,y,z);p.v.set(vx,vy,vz)
  p.life=p.total=lifetime;p.steam=steam;p.base=strength;p.size=span;p.kind=head&3
  p.angle=random()*6.28;p.twist=random()*3.2-1.6
 }
 function update(dt,x,z,sn,cs,brake){
  n=0
  for(const p of pool){
   if(p.life<=0)continue
   p.life-=dt
   if(p.life<=0)continue
   let steam=p.steam,t=1-p.life/p.total,age=t*p.total
   let r=p.position,v=p.v,drag=exp(-dt*(steam?2.16:2.55))
   const wind=lightField.storm.value,swirl=steam?.45:1.55
   const WX=.61+wind*3.63+swirl*sin(age*4.26+p.angle),WZ=.21-wind+swirl*cos(age*3.15-p.angle)
   v.x=WX+(v.x-WX)*drag;v.z=WZ+(v.z-WZ)*drag
   v.y=steam?lerp(v.y,.416+.19*t,1-drag):v.y*drag+(.41*sin(age*7+p.angle)-.4)*dt
   r.addScaledVector(v,dt);r.y=max(.077,r.y)
   p.angle+=dt*p.twist*(1.-.77*t)
   p.radius=p.size*(steam?.075+.82*t**.7:.15+1.0*sqrt(t))
   p.alpha=p.base*(1-t)**(steam?1.82:1.4)*min(1,.32+age*18)
   if(!webgl){
    const fx=(r.x-x)*cs-(r.z-z)*sn,fz=(r.x-x)*sn+(r.z-z)*cs
    let warm=masts.some(([a,b])=>hypot(r.x-a,r.z-b)<13)
    let tail=fz>2&&fz<4.2&&abs(fx)<1.64&&r.y<1.4
    p.shade=tail&&brake?'#ff5a37':tail&&lightField.back.value?'#fffbd8':warm?'#ffd3a0':fz< -2&&abs(fx)<2.1?'#fff3c9':'#c6daed'
    continue
   }
   offsets.setXYZ(n,r.x,r.y,r.z)
   sizes.setXYZ(n,p.radius*1.24,p.radius*(steam?1.06:.96),p.angle)
   colors.setXYZW(n,(steam?.96:1.08)*(.95+.07*cos(p.angle)),steam?-.01-t:t,p.kind,steam?p.alpha*.3:p.alpha)
   n++
  }
  if(webgl){
   batch.visible=n>0;geo.instanceCount=n
   if(n)for(const attr of [offsets,sizes,colors]){
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,n*attr.itemSize)
    attr.needsUpdate=true
   }
  }
 }
 function clear(){for(let p of pool)p.life=0;head=n=0;if(batch)batch.visible=false}
 return {pool,spawn,update,clear}
}

// Lumps that have come to rest beside the tracks. They stay until newer ones
// need their places.
export function makeCrumbs(scene,material,most){
 const at=new Float32Array(most*3),seed=new Float32Array(most),geo=new T.BufferGeometry()
 // One is added to the seed of a lump that lies still.
 for(let i=0;i<most;i++)seed[i]=1.62+.379*((i*.618034)%1)
 const place=new T.BufferAttribute(at,3).setUsage(T.DynamicDrawUsage);geo.setAttribute('position',place);geo.setAttribute('seed',new T.BufferAttribute(seed,1))
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1);geo.setDrawRange(0,0)
 const points=new T.Points(geo,material);points.layers.set(1);points.frustumCulled=false;points.renderOrder=2;points.visible=false;scene.add(points)
 let head=0,full=0
 return {
  drop(x,y,z){
   const i=head*3;at[i]=x;at[i+1]=y;at[i+2]=z
   place.addUpdateRange(i,3);place.needsUpdate=true
   head=(head+1)%most;full=max(full,head||most);geo.setDrawRange(0,full);points.visible=true
  },
  clear(){head=full=0;geo.setDrawRange(0,0);points.visible=false}
 }
}
