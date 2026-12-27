// Additional drivetrain, handling and sound checks for the nine winter cars.
// The original eleven still have their own reference tables and tests.
import assert from 'node:assert/strict'
import {allModels} from '../dist/classics.js'
import {winterModels,winterOrder} from '../dist/winterModels.js'
import {specification,trimsOf,crankTorque,engineLabel} from '../dist/specifications.js'
import {suspension} from '../dist/suspension.js'
import {Driveline} from '../dist/driveline.js'
import {Chassis} from '../dist/chassis.js'
import {Motor,loopFor} from '../dist/motor.js'
import {Engine} from '../dist/engine.js'
import {voice,tapeOf} from '../dist/voices.js'
import {figures,share} from '../dist/menu.js'
import {samples} from './tapes.mjs'

const ratings={
 // cylinders, nominal cc, rated kW, Nm, number of forward ratios
 1036:[6,2494,141,245,5],1089:[4,1998,88,171,5],360:[4,1986,82,157,5],
 1201:[4,1996,87,172,4],1300:[6,2969,150,270,5],1079:[4,1979,81,159,4],
 2026:[0,0,220,420,1],1083:[6,2792,110,216,5],960:[6,2922,150,267,4]
}
const close=(x,y,eps=1e-6)=>assert(Math.abs(x-y)<=eps,`${x} vs ${y}`)
const test=(model,trim,foot,kind,hz=120)=>{
 const car=new Chassis(model,winterModels[model]),unit=new Driveline(model)
 car.reset(trim)
 const dt=1/hz,surface=()=>foot
 let u=kind==='flick'||kind==='stop'||kind==='coast'?11:0,v=0,peak=0,previous=1
 let launch,spin=0,shifts=0
 const back=kind==='reverse',brake=kind==='stop',flick=kind==='flick'
 for(let i=0;i<hz*(kind==='launch'?17:5);i++){
  const t=i*dt,steer=flick?(t<.2?0:t<.86?.68:t<1.53?-.71:0):0
  const gas=brake||kind==='coast'?0:flick?(t<.2?.2:t<.86?1:t<1.53?.19:.12):1
  car.rack(dt,steer,false,true,u)
  const spool=unit.step(dt,gas>0,brake||back,car.rpm,gas,trim)
  car.step(dt,u,v,0,0,0,1,surface,gas,spool,trim,brake,false,back,0)
  const yaw=car.omega*dt,x=u+car.ax*dt,y=v+car.ay*dt
  u=x*Math.cos(yaw)-y*Math.sin(yaw);v=x*Math.sin(yaw)+y*Math.cos(yaw)
  assert(Number.isFinite(u+v+car.rpm+car.roll+car.pitch+car.omega+car.cruise))
  assert(car.rpm>=car.engine.idle&&car.rpm<=car.engine.limit)
  assert(car.gear>0&&car.gear<car.gears.length)
  if(kind==='launch'&&car.gear!==previous){
   assert.equal(car.gear,previous+1,'no hunting on '+model)
   previous=car.gear;shifts++
  }
  if(car.engine.electric){
   assert.equal(unit.takePop()+unit.pressure+unit.spool+car.shift,0)
   if(!flick)close(car.rpm,Math.min(car.engine.limit,Math.abs(car.contacts[1].velocity)*car.final*30/(Math.PI*car.rolling)),.01)
  }
  peak=Math.max(peak,Math.abs(car.slip))
  spin=Math.max(spin,car.powerSlip)
  if(u>=100/3.6)launch??=(i+1)*dt
 }
 if(kind==='launch'){
  assert(launch>0&&launch<17,model)
  assert.equal(shifts===0,!!car.engine.electric)
  if(foot===1)assert(car.awd?spin>.05&&spin<.95:spin>.25,model)
 }
 if(flick)assert(peak>.07&&Math.abs(car.slip)<.08,`${model} t${trim} peak ${peak} final ${car.slip}`)
 if(back)assert(u<-1)
 if(brake)assert(Math.abs(u)<.01)
 return {u,launch}
}
// At 3,000 rpm, a four fires 100 times a second, a six 150 times.
// The simulated rotor's lowest audible order is 200 Hz. Inspect the dry
// motor output so an audible road cannot hide a silent or broken engine.
function audible(model,order){
 const rate=24000,e=new Engine(rate)
 const s={model,trim:0,gear:1,rpm:3000,throttle:1,boost:0}
 e.update(s,s,true)
 let seed=2
 const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)|0)/2147483648
 const next=()=>e.step(s,rand(),rand())
 for(let i=0;i<rate/2;i++)next()
 const samples=Float32Array.from({length:rate/2},next)
 const level=k=>{
  let x=0,y=0
  for(let i=0;i<samples.length;i++){
   const phase=2*Math.PI*50*k*i/rate
   x+=samples[i]*Math.cos(phase);y+=samples[i]*Math.sin(phase)
  }
  return 2*Math.hypot(x,y)/samples.length
 }
 assert(level(order)>.025)
 if(order!==4)assert(level(order)>level(order===2?3:2)*1.2)
}
assert.deepEqual(new Set(winterOrder),new Set(Object.keys(ratings).map(Number)))
const motor=new Motor(48000,samples)
for(const id of winterOrder){
 assert(allModels.includes(id))
 const body=winterModels[id],spec=specification(id),e=spec.engine
 const [cyl,cc,kW,nm,ratios]=ratings[id]
 audible(id,cyl?cyl/2:4)
 assert.equal(spec.year,body.year)
 assert.equal(spec.width,body.tyre)
 assert(spec.rolling<body.rolling&&spec.rolling>.94*body.rolling)
 assert.equal(spec.gears.length,ratios+1)
 assert.deepEqual(trimsOf(id),[0,1,2])
 const full=rpm=>crankTorque(spec,rpm,1,0,0)
 close(full(e.at),nm);close(full(e.powerAt)*Math.PI*e.powerAt/30000,kW)
 for(let rpm=e.idle;rpm<=e.limit;rpm+=20){
  assert(full(rpm)>0&&full(rpm)<=nm)
  assert(full(rpm)*Math.PI*rpm/30000<kW+.001)
 }
 let last=Infinity
 for(const trim of trimsOf(id)){
  assert(engineLabel(id,trim).includes(e.code))
  const words=figures(id,trim)
  for(const [k,v] of Object.entries(words))assert(share(k,v)>.02&&share(k,v)<.99,id+' '+k)
  const sound=voice(id,trim)
  assert.equal(sound.cylinders,cyl);close(sound.litre*1000,cc,4)
  const chassis=new Chassis(id,body)
  chassis.reset(trim)
  const drive=specification(id,trim)
  assert(chassis.contacts.every(t=>t.driven===(!t.front||!!drive.awd)))
  for(let i=0;i<120;i++)chassis.rack(1/120,1,true,false,0)
  close(2*body.base/Math.sin(chassis.contacts[2].angle)+drive.width,drive.circle)
  assert.equal(suspension(id,trim).lock===1,trim===2&&id!==2026)
  const {launch}=test(id,trim,1,'launch')
  assert(launch<last,'slower tuning '+id)
  last=launch
  test(id,trim,0,'flick');test(id,trim,1,'flick')
  test(id,trim,.5,'reverse');test(id,trim,1,'stop')
  if(!trim){
   close(test(id,trim,1,'launch',180).launch,launch,.12)
   console.log(id,'packed snow 0–100 km/h (s)',launch.toFixed(2))
  }
  const buffer=new Float32Array(4096)
  motor.set({model:id,trim,rpm:3250,throttle:.75,boost:trim?.6:0})
  motor.write(buffer)
  assert(buffer.every(v=>Number.isFinite(v)&&Math.abs(v)<1)&&buffer.some(v=>Math.abs(v)>.001))
  assert.equal(motor.engine.weave.bank?.name??null,tapeOf(id,trim))
 }
}
// No starter, idling cylinders, afterfire, converter slip or automatic shifts.
for(const trim of [0,1,2]){
 const unit=new Driveline(2026)
 for(const [pedal,steps] of [[1,100],[0,24],[1,2]]){
  for(let i=0;i<steps;i++)unit.step(1/120,!!pedal,false,6200,pedal,trim)
 }
 assert.equal(unit.takePop()+unit.pressure+unit.spool,0)
}
// Lamp state follows transmitted regeneration, not pedal position alone.
for(const id of [2026,1036]){
 const car=new Chassis(id,winterModels[id])
 const pedal=(throttle,speed=14,grip=1)=>{
  for(let i=0;i<60;i++){
   car.rack(1/120,0,false,true,speed)
   car.step(1/120,speed,0,0,0,0,1,()=>grip,throttle,0,0,false,false,false,0)
   assert.ok(Number.isFinite(car.ax))
  }
  return car.regenLights
 }
 assert.equal(pedal(1),false)
 assert.equal(pedal(0),id===2026)
 assert.equal(pedal(.5),false)
 assert.equal(pedal(0,14,0),false)
 assert.equal(pedal(0,.5),false)
 pedal(0)
 car.reset()
 assert.equal(car.regenLights,false)
}
assert.equal(loopFor(2026),null)
motor.set({model:2026,rpm:0,throttle:0,trim:0,ignition:true,pop:1})
assert.equal(motor.bang,0);assert.equal(motor.engine.start.on,false)
// Nothing turns while it stands still. What is heard then is the heat pump,
// faintly, and it stops when the car drives off.
{
 const bare=new Motor(48000);bare.set({model:2026,rpm:0,throttle:0,trim:0})
 for(let i=0;i<2000;i++)assert.equal(bare.engine.step(bare.controls,.7,.2),0)
 const hum=speed=>{motor.set({model:2026,rpm:0,throttle:0,trim:0,speed});for(let i=0;i<48000;i++)motor.engine.step(motor.controls,0,0);let sum=0;for(let i=0;i<24000;i++)sum+=motor.engine.step(motor.controls,0,0)**2;return Math.sqrt(sum/24000)}
 const still=hum(0);assert(still>.005&&still<.04,'fan '+still);assert(hum(20)<.1*still)
}
assert(test(2026,0,1,'coast').u<test(1036,0,1,'coast').u)
close(test(2026,0,2,'launch').launch,7.2,.15)
console.log('PASS 9 winter cars, 27 setups, torque, yaw, reverse, braking, audio and electric drive')
