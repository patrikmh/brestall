import assert from 'node:assert/strict'
import {Engine,pedestrianLevel} from '../dist/engine.js'
import {Motor} from '../dist/motor.js'
import {winterOrder} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'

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
console.log('PASS winter engine spectra, intake response, cabin filters, EV traction, regen and pedestrian sound')
