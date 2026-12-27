import assert from 'node:assert/strict'
import {statSync,readFileSync} from 'node:fs'
import * as table from '../dist/soundbank.js'
import {bankOf} from '../dist/sounds.js'
import {Cycles} from '../dist/cycles.js'
import {Shots,Texture} from '../dist/sampler.js'
import {Engine} from '../dist/engine.js'
import {Motor} from '../dist/motor.js'
import {engines,tapeOf} from '../dist/voices.js'
import {specification,trimsOf,DIESEL} from '../dist/specifications.js'
import {createAround,places} from '../dist/around.js'
import {pedestrianLevel} from '../dist/engine.js'
import {firm} from '../dist/crash.js'
import {grandKinds} from '../dist/crash-audio.js'
import {madeOf} from '../dist/breakables.js'
import {variants as later} from '../dist/coachwork.js'
import {classicSpecs} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {winterModels} from '../dist/winterModels.js'
import {samples,real,away,madeUp,lengthOf,names,late} from './tapes.mjs'

// ---- The files and the table.
assert.throws(()=>bankOf('winter',new Float32Array(9000),table.RATE),'a file without its click is of no use')
{
 // The same moment is found whatever the browser has put in front, and in
 // whichever rate it has unpacked the file.
 const x=madeUp('b18'),slow=samples[names.indexOf('b18')],fast=bankOf('b18',Float32Array.from({length:x.length*1.5},(_,i)=>{const q=i/1.5,k=q|0;return x[k]+((x[k+1]??0)-x[k])*(q-k)}),48000)
 assert.equal(slow.load[0].marks[0],table.engines.b18.load[0][0]+late);assert(Math.abs(fast.load[3].marks[9]-1.5*slow.load[3].marks[9])<2)
 assert(Math.abs(slow.load[0].pace[40]-fast.load[0].pace[40])<1e-3)
}
// Every place in the table is inside its file, and in the right order.
const others=away.made()
for(const b of [...samples,...others]){
 if(b.kind==='engine')for(const {marks,pace,slope,turn} of [...b.load,...b.coast]){
  assert(marks.length>40&&marks[0]>0&&marks.at(-1)<b.start[0]);assert(marks.every((v,i)=>!i||v>marks[i-1]+60));assert(pace.length===marks.length&&slope.length===marks.length);assert(turn>=0&&turn<b.cylinders)
 }
 for(const [at,n] of b.kind==='engine'?[b.start,b.idle]:[...Object.values(b.loops),...Object.values(b.shots).flat()])assert(at>.3*b.rate&&n>.04*b.rate&&at+n<b.data.length,b.name)
}
// Each car has recordings of its kind of engine, with as many cylinders, and
// they are never played much faster or slower than they were made. The electric
// one has none, since there is nothing in it that fires.
for(const [id] of Object.entries({...later,...classicSpecs,...nineties,...winterModels}))for(const trim of trimsOf(+id)){
 if(specification(+id,trim).engine.electric){assert.equal(tapeOf(+id,trim),null);continue}
 const b=samples.find(b=>b.name===tapeOf(+id,trim)),{idle,limit,code}=specification(+id,trim).engine,n=engines[code].order.length;assert(b,id);assert.equal(b.cylinders,n,id)
 for(const parts of [b.load,b.coast]){const all=parts.flatMap(p=>[...p.pace.subarray(4,p.pace.length-12)]);for(let rpm=1.6*idle;rpm<limit;rpm+=100){const at=Math.log(rpm*n/120),near=all.reduce((m,v)=>Math.min(m,Math.abs(v-at)),9);assert(near<.32,`${id} ${trim} at ${rpm.toFixed()} rpm: ${near.toFixed(2)}`)}}
}
// All the new cars sound like themselves, whatever is done to the fours and the
// straight sixes when their pipes are opened.
assert.deepEqual([1036,1089,360,1201,1300,1079,1083,960].map(m=>tapeOf(m)),['m50','dohc','b230','m102','trea','cih','v6','trea'])
assert.deepEqual([1036,1089,360,1201,1300,1079,1083,960].map(m=>tapeOf(m,2)),['sexbygge','busbygge','busbygge','busbygge','sexbygge','busbygge','v6','sexbygge'])
// What a phone has to fetch before it can start, what it has fetched when all
// of this track is there, and that no file is left without anyone to play it.
{
 const size=n=>statSync(new URL('../dist/art/'+(table.engines[n]??table[n]).file,import.meta.url)).size/1024,places=['around','skogen','ammern']
 for(const n of [...names,'elbil']){assert(size('winter')+size(n)<1600,n);for(const p of places)assert(size('winter')+size(n)+size('wreck')+size(p)<3600,n+' '+p)}
 const used=new Set(Object.keys({...later,...classicSpecs,...nineties,...winterModels}).flatMap(id=>trimsOf(+id).map(t=>tapeOf(+id,t))));for(const n of names)assert(used.has(n),n+' is never heard')
}
for(const b of [...real,...away.real()]){
 const n=b.name,loud=([at,l])=>Math.sqrt(b.data.subarray(at,at+l).reduce((s,v)=>s+(v*b.unit)**2,0)/l);assert(b.data.length>=lengthOf(n)-2400,n)
 if(b.start){assert(loud(b.idle)>.1&&loud(b.start)>.03,n);for(const p of [...b.load,...b.coast])assert(loud([p.marks[0],p.marks.at(-1)-p.marks[0]])>.1,n)}
 else{
  for(const [k,l] of Object.entries(b.loops)){assert(loud(l)>.1&&loud(l)<.25,k);const [at,len]=l.map(Math.round),d=b.data;assert(Math.abs(d[at+len-1]-d[at])*b.unit<.35,k+' does not meet its own beginning')}
  for(const [k,v] of Object.entries(b.shots))for(const l of v)assert(loud(l)>.012,k)
 }
}
// ---- The engine from pieces.
const rate=48000,made=n=>samples.find(b=>b.name===n),{PI,abs,cos,exp,hypot,log,max,min,sin}=Math
// The pitch follows the crank to the letter, whatever was recorded: the made-up
// files have one burst at each ignition, so there is one to be found in every
// turn, just where the turn begins.
for(const name of names)for(const part of ['load','coast'])for(const hz of [55,118,171]){
 const b=made(name),c=new Cycles(b,b[part],7),each=rate/hz;let turn=.2,best=0,at=0,turns=0;const where=[]
 for(let i=0;i<rate*3;i++){
  const before=turn;turn+=hz/rate;const y=abs(c.step(turn,hz,1/rate));if(y>best){best=y;at=turn}
  if(Math.floor(turn-.5)!==Math.floor(before-.5)){if(turns++>2)where.push(at-Math.round(at));best=0}
 }
 where.sort((p,q)=>p-q);assert(where.length>3*hz-6);assert(abs(where[where.length>>1])<.03&&where.at(3)>-.06&&where.at(-4)<.09,`${name} ${part} ${hz} Hz: ${where[0].toFixed(3)} to ${where.at(-1).toFixed(3)}`)
 assert(c.joints<3*6.5,`${name} ${part} changes piece ${(c.joints/3).toFixed(1)} times a second at ${hz} Hz`)
}
// A long pull and a lift of the throttle, as in the game: revs that are only
// told sixty times a second. Few joints, and no holes in the sound.
for(const b of (real.length?real:samples).filter(b=>b.kind==='engine')){
 for(const [part,from,to] of [['load',1900,5400],['coast',5000,1900]]){
  const c=new Cycles(b,b[part],3),out=new Float32Array(rate*3);let turn=0,rpm=from
  for(let i=0;i<out.length;i++){if(i%800===0)rpm=from+(to-from)*i/out.length;const hz=rpm*b.cylinders/120;turn+=hz/rate;out[i]=c.step(turn,hz,1/rate)}
  assert(out.every(Number.isFinite));assert(c.joints<3*6,`${b.name} ${part} ${c.joints} joints`)
  const loud=[];for(let i=2400;i+1440<=out.length;i+=1440)loud.push(Math.sqrt(out.subarray(i,i+1440).reduce((s,v)=>s+v*v,0)/1440));const mid=[...loud].sort((p,q)=>p-q)[loud.length>>1];assert(min(...loud)>.42*mid&&max(...loud)<2*mid,`${b.name} ${part} ${(min(...loud)/mid).toFixed(2)} ${(max(...loud)/mid).toFixed(2)}`)
 }
}
// Two engines that start at different times never pick the same way.
{const b=made('b230'),run=seed=>{const c=new Cycles(b,b.load,seed);let t=0;for(let i=0;i<rate*4;i++){t+=120/rate;c.step(t,120,1/rate)}return JSON.stringify(c.recent)};assert.notEqual(run(1),run(2));assert.equal(run(1),run(1))}
// ---- Woven together.
const bands=[90,180,360,720,1440,2880]
function levels(model,trim,rpm,throttle,banks,secs=1.6){
 const e=new Engine(rate);for(const b of banks)e.banks[b.name]=b
 const s={model,trim,rpm,rpmLimit:specification(model,trim).engine.limit,throttle,boost:0,gear:1,speed:0};let seed=1;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648}
 e.update(s,s,true);for(let i=0;i<rate*.9;i++)e.step(s,rand(),rand());const x=Float32Array.from({length:rate*secs},()=>e.step(s,rand(),rand()))
 assert(x.every(Number.isFinite));const all=10*Math.log10(x.reduce((s,v)=>s+v*v,0)/x.length)
 return [all,...bands.map(hz=>{const w=2*PI*hz/rate,a=sin(w)/2.8,b=a/(1+a),c=2*cos(w)/(1+a),d=(a-1)/(1+a);let x1=0,x2=0,y1=0,y2=0,sum=0;for(const v of x){const y=b*(v-x2)+c*y1+d*y2;x2=x1;x1=v;y2=y1;y1=y;sum+=y*y}return 10*Math.log10(sum/x.length+1e-12)})]
}
// The recording never makes a car louder or quieter, nor another car of it. The
// made-up files have next to nothing in some of the bands, so there only the
// whole of it counts.
for(const [model,trim] of [[544,0],[144,0],[244,0],[244,DIESEL],[745,2],[940,0],[850,0],[855,1],[1036,0],[1036,2],[1089,0],[1201,0],[1300,0],[1079,1],[1083,0],[1083,2],[960,2]])for(const [rpm,gas] of [[specification(model,trim).engine.idle,0],[2300,.5],[3900,1],[3000,0]]){
 const plain=levels(model,trim,rpm,gas,[]),woven=levels(model,trim,rpm,gas,real.length?real:samples),off=plain.map((v,i)=>abs(v-woven[i])),name=`${model} ${trim} at ${rpm}: ${off.map(v=>v.toFixed(1))}`
 assert(off[0]<.8,name);if(real.length)assert(off.slice(1).reduce((s,v)=>s+v,0)/bands.length<3.6,name)
}
// The recording is laid on top of the calculated strokes, so that a four does
// not turn into an eight.
for(const [model,trim] of [[745,0],[850,0],[145,0],[1036,0],[1083,0],[1300,0],[1079,0],[1089,0],[1201,0]]){
 const e=new Engine(rate);for(const b of samples)e.banks[b.name]=b
 const s={model,trim,rpm:2600,rpmLimit:6000,throttle:1,boost:0,gear:1,speed:0};let seed=1;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648};e.update(s,s,true);for(let i=0;i<rate*1.5;i++)e.step(s,rand(),rand())
 const w=e.weave;let a=0,b=0,c=0;for(let i=0;i<rate;i++){e.step(s,rand(),rand());a+=w.mine.out[0]**2;b+=w.tape.out[0]**2;c+=w.mine.out[0]*w.tape.out[0]}
 assert(c/Math.sqrt(a*b)>.35,`${model} ${(c/Math.sqrt(a*b)).toFixed(2)}`)
}
// A file that arrives while the engine is running glides in, and one for
// another car is kept until that car is driven.
{
 const m=new Motor(rate),l=new Float32Array(4800);m.set({model:745,rpm:3000,throttle:1});m.write(l);m.give(made('femma'));assert.equal(m.engine.weave.bank,null);m.write(l);m.give(made('b230'));assert.equal(m.engine.weave.bank.name,'b230');assert.equal(m.engine.weave.arrived,0)
 let step=0,last=l.at(-1);m.write(l);for(const v of l){step=max(step,abs(v-last));last=v}assert(step<.25,'a click '+step);m.write(new Float32Array(rate));assert.equal(m.engine.weave.arrived,1)
 m.set({model:850,session:2});assert.equal(m.engine.weave.bank.name,'femma');m.set({model:244,trim:DIESEL,session:3});assert.equal(m.engine.weave.bank,null)
}
// A single bad number from the game is not the end of the sound.
{
 const m=new Motor(rate,samples),l=new Float32Array(rate/10),r=new Float32Array(rate/10);m.set({rpm:2600,throttle:1,speed:9});m.write(l,r);m.set({rpm:NaN});m.write(l,r);assert(l.every(Number.isFinite)&&m.engine.rpm>2500)
 m.engine.near=NaN;m.write(l,r);assert(l.every(Number.isFinite)&&r.every(Number.isFinite))
 m.set({rpm:2600});for(let i=0;i<8;i++)m.write(l,r);assert(l.every(Number.isFinite));assert(l.reduce((s,v)=>s+v*v,0)>1);assert.equal(m.engine.weave.bank.name,'b230');assert(m.winter&&m.around.bank)
}
// The starter is heard before the engine, and whoever steps on it does not wait.
{
 const run=gas=>{const m=new Motor(rate,samples),out=[];m.set({model:745,rpm:750,ignition:true});for(let i=0;i<40;i++){const l=new Float32Array(4800);if(i===4)m.set({throttle:gas,rpm:gas?2600:750});m.write(l);out.push(m.engine.start.on)}return out}
 const calm=run(0),quick=run(1);assert(calm[20]&&!calm[34]);assert(!quick[8])
}
// ---- Single sounds.
{
 const s=new Shots(rate),b=made('winter');let last=-1
 for(let i=0;i<60;i++){const v=s.play(b,'cart',1);assert(v.pos!==last,'the same take twice');last=v.pos}
 assert(s.list.length<=18);let n=0;while(s.busy&&n++<rate*8)s.step();assert(!s.busy);assert.equal(s.play(b,'nonsense',1),null);assert.equal(s.play(null,'cart',1),null);assert.equal(s.play(b,'cart',0),null)
 const side=pan=>{s.clear();s.play(b,'metal',1,{pan,take:0});let l=0,r=0;for(let i=0;i<4800;i++){s.step();l+=s.l**2;r+=s.r**2}return [l,r]};let [l,r]=side(-1);assert(l>1e3*r);[l,r]=side(0);assert(abs(l/r-1)<1e-6)
 s.clear();s.play(b,'metal',1,{wait:.05,take:0});let first=0;while(!s.l&&first<rate)first++,s.step();assert(abs(first-2400)<60)
 // Two that go on never follow each other.
 const t=[new Texture(b,'roll',rate,0),new Texture(b,'roll',rate,.53)];let same=0;for(let i=0;i<9600;i++)same+=t[0].step(1)*t[1].step(1);assert(abs(same)/9600<.004);for(let i=0;i<rate*9;i++)assert(Number.isFinite(t[0].step(1.4)))
}
// Whatever the car can run into has a sound of its own, with the files and
// without them, and a harder hit is a louder one.
{
 const kinds=new Set([...grandKinds,...Object.values(firm).map(f=>f.made),...Object.values(madeOf),'lamp','glass','snow','scrape'])
 for(const banks of [[],samples])for(const kind of kinds){
  const hit=force=>{const m=new Motor(rate,banks),l=new Float32Array(9600);m.set({rpm:750});m.write(l);m.set({crash:[[kind,force,0]]});assert(m.crash.busy||m.shots.busy,kind+' is silent');m.engine.step=()=>0;m.write(l);return l.reduce((s,v)=>s+v*v,0)}
  assert(hit(11)>1.6*hit(3),kind)
 }
 // The horn beeps, the siren goes on, and both stop.
 for(const what of ['alarm','siren']){const m=new Motor(rate,samples),l=new Float32Array(rate*2);m.engine.step=()=>0;m.set({[what]:.8});m.write(l);const on=l.reduce((s,v)=>s+v*v,0);m.set({});m.write(l);m.write(l);assert(on>50&&l.reduce((s,v)=>s+v*v,0)<on*.02,what)}
}
// All that breaks out there is known by name, also in the time before the file
// with the large sounds is here. Afterwards it lasts longer.
{
 const known=new Set([...Object.values(firm).map(f=>f.made),...Object.values(madeOf),...grandKinds,'lamp','glass','snow','scrape','wood','twigs','pole','tree']),said=[]
 for(const f of ['game','ruin','breakables'])for(const [,args] of readFileSync(new URL(`../dist/${f}.js`,import.meta.url),'utf8').matchAll(/\b(?:hear|tell)\(([^,]*'[^,]*),/g))for(const [,k] of args.matchAll(/'(\w+)'/g))if(!['bollard','power'].includes(k)){said.push(k);assert(known.has(k),k+' has no sound')}
 assert(said.length>20)
 const w=made('wreck');for(const k of ['pane','shelter','creak','topple','boom','rail','splinter','trunk','arc','wire','plough','straw','crumple','dent','debris','pump'])assert(w.shots[k]?.length>1,k)
 const span=(kind,banks)=>{const m=new Motor(rate,banks);m.set({rpm:750});m.write(new Float32Array(480));m.set({crash:[[kind,13,0]]});return max(...m.shots.list.map(v=>v.wait+(v.end-v.pos)/v.pace))/rate}
 const early=samples.filter(b=>b.kind!=='wreck');for(const k of ['pane','topple','trunk','timber'])assert(span(k,samples)>1.1*span(k,early),k)
 // What has just come down does not do it again at each bounce.
 {const m=new Motor(rate,samples),n=()=>m.shots.list.filter(v=>v.data===made('wreck').data).length;for(let i=0;i<9;i++)m.set({rpm:750,crash:[['shed',12,0]]});assert.equal(n(),2);for(let i=0;i<40;i++)m.set({rpm:750});m.shots.clear();m.set({rpm:750,crash:[['shed',12,0]]});assert.equal(n(),2)}
 // Metal along a wall is one long sound, which ends by itself.
 const m=new Motor(rate,samples),l=new Float32Array(rate/10);m.engine.step=()=>0;for(let i=0;i<10;i++){m.set({rpm:750,crash:i%4?null:[['scrape',5,1]]});m.write(l)}
 assert.equal(m.shots.list.length,0);assert(m.crash.rubbed>.3);for(let i=0;i<20;i++){m.set({rpm:750});m.write(l)}assert(!m.crash.busy)
}
// Bare asphalt sounds different from snow, a car that has been in a crash
// rattles, and in the driver's seat the top is gone but not the engine.
{
 const run=more=>{const m=new Motor(rate,samples),l=new Float32Array(rate),s={rpm:2200,speed:12,gripL:1,gripR:1,...more};for(let i=0;i<20;i++){m.set(s);m.write(i<10?new Float32Array(4800):l.subarray((i-10)*4800,(i-9)*4800))}let low=0,a=0,b=0;for(const v of l){low+=.23*(v-low);a+=low*low;b+=(v-low)**2}return {m,low:a,high:b}}
 const snow=run({}),road=run({bareL:1,bareR:1}),slide=run({bareL:1,bareR:1,slide:.8,slip:.7}),hurt=run({hurt:1}),seat=run({inside:1})
 assert(!snow.m.road.left.wet&&road.m.road.left.wet>.2&&road.m.road.left.squeal===0);assert(slide.m.road.left.squeal>.3);assert(road.m.road.left.gain[0]<.4*snow.m.road.left.gain[0])
 assert(snow.m.road.shaken<.001&&hurt.m.road.shaken>.1);assert(seat.high<.35*snow.high&&seat.low>.6*snow.low)
}
// What the driver does is heard once: the handbrake, the gears, the indicators,
// the valve of the turbo and the crackle of the tuned one.
{
 const after=(first,then,trim=0)=>{const m=new Motor(rate,samples);m.set({trim,...first});m.write(new Float32Array(rate*.4));m.shots.clear();m.set({...first,trim,...then});const n=m.shots.list.length;m.set({...first,trim,...then,boost:0});return [n,m.shots.list.length]}
 for(const [a,b] of [[{},{hand:true}],[{hand:true},{hand:false}],[{gear:1},{gear:-1}],[{},{flash:1}],[{flash:1},{flash:0}],[{},{high:true}]])assert.deepEqual(after(a,b),[1,1],JSON.stringify(b))
 const boost={rpm:4300,throttle:1,boost:1,speed:9},lift={throttle:0,boost:.2};assert.equal(after(boost,lift,1)[0],1);assert(after(boost,lift,2)[0]>=2);assert.equal(after({...boost,boost:0},lift,0)[0],0)
 const m=new Motor(rate,samples);m.set({hand:true});m.shots.clear();m.set({hand:false,resume:true});assert.equal(m.shots.list.length,0,'nothing is heard of what happened in the pause')
 m.set({hand:true});assert.equal(m.shots.list.length,1,'the pause is over')
 // The file may arrive long after he has driven off. What he did until then is
 // not played all at once, and what he does next is heard.
 const slow=new Motor(rate),l=new Float32Array(480),d={trim:1,rpm:3000,speed:9};slow.set({...d,session:1})
 for(const s of [{hand:true},{hand:false},{gear:2},{flash:1},{flash:0},{high:true},{brake:true},{brake:false},{throttle:1,boost:1},{throttle:0,boost:.2}]){slow.set({...d,...s});slow.write(l)}
 slow.give(made('winter'));slow.set({...d,throttle:0});assert.equal(slow.shots.list.length,0,'old news');slow.set({...d,throttle:0,hand:true});assert.equal(slow.shots.list.length,1)
}
// ---- The place.
{
 let seed=3;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return .5+seed/4294967296},around=made('around'),winter=made('winter'),at=(x,z,more={},secs=1)=>{const a=createAround(rnd),calls=[];for(let i=0;i<secs*60;i++){a.step(1/60,{x,z,view:0,...more});calls.push(...a.take()??[])}return {of:n=>a.air[2*places.indexOf(n)],side:n=>a.air[2*places.indexOf(n)+1],calls,a}}
 // What belongs to the other tracks is in their files, see trackSound.mjs.
 for(const p of places)assert([around,...others].some(b=>b.loops[p]),p)
 for(const [x,z] of [[0,30],[-1,-62],[-60,-222],[183,-36],[168,50],[70,-20]])for(const p of places)assert(!at(x,z,{storm:.5,fire:1}).of(p)||around.loops[p],p)
 const lot=at(0,30),door=at(-1,-62),woods=at(-60,-222),ice=at(183,-36),pump=at(168,50),flags=at(70,-20)
 assert(lot.of('town')>.05&&lot.of('forest')<.01);assert(door.of('shop')>4*lot.of('shop'));assert(woods.of('forest')>.05&&woods.of('town')<.02);assert(ice.of('lake')>.1&&ice.of('forest')<.01);assert(pump.of('pump')>.05);assert(flags.of('flags')>5*lot.of('flags'))
 assert(at(0,30,{storm:1}).of('storm')>.2&&lot.of('storm')===0);assert(at(35,190,{fire:1}).of('fire')>.3&&at(35,190).of('fire')===0)
 // The shop is ahead for whoever drives towards it, and on the right a quarter turn later.
 assert(abs(at(-1,-40).side('shop'))<.05);assert(abs(at(-1,-40,{view:PI/2}).side('shop'))>.9);assert(at(-1,-40,{view:PI/2}).side('shop')*at(-1,-40,{view:-PI/2}).side('shop')<0)
 // Over ten minutes: ravens by day and owls by night, and nothing without a sound.
 const day=at(-60,-222,{},600).calls,night=at(-60,-222,{night:1},600).calls,count=(c,n)=>c.filter(q=>q[0]===n).length
 assert(count(at(0,30,{},600).calls,'crow')>5&&count(at(0,30,{night:1},600).calls,'crow')===0&&count(at(0,30,{},600).calls,'train')>1)
 assert(count(day,'raven')>8&&!count(day,'owl'));assert(count(night,'owl')>6&&!count(night,'raven'));assert(count(at(70,-20,{storm:1},60).calls,'halyard')>12);assert(count(at(183,-36,{speed:9},120).calls,'crack')>5)
 for(const [name,gain,pan,dull] of [...day,...night,...at(0,30,{},900).calls]){assert(around.shots[name]??winter.shots[name],name);assert(gain>0&&gain<1&&abs(pan)<=1&&dull>=0&&dull<=1)}
 // What the animals say has to be there as well.
 for(const [,name] of readFileSync(new URL('../dist/surprises.js',import.meta.url),'utf8').matchAll(/say\?\.\('(\w+)'/g))assert(around.shots[name],name)
 const a=createAround(rnd);a.step(1/60,{x:0,z:0,view:0});a.say('moose',300,300,.9,22);assert.equal(a.take(),null,'too far away');a.say('moose',10,0,.9,22);const [[,near,right]]=a.take();assert(near>.3&&abs(right)>.9);assert.equal(a.take(),null)
 // With the sound turned off nobody takes them, and then they are not saved up.
 const off=createAround(rnd),by={x:70,z:-20,view:0,storm:1};for(let i=0;i<60*120;i++)off.step(1/60,by);assert((off.take()?.length??0)<=2,'saved up')
 off.say('moose',74,-20,.9,22);off.step(1/60,by);assert(off.take().some(c=>c[0]==='moose'),'what is said between two pictures is heard')
}
console.log(`PASS ${samples.length} sound files with everything in its place${real.length?'':' (the files themselves were not unpacked, there is no ffmpeg)'}, engines in step with the crank, crashes, clicks and the place itself`)
