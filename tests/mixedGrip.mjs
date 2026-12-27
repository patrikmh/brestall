// Sweep one wheel across a snow/ice transition at a prescribed velocity.
// The exact relaxation response to a ramp from A to B over T seconds is
// B + (A-B)*(1-exp(-rate*T))/(rate*T), independent of the tick frequency.
import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {winterModels} from '../dist/winterModels.js'

const {abs,exp,max}=Math
const bodies={...variants,...winterModels}
const make=id=>new Chassis(id,bodies[id])
const near=(x,y,n=1e-10)=>assert(abs(x-y)<n,x+' differs from '+y)
const sampled=()=>.65
function step(c,dt,u,v,z=0,surface=sampled,brake=0){
 c.rack(dt,0,false,true,u)
 c.step(dt,u,v,0,z,0,1,surface,0,0,c.trim,brake,false,u<0,0)
}
const span=.1,speed=18,rate=17+1.6*speed
let error=0
for(const hz of [30,60,120,180,240])for(const tyre of ['friction','studded','ice']){
 for(const [id,trim] of [[745,0],[2026,0],[2026,1],[2026,2]])for(const [a,b] of [[.65,-.45],[-.45,.65]]){
  const c=make(id),ticks=hz*span
  c.reset(trim);c.setTyre(tyre)
  for(const t of c.contacts)t.foot=a
  let calls=0
  const road=(x,z)=>{
   calls++
   const distance=-z-c.base/2
   return x>=0||distance<=0?a:a+(b-a)*distance/(speed*span)
  }
  for(let i=0;i<=ticks;i++){
   step(c,1/hz,speed,0,-speed*i/hz,road)
   // At this distance the trailing wheel is still on its original surface.
   for(const t of c.contacts.slice(1))near(t.foot,a)
   assert(Number.isFinite(c.ax+c.ay+c.omega+c.mu))
  }
  assert.equal(calls,4*(ticks+1),'additional ground queries')
  const expected=b+(a-b)*(1-exp(-rate*span))/(rate*span)
  near(c.contacts[0].foot,expected)
  error=max(error,abs(c.contacts[0].foot-expected))
  // Changing cars or resetting a lap must not carry the old ramp along.
  c.reset(trim)
  step(c,1/hz,speed,0,0,()=>.5)
  for(const t of c.contacts)near(t.foot,.5)
 }
}

// Brake at the same pressure and wheel load. Compare an individual
// contact with its uniform-surface reference, with and without ABS.
for(const [id,trim] of [[745,0],[2026,0],[2026,1],[2026,2]]){
 const brakeOn=(left,right)=>{
  const c=make(id),surface=x=>x<0?left:right
  c.reset(trim)
  for(const t of c.contacts)t.foot=surface(t.x)
  const brake=.85/c.tune.pads.front
  c.squeeze=brake
  step(c,1/120,12,0,0,surface,brake)
  return c
 }
 const ice=brakeOn(-.45,-.45),dry=brakeOn(1.5,1.5)
 const split=brakeOn(-.45,1.5),mirror=brakeOn(1.5,-.45)
 assert(ice.contacts[0].brakeSlip>0&&dry.contacts[0].brakeSlip===0)
 for(const [i,t] of split.contacts.entries())near(t.brakeSlip,(i<2?ice:dry).contacts[i].brakeSlip)
 assert(split.omega<0&&mirror.omega>0,'yaw should be toward the higher grip side')
 near(split.omega,-mirror.omega)
 near(split.ax,mirror.ax)
}

// Isolate the torque of snow against a single tyre by subtracting an
// identical run with a clear shoulder. Velocity is in the chassis frame.
function yawKick(index,u,v,yaw=0){
 const tick=snow=>{
  const c=make(745)
  c.omega=yaw
  if(snow)c.contacts[index].bank=1
  step(c,1/120,u,v)
  return c.omega*120*c.inertia
 }
 return tick(true)-tick(false)
}
for(const u of [6,18,40]){
 const left=yawKick(0,u,0)
 near(left,Math.min(1.34,.085*u)*make(745).frontTrack/2)
 near(left,-yawKick(2,u,0))
 near(left,-yawKick(0,-u,0))
}
const nose=yawKick(0,0,10),tail=yawKick(1,0,10)
assert(nose>0&&tail<0,'opposite ends must turn in opposite directions')
near(nose,yawKick(2,0,10))
near(nose,-yawKick(0,0,-10))
near(yawKick(0,-1e-6,10),yawKick(0,1e-6,10),1e-6)
for(const index of [0,1,2,3]){
 const CW=yawKick(index,0,0,1)
 assert(CW<0,'bank adds energy to a pivot')
 near(CW,-yawKick(index,0,0,-1))
}
console.log('PASS snow bank moments and split surfaces 30–240 Hz, peak ramp error',error,'front/rear lateral moments',nose.toFixed(3),tail.toFixed(3))
