import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {models,classicSpecs} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {station} from '../dist/site.js'
import {glazing,lacquer,updatePatina,roofEdge} from '../dist/lacquer.js'

// Use the game's material hooks: both shaders must see a change on the
// very same frame and changing cars must never transfer the snow.
function makeCar(id){
 const body=new T.Group()
 body.userData.classic=classicSpecs[id]||nineties[id]
 const opts={body,climate:{},old:id<500||id===544,wagon:id%10===5}
 function shader(material){
  const s={...T.ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(s)
  return s
 }
 const glass=shader(glazing(new T.MeshStandardMaterial(),opts))
 const enamel=lacquer(new T.MeshPhysicalMaterial(),opts)
 body.userData.model=id
 const signalSide={value:0}
 body.userData.rear={bus:{signalSide},turns:[null,{position:new T.Vector3(.73,.65,2.4)}]}
 const paint=shader(enamel)
 assert.equal(paint.uniforms.turnLevel,signalSide)
 assert.deepEqual(paint.uniforms.flasher.value,[.73,.65,id===544?.014:.105])
 assert.equal(glass.uniforms.patina,paint.uniforms.patina)
 assert.equal(glass.uniforms.glassFeatures.value[0],id===544?0:1)
 const [base,span]=glass.uniforms.wireGrid.value
 if(id===850)assert.deepEqual([base,span],[1.018,.289])
 else assert.ok(base>.86&&base+span<1.46&&span>.29)
 const {z,y,half}=roofEdge(id)
 assert.ok(z>.7&&z<2.35&&y>1.3&&y<1.55&&half>.4&&half<.72)
 assert.equal(z>2,opts.wagon)
 return {body,layer:paint.uniforms.patina.value}
}
function run(car,hz,seconds,weather,speed=0,playing=false,x=0,z=0){
 let shed=0
 for(let i=0;i<seconds*hz;i++){
  const swept=updatePatina(car.body,1/hz,weather,speed,playing,x,z)
  assert.ok(swept>=0&&car.layer.every(v=>v>=0&&v<=1))
  shed+=swept
 }
 return shed
}
for(const id of models){
 const parked=makeCar(id),other=makeCar(id)
 assert.equal(run(parked,30,30,3),0)
 assert.ok(parked.layer[0]>.8&&parked.layer[1]>.4)
 assert.deepEqual(other.layer,[0,0,0,0])
}
for(const [weather,x,z] of [[0,0,0],[1,0,0],[2,station.x,station.z],[3,...station.truck]]){
 const car=makeCar(744)
 run(car,30,30,weather,0,false,x,z)
 assert.deepEqual(car.layer,[0,0,0,0])
}
const compare=weather=>{
 const car=makeCar(244)
 run(car,30,12,weather)
 return car.layer[0]
}
assert.ok(compare(3)>compare(2)&&compare(2)>.35)

function trip(hz){
 const car=makeCar(745),p=car.layer
 run(car,hz,15,2)
 const parked=p[0]
 assert.equal(run(car,hz,3,0,0,true),0,'melting ice cannot fly off')
 assert.ok(p[0]<parked&&p[2]>.5&&p[2]<.65&&p[3]>.1)
 const before=p[0],shed=run(car,hz,3,0,16,true)
 assert.ok(shed>.92*before&&shed<before-p[0])
 assert.ok(p[0]<.02&&p[1]>.13,'loose flakes lift before bonded frost')
 const result=[...p,shed]
 run(car,hz,120,0,0,false)
 assert.ok(p[2]<.01&&p[3]<.01)
 return result
}
const reference=trip(120)
for(const hz of [15,30,60])trip(hz).forEach((value,i)=>assert.ok(Math.abs(value-reference[i])<.0001))
console.log('PASS snow, frost, meltwater and heat on all cars, canopy shelter and wind loss at 15–120 Hz')
