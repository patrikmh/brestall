// Run with node tests/classicBodywork.mjs. Build both levels of detail
// without a renderer. Texture pixels and shading are outside this test.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {rearLens} from '../dist/lamps.js'
import {RoundedBoxGeometry} from '../dist/rounded.js'
import {classicSpecs} from '../dist/classics.js'
import {classicTrim} from '../dist/classicTrim.js'
import {series140} from '../dist/series140.js'
import {nineties} from '../dist/nineties.js'
import {series940} from '../dist/series940.js'
import {series850} from '../dist/series850.js'
import {pv544} from '../dist/pv544.js'

function build(model,gpu){
 const body=new T.Group(),spec=classicSpecs[model]||nineties[model]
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
 const make=nineties[model]?(spec.fwd?series850:series940):model===544?pv544:series140
 make({...ctx,...classicTrim(ctx)})
 body.updateMatrixWorld(true)
 return ctx
}

for(const model of [144,145,544,940,945,850,855])for(const gpu of [false,true]){
 const ctx=build(model,gpu),{body,spec,paint}=ctx
 const paintedWidth=new T.Box3()
 const tag=model+(gpu?' GPU':' CPU')
 const near=(value,target,tolerance,name)=>assert.ok(Math.abs(value-target)<=tolerance,
  tag+' '+name+': '+value+' expected '+target+' ± '+tolerance)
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
 const front=nineties[model]?(spec.fwd?-2.277:-2.305):model===544?-2.045:-2.10
 near(blades.min.z,front,.045,'front bumper')
 near(blades.max.z,front+spec.length,.045,'rear bumper')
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
  const lamps=[['front',ctx.headlamp],['reverse',ctx.backChamber]]
  if(nineties[model])lamps.push(['rear',ctx.red],['brake',ctx.brakeChamber])
  else lamps.push(['rear',ctx.brakeChamber])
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
   assert.ok(Math.abs(y-({544:.615,144:.784,145:.818,940:.725,945:.702,850:.79,855:1.132}[model]))<.025,tag+' flasher height '+y)
   if(!nineties[model])assert.ok(rearLens(body,ctx.brakeChamber)[1]<y,tag+' brake below flasher')
  }
  const blinkers=bounds.get(ctx.indicators[s<0?0:1])
  for(const end of [-1,1])assert.ok(blinkers?.some(b=>{
   b.getCenter(p)
   return p.x*s>.35&&p.z*end>spec.base/2
  }),tag+' indicator on side '+s+' end '+end)
 }
}
console.log('PASS 144/145/PV544/940/945/850/855 · CPU and GPU shell dimensions, arches, plates and lamp positions')
