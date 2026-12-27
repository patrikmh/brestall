import assert from 'node:assert/strict'
import {thumbsticks} from '../dist/thumbsticks.js'

// Two independent thumbs on 160 px discs. Include window capture because a
// lifted finger can finish outside the disc, with its ID reused immediately.
const elements={},listeners={},captures=new Map()
const get=id=>elements[id]??={
 dataset:{},style:{setProperty(k,v){this[k]=v}},classList:{add(){},remove(){},toggle(){}},
 setAttribute(k,v){this[k]=v},
 setPointerCapture:k=>captures.set(k,id),hasPointerCapture:k=>captures.get(k)===id,
 releasePointerCapture:k=>captures.delete(k),
 getBoundingClientRect:()=>id==='hand'?{left:600,top:150,width:60,height:60}:
  {left:id==='steerBase'?80:640,top:200,width:160,height:160}
}
const s=thumbsticks({get,enabled:()=>true,begin(){},cancel(){},listen:(k,f)=>listeners[k]=f})
function send(id,kind,pointerId,clientX,clientY){
 const e={type:'pointer'+kind,pointerType:'touch',pointerId,clientX,clientY,button:0}
 listeners[e.type]?.(e)
 if(id)get(id)['on'+e.type](e)
}
const left=(kind,dx=0,y=280)=>send('steerZone',kind,3,160-dx,y)
const move=(dx,y)=>{left('move',dx,y);return s.steer}
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`)

// Normal is the default even before the garage has loaded saved settings.
left('down')
const normal=move(25.6)
left('up')
for(const [profile,percent] of [24,35,50].entries())for(const dir of [1,-1]){
 s.setSteerFeel(profile)
 left('down')
 const drag=px=>dir*move(dir*px)
 for(const dx of [-2,1.5,-1,2,0])assert.equal(move(dx),0,'resting thumb')
 const held=drag(25.6)
 assert.equal(Math.round(100*held),percent)
 if(profile===1)close(held,normal)
 for(const dx of [.7,-.6,.4,-.8,0])close(drag(25.6+dx),held)
 close(dir*move(dir*25.6,100),held)
 assert(drag(31)>held,'respond on the first deliberate move')
 assert(drag(20)<held)
 close(drag(-25.6),-held)
 assert.equal(move(0),0)

 // Pass the rim, then unwind on the very first move. The long swipe
 // must not change centre, fine corrections, or the opposite lock.
 let last=0
 for(let px=1;px<=140;px++){
  const turn=drag(px)
  assert(turn>=last&&turn<=1&&turn-last<.06,`uneven turn at ${px} px`)
  last=turn
 }
 assert.equal(last,1)
 assert(drag(139)<1)
 for(let px=138,prev=dir*s.steer;px>20;px--){
  const turn=drag(px)
  assert(turn<=prev,'reversing a swipe must not add lock at '+px)
  prev=turn
 }
 const fine=drag(15)
 assert(fine>0&&fine<held)
 assert.equal(move(0),0)
 close(drag(15),fine)
 assert.equal(drag(-75),-1)
 left('up')
 assert(!s.steering&&s.steer===0)
 left('down',dir*60)
 assert.equal(s.steer,dir,'arrow tap reaches full lock')
 left('up')
}

// Landing near the cap sets a relative centre. Even at the screen edge
// there is room for full left lock and a smooth return to the same zero.
s.setSteerFeel(1)
for(const start of [-19,19,136]){
 left('down',start)
 assert.equal(s.steer,0)
 assert.equal(move(155),1)
 assert(move(150)<1)
 assert.equal(move(start),0)
 close(move(start-25.6),-normal)
 left('up')
}

// Actual wheel angle can differ from the request while the rack catches up.
left('down')
move(70)
const gauge=get('steerMeter')
for(const sign of [1,-1]){
 s.draw(sign*.5,0,false,false,0,sign*Math.PI/12,Math.PI/6)
 assert.equal(gauge.hidden,false)
 assert.equal(get('steerReadout').textContent,sign===1?'← 15°':'15° →')
 assert.equal(get('steerLevel').style.transform,'scaleX('+(-sign*.5)+')')
 assert.equal(s.steer,1)
}
left('up')
s.draw(.25,0,false,false,0,.16,.7)
assert.equal(gauge.hidden,false)
s.clear()
assert.equal(gauge.hidden,true)

// A secondary contact, a missing release or a recycled pointer must
// never latch steering, cancel the pedal or carry over the old centre.
send('driveZone','down',8,720,280)
send('driveZone','move',8,720,190)
for(const end of ['up','cancel','lost','reuse']){
 left('down')
 assert.equal(move(120),1)
 send('steerZone','down',4,230,280)
 send(null,'up',4)
 assert.equal(s.steer,1)
 if(end==='lost'){captures.delete(3);s.check()}
 else if(end!=='reuse')send(null,end,3)
 if(end!=='reuse'){
  assert(!s.steering)
  assert.equal(move(-28),0,'stale pointer')
 }
 left('down',-15)
 assert(s.steering&&s.steer===0)
 close(move(10.6),normal)
 left('up')
 assert.equal(s.pedal,1)
}
send(null,'up',8)
assert(!s.held&&s.pedal===0&&s.steer===0&&captures.size===0)
console.log('PASS steering profiles, fine corrections, edge travel, opposite lock and two-thumb release')
