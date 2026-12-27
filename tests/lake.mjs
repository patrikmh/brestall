// The second place to drive at: the course on Ämmern, the roads on land and the
// laps that are timed there. Run from the checkout with node tests/lake.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
process.env.BANA='ammern'
const S=await import('../dist/site.js'),A=await import('../dist/ammern.js'),{makeSnowpack}=await import('../dist/winter.js'),{createFooting}=await import('../dist/footing.js')
const {createTrials,trials,medal,clock,start}=await import('../dist/laps.js'),{atLake,tracks}=await import('../dist/bana.js'),contests=await import('../dist/contests.js')
const {PI,abs,hypot,max,min,atan2}=Math,{track,detours,lapLength,spot,alongLap}=A
const plan=S.survey(),things=[...S.obstacles(),...A.extras()],trees=A.woods(plan),solid=trees.filter(t=>t[5])
assert(atLake&&tracks.length===3&&contests.trials===trials&&contests.createTrials===createTrials)
// Whatever the plan asks the lake for has to be there. A name that is missing
// would put a piece of the depot on the ice without a word.
const plain=readFileSync(new URL('../dist/site.js',import.meta.url),'utf8')
for(const name of [...plain.matchAll(/other\?\.(\w+)/g),...plain.matchAll(/export const \{([\w,]+)\}=skogen\?ulrika:other/g)].flatMap(m=>m[1].split(',')))assert(A[name]!==undefined,`ammern.js has no ${name}`)

const gap=(x,z,[a,b,w,h])=>hypot(max(0,abs(x-a)-w),max(0,abs(z-b)-h))
// Guard rails stand at an angle, so they are measured along their own way.
const from=(x,z,o)=>{if(o[4]!=='guard')return gap(x,z,o);const c=Math.cos(o[5]),s=Math.sin(o[5]),u=x-o[0],v=z-o[1];return hypot(max(0,abs(u*c-v*s)-o[2]),max(0,abs(u*s+v*c)-o[3]))}
const cells=new Map(),key=(x,z)=>Math.floor(x/12)*4096+Math.floor(z/12)
for(const t of solid){const k=key(t[0],t[1]);cells.has(k)?cells.get(k).push(t):cells.set(k,[t])}
const trunk=(x,z)=>{let d=99;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of cells.get(key(x+i*12,z+j*12))??[])d=min(d,hypot(t[0]-x,t[1]-z));return d}
const clear=(x,z)=>min(...things.map(o=>from(x,z,o)),trunk(x,z)-.3)

// ── The shape of the lake ──
const area=p=>abs(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-u*z},0)/2),box=p=>[0,1].map(k=>max(...p.map(q=>q[k]))-min(...p.map(q=>q[k])))
const [wide,high]=box(A.limit)
assert(wide>820&&wide<960&&high>620&&high<760,`The lake is ${wide.toFixed()} by ${high.toFixed()} m`)
assert(A.isles.length>1&&A.isles.every(p=>p.every(([x,z])=>S.polygon(A.limit,x,z)<0)),'An island has drifted ashore')
assert(area(A.isles[0])>area(A.limit)*.02,'Stora ön is not large')

// ── The course ──
assert(lapLength>1900&&lapLength<2400)
// The whole width of it lies on the ice, and a car has room on all of it.
let tight=99
for(let s=0;s<lapLength;s+=1.5){
 const p=spot(s);assert(p.wide>=8,'The course is '+p.wide+' m wide at '+s)
 for(const q of [-1,-.5,0,.5,1]){
  const o=q*(p.wide/2-1),x=p.x-p.v*o,z=p.z+p.u*o
  assert(plan.ice(x,z)>.4,`The course runs ashore at ${x.toFixed()}, ${z.toFixed()}`);assert(plan.inside(x,z)>1.6)
  const d=clear(x,z);tight=min(tight,d);assert(d>1.05,`The course is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`)
 }
}
// Where it runs out and back through the narrows there is snow in between.
for(let s=0;s<lapLength;s+=6){const p=spot(s);for(let t=s+90;t<lapLength-90+min(0,s-90);t+=6){const q=spot(t);assert(hypot(p.x-q.x,p.z-q.z)>(p.wide+q.wide)/2+1.5,`Both ways meet at ${p.x.toFixed()}, ${p.z.toFixed()}`)}}

