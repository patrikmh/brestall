// Imported after each suite has selected a map. Reuse its road survey and
// check the same surfaces in the mesh, the snow physics and the CPU renderer.
import assert from 'node:assert/strict'
import {checkTyreSpray} from './tyreSpray.mjs'
import {checkTrackPrints} from './trackPrints.mjs'
import {vergeDetail} from '../dist/verge.js'
import {Scene} from '../dist/three.module.js'
import {track as name,skogen,atDepot} from '../dist/bana.js'
import {site,lines,zones} from '../dist/site.js'
import {makeSnowpack} from '../dist/winter.js'
import {createFooting} from '../dist/footing.js'
import {snowfield,mixSurfaces} from '../dist/snowfield.js'
import {carShade} from '../dist/occlusion.js'
import {siteChart,softwareFloor,span,packMaps} from '../dist/software.js'

export function checkSurfaces(plan){
 checkMaterials()
 checkTyreSpray(plan)
 checkTrackPrints()
 if(atDepot)assert.equal(vergeDetail({}),null)
 else{
  checkBanks(plan)
  checkSoftware()
 }
}

function checkVerge(plan,footing){
 const [x,z]=skogen?zones[2].at:lines[0].line[12]
 for(const coarse of [true,false]){
  const scene=new Scene(),uniforms={}
  const {mesh,prepare,finish}=vergeDetail({scene,plan,footing,uniforms,coarse})
  const geo=mesh.geometry,buffer=geo.getAttribute('anchor').data
  assert.equal(scene.children.length,1)
  assert.equal(mesh.material.uniforms,uniforms)
  assert(!mesh.visible)
  const visit=(x,z)=>{
   prepare({position:{x,z}})
   assert.equal(mesh.visible,geo.instanceCount>0)
   const copy=buffer.array.slice(0,8*geo.instanceCount)
   finish()
   assert(!mesh.visible)
   return copy
  }
  const first=visit(x,z),version=buffer.version
  assert(geo.instanceCount>50&&geo.instanceCount<buffer.count)
  assert(first.every(Number.isFinite))
  assert.deepEqual(visit(x,z),first)
  assert.equal(buffer.version,version,'stationary camera re-uploaded the verge')
  let stones=0
  for(let i=0;i<first.length;i+=8){
   const [u,v,r,material,c,s]=first.subarray(i,i+6)
   assert(r>0&&r<.24&&Math.abs(c*c+s*s-1)<1e-6)
   if(material<0){
    stones++
    assert(r<.05&&plan.paved(u,v)<-.36)
   }else assert(Math.abs(plan.paved(u,v))<2)
  }
  assert.equal(stones>0,skogen)
  assert.notDeepEqual(visit(x+38,z-17),first)
  assert.deepEqual(visit(x,z),first,'verge changed on the return trip')
  console.log('PASS',name,coarse?'mobile':'desktop',geo.instanceCount-stones,'snow fragments and',stones,'gravel chips')
  mesh.material.dispose();geo.dispose()
 }
}

function checkMaterials(){
 // Assemble all six variants with the three real shadow samplers. Capture
 // the bake targets without requiring a graphics context in the test runner.
 for(const coarse of [true,false]){
  const passes=[]
  const R={isWebGLRenderer:true,initRenderTarget(){},setRenderTarget(){},clear(){},getContext:()=>({getExtension:()=>null}),
   render(scene){
    const {uniforms:{kind,b}}=scene.children[0].material
    passes.push([kind.value,b.value])
   }}
  const shade=carShade({R,coarse,climate:{}})
  const photos={snow:{image:{width:1024,height:1024}},asphalt:{},iceNormal:{}},noise={}
  const maps=mixSurfaces(R,photos,atDepot?{image:{width:2048,height:2048}}:null,noise,coarse)
  assert.deepEqual(passes,[[0,photos.asphalt],[1,photos.iceNormal],[2,noise]])
  assert.equal(maps.traffic.image.width,!atDepot&&coarse?1024:2048)
  const material=snowfield({coarse,light:{},yard:{map:{},sunMap:{}},textures:{},plan:{},tracks:{},grid:80,shade})
  const names=new Set()
  for(const [,list] of material.fragmentShader.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?sampler\w+\s+([^;]+);/g)){
   for(const key of list.split(','))names.add(key.trim())
  }
  for(const key of [...Object.keys(maps),'skyField','sunMap','lampMap']){
   assert(names.has(key)&&key in material.uniforms,'missing ground texture '+key)
  }
  assert(names.size<=16,'ground exceeds WebGL 2 minimum texture unit budget')
  console.log('PASS',name,coarse?'mobile':'desktop',names.size,'ground samplers and',passes.length,'bake passes')
  material.dispose()
 }
}

