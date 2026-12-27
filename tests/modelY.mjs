import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {specification,charged,trimsOf} from '../dist/specifications.js'
import {winterModels} from '../dist/winterModels.js'
import {suspension,driveSystem} from '../dist/suspension.js'

const id=2026,car=new Chassis(id,winterModels[id]),dt=1/120
const trims=trimsOf(id)
assert.deepEqual(trims.map(tr=>specification(id,tr).variant),['Standard','Dual Motor','Performance'])
assert.deepEqual(trims.map(tr=>specification(id,tr).mass),[1981,2072,2108])
for(const tr of trims){
 assert(!charged(tr,id)&&!suspension(id,tr).lock&&driveSystem(id,tr)==='esc')
 assert.equal(specification(id,tr).final,9)
}
const tick=(tr,u,road,pedal,brake=0,hand=false)=>{
 car.rack(dt,0,false,true,u)
 car.step(dt,u,0,0,0,0,1,()=>road,pedal,0,tr,brake,hand,false,0)
 assert(Number.isFinite(car.ax+car.omega+car.rpm+car.frontRPM+car.regen+car.tc))
 return u+car.ax*dt
}
function run(tr,road,tyre,target=100){
 car.reset(tr);car.setTyre(tyre)
 assert.equal(car.frontRPM+car.frontDrive,0)
 assert.equal(car.contacts.filter(w=>w.driven).length,tr?4:2)
 let u=0,x=0,roll,t=0
 while(t<20&&u*3.6<target){
  u=tick(tr,u,road,1);t+=dt;x+=u*dt
  if(x>=.3048)roll??=t
  if(t>.4){
   assert.equal(car.frontRPM>0,tr>0)
   assert.equal(car.frontDrive>0,tr>0)
   assert.equal(car.contacts[0].driveForce>0,tr>0)
   assert(car.contacts[1].driveForce>0)
   for(const i of [0,1])assert(Math.abs(car.contacts[i].driveForce-car.contacts[i+2].driveForce)<1e-5)
  }
 }
 assert(t<20)
 if(road===2&&tr===2)assert(Math.abs(t-roll-3.5)<.12)
 for(let n=0;n<40;n++)u=tick(tr,u,road,0)
 assert(car.regen>0&&car.regenPower>0&&car.drivePower===0)
 assert.equal(car.contacts[0].driveForce<0,tr>0)
 tick(tr,u,road,1,0,true)
 assert.equal(car.drivePower+car.regenPower,0)
 assert(car.contacts.every(w=>w.driveForce===0))
 return t
}
const dry=trims.map(tr=>run(tr,2,'friction'))
for(const tr of trims)assert(Math.abs(dry[tr]-[7.2,4.8,3.8][tr])<.12)
for(const tyre of ['friction','studded','ice'])for(const road of [1,0,-.45]){
 const launches=trims.map(tr=>run(tr,road,tyre,30))
 assert(launches[0]>launches[1]+.5&&launches[1]>launches[2]+.06,tyre+' '+road+' '+launches)
}
// At moderate demand the sport calibration sends more torque rearwards.
function split(tr,pedal){
 car.reset(tr);car.setTyre('friction')
 for(let n=0;n<30;n++)tick(tr,12,2,pedal)
 return car.frontDrive
}
assert(split(2,.25)<split(1,.25)-.05)
assert(split(1,1)>split(1,.25))
car.reset(0)
assert(car.contacts.every(w=>w.driven!==w.front&&w.driveForce===0))
assert.equal(car.frontRPM+car.frontDrive,0)
console.log('PASS Model Y RWD, AWD, regeneration and emergency braking. Dry 0–100 s',dry.map(t=>t.toFixed(2)))
