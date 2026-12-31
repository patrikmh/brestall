// The troll forest: narrow roads that are clear all the way round, open land
// that can be reached from them, and a lap on time.
// Run from the checkout with node tests/skogen.mjs (Node 24).
import assert from 'node:assert/strict'
process.env.BANA='skogen'
const S=await import('../dist/site.js'),U=await import('../dist/ulrika.js'),{track}=await import('../dist/bana.js'),{createTrials,trials,poles,lapGates,GATES}=await import('../dist/trials.js'),{createFooting}=await import('../dist/footing.js'),{makeSnowpack}=await import('../dist/winter.js')
const {hypot,abs,max,min,atan2,PI}=Math
assert.equal(track,'skogen')
const plan=S.survey(),things=[...S.obstacles(),...S.extras()],trees=S.woods(plan)
const gap=(x,z,[a,b,w,h])=>hypot(max(0,abs(x-a)-w),max(0,abs(z-b)-h)),nearest=(x,z)=>min(...things.map(o=>gap(x,z,o)))
// A car has room along the middle of every road, and there is no water anywhere.
assert.equal(S.lakes.length,0);assert.equal(S.shore(0,0),20)
let metres=0
for(const {line,kind,name} of S.lines)for(let i=1;i<line.length;i++){
 const [ax,az,w]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az)
 assert(w<8.2,`${name} is ${w} m wide`)
 for(let s=0;s<l;s++){const x=ax+(bx-ax)*s/l,z=az+(bz-az)*s/l;if(plan.inside(x,z)<2)continue;metres++;assert(nearest(x,z)>1.05,`${name} is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`);if(kind==='street')assert(trees.every(t=>t[3]===4||hypot(t[0]-x,t[1]-z)>w/2+.9),`A tree stands on ${name}`)}
}
assert(metres>2200)
// The woods stand close: nearly everywhere there is a tall tree right behind the bank.
const loop=S.lines.find(l=>l.name==='Ulrikarundan').line;let close=0
for(const [x,z] of loop)close+=trees.filter(t=>t[2]>8&&hypot(t[0]-x,t[1]-z)<13).length>3
assert(close>loop.length*.8,`Only ${close} of ${loop.length} places are in the woods`);assert(trees.filter(t=>t[3]===5).length>150,'crooked trees')
// Every glade, field and yard can be reached from the road without a wall in the way.
const {x0,z0,w:W,h:H}=S.site,open=new Uint8Array(W*H),cell=(x,z)=>Math.round(z-z0)*W+Math.round(x-x0),solid=trees.filter(t=>t[4])
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=x0+i,z=z0+j;if(plan.inside(x,z)>1.1)open[j*W+i]=+(nearest(x,z)>1.1&&solid.every(t=>hypot(t[0]-x,t[1]-z)>1.2))}
const queue=[cell(...S.zones[0].at)];assert.equal(open[queue[0]],1);open[queue[0]]=2
for(let q=0;q<queue.length;q++)for(const d of [1,-1,W,-W])if(open[queue[q]+d]===1){open[queue[q]+d]=2;queue.push(queue[q]+d)}
for(const {name,line} of U.glades){let ok=0,all=0;for(let x=-160;x<160;x+=3)for(let z=-400;z<400;z+=3)if(S.polygon(line,x,z)<-3){all++;ok+=open[cell(x,z)]===2}assert(all>30&&ok>all*.7,`${name}: ${ok} of ${all} can be reached`)}
for(const {name,at:[x,z]} of S.zones){assert(nearest(x,z)>2.5,name);assert.equal(open[cell(x,z)],2,name)}
for(const [x,z] of S.mooseSpots)assert(nearest(x,z)>1.2&&trees.every(t=>t[3]===2||hypot(t[0]-x,t[1]-z)>3),`The moose is cramped at ${x}, ${z}`)
// Gravel for the most part, with ice in the shade. It is slippery everywhere.
let seed=5077;const footing=createFooting(()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296));let gravel=0,ice=0
for(const [x,z] of loop){const f=footing.at(x,z);gravel+=f>.35;ice+=f<-.35;const g=footing.hold(x,z,.5);assert(g>.1&&g<.75,`hold ${g}`)}
assert(gravel>loop.length*.5&&ice>loop.length*.1,`${gravel} gravel and ${ice} ice of ${loop.length}`)
// Little snow on the road, much more beside it.
const mask=Uint8Array.from({length:512*512},(_,i)=>128+60*Math.sin((i%512)*.0982)*Math.cos((i>>9)*.0859)),pack=makeSnowpack(mask,plan,footing);let on=0,off=0,m=0
for(const [x,z] of loop)on+=pack.sample(x+.9,z);for(let x=-150;x<150;x+=4)for(let z=-390;z<390;z+=4)if(plan.inside(x,z)>4&&plan.paved(x,z)>3){off+=pack.sample(x,z);m++}
assert(m>200&&off/m>.1&&on/loop.length<.07,`${on/loop.length} on the road and ${off/m} beside it`)
// ── The lap ──
const [hunt,lap]=trials;assert.deepEqual([hunt.id,lap.id],['troll','rundan']);assert.equal(lapGates.length,GATES);assert.equal(poles.length,GATES*2);assert(lap.medals[0]<lap.medals[1]&&lap.medals[1]<lap.medals[2])
for(const p of poles)assert(plan.paved(p.x,p.z)>.3,'A pole stands on the road')
const pts=[];for(let i=1;i<loop.length;i++){const [a,b]=loop[i-1],[c,d]=loop[i],l=hypot(c-a,d-b),n=max(1,Math.round(l));for(let j=0;j<n;j++)pts.push([a+(c-a)*j/n,b+(d-b)*j/n])}
let from=0,best=1e9;pts.forEach(([x,z],i)=>{const d=hypot(x-lap.at[0],z-lap.at[1]);if(d<best){best=d;from=i}});assert(best<1.5)
function drive(game,way,{laps=1.1,speed=12,skip=()=>false}={}){
 const events=[],views=[],dt=1/30;let s=from,past=null,wide=0
 for(let gone=0;gone<pts.length*laps;gone+=speed*dt){
  s+=way*speed*dt;const [x,z]=pts[((Math.floor(s)%pts.length)+pts.length)%pts.length],aside=(wide=max(0,min(60,wide+(skip(gone/pts.length)?2:-2)))),car={x:x+aside,z,yaw:0,vx:0,vz:0,speed,slip:0,hand:false,impact:0};events.push(...game.update(dt,car));const v=game.view();if(v&&v.state!==past)views.push(v);past=v?.state
 }
 return {events,views,ends:events.filter(e=>e.kind==='end')}
}
for(const way of [1,-1]){
 let kept=null;const game=createTrials({edge:()=>0,keep:s=>{kept=JSON.parse(JSON.stringify(s))}}),{events,ends,views}=drive(game,way,{laps:way>0?1.1:2.1})
 assert(ends.length>0&&ends[0].medal===3&&ends[0].record,`${ends.length} laps`);assert(events.filter(e=>e.kind==='point').length>=GATES-1);assert(kept.rundan.score>lap.medals[2]);assert(views.some(v=>v.state==='run'&&/kontroller kvar/.test(v.note)))
}
// One lap after the other without stopping, and none for whoever takes a short cut past a gate.
assert.equal(drive(createTrials({edge:()=>0}),1,{laps:3.1}).ends.length,3)
const cheat=drive(createTrials({edge:()=>0}),1,{skip:t=>t>.3&&t<.45}).ends;assert(cheat.length&&cheat[0].medal===0)
// Turning round starts a new lap the other way, and being put back at the start is not the same as driving there.
function legs(...rows){
 const game=createTrials({edge:()=>0}),ends=[];let s=from
 for(const [way,m,put] of rows){if(put)s=from;for(let q=0;q<m;q+=.4){s+=way*.4;const [x,z]=pts[((Math.floor(s)%pts.length)+pts.length)%pts.length];ends.push(...game.update(1/30,{x,z,yaw:0,vx:0,vz:0,speed:12,slip:0,hand:false,impact:0}).filter(e=>e.kind==='end'))}}
 return ends
}
const turned=legs([1,60],[-1,pts.length+80]);assert(turned.length===1&&turned[0].medal===3,'turned round')
assert.equal(legs([1,pts.length*.95],[1,60,true]).length,0,'put back at the start')
assert.equal(legs([1,pts.length*.95],[1,pts.length+60,true]).length,1)
assert.equal(drive(createTrials({edge:()=>0}),1,{speed:pts.length/170}).ends[0].medal,1)
console.log('PASS troll forest',S.lines.length,'roads',metres,'m',things.length,'obstacles',trees.length,'trees',U.glades.length,'open places, gravel',Math.round(100*gravel/loop.length)+' %, ice',Math.round(100*ice/loop.length)+' %')

