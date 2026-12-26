import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {classicSpecs,allModels} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {trimsOf} from '../dist/specifications.js'
import {chassisLine} from '../dist/suspension.js'

const bodies={...variants,...classicSpecs,...nineties,...winterModels}
const split=x=>x<0?-.3:1
// A bench isolates a single effect at constant speed and wheel load.
function bench(model,{trim=0,u=6,v=0,gas=1,steer=0,brake=0,park=false,ground=0,hz=120}={}){
 const c=new Chassis(model,bodies[model])
 c.reset(trim)
 const surface=typeof ground==='function'?ground:()=>ground
 for(let i=0;i<hz;i++){
  c.rack(1/hz,steer,false,true,u)
  c.step(1/hz,u,v,0,0,0,1,surface,gas,0,trim,brake,park,u<0,0)
 }
 return c
}

const withABS=[940,945,850,855,1036,1300,2026,960]
assert.equal(allModels.length,20)
for(const model of allModels)for(const trim of trimsOf(model)){
 const car=bench(model,{trim,gas:0,brake:1})
 assert.equal(car.absActive>0,withABS.includes(model),model+' ABS')
 const front=car.contacts.filter(t=>t.front)
 // The unassisted fronts lock on ice. ABS keeps each of them rolling.
 for(const t of front)assert.equal(t.velocity>3,withABS.includes(model),model+' front velocity')
 assert.equal(car.stability>0,withABS.includes(model))
 assert.equal(car.drivePower+car.regenPower+car.regen,0)
 assert.equal(bench(model,{trim,gas:0,brake:.2}).absActive,0)
}

// Split grip only. TRACS brakes a driven front wheel from walking pace.
// The mechanical locker needs 5 km/h, and also works in reverse.
for(const model of [850,855,940,945,960]){
 const low=bench(model,{ground:split}),front=low.fwd
 assert(low.crossLock>.9,model+' transfer')
 assert.equal(low.stability>.9,front)
 assert.equal(low.tc,0)
 assert.equal(bench(model,{ground:split,u:1}).crossLock>.9,front)
 assert.equal(bench(model,{ground:split,u:11.2}).crossLock,0)
 assert.equal(bench(model,{ground:split,trim:2}).crossLock,0)
 assert.equal(bench(model).crossLock,0)
 if(!front)assert(bench(model,{ground:split,u:-2}).crossLock>.9)
}
assert.equal(bench(1300).tune.lock,.45)
assert.match(chassisLine(2026,0,bodies[2026].base),/antispinn, antisladd/)
assert.match(chassisLine(850,0,bodies[850].base),/TRACS/)
assert.match(chassisLine(960,0,bodies[960].base),/automatisk diffspärr/)

for(const hz of [120,180]){
 const ice=bench(2026,{hz}),dry=bench(2026,{hz,ground:2})
 assert(ice.tc>.5 && ice.tc>dry.tc+.4 && ice.spin<1.5)
 assert(bench(1036,{hz}).spin>ice.spin*4)
 assert(ice.drivePower>0&&ice.regenPower===0&&ice.regen===0)
 assert(bench(2026,{hz,u:-3}).drivePower>0)
 const lift=bench(2026,{hz,gas:0,ground:1})
 assert(lift.regenPower>0&&lift.regen>.65&&lift.drivePower===0)
 assert(bench(2026,{hz,gas:0}).regen<lift.regen*.55)
 assert.equal(bench(2026,{hz,gas:0,u:0}).regen,0)
 const stop=bench(2026,{hz,park:true})
 assert(stop.ax<0&&stop.absActive>0&&stop.contacts.every(t=>t.velocity>0))
 assert.equal(stop.drivePower+stop.regenPower,0)
 assert(bench(745,{hz,park:true}).contacts.every(t=>t.front||!t.velocity))
 const left=bench(2026,{hz,v:2}),right=bench(2026,{hz,v:-2})
 assert(left.esc>0&&Math.abs(left.esc+right.esc)<1e-8)
 assert(left.omega<0&&Math.abs(left.omega+right.omega)<1e-8)
 for(const car of [ice,dry,lift,stop,left,right]){
  for(const key of ['tc','absActive','stability','drivePower','regenPower','regen']){
   assert(car[key]>=0&&car[key]<=1)
  }
  car.reset()
  assert.equal(car.regen+car.regenPower+car.drivePower+car.stability+car.tc+car.absActive+Math.abs(car.esc),0)
 }
}
console.log('PASS 20 cars, ABS, split grip, TRACS, low-speed lockers, EV traction and stability, lift-off and emergency braking')
