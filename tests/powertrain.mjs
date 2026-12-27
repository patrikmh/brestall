import assert from 'node:assert/strict'
import {allModels} from '../dist/classics.js'
import {winterModels,winterOrder} from '../dist/winterModels.js'
import {converterSlipRPM,specification,trimsOf,charged} from '../dist/specifications.js'
import {Driveline} from '../dist/driveline.js'
import {Chassis} from '../dist/chassis.js'

// Pump slip only exists on automatics and falls to zero under lock-up.
// Check both the operating gear and the load condition.
const slip=(model,gear,kmh,gas=.3,trim=0)=>converterSlipRPM(specification(model,trim),gear,kmh/3.6,gas)
assert.ok(slip(145,3,95)>0&&slip(244,4,95)>0)
assert.equal(slip(745,4,95),0)
assert.ok(slip(745,4,95,.9)>0&&slip(745,3,95)>0)
assert.equal(slip(945,4,95),0)
assert.ok(slip(945,4,95,.3,1)>0) // AW71 instead of AW71L
assert.equal(slip(960,3,70),0)
assert.ok(slip(855,3,70)>0)
assert.equal(slip(855,3,85),0)
assert.ok(slip(855,3,85,.3,1)>0)
assert.ok(slip(745,4,78)>slip(745,4,80)&&slip(745,4,80)>slip(745,4,82))

// Exercise every engine code, including conversions and the unboosted D24.
function charge(id,trim,rpm,hz=120){
 const d=new Driveline(id)
 for(let i=0;i<hz/5;i++)d.step(1/hz,true,false,rpm,1,trim)
 return d.spool
}
for(const model of allModels)for(const trim of trimsOf(model)){
 const spec=specification(model,trim)
 if(spec.manual||spec.engine.electric)assert.equal(converterSlipRPM(spec,1,4,1),0)
 else assert.ok(converterSlipRPM(spec,1,4,1)>0)
 if(!spec.engine.electric)assert.ok(spec.shiftTime>0&&spec.rpmResponse>0)
 const spool=charge(model,trim,4000)
 if(charged(trim,model)){
  assert.ok(spool>.45&&spool<1,model+' trim '+trim+' has no boost response')
  assert.ok(Math.abs(spool-charge(model,trim,4000,180))<.01)
 }else assert.equal(spool,0)
}
assert.ok(charge(850,1,2300)>charge(745,1,2300))
assert.ok(charge(1300,1,3000)>charge(1079,1,3000))
assert.ok(charge(1036,2,3000)<charge(1036,1,3000))

// Straight, level, high grip. The comparison is independent of the snow runs.
// Sources and assumptions by variant in docs/motorer-v58.md.
const target={1036:8,1089:10,360:10.5,1201:10.9,1300:7.6,1079:10,2026:7.2,1083:9.9,960:9.1}
function launch(id,hz){
 const car=new Chassis(id,winterModels[id]),dt=1/hz,road=()=>2
 let u=0,gear=1
 for(let i=1;i<=16*hz;i++){
  car.rack(dt,0,false,true,u)
  car.step(dt,u,0,0,0,0,1,road,1,0,0,false,false,false,0)
  if(gear!==car.gear){
   assert.equal(car.gear,gear+1)
   assert.equal(car.shift,car.spec.shiftTime)
   gear=car.gear
  }
  u+=car.ax*dt
  if(u>=100/3.6)return i*dt
 }
 assert.fail(id+' did not reach 100 km/h')
}
for(const id of winterOrder){
 const time=launch(id,120)
 assert.ok(Math.abs(time/target[id]-1)<.05,id+' 0–100 km/h '+time+' s')
 assert.ok(Math.abs(time-launch(id,180))<.1,id+' frame rate drift')
 console.log(winterModels[id].name,time.toFixed(2)+' s, reference '+target[id]+' s')
}
const ev=specification(2026)
assert.equal(ev.final,9)
assert.equal(ev.turns,2.4)
assert.equal(ev.circle,12.13)
assert.equal(ev.mass,1906+75)
console.log('PASS gearbox coupling, turbine response and nine firm-road launches')
