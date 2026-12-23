import {snowRadiance} from './snowlight.js'
import {site,halls,station,shelters,heaps,masts,trucks,zones} from './site.js'
import * as T from './three.module.js'

const {min,max,sin,cos,sqrt,abs,hypot,floor,exp}=Math
const sat=x=>max(0,min(1,x)),lerp=(x,y,t)=>x+(y-x)*t
const W=site.w*4,H=site.h*4,X0=site.x0,Z0=site.z0,cm=.0028
// The same 25 cm lattice is used by suspension, tyres, powder and terrain.
// One byte per cell keeps dirty texture uploads small on phones.
export function makeSnowpack(mask,plan){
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
 const roundDepth=h=>Math.round(h/cm)
 // Ploughed ground keeps a thin, uneven layer. A ridge runs along its edge
 // and beyond it the snow has been left as it fell.
 // The mask is smooth over some sixty cells, so the coarsest shape that a
 // frequency of f gives is about 64 / f metres across.
 const {ground,kind,across}=plan,pw=plan.W
 function lay(i,j,x,z,d,k){
  let h=0
  if(d<.4){
   const s=sat((seedNoise(i,j)-100)/39)
   h=s*s*(4+15*noise(x,z,14)+sin(3.9*z-1.6*x+8*noise(x,z,2.4))*2+8*noise(x-6,z,6))
   if(kind[k*4]||kind[k*4+1])h*=.55
   // The island in the middle of the big road is never ploughed.
   if(kind[k*4+1]>60&&abs(across[k])<1.35)h=max(h,roundDepth(sat((1.35-abs(across[k]))*2)*(.13+.16*noise(x,z,17))))
  }
  if(d>-1.3){
   const u=.963*x+.27*z,v=.963*z-.27*x,broad=noise(x,z,2.3),lump=noise(x,z,31)
   const tongue=1-abs(2*noise(u*.3,v,11)-1),land=sat((d-.2)/1.6)*(.085+.15*broad+.035*lump+.075*tongue**3)
   let ridge=0
   if(d<3){
    const rough=noise(x,z,17)
    ridge=sat((d+1.1-.6*rough)/.9)*sat((2.8-d-.7*lump)/1.3)*(.12+.36*rough*rough+.2*lump*rough+.1*broad)
   }
   h=max(h,roundDepth(max(land,ridge)*(1-.86*kind[k*4+2]/255)))
  }
  return min(250,h)
 }
 function distance(i,j,k){
  const a=ground[k]
  if(!(i&1))return j&1?(a+ground[k+pw])/2:a
  return j&1?(a+ground[k+1]+ground[k+pw]+ground[k+pw+1])/4:(a+ground[k+1])/2
 }
 for(let j=0;j<H;j+=2)for(let i=0,k=(j>>1)*pw;i<W;i+=2,k++)depth[j*W+i]=lay(i,j,X0+i*.25,Z0+j*.25,ground[k],k)
 // Untouched snow is smooth enough to fill in between every other cell.
 for(let j=0;j<H-2;j++)for(let i=j&1?0:1;i<W-2;i+=j&1?1:2){
  const k=(j>>1)*pw+(i>>1),d=distance(i,j,k),c=j*W+i
  if(d<3.1)depth[c]=lay(i,j,X0+i*.25,Z0+j*.25,d,k)
  else if(!(j&1))depth[c]=(depth[c-1]+depth[c+1])>>1
  else if(!(i&1))depth[c]=(depth[c-W]+depth[c+W])>>1
  else depth[c]=(depth[c-W-1]+depth[c-W+1]+depth[c+W-1]+depth[c+W+1])>>2
 }
 function drift(cx,cz,half,width,angle,height){
  // Curl the windward lip and taper it to a longer lee slope.
  const extent=Math.ceil((half+width*1.6)*4),co=cos(angle),si=sin(angle)
  const u0=(cx-X0)*4,v0=(cz-Z0)*4
  for(let j=max(0,floor(v0)-extent);j<min(H,v0+extent);j++)
   for(let i=max(0,floor(u0)-extent);i<min(W,u0+extent);i++){
    let x=X0+i*.25,z=Z0+j*.25
    let u=((x-cx)*co+(z-cz)*si)/half
    if(abs(u)>1.12)continue
    let v=((z-cz)*co-(x-cx)*si)/width-.27*sin(4*u+cx)-.15*sin(8*u+cz)
    if(abs(v)>1.9)continue
    let irregular=noise(x+11,z-7,7)-.45
    v-=.5*irregular
    v*=v>0?.69:1.27
    let ridge=sat(1-u*u-v*v+.34*irregular),idx=j*W+i
    let thick=height*ridge*ridge*(1.22+.62*irregular+.22*sin(8*u+cz)+.10*sin(x*3.1+z*.8))
    depth[idx]=min(250,depth[idx]+roundDepth(thick))
   }
 }
 const features=[
  [13.1,-7.2,6.6,1.52,-.22,.239],[9.2,-6.8,2.8,.99,-.48,.117],
  [11.8,-19.2,4.2,1.88,.34,.154],[7.8,-31,6.7,1.57,.14,.245],
  [10,4.2,3.8,1.53,-.75,.144],[18.6,2.1,3.1,1.29,-1.06,.153],
  [15.9,8.52,4.6,1.31,-.27,.146],[-6,5.5,8,2.1,.12,.199],
  [23,-9.6,5.45,1.52,.68,.196],[33,11.8,5.6,1.46,-.44,.191]]
 for(const d of features)drift(...d)
 for(let j=0;j<190;j++){
  const x=-73+random()*147,z=-60+random()*184
  if(x>1&&x<28&&z>-34&&z<15)continue
  let a=random()*1.7-.85,w=1+random()*1.4,l=2.9+random()*6.3,h=.07+.17*random()
  drift(x,z,l,w,a,h)
  if(j%3==0)drift(x+.56*l*cos(a),z+.56*l*sin(a)-1,l*.51,w*.68,a-.29,h*.65)
 }
 // Ribbons of wind-blown snow cross the open spaces between the deeper drifts.
 for(let i=0;i<90;i++){
  const x=-74+random()*148,z=-62+random()*186
  const w=.43+random()*.81,l=3.3+random()*8.9,a=random()*.48-.37
  drift(x,z,l,w,a,.04+random()*.095)
  drift(x+2,z+1.6,l*.7,w*.6,a+.045,.034+random()*.046)
 }
 for(let d of [[19,6,3.8,.99,-.9,.114],[16,-1.7,3.4,.84,.28,.098],[7,-13,4.2,1.56,-.44,.14],
  [17,-23,6,1.91,.54,.183],[10,9,6.1,1.87,.4,.24],[5,-42,6.3,1.2,.157,.18]])drift(...d)
 // Snow gathers against anything that stands in the wind.
 for(const [x,z] of shelters)for(const d of [-1,1])drift(x+3.26*d,z-.3,3.3,1.27,1.48,.21)
 for(const [x,z] of masts)drift(x+1.2,z,4.1,2.32,.42,.248)
 for(const [x,z,l] of trucks)drift(x+2.3,z+l*.3,l*.62,1.15,1.52,.19)
 // Intermittent wind slabs, a scalloped edge and a longer wind shadow.
 const slabs=[[8.7,-35,7,5.25,.04,.5],[3,-9,6.3,3.54,.8,.452],[23,-3,6.93,3.6,-1.23,.52],[-27,13,9,4.6,-.38,.5],[-33,-21,6,4,.9,.48],
 [-51,-14,5.8,4.1,.24,.5],[-60,58,7,4.7,1.12,.5],[41,61,7.3,4.8,.58,.45],[32,-43,8,4,-.17,.5],[59,-34,7,4.2,-1.36,.5],[24,28,6.2,3.8,1,.5],
 [-17,43,9.3,3.5,.15,.55],[10,58,6,5.4,.51,.46],[-46,66,8,4,-.14,.5],[-20,-46,7.2,3.5,-.88,.44],[64,24,7,4.6,.84,.52],[38,-6,5.8,3.3,-1.11,.46],
 [-10,24,4.5,3.6,.24,.48],[37,95,8.2,4,.3,.52],[-14,104,7,4.6,-.5,.5],[-46,110,8,3.6,.2,.5],[66,74,6,3.4,1.2,.44],[4,117,9,3.2,-.1,.5]]
 for(let [x,z,l,w,a,h] of slabs){
  drift(x,z,l,w,a,h)
  drift(x-1.6*sin(a),z+1.6*cos(a),l*1.38,w*.67,a+.15,h*.37)
 }
 // Tongues that have crept over the open roads since the plough went by.
 for(const [x,z,l,w,a,h] of [[-86,-20,3.4,2.6,.1,.2],[-85,40,3.6,3,-.2,.22],[-85,96,3.2,2.2,.2,.18],[-60,-201,3.6,2.6,-.5,.22],[4,-238,4,2.8,-.6,.24],[120,37,4,2.8,.1,.22],
  [230,39,4,2.6,0,.2],[246,-20,3.6,3,.2,.24],[248,-96,3.8,3.2,-.1,.26],[190,104,4,2.6,.1,.2],[96,96,4.4,2.8,.3,.2],[-34,176,3.4,2.4,.1,.2],[80,-140,3,3.4,.1,.2],[-69,-150,2.8,2.4,.2,.18]])drift(x,z,l,w,a,h)
 // Roofs keep the ground bare, and the car starts on clear ground.
 const roofs=[...Object.values(halls).map(([x,z,w,h])=>[x,z,w+.2,h+.2]),[station.x,station.z,5.6,14],[...station.truck,2.8,7.6],...shelters.map(([x,z])=>[x,z,2.3,1.1])]
 for(const [x,z,w,h] of roofs)for(let j=max(0,floor((z-h-1-Z0)*4));j<=min(H-1,(z+h+1-Z0)*4);j++)for(let i=max(0,floor((x-w-1-X0)*4));i<=min(W-1,(x+w+1-X0)*4);i++){
  const out=max(abs(X0+i*.25-x)-w,abs(Z0+j*.25-z)-h)
  depth[j*W+i]*=sat(out/.9+.12)
 }
 for(const {at:[x,z]} of zones)for(let j=floor((z-3.6-Z0)*4);j<(z+3.6-Z0)*4;j++)for(let i=floor((x-3.6-X0)*4);i<(x+3.6-X0)*4;i++)
  depth[j*W+i]*=sat((hypot(X0+i*.25-x,Z0+j*.25-z)-1.9)/1.48)
 unpacked.set(depth)
 texture.needsUpdate=true
 function sample(x,z){
  const u=(x-X0)*4,v=(z-Z0)*4,i=floor(u),j=floor(v)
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
  let u=(x-X0)*4,v=(z-Z0)*4,a=Math.round(u),b=Math.round(v)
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
 return {sample,crush,texture,reset,flush}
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
