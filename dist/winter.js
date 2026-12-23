import {snowRadiance} from './snowlight.js'
import {roadField} from './road.js'
import * as T from './three.module.js'

const {min,max,sin,cos,sqrt,abs,hypot,floor,exp}=Math
const sat=x=>max(0,min(1,x)),lerp=(x,y,t)=>x+(y-x)*t
const W=768,H=928,cm=.0028
// The same 25 cm lattice is used by suspension, tyres, powder and terrain.
// One byte per cell keeps dirty texture uploads small on phones.
export function makeSnowpack(mask,mobile){
 const depth=new Uint8Array(W*H),unpacked=new Uint8Array(W*H)
 const texture=new T.DataTexture(depth,W,H,T.RedFormat)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.unpackAlignment=1
 const seedNoise=(u,v)=>mask[(u&511)+((v&511)<<9)]
 function noise(x,z,frequency){
  let a=x*frequency,b=z*frequency,i=floor(a),j=floor(b)
  return lerp(lerp(seedNoise(i,j),seedNoise(i+1,j),a-i),lerp(seedNoise(i,j+1),seedNoise(i+1,j+1),a-i),b-j)/255
 }
 let seed=90348,random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const x=(i-W/2)*.25,z=(j-320)*.25
  const s=sat((seedNoise(i-W/2,j-320)-100)/39)
  // Uneven wind-packed layer, raked by shallow ridges.
  let grain=noise(x,z,14),wind=sin(3.9*z-1.6*x+8*noise(x,z,2.4))
  depth[j*W+i]=Math.round(s*s*(4+15*grain+wind*2+8*noise(x-6,z,6)))
 }
 function drift(cx,cz,half,width,angle,height){
  // Curl the windward lip and taper it to a longer lee slope.
  const extent=Math.ceil((half+width*1.6)*4),co=cos(angle),si=sin(angle)
  for(let j=max(0,floor(cz*4+320)-extent);j<min(H,cz*4+320+extent);j++)
   for(let i=max(0,floor(cx*4+W/2)-extent);i<min(W,cx*4+W/2+extent);i++){
    let x=(i-W/2)*.25,z=(j-320)*.25
    let u=((x-cx)*co+(z-cz)*si)/half
    if(abs(u)>1.12)continue
    let irregular=noise(x+11,z-7,7)-.45
    let v=((z-cz)*co-(x-cx)*si)/width-.27*sin(4*u+cx)-.15*sin(8*u+cz)-.5*irregular
    v*=v>0?.69:1.27
    let ridge=sat(1-u*u-v*v+.34*irregular),idx=j*W+i
    let thick=height*ridge*ridge*(1.22+.62*irregular+.22*sin(8*u+cz)+.10*sin(x*3.1+z*.8))
    depth[idx]=min(250,depth[idx]+roundDepth(thick))
   }
 }
 function roundDepth(h){return Math.round(h/cm)}
 const features=[
  [13.1,-7.2,6.6,1.52,-.22,.239],[9.2,-6.8,2.8,.99,-.48,.117],
  [11.8,-19.2,4.2,1.88,.34,.154],[7.8,-31,6.7,1.57,.14,.245],
  [10,4.2,3.8,1.53,-.75,.144],[18.6,2.1,3.1,1.29,-1.06,.153],
  [15.9,8.52,4.6,1.31,-.27,.146],[-6,5.5,8,2.1,.12,.199],
  [23,-9.6,5.45,1.52,.68,.196],[33,11.8,5.6,1.46,-.44,.191]]
 for(const d of features)drift(...d)
 for(let j=0;j<182;j++){
  const x=random()*170-85,z=random()*128-64
  if(x>1&&x<28&&z>-34&&z<15)continue
  let a=random()*1.7-.85,w=1+random()*1.4,l=2.9+random()*6.3,h=.075+.182*random()
  drift(x,z,l,w,a,h)
  if(j%3==0)drift(x+.56*l*cos(a),z+.56*l*sin(a)-1,l*.51,w*.68,a-.29,h*.65)
 }
 // Ribbons of wind-blown snow cross the open spaces between the deeper drifts.
 for(let i=0;i<97;i++){
  const x=random()*172-86,z=random()*121-59
  const w=.43+random()*.81,l=3.3+random()*8.9,a=random()*.48-.37
  drift(x,z,l,w,a,.04+random()*.095)
  drift(x+2,z+1.6,l*.7,w*.6,a+.045,.034+random()*.046)
 }
 for(let d of [[19,6,3.8,.99,-.9,.114],[16,-1.7,3.4,.84,.28,.098],[7,-13,4.2,1.56,-.44,.14],
  [17,-23,6,1.91,.54,.183],[10,9,6.1,1.87,.4,.24],[5,-42,6.3,1.2,.157,.18]])drift(...d)
 for(let x of [-35,4])for(let d of [-1,1])drift(x+3.26*d,-55.3,3.3,1.27,1.48,.21)
 for(let x of [-75,75])for(let z of [-31,31])for(let d of [-1,1])drift(x+3.26*d,z-.3,3.3,1.27,1.48,.21)
 for(let x of [-58,0,58])for(let z of [-34,34])drift(x+1.2,z,4.1,2.32,.42,.248)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  let x=(i-W/2)*.25,z=(j-320)*.25
  const factor=sat((hypot(x-15,z-4)-1.9)/1.48)*sat(min(94-abs(x),78-abs(z))*.35)
  depth[j*W+i]*=factor
 }
 // Intermittent wind slabs, a scalloped edge and a longer wind shadow.
 const slabs=[[8.7,-35,7,5.25,.04,.57],[3,-9,6.3,3.54,.8,.452],[23,-3,6.93,3.6,-1.23,.55],
 [-27,13,9,4.6,-.38,.54],[-33,-21,6,4,.9,.52],[-51,-38,5.8,4.1,.24,.55],[-60,17,7,4.7,1.12,.58],
 [51,45,7.3,4.8,.58,.47],[32,-43,8,4,-.17,.57],[61,-14,8.52,4.8,-1.36,.55],[37,25,6.2,3.8,1,.6],
 [-17,43,9.3,3.5,.15,.61],[10,56,6,5.4,.51,.51],[-69,56,8,4,-.14,.55],[-7,-51,7.2,3.5,-.88,.5],
 [76,1,7,5.15,.84,.59],[46,-4,5.8,3.3,-1.11,.48],[-10,1,4.5,3.6,.24,.53]]
 for(let [x,z,l,w,a,h] of slabs){
  drift(x,z,l,w,a,h)
  drift(x-1.6*sin(a),z+1.6*cos(a),l*1.38,w*.67,a+.15,h*.37)
 }
 for(let j=320+4*65;j<H;j++)for(let i=0;i<W;i++){
  const x=i*.25-96,z=j*.25-80,k=j*W+i
  let road=roadField(x,z),edge=road+1.26*noise(x,z,2.4)-.68
  let grain=noise(x,z,12),distance=hypot(max(0,abs(x)-24),max(0,z-93))-23
  const shoulder=sat((edge+1.1)*.34)
  let fill=(.38+.34*grain+.21*sin(x*.72+z*.55)**2)*shoulder**1.25
  const clear=sat((abs(distance)-.6)/4.3)
  if(z>69)depth[k]=Math.round(4+grain*5+clear*(z>121&&abs(x)<22?2:17))
  depth[k]=min(250,depth[k]+roundDepth(fill*sat((z-67)/3)))
 }
 for(let s of [-1,1]){
  drift(52.5*s,82,6.2,2.9,1.45,.42)
  drift(44*s,104,4.6,2.53,-s*.51,.32)
  drift(18*s,138,6.1,3.8,s*.22,.43)
 }
 unpacked.set(depth)
 texture.needsUpdate=true
 function sample(x,z){
  const u=x*4+W/2,v=z*4+320,i=floor(u),j=floor(v)
  if(i<0||i>=W-1||j<0||j>=H-1)return 0
  let k=j*W+i
  return cm*lerp(lerp(depth[k],depth[k+1],u-i),lerp(depth[k+W],depth[k+1+W],u-i),v-j)
 }
 // Accumulate edits from all four tyres and every physics substep.
 // An 8-byte aligned window works with all WebGL unpack alignments.
 const patch=new Uint8Array(64*64)
 let left=W,right=-1,top=H,bottom=-1
 function clean(){left=W;right=-1;top=H;bottom=-1}
 // Only a fraction of the displaced material stays on the surface. Roll it
 // up on the shoulders of the rut. Limit buildup on repeated passes.
 function berm(i,j,units){
  if(units<=0||i<1||j<1||i>=W-1||j>=H-1)return
  const k=j*W+i,old=depth[k],h=min(248,unpacked[k]+21,old+units)
  if(h<=old)return
  depth[k]=h
  left=min(i,left);right=max(i,right);top=min(j,top);bottom=max(j,bottom)
 }
 function crush(x,z,dx=0,dz=0,bias=0){
  let u=x*4+W/2,v=z*4+320,a=Math.round(u),b=Math.round(v)
  if(a<2||a>=W-2||b<2||b>=H-2)return
  let shifted=0
  for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){
   let k=j*W+i,r2=(i-u)**2+(j-v)**2
   if(depth[k]===0||r2>1.5)continue
   let remain=unpacked[k]*(.108+.108*sat(unpacked[k]/145))
   let compacted=Math.round(lerp(depth[k],remain,.69*sat(1-r2/1.49)))
   if(compacted<depth[k]){
    shifted+=depth[k]-compacted
    depth[k]=compacted
    left=min(i,left);right=max(i,right);top=min(j,top);bottom=max(j,bottom)
   }
  }
  if(shifted>4&&(dx||dz)){
   const h=shifted*.112
   berm(Math.round(u+1.63*dx),Math.round(v+1.63*dz),Math.round(h*(1+bias)))
   berm(Math.round(u-1.63*dx),Math.round(v-1.63*dz),Math.round(h*(1-bias)))
  }
 }
 function flush(renderer){
  if(right<left)return
  const x0=left&~7,width=((right+8)&~7)-x0,height=bottom+1-top
  const record=renderer?.properties?.get(texture)
  // Use the ordinary upload for first use, resets, context recreation and
  // discontinuous changes. The backing array always holds the entire map.
  if(!record?.__webglTexture||record.__version!==texture.version||width*height>patch.length){
   texture.needsUpdate=true
   if(renderer?.updateSnow&&width*height<=patch.length){
    for(let j=0,k=top*W+x0;j<height;j++,k+=W)patch.set(depth.subarray(k,k+width),j*width)
    renderer.updateSnow(patch,x0,top,width,height,texture.version)
   }
   clean();return
  }
  for(let j=0,k=top*W+x0;j<height;j++,k+=W)patch.set(depth.subarray(k,k+width),j*width)
  const gl=renderer.getContext()
  // Bind through the renderer's state cache so subsequent sampler binds are valid.
  renderer.state.bindTexture(gl.TEXTURE_2D,record.__webglTexture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
  gl.texSubImage2D(gl.TEXTURE_2D,0,x0,top,width,height,gl.RED,gl.UNSIGNED_BYTE,patch)
  clean()
 }
 function reset(){depth.set(unpacked);clean();texture.needsUpdate=true}
 // Full detail on the drivable patch only. The outer ring reaches the skyline.
 function geometry(){
  const m=mobile?3:2,nx=W/m,nz=Math.ceil(H/m)
  const g=new T.PlaneGeometry(192,160,nx+2,nz+2),a=g.attributes.position
  for(let j=0;j<=nz+2;j++)for(let i=0;i<=nx+2;i++){
   a.setXYZ(j*(nx+3)+i,i===0?-170:i===nx+2?170:(i-1)/nx*192-96,
    j===0?170:j===nz+2?-254:80-(j-1)/nz*232,0)
  }
  return g
 }
 return {sample,crush,texture,reset,flush,geometry}
}

