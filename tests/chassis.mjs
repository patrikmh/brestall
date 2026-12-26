// Run from the repository root with node tests/chassis.mjs (Node 24).
import assert from 'node:assert/strict'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs,models} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {Driveline} from '../dist/driveline.js'
import {trimsOf,charged,DIESEL} from '../dist/specifications.js'
// Keep the driveline and its sound checks together under npm test.
import './audio.mjs'
const variants={...later,...classicSpecs,...nineties}
const {abs,sin,cos,max,min,hypot}=Math
const close=(a,b,tol=1e-6)=>assert(abs(a-b)<=tol,`Expected ${b}, measured ${a}`)
const simulate=(model,trim,patch,control,start,seconds,hz=120,analogue=false)=>{
 const car=new Chassis(model,variants[model]),engine=new Driveline(model)
 let u=start,v=0,s=0,dt=1/hz,pedal=0,lastG=1,changes=0
 let peak=0,pops=0,lock=-1,pressure=-1,maxRpm=0,t40=Infinity,peakRoll=0,maxPowerSlip=0
 for(let i=0;i<seconds*hz;i++){
  const t=i/hz,[turn,gas,hand=false,brake=false,back=false]=control(t,engine,car)
  car.rack(dt,turn,false,analogue,u)
  pedal+=(gas-pedal)*(1-Math.exp(-dt*pedalRate(gas)))
  const spool=engine.step(dt,!!gas,hand||brake||back||gas>0&&gas<.87,car.rpm,pedal,trim)
  car.step(dt,u,v,0,-s,0,1,patch,pedal,spool,trim,brake,hand,back,0)
  const d=car.omega*dt,dx=u+dt*car.ax,dy=v+dt*car.ay
  u=cos(d)*dx-sin(d)*dy;v=sin(d)*dx+cos(d)*dy
  s+=hypot(u,v)*dt
  if(hypot(u,v)>=40/3.6)t40=min(t40,t+dt)
  maxPowerSlip=max(maxPowerSlip,car.powerSlip)
  peakRoll=max(peakRoll,abs(car.roll))
  if(engine.takePop())pops++
  maxRpm=max(maxRpm,car.rpm)
  pressure=max(pressure,engine.pressure)
  if(car.gear!==lastG){assert(t-lock>=.57);changes++;lastG=car.gear;lock=t}
  assert(Number.isFinite(u+v+car.omega+car.rpm+car.roll+car.pitch))
  assert(abs(car.omega)<=2.36&&car.gear>0&&car.gear<car.gears.length&&car.rpm<=car.engine.limit)
  peak=max(peak,abs(car.slip))
 }
 return {u,v,peak,final:car.slip,s,pops,changes,pressure,maxRpm,t40,peakRoll,maxPowerSlip,spin:car.powerSlip,rpm:car.rpm}
}

