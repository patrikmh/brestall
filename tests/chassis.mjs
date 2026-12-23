// Run from the repository root with node tests/chassis.mjs (Node 24).
import assert from 'node:assert/strict'
import {Chassis,travel} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {Driveline} from '../dist/driveline.js'
import {Motor} from '../dist/motor.js'
const {abs,sin,cos,max,min,hypot}=Math
const close=(a,b,tol=1e-6)=>assert(abs(a-b)<=tol,`Expected ${b}, measured ${a}`)
const simulate=(model,trim,patch,control,start,seconds,hz=120)=>{
 const car=new Chassis(model,variants[model]),engine=new Driveline()
 let u=start,v=0,s=0,dt=1/hz,pedal=0,lastG=1,changes=0
 let peak=0,pops=0,lock=-1,pressure=-1,maxRpm=0
 for(let i=0;i<seconds*hz;i++){
  const t=i/hz,[turn,gas,hand=false,brake=false,back=false]=control(t,engine)
  car.rack(dt,turn,false,false,u)
  pedal+=(gas-pedal)*(1-Math.exp(-dt*(gas?22:33)))
  const factor=engine.step(dt,!!gas,hand||brake||back||gas>0&&gas<.87,car.rpm,pedal,trim)
  car.step(dt,u,v,0,-s,0,1,patch,pedal,factor,trim,brake,hand,back,0)
  const d=car.omega*dt,dx=u+dt*car.ax,dy=v+dt*car.ay
  u=cos(d)*dx-sin(d)*dy;v=sin(d)*dx+cos(d)*dy
  s+=hypot(u,v)*dt
  if(engine.takePop())pops++
  maxRpm=max(maxRpm,car.rpm)
  pressure=max(pressure,engine.pressure)
  if(car.gear!==lastG){assert(t-lock>=.57);changes++;lastG=car.gear;lock=t}
  assert(Number.isFinite(u+v+car.omega+car.rpm+car.roll+car.pitch))
  assert(abs(car.omega)<=2.36&&car.gear>0&&car.gear<=4&&car.rpm<=6200)
  peak=max(peak,abs(car.slip))
 }
 return {u,v,peak,final:car.slip,s,pops,changes,pressure,maxRpm}
}

const ice=()=>0,snow=()=>1
close(travel/Math.PI,3.5)
for(const m of [244,245,744,745]){
 const rack=new Chassis(m,variants[m])
 for(let i=0;i<70;i++)rack.rack(1/120,1,true,false,0)
 const wheel=rack.contacts[2]
 const diameter=2*(rack.base/Math.sin(wheel.angle)+.0925)
 close(diameter,m<500?9.8:9.9)
 assert(rack.contacts[0].angle>wheel.angle)
 for(let i=0;i<120;i++)rack.rack(1/120,0,false,false,8)
 close(rack.steer,0)
 const stopping=()=>[0,0,false,true]
 const iceStop=simulate(m,0,ice,stopping,40/3.6,7)
 const snowStop=simulate(m,0,snow,stopping,40/3.6,7)
 assert(iceStop.s>1.8*snowStop.s&&abs(iceStop.u)<.001&&abs(snowStop.u)<.001)
 const drift=dir=>t=>t<.2?[0,.2]:t<.86?[dir*.68,1]:t<1.53?[-dir*.71,.19]:[0,.12]
 const peaks=[]
 for(const tr of [0,1,2]){
  for(const path of [snow,ice]){
   const launch=simulate(m,tr,path,()=>[0,1],0,18)
   assert(launch.changes>0&&launch.maxRpm>=3800&&launch.pops===0)
   close(launch.v,0)
   if(tr===0)close(launch.pressure,0)
   else close(launch.pressure,tr===2?1.36:.78,.005)
   const left=simulate(m,tr,path,drift(1),11,5)
   const right=simulate(m,tr,path,drift(-1),11,5)
   close(left.peak,right.peak);close(left.u,right.u)
   assert(left.peak>.095&&abs(left.final)<.022)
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
    assert.equal(fire.pops,1,[m,tr,path.name,hz,lift].join(' '))
   }
  }
 }
 console.log(m,'lock',diameter.toFixed(2),'peak slide (deg)',peaks.map(x=>+x.toFixed(1)),'stopping m',snowStop.s.toFixed(1),iceStop.s.toFixed(1))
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
for(const rate of [44100,48000]){
 const plain=new Motor(rate),pop=new Motor(rate)
 const len=Math.floor(rate/2),a=new Float32Array(len),b=new Float32Array(len)
 for(const motor of [plain,pop])motor.set({rpm:4300,trim:1,boost:.7,throttle:1})
 pop.set({pop:1});plain.write(a);pop.write(b)
 let diff=0
 for(let i=0;i<len;i++){
  assert(Number.isFinite(b[i])&&abs(b[i])<1)
  diff=max(diff,abs(a[i]-b[i]))
  if(i>=len-300)close(a[i],b[i],.001)
 }
 assert(diff>.3)
}
console.log('PASS 4 body styles, 3 tunes, 2 surfaces, boost, launch, brakes, turn symmetry, catch, reverse, timed lift and PCM transients')
