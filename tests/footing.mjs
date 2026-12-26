// What lies on the ground, and what it takes to get the car sideways on it.
import assert from 'node:assert/strict'
import {createFooting,lap} from '../dist/footing.js'
import {roads} from '../dist/site.js'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {Driveline} from '../dist/driveline.js'
const {abs,atan2,cos,hypot,max,sin,PI}=Math
let seed=5077;const footing=createFooting(()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296))
assert(footing.map.every(v=>v>=-1&&v<=1))
// There is some of everything on the car park, and none of it takes over.
const share={};let n=0
for(let x=-73;x<75;x++)for(let z=-50;z<124;z++){const f=footing.at(x,z),k=f>.85?'bare':f>.45?'worn':f<-.75?'ice':f<-.3?'glazed':'snow';share[k]=(share[k]??0)+1;n++}
for(const k of ['bare','worn','ice','glazed','snow']){share[k]/=n;assert(share[k]>.04&&share[k]<.6,k+' '+share[k])}
// The way round the car park holds all the way.
for(let i=1;i<lap.length;i++)for(let t=0;t<=1;t+=.1){const f=footing.at(lap[i-1][0]+(lap[i][0]-lap[i-1][0])*t,lap[i-1][1]+(lap[i][1]-lap[i-1][1])*t);assert(f>.5,'lap '+i+' '+f)}
// Roads hold better than snow, apart from a few places.
let good=0,all=0
for(const {kind,pts} of roads)if(kind==='street'||kind==='main')for(let i=1;i<pts.length;i++)for(let t=0;t<1;t+=.05){const x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,z=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t;if(x<-110||x>290||z<-285||z>220)continue;all++;good+=footing.at(x,z)>.45}
assert(good/all>.7&&good/all<.97,'roads '+good/all)

function drive(foot,start,control,seconds){
 const c=new Chassis(745,variants[745]),e=new Driveline(745),dt=1/120;let u=start/3.6,v=0,p=0,yaw=0,widest=0,round=0
 for(let i=0;i<seconds*120;i++){
  const [turn,gas,hand=false]=control(i*dt);c.rack(dt,turn,false,true,u);p+=(gas-p)*(1-Math.exp(-dt*pedalRate(gas)))
  c.step(dt,u,v,0,0,0,1,()=>foot,p,e.step(dt,!!gas,hand||gas>0&&gas<.87,c.rpm,p,0),0,false,hand,false,0)
  const d=c.omega*dt,a=u+dt*c.ax,b=v+dt*c.ay;u=cos(d)*a-sin(d)*b;v=sin(d)*a+cos(d)*b;yaw+=d;widest=max(widest,abs(atan2(v,u))*180/PI);round=max(round,abs(yaw)*180/PI)
 }
 return {widest,round}
}
const gas=t=>[.1,t<.4?.3:1],wheel=t=>[.55,t<.4?.3:1],flick=t=>t<.5?[-.7,.2]:t<1.1?[.9,0]:[.55,1],lever=t=>t<.3?[.8,.2]:t<1.5?[.8,0,true]:[0,0]
const [ice,glazed,snow,worn,bare]=[[-1,.6],[-.55,.6],[0,.65],[.62,.65],[1,.65]].map(([f,s])=>f>0?(s+(.85-s)*f)*(1-f)+1.5*f:s*(1-Math.min(1,-1.6*f))+.45*f)
const angle=(foot,how,speed=36)=>drive(foot,speed,how,4).widest
for(const f of [ice,glazed])assert(angle(f,gas)>20,'throttle alone '+f)
assert(angle(snow,gas)<10&&angle(snow,wheel)>25,'packed snow')
for(const f of [worn,bare])assert(angle(f,wheel)<20&&angle(f,flick,40)>28,'dry ground '+[f,angle(f,wheel),angle(f,flick,40)])
// The handbrake turns the car more the less there is to stand on.
const turns=[ice,glazed,snow,worn].map(f=>drive(f,45,lever,5).round)
for(let i=1;i<turns.length;i++)assert(turns[i-1]>turns[i]+8,'handbrake '+turns)
assert(turns[0]>250)
// Backwards the nose goes the other way, on every kind of ground.
for(const f of [ice,glazed,snow,worn]){
 const c=new Chassis(745,variants[745]);let u=-20/3.6,v=0,yaw=0
 for(let i=0;i<192;i++){c.rack(1/120,.8,false,true,u);c.step(1/120,u,v,0,0,0,1,()=>f,0,0,0,0,i>36,i<=36,0);const d=c.omega/120,a=u+c.ax/120,b=v+c.ay/120;u=cos(d)*a-sin(d)*b;v=sin(d)*a+cos(d)*b;yaw+=d}
 assert(yaw<-.2,'handbrake in reverse '+f+' '+yaw)
}
console.log('PASS five kinds of ground,',Object.entries(share).map(([k,v])=>k+' '+Math.round(100*v)+' %').join(', ')+', handbrake',turns.map(Math.round).join(', '),'degrees')
