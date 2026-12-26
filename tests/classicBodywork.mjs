// Run with node tests/classicBodywork.mjs. Build both levels of detail
// without a renderer. Also sample the CPU and GPU front lamp textures.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {rearLens} from '../dist/lamps.js'
import {RoundedBoxGeometry} from '../dist/rounded.js'
import {createNinetiesOptics,divide} from '../dist/optics90.js'
import {classicSpecs} from '../dist/classics.js'
import {classicTrim} from '../dist/classicTrim.js'
import {series140} from '../dist/series140.js'
import {nineties,alloyWheel} from '../dist/nineties.js'
import {series940} from '../dist/series940.js'
import {series850} from '../dist/series850.js'
import {pv544} from '../dist/pv544.js'
import {cabin,ninetiesCabin} from '../dist/cabin.js'
import {pillarProfile} from './pillarProfile.mjs'
import {checkSteering} from './steering.mjs'
import {halfTrack,variants,calibrate,wheelHousings} from '../dist/coachwork.js'

const powerBeam={value:0}
const optics=[false,true].map(gpu=>createNinetiesOptics({gpu,day:{value:1},powerBeam}))
function build(model,gpu){
 const body=new T.Group(),spec=classicSpecs[model]||nineties[model]||variants[model]
 const std=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
 function mesh(parent,g,m,x=0,y=0,z=0){
  const obj=new T.Mesh(g,m)
  obj.position.set(x,y,z)
  parent.add(obj)
  return obj
 }
 const box=(o,x,y,z,w,h,d,m)=>mesh(o,new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(o,x,y,z,r,h,m,n=24)=>mesh(o,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 function rounded(o,x,y,z,w,h,d,m,r=.012,n=1){
  if(!gpu&&n<2)return box(o,x,y,z,w,h,d,m)
  return mesh(o,new RoundedBoxGeometry(w,h,d,gpu?n:1,r),m,x,y,z)
 }
 function tube(o,pts,r,m,loop=false){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),loop,'catmullrom',.16)
  return mesh(o,new T.TubeGeometry(curve,Math.max(3,pts.length*2),r,gpu?7:4,loop),m)
 }
 function loft(o,rows,m){
  const geom=new T.BufferGeometry(),width=rows[0].length
  assert.ok(rows.every(row=>row.length===width),'uneven loft')
  geom.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3))
  const indices=[],uv=[]
  for(let j=0;j<rows.length;j++)for(let i=0;i<width;i++){
   uv.push(i/(width-1),j/(rows.length-1))
   const a=j*width+i
   if(i&&j)indices.push(a-width-1,a-width,a,a-width-1,a,a-1)
  }
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return mesh(o,geom,m)
 }
 const mat=()=>new T.MeshStandardMaterial()
 const ctx={T,model,spec,body,gpu,std,mesh,box,cyl,rounded,tube,loft,canvas:()=>new T.Texture(),
  paint:mat(),glass:mat(),sidePane:mat(),gap:mat(),rubber:mat(),mould:mat(),alloy:mat(),bright:mat(),
  red:mat(),brakeChamber:mat(),backChamber:mat(),unlitRed:mat(),indicators:[mat(),mat()],headlamp:mat(),driving:mat()}
 ctx.gap.side=ctx.paint.side=ctx.glass.side=T.DoubleSide
 if(variants[model]){
  const old=model<500,wagon=model%10===5
  const group=(parent,x=0,y=0,z=0)=>{
   const child=new T.Group()
   parent.add(child)
   child.position.set(x,y,z)
   return child
  }
  wheelHousings({...ctx,old,width:old?.884:.895})
  cabin({...ctx,old,wagon,group,top:old?1.423:1.408,shade:gpu?{attach(){}}:null})
  body.userData.outlet=new T.Vector3()
  calibrate(body,spec,T)
  body.updateMatrixWorld(true)
  return ctx
 }
 const make=nineties[model]?(spec.fwd?series850:series940):model===544?pv544:series140
 const kit=nineties[model]&&optics[+gpu].get(spec.fwd)
 if(kit)Object.assign(ctx,kit)
 make({...ctx,...classicTrim(ctx)})
 if(kit)optics[+gpu].fit(body,kit)
 if(nineties[model]&&gpu)ninetiesCabin({...ctx,dark:ctx.gap})
 body.updateMatrixWorld(true)
 return ctx
}

