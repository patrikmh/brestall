import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Motor,loopFor} from '../dist/motor.js'
import {Engine} from '../dist/engine.js'
import {engines,voice as voicing} from '../dist/voices.js'
import {specification,trimsOf,charged,DIESEL} from '../dist/specifications.js'
import {readBank} from '../dist/redblock.js'
import {surroundings} from '../dist/road-audio.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs,models} from '../dist/classics.js'
import {Chassis} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'

import {nineties} from '../dist/nineties.js'
const variants={...later,...classicSpecs,...nineties}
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
// Isolate the body wake by subtracting the same seeded road mix for a
// sedan and estate. Wheelspin changes the tyres, not the passing air.
function road(model,kmh,spin=0,extra={},bank=null){
 const m=new Motor(rate,bank)
 m.set({model,speed:kmh/3.6,spin,...extra})
 const mix=new Float32Array(14400)
 for(let i=0;i<mix.length;i++){
  m.road.step(m.controls,m.rand(),m.rand(),m.rand(),m.rand(),bank)
  mix[i]=(m.road.l+m.road.r)*.5
 }
 return mix
}
const wakeAt=(kmh,spin=0)=>diff(road(745,kmh,spin),road(744,kmh,spin))
const slow=wakeAt(20),cruise=wakeAt(40),fast=wakeAt(60)
assert.equal(wakeAt(0,9),0)
assert(slow>.0005&&cruise>slow&&fast>cruise&&fast<.008,[slow,cruise,fast])
assert(Math.abs(cruise-wakeAt(40,9))<1e-7)
assert(diff(road(244,40),road(744,40))>.0005)
assert(diff(road(544,40),road(144,40))>.0005)
// A phone gives next to nothing below 320 Hz. The speed has to be heard above
// that, over an engine that holds the same revs, and well before 40 km/h.
{
 const heard=(kmh,d)=>{
  const m=new Motor(rate,samples);m.set({speed:kmh/3.6,grip:1,...d})
  let low=0,sum=0;const k=1-Math.exp(-2*Math.PI*320/rate),mix=render(m,1)[0]
  for(let i=0;i<mix.length;i++){low+=k*(mix[i]-low);if(i>rate*.4)sum+=(mix[i]-low)**2}
  return 10*Math.log10(sum/(mix.length-rate*.4))
 }
 const easy={rpm:2100,throttle:.4},sideways={rpm:3500,throttle:1,spin:5,slide:.7,slip:.6}
 assert(heard(20,easy)>heard(0,easy)+1.2&&heard(40,easy)>heard(0,easy)+5,'speed on a straight')
 assert(heard(40,sideways)>heard(10,sideways)+1.8,'speed in a slide')
}
// At rest the only movement comes from excess driven tyre speed. Keep
// front surface, engine and weather fixed when comparing rear patches.
for(const bank of [null,samples]){
 const scrub=(spin,d={})=>road(745,0,spin,d,bank)
 const ice=scrub(8,{driveGripL:0,driveGripR:0})
 const snow=scrub(8,{driveGripL:1,driveGripR:1})
 const brightness=a=>power(a.subarray(1).map((x,i)=>x-a[i]))/power(a)
 assert(brightness(ice)>1.5*brightness(snow))
 assert(power(scrub(8))>2*power(scrub(4)))
 assert(power(scrub(4))>10*power(scrub(0)))
 assert(power(scrub(8,{hand:true,fwd:true}))>power(scrub(0,{hand:true,fwd:true})))
 for(const lock of [{hand:true},{brake:true}])assert.deepEqual(scrub(8,lock),scrub(0,lock))
}
for(const stop of [{hand:true},{brake:true},{shifting:true},{gear:2},{resume:true},{}]){
 const m=new Motor(rate,samples)
 m.set({speed:9,slip:.81,slide:1,throttle:1,rpm:4200})
 render(m,.025)
 assert.equal(m.road.left.drive,0,'no wheelspin layer on lateral slip')
 m.set({spin:8})
 render(m,.032)
 assert(m.road.left.drive>.7)
 m.set({spin:0,...stop})
 assert.equal(m.road.catch>0,!Object.keys(stop).length)
 render(m,.12)
 assert(m.road.left.drive<.001)
 const tail=m.road.catch
 m.set({spin:0})
 assert.equal(m.road.catch,tail,'no double catch')
}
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