function checkBanks(plan){
 const {abs,floor,hypot}=Math
 const rng=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),rnd=rng(745)
 const mix=(a,b,f)=>a+(b-a)*f,mean=row=>row.reduce((s,n)=>s+n,0)/row.length
 // Use the same five spatial frequencies and seed as game.js.
 const mask=new Uint8Array(512*512)
 for(const [n,strength] of [[8,132],[20,65],[60,25],[160,16],[512,17]]){
  const v=Array.from({length:n*n},rnd),at=(x,z)=>v[(x%n)+(z%n)*n]
  for(let i=0;i<mask.length;i++){
   const x=(i%512)*n/512,z=(i>>9)*n/512,a=floor(x),b=floor(z),f=x-a
   mask[i]+=strength*mix(mix(at(a,b),at(a+1,b),f),mix(at(a,b+1),at(a+1,b+1),f),z-b)
  }
 }
 const footing=createFooting(rng(5077),plan)
 checkVerge(plan,footing)
 const pack=makeSnowpack(mask,plan,footing)
 for(const {name,at:[x,z]} of zones){
  for(const [u,v] of [[0,0],[1,1],[1,-1],[-1,1],[-1,-1]])assert(pack.sample(x+u,z+v)<=(skogen?0:.16),name+' spawn')
 }

 // Sample both banks normal to each bend, excluding junctions and yards.
 const {line}=lines[0],tyres=[],centre=[],bank=[],curve=[],apron=[]
 let crush
 for(let i=1;i<line.length;i++){
  const [px,pz,w]=line[i-1],[qx,qz,r]=line[i],l=hypot(qx-px,qz-pz),u=(qx-px)/l,v=(qz-pz)/l
  for(let s=0;s<l;s+=.5){
   const x=px+u*s,z=pz+v*s,hw=mix(w,r,s/l)/2
   centre.push(pack.sample(x,z))
   for(const a of [-1,1]){
    const at=m=>pack.sample(x-a*v*m,z+a*u*m)
    tyres.push(at(.8))
    if(abs(plan.paved(x-a*v*hw,z+a*u*hw))>.1)continue
    const crest=at(hw+.5)
    bank.push(crest)
    curve.push(crest-.5*(at(hw)+at(hw+1)))
    apron.push(at(hw-1))
    if(crest>.35&&!crush)crush=[x-a*v*(hw+.5),z+a*u*(hw+.5)]
   }
  }
 }
 assert(bank.length>(skogen?4000:300)&&mean(bank)>.25&&mean(bank)<.52,'broken verge')
 if(skogen)assert(mean(curve)>.055,'flat bank tops')
 assert(mean(apron)<(skogen?.07:.1)&&mean(tyres)<(skogen?.04:.07),'plough spill on the road')
 assert(crush)
 const old=pack.sample(...crush)
 pack.crush(...crush)
 assert(pack.sample(...crush)<old*.8,'a tyre must leave a rut')
 pack.reset()
 assert.equal(pack.sample(...crush),old)

 if(name==='skogen'){
  assert(mean(centre)>mean(tyres)+.025&&mean(centre)<.09,'gravel wheel paths')
 }else{
  // Crossing the wind should cross more crests.
  let along=0,across=0
  for(let x=site.x0;x<site.x0+site.w;x+=2)for(let z=site.z0;z<site.z0+site.h;z+=2){
   if(plan.ice(x,z)<=12||plan.paved(x,z)<=5)continue
   const h=pack.sample(x,z)
   along+=abs(h-pack.sample(x+.963,z+.27))
   across+=abs(h-pack.sample(x-.27,z+.963))
  }
  assert(across>1.45*along,'drifts on open ice should follow the wind')
 }
 console.log('PASS',name,bank.length,'profiles, mean depth (cm) at tyres, centre and bank',...[tyres,centre,bank].map(r=>(100*mean(r)).toFixed(1)))
}