// The 200/700 bodies use a separate calibration pass. Check their
// pressed wheel tubs and door cards after scaling, as in the game.
for(const model of [244,245,744,745])for(const gpu of [false,true]){
 const {body,spec}=build(model,gpu)
 checkSteering({body,model,spec:{...spec,tyre:.2234*(model<500?.896:.932)}},model+(gpu?' GPU':' CPU'))
}
console.log('PASS 244/245/744/745 · calibrated CPU and GPU wheel housings and interior panels')

// Optical landmarks in side elevation. The technical plates give
// wheelbase and height, but not angles. Allow for line width, scan skew
// and lens perspective when comparing to the drawings and photographs.
// Signed degrees from vertical, then station in metres at y=1.025 m.
// A/front glass, B & C/window gaps, rear edge of the final side glass.
const elevations={
 940:[[53,11,-11,-42],[-.58,.27,1.17,1.40]],
 945:[[53,10,-11,-21],[-.58,.27,1.17,2.18]],
 850:[[55,8,-13,-45],[-.54,.29,1.09,1.38]],
 855:[[55,8,-13,-9],[-.54,.29,1.10,2.03]]
}
const profiles=new Map()
for(const model of [144,145,544,940,945,850,855])for(const gpu of [false,true]){
 const ctx=build(model,gpu),{body,spec,paint}=ctx
 const paintedWidth=new T.Box3()
 const tag=model+(gpu?' GPU':' CPU')
 // The PV and 140 use the narrower 0.785 wheel scale in game.js.
 checkSteering({body,model,spec:{tyre:.2234*.785,...spec}},tag)
 const near=(value,target,tolerance,name)=>assert.ok(Math.abs(value-target)<=tolerance,
  tag+' '+name+': '+value+' expected '+target+' ± '+tolerance)
 if(nineties[model]){
  const side=pillarProfile(ctx),opposite=pillarProfile(ctx,-1)
  const [angles,stations]=elevations[model]
  for(const [i,point] of side.entries()){
   const name=['A','B','C',model%10===5?'D':'quarter'][i]
   near(point.angle,angles[i],3.5,name+' angle from vertical')
   near(point.base,stations[i],.046,name+' lower station')
   near(point.top,opposite[i].top,.0002,name+' upper symmetry')
   near(point.base,opposite[i].base,.0002,name+' lower symmetry')
   if(gpu)near(point.angle,profiles.get(model)[i].angle,.1,name+' CPU/GPU mismatch')
  }
  profiles.set(model,side)
  if(!gpu)for(const o of body.children){
   if(o.material!==ctx.sidePane)continue
   const {position,uv}=o.geometry.attributes
   if(Math.abs(position.getX(0))<.55||new T.Box3().setFromObject(o).getSize(new T.Vector3()).x>.5)continue
   for(let j=0;j<position.count;j++){
    near(uv.getX(j)*3.5-1,position.getZ(j),.0001,'glass along body')
    near(uv.getY(j)*.56+.865,position.getY(j),.0001,'glass above ground')
   }
  }
 }
 const skin=new T.Box3(),rearDeck=new T.Box3(),blades=new T.Box3(),p=new T.Vector3()
 // Sample the outer painted wing at each axle, ignoring the inner lining.
 const arches=[-1,1].flatMap(side=>[-1,1].map(end=>({
  side,z:end*spec.base/2,track:end<0?spec.frontTrack:spec.rearTrack,radius:Infinity,crown:Infinity
 })))
 const bounds=new Map(),plates=[]
 body.traverse(o=>{
  if(!o.isMesh)return
  const {position:pos,normal}=o.geometry.attributes,box=new T.Box3()
  assert.ok(pos.count>0&&normal.array.every(Number.isFinite),tag+' invalid mesh or normals')
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   assert.ok(Number.isFinite(p.x+p.y+p.z),tag+' nonfinite vertex in '+o.geometry.type)
   box.expandByPoint(p)
   assert.ok(p.y>.015,tag+' body part reaches ground at '+p.toArray())
   if(model===144||model===145)assert.ok(p.y>.08,tag+' wheel well below mudflaps')
   if(p.y>.32&&p.y<.53&&(model!==544||Math.abs(p.x)>.25))blades.expandByPoint(p)
   if(o.material!==paint)continue
   skin.expandByPoint(p)
   // Body width excludes the colour-matched wing mirrors on the 850.
   if(!spec.fwd||p.y<.91)paintedWidth.expandByPoint(p)
   if(p.z>1.93)rearDeck.expandByPoint(p)
   for(const a of arches){
    if(a.side*p.x<a.track/2)continue
    a.radius=Math.min(a.radius,Math.hypot(p.z-a.z,p.y-spec.rolling))
    if(Math.abs(p.z-a.z)<.025)a.crown=Math.min(a.crown,p.y)
   }
  }
  if(!bounds.has(o.material))bounds.set(o.material,[])
  bounds.get(o.material).push(box)
  if(o.material.emissiveMap&&o.geometry.type==='PlaneGeometry')plates.push(o)
 })
 const aux=body.userData.classicLights.aux
 if(model===144){
  assert.equal(bounds.get(ctx.driving)?.length,2)
  assert.ok(aux&&bounds.get(ctx.driving).some(b=>b.distanceToPoint(p.fromArray(aux))<.01))
 }else assert(!aux)
 near(skin.max.y,spec.height,.002,'roof height')
 // Estates carry their roof past the rear axle. The 850 saloon has a raised wing.
 if(model%10===5)near(rearDeck.max.y,spec.height,.04,'estate roof behind axle')
 else near(rearDeck.max.y,spec.fwd?1.06:.91,.15,'boot height')
 for(const x of [paintedWidth.min.x,paintedWidth.max.x])near(Math.abs(x),spec.width/2,.002,'painted half-width')
 // Approximate overhang split from period profile drawings. Include the
 // PV overriders rather than measuring its centre-mounted plates.
 const front=-({544:2040,144:2100,145:2100,940:2378,945:2377,850:2314,855:2314}[model])/1000
 near(spec.nose,-front,.0001,'axle midpoint to bumper')
 near(blades.min.z,front,.003,'front bumper')
 near(blades.max.z,front+spec.length,.003,'rear bumper')
 near(blades.max.z-blades.min.z,spec.length,.003,'length')
 for(const a of arches){
  near(a.radius,spec.rolling+.03,.035,'arch radius at '+a.z)
  near(a.crown,2*spec.rolling+.03,.05,'arch crown at '+a.z)
 }
 assert.equal(plates.length,2,tag+' plate count')
 for(const s of [-1,1]){
  const plate=plates.find(o=>s*o.position.z>spec.base/2)
  assert.ok(plate&&plate.getWorldDirection(p).z*s>.9,tag+' outward facing plate')
  near(plate.position.z,s<0?blades.min.z:blades.max.z,spec.fwd?.20:.16,'plate position')
  if(s>0)near(plate.position.y,body.userData.plateY,.01,'rear plate lamp height')
  // An interior panel can fit the overall dimensions yet protrude through
  // a recessed plate. Check the lettering area from outside each bumper.
  if(nineties[model]){
   for(const x of [-.16,0,.16])for(const dy of [-.033,.033]){
    const ray=new T.Raycaster(new T.Vector3(x,plate.position.y+dy,s*3),new T.Vector3(0,0,-s))
    const hit=ray.intersectObject(body,true)[0]
    assert.ok(hit?.object===plate,tag+' plate obscured on end '+s+' at '+[x,dy])
   }
   assert.ok(body.userData.outlet.z>spec.base/2)
   assert.ok(body.userData.stop&&body.userData.rs)
  }
  if(nineties[model]){
   // Sample at the physical flare centres, including the mirrored glass.
   // Both the inner high beam and outer low beam must be visible.
   const lights=body.userData.classicLights
   const sample=(point,material,name)=>{
    const [x,y,z]=point
    const ray=new T.Raycaster(new T.Vector3(s*x,y,-3),new T.Vector3(0,0,1))
    const hit=ray.intersectObject(body,true)[0]
    assert.equal(hit?.object.material===material,true,tag+' hidden '+name+' on '+s)
    near(hit.point.z,z,.02,name+' depth')
    // On the graphics card each bowl has its own bulbs. Which one is in front
    // of the ray decides what lights up there.
    if(gpu){
     const {kind,watts:{value:w}}=material.uniforms,own=kind.value===0&&hit.uv.x>divide?[w.z,w.w]:[w.x,w.y]
     return [0,1].map(state=>255*Math.min(1,own[0]+own[1]*state))
    }
    return [0,1].map(state=>{
     powerBeam.value=state
     const {data,width,height}=hit.object.userData.lens()
     const px=Math.floor(hit.uv.x*width),py=Math.floor((1-hit.uv.y)*height)
     return data[4*(px+py*width)]
    })
   }
   const [low,high]=sample(lights.high,spec.fwd?ctx.headlamp:ctx.driving,'high')
   assert.ok(high>low+30,tag+' inner reflector does not brighten')
   assert.ok(sample(lights.front,ctx.headlamp,'low')[0]>210,tag+' dark low beam')
   const [a,b]=spec.fwd?sample([.731,.275,front+.046],ctx.driving,'fog'):
    sample([.413,.632,lights.high[2]],ctx.fog,'fog')
   assert.equal(a,b,tag+' fog lamp on high beam circuit')
   powerBeam.value=0
   const getTurn=()=>{
    const signal=ctx.signals[s<0?0:1]
    if(gpu)return signal.uniforms.beam.value
    const lens=body.children.find(o=>o.material===signal)
    assert.ok(lens.geometry.index)
    const {width,height,data}=lens.userData.lens()
    const k=4*(width*(height>>1)+Math.floor(.17*width))
    return +(data[k]>245&&data[k+1]>178&&data[k+2]<148)
   }
   for(const direction of [0,1,-1,0]){
    optics[+gpu].update(direction)
    assert.equal(getTurn(),+(direction===s),tag+' wrong front indicator')
   }
  }else{
   // Look through the PV's clear and ruby covers to the actual circuits.
   // A bounding box alone would pass even if chrome hid the bulb.
   const visible=([x,y,z])=>{
    const end=Math.sign(z)
    const ray=new T.Raycaster(new T.Vector3(s*x,y,3*end),new T.Vector3(0,0,-end))
    return ray.intersectObject(body,true).find(hit=>!hit.object.material.transparent)?.object.material
   }
   const lights=body.userData.classicLights,turn=ctx.indicators[s<0?0:1]
   const check=(point,mat,name)=>assert.ok(point&&visible(point)===mat,tag+' hidden '+name+' on '+s)
   check(lights.front,ctx.headlamp,'headlamp')
   check(lights.reverse,ctx.backChamber,'reversing lamp')
   check(lights.rear,ctx.red,'running lamp')
   check(rearLens(body,ctx.brakeChamber),ctx.brakeChamber,'brake lamp')
   check(rearLens(body,ctx.indicators[1]),turn,'rear indicator')
   check(model===544?[.68,.469,-1]:[.775,.499,-1],turn,'front indicator')
   if(model!==544){
    const [x,y]=lights.rear
    check([x+.025,y,1],ctx.unlitRed,'reflex panel')
    // The parking lens curves around the headlamp bezel.
    const parking=visible([.72,.668,-1])
    assert.ok(parking?.emissive?.r>0&&visible([.705,.668,-1])!==parking,tag+' parking cutout on '+s)
    check([.705,.72,-1],parking,'upper parking lens')
   }
  }
  const lamps=[['front',ctx.headlamp],['reverse',ctx.backChamber],['rear',ctx.red]]
  if(nineties[model])lamps.push(['brake',ctx.brakeChamber])
  for(const [name,material] of lamps){
   const [x,y,z]=body.userData.classicLights[name]
   p.set(s*x,y,z)
   assert.ok((name==='front'?-z:z)>spec.base/2&&x>.2,tag+' '+name+' light location')
   assert.ok(bounds.get(material)?.some(b=>b.distanceToPoint(p)<.065),tag+' '+name+' glow near lens')
   // The white and red lenses sit closer together than the bounds tolerance.
   if(nineties[model]&&name!=='front'){
    const ray=new T.Raycaster(new T.Vector3(s*x,y,3),new T.Vector3(0,0,-1))
    assert.ok(ray.intersectObject(body,true)[0]?.object.material===material,tag+' '+name+' glow on wrong lens')
   }
  }
  if(s>0){
   const [x,y,z]=rearLens(body,ctx.indicators[1])
   assert.ok(x>.5&&z>spec.base/2,tag+' selected rear flasher')
   assert.ok(Math.abs(y-({544:.615,144:.784,145:.818,940:.760,945:.716,850:.730,855:1.132}[model]))<.025,tag+' flasher height '+y)
   if(!nineties[model])assert.ok(rearLens(body,ctx.brakeChamber)[1]<y,tag+' brake below flasher')
  }
  const blinkers=bounds.get(ctx.indicators[s<0?0:1])?.concat(bounds.get(ctx.signals?.[s<0?0:1])??[])
  for(const end of [-1,1])assert.ok(blinkers?.some(b=>{
   b.getCenter(p)
   return p.x*s>.35&&p.z*end>spec.base/2
  }),tag+' indicator on side '+s+' end '+end)
 }
}
for(const id of [940,850]){
 const [saloon,estate]=[profiles.get(id),profiles.get(id+5)]
 assert.ok(Math.abs(saloon[0].angle-estate[0].angle)<2.5,'windscreens differ within the '+id+' family')
 assert.ok(Math.abs(saloon[3].angle)>Math.abs(estate[3].angle)+15,'quarter or D pillar on '+id)
}
console.log('PASS 940/945/850/855 side openings, A/B/C and rear edge angles, symmetry, side UVs')
console.log('PASS 144/145/PV544/940/945/850/855 · CPU and GPU shell dimensions, arches, steering clearance, plates and lamp positions')

