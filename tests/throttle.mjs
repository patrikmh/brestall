// How the car answers the pedal, from the thumb to the tyres and the sound.
// Run from the checkout with node tests/throttle.mjs (Node 24).
import assert from 'node:assert/strict'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline,opening} from '../dist/driveline.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs,models} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {Motor} from '../dist/motor.js'
import {chase} from '../dist/optics.js'
import * as T from '../dist/three.module.js'

const specs={...later,...classicSpecs,...nineties},{abs,cos,max,min,sin}=Math,hz=120,dt=1/hz
// The same order of events as in the game: pedal, throttle, engine and tyres.
function car(model,trim,patch,start=0){
 const c=new Chassis(model,specs[model]),e=new Driveline(model),me={c,e,u:start,v:0,pedal:0,ax:0}
 me.go=(pedal,turn=0,seconds=dt,each)=>{
  for(let i=0;i<Math.round(seconds*hz);i++){
   c.rack(dt,turn,false,true,me.u)
   me.pedal+=(opening(pedal,c.cruise)-me.pedal)*(1-Math.exp(-dt*pedalRate(pedal>0)))
   const torque=e.step(dt,pedal>.01,false,c.rpm,me.pedal,trim,pedal>0&&pedal<.87)
   c.step(dt,me.u,me.v,0,0,0,1,()=>patch,me.pedal,torque,trim,0,false,false,0)
   const d=c.omega*dt,x=me.u+dt*c.ax,y=me.v+dt*c.ay
   me.u=cos(d)*x-sin(d)*y;me.v=sin(d)*x+cos(d)*y;me.ax=c.ax;each?.(me,i)
  }
  return me
 }
 // Hold a steady speed long enough for the box to settle in its gear.
 me.cruise=(kmh,seconds=4)=>{
  let part=.15;for(let i=0;i<seconds*hz;i++){const off=kmh/3.6-me.u;part=max(0,min(.8,part+off*dt*.8));me.go(max(0,min(.8,part+off*.6)))}
  return me
 }
 return me
}
const every=(trims,test)=>{for(const m of models)for(const tr of trims)test(m,tr,m+' trim '+tr)}

