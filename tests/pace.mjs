// The world is drawn with as many points as the device can manage thirty times
// a second, and not with fewer than it has to.
import assert from 'node:assert/strict'
import {FLOOR,makePace} from '../dist/pace.js'

// A device that needs `points` seconds for all the points and `rest` for
// everything else. Screens show a picture sixty times a second at most. Some
// wait for the next turn when one is late, others even it out.
function device({points,rest,turns=true,most=1/60,hitch=0}){
 let late=0
 return (level,i)=>{
  const real=Math.max(most,(typeof points==='function'?points(i):points)*level*level+rest)+(hitch&&i%hitch===0?.09:0)
  if(!turns)return real
  const want=real+late,shown=Math.max(1,Math.ceil(want/most-.02))*most
  late=0;return shown
 }
}
function run(d,seconds,pace=makePace(),driving=true,busy){
 const log=[];let time=0,i=0
 while(time<seconds){const dt=d(pace.level,i++);time+=dt;log.push([time,dt,pace.level]);pace.frame(dt,driving,busy?.(time))}
 const fps=(from,to)=>{const l=log.filter(([t])=>t>from&&t<=to);return l.length/l.reduce((s,[,dt])=>s+dt,0)}
 return {pace,log,fps,changes:log.reduce((n,l,i)=>n+(i&&l[2]!==log[i-1][2]?1:0),0)}
}
for(const turns of [true,false]){
 // A strong one keeps every point.
 assert.equal(run(device({points:.010,rest:.004,turns}),60).pace.level,1)
 // One that only just makes thirty does too.
 assert.equal(run(device({points:.024,rest:.006,turns}),60).pace.level,1)
 // A weak one gets there within a few seconds and stays.
 for(const [points,rest] of [[.032,.009],[.040,.008],[.055,.009],[.070,.007]]){
  const r=run(device({points,rest,turns}),90)
  assert(r.fps(4,90)>29,`${points} ${rest} ${turns}: ${r.fps(4,90)}`)
  assert(r.pace.level<1&&r.pace.level>=FLOOR)
  // and no lower than about what it needs.
  const need=Math.sqrt((1/30-rest)/points);assert(r.pace.level>Math.min(1,need)*.72,`${points}: ${r.pace.level} of ${need}`)
  assert(r.changes<12,'the picture changes '+r.changes+' times')
 }
 // One hitch every second changes nothing.
 assert.equal(run(device({points:.018,rest:.006,hitch:40,turns}),60).pace.level,1)
 // When points are not what takes time, the picture stays sharp.
 const held=run(device({points:.002,rest:.045,turns}),40);assert(held.log.filter(l=>l[2]===1).length>held.log.length*.8);assert.equal(held.pace.level,1)
 // Heat comes and goes.
 const warm=device({points:i=>i>1200&&i<3000?.050:.012,rest:.006,turns}),r=run(warm,160);assert(r.log.some(l=>l[2]<.85));assert.equal(r.pace.level,1)
}
// A phone that saves its battery shows thirty a second whatever it is given.
const saving=run(device({points:.008,rest:.004,most:1/30}),200,makePace({saved:{drive:.7}}));assert.equal(saving.pace.level,1);assert(saving.fps(0,200)>29.9)
assert.equal(run(device({points:.008,rest:.004,most:1/30}),60).pace.level,1)
// The menu and the track have a level each, and both are kept.
{
 let kept;const pace=makePace({keep:v=>kept=v});run(device({points:.050,rest:.008}),10,pace,false);const low=pace.level;assert(low<1)
 run(device({points:.010,rest:.006}),10,pace,true);assert.equal(pace.level,1);assert.deepEqual(kept,{drive:1,show:low})
 const next=makePace({saved:kept});next.frame(.016,false);assert.equal(next.level,low);next.frame(.016,true);assert.equal(next.level,1)
}
// Whatever lies in the store.
for(const saved of [null,{},{drive:'x'},{drive:9},{drive:.01},[]])assert.equal(makePace({saved}).level,1)
// While the lamps work out their shadows a little slowness is let through.
assert.equal(run(device({points:.030,rest:.008,turns:false}),8,makePace(),true,()=>true).pace.level,1)
// A pause is not a slow picture.
{const pace=makePace();for(let i=0;i<400;i++)pace.frame(i%5?.016:2,true);assert.equal(pace.level,1)}
console.log('ok  pace')