// Billboards are instanced so a dense rooster tail costs one draw call.
// They have finite lives in world space, including after a sudden spin.
export function makeMist(scene,webgl,mobile,canvas,lightField){
 const count=mobile?310:494
 let seed=910,random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const pool=Array.from({length:count},()=>({position:new T.Vector3(),v:new T.Vector3(),life:0}))
 let head=0,n=0,offsets,sizes,colors,geo,batch
 if(webgl){
  const sheet=canvas(192,192,(c,w,h)=>{
   for(let j=0;j<244;j++){
    const a=6.283*random(),r=.368*Math.sqrt(random()),cx=(.5+r*cos(a))*w,cy=(.5+r*sin(a))*h
    const l=5+random()*21
    let g=c.createRadialGradient(cx,cy,0,cx,cy,l)
    g.addColorStop(0,'rgba(255,255,255,'+(.15*(1-r*2.68))+')')
    g.addColorStop(.64,'rgba(255,255,255,'+(.046*(1-r*2.68))+')')
    g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(cx-l,cy-l,2*l,2*l)
   }
  })
  const quad=new T.PlaneGeometry(1,1)
  geo=new T.InstancedBufferGeometry()
  geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv)
  function attrib(name,k){
   let a=new T.InstancedBufferAttribute(new Float32Array(count*k),k)
   a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
  }
  offsets=attrib('centerP',3);sizes=attrib('extent',3);colors=attrib('mistTint',4)
  batch=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...lightField,puff:{value:sheet}},
    vertexShader:snowRadiance+`attribute vec3 centerP,extent;
    attribute vec4 mistTint;varying vec4 tint;varying vec2 tile;
    void main(){
     tile=uv;
     vec4 mv=viewMatrix*vec4(centerP,1.);
     float a=cos(extent.z),b=sin(extent.z);
     mv.xy+=mat2(a,b,-b,a)*(position.xy*extent.xy);
     vec3 point=centerP+(vec4(mv.xy-(viewMatrix*vec4(centerP,1.)).xy,0.,0.)*viewMatrix).xyz;
     tint=vec4(scatterAt(point,.98)*mistTint.r,mistTint.a);
     tint.a*=smoothstep(-.08,.14,point.y+.051);
     tint.a*=smoothstep(.76,2.1,-mv.z);
     vec3 toCar=(viewMatrix*vec4(center.x,.874,center.y,1.)).xyz;
     vec2 separation=mv.xy-toCar.xy*(mv.z/min(-.1,toCar.z));
     float pass=length(separation*vec2(.756,1.14));
     float cover=1.-smoothstep(.28,1.325,pass);
     float front=smoothstep(.64,2.01,mv.z-toCar.z);
     tint.a*=1.-.694*front*cover;
     gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`uniform sampler2D puff;varying vec4 tint;varying vec2 tile;
    void main(){
     float m=texture2D(puff,tile).a;
     float grain=texture2D(puff,fract(tile*2.13)).a;
     float wisps=texture2D(puff,fract(tile*4.9+vec2(.4,.1))).a;
     float mask=min(1.,pow(m,.92)*(.97+1.43*grain+.57*wisps));
     gl_FragColor=vec4(tint.rgb,tint.a*mask);
    }`}))
  batch.layers.set(1);batch.frustumCulled=false;batch.renderOrder=4;batch.visible=false
  scene.add(batch)
 }
 function spawn(steam,x,y,z,vx,vy,vz,lifetime,strength,span){
  let p=pool[head++%count]
  p.position.set(x,y,z);p.v.set(vx,vy,vz)
  p.life=p.total=lifetime;p.steam=steam;p.base=strength;p.size=span
  p.angle=random()*6.28;p.twist=random()*4.6-2.3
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
   p.radius=p.size*(steam?.087+1.29*t**.75:.173+.96*Math.sqrt(t))
   p.alpha=p.base*(1-t)**(steam?1.82:1.55)*min(1,.32+age*18)
   if(!webgl){
    const fx=(r.x-x)*cs-(r.z-z)*sn,fz=(r.x-x)*sn+(r.z-z)*cs
    let warm=hypot(r.x-58*Math.round(r.x/58),abs(r.z)-34)<13
    let tail=fz>2&&fz<4.2&&abs(fx)<1.64&&r.y<1.4
    p.shade=tail&&brake?'#ff5a37':tail&&lightField.back.value?'#fffbd8':warm?'#ffd3a0':fz< -2&&abs(fx)<2.1?'#fff3c9':'#c6daed'
    continue
   }
   offsets.setXYZ(n,r.x,r.y,r.z)
   sizes.setXYZ(n,p.radius*1.14,p.radius*(steam?.9:.83),p.angle)
   colors.setXYZW(n,(steam?.753:1.045)*(.882+.17*cos(p.angle)),0,0,p.alpha)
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
