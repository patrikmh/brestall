import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'
import {nineties} from '../dist/nineties.js'

const dt=1/120
// Hold the car over the boundary between snow and ice. At fixed road
// speed only the driven axle should spin and determine launch traction.
function bench(model,frontSnow,hand=false,reverse=false,brake=0){
 const car=new Chassis(model,nineties[model])
 const patch=(x,z)=>Number((z<0)===frontSnow)
 const u=reverse?-2:2
 for(let i=0;i<60;i++){
  car.rack(dt,0,false,true,u)
  car.step(dt,u,0,0,0,0,1,patch,1,1,0,brake,hand,reverse,0)
 }
 return car
}
for(const model of [940,945,850,855]){
 const fwd=model===850||model===855
 const ice=bench(model,!fwd),snow=bench(model,fwd)
 assert.equal(ice.fwd,fwd)
 assert(snow.ax>ice.ax*1.5 && snow.spin<ice.spin)
 const back=bench(model,!fwd,false,true)
 assert(back.ax<0)
 for(const [car,sign] of [[ice,1],[back,-1]])for(const t of car.contacts){
  assert.equal(t.driven,t.front===fwd)
  assert.equal(Math.abs(t.velocity)>2,t.driven)
  assert.equal(Math.sign(t.velocity),sign)
 }
 const pull=bench(model,!fwd,true)
 assert.equal(pull.powerSlip>.8,fwd)
 for(const t of pull.contacts)assert.equal(t.velocity,t.front?2+pull.spin:0)
 const stop=bench(model,!fwd,false,false,1)
 assert(stop.ax<0 && stop.powerSlip===0)
}

// Enter at 35 km/h. Power alone should widen the turn. The handbrake
// swings the tail around, and the front wheels pull the car out again.
function entry(model,trim,grip,hand,gas){
 const car=new Chassis(model,nineties[model]),unit=new Driveline(model)
 let u=35/3.6,v=0,heading=0,angle,speed
 for(let i=0;i<360;i++){
  const turning=i<108,lever=turning&&hand,pedal=turning?gas:.65
  car.rack(dt,turning?.65:0,false,true,u)
  const spool=unit.step(dt,!!pedal,lever,car.rpm,pedal,trim)
  car.step(dt,u,v,0,0,0,1,()=>grip,pedal,spool,trim,0,lever,false,0)
  const d=car.omega*dt,dx=u+dt*car.ax,dy=v+dt*car.ay
  u=Math.cos(d)*dx-Math.sin(d)*dy;v=Math.sin(d)*dx+Math.cos(d)*dy
  if(turning){heading+=d;angle=car.slip;speed=Math.hypot(u,v)}
 }
 // On ice so long a pull turns the car all the way round, and nothing catches it.
 if(grip>=.5||!hand)assert(Math.abs(car.slip)<.025 && u>0)
 return {heading,angle,speed}
}
for(const model of [850,855])for(const trim of [0,1,2])for(const grip of [0,.5,1]){
 const test=(hand,gas)=>entry(model,trim,grip,hand,gas)
 const power=test(false,1),lift=test(false,0),slide=test(true,1),coast=test(true,0)
 assert(power.heading>.1 && power.heading<lift.heading)
 assert(power.angle<.09 && slide.angle>.13 && slide.heading>lift.heading)
 assert(slide.speed>coast.speed+1)
}
console.log('PASS 940/945 rear drive, 850/855 front drive, split-axle traction, handbrake entries and recovery')