// The pedal has no dead travel. The first tenth of it makes the car pull at any
// speed, every bit more makes it pull harder, and the ends stay where they are.
assert.equal(opening(0,.4),0);assert.equal(opening(1,.4),1);assert.equal(opening(.5,0),.5)
for(let hold=0;hold<=.55;hold+=.05)for(let p=0;p<1;p+=.01)assert(opening(p+.01,hold)>opening(p,hold))
every([0],(m,tr,id)=>{for(const kmh of [15,30,45,60]){
 const pull=p=>{const me=car(m,tr,.75,kmh/3.6).cruise(kmh,3),from=me.u;me.go(p,0,.5);return me.u-from}
 const steps=[0,.1,.3,.5,.7,1].map(pull)
 assert(steps[0]<-.05&&steps[1]>.01,'dead travel '+id+' at '+kmh+': '+steps)
 steps.reduce((a,b)=>(assert(b>a,'pull '+id+' at '+kmh+': '+steps),b))
}})
// From a standstill nearly all of the pull is there within seven hundredths.
every([0,1,2],(m,tr,id)=>{for(const patch of [.75,.35]){
 const pull=[];car(m,tr,patch).go(1,0,.6,me=>pull.push(me.ax));const top=max(...pull)
 const wait=(pull.findIndex(a=>a>.9*top)+1)*1000/hz;assert(wait<=67,'start '+id+' '+wait+' ms')
}})
// Flooring it at 45 km/h drops a gear. The revs jump at once and the car pulls
// nearly as hard as it does at 30.
const waits=[]
every([0,1,2],(m,tr,id)=>{
 const stab=kmh=>{const me=car(m,tr,.75,kmh/3.6).cruise(kmh),from=me.u,revs=me.c.rpm;me.go(1,0,.1);const jump=me.c.rpm-revs;me.go(1,0,.15);return {gain:(me.u-from)/.25,jump}}
 const slow=stab(30),fast=stab(45);waits.push(fast.gain/slow.gain)
 assert(fast.jump>(m===544?440:1500),'revs '+id+' '+fast.jump);assert(fast.gain>.72*slow.gain,'pull '+id+' '+fast.gain+' '+slow.gain)
})
// A short lift in the middle of a slide must not cost a gear.
every([0,1,2],(m,tr,id)=>{for(const lift of [.15,.35,.7]){
 const me=car(m,tr,.75,6);while(me.u<(m===544?33:40)/3.6)me.go(1);const gear=me.c.gear
 me.go(0,0,lift);me.go(1,0,.12);assert(me.c.gear<=gear,'gear '+id+' '+gear+' > '+me.c.gear);assert(me.c.rpm>3500,'revs after a lift '+id+' '+me.c.rpm)
}})
// A steady driver gets the high gear and low revs, as before.
every([0,1,2],(m,tr,id)=>{const me=car(m,tr,.75,45/3.6).cruise(45,8);assert(me.c.gear>1&&me.c.rpm<3400,'calm '+id+' '+me.c.gear+' '+me.c.rpm)})
// The turbine keeps its speed through a lift. The pressure is let out, and back
// within a tenth of a second.
for(const tr of [1,2]){
 const e=new Driveline();for(let i=0;i<240;i++)e.step(dt,true,false,4600,1,tr)
 const full=e.spool;assert(full>.97);for(let i=0;i<36;i++)e.step(dt,false,false,4300,0,tr)
 assert(e.spool<.02&&e.shaft>.55);for(let i=0;i<12;i++)e.step(dt,true,false,4400,1,tr);assert(e.spool>.55,'boost '+e.spool)
}
// The shove belongs to a stab. A slow squeeze never gives one, it is soon over
// and it does not turn a car that has one side on ice.
{
 const me=car(745,0,.75);let most=0;me.go(1);assert(me.c.jab>.4);me.go(1,0,.6);assert(me.c.jab<.03)
 const slow=car(745,0,.75);for(let i=0;i<240;i++){slow.go(i/240);most=max(most,slow.c.jab)}assert(most<.12,'squeeze '+most)
}
// It is seen before the car has moved: the camera falls back and the lens opens.
{
 const at=jab=>{const rig=chase(),cam=new T.PerspectiveCamera(54,844/390,.05,320);for(let i=0;i<60;i++)rig.pose(cam,1/60,true,0,0,0,0,0,0,0,0,0,i/60,true);const z=cam.position.z;for(let i=0;i<5;i++)rig.pose(cam,1/60,true,0,0,0,0,0,0,0,0,0,1+i/60,true,0,jab*Math.exp(-i*.11));return cam.position.z-z}
 assert(at(1)>.15&&abs(at(0))<.01,'camera '+at(1)+' '+at(0))
}
// And it is heard. Three hundredths after the stab the engine is clearly louder,
// in the range that the speaker of a phone can play.
{
 const rate=48000,quiet=new Motor(rate),loud=new Motor(rate),d={model:745,trim:0,rpm:850,throttle:0,gear:1}
 const power=m=>{const a=new Float32Array(rate*.03);m.write(a,new Float32Array(a.length));let low=0,sum=0;for(const x of a){low+=.0385*(x-low);sum+=(x-low)**2}return sum}
 for(const m of [quiet,loud]){m.set(d);m.write(new Float32Array(rate),new Float32Array(rate))}
 quiet.set(d);loud.set({...d,throttle:.8,rpm:1700});const gain=10*Math.log10(power(loud)/power(quiet));assert(gain>5,'stab '+gain+' dB')
 // Coming back from a pause is not a stab.
 const still=new Motor(rate);still.set(d);still.set({...d,throttle:1,resume:true});assert.equal(still.engine.bite,0)
}
console.log('PASS throttle: no dead travel, kickdown gives',Math.round(100*waits.reduce((a,b)=>a+b)/waits.length),'% of the pull at 30 km/h, gear kept through a lift, boost, camera and sound')
