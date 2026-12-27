// Run with node tests/tyreChoice.mjs. Use the same rack, contact forces
// and body-frame velocity integration as the game.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'
import {compounds,fitTyres} from '../dist/tyreChoice.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'

const specs={...variants,...nineties,...classicSpecs,...winterModels}
const fleet=allModels.map(id=>new Chassis(id,specs[id]))
const types=['friction','studded','ice']
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
assert.deepEqual([...html.matchAll(/data-tyre="(\w+)"/g)].map(m=>m[1]),types)
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
function menu(track,expected,testing=false){
 const buttons=types.map(tyre=>({dataset:{tyre},setAttribute(name,on){
  if(name==='aria-pressed')this.pressed=String(on)
 }}))
 const fields={tyreName:{},tyreHint:{}}
 fitTyres({track,cars:fleet,buttons,get:k=>fields[k],testing})
 function check(id){
  assert.deepEqual(buttons.filter(b=>b.pressed==='true').map(b=>b.dataset.tyre),[id])
  assert.equal(fields.tyreName.textContent,compounds[id].name)
  assert.ok(fields.tyreHint.textContent.length)
  for(const car of fleet)for(const trim of trimsOf(car.model)){
   car.reset(trim)
   assert.equal(car.tyre,id)
  }
 }
 check(expected)
 return id=>{buttons.find(b=>b.dataset.tyre===id).onclick();check(id)}
}
menu('parkeringen','studded')('ice')
menu('skogen','ice')('studded')
menu('ammern','ice')('friction')
menu('parkeringen','ice')
menu('skogen','studded')
menu('ammern','friction')
menu('parkeringen','studded',true)
menu('parkeringen','ice')
for(const key of storage.keys())storage.set(key,'__proto__')
menu('skogen','ice')
delete globalThis.localStorage
menu('parkeringen','studded')('friction')

// A polished surface, an icy patch, rough gravel and packed snow. Start
// every run at 43 km/h with 23 degrees of sideslip and the same yaw rate.
// The driver reacts after 175 ms, eases the throttle, then unwinds the
// countersteer with a 100 ms delay as the car lines up.
const {sin,cos,abs,min,max,atan2,PI}=Math,rad=PI/180,dt=1/120
function recover(id,type,patch){
 const car=new Chassis(id,specs[id]),engine=new Driveline(id)
 car.setTyre(type)
 const speed=43/3.6,angle=23*rad,surface=()=>patch
 let pedal=.5,u=speed*cos(angle),v=speed*sin(angle),snap=0,lastBusy=0
 car.omega=.77;car.slip=angle;car.steer=.21
 for(const t of car.contacts){t.foot=patch;t.alpha=angle}
 const history=[]
 for(let i=0;i<480;i++){
  const slip=atan2(v,max(1.6,abs(u)))
  history.push(slip)
  const observed=history[max(0,i-12)]/rad
  const gas=i<21?.50:.10,turn=i<21?.35:-.76*min(1,max(0,(observed-5)/16))
  car.rack(dt,turn,false,true,u)
  pedal+=(gas-pedal)*(1-Math.exp(-dt*pedalRate(gas)))
  const spool=engine.step(dt,true,true,car.rpm,pedal,0)
  car.step(dt,u,v,0,0,0,1,surface,pedal,spool,0,false,false,false,0)
  const d=car.omega*dt,dx=u+dt*car.ax,dy=v+dt*car.ay
  u=cos(d)*dx-sin(d)*dy;v=sin(d)*dx+cos(d)*dy
  assert.ok(u>0&&Number.isFinite(slip+u+v+car.omega),id+' spun out on '+type)
  snap=max(snap,-slip/rad)
  if(abs(slip)>5*rad||abs(car.omega)>.15)lastBusy=(i+1)*dt
 }
 return {snap,lastBusy}
}
for(const patch of [-.45,-.08,.32,.65]){
 const values=types.map(type=>allModels.map(id=>recover(id,type,patch)))
 const means=values.map(batch=>batch.reduce((a,r)=>a+r.snap,0)/batch.length)
 assert.ok(means[0]>means[1]&&means[1]>means[2],'opposite slide on '+patch)
 assert.ok(values[1].concat(values[2]).every(r=>r.lastBusy<2),'late recovery on '+patch)
 if(patch===-.45)assert.ok(means[1]<6&&means[2]<3)
 console.log('Footing',patch,'mean opposite slide in degrees',means.map(n=>n.toFixed(2)))
}