function checkSoftware(){
 // A straight, level stretch. Hold source brightness constant to isolate
 // the faceted stones and wind crust baked by the software renderer.
 const n=skogen?2:1,W=site.w*n,H=site.h*n,N=W*H
 const plan={W,H,ground:new Float32Array(N),across:new Float32Array(N),along:new Float32Array(N),
  shore:skogen?null:new Float32Array(N).fill(10),kind:new Uint8Array(N*4)}
 if(skogen)for(let k=0;k<N;k++){
  plan.across[k]=site.x0+(k%W)/n
  plan.kind[4*k]=255
 }
 const footing={map:new Float32Array(N).fill(.62)}
 const chart=siteChart(plan,[],footing),mask=new Uint8Array(512*512).fill(125)
 const field={version:0,image:{data:new Uint8Array(span.w*span.h)}}
 const flat=c=>new Uint8Array(1024*1024*4).fill(c)
 const terrain=packMaps({snow:flat(185),road:flat(100),ice:flat(89)})
 if(skogen)assert(terrain.some(p=>(p>>>24)!==(terrain[0]>>>24)))
 // Compare the wrap at both edges with the variation across a wind ripple.
 const snow=i=>terrain[i]&255
 let seam=0,ripple=0
 for(let i=0;i<1024;i++){
  const j=i*1024
  seam+=Math.abs(snow(j)-snow(j+1023))+Math.abs(snow(i)-snow(i+1023*1024))
  ripple+=Math.abs(snow(j)-snow(j+32))+Math.abs(snow(i)-snow(i+32*1024))
 }
 assert(ripple>2048*4&&seam<ripple*.2,'wind crust is textured and wraps smoothly')
 const w=160,h=12,mid=w*h/2+w/2,eye={x:0,y:3,z:4}
 const e=[1,0,0,0,0,.8,-.6,0,0,.6,.8,0,0,0,0,1]
 const draw=(chart,lane=0,count=1,lights=null)=>{
  const buf=new Uint32Array(w*h/count)
  softwareFloor()(buf,w,h,eye,e,100,lights?0:100,lights?8:100,0,-1,lights?.beam??0,0,0,lights?.day??1,{terrain},mask,field,chart,lane,count)
  return buf
 }
 const clear=draw(chart),blue=p=>(p>>>16&255)-(p&255)
 for(let lane=0;lane<3;lane++){
  const strip=draw(chart,lane,3)
  for(let j=lane;j<h;j+=3)assert.deepEqual(strip.subarray((j/3|0)*w,(1+(j/3|0))*w),clear.subarray(j*w,(j+1)*w))
 }
 if(skogen){
  // The centre of this row is 5 m from the camera, so 16 pixels = 80 cm.
  footing.map.fill(-1)
  const iced=draw(siteChart(plan,[],footing))
  for(const i of [mid-16,mid+16]){
   assert(blue(clear[i])<blue(clear[mid])-24,'two exposed gravel paths')
   assert(blue(iced[i])>blue(clear[i])+24,'ice covers gravel where grip drops')
  }
 }else{
  assert(blue(clear[mid])>50,'cold ice over water')
  const cracks=terrain.filter(p=>Math.abs((p>>>24)-128)>8).length
  assert(cracks>4000&&cracks<95000,'ice contains sparse, broken fault lines')
  footing.map.fill(-.45)
  const polished=draw(siteChart(plan,[],footing))
  assert((clear[mid]&255)>(polished[mid]&255)+12,'exposed racing line darkens as grip falls')
 }
 // High beams once turned the entire lane white even at midday.
 // Check the two ruts, not the car shadow.
 for(const i of [mid-16,mid+16]){
  const unlit=draw(chart,0,1,{beam:0})[i]&255
  const daylight=draw(chart,0,1,{beam:1})[i]&255
  const evening=draw(chart,0,1,{beam:1,day:0})[i]&255
  assert(daylight>unlit&&daylight-unlit<25&&evening>daylight+30)
 }
 field.image.data.fill(160)
 field.version++
 const covered=draw(chart)
 assert(blue(covered[mid-16])===44,'deep snow hides ice and gravel')
 const luma=p=>.213*(p&255)+.715*(p>>>8&255)+.072*(p>>>16&255)
 assert(luma(covered[mid-16])>luma(clear[mid-16])+12,'snow cap is lighter')
 console.log('PASS software surfaces and worker strips',name)
}
