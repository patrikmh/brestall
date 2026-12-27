// Build the actual tree meshes, including the cards used across the road.
// The atlas paint and GPU passes need no pixels for this geometry test.
import assert from 'node:assert/strict'
import {Scene,Vector3,Matrix4} from '../dist/three.module.js'
process.env.BANA??='skogen'
const {forest}=await import('../dist/forest.js'),{skogen,track}=await import('../dist/bana.js')
const noop=()=>{},pen=new Proxy({},{get:()=>noop}),doc=globalThis.document
const R={getClearColor:c=>c,getClearAlpha:()=>1,setClearColor:noop,setRenderTarget:noop,clear:noop,render:noop}
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,`${x} differs from ${y}`)
try{
 globalThis.document={createElement:()=>({getContext:()=>pen})}
 for(const coarse of [true,false]){
  const scene=new Scene(),trees=Array.from({length:skogen?12:10},(_,i)=>[i-6,0,10,i>>1,true])
  const world=forest({R,coarse,scene,trees,at:()=>0,uniforms:{}})
  world.update({position:{x:0,z:0}})
  const models=scene.children.filter(m=>m.geometry.attributes.part)
  assert.equal(models.length,trees.length)
  const a=new Vector3,b=new Vector3,c=new Vector3,matrix=new Matrix4
  for(const [i,m] of models.entries()){
   const {position,normal,part,instInfo}=m.geometry.attributes,f=m.geometry.index.array
   for(let j=0;j<f.length;j+=3){
    a.fromBufferAttribute(position,f[j]);b.fromBufferAttribute(position,f[j+1]);c.fromBufferAttribute(position,f[j+2])
    assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20,`Collapsed triangle ${j/3} on tree ${i}`)
   }
   for(let j=0;j<normal.count;j++)assert(a.fromBufferAttribute(normal,j).lengthSq()>1e-10,'missing tree normal')
   if(i<2){
    assert(part.array.includes(0),'missing spruce trunk')
    if(skogen)assert(part.array.includes(4),'missing beard lichen')
   }
   const t=world.all[i]
   m.getMatrixAt(0,matrix);a.setFromMatrixScale(matrix)
   near(a.x,t.h*t.spread);near(a.z,a.x);near(a.y,t.h)
   near(instInfo.getZ(0),t.spread*t.spread)
  }
  // Moving past the detailed-model cutoff must preserve width, height,
  // and the mapped tree position, regardless of sorting or mirroring.
  world.update({position:{x:0,z:90}})
  const cards=scene.children.find(m=>m.geometry.attributes.spot).geometry
  const {spot,info}=cards.attributes
  for(const t of world.all.slice(0,trees.length)){
   let j=0
   while(j<cards.instanceCount&&(spot.getX(j)!==t.x||spot.getZ(j)!==t.z))j++
   assert(j<cards.instanceCount,'missing distant tree')
   near(info.getZ(j),t.spread);near(spot.getW(j),t.h)
   near(info.getW(j),t.flip>.5?t.size:-t.size)
  }
  for(let i=0;i<cards.instanceCount;i++)assert(info.getZ(i)>0,'mirroring must not reverse triangle winding')
  console.log('PASS',track,coarse?'coarse':'fine',models.length,'tree meshes and matching silhouettes')
 }
}finally{globalThis.document=doc}
