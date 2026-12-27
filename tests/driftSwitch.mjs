import assert from 'node:assert/strict'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline,opening} from '../dist/driveline.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'

const fleet={...variants,...nineties,...classicSpecs,...winterModels}
const {PI,abs,atan2,cos,exp,min,max,sin}=Math,rad=PI/180
const ice=()=>-.45

// Begin as in slideControl. When going back on the gas, leave a
// little stick travel for half a second, or make a deliberate S turn.
function transfer(model,trim,tyre,lock,hz=120,dir=1){
 const car=new Chassis(model,fleet[model]),unit=new Driveline(model),dt=1/hz
 car.reset(trim);car.setTyre(tyre)
 car.slip=dir*21*rad;car.steer=dir*.22;car.omega=dir*.72
 for(const t of car.contacts){t.foot=ice();t.alpha=car.slip}
 let u=12*cos(car.slip),v=12*sin(car.slip),pedal=.76,back=-1,peak=0,crossed=null
 car.rpm=car.gears[1]*car.final*u*30/(PI*car.rolling)
 const history=[]
 for(let i=0;i<3*hz;i++){
  const angle=dir*atan2(v,max(abs(u),1.6))/rad
  history.push(angle)
  const seen=history[max(0,i-Math.round(.15*hz))]
  if(back<0&&seen<10)back=i
  const first=i<.2*hz
  const steer=first?.34:back<0?-.78*min(1,max(0,(seen-5)/16)):i-back<hz/2?-lock:0
  const foot=first||back>=0?.76:.50
  pedal+=(opening(foot,car.cruise,model,trim)-pedal)*(1-exp(-dt*pedalRate(true)))
  car.rack(dt,dir*steer,false,true,u)
  const spool=unit.step(dt,true,false,car.rpm,pedal,trim)
  car.step(dt,u,v,0,0,0,1,ice,pedal,spool,trim,0,false,false,0)
  const d=car.omega*dt,du=u+dt*car.ax,dv=v+dt*car.ay
  u=cos(d)*du-sin(d)*dv;v=sin(d)*du+cos(d)*dv
  if(angle< -10&&crossed===null)crossed=(i-back)*dt
  peak=max(peak,-angle)
 }
 assert(back>0&&car.steer===0&&u>0&&Number.isFinite(peak+u+v+car.omega))
 return {peak,crossed}
}

for(const tyre of ['friction','studded','ice']){
 const peaks=allModels.flatMap(m=>trimsOf(m).map(t=>transfer(m,t,tyre,.08).peak))
 const mean=peaks.reduce((a,b)=>a+b)/peaks.length,worst=max(...peaks)
 console.log(tyre,peaks.length,'mean',mean.toFixed(2),'worst',worst.toFixed(2))
 assert(peaks.length===62&&mean<6&&worst<13)
 // Half a second of deliberate steering must still start the next slide.
 for(const model of [544,745,1036])for(const hz of [120,180]){
  const next=transfer(model,0,tyre,.6,hz)
  const other=transfer(model,0,tyre,.6,hz,-1)
  assert(next.peak>20&&next.crossed>0&&next.crossed<.95)
  assert(abs(next.peak-other.peak)<1e-8)
  const slight=transfer(model,0,tyre,.08,hz)
  assert(slight.peak<10&&slight.crossed===null)
 }
}
console.log('PASS small steering offset and deliberate transitions on ice')
