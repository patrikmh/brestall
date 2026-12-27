// Run with node tests/winterBody.mjs. Exercise the same loft, folded seams
// and normal pass as game.js, without a WebGL context or a browser canvas.
import assert from 'node:assert/strict'
import {makeLampRig} from '../dist/lamps.js'
import {checkSteering} from './steering.mjs'
import {sectionAt,sidePanes} from './pillarProfile.mjs'
import * as T from '../dist/three.module.js'
import {RoundedBoxGeometry} from '../dist/rounded.js'
import {classicTrim} from '../dist/classicTrim.js'
import {halfTrack} from '../dist/coachwork.js'
import {pressSeams} from '../dist/seams.js'
import {finishSkin} from '../dist/skin.js'
import {createNinetiesOptics} from '../dist/optics90.js'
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
 const powerBeam={value:0},optics=createNinetiesOptics({gpu,day:{value:1},powerBeam})
 const kit=optics.winter(model)
 Object.assign(ctx,kit,{powerBeam,optics})
 const make=model===2026?modelY:winterBody
 make({...ctx,...classicTrim(ctx)})
 optics.fit(body,kit)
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

// Orthographic side sections, in mm. Read the actual glass triangles in
// both detail levels. A edge, B centre, B width, intermediate bar centres,
// trailing edge. The fixed light may close below the upper section.
// See docs/stolpar.md for the two elevations and reference photographs.
const elevations={
 1036:[[-510,365,130,985,1320],[-200,420,105,1000,1135]],
 1089:[[-560,305,100,1015,1155,1655],[-260,330,80,960,1155]],
 360: [[-500,465,80,1255],[-210,460,75,1035]],
 1201:[[-510,340,110,890,1175],[-200,365,80,890,945]],
 1300:[[-575,325,95,935,1230,1585],[-265,365,80,930,1175]],
 1079:[[-415,540,65,1165],[-150,565,60,1000]],
 2026:[[-660,340,155,1180,1455],[-455,370,155,1195,1430]],
 1083:[[-540,300,75,920,1265],[-250,315,70,905,1090]],
 960: [[-620,275,100,935,1165,1435],[-320,320,85,945,1135,1280]]
}
function checkPillars({body,model},material,side,tag){
 const panes=sidePanes(body,material,side)
 const [low,high]=model===2026?[1.2,1.34]:[1,1.225]
 const profile=elevations[model]
 assert.equal(panes.length,profile[0].length-2,tag+' side pane count')
 const sections=[low,high].map((y,i)=>{
  const spans=sectionAt(panes,y)
  const [[a,left],[right]]=spans
  const bars=spans.slice(2).map(([z],k)=>(z+spans[k+1][1])/2)
  const cut=[a,(left+right)/2,right-left,...bars,spans.at(-1)[1]].map(v=>v*1000)
  assert.equal(cut.length,profile[i].length,tag+' openings at '+y)
  cut.forEach((v,j)=>assert.ok(Math.abs(v-profile[i][j])<15,tag+' side section '+[side,y,j,v]))
  return cut
 })
 for(const i of [0,1,-1]){
  const lean=sections[1].at(i)-sections[0].at(i)
  assert.ok(Math.abs(lean-(profile[1].at(i)-profile[0].at(i)))<9,tag+' pillar rake '+i)
 }
 // Also check between the benchmark sections. In particular, a vertical
 // vent bar must stop at a slanting pillar, not pass through it.
 for(let y=low-.032;y<high+.035;y+=.011){
  const spans=sectionAt(panes,y)
  for(let i=1;i<spans.length;i++)
   assert.ok(spans[i-1][1]<spans[i][0],tag+' panes intersect at '+y)
 }
 if(side<0){
  const [x,y,z]=body.userData.beltAnchor
  const [[,left],[right]]=sectionAt(panes,y)
  assert.ok(z>left&&z<right,tag+' belt outside B post')
  const hit=new T.Raycaster(new T.Vector3(-2,y,z),new T.Vector3(1,0,0)).intersectObject(body,true)[0]
  assert.ok(hit&&hit.object.material!==material&&x-hit.point.x>.005&&x-hit.point.x<.05,tag+' belt anchor depth')
 }
}

