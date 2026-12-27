// Run from the checkout with node tests/drivingClock.mjs.
import assert from 'node:assert/strict'
import {bankContact,drivingClock,formOf,crumpled} from '../dist/crash.js'
import {Chassis} from '../dist/chassis.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'

const {abs,cos,sin,PI}=Math
const close=(actual,expected,what)=>assert(abs(actual-expected)<1e-9,what+' ('+actual+' vs '+expected+')')
const energy=(car,hull)=>.5*hull.mass*(car.vx**2+car.vz**2+hull.turn*car.omega**2)
const carAt=(patch={})=>({x:0,z:0,yaw:0,vx:0,vz:0,omega:0,...patch})
const sideWall={inside:x=>x},northWall={inside:(x,z)=>z}
const cases=[]
for(const id of allModels){
 const body=winterModels[id]??classicSpecs[id]??nineties[id]??variants[id]
 const chassis=new Chassis(id,body)
 for(const trim of trimsOf(id)){
  chassis.reset(trim)
  const form=formOf(id,body,chassis)
  cases.push([id+'-'+trim,form],[id+'-'+trim+' crushed',crumpled(form,.23,.11)])
 }
}

// For yaw zero the car points north (-Z). Move the wall to the appropriate
// end and test just before contact, after crossing, and when moving away.
for(const [id,hull] of cases){
 for(const sign of [-1,1]){
  const end=sign===1?hull.nose:hull.tail
  const wall={inside:(x,z)=>sign*z},name=id+(sign===1?' front':' rear')
  const car=carAt({z:sign*(end+.001),vz:-sign*4})
  const clear={...car}
  assert.equal(bankContact(car,hull,wall),0,name)
  assert.deepEqual(car,clear,name+' should not touch yet')
  car.z=sign*(end-.013)
  close(bankContact(car,hull,wall),4,name+' approach speed')
  close(car.z,sign*end,name+' corrected position')
  assert(sign*car.vz>0&&sign*car.vz<1,name+' soft rebound')
  close(car.omega,0,name+' head-on impact cannot spin')
  const exiting=carAt({z:sign*(end-.013),vz:sign*3,vx:-2})
  assert.equal(bankContact(exiting,hull,wall),0,name+' moving away')
  assert.deepEqual(exiting,carAt({z:sign*end,vz:sign*3,vx:-2}),name+' no second impulse')

  // Angular impulse about the centre of mass equals r_z J_x - r_x J_z.
  // At a bumper the normal force passes through the centre of mass. Only
  // friction at the surface of the bumper contributes to the yaw impulse.
  for(const vx of [-.5,.5]){
   const glancing=carAt({z:sign*(end-.015),vz:-sign*4,vx})
   const before=energy(glancing,hull),rz=hull.offset-sign*end
   close(bankContact(glancing,hull,wall),4,name+' glancing normal speed')
   const dv=glancing.vx-vx
   assert(dv*vx<0&&abs(dv)<=abs(vx),name+' friction opposes sliding')
   assert(glancing.omega*vx*sign>0,name+' yaw direction')
   close(hull.turn*glancing.omega,rz*dv,name+' torque at bumper')
   close(glancing.vx+rz*glancing.omega,0,name+' low slip reaches rolling contact')
   assert(energy(glancing,hull)<before,name+' glancing energy')
  }

  // Spin alone can push a corner into a bank. Only that end touches.
  const yaw=sign*.62,omega=.7*sign
  const centre=sign*(end-hull.w)
  const corner=carAt({yaw,omega,x:hull.w+sin(yaw)*centre-.01})
  const rx=-sin(yaw)*(centre-hull.offset)-hull.w,rz=-cos(yaw)*(centre-hull.offset)
  close(bankContact(corner,hull,sideWall),-omega*rz,name+' rotating contact speed')
  assert(corner.vx>0&&abs(corner.omega)<abs(omega),name+' spins away')
  close(hull.turn*(corner.omega-omega),rz*corner.vx-rx*corner.vz,name+' net corner torque')
 }
 // A purely sideways slide hits the whole flat side at once. There is
 // no preferred end and no source of tangential velocity or yaw.
 const side=carAt({x:hull.w-.2,vx:-2})
 close(bankContact(side,hull,sideWall),2,id+' side impact')
 close(side.x,hull.w,id+' lateral position')
 assert(side.vx>=0&&side.vx<2,id+' side rebound')
 close(side.omega,0,id+' simultaneous contact at both ends')
 close(side.vz,0,id+' no longitudinal kick')
 // A graze on the left has the opposite moment to one on the right.
 // Even at high road speed the drag is bounded by the sideways impact.
 for(const sign of [-1,1]){
  const skim=carAt({x:sign*(hull.w-.02),vx:-sign*.3,vz:-18})
  const before=energy(skim,hull)
  close(bankContact(skim,hull,{inside:x=>sign*x}),.3,id+' grazing side speed')
  const drag=skim.vz+18
  assert(drag>0&&drag<abs(skim.vx+sign*.3),id+' bounded side drag')
  close(hull.turn*skim.omega,sign*hull.w*drag,id+' friction torque about the centre')
  assert(energy(skim,hull)<before,id+' grazing contact dissipates energy')
 }
}