const ice=()=>0,snow=()=>1
close(new Chassis(745,variants[745]).travel/Math.PI,3.5)
// At full stick the rack reaches the original parking lock. At speed,
// small thumb movements should be precise but still allow a fast catch.
const roadSpeed=40/3.6
for(const hz of [120,144,180]){
 const rack=new Chassis(745,variants[745])
 function hold(request,speed,seconds=1){
  for(let i=0;i<Math.round(seconds*hz);i++)rack.rack(1/hz,request,false,true,speed)
  return rack.steer
 }
 close(hold(1,2),1)
 const fine=hold(.2,roadSpeed),half=hold(.5,roadSpeed),full=hold(1,roadSpeed)
 assert(fine>.06&&fine<.105&&half>2.5*fine&&half<.4*full)
 assert(full>.76&&full<.9)
 assert(hold(1,18)<full)
 hold(1,roadSpeed)
 rack.slip=.28
 assert(hold(-1,roadSpeed,.117)<-.2,'countersteer too slow')
 assert(hold(-1,roadSpeed)<-full,'need extra lock to catch a slide')
 assert(abs(hold(0,roadSpeed,.12))<.13)
 // No steering without player input even when the body still slips.
 close(hold(0,roadSpeed),0)
}
const catches=[]
for(const m of models){
 const rack=new Chassis(m,variants[m])
 for(let i=0;i<70;i++)rack.rack(1/120,1,true,false,0)
 // Even the slowest steering setup must cross quickly on a keyboard.
 const keys=new Chassis(m,variants[m])
 for(let i=0;i<64;i++)keys.rack(1/120,1,false,false,0)
 assert(keys.steer>.86)
 for(let i=0;i<78;i++)keys.rack(1/120,-1,false,false,0)
 assert(keys.steer<-.9,'keyboard reversal '+m)
 const wheel=rack.contacts[2]
 const diameter=2*(rack.base/Math.sin(wheel.angle)+rack.spec.width/2)
 const early=m===144||m===145
 const fwd=!!variants[m].fwd
 close(diameter,early?9.25:(m===544||m<500)?9.8:fwd?10.2:9.9)
 assert.equal(rack.gears.length-1,early?3:4)
 assert(rack.contacts[0].angle>wheel.angle)
 for(let i=0;i<120;i++)rack.rack(1/120,0,false,false,8)
 close(rack.steer,0)
 const stopping=()=>[0,0,false,true]
 const iceStop=simulate(m,0,ice,stopping,40/3.6,7)
 const snowStop=simulate(m,0,snow,stopping,40/3.6,7)
 assert(iceStop.s>1.8*snowStop.s&&abs(iceStop.u)<.001&&abs(snowStop.u)<.001)
 const drift=dir=>t=>t<.2?[0,.2]:t<.86?[dir*.68,1]:t<1.53?[-dir*.71,.19]:[0,.12]
 // On the 850 a throttle stab washes out the fronts. Require a small
 // controlled yaw response here, and test its handbrake entries separately.
 const minSlip=fwd?.03:.095
 const peaks=[]
 for(const tr of trimsOf(m)){
  for(const path of [snow,ice,()=>.5]){
   let start,catchTime
   const manoeuvre=drift(1)
   const course=(t,engine,car)=>{
    if(t>=.86){
     start??=t
     if(car.omega<=0)catchTime??=t-start
    }
    return manoeuvre(t)
   }
   const run=simulate(m,tr,path,course,roadSpeed,5,120,true)
   assert(run.peak>minSlip&&abs(run.final)<.022,'stick slide and recovery on '+m)
   assert(catchTime>0&&catchTime<.45,'yaw reversal on '+m)
   catches.push(catchTime)
  }
  for(const path of [snow,ice]){
   const launch=simulate(m,tr,path,()=>[0,1],0,18)
   assert(launch.changes>0&&launch.maxRpm>=3800&&launch.pops===0)
   close(launch.v,0)
   if(!charged(tr))close(launch.pressure,0)
   else close(launch.pressure,tr===2?1.36:.78,.005)
   const left=simulate(m,tr,path,drift(1),11,5)
   const right=simulate(m,tr,path,drift(-1),11,5)
   close(left.peak,right.peak);close(left.u,right.u)
   assert(left.peak>minSlip&&abs(left.final)<.022)
   if(path===snow)peaks.push(left.peak*180/Math.PI)
   const h=simulate(m,tr,path,t=>[t<.63?.7:t<1.12?-.7:0,.14,t<.62],11,4)
   assert(h.peak>.1&&abs(h.final)<.05)
   const rev=simulate(m,tr,path,()=>[0,1,false,false,true],0,6)
   assert(rev.u<0&&rev.pops===0)
   for(const hz of [120,144,180]){
    let lift=Infinity
    const fire=simulate(m,tr,path,(t,unit)=>{
     if(!Number.isFinite(lift)&&unit.hot>=.36)lift=t
     return [0,t<lift||t>=lift+.2?1:0]
    },0,9,hz)
    // Everything but the diesel bangs once.
    assert.equal(fire.pops,tr===DIESEL?0:1,[m,tr,path.name,hz,lift].join(' '))
   }
  }
 }
 console.log(m,'lock',diameter.toFixed(2),'peak slide (deg)',peaks.map(x=>+x.toFixed(1)),'stopping m',snowStop.s.toFixed(1),iceStop.s.toFixed(1))
}
const meanCatch=catches.reduce((a,b)=>a+b,0)/catches.length
assert(meanCatch<.32)
console.log('PASS analogue steering at 40 km/h,',catches.length,'drifts, mean yaw reversal',Math.round(meanCatch*1000),'ms')

