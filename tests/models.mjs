import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {casterMesh} from '../dist/occlusion.js'
import {sidewallBand,winterTyre} from '../dist/tyres.js'

// Generated car parts: finite numbers, real dimensions and a fixed budget.
const triangles=g=>(g.index?.count??g.attributes.position.count)/3
const budget=[9000,6200,2600]
budget.forEach((limit,level)=>{
 const tyre=winterTyre(level),{position,normal}=tyre.attributes
 for(const {array} of [position,normal])assert(array.every(Number.isFinite),`tyre ${level} has a broken vertex`)
 for(let i=0;i<normal.count;i++){
  const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))
  assert(Math.abs(length-1)<.02,`tyre ${level} normal ${i} is ${length}`)
 }
 let radius=0,width=0
 for(let i=0;i<position.count;i++){
  radius=Math.max(radius,Math.hypot(position.getY(i),position.getZ(i)))
  width=Math.max(width,Math.abs(position.getX(i)))
 }
 assert(radius>.315&&radius<.331,`tyre ${level} radius ${radius}`)
 assert(width>.1&&width<.114,`tyre ${level} half width ${width}`)
 assert(triangles(tyre)<limit,`tyre ${level} uses ${triangles(tyre)} triangles`)
})
assert(sidewallBand().attributes.position.array.every(Number.isFinite))

// The shadow proxy keeps large panels and drops glass and thin trim.
const body=new T.Group,panel=new T.Mesh(new T.BoxGeometry(1.6,.5,4),new T.MeshStandardMaterial)
const glass=new T.Mesh(new T.BoxGeometry(1,.4,1),new T.MeshStandardMaterial({transparent:true}))
const strip=new T.Mesh(new T.BoxGeometry(.01,.01,.1),new T.MeshStandardMaterial)
glass.position.y=2;strip.position.y=3;body.add(panel,glass,strip)
const caster=casterMesh(body,[glass]),geometry=caster.geometry??caster
geometry.computeBoundingBox()
assert(geometry.boundingBox.max.y<1&&geometry.boundingBox.max.z>1.9,'shadow proxy has the wrong parts')
console.log('PASS car parts',budget.map((_,i)=>triangles(winterTyre(i))))
