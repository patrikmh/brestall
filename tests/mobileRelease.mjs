import assert from 'node:assert/strict'
import {thumbsticks} from '../dist/thumbsticks.js'

// A small event dispatcher that models the window capture phase and the
// element's handlers separately. Pointer IDs deliberately differ from the
// TouchEvent identifiers, as they do on real phones.
function phone(){
 const elements={},captured=new Map(),listeners={}
 let enabled=true,cancels=0,starts=0
 function get(id){
  const c=new Set()
  return elements[id]??={
   id,dataset:{},style:{setProperty(k,v){this[k]=v}},
   classList:{add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k),toggle:(k,on)=>on?c.add(k):c.delete(k)},
   setAttribute(k,v){this[k]=v},setPointerCapture(k){captured.set(k,this)},
   hasPointerCapture(k){return captured.get(k)===this},
   releasePointerCapture(k){if(captured.get(k)===this)captured.delete(k)},
   getBoundingClientRect:()=>id==='hand'?{left:600,top:150,width:60,height:60}:
    {left:id==='steerBase'?20:640,top:200,width:160,height:160}
  }
 }
 const s=thumbsticks({get,enabled:()=>enabled,begin:()=>starts++,cancel:()=>cancels++,listen:(k,f)=>listeners[k]=f})
 const p=(name,kind,pointerId,clientX=720,clientY=280,extra={})=>{
  const e={type:'pointer'+kind,pointerId,pointerType:'touch',clientX,clientY,button:0,buttons:kind==='up'||kind==='cancel'?0:1,...extra}
  listeners[e.type]?.(e)
  if(name)get(name)['on'+e.type]?.(e)
 }
 const contact=(identifier,target,clientX,clientY)=>({identifier,target:get(target),clientX,clientY})
 const touch=(kind,touches,changedTouches=[])=>listeners['touch'+kind]({type:'touch'+kind,touches,changedTouches})
 const start=(id=11,y=280)=>p('driveZone','down',id,720,y)
 const gas=(id=11)=>p('driveZone','move',id,720,190)
 const state=()=>[s.steer,s.pedal,s.hand]
 const neutral=()=>{
  assert.equal(s.pedal,0)
  assert.equal(get('driveZone')['aria-valuenow']??'0','0')
  assert.equal(get('pedalReadout').textContent,'0 %')
  assert.equal(get('pedalMeter').hidden,true)
  assert(!get('driveBase').classList.contains('held'))
 }
 return {get,captured,s,p,contact,touch,start,gas,state,neutral,disable:()=>enabled=false,get cancels(){return cancels},get starts(){return starts}}
}

// 1. Releases routed outside the original control (also when another thumb
// is steering). The next gas press is accepted immediately.
for(const terminal of ['up','cancel']){
 const f=phone()
 f.p('steerZone','down',8,100,280)
 f.p('steerZone','move',8,30,280)
 f.start();f.gas()
 assert.deepEqual(f.state(),[1,1,false])
 f.p('elsewhere',terminal,57)
 assert.equal(f.s.pedal,1,'unrelated release cannot stop a held pedal')
 f.p('elsewhere',terminal,11)
 f.neutral()
 assert.equal(f.s.steer,1)
 assert.equal(f.cancels,terminal==='cancel'?1:0)
 f.start();f.gas();assert.equal(f.s.pedal,1)
 f.p('driveZone','up',11);f.neutral()
 f.p(null,'up',8);assert(!f.s.held)
}

// 2. A real TouchEvent ends the gas contact even when pointerup and
// lostpointercapture are both missing. Other contacts must stay held.
// Exercise both orders of pointerdown and touchstart.
for(const first of ['pointer','touch'])for(const terminal of ['end','cancel']){
 const f=phone(),a=f.contact(0,'steerZone',100,280),b=f.contact(1,'driveZone',720,280)
 const down=(name,id,x,y,previous,t)=>{
  if(first==='touch')f.touch('start',[...previous,t],[t])
  f.p(name,'down',id,x,y)
  if(first==='pointer')f.touch('start',[...previous,t],[t])
 }
 down('steerZone',9,100,280,[],a)
 down('driveZone',42,720,280,[a],b)
 f.p('steerZone','move',9,28,280);f.gas(42)
 assert.deepEqual(f.state(),[1,1,false])
 // No timer must cancel a stationary pedal even after many frames.
 for(let i=0;i<10000;i++){f.s.check();assert.equal(f.s.pedal,1)}
 f.touch(terminal,[a],[b])
 f.neutral();assert.equal(f.s.steer,1)
 assert.equal(f.cancels,terminal==='cancel'?1:0)
 // The same pointer ID can be reused; the steering contact survives.
 const c=f.contact(2,'driveZone',720,280)
 down('driveZone',42,720,280,[a],c);f.gas(42)
 assert.deepEqual(f.state(),[1,1,false])
 f.touch('end',[c],[a]);assert.deepEqual(f.state(),[0,1,false])
 f.touch('end',[],[c]);f.neutral();assert(!f.s.held)
}

