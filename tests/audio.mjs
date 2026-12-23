import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Motor} from '../dist/motor.js'
import {readBank} from '../dist/redblock.js'
import {surroundings} from '../dist/road-audio.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs,models} from '../dist/classics.js'
import {Chassis} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'

const variants={...later,...classicSpecs}
const raw=readFileSync(new URL('../dist/art/vinter.pcm',import.meta.url))
const samples=readBank(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length))
assert.equal(readBank(new ArrayBuffer(23)),null)
const power=b=>b.reduce((a,x)=>a+x*x,0)/b.length
for(const x of Object.values(samples)){
 assert(power(x)>.01)
 assert(Math.abs(x.at(-1)-x[0])<.08)
}
const rate=48000
function render(m,secs){
 const a=new Float32Array(Math.round(secs*m.rate)),b=new Float32Array(a.length)
 m.write(a,b)
 for(const ch of [a,b])assert(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
 return [a,b]
}
function diff(a,b){
 return Math.sqrt(power(a.map((x,i)=>x-b[i])))
}
// Test the worklet quantum and the longer queue with identical samples.
for(const hz of [44100,48000,96000]){
 const a=new Motor(hz,samples),b=new Motor(hz,samples)
 render(a,.008);render(b,.008)
 const d={trim:2,rpm:5680,boost:.97,throttle:1,speed:14,slip:.71,spin:11,slide:1,plough:.9,storm:1}
 a.set(d);b.set(d)
 const big=render(a,.25),small=big.map(x=>new Float32Array(x.length))
 for(let i=0;i<small[0].length;i+=128)b.write(...small.map(x=>x.subarray(i,i+128)))
 assert.deepEqual(small,big)
 assert(diff(...big)>.012)
}
for(const trim of [0,1,2]){
 const m=new Motor(rate,samples)
 m.set({rpm:4400,throttle:1,trim,boost:1})
 render(m,.52)
 assert.equal(m.engine.turbo>.94,trim!==0)
 m.set({throttle:.21,boost:.09})
 assert.equal(m.engine.vent>.8,trim!==0)
 assert.equal(m.bang,0)
 render(m,.4)
 assert(m.engine.vent<.09)
 m.set({throttle:0,boost:0})
 assert(m.engine.vent<.09)
 m.set({session:1,trim:0,throttle:0,boost:0,rpm:850})
 assert.equal(m.engine.vent,0)
 assert.equal(m.engine.turbo,0)
 const q=new Motor(rate)
 q.set({trim,rpm:1150,throttle:.63,boost:0})
 render(q,.1)
 q.set({throttle:0})
 assert.equal(q.engine.vent,0)
}
// A split surface should be audible in the correct channel.
function drive(d){
 const m=new Motor(rate,samples)
 m.set({speed:9,rpm:1850,throttle:.31,...d})
 return render(m,.4)
}
const [l,r]=drive({}),[sl,sr]=drive({powderL:1,ridgeL:.92})
assert(diff(l,sl)>diff(r,sr)*1.6)
assert(diff(l,drive({grip:0,slip:.7})[0])>.01)
assert(diff(l,drive({roof:1})[0])>.009)
const original=drive({trim:0})[0],turbo=drive({trim:1,boost:.8})[0]
assert(diff(original,turbo)>.022)
assert(diff(turbo,drive({trim:2,boost:.8})[0])>.022)
// Only the selected engine changes. Check for different acoustic
// signatures at equal RPM on the stock, turbo and modified engines.
for(const trim of [0,1,2]){
 const voice=model=>drive({model,trim,throttle:.61,boost:trim?.65:0})[0]
 const b18=voice(544),b20=voice(144)
 assert(diff(b18,b20)>.01)
 assert(diff(b20,voice(244))>.01)
 assert(diff(b20,voice(145))>.002)
}
const c0=new Chassis(745,variants[745])
const w=Array.from({length:4},()=>({powder:0,bank:0}))
const scene=(x,z)=>surroundings(c0,w,x,z,0)
// Under the canopy at Hedvägen, beside it, and round the walls of the shop.
assert.equal(scene(168,63.6).roof,1)
assert.equal(scene(154,63.6).roof,0)
assert(scene(20,-68).wall>scene(20,-51).wall)
assert.equal(scene(20,0).wall,0)
assert.equal(scene(84,-90).wallPan<0,true)

// Fixed ground speed and pedal. Only the REAR wheels cross the ice.
// Check the actual wheel and crank velocities, plus the audio follower.
for(const model of models)for(const trim of [0,1,2]){
 const c=new Chassis(model,variants[model]),unit=new Driveline()
 const m=new Motor(rate,samples),gas=.46,dt=1/120
 const history=[]
 for(let i=0;i<3;i++){
  // Let the torque converter and charge settle before comparing both snowy patches.
  for(let j=0;j<240;j++){
   const k=unit.step(dt,true,false,c.rpm,gas,trim)
   c.rack(dt,0,false,false,8)
   c.step(dt,8,0,0,0,0,1,(_x,z)=>z>0&&i===1?0:1,gas,k,trim,false,false,false,0)
   if(j%2===1){
    m.set({model,trim,throttle:gas,speed:8,rpm:c.rpm,boost:unit.spool,spin:c.spin})
    m.write(new Float32Array(800))
   }
  }
  assert(Math.abs(c.rpm-m.engine.rpm)<18)
  assert(Math.abs(c.contacts[1].velocity-8-c.spin)<1e-5)
  assert.equal(c.contacts[0].velocity,8)
  history.push(c.rpm)
 }
 assert(history[1]>history[0]+700,[model,trim,history])
 assert(Math.abs(history[0]-history[2])<115,[model,trim,history])
}
// An afterfire must be audible and settle back to the dry mix.
for(const rate of [44100,48000]){
 const plain=new Motor(rate),pop=new Motor(rate)
 const len=Math.floor(rate/2),a=new Float32Array(len),b=new Float32Array(len)
 for(const motor of [plain,pop])motor.set({rpm:4300,trim:1,boost:.7,throttle:1})
 pop.set({pop:1});plain.write(a);pop.write(b)
 let diff=0
 for(let i=0;i<len;i++){
  assert(Number.isFinite(b[i])&&Math.abs(b[i])<1)
  diff=Math.max(diff,Math.abs(a[i]-b[i]))
  if(i>=len-300)assert(Math.abs(a[i]-b[i])<.001)
 }
 assert(diff>.3)
}
console.log('PASS',models.length*3,'drivetrains on split grip, turbo lift, stereo, weather, PCM transients and fallback')
