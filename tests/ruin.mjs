// What a crash leaves behind on the surroundings, and that nothing solid can be
// driven through. Run from the checkout with node tests/ruin.mjs (Node 24).
import assert from 'node:assert/strict'
import {kinds} from '../dist/yardkit.js'
import {leanAfter,give,folds,matter,treeGives} from '../dist/ruin.js'
import {createCrash,formOf,firm} from '../dist/crash.js'
import {createBodies,shape} from '../dist/bodies.js'
import {overlap,slipOff} from '../dist/collide.js'
import {obstacles,extras,guards,fences,stakes,survey,woods} from '../dist/site.js'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
const {abs,cos,hypot,max,sin,PI}=Math;let seed=11;const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
const form=formOf(745,variants[745],new Chassis(745,variants[745]))
const list=[...obstacles().filter(o=>o[4]!=='shelter'),...extras()];for(const [x,z,,,s] of woods(survey()))if(s)list.push([x,z,.16,.16,'tree'])
for(const o of extras()){assert(firm[o[4]],o[4]);assert(o.slice(0,4).every(Number.isFinite)&&Number.isFinite(o[5]))}
const near=(x,z)=>list.filter(o=>!o.off&&hypot(o[0]-x,o[1]-z)<hypot(o[2],o[3])+4)
const depth=(car,o)=>{const me={x:car.x+sin(car.yaw)*form.mid,z:car.z+cos(car.yaw)*form.mid,w:form.w,l:form.l,yaw:car.yaw};let h=overlap(me,{x:o[0],z:o[1],w:o[2],l:o[3],yaw:o[5]??0});if(h&&o[2]<.9&&o[3]<.9)h=slipOff(me,h);return h?.depth??0}
// ---- Thrown at everything there is, from every side.
{
 let worst=0,n=0;for(let k=0;k<900;k++){
  const o=list[rand()*list.length|0],a=rand()*7,d=hypot(o[2],o[3])+5,v=4+rand()*32,car={x:o[0]+sin(a)*d,z:o[1]+cos(a)*d,yaw:a+(rand()-.5)*2.4,vx:-sin(a)*v,vz:-cos(a)*v,omega:rand()*5-2.5},c=createCrash({nearby:near})
  if(near(car.x,car.z).some(q=>depth(car,q)>0))continue
  n++;for(let i=0;i<150;i++){car.vx-=sin(car.yaw)*3/120;car.vz-=cos(car.yaw)*3/120;car.x+=car.vx/120;car.z+=car.vz/120;car.yaw+=car.omega/120;c.touch(car,form);for(const q of near(car.x,car.z))worst=max(worst,depth(car,q))}
 }
 assert(n>600);assert(worst<.08,'as deep as '+worst);console.log('PASS',n,'crashes, never more than',(worst*100).toFixed(1),'cm into anything')
}
// ---- Every piece of the guard rails stops the car, from the road, at any speed.
{
 for(let i=0;i<guards.length;i++)for(const v of [6,20,40]){
  const [x,z,,yaw,s]=guards[i],nx=cos(yaw)*s,nz=-sin(yaw)*s,car={x:x+nx*6,z:z+nz*6,yaw:Math.atan2(nx,nz),vx:-nx*v,vz:-nz*v,omega:0},c=createCrash({nearby:(a,b)=>near(a,b).filter(o=>o[4]==='guard')})
  for(let k=0;k<240;k++){car.x+=car.vx/120;car.z+=car.vz/120;car.yaw+=car.omega/120;c.touch(car,form);assert((car.x-x)*nx+(car.z-z)*nz>1,'through rail '+i+' at '+v)}
 }
 // Loose things stop at a turned box as well.
 const o=[0,0,.1,3,'guard',.7],b=createBodies({ground:()=>0,walls:()=>[o]}),n=[cos(.7),-sin(.7)],p=b.add(shape({mass:9,boxes:[[0,0,0,.3,.3,.3]]}),{x:n[0]*3,y:.4,z:n[1]*3,vx:-n[0]*8,vz:-n[1]*8});for(let i=0;i<120;i++)b.step(1/60);assert(p.x*n[0]+p.z*n[1]>.2)
}
// ---- What breaks lets the car by, once, and costs it some speed.
{
 const fence=Object.assign([0,-12,.8,.2,'fence'],{give:3.2,take:900}),run=v=>{fence.off=false;const c=createCrash({nearby:()=>[fence]}),car={x:0,z:0,yaw:0,vx:0,vz:-v,omega:0},hits=[];for(let i=0;i<360;i++){car.z+=car.vz/120;car.x+=car.vx/120;hits.push(...c.touch(car,form))}return {car,hits}}
 const slow=run(2.5),fast=run(14);assert(!slow.hits.some(h=>h.broke)&&slow.car.z>-12);assert.equal(fast.hits.filter(h=>h.broke).length,1);assert(fast.car.vz>-14&&fast.car.vz<-12,fast.car.vz);assert(fence.off)
 for(const r of fences){const s=stakes(r);assert(s.length>10);assert.deepEqual(s[0],r.slice(0,2))}
 assert(treeGives(4).give<treeGives(7).give&&treeGives(4).take<treeGives(7).take);assert.equal(treeGives(9),null)
 // In a corner between two walls it bounces once off each, and stays out.
 const walls=[[0,-10,20,.5,'wall'],[-6,0,.5,20,'wall']],c=createCrash({nearby:()=>walls}),car={x:0,z:0,yaw:.6,vx:-12,vz:-16,omega:0};for(let i=0;i<360;i++){car.vx-=.05;car.vz-=.05;car.x+=car.vx/120;car.z+=car.vz/120;car.yaw+=car.omega/120;c.touch(car,form);for(const w of walls)assert(depth(car,w)<.05,'pressed into the corner '+depth(car,w))}
}
// ---- Posts lean more the harder they are hit, but never lie down.
for(const k of Object.keys(give)){let a=0;assert.equal(leanAfter(k,give[k].from),0);for(let f=1;f<40;f++){const b=leanAfter(k,f);assert(b>=a&&b<=give[k].most);a=b}let sum=0;for(let i=0;i<30;i++)sum=leanAfter(k,12,sum);assert.equal(sum,give[k].most)}
// ---- A dent is nothing along its rim, goes inwards and is never the same.
{
 const a=folds(1),b=folds(2);let low=0,diff=0;for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){const u=i/10,v=j/10,h=a(u,v);assert(Number.isFinite(h)&&h>=-1);if(abs(i)===10||abs(j)===10)assert.equal(h,0);low=Math.min(low,h);diff+=abs(h-b(u,v))}assert(low<-.6);assert(diff>5)
 assert.equal(matter(kinds.cladding),'metal');assert.equal(matter(kinds.brick),'stone');assert.equal(matter(kinds.bark),'wood');assert.equal(matter(kinds.pane),'glass')
}
console.log('PASS',guards.length,'pieces of rail hold, fences and thin trees give way, posts lean and metal folds')
