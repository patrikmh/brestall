// Partial pedal is where the driver should feel the different builds,
// even when all three can saturate the rear tyres at full throttle.
import assert from 'node:assert/strict'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline,opening} from '../dist/driveline.js'
import {trimsOf,specification,crankTorque,DIESEL} from '../dist/specifications.js'

const bodies={...variants,...nineties,...classicSpecs,...winterModels}
const petrol=allModels.filter(id=>!specification(id).engine.electric)
assert.equal(petrol.length,19)
function halfPedal(id,trim,hz,tyre){
 const c=new Chassis(id,bodies[id]),d=new Driveline(id),dt=1/hz
 c.reset(trim)
 c.setTyre(tyre)
 let v=0,gas=0
 for(let i=0;i<3*hz;i++){
  gas+=(opening(.5,c.cruise,id,trim)-gas)*(1-Math.exp(-dt*pedalRate(1)))
  const spool=d.step(dt,true,false,c.rpm,gas,trim,true)
  c.rack(dt,0,false,true,v)
  c.step(dt,v,0,0,0,0,1,()=>1,gas,spool,trim,0,false,false,0)
  v+=dt*c.ax
 }
 return v*3.6
}
let minimum=Infinity
for(const id of petrol){
 for(const trim of trimsOf(id)){
  for(const cruise of [0,.15,.55]){
   const gas=p=>opening(p,cruise,id,trim)
   assert.equal(gas(0),0)
   assert.equal(gas(1),1)
   for(let j=1;j<=100;j++)assert(gas(j/100)>gas((j-1)/100))
  }
 }
 for(const tyre of ['friction','studded','ice']){
  const speeds=[0,1,2].map(tr=>halfPedal(id,tr,120,tyre))
  for(const tr of [0,1,2]){
   const delta=Math.abs(speeds[tr]-halfPedal(id,tr,180,tyre))
   assert(delta<.15,[id,tyre,tr,delta])
  }
  const gap=Math.min(speeds[2]-speeds[1],speeds[1]-speeds[0])
  assert(gap>1,[id,tyre,...speeds])
  minimum=Math.min(minimum,gap)
  if(trimsOf(id).includes(DIESEL))assert(halfPedal(id,DIESEL,120,tyre)<speeds[0])
  if([745,1036,1083,940].includes(id))console.log(id,tyre,'half pedal, km/h after 3 s',speeds.map(x=>+x.toFixed(2)))
 }
 const build=specification(id,2),rpm=build.engine.powerAt
 const pressure=(r,s)=>crankTorque(build,r,2,2,s)
 assert(pressure(rpm,1)>2*crankTorque(specification(id),rpm,2,0,0))
 assert(pressure(rpm,1)/pressure(rpm,0)>pressure(1800,1)/pressure(1800,0))
}
// Never reinterpret Tesla's variant number as turbo tuning.
for(const tr of [0,1,2]){
 const d=new Driveline(2026)
 for(let i=0;i<120;i++){
  const open=i<74||i>=98
  assert.equal(d.step(1/120,open,false,4500,+open,tr),0)
  assert.equal(d.spool+d.takePop()+d.pressure,0)
 }
}
console.log('PASS 19 combustion cars, progressive throttle, turbo response, partial-pedal gap ≥',minimum.toFixed(2),'km/h, EV isolation')