// ── The ways on land ──
let steepest=0,ashore=0
for(const [id,{name,line}] of Object.entries(detours)){
 let dry=0,l=0
 for(let i=1;i<line.length;i++){
  const [x,z,w]=line[i],[a,b]=line[i-1],step=hypot(x-a,z-b),u=(x-a)/step,v=(z-b)/step;l+=step
  const up=(plan.rise(x,z)-plan.rise(a,b))/step;steepest=max(steepest,abs(up));assert(abs(up)<.16,`${name} climbs ${up.toFixed(2)} at ${x.toFixed()}, ${z.toFixed()}`)
  if(plan.ice(x,z)<-1.5)dry+=step
  for(const q of [-1,0,1]){
   const o=q*(w/2-1.1),px=x-v*o,pz=z+u*o
   assert(plan.inside(px,pz)>.9,`${name} ends at ${px.toFixed(1)}, ${pz.toFixed(1)}`)
   assert(clear(px,pz)>.95,`${name} is blocked at ${px.toFixed(1)}, ${pz.toFixed(1)}`)
   assert(abs(plan.rise(px,pz)-plan.rise(x,z))<.45,`${name} leans too much at ${x.toFixed()}, ${z.toFixed()}`)
  }
 }
 assert(alongLap(line[0][0],line[0][1]).off<4,name+' does not begin on the course')
 if(id==='link')assert(dry<20,'Genvägen runs on ice');else{assert(dry>60,`${name} is only ${dry.toFixed()} m on land`);ashore+=dry}
}
// The ice is flat all the way in to the banks, and no step on the way is steep.
for(let k=0;k<plan.W*(plan.H-1);k++){
 const y=plan.land[k];assert(y>=-.8&&y<22);if(plan.shore[k]>1.6)assert(y===0)
 if(plan.ground[k]<0)for(const d of [1,plan.W])if(plan.ground[k+d]<0)assert(abs(plan.land[k+d]-y)<.2,'There is a step in the road at '+(S.site.x0+k%plan.W)+', '+(S.site.z0+Math.floor(k/plan.W)))
}

// ── What stands there ──
for(const {name,at:[x,z]} of S.zones){
 assert(clear(x,z)>3.2,`${name} starts ${clear(x,z).toFixed(1)} m from something solid`);assert(plan.paved(x,z)<-2&&plan.inside(x,z)>3,name+' is not on the course')
}
// The ice in front of Opphem is ploughed as a whole, with flood lights and one leg of the gate on it.
const lanes=(x,z)=>plan.lane[(Math.round(z-S.site.z0)*plan.W+Math.round(x-S.site.x0))*4]+plan.lane[(Math.round(z-S.site.z0)*plan.W+Math.round(x-S.site.x0))*4+1]+plan.lane[(Math.round(z-S.site.z0)*plan.W+Math.round(x-S.site.x0))*4+2]
for(const [x,z] of [...S.streetLamps,...A.flagpoles,...A.torches,...A.signs,...A.tents,...A.men,A.goat,A.angler,A.camp])assert(plan.paved(x,z)>.35,`Something stands in the way at ${x}, ${z}`)
for(const [x,z] of [...A.masts,...A.gate.legs])assert(lanes(x,z)===0,`Something stands in the way at ${x}, ${z}`)
for(const [x,z] of [...A.jetties,...A.jetties.map(A.tip)])assert(plan.paved(x,z)>1.4,`A jetty reaches the course at ${x}, ${z}`)
for(const [a,b] of A.jetties.map(j=>[j,A.tip(j)]))assert(plan.ice(...b)>2&&plan.ice(a[0],a[1])<3,'A jetty stands on land')
for(const [x,z,,kind] of trees){assert(plan.paved(x,z)>(kind===4?.25:1.4),`Something grows in the way at ${x.toFixed()}, ${z.toFixed()}`);if(kind<4)assert(plan.ice(x,z)<.5,`A tree grows on the ice at ${x.toFixed()}, ${z.toFixed()}`)}
for(const [x,z] of S.mooseSpots)assert(plan.paved(x,z)>3&&clear(x,z)>1.2&&plan.inside(x,z)<20,`The moose is cramped at ${x}, ${z}`)