// Independent millimetre targets from Volvo Section 0 and FIA 5534/5512. Don't
// rely solely on comparing a generated body against its own input values.
const drawings={
 940:[4871,1750,1410,2770,1471,1460],945:[4844,1750,1435,2770,1471,1460],
 850:[4672,1761,1415,2664,1520,1470],855:[4720,1761,1445,2664,1520,1470]
}
for(const model of [940,945,850,855]){
 const ctx=build(model,true),{spec,body}=ctx
 assert.deepEqual([spec.length,spec.width,spec.height,spec.base,2*halfTrack(spec,-1),2*halfTrack(spec,1)].map(n=>Math.round(1000*n)),drawings[model])
 const {rear,brake,reverse}=body.userData.classicLights
 if(model===945)assert.ok(Math.abs(rear[1]-brake[1])<.05&&brake[1]<reverse[1])
 else if(model===855)assert.ok(brake[1]>.95&&rear[1]<.95&&reverse[1]<rear[1])
 else assert.ok(brake[1]<reverse[1]&&reverse[1]<rear[1]&&brake[0]>reverse[0])
 for(const s of [-1,1]){
  const axes=[-spec.base/2,spec.base/2]
  for(const z of axes){
   // A closed wheel tub should stop the line of sight before the centreline.
   for(const dz of [-.09,0,.09]){
    const ray=new T.Raycaster(new T.Vector3(s*1.1,spec.rolling*2+.008,z+dz),new T.Vector3(-s,0,0),0,1.08)
    assert.ok(ray.intersectObject(body,true).length,model+' open wheel tub '+[s,z,dz])
   }
   const wheel=new T.Group()
   wheel.scale.set(spec.tyre/.2234,spec.rolling/.323,spec.rolling/.323)
   const rim=(r,d,m,q=0)=>{ctx.cyl(wheel,s*q,0,0,r,d,m,32).rotation.z=Math.PI/2}
   const tor=(r,d,m,q)=>{ctx.mesh(wheel,new T.TorusGeometry(r,d,5,32),m,s*q,0,0).rotation.y=Math.PI/2}
   alloyWheel({...ctx,wheel,s,tor,rim,fwd:spec.fwd,rear:z>0})
   const box=new T.Box3().setFromObject(wheel,true)
   const outer=(spec.fwd?.2032:.1905)+.013
   assert.ok(Math.abs(box.max.y-outer)<.0002,model+' bead and rolled lip')
   const bolts=wheel.children.filter(o=>o.geometry.parameters?.radialSegments===6)
   assert.equal(bolts.length,spec.fwd?5:0)
   for(const bolt of bolts)assert.ok(Math.abs(2*Math.hypot(bolt.position.y,bolt.position.z)*wheel.scale.y-.108)<1e-6)
  }
 }
 if(spec.fwd){
  const lights=body.children.filter(o=>o.material?.emissive?.getHex()===0xff8506)
  assert.equal(lights.length,model===850?2:0,model+" clear rear indicators")
  ctx.indicators[0].emissiveIntensity=3.65
  for(const lamp of lights){
   const {x}=new T.Box3().setFromObject(lamp).getCenter(new T.Vector3())
   assert.equal(lamp.material.emissiveIntensity>1,x<0)
  }
 }
}
console.log('PASS Volvo dimensions, wheel wells, period rims, brake layout and clear 850 indicators')
