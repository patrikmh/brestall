import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

// Each map is initialised once on page load. Give it a fresh module graph.
if(!process.argv[2]){
 for(const track of ['skogen','ammern'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),track],{stdio:'inherit'})
}else{
 process.env.BANA=process.argv[2]
 const {survey,lines,halls,shore}=await import('../dist/site.js')
 const {createAround,places}=await import('../dist/around.js')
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
 }else{
  assert(shore(...road)<-20&&shore(...shoreOrField)>16)
  assert(here.level('lake')>.1&&!there.level('lake'))
  assert(there.level('forest')>.1&&!here.level('forest'))
  assert(here.level('storm')>there.level('storm'))
  assert(!take(road,{speed:0},120).count('crack'))
  assert(!take(shoreOrField,{speed:18},120).count('crack'))
  const fast=take(road,{speed:18},120),slow=take(road,{speed:6},120)
  assert(fast.count('crack')>2*slow.count('crack')&&slow.count('crack')>0)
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
 console.log('PASS',process.env.BANA,'spatial ambience, walls, tyre mix and powder masking, PCM delta',difference.toFixed(4))
}
