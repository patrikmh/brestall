// The black smoke of the diesel, from the pump to the snow behind the car.
// Run from the checkout with node tests/soot.mjs (Node 24).
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {Soot,sootMarks} from '../dist/soot.js'
import {makePowder,makeMist} from '../dist/powder.js'
import {Chassis,pedalRate} from '../dist/chassis.js'
import {Driveline} from '../dist/driveline.js'
import {DIESEL} from '../dist/specifications.js'
import {variants} from '../dist/coachwork.js'

const dt=1/60,limit=5300
const after=(seconds,s,from=new Soot)=>{for(let i=0;i<seconds/dt;i++)from.step(dt,{limit,...s});return from}
// Nothing at idle, hardly anything with a light foot, and black at full throttle.
assert.equal(after(3,{throttle:0,rpm:750}).level,0)
assert(after(3,{throttle:.3,rpm:2200}).level<.1)
const steady=after(3,{throttle:1,rpm:3400}).level;assert(steady>.55&&steady<.85,'steady '+steady)
assert(after(3,{throttle:1,rpm:1400}).level>steady+.1,'it smokes the most when it has to pull from low revs')
// The pedal goes down: a puff that is blacker than what follows.
{
 const s=after(2,{throttle:0,rpm:1500});let most=0,when=9
 for(let i=0;i<150;i++){s.step(dt,{limit,throttle:Math.min(1,i*.12),rpm:2800+i*4});most=Math.max(most,s.level);if(s.level>.9)when=Math.min(when,i*dt)}
 assert(most>.95&&when<.35,`puff ${most.toFixed(2)} after ${when.toFixed(2)} s`);assert(s.level<most-.15)
 // Letting go takes it away within half a second.
 after(.5,{throttle:0,rpm:2600},s);assert(s.level<.09,'after a lift '+s.level)
}
// No fuel, no soot: at the governor and while the clutch is down.
assert(after(1,{throttle:1,rpm:5290}).level<.05);assert(after(1,{throttle:1,rpm:3000,shift:true}).level<.01)
// The same on a slow device as on a fast one.
{
 const run=hz=>{const s=new Soot;let sum=0;for(let i=0;i<2*hz;i++)sum+=s.step(1/hz,{throttle:Math.min(1,i/hz/.08),rpm:2600,limit})/hz;return sum}
 assert(Math.abs(run(30)/run(120)-1)<.06,run(30)+' '+run(120))
}
// A run through the gears with the real driveline. It smokes all the way, and
// each change of gear makes a gap and a new puff.
{
 const c=new Chassis(244,variants[244]),unit=new Driveline(244),s=new Soot;c.reset(DIESEL)
 let v=0,gas=0,thick=0,n=0,gaps=0,open=true
 for(let i=0;i<20*120;i++){
  gas+=(1-gas)*(1-Math.exp(-pedalRate(1)/120));const spool=unit.step(1/120,true,false,c.rpm,gas,DIESEL)
  c.rack(1/120,0,false,true,v);c.step(1/120,v,0,0,0,0,1,()=>1,gas,spool,DIESEL,0,false,false,0);v+=c.ax/120
  const level=s.step(1/120,{throttle:gas,rpm:c.rpm,limit:c.engine.limit,shift:c.shift>0});thick+=level;n++
  if(level<.5&&open){open=false;if(i>60)gaps++}else if(level>.6)open=true
 }
 assert(thick/n>.55,'mean '+thick/n);assert(gaps>=2,gaps+' gaps')
}

// What falls on the snow. A car that stands still paints one spot darker and
// then the next, one that drives off leaves a trail, and old ones make room.
{
 const scene=new T.Scene,at=()=>.1,marks=sootMarks({scene,at,coarse:true}),{mesh}=marks,drawn=()=>mesh.visible?mesh.geometry.drawRange.count/96:0
 let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 assert.equal(drawn(),0);for(let i=0;i<60;i++)marks.fall(dt,0,0,0,.01,rnd);assert.equal(drawn(),0,'clean exhaust leaves nothing')
 for(let i=0;i<30;i++)marks.fall(dt,0,0,0,1,rnd);assert.equal(drawn(),1)
 const dark=()=>Math.max(...mesh.geometry.attributes.stain.array.filter((_,i)=>i%3===2)),young=dark();for(let i=0;i<30;i++)marks.fall(dt,0,0,0,1,rnd);assert(dark()>young&&dark()<1)
 for(let i=0;i<120;i++)marks.fall(dt,0,-i*.1,0,1,rnd);const trail=drawn();assert(trail>12&&trail<=70,trail+' marks')
 for(let i=0;i<9000;i++)marks.fall(dt,i*.05,0,0,1,rnd);assert.equal(drawn(),70)
 const y=mesh.geometry.attributes.position.array.filter((_,i)=>i%3===1);assert(y.every(v=>Math.abs(v-.114)<1e-5),'they lie on the snow')
 marks.clear();assert.equal(drawn(),0)
}
// The clouds. The soot has a shelf of its own that is drawn last, so the snow
// from the wheels can neither hide it nor push it out.
{
 const scene=new T.Scene,R={setRenderTarget(){},getClearAlpha(){return 1},setClearAlpha(){},clear(){}},powder=makePowder({R,air:{scene},coarse:true,loader:{load(){}}}),[white,black]=scene.children
 assert(black.renderOrder>white.renderOrder);assert.equal(black.material,white.material)
 const alive=m=>{const a=m.geometry.attributes.born.data.array;let n=0;for(let i=0;i<a.length;i+=12)if(a[i+7]>0)n++;return n}
 powder.update(1);powder.spawn(true,0,.3,0,0,.5,1,2,.9,2,16);for(let i=0;i<2000;i++)powder.spawn(false,0,.3,0,0,.5,1,2,.9,2)
 powder.spawn(true,0,.3,0,0,.5,1,2,.9,2);assert.equal(alive(black),1);assert(alive(white)>500);assert.equal(black.geometry.attributes.made.data.array.find((v,i)=>i%12===10&&v>0),24)
 powder.update(1.1);assert(black.visible&&white.visible);powder.update(9);assert(!black.visible&&!white.visible);powder.clear();assert.equal(alive(black),0)
 const mist=makeMist({storm:{value:0},back:{value:false}});mist.spawn(true,0,.3,0,0,.5,1,2,.9,2,16);mist.spawn(true,0,.3,0,0,.5,1,2,.9,2);mist.update(.1,0,0,0,1,0)
 assert(mist.pool[0].soot&&!mist.pool[1].soot&&mist.pool[0].shade!==mist.pool[1].shade)
}
console.log(`PASS black smoke: ${Math.round(steady*100)} % at full throttle, a puff when the pedal goes down, none at idle, soot on the snow`)
