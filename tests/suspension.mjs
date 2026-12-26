// What the car stands on has to show in how it drives, for every car and tune.
import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {suspension,chassisLine} from '../dist/suspension.js'
import {trimsOf,DIESEL} from '../dist/specifications.js'
import {models,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {manner} from '../dist/menu.js'

const bodies={...variants,...classicSpecs,...nineties},dt=1/120
const {abs,max,sin,cos,hypot}=Math
function run(model,trim,ground,control,u,seconds){
 const car=new Chassis(model,bodies[model]);car.reset(trim)
 let v=0,way=0,roll=0,slip=0,late=0
 for(let i=0;i<seconds*120;i++){
  const [turn,gas,brake=0]=control(i*dt)
  car.rack(dt,turn,false,true,u);car.step(dt,u,v,0,0,0,1,()=>ground,gas,0,trim,brake,false,false,0)
  const d=car.omega*dt,x=u+dt*car.ax,y=v+dt*car.ay
  u=cos(d)*x-sin(d)*y;v=sin(d)*x+cos(d)*y;way+=hypot(u,v)*dt
  roll=max(roll,abs(car.roll));slip=max(slip,abs(car.slip));if(i===35)late=car.omega
  assert(Number.isFinite(u+v+car.omega+car.roll+car.pitch))
 }
 return {way,roll,slip,late,turn:car.omega,u}
}
const V=40/3.6,result={}
for(const m of models){
 const lean=[],turn=[],stop=[]
 for(const tr of [0,1,2]){
  const bend=run(m,tr,.7,()=>[.5,.25],V,.8)
  lean.push(bend.roll);turn.push(bend.late);stop.push(run(m,tr,1,()=>[0,0,1],V,6).way)
 }
 // Each step up leans less and stops no later. A tuned car turns in quicker.
 assert(lean[0]>1.04*lean[1]&&lean[1]>1.3*lean[2],'lean '+m+' '+lean)
 assert(turn[1]>turn[0]&&turn[2]>turn[0],'turn-in '+m+' '+turn)
 assert(stop[0]>stop[1]&&stop[1]>stop[2],'stop '+m+' '+stop)
 result[m]={lean,turn,stop}
 // Two wheels on one shaft resist a bend. Everything else rolls through it.
 assert.equal(suspension(m,0).lock,0);assert.equal(suspension(m,2).lock,nineties[m]?.fwd?.5:1)
 for(const tr of trimsOf(m)){
  const s=suspension(m,tr),car=new Chassis(m,bodies[m]);car.reset(tr)
  for(const x of Object.values(car.tune))if(typeof x==='number')assert(Number.isFinite(x))
  assert(s.front>0&&s.rear>0&&car.tune.carried>.4&&car.tune.carried<.62)
  assert.match(chassisLine(m,tr,car.base),/^Hjulbas 2,\d\d m, fjädrar cirka \d+\/\d+ N\/mm/)
 }
 assert.equal(new Set([0,1,2].map(tr=>manner(m,tr))).size,3)
}
// The estates carry stiffer rear springs and answer later than the sedans.
for(const m of [144,244,744,940,850]){
 assert(suspension(m+(m===940||m===850?5:1)).rear>suspension(m).rear)
 assert(result[m].turn[0]>result[m+(m===940||m===850?5:1)].turn[0])
}
assert(result[544].lean[0]>1.8*result[744].lean[0])
// The short PV turns in quicker than any other, the long 245 is the slowest.
for(const m of models)assert(result[544].turn[0]>=result[m].turn[0]&&result[245].turn[0]<=result[m].turn[0])
// Drums need the longest road and ABS leaves some steering with the pedal down.
for(const m of models)assert(result[544].stop[0]>=result[m].stop[0])
const steered=m=>run(m,0,.8,()=>[.6,0,1],V,.7).turn
assert(steered(940)>1.25*steered(744),'abs '+[steered(940),steered(744)])
// The six of the diesel sits on the heavy front springs.
for(const m of [244,245])assert(suspension(m,DIESEL).front>suspension(m).front&&suspension(m,DIESEL).rear===suspension(m).rear)
console.log('PASS springs, bars, brakes and differentials:',models.length,'cars lean, turn in and stop in their own way, and differently in every tune')
