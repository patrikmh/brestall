import assert from 'node:assert/strict'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'
import {specification,torqueAt,crankTorque,engineLabel,trimsOf,charged,DIESEL} from '../dist/specifications.js'
import {models,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'

const bodies={...variants,...classicSpecs,...nineties}
const close=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<=tol,`${a} vs ${b}`)
const ratings=[
 // Model, trim, Nm, rpm, kW, rpm, final drive, turns lock-to-lock
 [544,0,132.4,2600,50,4500,4.10,3.75],
 [144,0,157,2300,60.3,4700,4.10,4],
 [145,0,157,2300,60.3,4700,4.10,4],
 [244,0,185,2750,85,5400,3.73,3.5],
 [245,0,185,2750,85,5400,3.73,3.5],
 [744,0,185,2750,85,5400,3.91,3.5],
 [745,0,185,2750,85,5400,3.91,3.5],
 [940,0,185,2950,96,5500,4.10,3.5],
 [945,0,185,2950,96,5500,4.10,3.5],
 [850,0,220,3300,125,6200,2.74,3.2],
 [855,0,220,3300,125,6200,2.74,3.2],
 [244,3,140,2800,60,4800,3.54,3.5],
 [245,3,140,2800,60,4800,3.54,3.5],
 [744,1,254,2900,119.3,5300,3.73,3.5],
 [745,1,254,2900,119.3,5300,3.73,3.5],
 [940,1,264,3450,121,4800,3.73,3.5],
 [945,1,264,3450,121,4800,3.73,3.5],
 [850,1,300,2000,166,5200,2.54,3.2],
 [855,1,300,2000,166,5200,2.54,3.2]
]
assert.deepEqual(new Set(ratings.filter(r=>!r[1]).map(r=>r[0])),new Set(models))
for(const [id,tr,nm,at,kw,rev,final,turns] of ratings){
 const c=new Chassis(id,bodies[id])
 c.reset(tr)
 const e=c.engine,full=rpm=>crankTorque(c.spec,rpm,2,tr,1)
 close(c.final,final)
 close(c.travel,turns*Math.PI)
 close(full(at),nm)
 close(e.at,at)
 close(e.powerAt,rev)
 close(e.kw,kw)
 const power=rpm=>full(rpm)*rpm*Math.PI/30000
 close(power(rev),kw,e.code==='B5234T'?2.7:.01)
 for(let rpm=e.idle;rpm<=e.limit;rpm+=10){
  assert(full(rpm)>0&&full(rpm)<=nm+1e-6)
  assert(power(rpm)<=kw+.01)
 }
 assert.equal(torqueAt(e,e.limit+1),0)
 assert(engineLabel(id,tr).includes(e.code))
 if(charged(tr)){
  assert(full(at)>crankTorque(c.spec,at,2,tr,0))
  assert.equal(new Driveline(id).boostRPM,at)
 }
 for(let i=0;i<100;i++)c.rack(1/120,1,true,false,0)
 const circle=2*c.base/Math.sin(c.contacts[2].angle)+c.spec.width
 close(circle,c.fwd&&tr?10.6:c.spec.circle)
 c.reset(0)
 assert.equal(c.engine,specification(id).engine)
 assert.equal(c.gear,1)
 close(c.rpm,c.engine.idle)
}
const pairs=[[144,145],[244,245],[744,745],[940,945],[850,855]]
for(const [sedan,estate] of pairs){
 const a=specification(sedan),b=specification(estate)
 assert(a.mass<b.mass&&a.engine===b.engine)
 assert(a.share>=b.share)
}
assert.deepEqual(specification(744).gears,[2.09,2.48,1.48,1,.73])
assert.deepEqual(specification(745).gears,[2.21,2.45,1.45,1,.69])
assert(specification(245).rolling>specification(244).rolling)
for(const id of [850,855]){
 const t=specification(id,1)
 for(const rpm of [2000,3300,4500,5200]){
  close(crankTorque(t,rpm,1,1,1),259)
  close(crankTorque(t,rpm,2,1,1),300)
 }
}
// The diesel is there for the 240 only. Nothing blows into it, it is heavier
// than the B230F and most of that is over the front wheels.
for(const id of models)assert.deepEqual(trimsOf(id),id===244||id===245?[0,DIESEL,1,2]:[0,1,2])
assert.equal(charged(DIESEL),false)
for(const id of [244,245]){
 const oil=specification(id,DIESEL),petrol=specification(id)
 assert(oil.mass>petrol.mass&&oil.share>petrol.share&&oil.engine.diesel&&!petrol.engine.diesel)
 for(const rpm of [900,2800,4800])close(crankTorque(oil,rpm,2,DIESEL,1),crankTorque(oil,rpm,2,DIESEL,0))
 // Flat out for a second, then a lift and the pedal again: no boost, no bang.
 const unit=new Driveline(id);for(let i=0;i<240;i++)unit.step(1/120,true,false,4600,1,DIESEL)
 assert(unit.spool===0&&unit.pressure<=0)
 for(let i=0;i<24;i++)unit.step(1/120,false,false,4300,0,DIESEL);unit.step(1/120,true,false,4300,1,DIESEL);assert.equal(unit.takePop(),0)
}
console.log('PASS',ratings.length,'factory drivetrains, torque, power, gearing, steering, trim reset, diesel and T-5 first gear')

