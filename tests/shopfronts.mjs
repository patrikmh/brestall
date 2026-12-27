// Exercise the real scenery and atlas packer in the same order as buildWorld.
// The Node runner needs no GPU, fonts or third-party drawing packages.
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.module.js'
import {createKit} from '../dist/yardkit.js'
import {createRooms} from '../dist/rooms.js'
import {storefront} from '../dist/storefront.js'
import {props} from '../dist/props.js'
import {fuelstation,priceSignYaw} from '../dist/fuelstation.js'
import {surroundings} from '../dist/surroundings.js'
import {outskirts} from '../dist/outskirts.js'
import {scarArt} from '../dist/ruin.js'
import {courses} from '../dist/courses.js'
import {survey,station,trucks} from '../dist/site.js'
import {freight} from '../dist/delivery.js'

assert.equal(freight.length,trucks.length,'each parked lorry needs a livery')
const [x,z]=station.totem
const bearing=Math.atan2(139-x,38-z)
assert(Math.cos(priceSignYaw-bearing)>.8,'price sign should face traffic from Hedvägen')

const ignore=()=>{}
const gradient=()=>({addColorStop:ignore})
const words=new Set()
const pen=new Proxy({
 fillText:s=>words.add(s),
 measureText:s=>({width:String(s).length*50,actualBoundingBoxAscent:72}),
 createLinearGradient:gradient,createRadialGradient:gradient,
 scale:(x,y)=>assert(Number.isFinite(x+y),'invalid sign scale')
},{get:(target,key)=>target[key]??ignore})
globalThis.Path2D=class {}
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>pen}
}}

const plan=survey(),warn=console.warn
try{
 console.warn=(...args)=>assert.fail(args.join(' '))
 for(const coarse of [true,false]){
  words.clear()
  const scene=new Scene(),opts={scene,coarse,uniforms:{},textures:{}}
  const kit=createKit(opts),rooms=createRooms(opts)
  const world={kit,rooms,scene,coarse,plan,at:()=>0}
  for(const build of [storefront,props,fuelstation,surroundings,outskirts,courses])build(world)
  kit.scars=scarArt(kit)
  kit.flush()
  const room=rooms.flush().geometry.getAttribute('room')
  let sports=0
  for(let i=0;i<room.count;i++)if(room.getX(i)===5)sports++
  assert(sports>=8,'winter display needs both shop windows')
  const size=coarse?2048:4096
  assert.equal(kit.sheetMap.image.width,size)
  assert(kit.shelves.length>0)
  for(const text of ['A1','C3','VÄLKOMMEN','TRÄDGÅRD','VARUMOTTAGNING  ·  1 – 5','HÄMTA HÄR','ÖPPET','NÖDSTOPP','SPOLARVÄTSKA','VINTERREA','PROVKÖR','VINTERHJUL']){
   assert(words.has(text),'Missing artwork in '+(coarse?'coarse':'full')+' pass '+text)
  }
  const triangles=scene.children.reduce((total,{geometry:g})=>total+(g.index?.count??g.attributes.position.count)/3,0)
  // Previous full scenery (including the outskirts) used 407312 and 446378.
  assert(triangles<(coarse?430000:470000),'The yard should stay within 6% of the original geometry')
  assert(kit.shelves.reduce((n,r)=>n+r.x*r.h,0)<size**2*.75,'Signs should leave atlas space for the cars')
  console.log(coarse?'coarse':'full',triangles,'yard triangles')
  for(const {x,y,h} of kit.shelves)assert(x<=size&&y+h<=size,'sign outside atlas')
  for(const {geometry} of scene.children){
   for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite),'invalid vertex')
  }
 }
}finally{console.warn=warn}
console.log('PASS shop windows, fuel sign, liveries and both scenery atlases')