// Independent, millimetre reference stations from docs/karossmatt.md.
// Front overhang, wheelbase, rear overhang, width and height. The 360
// and Granada use the documented estimated split between the ends.
const stations={
 1036:[747,2700,986,1698,1393],1089:[801,2608,1016,1694,1407],
 360:[944,2400,976,1660,1392],1201:[768,2665,1015,1690,1375],
 1300:[908,2730,1104,1772,1425],1079:[738,2518,1065,1670,1380],
 2026:[893,2890,1011,1920,1621],1083:[880,2769,1118,1800,1416],
 960:[992,2770,1109,1750,1420]
}
function checkBody(ctx,tag){
 const {body,spec,gpu,model}=ctx,ax=spec.base/2
 const near=(a,b,tol,name)=>assert.ok(Math.abs(a-b)<tol,tag+' '+name+' '+a+' expected '+b+' ± '+tol)
 const p=new T.Vector3(),bumper=new T.Box3(),wing=new T.Box3(),skin=new T.Box3(),plates=[]
 let roof=0
 const arches=sides.flatMap(s=>sides.map(d=>({s,z:d*ax,track:halfTrack(spec,d),radius:Infinity})))
 validate(body,tag,(o,position)=>{
  if(o.material.emissiveMap&&o.geometry.type==='PlaneGeometry')plates.push(o)
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
   assert.ok(p.y>.015,tag+' bodywork touches road')
   roof=Math.max(roof,p.y)
   // The reference excludes mirrors, handles, plate and mounting block.
   // Keep the entire lofted bumper and both Granada guards in the sample.
   if(p.y>.31&&p.y<(model===2026?.82:.735))skin.expandByPoint(p)
   if(p.y<.78&&o.material===ctx.paint)wing.expandByPoint(p)
   if(p.y>.31&&p.y<.64&&(o.geometry.userData.grid||Math.abs(p.x)>.26))bumper.expandByPoint(p)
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
 const [front,wheelbase,rear,width,height]=stations[model]
 near(spec.base*1000,wheelbase,.01,'wheelbase (mm)')
 near(1000*spec.length,front+wheelbase+rear,.01,'length (mm)')
 near(1000*(-bumper.min.z-ax),front,1,'front overhang (mm)')
 near(1000*(bumper.max.z-ax),rear,1,'rear overhang (mm)')
 near(1000*(skin.max.x-skin.min.x),width,1.5,'width over trim (mm)')
 near(1000*roof,height,1,'roof height (mm)')
 // A single floor panel can cross a wheel even when every corner sits
 // clear. Sample across the full tyre width before the wheels are mounted.
 for(const {s,z,track,radius} of arches){
  near(radius,spec.arch,.005,'arch '+[s,z])
  // Look horizontally in at the crown. Before fitting the wheels we
  // should see the liner, never daylight or the sides of the rear seat.
  if(model!==2026&&!gpu)for(let i=-5;i<=5;i++)for(let j=0;j<=5;j++){
   const h=spec.rolling+Math.sqrt(spec.arch**2-(i*.03)**2)-.009-j*.005
   const from=new T.Vector3(s*1.04,h,z+i*.03)
   const hit=new T.Raycaster(from,new T.Vector3(-s,0,0),0,.65).intersectObject(body,true)[0]
   assert.ok(hit?.object.material===ctx.gap,tag+' exposed arch at '+from.toArray())
  }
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
 // The fallback now draws the same transparent glazing as WebGL.
 const pane=ctx.glass
 assert.ok(pane&&pane!==ctx.paint&&pane!==ctx.gap,tag+' painted-over windshield')
 for(const s of sides){
  checkPillars(ctx,pane,s,tag)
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
  const lamps={front:ctx.headlamp,high:ctx.driving}
  for(const [name,material] of Object.entries(lamps)){
   const [x,y,z]=body.userData.classicLights[name],d=-1
   assert.ok(x>.2&&z*d>ax,tag+' wrong location for '+name)
   const hit=end(d,s*x,y)
   assert.ok(hit?.object.material===material,tag+' hidden '+name+' lamp on side '+s)
   near(hit.point.z,z,.024,name+' glow depth')
  }
 }
 if(gpu)assert.ok(body.userData.rs?.isGroup,tag+' missing steering pivot')
}

// Nominal geometry in mm, not manufacturing tolerances. Each row gives
// half width, y/z at the corner and y/z on the centreline. Read the actual
// tessellation after pressing the seams. The Tesla is built top down.
const rearSections={
 1036:[[638,1026,1741,1032,1838],[516,1316,1192,1340,1218]],
 1089:[[574,1010,1888,1011,1944],[459,1323,1223,1346,1228]],
  360:[[622, 989,1801, 989,1852],[482,1310,1232,1334,1239]],
 1201:[[631,1008,1681,1016,1749],[503,1290,1153,1311,1168]],
 1300:[[691,1045,1723,1049,1852],[511,1343,1151,1371,1159]],
 1079:[[684, 943,1565, 955,1612],[502,1291,1096,1322,1094]],
 2026:[[407,1210,2039,1219,2083],[542,1440,1356,1474,1401]],
 1083:[[709, 974,1594, 985,1682],[555,1339,1094,1361,1113]],
  960:[[662,1059,1696,1069,1769],[547,1334,1279,1360,1297]]
}
function checkWinding(g,sign,order,tag){
 const p=g.attributes.position,at=i=>new T.Vector3().fromBufferAttribute(p,i)
 const indices=g.index.array
 for(let k=0;k<indices.length;k+=3){
  const a=at(indices[k]),normal=at(indices[k+1]).sub(a).cross(at(indices[k+2]).sub(a))
  assert.ok((normal.y+sign*normal.z)*order>1e-10,tag+' folded triangle at '+k)
 }
}

function checkScreen({body,model,glass},tag,front){
 const sign=front?-1:1
 tag+=front?' windscreen':' backlight'
 const screens=body.children.filter(o=>{
  if(o.material!==glass)return false
  const {min,max}=new T.Box3().setFromObject(o)
  return (front?max.z<0:min.z>0)&&min.x<0&&max.x>0
 })
 assert.equal(screens.length,1,tag+' expected one continuous pane')
 const g=screens[0].geometry,[rows,n]=g.userData.grid,p=g.attributes.position
 const at=i=>new T.Vector3().fromBufferAttribute(p,i)
 const first=model===2026?rows-1:0
 if(!front)for(const [i,row] of [first,rows-1-first].entries()){
  const a=at(row*n),b=at(row*n+(n-1)/2)
  const actual=[-a.x,a.y,a.z,b.y,b.z]
  actual.forEach((v,k)=>assert.ok(Math.abs(v*1000-rearSections[model][i][k])<3,
   tag+' rear glass section '+[i,k,v]))
 }
 // A pinched corner can look right from behind but reflect the road
 // instead of the sky. All triangles must face the same way.
 checkWinding(g,sign,model===2026?-1:1,tag)
 if(front){
  const cabin=body.children.find(o=>o.userData.cabin)
  assert.ok(cabin,tag+' missing cabin')
  const fittings=cabin.children.filter(o=>o.isMesh)
  assert.ok(fittings.length>0&&fittings.length<=9,tag+' cabin material batches')
  // An upright mirror mount can pierce the sloping screen. Sample the
  // header and the dash corners along the outward normal of the glass.
  for(const row of [0,1,2,3,rows-2,rows-1])for(const col of [0,1,n-2,n-1,(n-1)/2]){
   const k=row*n+col,normal=new T.Vector3().fromBufferAttribute(g.attributes.normal,k).normalize()
   const ray=new T.Raycaster(at(k).addScaledVector(normal,.075),normal.negate(),0,.0749)
   assert.equal(ray.intersectObjects(fittings).length,0,tag+' cabin through glass at '+[row,col])
  }
 }
 const key=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i)].map(x=>Math.round(x*1e5)).join('/')
 const surround=new Set()
 let rings=0
 for(const o of body.children){
  if(!o.geometry?.userData.grid||o.material===glass)continue
  const q=o.geometry.attributes.position
  const [lines,points]=o.geometry.userData.grid
  if(model!==2026&&lines===2&&points===2*(rows+n-2)+1&&q.getZ(0)*sign>0){
   checkWinding(o.geometry,sign,1,tag+' seal')
   rings++
  }
  for(let i=0;i<q.count;i++)if(sign*q.getZ(i)>0&&q.getY(i)>.78)surround.add(key(q,i))
 }
 if(model!==2026)assert.ok(rings>=5,tag+' missing frame sections')
 for(let r=0;r<rows;r++)for(let c=0;c<n;c++){
  const i=r*n+c,j=r*n+n-1-c
  assert.ok(Math.abs(p.getX(i)+p.getX(j))<1e-5&&Math.abs(p.getY(i)-p.getY(j))<1e-5&&
   Math.abs(p.getZ(i)-p.getZ(j))<1e-5,tag+' asymmetric screen')
  if(!r||!c||r===rows-1||c===n-1)
   assert.ok(surround.has(key(p,i)),tag+' open glass edge '+[r,c])
 }
}

// Measure the parked blade centre lines in the assembled exterior.
function checkBlades({body,model,rubber,glass},tag){
 const blades=body.children.filter(o=>o.material===rubber&&o.geometry.type==='TubeGeometry')
  .map(o=>o.geometry.parameters.path.points)
  .filter(pts=>pts[0].z<0&&pts[0].y>.85&&Math.abs(pts.at(-1).x-pts[0].x)>.40)
 const target={1036:[530,500],1089:[500,500],360:[450,450],1201:[600],1300:[475,475],
  1079:[450,450],2026:[650,500],1083:[450,450],960:[530,530]}[model]
 const wind=body.children.filter(o=>o.material===glass)
 assert.equal(blades.length,target.length,tag+' blade count')
 for(const [i,pts] of blades.entries()){
  assert.ok(Math.abs((pts.at(-1).x-pts[0].x)*1000-target[i])<1,tag+' blade length')
  for(const p of pts){
   const ray=new T.Raycaster(p,new T.Vector3(0,-1,1).normalize(),0,.012)
   const hit=ray.intersectObjects(wind)[0]
   assert.ok(hit&&hit.distance>.003,tag+' blade misses glass or sinks through it')
  }
 }
}

// Confirm actual bulb placement from behind and across the rear corner.
// A lamp can have the correct material and still shine round the corner.
// The middle of the reflector must be directly behind its halo on the lid.
function checkOptics(hit,name,model,gpu,tag){
 const {object,uv}=hit
 if(model!==2026){
  assert.ok(Math.abs(uv.x-.5)<.027&&Math.abs(uv.y-.5)<.035,tag+' bulb off centre '+uv.toArray())
 }
 if(gpu)return
 const {lens}=object.userData,m=object.material
 assert.equal(typeof lens,'function',tag+' missing lens')
 const old=m.emissiveIntensity
 const sample=level=>{
  m.emissiveIntensity=level
  const image=lens(),{data,width,height}=image
  assert.equal(image,lens(),tag+' allocated another lens for the same frame')
  const mid=4*((height>>1)*width+(width>>1))
  assert.equal(data[mid+3],255,tag+' missing lamp centre')
  return data.slice(mid,mid+3)
 }
 const off=sample(.04),on=sample(4)
 m.emissiveIntensity=old
 const luminance=([r,g,b])=>.213*r+.715*g+.072*b
 assert.ok(luminance(on)>luminance(off)+30,tag+' no response at filament')
 if(name==='turn'){
  assert.ok(on[0]>on[2]+70&&on[1]>on[2]+40,tag+' amber flasher')
  if(model===960||model===2026)assert.ok(off[2]>off[0],tag+' clear lens when off')
 }
 if(name==='reverse')assert.ok(on[2]>195,tag+' white reverse light')
}

// Sight lines over the parcel shelf, wiper and wing. In WebGL only the
// transparent glass can be closer to the camera than the high stop light.
function checkHighStop({body,gpu,glass,model},tag){
 const stop=body.userData.stop
 assert.equal(!!stop,![360,1079,1083].includes(model),tag+' high stop fitment')
 if(!stop)return
 const target=new T.Box3().setFromObject(stop,true).getCenter(new T.Vector3())
 for(const x of [-.079,0,.079])for(const [side,v] of [[0,0],[.5,.51],[-.6,.81]]){
  const dir=new T.Vector3(-side,-v,-1).normalize()
  const ray=new T.Raycaster(target.clone().setX(x).addScaledVector(dir,-2),dir)
  const hit=ray.intersectObject(body,true).find(h=>!gpu||h.object.material!==glass)
  assert.ok(hit?.object===stop,tag+' high brake lamp hidden from '+[x,side,v])
 }
 if(!gpu)assert.equal(typeof stop.userData.lens,'function',tag+' high stop diffuser')
}

// Test the material that faces the camera, not just the lamp's bounds.
function checkRear(ctx,tag){
 const {body,model,red,brakeChamber,backChamber,indicators,gpu,spec}=ctx
 const lights=body.userData.classicLights
 const combined=model===1079||model===1083
 assert.equal(!!lights.combined,combined,tag+' shared stop filament')
 if(combined)assert.deepEqual(lights.brake,lights.rear)
 else assert.notDeepEqual(lights.brake,lights.rear)
 const {rear,brake,reverse,turn}=lights
 if(model===960){
  assert.ok(rear[1]>turn[1]&&turn[1]>brake[1],tag+' tail above signal above brake')
  assert.ok(reverse[0]<turn[0]&&Math.abs(reverse[1]-turn[1])<.003,tag+' clear centre strip')
 }
 if(model===1300)assert.ok(reverse[1]<rear[1]&&rear[1]<turn[1]&&turn[1]<brake[1],tag+' Omega row order')
 if(model===1201||model===1089)assert.ok(turn[0]>rear[0]&&rear[0]>reverse[0],tag+' flasher at outer edge')
 for(const s of sides){
  const turnMaterial=indicators[s>0?1:0]
  assert.equal(body.children.filter(o=>o.material===turnMaterial&&new T.Box3().setFromObject(o).min.z>0).length,
   1,tag+' continuous indicator '+s)
  const lamps={rear:red,brake:combined?red:brakeChamber,reverse:backChamber,turn:turnMaterial}
  for(const [name,material] of Object.entries(lamps)){
   const [x,y,z]=lights[name],point=new T.Vector3(s*x,y,z)
   assert.ok(x>.25&&x<spec.width/2&&z>spec.base/2,tag+' rear bulb position '+name)
   for(const slope of [-.3,0,.4,.9]){
    const dir=new T.Vector3(-s*slope,0,-1).normalize()
    const hits=new T.Raycaster(point.clone().addScaledVector(dir,-2),dir).intersectObject(body,true)
    const what=tag+' '+name+' side '+s+' slope '+slope
    assert.ok(hits[0]?.object.material===material,what+' obscured')
    assert.ok(Math.abs(hits[0].distance-2)<.001,what+' glow off lens')
    if(!slope)checkOptics(hits[0],name,model,gpu,what)
    const backing=hits.find(h=>h.object!==hits[0].object)
    const depth=backing?.distance-hits[0].distance
    assert.ok(depth>.0003&&depth<.035,what+' missing or intersecting backing '+depth)
   }
  }
 }
 // Exercise the same lamp controller used for the ice, snow and brake halos.
 const pair=at=>sides.map(s=>({position:new T.Vector3(at[0]*s,at[1],at[2]),material:{},userData:{}}))
 const tails=pair(rear),stops=pair(brake),backs=pair(reverse),turns=pair(turn)
 Object.assign(body.userData,{spec,model,residue:{value:new T.Vector4()},
  rear:{red,brakeChamber,backChamber,stops,backs,turns,head:new T.Vector3(...lights.front),
   bus:{stopLamp:{},reverseLamp:{},signalSide:{}}}})
 const rig=makeLampRig(),eye=new T.Vector3(0,1.4,6)
 const set=(stop,back,flash)=>rig.update(body,tails,0,0,0,1,eye,1,stop,back,flash,gpu)
 set(false,false,0)
 const idle=red.emissiveIntensity
 set(true,false,-1)
 assert.equal(red.emissiveIntensity>idle,combined,tag+' position circuit')
 assert.ok(brakeChamber.emissiveIntensity>6&&backChamber.emissiveIntensity<.1,tag+' brake circuit')
 assert.ok(turns[0].visible&&!turns[1].visible&&stops.every(o=>o.visible),tag+' brake and left')
 set(false,true,1)
 assert.ok(backs.every(o=>o.visible)&&turns[1].visible&&!turns[0].visible,tag+' reverse and right')
 assert.ok(backChamber.emissiveIntensity>4&&!stops.some(o=>o.visible),tag+' reverse circuit')
 if(body.userData.stop)assert.ok(body.userData.stop.material.emissiveIntensity<.1,tag+' high stop stuck on')
}

function checkFront(ctx,tag){
 const {body,model,spec,signals,headlamp,driving,fog,gpu,optics,powerBeam}=ctx
 const shared=[1089,360,1079,1083].includes(model)
 assert.equal(headlamp===driving,shared,tag+' shared low/high reflector')
 const faces=m=>body.children.filter(o=>o.material===m)
 const response=o=>gpu?o.material.uniforms.beam.value:o.userData.lens()
 const high=faces(driving)
 assert.equal(high.length,2,tag+' main beam pair')
 const before=high.map(response)
 powerBeam.value=1
 high.forEach((o,i)=>assert.notEqual(response(o),before[i],tag+' high beam switch'))
 powerBeam.value=0
 const fogs=faces(fog)
 assert.equal(fogs.length,[1036,360,1300,960].includes(model)?2:0,tag+' fog lamps')
 // A ray from the outer quarter must reach the intended glass first,
 // then the housing just behind it, even where the cover turns the corner.
 const checkFit=(o,s,name)=>{
  const {position}=o.geometry.attributes
  const q=new T.Vector3().fromBufferAttribute(position,Math.floor(position.count/2)).applyMatrix4(o.matrixWorld)
  const dir=new T.Vector3(-s*.42,0,1).normalize()
  const ray=new T.Raycaster(q.clone().addScaledVector(dir,-1),dir)
  const hits=ray.intersectObject(body,true)
  assert.equal(hits[0]?.object===o,true,tag+' hidden '+name+' '+s)
  const back=hits.find(h=>h.object!==o)
  const depth=back?.distance-hits[0].distance
  assert.ok(depth>.0003&&depth<.026,tag+' '+name+' housing gap '+depth)
 }
 for(const s of sides){
  const i=s>0?1:0
  const units=faces(signals[i])
  assert.equal(units.length,1,tag+' front turn signal count '+s)
  const o=units[0],bounds=new T.Box3().setFromObject(o,true)
  assert.ok(bounds.max.z<-spec.base/2&&bounds.getCenter(new T.Vector3()).x*s>.6,tag+' indicator side '+s)
  if(model!==2026){
   assert.ok(Math.max(-bounds.min.x,bounds.max.x)<spec.width/2,tag+' turn lens outside wing')
   assert.ok(bounds.max.z-bounds.min.z>.02,tag+' flat corner lens')
  }
  checkFit(o,s,'signal')
  const off=response(o)
  optics.update(-s)
  assert.equal(response(o),off,tag+' opposite turn circuit')
  optics.update(s)
  assert.notEqual(response(o),off,tag+' turn circuit')
  optics.update(0)
 }
 for(const o of fogs)checkFit(o,Math.sign(o.geometry.attributes.position.getX(0)),'fog lamp')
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
  const casting=new T.Box3().setFromObject(wheel,true)
  const flange=casting.max.y-spec.rolling
  assert.ok(Math.max(casting.max.x,-casting.min.x)<=spec.width/2,tag+' hub outside body')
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
 checkSteering(ctx,tag)
 if(model===2026){
  checkSteering(ctx,tag+' Standard',0)
  checkSteering(ctx,tag+' Dual Motor',1)
  checkSteering(ctx,tag+' Performance',2)
 }
 checkFront(ctx,tag)
 checkRear(ctx,tag)
 checkScreen(ctx,tag,false)
 if(model!==2026)checkScreen(ctx,tag,true)
 checkBlades(ctx,tag)
 checkHighStop(ctx,tag)
 if(gpu)checkWheels(ctx,tag)
}
console.log('PASS nine winter cars · CPU/GPU geometry, pillar sections, glazing, seals, wipers, belt anchors, lamp fit and circuits, plates, wheel clearance through both locks and dimensions')