// Build the real forest tile batches and the printed atlas without a GPU.
// Props in the snowbank must leave the entire surface of the lane free.
const {forestStops,trailShelter,bendMarkers,surroundings}=await import('../dist/surroundings.js')
assert(Object.keys(forestStops).length>=21)
for(const [name,[x,z,r]] of Object.entries(forestStops)){
 assert(plan.paved(x,z)>2&&plan.inside(x,z)<0,name+' must be beyond the shoulder')
 assert(trees.every(([a,b])=>hypot(a-x,b-z)>1.65),name+' overlaps a trunk')
 assert(Number.isFinite(r))
}
assert(plan.paved(trailShelter[0],trailShelter[2])>2)
const markers=bendMarkers(plan)
assert.equal(markers.length,13)
for(const [x,z,r,turn] of markers)assert(plan.paved(x,z)>1.5&&abs(turn)===1&&Number.isFinite(r))
const {Scene}=await import('../dist/three.module.js'),{createKit}=await import('../dist/yardkit.js'),{createRooms}=await import('../dist/rooms.js')
const {props}=await import('../dist/props.js'),{outskirts}=await import('../dist/outskirts.js'),{courses}=await import('../dist/courses.js'),{scarArt}=await import('../dist/ruin.js')
const skip=()=>{},gradient=()=>({addColorStop:skip}),words=new Set()
const pen=new Proxy({
 measureText:s=>({width:String(s).length*50,actualBoundingBoxAscent:72}),
 fillText:s=>words.add(s),createLinearGradient:gradient,createRadialGradient:gradient
},{get:(target,key)=>target[key]??skip})
globalThis.Path2D=class {}
globalThis.document={createElement(type){assert.equal(type,'canvas');return {getContext:()=>pen}}}
const warnings=console.warn
try{
 console.warn=(...args)=>assert.fail(args.join(' '))
 for(const coarse of [true,false]){
  words.clear()
  const scene=new Scene(),opts={scene,coarse,uniforms:{},textures:{}}
  const kit=createKit(opts),rooms=createRooms(opts)
  const world={kit,rooms,scene,coarse,plan,at:(x,z)=>pack.sample(x,z)}
  for(const build of [props,surroundings,outskirts,courses])build(world)
  kit.scars=scarArt(kit)
  kit.flush();rooms.flush()
  for(const name of ['TROLLSKOGEN','ULRIKARUNDAN','SKIDSPÅR','KÄVARPS MEJERI','INGVASTEBO SÅG','VIRKESINTAG','HONUNG','PACKARP','SPORTLOV'])assert(words.has(name),name)
  const size=coarse?2048:4096
  for(const {x,y,h} of kit.shelves)assert(x<=size&&y+h<=size,'forest artwork outside atlas')
  let triangles=0
  for(const {geometry} of scene.children){
   for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite),'invalid vertex')
   triangles+=(geometry.index?.count??geometry.attributes.position.count)/3
  }
  assert(triangles<(coarse?125000:160000),'base geometry exceeded forest budget')
  console.log('PASS forest atlas',size,'base triangles',triangles)
 }
}finally{console.warn=warnings}

const {checkSurfaces}=await import('./winterSurfaces.mjs')
checkSurfaces(plan)
