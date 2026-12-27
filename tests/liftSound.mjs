import assert from 'node:assert/strict'
import {Engine} from '../dist/engine.js'
import {Motor} from '../dist/motor.js'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {winterModels} from '../dist/winterModels.js'
import {surroundings} from '../dist/road-audio.js'
import {samples} from './tapes.mjs'

const rate=24000,wheels=Array.from({length:4},()=>({bank:0,powder:0}))
const scene=c=>surroundings(c,wheels,0,20,0)
const initial={model:745,gear:2,trim:2,rpm:4100,throttle:.9,boost:.83,speed:14}
function run(hz,start=initial){
 const engine=new Engine(rate)
 let prev=start
 engine.update(start,start,true)
 const frame=patch=>{
  const s={...prev,...patch}
  engine.update(s,prev,false)
  prev=s
  for(let i=0;i<rate/hz;i++)assert(Number.isFinite(engine.step(s,.2,-.25)))
  return engine
 }
 for(let i=0;i<hz/2;i++)frame({})
 return frame
}
for(const hz of [15,30,60,120]){
 for(const level of [.43,.52]){
  const frame=run(hz,{...initial,throttle:level})
  for(let i=0;i<hz;i++){
   const e=frame({throttle:level+(i%2?.01:-.01)})
   assert.equal(e.lifted+e.blew,0)
  }
 }
 const slow=run(hz)
 for(let i=1;i<=hz;i++)assert.equal(slow({throttle:.9*(1-i/hz)}).vent,0)
 const fast=run(hz)
 let lifts=0,dumps=0
 for(let i=0;i<hz;i++){
  const e=fast({throttle:Math.max(0,.9-12*(i+1)/hz),boost:0})
  if(e.lifted)lifts++
  if(e.blew)dumps++
 }
 assert.deepEqual([lifts,dumps],[1,1])
 const coast=fast({})
 assert(coast.drag>.98&&coast.shift===0)
 for(let i=0;i<hz/3;i++)fast({throttle:.7})
 assert(coast.drag<.01)
 const shift=run(hz)({gear:3,shiftLeft:.15,shifting:true,throttle:0})
 assert(shift.shift>.1&&shift.blew+shift.lifted===0)
 const quiet=run(hz)({throttle:.03,resume:true})
 assert.equal(quiet.blew+quiet.bite+quiet.lifted,0)
}
// A loaded sample bank cannot fire exhaust shots from a hand wobbling
// around the old 43% threshold. Check the real mixer call site.
const m=new Motor(rate,samples)
const shots=[],play=m.shots.play.bind(m.shots)
m.shots.play=(bank,name,...rest)=>{shots.push(name);return play(bank,name,...rest)}
m.set({...initial,throttle:.42})
for(let i=0;i<60;i++){
 m.set({throttle:i%2?.44:.42})
 m.write(new Float32Array(rate/60))
}
assert(!shots.includes('bangs')&&!shots.includes('bang'))
m.set({pop:1})
assert.equal(shots.filter(name=>name==='bang').length,1)

// Actual front braking forces tell the AWD audio how much is being
// recuperated at the front. During light positive pedal recovery can
// already dominate. Under friction braking alone, neither axle sings.
for(const trim of [0,1,2]){
 const c=new Chassis(2026,winterModels[2026])
 c.reset(trim)
 const e=new Engine(rate)
 let old
 const drive=(pedal,brake=0)=>{
  for(let n=0;n<40;n++){
   c.rack(1/120,0,false,true,14)
   c.step(1/120,14,0,0,0,0,1,()=>.65,pedal,0,trim,brake,false,false,0)
   const s={...scene(c),model:2026,trim,gear:1,speed:14,throttle:pedal*(1-c.tc),
    rpm:c.rpm,frontRPM:c.frontRPM,frontDrive:c.frontDrive,regen:c.regen}
   e.update(s,old??s,!old);old=s
   for(let i=0;i<rate/120;i++)assert(Number.isFinite(e.step(s,.1,-.2)))
  }
 }
 drive(.74)
 assert.equal(e.frontLevel>.001,trim>0)
 drive(0)
 assert(c.regenPower>0&&e.frontLevel<.001)
 assert.equal(e.frontRegen>.1,trim>0)
 assert(Math.abs(e.frontRegen-old.frontRecovery*c.regen)<.01)
 drive(.02)
 assert(c.regenPower>0&&e.driveLoad<.001&&e.brakeLoad>0)
 drive(0,.8)
 assert(e.frontRegen<.001&&e.brakeLoad<.001&&c.regenPower===0)
}
const room=id=>{
 const c=new Chassis(id,variants[id]),mix=new Motor(rate)
 mix.set({...scene(c),model:id,rpm:2450,throttle:.6,speed:12,inside:1})
 const x=new Float32Array(rate/3)
 mix.write(x)
 assert(x.every(Number.isFinite)&&mix.indoors>.8)
 mix.set({inside:0})
 mix.write(x)
 assert(x.every(Number.isFinite)&&mix.indoors<.2)
 return mix.rearDelay
}
assert(room(745)>room(744)*1.20)
console.log('PASS 15–120 Hz lifts, partial throttle, shift, overrun, AWD recovery and cabin modes')
