// Tow the car at walking pace. Only longitudinal speed at the centre of
// gravity is fixed. Let the tyre forces determine lateral speed and yaw.
import assert from 'node:assert/strict'
import {Chassis} from '../dist/chassis.js'
import {specification,trimsOf} from '../dist/specifications.js'
import {allModels,classicSpecs} from '../dist/classics.js'
import {variants} from '../dist/coachwork.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'

const fleet={...variants,...nineties,...classicSpecs,...winterModels}
const {abs,sin,cos,hypot,PI}=Math,dt=1/120,road=()=>.85
function diameter(model,trim,u,dir){
 const c=new Chassis(model,fleet[model])
 c.reset(trim)
 const outer=c.contacts.find(t=>t.front&&t.x*dir>0)
 const path=[]
 let x=0,z=0,yaw=0,v=0,start
 for(let i=0;i<12/dt;i++){
  const sn=sin(yaw),cs=cos(yaw)
  c.rack(dt,dir,false,true,u)
  c.step(dt,u,v,x,z,sn,cs,road,0,0,trim,0,false,u<0,0)
  const d=c.omega*dt,side=v+dt*c.ay
  v=sin(d)*u+cos(d)*side
  yaw+=d
  // The world position in game.js is halfway between the axles.
  x+=dt*(-sn*u+cs*side)+c.offset*(sin(yaw)-sn)
  z+=dt*(-cs*u-sn*side)+c.offset*(cos(yaw)-cs)
  if(i<3/dt)continue
  start??=yaw
  if((yaw-start)*dir*Math.sign(u)>=path.length*PI/4){
   path.push([x+outer.x*cos(yaw)-c.base*.5*sin(yaw),z-outer.x*sin(yaw)-c.base*.5*cos(yaw)])
   if(path.length===3)break
  }
 }
 assert.equal(path.length,3,`No quarter turn for ${model}/${trim} at ${u} m/s, lock ${dir}`)
 // Fit the circle through three outside front hub positions. Each kerb
 // touches the outer edge, half a tyre width beyond the hub path.
 const [[a,b],[p,q],[r,s]]=path
 const twiceArea=abs((p-a)*(s-b)-(q-b)*(r-a))
 return hypot(a-p,b-q)*hypot(a-r,b-s)*hypot(p-r,q-s)/twiceArea+c.spec.width
}

for(const model of allModels)for(const trim of trimsOf(model))for(const u of [1.4,-1.4]){
 const left=diameter(model,trim,u,1),right=diameter(model,trim,u,-1)
 const {circle}=specification(model,trim),label=`${model}/${trim} at ${u} m/s`
 assert(abs(left-right)<1e-6,`${label} asymmetric circles ${left} / ${right}`)
 for(const d of [left,right])assert(abs(d-circle)<(u>0?.10:.15),`${label} expected ${circle} m, got ${d} m`)
}
console.log('PASS kerb-to-kerb turns in both directions, forward and reverse, all models and trims')

// A shorter rack reaches a given fraction of travel earlier, even
// when that car needs more room for a U-turn at full lock.
function response(model,trim=0){
 const car=new Chassis(model,fleet[model])
 car.reset(trim)
 const timeTo=(command,limit)=>{
  for(let i=1;i<=120;i++){
   car.rack(dt,command,false,true,1.4)
   if(command?car.steer>=limit:car.steer<=limit)return i*dt
  }
  assert.fail('No response from '+model)
 }
 const turn=timeTo(1,.9)
 for(let i=0;i<120;i++)car.rack(dt,1,false,true,1.4)
 const lock=car.roadAngle
 assert(abs(lock-car.lock)<1e-8)
 assert(car.contacts[0].angle>lock&&car.contacts[2].angle<lock)
 const unwind=timeTo(0,.1)
 car.reset(trim)
 assert.equal(car.roadAngle,0)
 return {turn,unwind,lock}
}
const tesla=response(2026),estate=response(745),volvo=response(144)
assert(tesla.turn<estate.turn&&estate.turn<volvo.turn)
assert(tesla.unwind<estate.unwind&&estate.unwind<=volvo.unwind)
assert(tesla.lock<estate.lock&&estate.lock<volvo.lock)
assert(response(850,1).lock<response(850,0).lock)
const y=new Chassis(2026,fleet[2026])
for(const [trim,front,rear,width] of [[0,1.655,1.655,.235],[2,1.636,1.622,.275],[1,1.636,1.636,.255],[0,1.655,1.655,.235]]){
 y.reset(trim)
 assert.deepEqual(y.contacts.map(t=>t.x),[-front/2,-rear/2,front/2,rear/2])
 assert.equal(y.spec.rearWidth??y.spec.width,width)
}
console.log('PASS model-specific rack response, inner/outer angle and trim changes')
