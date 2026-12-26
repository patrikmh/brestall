import assert from 'node:assert/strict'
import {fingers,thumbsticks} from '../dist/thumbsticks.js'

const elements={},captures=new Set()
function get(id){
 const classes=new Set()
 return elements[id]??={
  dataset:{},style:{},classList:{
   add:k=>classes.add(k),remove:k=>classes.delete(k),
   toggle:(k,on)=>on?classes.add(k):classes.delete(k)
  },
  setAttribute(k,v){this[k]=v},
  setPointerCapture:k=>captures.add(k),
  hasPointerCapture:k=>captures.has(k),
  releasePointerCapture:k=>captures.delete(k),
  getBoundingClientRect:()=>id==='hand'?{left:600,top:150,width:60,height:60}:
   {left:id==='steerBase'?20:640,top:200,width:160,height:160}
 }
}
let enabled=false,cancels=0,starts=0
const s=thumbsticks({get,enabled:()=>enabled,begin:()=>starts++,cancel:()=>cancels++})
const send=(name,type,pointerId,clientX,clientY,button=0)=>
 get(name)['onpointer'+type]({type:'pointer'+type,pointerId,clientX,clientY,button})
const left=(...args)=>send('steerZone',...args)
const right=(...args)=>send('driveZone',...args)
const hand=(...args)=>send('hand',...args)
const state=()=>[s.steer,s.pedal,s.hand]
left('down',0,50,280)
enabled=true
right('down',1,720,224,2)
assert.equal(starts,0)
// Mjuk is the default even before settings load. A small motion from
// centre is much gentler than a short, linear stroke in either direction.
const meter=get('pedalMeter'),readout=get('pedalReadout')
for(const [profile,percent] of [22,34,50].entries()){
 if(profile)s.setPedalFeel(profile)
 for(const dir of [1,-1]){
  const slide=px=>right('move',10,720,280-dir*px)
  right('down',10,720,280)
  assert.equal(meter.hidden,false)
  assert.equal(readout.textContent,'0 %')
  slide(25.6)
  const amount=s.pedal
  assert.equal(Math.round(dir*amount*100),percent)
  assert.equal(readout.textContent,(dir>0?'GAS ':'BROMS ')+percent+' %')
  assert.equal(get('driveZone')['aria-valuetext'],readout.textContent)
  slide(26)
  assert.equal(s.pedal,amount,'ignore small tremors while holding a pedal')
  slide(0)
  for(let px=1,last=0;px<=82;px++){
   slide(px)
   const pressure=dir*s.pedal
   assert.ok(pressure>=last&&pressure<=1&&pressure-last<.04,'smooth stroke at '+px)
   last=pressure
  }
  assert.equal(s.pedal,dir)
  slide(72)
  assert.ok(dir*s.pedal>0&&dir*s.pedal<1,'ease off after an overshoot')
  if(profile===0){
   slide(25.6)
   assert.equal(s.pedal,amount,'light pressure is repeatable after full pressure')
  }
  slide(0)
  assert.equal(s.pedal,0)
  right('up',10)
  assert.equal(meter.hidden,true)
 }
}
s.setPedalFeel(0)
// Direct taps across the old cap/arrow boundary must not jump to 65%.
for(const dir of [1,-1]){
 let last=0
 for(let px=0;px<=64;px++){
  right('down',11,720,280-dir*px)
  const pressure=dir*s.pedal
  assert.ok(pressure>=last&&pressure-last<.09,'smooth landing at '+px)
  if(px===33)assert.ok(pressure<.07)
  last=pressure
  right('up',11)
 }
 assert.equal(last,1,'arrow still reaches full pressure')
}
right('down',12,720,280)
right('move',12,720,305.6)
s.draw(0,-.22,true,false)
assert.equal(readout.textContent,'BACK 22 %')
right('move',12,630,180)
assert.ok(meter.hidden&&s.hand)
right('move',12,720,280)
assert.ok(!meter.hidden&&!s.hand)
right('cancel',12)
assert.ok(meter.hidden&&!s.held)
s.clear()
starts=cancels=0
console.log('PASS touch pedal profiles, repeatability, meter and arrow transitions')

