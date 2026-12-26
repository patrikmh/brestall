// Run with node tests/winterBody.mjs. Exercise the same loft, folded seams
// and normal pass as game.js, without a WebGL context or a browser canvas.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {RoundedBoxGeometry} from '../dist/rounded.js'
import {classicTrim} from '../dist/classicTrim.js'
import {halfTrack} from '../dist/coachwork.js'
import {pressSeams} from '../dist/seams.js'
import {finishSkin} from '../dist/skin.js'
import {winterTyre} from '../dist/tyres.js'
import {winterBody,winterWheel} from '../dist/winterBody.js'
import {modelY} from '../dist/modelY.js'
import {winterModels,winterOrder} from '../dist/winterModels.js'

const sides=[-1,1]
const std=(color,roughness=.45,metalness=.1,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
function place(o,item,x=0,y=0,z=0){
 item.position.set(x,y,z)
 o.add(item)
 return item
}
const group=(o,...p)=>place(o,new T.Group(),...p)
const mesh=(o,g,m,...p)=>place(o,new T.Mesh(g,m),...p)
const box=(o,x,y,z,w,h,d,m)=>mesh(o,new T.BoxGeometry(w,h,d),m,x,y,z)
const cyl=(o,x,y,z,r,h,m,n=24)=>mesh(o,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
function loft(o,rows,m){
 const g=new T.BufferGeometry(),width=rows[0].length,uv=[],indices=[]
 assert.ok(rows.length>1&&width>1&&rows.every(row=>row.length===width),'uneven loft')
 for(let j=0;j<rows.length;j++)for(let i=0;i<width;i++){
  uv.push(i/(width-1),j/(rows.length-1))
  const a=j*width+i
  if(i&&j)indices.push(a-width-1,a-width,a,a-width-1,a,a-1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 g.computeVertexNormals()
 g.userData.grid=[rows.length,width]
 return mesh(o,g,m)
}
function build(model,gpu){
 const body=new T.Group(),spec=winterModels[model],joints=[]
 function rounded(o,x,y,z,w,h,d,m,r=.012,n=1){
  if(!gpu&&n<2)return box(o,x,y,z,w,h,d,m)
  return mesh(o,new RoundedBoxGeometry(w,h,d,gpu?n:1,r),m,x,y,z)
 }
 function tube(o,pts,r,m,closed=false){
  if(m.userData.joints&&r<.0049)return joints.push(closed?[...pts,pts[0]]:pts)
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'catmullrom',.16)
  return mesh(o,new T.TubeGeometry(path,Math.max(3,pts.length*2),r,gpu?7:4,closed),m)
 }
 const mat=()=>new T.MeshStandardMaterial()
 const ctx={T,body,model,spec,gpu,group,mesh,box,cyl,rounded,tube,loft,std,lens:std,
  canvas:()=>new T.Texture(),paint:mat(),glass:mat(),gap:mat(),rubber:mat(),mould:mat(),
  alloy:mat(),bright:mat(),headlamp:mat(),driving:mat(),indicators:[mat(),mat()],
  red:mat(),brakeChamber:mat(),backChamber:mat(),unlitRed:mat()}
 ctx.paint.side=ctx.gap.side=ctx.glass.side=T.DoubleSide
 if(gpu)ctx.gap.userData.joints=joints
 const make=model===2026?modelY:winterBody
 make({...ctx,...classicTrim(ctx)})
 if(gpu){
  ctx.gap.userData.joints=null
  pressSeams({body,paint:ctx.paint,joints,mesh,cord:pts=>tube(body,pts,.003,ctx.gap)})
  for(const paint of [ctx.paint,ctx.glass])finishSkin({body,paint})
 }
 body.updateMatrixWorld(true)
 return ctx
}

function validate(root,tag,visit){
 root.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,{position,normal}=g.attributes
  assert.ok(position.count&&position.count===normal.count,tag+' missing vertices or normals')
  for(const [name,attr] of Object.entries(g.attributes))
   assert.ok(attr.array.every(Number.isFinite),tag+' invalid '+name+' in '+g.type)
  if(g.index)assert.ok(g.index.array.every(i=>i<position.count),tag+' invalid index in '+g.type)
  if(visit)visit(o,position)
 })
}

function checkBody(ctx,tag){
 const {body,spec,gpu,model}=ctx,ax=spec.base/2
 const near=(a,b,tol,name)=>assert.ok(Math.abs(a-b)<tol,tag+' '+name+' '+a+' expected '+b+' ± '+tol)
 const p=new T.Vector3(),bumper=new T.Box3(),wing=new T.Box3(),plates=[]
 let roof=0
 const arches=sides.flatMap(s=>sides.map(d=>({s,z:d*ax,track:halfTrack(spec,d),radius:Infinity})))
 validate(body,tag,(o,position)=>{
  if(o.material.emissiveMap&&o.geometry.type==='PlaneGeometry')plates.push(o)
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   assert.ok(p.y>.015,tag+' bodywork touches road')
   roof=Math.max(roof,p.y)
   // Measure below the mirrors and above the tailpipe. Allow some width
   // for the pressed lip, and depth for bumper rubbers and plate mounts.
   if(p.y<.78&&o.material===ctx.paint)wing.expandByPoint(p)
   if(p.y>.31&&p.y<.64&&!o.material.emissiveMap)bumper.expandByPoint(p)
   for(const a of arches){
    if(Math.abs(a.z-p.z)>.55||p.y>.82)continue
    if(o.geometry.userData.grid&&a.s*p.x>=a.track&&Math.abs(a.z-p.z)<.01)
     a.radius=Math.min(a.radius,p.y-spec.rolling)
    const off=Math.abs(a.s*p.x-a.track)
    if(off>spec.tyre/2)continue
    const r=Math.hypot(p.y-spec.rolling,p.z-a.z)
    if(r<spec.rolling+.004)assert.fail(tag+' tyre intersects '+o.geometry.type+' at '+p.toArray())
   }
  }
 })
 near(roof,spec.height,.002,'roof')
 for(const x of [wing.min.x,wing.max.x])near(Math.abs(x),spec.width/2,.015,'half-width')
 near(bumper.min.z,-spec.nose,.018,'front bumper')
 near(bumper.max.z,spec.length-spec.nose,.018,'rear bumper')
 // A single floor panel can cross a wheel even when every corner sits
 // clear. Sample across the full tyre width before the wheels are mounted.
 for(const {s,z,track,radius} of arches){
  near(radius,spec.arch,.005,'arch '+[s,z])
  for(const h of sides)for(const offset of sides){
   const from=new T.Vector3(s*(track+spec.tyre/2),spec.rolling*(1+.4*h),z+.4*spec.rolling*offset)
   const line=new T.Raycaster(from,new T.Vector3(-s,0,0),0,spec.tyre)
   assert.ok(!line.intersectObject(body,true).length,tag+' obstructed wheel at '+from.toArray())
  }
 }
 assert.equal(plates.length,2,tag+' plate count')
 const ray=(x,y,z,dx,dz)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz)).intersectObject(body,true)[0]
 const end=(s,x,y)=>ray(x,y,s*3,0,-s)
 const [sill,header]=spec.opening,windowY=sill+.47*(header-sill)
 // On the software renderer the Model Y substitutes a single opaque
 // reflection material for all windows. Check that it spans every aperture.
 const pane=model===2026&&!gpu?end(-1,.237,windowY)?.object.material:ctx.glass
 assert.ok(pane&&pane!==ctx.paint&&pane!==ctx.gap,tag+' painted-over windshield')
 for(const s of sides){
  const plate=plates.find(o=>s*o.position.z>ax)
  assert.ok(plate&&plate.getWorldDirection(p).z*s>.9,tag+' plate orientation '+s)
  near(plate.position.z,s<0?-spec.nose:spec.length-spec.nose,.15,'plate depth')
  if(s>0)near(plate.position.y,body.userData.plateY,.001,'plate lamp')
  for(const x of [-.16,0,.16])for(const dy of [-.033,.033])
   assert.ok(end(s,x,plate.position.y+dy)?.object===plate,tag+' obscured plate '+[s,x,dy])
  for(const x of [-.236,.237])
   assert.ok(end(s,x,windowY)?.object.material===pane,tag+' obscured screen '+[s,x])
  for(const z of [spec.bPost-.295,spec.bPost+.235])
   assert.ok(ray(s*2,windowY,z,-s,0)?.object.material===pane,tag+' obscured side glass '+[s,z])
  const lamps={front:ctx.headlamp,high:ctx.driving,rear:ctx.red,brake:ctx.brakeChamber,reverse:ctx.backChamber}
  for(const [name,material] of Object.entries(lamps)){
   const [x,y,z]=body.userData.classicLights[name],d=name==='front'||name==='high'?-1:1
   assert.ok(x>.2&&z*d>ax,tag+' wrong location for '+name)
   const hit=end(d,s*x,y)
   assert.ok(hit?.object.material===material,tag+' hidden '+name+' lamp on side '+s)
   near(hit.point.z,z,.024,name+' glow depth')
  }
 }
 if(gpu)assert.ok(body.userData.rs?.isGroup,tag+' missing steering pivot')
}