// Check that the added grip doesn't rewrite the snow map, give a bonus
// on dry tarmac or prevent the handbrake from starting a drift.
for(const type of types){
 const car=new Chassis(745,specs[745])
 car.setTyre(type)
 for(const t of car.contacts)t.foot=t.x<0?-.45:1.5
 car.step(dt,10,0,0,0,0,1,x=>x<0?-.45:1.5,0,0,0,false,false,false,0)
 assert.equal(car.grip,.5)
 for(const t of car.contacts){
  const mu=t.cap/(9.81*t.weight*(1-.235*(t.weight-.25)))
  assert.ok(abs(mu-(t.x<0?.123+compounds[type].bite:.7005))<1e-10)
 }
 car.reset()
 let u=40/3.6,v=0,peak=0
 for(let i=0;i<240;i++){
  const lever=i>=36&&i<70
  car.rack(dt,i<70?.8:0,false,true,u)
  car.step(dt,u,v,0,0,0,1,()=>-.45,i<36?.2:0,0,0,false,lever,false,0)
  const d=car.omega*dt,dx=u+dt*car.ax,dy=v+dt*car.ay
  u=cos(d)*dx-sin(d)*dy;v=sin(d)*dx+cos(d)*dy
  peak=max(peak,car.slip/rad)
 }
 assert.ok(peak>20,type+' handbrake entry '+peak)
}
console.log('PASS tyre selection per track, 20 cars, slide recovery, split grip and handbrake')
// A straight stop, a standing start and one smooth turn with the same input.
// Initialise the contact patches so a newly spawned car does not spend the
// first metres transitioning from default snow onto the test surface.
function measure(type,patch,test,hz=120){
 const car=new Chassis(745,specs[745]),surface=()=>patch,h=1/hz
 car.setTyre(type)
 for(const t of car.contacts)t.foot=patch
 const launch=test==='launch',brake=test==='brake'
 let u=launch?0:40/3.6,v=0,distance=0,peak=0
 for(let i=1;i<=15*hz;i++){
  car.rack(h,test==='corner'?.35:0,false,true,u)
  car.step(h,u,v,0,0,0,1,surface,launch?1:0,0,0,brake,false,false,0)
  const d=car.omega*h,dx=u+h*car.ax,dy=v+h*car.ay
  distance+=(u+dx)*.5*h
  u=cos(d)*dx-sin(d)*dy;v=sin(d)*dx+cos(d)*dy
  if(brake&&u<=.1)return distance
  if(launch&&u>=30/3.6)return i*h
  peak=max(peak,abs(car.ay))
  if(test==='corner'&&i>=.8*hz)return peak
 }
 assert.fail(type+' '+test+' timed out on '+patch)
}
for(const patch of [-.45,-.08,.32,.65,1.5]){
 for(const test of ['brake','launch','corner']){
  const data=types.map(type=>measure(type,patch,test))
  const [plain,stud,race]=data,tag=test+' on '+patch
  for(const [i,type] of types.entries()){
   assert.ok(abs(data[i]/measure(type,patch,test,180)-1)<.015,type+' unstable '+tag)
  }
  if(patch===1.5){
   assert.equal(plain,stud,tag);assert.equal(stud,race,tag)
  }else if(test==='brake'){
   // Keep the gap on snow too, where the previous compounds were close.
   const fraction=patch<0?.80:.92
   assert.ok(stud<plain*fraction&&race<stud*fraction,tag)
  }else if(patch<0){
   if(test==='launch')assert.ok(stud<plain*.88&&race<stud*.80,tag)
   if(test==='corner')assert.ok(stud>plain*1.25&&race>stud*1.15,tag)
  }
  console.log('745',tag,data.map(n=>n.toFixed(2)))
 }
}