// Fixed ground speed and pedal. Only the driven wheels cross the ice.
// Check the actual wheel and crank velocities, plus the audio follower.
let drives=0
for(const model of models)for(const trim of trimsOf(model)){
 drives++
 const c=new Chassis(model,variants[model]),unit=new Driveline(model)
 // The diesel would change up at the speed that suits the others.
 const m=new Motor(rate,samples),gas=.46,dt=1/120,going=trim===DIESEL?6:8
 const history=[]
 for(let i=0;i<3;i++){
  // Let the torque converter and charge settle before comparing both snowy patches.
  for(let j=0;j<240;j++){
   const k=unit.step(dt,true,false,c.rpm,gas,trim)
   c.rack(dt,0,false,false,going)
   c.step(dt,going,0,0,0,0,1,(_x,z)=>(c.fwd?z<0:z>0)&&i===1?0:1,gas,k,trim,false,false,false,0)
   if(j%2===1){
    m.set({model,trim,throttle:gas,speed:going,rpm:c.rpm,boost:unit.spool,spin:c.spin})
    m.write(new Float32Array(800))
   }
  }
  assert(Math.abs(c.rpm-m.engine.rpm)<18)
  assert(Math.abs(c.contacts[c.fwd?0:1].velocity-going-c.spin)<1e-5)
  assert.equal(c.contacts[c.fwd?1:0].velocity,going)
  history.push(c.rpm)
 }
 assert(history[1]>history[0]+700,[model,trim,history])
 assert(Math.abs(history[0]-history[2])<115,[model,trim,history])
}
// The engine alone, at a held speed, without the road and the yard around it.
function engine(model,trim,rpm,throttle,secs=1.4,bank=null){
 const e=new Engine(rate),s={model,trim,rpm,rpmLimit:specification(model,trim).engine.limit,throttle,boost:charged(trim)?throttle:0,gear:1,speed:0}
 let seed=1;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648}
 e.update(s,s,true);for(let i=0;i<rate*.6;i++)e.step(s,rand(),rand(),bank)
 return Float32Array.from({length:rate*secs},()=>e.step(s,rand(),rand(),bank))
}
// How strong one frequency is, looked at through a smooth window.
function tone(a,hz){
 let re=0,im=0;const n=a.length,w=2*Math.PI*hz/rate
 for(let i=0;i<n;i++){const h=(.5-.5*Math.cos(2*Math.PI*i/n))*a[i];re+=h*Math.cos(w*i);im+=h*Math.sin(w*i)}
 return Math.hypot(re,im)/n*4
}
// Every cylinder is heard, in the order of the real engine: two bursts a turn
// from a four, two and a half from a five and three from a six.
const cylinders={544:4,144:4,145:4,244:4,245:4,744:4,745:4,940:4,945:4,850:5,855:5}
for(const model of models)for(const trim of trimsOf(model)){
 const code=specification(model,trim).engine.code,n=trim===DIESEL?6:cylinders[model],e=engines[code],id=model+' '+code
 assert.equal(e.order.length,n);assert.deepEqual([...e.order].sort(),Array.from({length:n},(_,i)=>i+1),id);assert.equal(e.branch.length,n)
 assert(Math.abs(voicing(model,trim).litre*1000-{B18A:1778,B20A:1986,B230F:2316,B230FB:2316,B230FT:2316,B5254F:2435,B5234T:2319,D24:2383}[code])<4,id)
 const a=engine(model,trim,3000,1),orders=[1,1.5,2,2.5,3,3.5].map(o=>[o,tone(a,o*50)]).sort((p,q)=>q[1]-p[1])
 assert.equal(orders[0][0],n/2,id+' '+orders.map(o=>o[0]+': '+o[1].toFixed(3)))
 assert(orders[0][1]>1.35*orders[1][1],id)
}
// Nobody has to look to know which car it is. The spectrum in third octaves,
// without its level, differs between all the engines and hardly at all between
// a saloon and an estate with the same one.
const thirds=Array.from({length:22},(_,i)=>63*2**(i/3))
function spectrum(a){
 const n=8192,sums=new Float64Array(thirds.length)
 for(let at=0;at+n<=a.length;at+=n)thirds.forEach((hz,k)=>{
  // A pair of filters over the band is enough here, and quicker than a transform.
  const w=2*Math.PI*hz/rate,q=4.3,s=Math.sin(w)/(2*q),b=s/(1+s),c=2*Math.cos(w)/(1+s),d=(s-1)/(1+s);let x1=0,x2=0,y1=0,y2=0,sum=0
  for(let i=at;i<at+n;i++){const x=a[i],y=b*(x-x2)+c*y1+d*y2;x2=x1;x1=x;y2=y1;y1=y;sum+=y*y}
  sums[k]+=sum
 })
 const db=[...sums].map(v=>10*Math.log10(v+1e-12)),mean=db.reduce((p,q)=>p+q)/db.length;return db.map(v=>v-mean)
}
const heard=(model,trim=0)=>[[specification(model,trim).engine.idle,0],[2100,.4],[3000,1],[4600,1]].flatMap(([rpm,gas])=>spectrum(engine(model,trim,rpm,gas,.6,samples)))
const voices=[[544,0],[144,0],[244,0],[244,DIESEL],[744,0],[940,0],[850,0]].map(([m,t])=>[m+(t?' diesel':''),heard(m,t)]),apart=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length
let nearest=[99]
for(const [i,[one,a]] of voices.entries())for(const [other,b] of voices.slice(0,i)){const d=apart(a,b);if(d<nearest[0])nearest=[d,other,one];assert(d>1.2,`${other} and ${one} are only ${d.toFixed(2)} dB apart`)}
for(const [sedan,estate] of [[144,145],[244,245],[744,745],[940,945],[850,855]]){const d=apart(heard(sedan),heard(estate));assert(d>.2&&d<1.4,sedan+' '+estate+' '+d.toFixed(2))}
// A cold diesel knocks. It is by far the loudest at idle, most of all in the
// range that a phone can play, and it has neither a whistle nor a valve.
{
 const high=a=>{let low=0,sum=0;const k=1-Math.exp(-2*Math.PI*700/rate);for(const x of a){low+=k*(x-low);sum+=(x-low)**2}return 10*Math.log10(sum/a.length)}
 for(const model of [244,245]){const gain=high(engine(model,DIESEL,750,0))-high(engine(model,0,830,0));assert(gain>8,'knock '+gain.toFixed(1)+' dB')}
 const m=new Motor(rate,samples),d={model:244,trim:DIESEL,rpm:750};m.set({...d,ignition:true});const cold=high(render(m,2.6)[0].slice(2*rate))
 render(m,24);assert(cold>high(render(m,.6)[0])+1,'it gets quieter as it warms up')
 m.set({...d,rpm:4400,throttle:1,boost:0});render(m,.5);m.set({...d,rpm:4300,throttle:0});assert(m.engine.vent===0&&m.engine.turbo===0)
}
// The idle of a petrol engine is a steady sound, without a tick for each stroke.
for(const model of models){const a=engine(model,0,specification(model).engine.idle,0),p=power(a);assert(a.reduce((s,x)=>s+x**4,0)/a.length/p/p<9,'idle '+model)}
// What plays until the first samples are ready is of the right kind.
for(const model of models)for(const trim of trimsOf(model)){
 const b=readFileSync(new URL('../dist/art/'+loopFor(model,trim)+'.wav',import.meta.url));assert.equal(b.length,96044);assert.equal(b.readUInt32LE(24),24000)
}
assert.deepEqual([[544,0],[745,0],[745,1],[745,2],[850,1],[245,DIESEL]].map(a=>loopFor(...a)),['stotstang','motor','turbo','busbygge','femman','diesel'])
// Six short chimes for the challenges, each heard over full throttle and gone
// again within three seconds.
for(const chime of [1,2,3,4,5,6]){
 const plain=new Motor(rate,samples),bell=new Motor(rate,samples),d={rpm:3600,throttle:1,speed:9,spin:5}
 plain.set(d);bell.set({...d,chime});const [a]=render(plain,3),[b]=render(bell,3)
 const strength=(from,to)=>diff(a.slice(from*rate,to*rate),b.slice(from*rate,to*rate))
 assert(strength(0,.2)>.02,'chime '+chime+' '+strength(0,.2));assert(strength(2.8,3)<1e-9);assert.equal(bell.notes.length,0)
 bell.set({throttle:.5});assert.equal(bell.notes.length,0)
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
console.log(`PASS ${voices.length} engines with a sound of their own, ${nearest[1]} and ${nearest[2]} are the closest with ${nearest[0].toFixed(1)} dB per third octave`)
console.log('PASS',drives,'drivetrains on split grip, turbo lift, stereo, weather, PCM transients and fallback')