// ── Snow and grip ──
const size=512,mask=new Uint8Array(size*size);let seed=7
const rough=Float64Array.from({length:4096},()=>((seed=(seed*16807)%2147483647)/2147483647))
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const u=i/64,v=j/64,a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,at=(p,q)=>rough[(p&7)+(q&7)*8]
 mask[j*size+i]=255*((at(a,b)*(1-f)+at(a+1,b)*f)*(1-g)+(at(a,b+1)*(1-f)+at(a+1,b+1)*f)*g)
}
const footing=createFooting(()=>((seed=(seed*16807)%2147483647)/2147483647),plan),pack=makeSnowpack(mask,plan,footing)
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length,course=[],land=[],hold=[],loose=[]
for(let s=0;s<lapLength;s+=2){const p=spot(s);for(const q of [-.3,0,.3]){const x=p.x-p.v*p.wide*q,z=p.z+p.u*p.wide*q;course.push(pack.sample(x,z));hold.push(footing.at(x,z))}}
for(let x=-500;x<500;x+=7.3)for(let z=-390;z<390;z+=7.1){const d=pack.sample(x,z);assert(Number.isFinite(d)&&d>=0&&d<1.2);if(plan.ice(x,z)<-6&&plan.paved(x,z)>5)land.push(d);if(plan.ice(x,z)>1&&plan.paved(x,z)>5)loose.push(footing.at(x,z))}
assert(mean(course)<.06,'The course is deep in snow: '+mean(course));assert(mean(land)>.25,'There is too little snow on land: '+mean(land))
assert(mean(hold)>mean(loose)+.1,'The course holds no better than the ice beside it');assert(hold.every(f=>f<.6&&f>=-1),'The course is dry somewhere')
const road=detours.road134.line.filter(([x,z])=>plan.ice(x,z)<-4).map(([x,z])=>footing.at(x,z));assert(mean(road)>mean(hold)+.3,'Road 134 is as slippery as the ice')

