import assert from 'node:assert/strict'
import {treeOrder} from '../dist/forest.js'

// Same visibility cutoff, order, and choice of near models as a full sort.
for(const limit of [190,260,Infinity]){
 const trees=Array.from({length:6500},(_,i)=>({x:Math.cos(i*13)*490,z:Math.sin(i*3)*375,i}))
 const rank=treeOrder(trees,limit)
 for(const [x,z] of [[0,0],[12,24],[238,-15],[-414,380],[850,400],[12,24]]){
  const before=trees.map(t=>({...t,d:Math.hypot(t.x-x,t.z-z)})).sort((a,b)=>a.d-b.d).filter(t=>t.d<=limit)
  const got=rank(x,z)
  assert.equal(got.length,before.length)
  for(let i=0;i<got.length;i++){
   assert.equal(got[i].i,before[i].i)
   assert(Math.abs(got[i].d-before[i].d)<1e-10)
  }
 }
}
const edge=[{x:0,z:10},{x:0,z:0},{x:6,z:8},{x:10,z:1}]
assert.deepEqual(treeOrder(edge,10)(0,0),[edge[1],edge[0],edge[2]])
console.log('PASS tree order, cutoff, equal distances and moving camera')

// A group may go from partial to empty to full without being rendered.
const {Scene,Matrix4}=await import('../dist/three.module.js')
const {createKit,paints}=await import('../dist/yardkit.js')
globalThis.document={createElement:()=>({getContext:()=>({})})}
const scene=new Scene(),kit=createKit({scene,uniforms:{},textures:{}})
const twig=kit.prototype(g=>g.box(0,.3,0,.1,.6,.1,paints.wood))
const rows=[[0,0,0],[8.5,0,0],[18,0,0],[19,0,0]]
const cluster=kit.repeat(twig,rows,{near:10,most:3})
const attributes=[cluster.instanceMatrix,cluster.geometry.attributes.instLamp,cluster.geometry.attributes.instTint]
function move(x,count){
 kit.update({position:{x,z:0},fov:60})
 assert.equal(cluster.count,count)
 for(const a of attributes){
  const ranges=count&&count<a.count?[{start:0,count:count*a.itemSize}]:[]
  assert.deepEqual(a.updateRanges,ranges)
 }
}
move(0,2)
assert.equal(cluster.instanceMatrix.array[16],.5,'fade the outer 30%')
move(-5,1)
move(-100,0)
move(12,3)
move(1,2)
kit.piece(cluster,1).put(new Matrix4().makeTranslation(19,0,0))
move(1,1)
console.log('PASS partial instance uploads, fading, stale and moved objects')