// Flat reference patches isolate model tuning from the depth of local snowdrifts.
const feel={}
for(const m of models){
 const starts=[0,1,2].map(tr=>simulate(m,tr,snow,()=>[0,1],0,6).t40)
 assert(starts[0]<5 && starts[0]>starts[1] && starts[1]>starts[2],'acceleration by trim '+m+' '+starts)
 const steer=simulate(m,0,()=>.7,()=>[.44,.24],35/3.6,.8,120,true)
 const coast=simulate(m,0,()=>.5,()=>[0,0],roadSpeed,3)
 const lift=simulate(m,0,()=>.75,t=>[.5,t<.5?.6:0],roadSpeed,1.2,120,true)
 const stop=simulate(m,0,snow,()=>[0,0,false,true],roadSpeed,5)
 feel[m]={starts,steer,coast,lift,stop}
 for(const tr of trimsOf(m)){
  const launch=simulate(m,tr,ice,()=>[0,1],0,.5)
  assert(launch.spin>.85 && launch.u<1 && launch.rpm>3500,'flare '+m+' '+tr+' '+JSON.stringify(launch))
  const exit=simulate(m,tr,ice,t=>[0,t<.5?1:0],0,1)
  assert.equal(exit.spin,0)
  const sideways=simulate(m,tr,snow,()=>[.75,0,true],10,.65,120,true)
  assert(sideways.peak>.07 && sideways.maxPowerSlip===0,'handbrake '+m+' '+tr)
 }
}
// Clear ice: a third of the throttle gives most of the pull with far less
// wheelspin to lose the tail to, and full throttle still gets the car going.
for(const hz of [120,144,180]){
 const pull=(gas,surface=ice)=>simulate(745,0,surface,()=>[0,gas],0,1.25,hz,true)
 const light=pull(.3),full=pull(1)
 assert(light.u>.8*full.u && light.spin<.75 && full.spin>.95 && full.u>1.6,JSON.stringify([light.u,light.spin,full.u]))
 assert(pull(1,snow).u>pull(.25,snow).u)
 const catchGrip=simulate(745,0,ice,t=>[0,t<.5?1:.22],0,1,hz,true)
 assert(catchGrip.maxPowerSlip>.95 && catchGrip.spin<.08 && catchGrip.rpm<1900)
}
assert(feel[744].starts[0]+.4<feel[144].starts[0])
assert(feel[544].coast.u+.8<feel[745].coast.u)
assert(feel[744].stop.s+2<feel[544].stop.s)
assert(feel[145].steer.peakRoll>1.3*feel[744].steer.peakRoll)
assert(feel[144].lift.peak>1.25*feel[145].lift.peak)
assert(feel[244].lift.peak>1.4*feel[245].lift.peak)
console.log('PASS distinct starts, coast, braking, roll, lift-off, wheelspin and grip recovery')