// ── Laps ──
// Follow a line at a steady speed and note what the clock says.
const lap=(way=[],back=false)=>{
 const out=[];for(let s=0;s<lapLength;s+=1){const p=spot(s);out.push([p.x,p.z,s])}
 for(const id of way){
  const line=detours[id].line.map(([x,z])=>[x,z,-1]),a=alongLap(line[0][0],line[0][1]).s,b=alongLap(line.at(-1)[0],line.at(-1)[1]).s,i=out.findIndex(q=>q[2]>=a)
  // The road to the church goes round it and back the same way.
  if(id==='church')out.splice(i,0,...line,...line.slice(0,8).reverse());else out.splice(i,out.findIndex(q=>q[2]>=b)-i,...line)
 }
 return back?out.reverse():out
}
function run(game,line,{speed=11,laps=1,stop=null,from:begin=0}={}){
 const dt=1/60,said=[],views=[];let at=begin,x,z;[x,z]=line[at]
 for(let t=0,left=laps*line.length+90;left>0&&t<1500;t+=dt){
  let go=stop&&t>stop[0]&&t<stop[1]?0:speed*dt;const v=go/dt
  while(go>0){const [a,b]=line[(at+1)%line.length],d=hypot(a-x,b-z);if(d>go){x+=(a-x)/d*go;z+=(b-z)/d*go;go=0}else{x=a;z=b;go-=d;at=(at+1)%line.length;left--}}
  for(const e of game.update(dt,{x,z,speed:v}))said.push({...e,t})
  const w=game.view();if(w)views.push(w)
 }
 return {said,views,ends:said.filter(e=>e.kind==='end')}
}
const measure=line=>line.reduce((a,[x,z],i)=>{const [u,v]=line[(i+1)%line.length];return a+hypot(u-x,v-z)},0)
// The whole lake, on the ice and by every road on land, counts as one lap.
let kept=null
for(const way of [[],['opphem'],['woods'],['road134'],['island'],['church'],['opphem','road134','woods','island']]){
 const line=lap(way),game=createTrials({keep:s=>{kept=s}}),{ends}=run(game,line),want=measure(line)/11
 assert(ends.length===1&&ends[0].id==='runt',`${way.join(' and ')||'The lap'} gave ${JSON.stringify(ends)}`)
 assert(abs(game.saved.runt.score-want)<.8,`${way} took ${game.saved.runt.score}, not ${want}`);assert(kept===game.saved&&game.saved.runt.splits.length===4)
}
// The short way across is the lap round the big island.
{
 const line=lap(['link']),game=createTrials(),{ends,said}=run(game,line,{laps:3})
 assert(ends.length===3&&ends.every(e=>e.id==='stora'),JSON.stringify(ends));assert(abs(game.saved.stora.score-measure(line)/11)<.8&&!game.saved.runt)
 assert(said.filter(e=>e.kind==='start').length===4,'A new lap begins where the last one ends')
}
// The wrong way round, a long stop on the way and a start that is missed count for nothing.
assert(run(createTrials(),lap([],true)).said.length===0)
assert(run(createTrials(),lap(),{stop:[40,70]}).ends.length===0);assert(run(createTrials(),lap(),{stop:[40,50]}).ends.length===1)
// The best lap stays, a slower one says by how much, and nonsense is thrown away.
{
 const line=lap(),game=createTrials();run(game,line,{speed:12});const best=game.saved.runt.score;game.reset()
 const {views}=run(game,line,{speed:10});assert(game.saved.runt.score===best);assert(views.some(v=>v.state==='done'&&/från ditt bästa/.test(v.note)));game.reset()
 const faster=run(game,line,{speed:14});assert(game.saved.runt.score<best&&faster.views.some(v=>v.state==='done'&&v.record&&/snabbare än förut/.test(v.note)))
 assert(faster.views.some(v=>v.state==='run'&&/−\d+,\d s mot ditt bästa/.test(v.note)))
 const again=createTrials({saved:JSON.parse(JSON.stringify(game.saved))});assert.deepEqual(again.saved,game.saved)
 for(const bad of [null,7,{runt:{score:-3}},{runt:{score:'x'}},{rutan:{score:900}}])assert.deepEqual(createTrials({saved:bad}).saved,{})
}
for(const t of trials){assert(t.medals.length===3&&t.medals[0]>t.medals[1]&&t.medals[1]>t.medals[2]);assert.deepEqual([t.medals[0]+1,...t.medals].map(s=>medal(t,s)),[0,1,2,3]);assert(medal(t,0)===0)}
assert(clock(183.46)==='3:03,4'&&clock(59.99)==='0:59,9'&&clock(8)==='0:08,0')
// The car waits in front of the line and looks along the course.
{const [x,z,yaw]=A.grid,d=(x-start.x)*start.u+(z-start.z)*start.v;assert(d<-10&&d>-26);assert(abs(atan2(Math.sin(atan2(-start.u,-start.v)-yaw),Math.cos(atan2(-start.u,-start.v)-yaw)))<PI/8)}
// Grid arrows must stay within the ploughed lane. Each checkpoint line
// matches the colour of the flags for its own lap.
{
 const {lakeLines,lakeside,lakeBends}=await import('../dist/lakeside.js')
 const lines=[]
 lakeLines((ends,width,colour)=>lines.push({ends,width,colour}),(a,b)=>[a,b])
 const checks=lines.filter(({ends:[[x,z],[a,b]]})=>hypot(a-x,b-z)>4)
 assert.deepEqual(checks.map(q=>q.colour),trials.flatMap((t,i)=>t.gates.map(()=>i?'orange':'blue')))
 for(const {ends,width,colour} of lines){
  assert(width>0&&ends.flat().every(Number.isFinite))
  if(colour==='blue'&&!checks.some(line=>line.ends===ends))for(const [x,z] of ends)assert(plan.paved(x,z)<0,'start marking beyond the lane')
 }

 const boards=lakeBends(plan)
 assert(boards.some(b=>b[3]===1)&&boards.some(b=>b[3]===-1))
 for(const [x,z,ry] of boards){
  const p=spot(alongLap(x,z).s-18)
  const facing=((p.x-x)*Math.sin(ry)+(p.z-z)*Math.cos(ry))/hypot(p.x-x,p.z-z)
  assert(facing>.90,'bend board turned away from the approaching driver')
  assert(plan.paved(x,z)>1,'bend board in a lane')
 }
 // Fit the whole lake into the same sign atlas and batches as in buildWorld.
 const {Scene}=await import('../dist/three.module.js'),{createKit}=await import('../dist/yardkit.js'),{createRooms}=await import('../dist/rooms.js')
 const {props}=await import('../dist/props.js'),{outskirts}=await import('../dist/outskirts.js'),{scarArt}=await import('../dist/ruin.js')
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 const pen=new Proxy({measureText:s=>({width:String(s).length*50,actualBoundingBoxAscent:72}),createLinearGradient:gradient,createRadialGradient:gradient},{get:(target,key)=>target[key]??noop})
 const warn=console.warn,doc=globalThis.document,path=globalThis.Path2D
 try{
  console.warn=(...args)=>assert.fail(args.join(' '))
  globalThis.Path2D=class {}
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  for(const coarse of [true,false]){
   const scene=new Scene(),opts={scene,coarse,uniforms:{},textures:{}}
   const kit=createKit(opts),rooms=createRooms(opts),world={kit,rooms,scene,coarse,plan,at:S.rise}
   props(world);outskirts(world)
   const {course}=lakeside(world)
   const signs=kit.things.filter(t=>t.remaining)
   assert(signs.length>=7&&signs.at(-1).remaining===50,'missing finish countdown')
   for(const {x,z,yaw,remaining} of signs){
    const from=spot(A.startAt+lapLength-remaining-22)
    const facing=((from.x-x)*Math.sin(yaw)+(from.z-z)*Math.cos(yaw))/hypot(from.x-x,from.z-z)
    assert(facing>.99&&plan.paved(x,z)>1.9,'distance board hidden or inside a lane')
   }
   kit.scars=scarArt(kit);kit.flush();rooms.flush()
   assert.equal(course.slice(2).reduce((sum,q)=>sum+q.rows.length,0),boards.length)
   const size=kit.sheetMap.image.width
   for(const {x,y,h} of kit.shelves)assert(x<=size&&y+h<=size,'lake sign outside atlas')
   for(const {geometry} of scene.children)if(geometry)for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite),'invalid lake vertex')
  }
 }finally{console.warn=warn;globalThis.document=doc;globalThis.Path2D=path}
}
console.log('PASS Ämmern,',lapLength.toFixed(),'m of course,',ashore.toFixed(),'m of road on land, steepest 1 in',(1/steepest).toFixed(),'·',things.length,'obstacles',trees.length,'trees ·','snow cm',(mean(course)*100).toFixed(1),(mean(land)*100).toFixed(1),'· room',tight.toFixed(1),'m')

const {checkSurfaces}=await import('./winterSurfaces.mjs')
checkSurfaces(plan)