// Unobstructed packed snow, no drifts or extra depth. Run the same closed
// loop as game.js, including pedal smoothing, RPM, spool and shifts.
function launch(model,trim,hz=120){
 const c=new Chassis(model,bodies[model]),unit=new Driveline(model)
 c.reset(trim)
 const dt=1/hz,snow=()=>1,shifts=[]
 let v=0,gas=0,t40,t80,t100
 for(let i=0;i<26*hz;i++){
  gas+=(1-gas)*(1-Math.exp(-dt*pedalRate(1)))
  const spool=unit.step(dt,true,false,c.rpm,gas,trim)
  const gear=c.gear
  c.rack(dt,0,false,true,v)
  c.step(dt,v,0,0,0,0,1,snow,gas,spool,trim,0,false,false,0)
  v+=c.ax*dt
  if(c.gear!==gear){
   assert.equal(c.gear,gear+1,'gear hunting on '+model+' trim '+trim)
   shifts.push(v*3.6)
  }
  assert(c.rpm<=c.engine.limit&&v>=0&&c.ay===0)
  if(v*3.6>=40)t40??=(i+1)*dt
  if(v*3.6>=80)t80??=(i+1)*dt
  if(v*3.6>=100)t100??=(i+1)*dt
 }
 assert(t40<t80&&t80<t100&&shifts.length>=2)
 return {t40,t80,t100,shifts}
}
const times={}
for(const id of models){
 const [a,b,c]=[0,1,2].map(tr=>launch(id,tr))
 times[id]=a
 assert(a.t80>b.t80&&b.t80>c.t80)
 close(a.t80,launch(id,0,180).t80,.06)
 console.log(id,'0–40 / 0–80 / 0–100 km/h (s)',...[a.t40,a.t80,a.t100].map(t=>t.toFixed(2)))
}
for(const id of [244,245]){
 const oil=launch(id,DIESEL)
 assert(oil.t80>1.15*times[id].t80,'the diesel is the slow one')
 console.log(id,'diesel 0–40 / 0–80 / 0–100 km/h (s)',...[oil.t40,oil.t80,oil.t100].map(t=>t.toFixed(2)))
}
for(const id of [144,145]){
 close(times[id].shifts[0],60,1)
 close(times[id].shifts[1],95,1)
}
close(times[744].shifts[0],59,1)
close(times[744].shifts[1],102,1)
assert(times[850].t80<times[940].t80&&times[940].t80<times[745].t80)
for(const [sedan,estate] of pairs)assert(times[sedan].t80<times[estate].t80)
console.log('PASS 35 packed snow runs, no gear hunting, workshop shifts and 120/180 Hz comparison')
