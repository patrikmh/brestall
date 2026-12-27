import assert from 'node:assert/strict'
import {backupWave} from '../dist/motor.js'
import {allModels} from '../dist/classics.js'
import {Engine} from '../dist/engine.js'
import {voice,filling,tapeOf} from '../dist/voices.js'
import {specification,trimsOf} from '../dist/specifications.js'

// Exercise the dry engine bus. The same noise sequence, revs and load
// for every model, with the playback level removed from the comparison.
const rate=24000
function hold(model,trim,extra={},seconds=.32){
 const e=new Engine(rate)
 const s={model,trim,gear:2,throttle:.87,rpm:3000,speed:14,boost:trim===1||trim===2?.75:0,
  frontRPM:3000,frontDrive:.41,regen:0,...extra}
 e.update(s,s,true)
 let seed=5
 const next=()=>(seed=(Math.imul(seed,1664525)+1013904223)|0)/2147483648
 const run=()=>e.step(s,next(),next())
 for(let i=0;i<rate*.25;i++)run()
 const x=Float32Array.from({length:rate*seconds},run)
 assert(x.every(Number.isFinite))
 return {e,s,x}
}
function rms(x){
 let sum=0
 for(const y of x)sum+=y*y
 return Math.sqrt(sum/x.length)
}
function level(x,hz){
 const w=2*Math.PI*hz/rate
 let c=0,s=0
 for(let i=0;i<x.length;i++){
  const y=x[i]*(1-Math.cos(2*Math.PI*i/x.length))
  c+=y*Math.cos(i*w);s+=y*Math.sin(i*w)
 }
 return Math.hypot(c,s)*2/x.length
}
const signatures=[]
for(const model of allModels)for(const trim of trimsOf(model)){
 const {x,e}=hold(model,trim)
 const V=e.voice,id=model+' / '+trim
 const volume=rms(x)
 assert(volume>.009&&volume<1,id+' level '+volume)
 const bands=[75,100,125,150,200,225,250,300,375,400,450,500,600,750,900,1200,1550,2100]
 const shape=bands.map(hz=>20*Math.log10(.003+level(x,hz)/volume))
 for(const [other,b] of signatures){
  const distance=shape.reduce((v,n,i)=>v+Math.abs(n-b[i]),0)/shape.length
  assert(distance>.1,id+' indistinguishable from '+other+' '+distance)
 }
 signatures.push([id,shape])
 if(V.electric)continue
 assert.equal(V.soundProfile.branch.length,V.cylinders)
 assert(Math.abs(V.soundProfile.branch.reduce((x,y)=>x+y,0))<1e-8)
 assert.equal(!!V.turbo,trim===1||trim===2)
 assert.equal(V.code,specification(model,trim).engine.code)
 assert(Math.abs(e.fires-V.cylinders*25)<.02)
}
assert.equal(signatures.length,62)
assert.equal(voice(1089).code,'N9C')
// Three fours of three makes, each woven together with recordings of its own.
assert.equal(new Set([1089,1079,1201,745,144].map(m=>tapeOf(m))).size,5)
for(const model of [1089,1079,1201])assert.equal(tapeOf(model,2),tapeOf(745,2))
const t5=voice(850,1)
assert(filling(t5,3300,1,1)<filling(t5,3300,2,1))
assert(voice(745,1).turbo.release<voice(745,2).turbo.release)
assert(voice(544,1).turbo.hz>voice(1300,1).turbo.hz)
assert(hold(1300,0,{rpm:3400}).e.groupLevel>8*hold(1300,0,{rpm:4700}).e.groupLevel)
// Both sixes fire at 150 Hz, the Cologne has much more alternating-bank energy.
const half=model=>{
 const {x}=hold(model,0)
 return level(x,75)/level(x,150)
}
assert(half(1083)>half(960)*1.5)
const ev=(trim,data)=>hold(2026,trim,data)
for(const trim of [0,1,2]){
 assert.equal(rms(ev(trim,{rpm:0,frontRPM:0,speed:0,throttle:0}).x),0)
 assert.equal(ev(trim,{frontRPM:4000}).e.frontLevel>0,trim!==0)
 assert.equal(ev(trim,{throttle:0,regen:.8}).e.frontLevel,0)
 const {e,s}=ev(trim,{})
 const coast={...s,throttle:0,regen:.84}
 e.update(coast,s,false)
 assert(e.lash>0)
 for(let i=0;i<rate*.3;i++)e.step(coast,0,0)
 assert(e.lash<1e-10)
 e.update({...s,resume:true},coast,false)
 assert.equal(e.lash,0)
}
assert.deepEqual(ev(0,{frontRPM:4200}).x,ev(0,{frontRPM:1900}).x)
assert.notDeepEqual(ev(1,{frontRPM:4200}).x,ev(1,{frontRPM:1900}).x)
console.log('PASS',signatures.length,'engine spectra, branch groups, charge and electric torque reversal')

// Browsers without Web Audio must not play the default four-cylinder
// loop on a six or an EV. The loop seam must be no larger than a
// normal step within the waveform.
const loops=new Set()
for(const model of allModels)for(const trim of trimsOf(model)){
 const wav=backupWave(model,trim),view=new DataView(wav)
 assert.equal(view.getUint32(24,true),16200)
 assert.equal(view.getUint32(40,true),wav.byteLength-44)
 const a=new Int16Array(wav,44)
 let biggest=0
 for(let i=1;i<a.length;i++)biggest=Math.max(biggest,Math.abs(a[i]-a[i-1]))
 assert(biggest>0&&Math.abs(a[0]-a.at(-1))<=biggest,model+' '+trim+' seam')
 loops.add(a.slice(0,40).join(','))
}
assert.equal(loops.size,62)
console.log('PASS 62 HTML audio fallbacks')
