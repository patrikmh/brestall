// Feed touch events through the same axes and meter as in the car.
// CSS pixels in landscape on two phones, then in portrait. No real-time clock.
import assert from 'node:assert/strict'
import {thumbsticks} from '../dist/thumbsticks.js'
function phone(width,height,profile){
 const portrait=width/height<=1.25
 const size=portrait?Math.min(.37*width,.28*height,192):Math.max(99,Math.min(.368*height,.19*width,192))
 const floor=portrait?Math.max(.05*height,18):Math.max(.04*height,11)
 const edge=(portrait?.05:.044)*width
 const x=width-edge-size/2,y=height-floor-size/2
 const rect={left:x-size/2,top:y-size/2,width:size,height:size}
 const elements={}
 const get=id=>elements[id]??={
  dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
  setAttribute(){},setPointerCapture(){},getBoundingClientRect:()=>id==='hand'?
   {left:x-.82*size,top:y-.83*size,width:.46*size,height:.46*size}:rect
 }
 const s=thumbsticks({get,enabled:()=>true,begin(){},cancel(){}})
 s.setPedalFeel(profile)
 const touch=(type,d=0,dx=0)=>{
  assert(y-d>=0&&y-d<height)
  get('driveZone')['onpointer'+type]({pointerId:5,pointerType:'touch',type:'pointer'+type,clientX:x+dx,clientY:y-d})
  return s.pedal
 }
 return {touch,move:(d,dx)=>touch('move',d,dx),r:size/2}
}
let maxRipple=0,maxTrackingError=0
for(const [width,height] of [[844,390],[667,375],[390,844],[320,568]]){
 for(const profile of [0,1,2])for(const sign of [-1,1]){
  const {touch,move,r}=phone(width,height,profile)
  const stroke=[.96,.78,.61][profile]*r
  const at=t=>sign*stroke*t
  touch('down')
  // Hold about half pressure during a turn. Perpendicular movement is
  // intentional, while the finger pad shifts vertically by up to 1.15 px.
  const half=at([.63,.58,.53][profile])
  const aim=move(half),held=[]
  for(let i=0;i<120;i++)held.push(move(half+Math.sin(i*.39)*.65+Math.sin(i*2.7)*.50,12*Math.sin(i*.08)))
  maxRipple=Math.max(maxRipple,Math.max(...held)-Math.min(...held))
  assert(Math.abs(aim-.5*sign)<.08)
  // Corrections of a few pixels still take effect in that same event.
  assert(sign*move(half+sign*3)>sign*aim+.018)
  assert(sign*move(half-sign*3)<sign*aim-.018)
  assert.equal(move(at(1)),sign)
  assert.equal(move(0),0)
  assert.equal(move(at(-1)),-sign)
  assert.equal(touch('up'),0)
  // A light brake hold just short of the reverse threshold should
  // stay below the displayed 50% mark until the driver pulls farther.
  if(sign<0){
   let lo=0,hi=stroke
   for(let i=0;i<14;i++){
    touch('down')
    const p=(lo+hi)/2
    if(-move(-p)<.48)lo=p
    else hi=p
    touch('up')
   }
   touch('down')
   move(-lo)
   for(let i=0;i<60;i++)assert(Math.round(-100*move(-lo+1.15*Math.sin(i*.4)))<50)
   assert(-move(-lo-4)>.50)
   touch('up')
  }
  // Compare a slow squeeze with absolute calibration at multiple event rates.
  const ref=phone(width,height,profile)
  for(const n of [30,60,120]){
   touch('down')
   let last=0
   for(let i=1;i<=n;i++){
    const d=at(i/n),value=move(d)
    ref.touch('down')
    maxTrackingError=Math.max(maxTrackingError,Math.abs(value-ref.move(d)))
    ref.touch('up')
    assert(sign*value>=last)
    last=sign*value
   }
   assert.equal(last,1)
   assert.equal(touch('cancel'),0)
  }
 }
}
console.log('Touch pedal peak-to-peak jitter',(100*maxRipple).toFixed(2),'pp, maximum ramp error',(100*maxTrackingError).toFixed(2),'pp')
assert(maxRipple<.02)
assert(maxTrackingError<.03)
