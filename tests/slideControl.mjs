import assert from 'node:assert/strict'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline,opening} from '../dist/driveline.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'
const fleet={...variants,...nineties,...classicSpecs,...winterModels}
const {sin,cos,abs,min,max,atan2,PI,exp}=Math,rad=PI/180

// Ease to half throttle 200 ms into a slide. Unwind with 150 ms delay
// and reapply 76% at the first observation below ten degrees. Keep
// pulling after that first catch without a second steering correction.
function run(model,tyre,patch,trim,hz,dir=1,hold=false){
 const c=new Chassis(model,fleet[model]),unit=new Driveline(model),dt=1/hz,road=()=>patch
 c.reset(trim); c.setTyre(tyre)
 c.slip=dir*21*rad;c.steer=dir*.22;c.omega=dir*.72
 for(const t of c.contacts){t.foot=patch;t.alpha=c.slip}
 let u=12*cos(c.slip),v=12*sin(c.slip),snap=0,peak=0,pedal=.76,restore=false
 c.rpm=c.gears[1]*c.final*u*30/(PI*c.rolling)
 const history=[]
 for(let i=0;i<3*hz;i++){
  const t=i/hz,angle=dir*atan2(v,max(abs(u),1.6))/rad
  history.push(angle)
  const delayed=history[max(0,i-Math.round(.15*hz))]
  const first=t<.2
  const steer=first?.34:hold?-1:-.78*min(1,max(0,(delayed-5)/16))
  if(delayed<10)restore=true
  const foot=(first||restore)?.76:.5
  pedal+=(opening(foot,c.cruise,model,trim)-pedal)*(1-exp(-dt*pedalRate(foot>0)))
  c.rack(dt,dir*steer,false,true,u)
  const spool=unit.step(dt,foot>0,false,c.rpm,pedal,trim)
  c.step(dt,u,v,0,0,0,1,road,pedal,spool,trim,0,false,false,0)
  const d=c.omega*dt,du=u+dt*c.ax,dv=v+dt*c.ay
  u=cos(d)*du-sin(d)*dv;v=sin(d)*du+cos(d)*dv
  peak=max(peak,angle);snap=max(snap,-angle)
 }
 assert(restore&&peak>21&&Number.isFinite(snap+v+u+c.omega))
 if(!hold)assert.equal(c.steer,0)
 c.reset(trim);assert.equal(c.unwinding,0)
 return snap
}
const mean=a=>a.reduce((x,y)=>x+y)/a.length
for(const hz of [120,180])for(const patch of [-.45,.65]){
 let prev=Infinity
 for(const tyre of ['friction','studded','ice']){
  const snaps=allModels.flatMap(m=>trimsOf(m).map(trim=>run(m,tyre,patch,trim,hz)))
  const average=mean(snaps)
  console.log(hz,patch,tyre,'mean',average.toFixed(2),'worst',max(...snaps).toFixed(2))
  assert.equal(snaps.length,62)
  assert(average<prev&&average<(patch<0?5:3)&&max(...snaps)<12)
  prev=average
 }
 const drift=dir=>run(745,'studded',patch,0,hz,dir)
 assert(abs(drift(-1)-drift(1))<1e-8)
 // Keeping opposite lock still starts a fresh slide.
 assert(run(745,'studded',patch,0,hz,1,true)>25)
}
console.log('PASS partial lift and reapplication on 62 configurations')
