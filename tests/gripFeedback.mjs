import assert from 'node:assert/strict'
import {Motor} from '../dist/motor.js'
import {surroundings} from '../dist/road-audio.js'
import {real,samples} from './tapes.mjs'

// A real underlying wheel patch per side, with the same mix as the game.
const wheel=grip=>({grip,foot:grip,driveForce:-grip})
const wheels=Array.from({length:4},()=>({powder:0,bank:0}))
const scene=(extra={})=>surroundings({contacts:[wheel(1),wheel(0),wheel(0),wheel(1)],
  shift:0,spin:0,slide:0,omega:0,fwd:false,tyre:'studded',...extra},wheels,0,20,0)
assert.equal(scene().driveGripL,0)
assert.equal(scene({fwd:true}).driveGripL,1)
const awd=scene({awd:true,frontDrive:.39,regen:.45})
assert.equal(awd.driveGripL,.39)
assert.equal(awd.frontRecovery,.5)
assert.equal(scene().frontRecovery,0)

// Keep the exact same wheel speed and noise in both passes. In one,
// enter the spin under power. In the other, let the axle coast without applying power.
// Only the onset and recovery of the tyre patch should differ.
const rms=a=>Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)
function pass(rate,banks,tyre,spin=1.35,slide=0,underPower=true){
 const m=new Motor(rate,banks)
 m.set({...scene({tyre}),speed:10,rpm:2600,throttle:.28})
 const play=(ms,data)=>{
  m.set(data)
  const l=new Float32Array(Math.round(rate*.001*ms)),r=new Float32Array(l.length)
  for(let i=0;i<l.length;i++){
   m.road.step(m.controls,m.rand(),m.rand(),m.rand(),m.rand())
   l[i]=m.road.l;r[i]=m.road.r
  }
  return [l,r]
 }
 play(520,{})
 const first=play(45,{spin,slide,throttle:underPower?.28:0})
 play(305,{spin})
 const held=play(40,{spin})
 const bite=play(60,{spin:.24,throttle:0})
 play(400,{spin:0})
 const coast=play(40,{spin:0})
 return {first,held,bite,coast}
}
const difference=(a,b)=>a.map((x,i)=>x-b[i])
for(const rate of [24000,44100,48000])for(const banks of [[],real.length?real:samples]){
 const a=pass(rate,banks,'ice'),b=pass(rate,banks,'ice',1.35,0,false)
 const soft=pass(rate,banks,'friction'),sideways=pass(rate,banks,'ice',1.35,.8)
 const strong=pass(rate,banks,'ice',7)
 const control=(spin,slide)=>pass(rate,banks,'ice',spin,slide,false)
 const high=control(7,0),broad=control(1.35,.8)
 for(const i of [0,1]){
  const delta=part=>rms(difference(a[part][i],b[part][i]))
  assert(delta('first')>.008&&delta('first')<.08)
  assert(delta('held')<.00001)
  assert(delta('bite')>.002&&delta('bite')<.035)
  assert(delta('coast')<.00001)
  assert(rms(difference(strong.bite[i],high.bite[i]))>2*delta('bite'))
  assert(rms(difference(sideways.bite[i],broad.bite[i]))<.75*delta('bite'))
 }
 // Isolate breakaway from the continuous stud ticks on both axles.
 // Only the left driven contact is on ice in this test.
 const quiet=pass(rate,banks,'friction',1.35,0,false)
 const onset=i=>rms(difference(difference(a.first[i],b.first[i]),difference(soft.first[i],quiet.first[i])))
 const l=onset(0),r=onset(1)
 assert(l>.002&&l>2*r)
 if(rate===48000)console.log(banks.length?'recorded':'dry','onset and regrip RMS',
  ...['first','bite'].map(part=>rms(difference(a[part][0],b[part][0])).toFixed(4)))
}
// Gear and control events must not masquerade as grip recovery.
for(const cancel of [{shifting:true},{gear:2},{gear:-1},{hand:true},{brake:true},{resume:true},{session:4}]){
 const m=new Motor(48000)
 m.set({speed:9,spin:0,throttle:.26})
 m.set({spin:1.55})
 assert(m.road.peel>0)
 m.set({spin:.2,...cancel})
 assert.equal(m.road.catch,0)
 assert.equal(m.road.peel,0)
}
const m=new Motor(48000)
m.set({speed:9,throttle:.2,slip:.7,slide:.95,spin:0})
assert.equal(m.road.peel,0)
m.set({spin:1.35})
m.write(new Float32Array(4800))
const tail=m.road.peel
for(const spin of [.68,.82,.59,1.12,.61,1.25])m.set({spin})
assert.equal(m.road.peel,tail)
assert.equal(m.road.catch,0)
m.set({spin:0})
assert(m.road.catch>0)
m.set({spin:1.3})
assert.equal(m.road.peel,1)
console.log('PASS partial wheelspin on mixed grip, finite transient, rearm and cancellation')

// A sustained slide must still reveal tyre choice after the release
// transient has passed. Keep the two channels matched on equal grip.
for(const banks of [[],real.length?real:samples]){
 const rate=48000,unit=new Motor(rate,banks)
 const listen=(m,data)=>{
  m.set({speed:13,spin:5,grip:.12,throttle:.49,lakeL:1,lakeR:1,...data})
  const frames=new Float32Array(rate/4)
  for(let i=-rate/4;i<frames.length;i++){
   m.road.step(m.controls,m.rand(),m.rand(),m.rand(),m.rand())
   if(i>=0)frames[i]=m.road.l
  }
  return frames
 }
 const heard=tyre=>listen(new Motor(rate,banks),{tyre})
 const soft=heard('friction'),studs=heard('studded'),ice=heard('ice')
 assert(rms(difference(studs,soft))>.001)
 assert(rms(difference(ice,studs))>.0005)
 const {left,right}=unit.road
 for(const sign of [1,-1,0]){
  listen(unit,{driveGripL:.5-.4*sign,driveGripR:.5+.4*sign})
  assert(Math.abs(left.bias-sign)<.001&&Math.abs(right.bias+sign)<.001)
  if(banks.length&&sign){
   const sum=t=>t.gain[5]+t.gain[6]
   assert(sign===1?sum(left)>1.6*sum(right):sum(right)>1.6*sum(left))
  }
 }
}
console.log('PASS sustained spin, tyre tone and transfer of drive noise')
