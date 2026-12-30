// The driver's sightlines from the start should agree on both renderers.
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
process.env.BANA='ammern'
const {reserveLake}=await import('../dist/lakereserve.js')
const {lakeCottages}=await import('../dist/lakeside.js')
const {survey,halls}=await import('../dist/ammern.js')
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
// No course in the software renderer either: no painted lines, stakes, plough
// banks or lettering of any kind.
let shown=0
scene.traverse(o=>{
 if(!o.isMesh)return
 shown++;assert(!/^lake-(stakes|paint|bank)$/.test(o.geometry.name),o.geometry.name)
 for(const word of o.material.map?.words??[])assert(!/[a-zåäö]{3}/i.test(word),'a sign says '+word)
})
assert(shown>300)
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
console.log('PASS Ämmern without a course in the software renderer,',shown,'meshes and elevated windows')