// A later touchmove can reveal an omitted touchend. Retain the two
// remaining independent fingers, including the handbrake.
{
 const f=phone(),a=f.contact(0,'steerZone',100,280),b=f.contact(3,'driveZone',720,280),c=f.contact(6,'hand',630,180)
 f.p('steerZone','down',10,100,280);f.touch('start',[a],[a])
 f.start();f.touch('start',[a,b],[b])
 f.p('hand','down',12,630,180);f.touch('start',[a,b,c],[c])
 f.p('steerZone','move',10,30,280);f.gas()
 assert.deepEqual(f.state(),[1,1,true])
 f.touch('move',[a,c],[a])
 f.neutral();assert.deepEqual(f.state(),[1,0,true])
 f.touch('cancel',[a],[c]);assert.deepEqual(f.state(),[1,0,false])
 f.touch('end',[],[a]);assert(!f.s.held)
}

// 3. Capture disappears without a lostpointercapture event. Reconcile
// before physics; an inactive screen also must not retain pedal/hand input.
for(const brake of [false,true]){
 const f=phone()
 f.start();f.p('driveZone','move',11,720,brake?365:190)
 assert.equal(f.s.pedal,brake?-1:1)
 f.captured.delete(11);f.s.check();f.neutral();assert.equal(f.cancels,1)
 f.start();f.gas();f.disable();f.s.check();f.neutral();assert(!f.s.held)
}

// 4. A recycled pointerdown repairs a latch, including an old handbrake
// transfer. A delayed touchend for the previous physical touch cannot
// release the fresh contact if the two browser IDs were recycled.
{
 const f=phone(),a=f.contact(7,'driveZone',720,280)
 f.start();f.touch('start',[a],[a]);f.gas()
 f.start();assert.equal(f.s.pedal,0)
 const b=f.contact(8,'driveZone',720,280)
 f.touch('start',[b],[b]);f.gas()
 f.touch('end',[b],[a]);assert.equal(f.s.pedal,1)
 f.touch('end',[],[b]);f.neutral();assert(!f.s.held)
}
{
 const f=phone(),t=f.contact(91,'hand',630,180)
 f.p('hand','down',15,630,180);f.touch('start',[t],[t])
 f.p('hand','move',15,720,220)
 // A delayed lost-capture event for the hand button after transfer is valid.
 f.get('hand').onlostpointercapture({type:'lostpointercapture',pointerId:15})
 f.s.check();assert.equal(f.s.hand,false)
 f.gas(15);assert.equal(f.s.pedal,1)
 f.touch('end',[],[t]);f.neutral()
 assert(!f.s.held)
}
{
 const f=phone()
 f.start();f.gas();f.p('hand','down',13,630,180)
 f.p('elsewhere','cancel',13)
 assert.deepEqual(f.state(),[0,1,false])
 f.p('driveZone','move',11,630,180);assert(f.s.hand)
 f.p(null,'cancel',11);assert.deepEqual(f.state(),[0,0,false]);f.neutral()
}

// 5. A touch list with no active fingers is a last-resort release, even
// without matched touch starts. Do not clear an independent mouse/pen.
{
 const f=phone()
 f.start();f.gas()
 f.p('steerZone','down',4,100,280,{pointerType:'mouse'})
 f.p('steerZone','move',4,30,280,{pointerType:'mouse'})
 f.touch('end',[]);assert.deepEqual(f.state(),[1,0,false]);f.neutral()
 f.p('outside','move',4,30,280,{pointerType:'mouse',buttons:0})
 assert(!f.s.held)
}

// Even if the browser did not deliver the start or the two coordinates
// could not be paired, the surviving touch began on the other control.
{
 const f=phone(),a=f.contact(0,'steerZone',100,280)
 f.p('steerZone','down',10,100,280);f.touch('start',[a],[a])
 f.p('steerZone','move',10,30,280);f.start();f.gas()
 f.touch('end',[a]);f.neutral();assert.equal(f.s.steer,1)
 f.touch('end',[],[a]);assert(!f.s.held)
}

// 6. Clearing UI state while hidden and resuming cannot rearm a stale
// gesture. The next fresh press still works.
{
 const f=phone(),t=f.contact(13,'driveZone',720,280)
 f.start();f.touch('start',[t],[t]);f.gas()
 f.s.clear();f.p('driveZone','move',11,720,190);f.touch('end',[],[t])
 f.neutral();f.start();f.gas();assert.equal(f.s.pedal,1)
 f.p(null,'up',11);f.neutral()
}

console.log('PASS mobile release after missing pointerup, independent touches, capture loss, ID reuse, handbrake transfer and resume')