// Check both sides using the game scale before applying suspension travel.
const tread=winterTyre(1)
function checkWheels(ctx,tag){
 const {spec}=ctx
 for(const s of sides)for(const z of [-spec.base/2,spec.base/2]){
  const wheel=new T.Group()
  wheel.position.set(s*halfTrack(spec,z),spec.rolling,z)
  wheel.scale.set(spec.tyre/.2234,spec.rolling/.323,spec.rolling/.323)
  const rim=(r,d,m,q=0)=>{cyl(wheel,s*q,0,0,r,d,m,32).rotation.z=Math.PI/2}
  const tor=(r,d,m,q)=>{mesh(wheel,new T.TorusGeometry(r,d,6,32),m,s*q,0,0).rotation.y=Math.PI/2}
  winterWheel({...ctx,s,wheel,rim,tor})
  wheel.updateMatrixWorld(true)
  validate(wheel,tag)
  const flange=new T.Box3().setFromObject(wheel,true).max.y-spec.rolling
  const bead=flange-.018*wheel.scale.y
  assert.ok(Math.abs(bead-spec.inches*.0127)<.001,tag+' rim size')
  const tyre=mesh(wheel,tread,ctx.rubber)
  validate(tyre,tag)
  const bounds=new T.Box3().setFromObject(tyre,true)
  assert.ok(Math.abs(bounds.min.y)<.006,tag+' tread height')
  assert.ok(Math.abs(bounds.max.x-bounds.min.x-spec.tyre)<.001,tag+' tyre width')
  assert.ok(bounds.max.y<spec.rolling+spec.arch,tag+' tread through arch')
 }
}
assert.equal(winterOrder.length,9)
assert.deepEqual(new Set(winterOrder),new Set(Object.keys(winterModels).map(Number)))
for(const model of winterOrder)for(const gpu of [false,true]){
 const ctx=build(model,gpu),tag=ctx.spec.name+(gpu?' GPU':' CPU')
 checkBody(ctx,tag)
 if(gpu)checkWheels(ctx,tag)
}
console.log('PASS nine winter cars · CPU/GPU geometry, glass, lamp visibility, plates, wheel clearance and dimensions')
