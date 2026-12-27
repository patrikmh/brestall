// Exercise the non-WebGL scenery, including its canvas artwork, in Node.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'

process.env.BANA='skogen'
const {reserveScenery}=await import('../dist/reserve.js')
const {reserveLake}=await import('../dist/lakereserve.js')
const {lakeBends}=await import('../dist/lakeside.js')
const {checkpoints}=await import('../dist/laps.js')
const lake=await import('../dist/ammern.js')
const {survey,woods,zones,lines}=await import('../dist/site.js')
const {trailShelter,bendMarkers}=await import('../dist/surroundings.js')
const cube=new T.BoxGeometry()
const group=(parent,x=0,y=0,z=0)=>add(parent,new T.Group(),x,y,z)
const std=color=>new T.MeshStandardMaterial({color}),flat=color=>new T.MeshBasicMaterial({color})
function add(parent,object,x,y,z){
 parent.add(object)
 object.position.set(x,y,z)
 return object
}
function mesh(parent,geometry,m,x=0,y=0,z=0){
 const material=m.isMaterial?m:std(m)
 // The CPU rasterizer depth-tests the back of each triangle too.
 material.side=T.DoubleSide
 return add(parent,new T.Mesh(geometry,material),x,y,z)
}
function box(parent,x,y,z,w,h,d,m){
 const o=mesh(parent,cube,m,x,y,z)
 o.scale.set(w,h,d)
 return o
}
function cyl(parent,x,y,z,r,h,m,n){return mesh(parent,new T.CylinderGeometry(r,r,h,n),m,x,y,z)}
function build(render,plan,trees){
 const scene=new T.Scene(),maps=[],labels=new Map()
 function canvas(width,height,draw){
  const map={width,height,words:[]}
  maps.push(map)
  draw({beginPath(){},fillRect(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){},closePath(){},
   save(){},restore(){},translate(){},rotate(){},scale(){},createLinearGradient(){return {addColorStop(){}}},
   fillText(word){map.words.push(word)}},width,height)
  return map
 }
 function label(parent,x,y,z,w,h,word){
  const o=mesh(parent,new T.PlaneGeometry(w,h),flat(0xffffff),x,y,z)
  labels.set(word,o)
  return o
 }
 render({scene,plan,trees,group,mesh,box,cyl,label,canvas,std,flat,T,artwork:()=>null})
 scene.updateMatrixWorld()
 let triangles=0,count=0
 const prints=[],trunks=new Set()
 scene.traverse(o=>{
  if(!o.isMesh)return
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),'Non-finite scenery transform')
  count++
  if(o.parent===scene&&o.geometry.type==='BufferGeometry'&&o.position.y===0)trunks.add(o.position.x+','+o.position.z)
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  if(o.material.map){
   assert(o.geometry.index&&o.geometry.attributes.uv,'Software textures require indexed UVs')
   prints.push(o)
  }
 })
 // A ray from the driver's eye should reach the artwork itself, even
 // through the first row of spruce. Also check the signs during a lap.
 function visible(origin,target){
  const direction=target.getWorldPosition(new T.Vector3()).sub(origin).normalize()
  return new T.Raycaster(origin,direction).intersectObjects(scene.children,true)[0]?.object===target
 }
 const pixels=maps.reduce((n,m)=>n+m.width*m.height,0)
 return {labels,prints,trunks,visible,count,triangles,pixels}
}
{
 const plan=survey(),trees=woods(plan)
 const {labels,prints,trunks,visible,count,triangles,pixels}=build(reserveScenery,plan,trees)
 const [sx,sz,heading]=zones[0].at
 const start=new T.Vector3(sx,1.3,sz),aim=new T.Vector3(-Math.sin(heading),0,-Math.cos(heading))
 const shelter=labels.get('TROLLSKOGEN')
 const map=prints.find(p=>p.material.map.words.includes('ULRIKARUNDAN'))
 assert.ok(shelter&&map)
 assert.deepEqual(shelter.parent.position.toArray(),trailShelter.slice(0,3))
 assert.equal(shelter.parent.rotation.y,trailShelter[3])
 for(const {name} of zones)assert.ok(map.material.map.words.includes(name))
 for(const target of [shelter,map]){
  assert.ok(visible(start,target),'Shelter is obscured at the start')
  assert.ok(target.getWorldPosition(new T.Vector3()).sub(start).angleTo(aim)<Math.PI/6)
 }
 for(const word of ['INGVASTEBO SÅG','ULRIKA SKOLA']){
  const target=labels.get(word)
  assert.ok(target,word)
  const dest=target.getWorldPosition(new T.Vector3())
  const seen=lines[0].line.filter(([x,z])=>{
   const origin=new T.Vector3(x,1.3,z)
   return origin.distanceTo(dest)<45&&visible(origin,target)
  })
  assert.ok(seen.length>=3,word+' cannot be seen from the road')
 }
 const bends=bendMarkers(plan),faces=new Set()
 assert.ok(bends.length>=10)
 for(const [x,z,yaw,turn] of bends){
  const sign=prints.find(o=>o.parent.position.x===x&&o.parent.position.z===z&&o.position.y===1.53)
  assert.ok(sign&&plan.paved(x,z)>1.2)
  assert.equal(sign.parent.rotation.y,yaw)
  assert.equal(Math.cos(sign.rotation.y),turn)
  faces.add(sign.material.map)
 }
 assert.equal(faces.size,1,'All bends should share one chevron texture')
 for(const [x,z,,,solid] of trees)if(solid)assert.ok(trunks.has(x+','+z),'Missing solid trunk')
 // Previous scene had 26,096 triangles but skipped half the solid trees.
 assert.ok(triangles<27000&&count<2650&&pixels<500000,'CPU scenery budget')
 console.log('PASS forest fallback',bends.length,'bends,',count,'meshes,',triangles,'triangles,',pixels,'shared texture pixels')
}
{
 const plan=lake.survey(),bends=lakeBends(plan)
 const {labels,prints,visible,count,triangles,pixels}=build(reserveLake,plan,lake.woods(plan))
 assert.ok(labels.has('KORV & KAFFE'))
 const [x,z]=lake.grid,origin=new T.Vector3(x,1.3,z)
 const banners=prints.filter(o=>o.material.map.words.includes('ÄMMERN RUNT'))
 assert.equal(banners.length,2)
 assert.ok(banners.some(o=>visible(origin,o)),'Start banner is obscured from the grid')
 assert.ok(banners.every(o=>o.geometry.parameters.widthSegments>=4),'Split the banner for a close pass')
 const posts=prints.filter(o=>o.material.map.words.some(word=>/^\d+$/.test(word)))
 assert.equal(posts.length,checkpoints.length*4)
 assert.ok(bends.length>0)
 const faces=new Set()
 for(const [x,z,yaw] of bends){
  const sign=prints.find(o=>o.parent.position.x===x&&o.parent.position.z===z)
  assert.ok(sign&&sign.parent.rotation.y===yaw)
  faces.add(sign.material.map)
 }
 assert.equal(faces.size,2,'One arrow picture per direction')
 assert.ok(triangles<27000&&count<2150&&pixels<950000,'Lake CPU scenery budget')
 console.log('PASS lake fallback',bends.length,'bends,',count,'meshes,',triangles,'triangles,',pixels,'shared texture pixels')
}
