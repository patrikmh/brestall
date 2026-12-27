// The driver's sightlines from the start should agree on both renderers.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
process.env.BANA='ammern'
const {reserveLake}=await import('../dist/lakereserve.js')
const {lakeLines,lakeCottages}=await import('../dist/lakeside.js')
const {survey,grid,halls,gate,signs}=await import('../dist/ammern.js')
const {createRooms}=await import('../dist/rooms.js')
const scene=new T.Scene(),plan=survey(),cube=new T.BoxGeometry()
const add=(parent,o,x=0,y=0,z=0)=>{parent.add(o);o.position.set(x,y,z);return o}
const group=(parent,...xyz)=>add(parent,new T.Group(),...xyz)
const std=color=>new T.MeshStandardMaterial({color}),flat=color=>new T.MeshBasicMaterial({color})
const mesh=(parent,g,m,...xyz)=>add(parent,new T.Mesh(g,m.isMaterial?m:std(m)),...xyz)
const box=(g,x,y,z,w,h,d,m)=>{const a=mesh(g,cube,m,x,y,z);a.scale.set(w,h,d);return a}
const cyl=(g,x,y,z,r,h,m,n)=>mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
const noop=()=>{},canvas=(width,height,draw)=>{
 const words=[],pen=new Proxy({fillText:word=>words.push(word),createLinearGradient:()=>({addColorStop:noop})},{get:(p,k)=>p[k]??noop})
 draw(pen,width,height)
 return {width,height,words}
}
reserveLake({scene,plan,trees:[],group,mesh,box,cyl,std,flat,T,canvas,label:noop})
scene.updateMatrixWorld()
const printed=[],poles=[],ink=[],banks=[]
scene.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,art=o.material.map
 if(art)printed.push(...art.words)
 if(g.name==='lake-bank'){
  const p=g.attributes.position
  for(let k=1;k<p.count;k+=3){
   assert(p.getY(k)>=0&&p.getY(k)<.85&&p.getY(k-1)===0&&p.getY(k+1)===0)
   if(p.getY(k)>0)assert(plan.paved(p.getX(k),p.getZ(k))>.10,'snow crest in a lane')
  }
  banks.push(g)
 }
 if(g.name!=='lake-stakes'&&g.name!=='lake-paint')return
 assert(g.index)
 const {position,uv}=g.attributes
 if(uv){
  assert.equal(uv.count,position.count)
  // One axis through every banded stake. A lane leading off the ice
  // must not appear to be blocked by a row of posts on the main lap.
  for(let i=0;i<position.count;i+=10){
   const a=new T.Vector3().fromBufferAttribute(position,i)
   const b=new T.Vector3().fromBufferAttribute(position,i+2)
   const x=(a.x+b.x)/2,z=(a.z+b.z)/2
   assert(plan.paved(x,z)>.54&&Math.hypot(x-gate.x,z-gate.z)>8.99)
   poles.push([x,z])
  }
 }else{
  for(let i=0;i<position.count;i+=4){
   const a=new T.Vector3(),v=new T.Vector3()
   for(let j=0;j<4;j++)a.add(v.fromBufferAttribute(position,i+j))
   ink.push(a.multiplyScalar(.25))
  }
 }
})
assert(poles.length>400)
assert(banks.length>40&&banks.length<=60)
for(const [,,,name] of signs)assert(printed.includes(name),name+' direction missing')
const lines=[]
lakeLines(([[x,z],[a,b]])=>lines.push([(x+a)/2,(z+b)/2]),(a,b)=>[a,b])
assert.equal(ink.length,lines.length)
for(const [x,z] of lines)assert(ink.some(p=>Math.hypot(x-p.x,z-p.z)<.001&&p.y>=0&&p.y<.03))
const eye=new T.Vector3(grid[0],1.3,grid[1]),ahead=new T.Vector3(gate.u,0,gate.v)
assert(ink.some(p=>p.clone().sub(eye).angleTo(ahead)<.09),'no visible paint on the starting line')
// The same window at different elevations should have the same room
// coordinates. Reflection and frost are still evaluated in world space.
const rooms=createRooms({scene,uniforms:{},textures:{}})
for(const height of [0,8])rooms.pane(0,height+1.62,0,1.12,1.22,0,6,{seed:7,deep:5})
const glass=rooms.flush(),{room,uv0}=glass.geometry.attributes
assert(glass.material.fragmentShader.includes('cottageRoom'))
for(let i=0;i<4;i++)for(const a of [room,uv0]){
 assert.equal(a.getX(i),a.getX(i+4));assert.equal(a.getY(i),a.getY(i+4))
}
for(const name of Object.keys(halls))if(/^(cabin|farm|rectory)/.test(name))assert(name in lakeCottages)
console.log('PASS Ämmern',ink.length,'paint marks,',poles.length,'off-road stakes,',banks.length,'bank sections,',signs.length,'directions and elevated windows')
