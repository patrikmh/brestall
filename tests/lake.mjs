// The second place to drive at: the open ice on Ämmern and the roads on land.
// Nobody has laid out a course there. Run from the checkout with node tests/lake.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
process.env.BANA='ammern'
const S=await import('../dist/site.js'),A=await import('../dist/ammern.js'),{makeSnowpack}=await import('../dist/winter.js'),{createFooting}=await import('../dist/footing.js')
const {createTrials,trials,clock}=await import('../dist/laps.js'),{atLake,tracks}=await import('../dist/bana.js'),contests=await import('../dist/contests.js')
const {PI,abs,hypot,max,min,atan2}=Math,{track,detours,lapLength,spot,alongLap}=A
const plan=S.survey(),things=[...S.obstacles(),...A.extras()],trees=A.woods(plan),solid=trees.filter(t=>t[5])
assert(atLake&&tracks.length===4&&tracks.some(t=>t.id==='kisa')&&contests.trials===trials&&trials.length===0&&contests.createTrials===createTrials)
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

// ── Room on the ice ──
// The way round is not marked, but there has to be room for it.
assert(lapLength>1900&&lapLength<2400)
// The whole width of it lies on the ice, and a car has room on all of it.
let tight=99
for(let s=0;s<lapLength;s+=1.5){
 const p=spot(s);
 for(const q of [-1,-.5,0,.5,1]){
  const o=q*(p.wide/2-1),x=p.x-p.v*o,z=p.z+p.u*o
  assert(plan.ice(x,z)>.4,`The way runs ashore at ${x.toFixed()}, ${z.toFixed()}`);assert(plan.inside(x,z)>1.6)
  const d=clear(x,z);tight=min(tight,d);assert(d>1.05,`The way is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`)
 }
}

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
 assert(alongLap(line[0][0],line[0][1]).off<4,name+' does not begin on the way round')
 assert(dry>60,`${name} is only ${dry.toFixed()} m on land`);ashore+=dry
}
// The ice is flat all the way in to the banks, and no step on the way is steep.
for(let k=0;k<plan.W*(plan.H-1);k++){
 const y=plan.land[k];assert(y>=-.8&&y<22);if(plan.shore[k]>1.6)assert(y===0)
 if(plan.ground[k]<0)for(const d of [1,plan.W])if(plan.ground[k+d]<0)assert(abs(plan.land[k+d]-y)<.2,'There is a step in the road at '+(S.site.x0+k%plan.W)+', '+(S.site.z0+Math.floor(k/plan.W)))
}

// ── What stands there ──
for(const {name,at:[x,z]} of S.zones){
 assert(clear(x,z)>3.2,`${name} starts ${clear(x,z).toFixed(1)} m from something solid`);assert(plan.inside(x,z)>3,name+' is not on the ice')
}
for(const [x,z] of [...S.streetLamps,...A.tents,...A.men,A.goat,A.angler,A.camp])assert(plan.paved(x,z)>.35,`Something stands in the way at ${x}, ${z}`)
// Nothing on the lake says that this is a place for races.
for(const name of ['gate','signs','barriers','torches'])assert(A[name]===undefined,name+' is back on the lake')
for(const [x] of [...A.masts,...A.flagpoles])assert(x>S.site.x0+S.site.w+100,'A flood light or a flag is back on the lake')
assert(A.lines.every(l=>l.kind!=='course'),'Somebody has ploughed a course');for(let k=0;k<plan.W*plan.H;k++)assert(plan.lane[k*4]===0)
for(const [x,z] of [...A.jetties,...A.jetties.map(A.tip)])assert(plan.paved(x,z)>1.4,`A jetty reaches a road at ${x}, ${z}`)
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
const mean=list=>list.reduce((a,b)=>a+b,0)/list.length,open=[],land=[],hold=[]
for(let x=-500;x<500;x+=3.3)for(let z=-390;z<390;z+=3.1){const d=pack.sample(x,z);assert(Number.isFinite(d)&&d>=0&&d<1.2);if(plan.ice(x,z)<-6&&plan.paved(x,z)>5)land.push(d);if(plan.ice(x,z)>13&&plan.paved(x,z)>5){open.push(d);hold.push(footing.at(x,z))}}
// The wind has left bare ice, hard snow and low drifts, all of it to drive on.
assert(mean(open)>.01&&mean(open)<.09,'Snow on the open ice: '+mean(open));assert(Math.max(...open)<.24,'A drift stops the car: '+Math.max(...open));assert(mean(land)>.25,'There is too little snow on land: '+mean(land))
const bare=hold.filter(f=>f<-.4).length/hold.length,firm=hold.filter(f=>f>-.15).length/hold.length;assert(bare>.08&&firm>.2,`Bare ${bare}, firm ${firm}`);assert(hold.every(f=>f<.6&&f>=-1))
const road=detours.road134.line.filter(([x,z])=>plan.ice(x,z)<-4).map(([x,z])=>footing.at(x,z));assert(mean(road)>mean(hold)+.3,'Road 134 is as slippery as the ice')

// ── Nothing to win ──
{const game=createTrials();for(let i=0;i<300;i++)assert(game.update(1/60,{x:-262+i,z:-268,speed:11}).length===0&&game.view()===null);assert(!game.running);game.reset()}
assert(clock(183.46)==='3:03,4'&&clock(59.99)==='0:59,9'&&clock(8)==='0:08,0')
{
 const {lakeside}=await import('../dist/lakeside.js')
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
   // Letter boxes are the only thing on posts, and nothing springs back.
   assert(!kit.things.some(t=>['stick','barrier'].includes(t.kind)),'a stick or a barrier is back')
   assert(kit.things.filter(t=>t.kind==='sign').length===2,'a sign is back');assert(course.length===0)
   kit.scars=scarArt(kit);kit.flush();rooms.flush()
   const size=kit.sheetMap.image.width
   for(const {x,y,h} of kit.shelves)assert(x<=size&&y+h<=size,'lake sign outside atlas')
   for(const {geometry} of scene.children)if(geometry)for(const attribute of Object.values(geometry.attributes))assert(attribute.array.every(Number.isFinite),'invalid lake vertex')
  }
 }finally{console.warn=warn;globalThis.document=doc;globalThis.Path2D=path}
}
console.log('PASS Ämmern,',lapLength.toFixed(),'m round,',ashore.toFixed(),'m of road on land, steepest 1 in',(1/steepest).toFixed(),'·',things.length,'obstacles',trees.length,'trees ·','snow cm',(mean(open)*100).toFixed(1),(mean(land)*100).toFixed(1),'· room',tight.toFixed(1),'m')

const {checkSurfaces}=await import('./winterSurfaces.mjs')
checkSurfaces(plan)