// Sweep oblique impacts at different speeds, including spinning away.
// The translational and rotational contributions must be counted together.
let seed=3411
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let impacts=0
for(const [id,hull] of cases)for(let i=0;i<96;i++){
 const yaw=rand()*2*PI,axis=cos(yaw)
 const extent=hull.w+Math.max(axis*(hull.nose-hull.w),axis*(hull.w-hull.tail))
 const c=carAt({yaw,z:extent-.28*rand(),vx:42*rand()-21,vz:16-52*rand(),omega:5*rand()-2.5})
 const before=energy(c,hull)
 const speed=bankContact(c,hull,northWall)
 if(speed>0)impacts++
 assert(speed>=0&&Number.isFinite(speed),id+' invalid impact speed')
 close(c.z,extent,id+' entire footprint outside bank')
 assert(energy(c,hull)<=before+1e-7,id+' impact added kinetic energy')
}
assert(impacts>cases.length*48)
console.log('PASS bumper reach, impulse and energy for',cases.length,'forms and',impacts,'bank impacts')

// A partial tick must survive until it is complete and must be cleared on reset.
{
 const clock=drivingClock()
 let calls=0
 const tick=dt=>{assert.equal(dt,1/120);calls++}
 assert.equal(clock.advance(0,tick),0)
 assert.equal(clock.advance(1/240,tick),0)
 assert.equal(clock.advance(1/240,tick),1/120)
 assert.equal(clock.advance(1/30,tick),4/120)
 assert.equal(calls,5)
 assert.equal(clock.advance(1/180,tick),0)
 clock.reset()
 assert.equal(clock.advance(1/240,tick),0)
 assert.equal(calls,5)
}

// Replay the same timed steering and braking inputs. A trace of every
// integrated state catches both lost ticks and any frame-dependent dt.
function replay(frames){
 const clock=drivingClock(),body=winterModels[2026],chassis=new Chassis(2026,body)
 chassis.reset(2)
 const hull=formOf(2026,body,chassis),trace=[]
 const car=carAt({x:0,z:9,vz:-11})
 const surface=(x,z)=>x<.3?.5:-.08
 let hits=0,elapsed=0
 function step(dt){
  assert.equal(dt,1/120)
  const i=trace.length,{x,z,yaw,vx,vz}=car
  const s=sin(yaw),c=cos(yaw),u=-vx*s-vz*c,v=vx*c-vz*s
  chassis.rack(dt,i<90?.44:-.36,false,true,u)
  chassis.step(dt,u,v,x,z,s,c,surface,i<160?.63:0,0,2,i>215?.52:0,false,false,0)
  car.vx+=dt*(-s*chassis.ax+c*chassis.ay)
  car.vz+=dt*(-c*chassis.ax-s*chassis.ay)
  car.omega=chassis.omega
  car.yaw+=car.omega*dt
  car.x+=car.vx*dt+hull.offset*(sin(car.yaw)-s)
  car.z+=car.vz*dt+hull.offset*(cos(car.yaw)-c)
  const hit=bankContact(car,hull,northWall)
  if(hit>0)hits++
  chassis.omega=car.omega
  const state=[...Object.values(car),chassis.steer,chassis.rpm,hit]
  assert(state.every(Number.isFinite))
  trace.push(state)
 }
 for(const dt of frames){
  const before=trace.length,advanced=clock.advance(dt,step)
  assert.equal(advanced,(trace.length-before)/120)
  elapsed+=advanced
 }
 assert.equal(trace.length,360)
 close(elapsed,3,'elapsed simulated time')
 assert(hits>0)
 return trace
}
const fixed=hz=>Array(3*hz).fill(1/hz)
const reference=replay(fixed(120))
for(const hz of [30,60,75,90,144,240])assert.deepEqual(replay(fixed(hz)),reference,hz+' fps')
const uneven=Array.from({length:30},()=>[0,.005,.009,.014,.032,.04]).flat()
assert.deepEqual(replay(uneven),reference,'jitter including frames shorter than a physics tick')
console.log('PASS 120 Hz physics and collision replay at 30, 60, 75, 90, 120, 144, 240 fps and uneven cadence')