// The short, linear profile keeps the old reach. Exercise pointer
// ownership with steering and accelerator intentionally matched.
s.setPedalFeel(2)
left('down',0,100,280)
right('down',1,720,280)
left('move',0,102,108)
right('move',1,830,278)
assert.deepEqual(state(),[0,0,false],'dead zone, independent of perpendicular drift')
left('move',0,75,280)
right('move',1,720,255)
assert.ok(s.steer>.45&&s.steer<.51&&s.steer===s.pedal)
left('down',3,175,280)
right('up',3)
assert.equal(starts,2)
assert.ok(s.steering&&s.steer===s.pedal)
left('move',0,161,280)
right('move',1,720,210)
assert.deepEqual(state(),[-1,1,false])
assert.equal(get('steerZone')['aria-valuenow'],'100')
right('move',1,630,180)
assert.deepEqual(state(),[-1,0,true],'slide to hand brake, preserving steering')
assert.equal(cancels,1)
right('move',1,664,180)
assert.ok(s.hand,'hysteresis at edge')
hand('down',2,630,180)
right('move',1,720,210)
assert.deepEqual(state(),[-1,1,true],'separate finger still holding hand brake')
hand('up',2)
assert.deepEqual(state(),[-1,1,false])
right('move',1,720,280)
assert.equal(s.pedal,0)
right('move',1,720,305)
assert.ok(s.pedal<-.45&&s.pedal>-.51)
right('move',1,720,344)
s.draw(-.5,-1,true,false)
assert.equal(get('lowLabel').textContent,'BACK')
assert.equal(get('steerIcon').style.transform,'rotate(56deg)')
assert.equal(get('driveZone')['aria-valuenow'],'-100')
left('up',0)
assert.deepEqual(state(),[0,-1,false])
right('cancel',1)
assert.equal(cancels,2)
assert.deepEqual(state(),[0,0,false])
assert.equal(captures.size,0)

left('down',4,48,280)
right('down',5,720,222)
assert.deepEqual(state(),[1,1,false],'tap arrows for immediate full input')
get('driveZone').onlostpointercapture({pointerId:5,type:'lostpointercapture'})
assert.deepEqual(state(),[1,0,false])
assert.equal(cancels,3)
right('down',5,720,218)
right('move',5,629,177)
right('up',5)
assert.deepEqual(state(),[1,0,false],'release inside hand brake')
left('up',4)
left('down',6,203,287)
assert.equal(s.steer,0,'starting outside the disc sets a relative centre')
left('move',6,140,283)
right('down',7,720,345)
hand('down',8,630,180)
assert.deepEqual(state(),[1,-1,true])
s.clear()
assert.equal(captures.size,0)
assert.deepEqual(state(),[0,0,false])
assert.equal(get('lowLabel').textContent,'BROMS')
assert.equal(get('hand')['aria-pressed'],'false')
right('move',7,720,205)
assert.equal(s.pedal,0,'stale pointer after blur or restart')
// The throttle follows a thumb that has slid far above the disc. Turning back
// eases off at once, and turning up again opens it at once from anywhere above
// the centre. The brake stays below the place where the thumb landed.
right('down',9,720,280)
right('move',9,720,120)
assert.equal(s.pedal,1)
right('move',9,720,140)
assert.ok(s.pedal>.70&&s.pedal<.80,'eases off after twenty points of travel '+s.pedal)
right('move',9,720,190)
assert.equal(s.pedal,0)
right('move',9,720,240)
assert.equal(s.pedal,0,'no brake above the centre')
right('move',9,720,215)
assert.ok(s.pedal>.4&&s.pedal<.6,'opens at once '+s.pedal)
right('move',9,720,305)
assert.ok(s.pedal<-.45&&s.pedal>-.51,'same place for the brake')
right('up',9)
assert.equal(s.pedal,0)
s.draw(.35,-.65,false,true)
assert.equal(get('steerZone')['aria-valuenow'],'-35')
assert.equal(get('driveZone')['aria-valuenow'],'-65')
assert.equal(get('hand')['aria-pressed'],'true')
assert.deepEqual(state(),[0,0,false],'controller feedback does not latch touch input')
console.log('Twin sticks, proportional pedals, handbrake and pointer ownership OK')

// The controls are only on the screen for those who use their fingers.
{
 const make=(touch,busy=()=>false)=>{const has=new Set,on={},f=fingers({root:{classList:{toggle:(k,v)=>v?has.add(k):has.delete(k)}},touch,busy,listen:(k,g)=>{on[k]=g}});return {f,seen:()=>has.has('fingers'),tap:pointerType=>on.pointerdown({pointerType}),key:(more={})=>on.keydown({code:'KeyW',...more})}}
 const pc=make(false);assert(!pc.seen());pc.tap('mouse');pc.key();assert(!pc.seen());pc.tap('touch');assert(pc.seen(),'a laptop with a touch screen');pc.tap('touch');assert(pc.seen());pc.tap('mouse');assert(!pc.seen()&&!pc.f.on)
 const phone=make(true);assert(phone.seen());phone.tap('touch');assert(phone.seen());phone.key({metaKey:true});for(const code of ['AudioVolumeUp','',undefined])phone.key({code});assert(phone.seen(),'the volume buttons');phone.key();assert(!phone.seen(),'a tablet with a keyboard');phone.tap('touch');assert(phone.seen())
 const held=make(true,()=>true);held.key();held.tap('mouse');assert(held.seen(),'never while a thumb is on them')
}
console.log('PASS controls on the screen only for fingers')