// Rear drive only. At 35 km/h in a light turn the tail
// answers a stab within two tenths of a second, on snow and on ice.
{
 const waits=[]
 for(const m of models.filter(m=>!variants[m].fwd))for(const tr of trimsOf(m).filter(tr=>tr!==2))for(const patch of [.75,.35]){
  const drive=stab=>{
   const trace=[]
   simulate(m,tr,()=>patch,(t,engine,car)=>{trace.push(car.slip);return [.42,stab&&t>=1.2?1:.3]},35/3.6,2.2,120,true)
   return trace
  }
  const still=drive(false),stab=drive(true),at=stab.findIndex((s,i)=>abs(s-still[i])>.052)
  waits.push(at/120-1.2)
  assert(waits.at(-1)<(tr===DIESEL?(m===245?.29:.25):.22),'throttle answer '+[m,tr,patch,waits.at(-1).toFixed(3)])
  // Half lock and full throttle is a slide that stays, at a useful speed.
  // It goes round in a circle that fits between the lamp posts. The diesel is
  // too weak to hang out quite as far.
  let rate=0;const slide=simulate(m,tr,()=>patch,(t,engine,car)=>{rate=abs(car.omega);return [.42,t<.4?.3:1]},35/3.6,6,120,true),speed=3.6*hypot(slide.u,slide.v)
  assert(slide.peak<.95&&slide.final>(tr===DIESEL?.3:.41)&&slide.final<.75&&speed>26&&speed<45,'held slide '+[m,tr,patch,slide.peak,slide.final,speed])
  if(patch>.7)assert(speed/3.6/rate<29,'radius '+[m,tr,speed/3.6/rate])
  // Letting go of everything straightens the car up again.
  const lift=simulate(m,tr,()=>patch,t=>t<1.6?[.42,1]:[0,0],35/3.6,3.4,120,true)
  assert(abs(lift.final)<.1,'lift '+[m,tr,patch,lift.final])
  // Full lock and full throttle from a standstill is a doughnut.
  let turned=0;simulate(m,tr,()=>patch,(t,engine,car)=>{if(t>6)turned+=abs(car.omega)/120;return [1,1]},0,12,120,true)
  assert(turned>2*Math.PI,'doughnut '+[m,tr,patch,turned])
 }
 console.log('PASS throttle answers after',Math.round(1000*waits.reduce((a,b)=>a+b,0)/waits.length),'ms, slides hold and doughnuts turn')
}
// A slide takes a movement of the wheel. Left alone at full throttle the car
// keeps its course over patches of ice, and for a while with one side on ice.
{
 let widest=0
 for(const m of models)for(const tr of trimsOf(m))for(const start of [0,35/3.6])for(const [ground,most,time] of [[(x,z)=>.5+.5*sin(x*1.7+z*.9)*sin(z*.6+1),8,6],[x=>x<0?0:.9,25,2.5]]){
  let way=0,worst=0;const run=simulate(m,tr,ground,(t,engine,car)=>{way+=car.omega/120;worst=max(worst,abs(way));return [0,1]},start,time,120,true)
  worst*=180/Math.PI;widest=max(widest,worst);assert(worst<most&&run.peak<.09,'straight '+[m,tr,start,most,worst,run.peak])
 }
 console.log('PASS full throttle with the wheel straight, at most',Math.round(widest),'degrees off course')
}

function release(ticks,hot=60,rpm=4500,block=false){
 const u=new Driveline()
 for(let j=0;j<hot;j++)u.step(.01,true,false,rpm,1,1)
 for(let j=0;j<ticks;j++)u.step(.01,false,block,rpm,0,1)
 u.step(.01,true,false,rpm,.2,1)
 const bang=u.takePop()
 close(u.takePop(),0)
 for(let j=0;j<40;j++)u.step(.01,true,false,rpm,1,1)
 for(let j=0;j<20;j++)u.step(.01,false,false,rpm,0,1)
 u.step(.01,true,false,rpm,.2,1)
 if(bang)close(u.takePop(),0)
 return bang
}
for(const t of [0,1,9,11,33,50,100])close(release(t),0)
for(const t of [12,21,32])assert(release(t,35,3800)>0)
close(release(21,34),0);close(release(21,44,3799),0);close(release(21,60,4300,true),0)
console.log('PASS',models.length,'body styles, 3 or 4 tunes, 2 surfaces, boost, launch, brakes, turn symmetry, catch, reverse and timed lift')
