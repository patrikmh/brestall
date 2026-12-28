import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

// Each map is initialised once on page load. Give it a fresh module graph.
if(!process.argv[2]){
 for(const track of ['skogen','ammern'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),track],{stdio:'inherit'})
}else{
 process.env.BANA=process.argv[2]
 const {survey,lines,halls,shore}=await import('../dist/site.js')
 const {createAround,places,placeFile,brook,snag,lairs}=await import('../dist/around.js')
 const {surroundings}=await import('../dist/road-audio.js')
 const {Motor}=await import('../dist/motor.js')
 const {samples,real}=await import('./tapes.mjs')
 const banks=real.length?real:samples,plan=survey(),forest=process.env.BANA==='skogen'
 const take=([x,z],extra={},seconds=.1)=>{
  const area=createAround(()=>.5),calls=[]
  for(let i=0;i<seconds*30;i++){
   area.step(1/30,{x,z,plan,view:0,...extra})
   calls.push(...area.take()??[])
  }
  assert(area.air.every(Number.isFinite))
  for(const [name,gain,pan,dull] of calls){
   assert(banks.some(b=>b.shots?.[name]),name)
   assert(gain>0&&gain<1&&Math.abs(pan)<=1&&dull>=0&&dull<=1)
  }
  return {air:area.air,level:k=>area.air[2*places.indexOf(k)],pan:k=>area.air[2*places.indexOf(k)+1],count:k=>calls.filter(c=>c[0]===k).length}
 }
 const road=forest?lines[0].line.find(([x,z])=>plan.inside(x,z)<6):[347,240]
 const shoreOrField=forest?[-122.5,-82]:[-160,-343]
 const here=take(road,{storm:1}),there=take(shoreOrField,{storm:1})
 for(const k of ['town','shop','pump'])assert.equal(here.level(k),0)
 if(forest){
  assert(here.level('forest')>2*there.level('forest'))
  assert(here.level('storm')<there.level('storm'))
  const trees=take(road,{},60)
  assert(trees.count('twigs')>0&&trees.count('raven')>0)
  assert(!trees.count('crack')&&!trees.count('song')&&!trees.level('lake'))
  assert(take(road,{night:1},90).count('owl')>0)
  // Each thing is heard where it stands, and at the right hour.
  const {forestStops}=await import('../dist/surroundings.js')
  assert(Math.hypot(brook[0]-forestStops.drain[0],brook[1]-forestStops.drain[1])<.1&&Math.hypot(snag[0]-forestStops.snag[0],snag[1]-forestStops.snag[1])<.1)
  assert(take(brook).level('brook')>.1&&take(road).level('brook')<.02)
  const mill=[halls.mill[0]-20,halls.mill[1]],work=take(mill,{},300),rest=take(mill,{night:1},300)
  assert(work.level('saw')>.08&&work.count('cut')>4&&!rest.level('saw')&&!rest.count('cut'))
  assert(work.count('woodpecker')>2&&work.count('tit')>4&&!work.count('wolf')&&!work.count('troll'))
  assert(rest.count('wolf')>0&&rest.count('frost')>3&&!rest.count('woodpecker')&&!rest.count('tit'))
  assert(take(lairs[2],{night:1},300).count('troll')>2)
  assert(take([halls.tower[0],halls.tower[1]+20],{},300).count('bell')>1&&!work.count('bell'))
 }else{
  assert(shore(...road)<-20&&shore(...shoreOrField)>16)
  assert(here.level('lake')>.1&&!there.level('lake'))
  assert(there.level('forest')>.1&&!here.level('forest'))
  assert(here.level('storm')>there.level('storm'))
  assert(!take(road,{speed:0},120).count('crack'))
  assert(!take(shoreOrField,{speed:18},120).count('crack'))
  const fast=take(road,{speed:18},120),slow=take(road,{speed:6},120)
  assert(fast.count('crack')>2*slow.count('crack')&&slow.count('crack')>0)
  assert(slow.count('rumble')>1&&!take(shoreOrField,{},120).count('rumble'))
  const {camp,gate,tents}=await import('../dist/ammern.js')
  // Holes are drilled where there are tents, and nobody does it at night.
  const [tx,tz]=tents[0];assert(take([tx+9,tz],{},200).count('auger')>2&&!take([tx+9,tz],{night:1},200).count('auger')&&!take([-60,-200],{},200).count('auger'))
  assert(take([camp[0]+3,camp[1]]).level('camp')>.3&&!(take(road).level('camp')>.02))
  const kiosk=take([halls.kiosk[0]-7,halls.kiosk[1]]);for(const k of ['crowd','grill','power'])assert(kiosk.level(k)>.04&&take(road).level(k)<.005,k)
  // The loudspeakers say one thing at a time, and those who look on cheer for a
  // medal. Nobody hears them on the far side of the lake.
  const area=createAround(()=>.5),near={x:gate.x+12,z:gate.z,plan,view:0};area.step(1/30,near);area.announce('gold',3);area.announce('go')
  assert.deepEqual(area.take().map(c=>c[0]),['gold','cheer']);for(let i=0;i<150;i++)area.step(1/30,near)
  area.take();area.announce('done');assert.deepEqual(area.take().map(c=>c[0]),['done'])
  assert(take([gate.x+30,gate.z],{},200).count('hello')>1&&!take(road,{},200).count('hello'))
  for(const k of ['hello','go','done','bronze','silver','gold','record','cheer'])assert(banks.find(b=>b.name===placeFile).shots[k],k)
 }
 // Whatever can be heard anywhere on this track is in the file that comes with
 // it, by day and by night, in a storm and when the goat burns.
 {
  const bank=banks.find(b=>b.name===placeFile),winter=banks.find(b=>b.name==='winter');assert.equal(bank.kind,'around')
  const {site}=await import('../dist/site.js');let s=11;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return .5+s/4294967296}
  const area=createAround(rnd),said=new Set
  for(let i=0;i<4000;i++){
   const hour=i>>8,at={x:site.x0+site.w*rnd(),z:site.z0+site.h*rnd(),plan,view:0,night:hour&1,storm:hour%5===4?1:0,fire:hour&2?1:0,speed:9}
   for(let k=0;k<4;k++)area.step(1.5,at)
   places.forEach((k,j)=>assert(!(area.air[2*j]>.0012)||bank.loops[k],k+' is not in '+placeFile));for(const c of area.take()??[]){said.add(c[0]);assert(bank.shots[c[0]]??winter.shots[c[0]],c[0]+' is not in '+placeFile)}
  }
  assert(said.size>(forest?10:6),[...said].join())
 }
 // The tree line switches ears when the camera turns.
 const edge=forest?[-101,-82]:[90,30]
 const pan=take(edge).pan('forest')
 assert(Math.abs(pan)>.1&&Math.abs(pan+take(edge,{view:Math.PI}).pan('forest'))<1e-6)
 const scene=(x,z,view=0)=>{
  const wheels=[0,1,2,3].map(i=>({px:x+(i<2?-1:1),pz:z,powder:0,bank:0}))
  const chassis={contacts:wheels.map(()=>({grip:.45,foot:.45})),spin:0,slide:.72,omega:0,fwd:false}
  return surroundings(chassis,wheels,x,z,view,{at:u=>u<x?.62:-1})
 }
 const [a,b,w]=halls.church,east=scene(a+w+2,b)
 assert(east.wall>.9&&east.wallPan<-.9&&scene(a+w+2,b,Math.PI).wallPan>.9)
 const state=scene(...road)
 if(forest)assert(state.gravelL===1&&state.gravelR===0&&state.lakeL===0)
 else assert(state.lakeL===1&&state.lakeR===1&&state.gravelL===0&&scene(...shoreOrField).lakeR===0)
 // Difference between identical seeded passes, changing only the patch.
 // With deep powder on both tyres the underlying materials disappear.
 function run(patch){
  const m=new Motor(48000,banks),l=new Float32Array(24000),r=new Float32Array(l.length)
  m.set({speed:14,rpm:2600,throttle:.3,air:here.air,...state,...patch})
  m.write(l,r)
  for(const ch of [l,r])assert(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
  assert(l.some((v,i)=>Math.abs(v-r[i])>.001))
  return l
 }
 const neutral={gravelL:0,lakeL:0,lakeR:0},snow={powderL:1,powderR:1}
 const plain=run(neutral),special=run({})
 const difference=Math.sqrt(special.reduce((s,v,i)=>s+(v-plain[i])**2,0)/plain.length)
 assert(difference>.003,'road audio difference '+difference)
 assert.deepEqual(run(snow),run({...snow,...neutral}))
 // The ground has recordings of its own here. The snow gives way to them, and
 // on gravel there are stones that hit the floor.
 {
  const m=new Motor(48000,banks),out=new Float32Array(2400),ground=forest?{gravelL:1,gravelR:1}:{lakeL:1,lakeR:1},stones=banks.find(b=>b.name===placeFile).shots.pebble
  let hits=0;const play=m.shots.play.bind(m.shots);m.shots.play=(b,name,...more)=>{hits+=name==='pebble';return play(b,name,...more)}
  const go=more=>{for(let i=0;i<60;i++){m.set({speed:15,rpm:2600,gripL:.4,gripR:.4,...more});m.write(out)}return {own:[...m.road.left.ownGain],gain:[...m.road.left.gain],hits}}
  const snowy=go({}),{own,gain}=go(ground)
  assert(snowy.own.every(v=>v<.002)&&snowy.hits===0);assert(own[forest?0:3]>(forest?.2:.12),own);assert(gain[0]<.5*snowy.gain[0])
  if(forest){const side=go({...ground,slide:.8,slip:.7});assert(side.own[2]>.5&&side.hits>8&&stones.length>1);assert(go({...ground,speed:2.5}).own[1]>.05)}else assert(!hits&&!stones)
 }
 console.log('PASS',process.env.BANA,'spatial ambience, walls, tyre mix and powder masking, PCM delta',difference.toFixed(4))
}
