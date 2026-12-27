// Fixed physics ticks. The tests drive the same rack and integrate the
// resulting accelerations in body coordinates, independent of display FPS.
import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
const fleet={...variants,...nineties,...classicSpecs,...winterModels}
const {sin,cos,abs,min,max,atan2,PI}=Math,rad=PI/180
function reverseLock(model,analogue,hz){
 const c=new Chassis(model,fleet[model]),u=40/3.6
 for(let i=0;i<hz;i++)c.rack(1/hz,1,false,analogue,u)
 c.slip=.30
 for(let i=1;i<=hz;i++){
  c.rack(1/hz,-1,false,analogue,u)
  if(c.steer<=-.25)return i/hz
 }
 assert.fail('No countersteer '+model)
}
// Start with a moving car already in the slide. Give the driver 200 ms
// before lifting, then progressively unwind using 150 ms old observations.
// No feedback after that first catch can conceal a pendulum swing.
function catchTail(model,tyre,patch,hz,dir=1){
 const c=new Chassis(model,fleet[model]),dt=1/hz,road=()=>patch
 c.setTyre(tyre)
 c.slip=dir*21*rad;c.steer=dir*.22;c.omega=dir*.72
 for(const t of c.contacts){t.foot=patch;t.alpha=c.slip}
 let u=12*cos(c.slip),v=12*sin(c.slip),snap=0,busy=0,peak=0
 const history=[]
 for(let i=0;i<3*hz;i++){
  const angle=dir*atan2(v,max(abs(u),1.6))/rad
  history.push(angle)
  const delayed=history[max(0,i-Math.round(.15*hz))]
  const first=i<.2*hz
  const steer=first?.34:-.78*min(1,max(0,(delayed-5)/16))
  c.rack(dt,dir*steer,false,true,u)
  c.step(dt,u,v,0,0,0,1,road,first?.44:.12,0,0,0,false,false,0)
  const d=c.omega*dt,du=u+dt*c.ax,dv=v+dt*c.ay
  u=cos(d)*du-sin(d)*dv;v=sin(d)*du+cos(d)*dv
  assert(u>0&&Number.isFinite(u+v+c.omega))
  peak=max(peak,angle);snap=max(snap,-angle)
  if(abs(angle)>5||abs(c.omega)>.15)busy=(i+1)*dt
 }
 assert(c.steer===0&&peak>21)
 c.reset()
 assert.equal(c.recentSlide,0)
 return {snap,busy}
}
// Even with a recent slide, the assist has no say under power, on
// the handbrake, in reverse, after an impact or on dry asphalt.
function bench(memory,{gas=.10,hand=false,reverse=false,tossed=0,patch=-.4}={}){
 const c=new Chassis(745,fleet[745])
 c.recentSlide=memory;c.tossed=tossed;c.omega=-.76
 for(const t of c.contacts)t.foot=patch
 c.rack(1/120,0,false,true,11)
 c.step(1/120,reverse?-11:11,.6,0,0,0,1,()=>patch,gas,0,0,0,hand,reverse,0)
 assert.equal(c.steer,0)
 return c.omega
}
assert(bench(0)<bench(1))
for(const input of [{gas:.65},{hand:true},{reverse:true},{tossed:1},{patch:1.55}]){
 assert.equal(bench(0,input),bench(1,input))
}
for(const hz of [120,180]){
 for(const analogue of [true,false]){
  const times=allModels.map(m=>reverseLock(m,analogue,hz))
  assert(max(...times)<(analogue?.103:.15))
  console.log(analogue?'stick':'keys',hz,'ms',Math.round(1000*times.reduce((x,y)=>x+y)/times.length),Math.round(1000*max(...times)))
 }
 for(const patch of [-.45,.65]){
  let previous=Infinity
  for(const tyre of ['friction','studded','ice']){
   const runs=allModels.map(m=>catchTail(m,tyre,patch,hz))
   const mean=runs.reduce((a,r)=>a+r.snap,0)/runs.length
   assert(mean<previous&&mean<({friction:5.5,studded:2,ice:1.1})[tyre])
   assert(runs.every(r=>r.snap<7&&r.busy<(tyre==='friction'?2.9:1.55)))
   previous=mean
   console.log(hz,patch,tyre,'snap',mean.toFixed(2),max(...runs.map(r=>r.snap)).toFixed(2),'last',max(...runs.map(r=>r.busy)).toFixed(2))
   const mirror=catchTail(745,tyre,patch,hz,-1)
   assert(abs(mirror.snap-runs[allModels.indexOf(745)].snap)<1e-8)
  }
 }
}
