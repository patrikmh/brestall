import assert from 'node:assert/strict'
import {Engine,pedestrianLevel} from '../dist/engine.js'
import {Motor} from '../dist/motor.js'
import {winterOrder} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'
import {samples,real} from './tapes.mjs'

// Listen directly to the engine bus. Road noise cannot mask a broken motor.
function render(data){
 const rate=24000,e=new Engine(rate)
 const s={model:2026,rpm:0,gear:1,throttle:0,speed:0,regen:0,boost:0,trim:0,...data}
 e.update(s,s,true)
 let seed=5,sum=0,delta=0,last=0
 const noise=()=>(seed=(Math.imul(seed,1664525)+1013904223)|0)/2147483648
 for(let i=0;i<rate/2;i++){
  const out=e.step(s,noise(),noise())
  if(i>=rate/4){sum+=out*out;delta+=(last-out)**2}
  last=out
 }
 assert(Number.isFinite(sum))
 return {rms:Math.sqrt(sum/(rate/4)),brightness:Math.sqrt(delta/sum),e}
}
assert.equal(render({}).rms,0)
const warning=render({speed:3}).rms
assert(warning>.01&&render({speed:3,inside:1}).rms<.3*warning)
assert(render({gear:-1}).rms>warning)
assert(pedestrianLevel(8,false)>pedestrianLevel(9.2,false))
assert.equal(render({speed:10}).rms,0)
const coast=render({speed:14,rpm:3400}).rms
assert(render({speed:14,rpm:3400,regen:.8}).rms>coast*1.6)
assert(render({speed:14,rpm:3400,throttle:1}).rms>coast*2)
const motor=new Motor(48000),panes=new Set(),spectra=new Set()
for(const model of winterOrder){
 motor.set({model,trim:0})
 panes.add(motor.pane)
 if(model===2026)continue
 for(const trim of trimsOf(model)){
  const s={model,trim,rpm:4400,throttle:.95,boost:trim?.65:0}
  const high=render(s),low=render({...s,rpm:1800,throttle:.25})
  assert(high.rms>.01&&low.rms>.001)
  assert(high.e.runner>low.e.runner&&high.e.throat>low.e.throat)
  if(trim===0)spectra.add(high.brightness.toFixed(5))
 }
}
assert.equal(spectra.size,8)
assert.equal(panes.size,9)
motor.set({model:2026,regen:.6})
motor.set({hand:true,pop:1})
assert(motor.controls.brake&&!motor.controls.hand&&!motor.controls.pop&&!motor.road.news.pull)
motor.set({model:745})
assert.equal(motor.controls.regen,0)
assert.equal(motor.cabinGain,1)
// ---- With the recordings in place.
const rate=48000,banks=real.length?real:samples,volt=banks.find(b=>b.name==='elbil'),rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
function drive(data,secs=1,only='engine'){
 const m=new Motor(rate,banks),l=new Float32Array(rate/20),r=new Float32Array(rate/20),out=[]
 if(only==='engine')m.road.step=()=>{m.road.l=m.road.r=0};else if(only==='road')m.engine.step=()=>0
 for(let i=0;i<secs*20+10;i++){m.set({gear:1,throttle:0,speed:0,rpm:0,...data});m.write(l,r);if(i>=10)out.push(...l)}
 return {m,out,rms:rms(out)}
}
{
 // The electric car hums while it creeps, in another way when it backs, and
 // the warning is gone at road speed. Parked, only the heat pump is heard.
 const ev={model:2026,trim:0},still=drive(ev),creep=drive({...ev,speed:2,rpm:300,throttle:.1}),back=drive({...ev,speed:2,rpm:300,gear:-1,throttle:.1}),fast=drive({...ev,speed:14,rpm:2100,throttle:1})
 assert(still.rms>.003&&still.rms<creep.rms&&creep.rms<back.rms,[still.rms,creep.rms,back.rms].join())
 assert(fast.m.engine.warning<.001&&fast.m.engine.fan<.01&&fast.rms>creep.rms*.8)
 // It has no starter, but says that it is ready, and has ticks of its own.
 const played=data=>{const m=new Motor(rate,banks);m.set({model:2026,...data[0]});m.write(new Float32Array(480));m.shots.clear();m.set({model:2026,...data[1]});return m.shots.list.map(v=>v.data)}
 assert.deepEqual(played([{},{ignition:true}]),[volt.data]);assert.deepEqual(played([{},{flash:1}]),[volt.data])
 assert(played([{model:745},{model:745,flash:1}]).every(d=>d!==volt.data))
 // Without the file it is as it always was.
 const bare=new Motor(rate);bare.set({model:2026,ignition:true});assert(!bare.engine.start.on&&!bare.shots.busy)
}
{
 // The anti-lock valves work some ten times a second, only while they are
 // needed. A wheel that locks on an older car scrapes along instead.
 const stop={model:940,speed:11,brake:true,gripL:.2,gripR:.2,rpm:900},calm=drive(stop,2,'road'),abs=drive({...stop,abs:.8},2,'road'),lock=drive({...stop,model:244,lockL:1,lockR:1},2,'road'),free=drive({...stop,model:244},2,'road')
 assert(abs.m.road.held>.9&&calm.m.road.held===0&&abs.rms>1.05*calm.rms);assert(lock.rms>1.25*free.rms)
 const only=abs.out.map((v,i)=>v-calm.out[i]);let env=0,beats=0,up=false;for(const v of only){env+=.004*(Math.abs(v)-env);if(!up&&env>.02){up=true;beats++}else if(env<.008)up=false}
 assert(beats>14&&beats<28,beats+' beats in two seconds')
 assert.equal(drive({...stop,abs:.8,speed:.3},1,'road').m.road.holding,0)
}
{
 // A new car is as loud with its recording as without, also the V6 at full
 // throttle, where the two did not add up at first.
 for(const model of winterOrder)if(model!==2026)for(const trim of [0,2])for(const rpm of [2400,4200,5700]){
  const loud=on=>{const m=new Motor(rate,on?banks:[]),e=m.engine;m.set({model,trim,rpm,throttle:1,gear:2,speed:12});let s=0;for(let i=0;i<rate*1.6;i++){const y=e.step(m.controls,m.rand(),m.rand());if(i>rate*.8)s+=y*y}return 10*Math.log10(s)}
  const off=loud(true)-loud(false);assert(Math.abs(off)<1,`${model} ${trim} at ${rpm}: ${off.toFixed(1)} dB`)
 }
}
console.log('PASS winter engine spectra, intake response, cabin filters, EV traction, regen and pedestrian sound, recorded engines, heat pump and ABS')
