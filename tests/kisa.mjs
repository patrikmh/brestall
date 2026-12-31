import assert from 'node:assert/strict'
process.env.BANA='kisa'
const S=await import('../dist/site.js'),{makeSnowpack}=await import('../dist/winter.js'),{createFooting}=await import('../dist/footing.js'),{createTrials,lapGates}=await import('../dist/trials.js'),{surroundings}=await import('../dist/surroundings.js')
const plan=S.survey(),foot=createFooting(()=>.5,plan),pack=makeSnowpack(new Uint8Array(512*512).fill(150),plan,foot)
assert.ok(S.heaps.length>0,"terrain shader requires nonempty heap arrays")
const woods=S.woods(plan),all=S.obstacles(),line=S.lines[0].line
let dist=0,nearest=Infinity,low=1,maxSnow=0,closest
for(const [i,[x,z,w]] of line.entries()){
 if(i)dist+=Math.hypot(x-line[i-1][0],z-line[i-1][1])
 low=Math.min(low,foot.at(x,z));maxSnow=Math.max(maxSnow,pack.sample(x,z))
 for(const [a,b,c,d,kind] of all){
  const gap=Math.hypot(Math.max(0,Math.abs(a-x)-c),Math.max(0,Math.abs(b-z)-d))-w/2
  if(gap<nearest){nearest=gap;closest=[a,b,kind,x,z]}
 }
}
console.log({woods:woods.length,dist,nearest,closest,low,maxSnow},lapGates[0])
assert.ok(low>.55&&maxSnow<.01&&nearest>0&&lapGates.length===16)
for(const dir of [1,-1]){
 const ref=createTrials({edge:(x,z)=>-plan.paved(x,z)})
 ref.reset()
 const route=dir===1?line:[...line].reverse(),events=[]
 let prev=route[0]
 for(const [x,z] of [...route,...route]){
  const d=Math.hypot(x-prev[0],z-prev[1]),n=Math.ceil(d*4)
  for(let i=1;i<=n;i++)events.push(...ref.update(d/n/15,{x:prev[0]+(x-prev[0])*i/n,z:prev[1]+(z-prev[1])*i/n,yaw:0,slip:0,speed:15}))
  prev=[x,z]
 }
 assert.ok(events.filter(e=>e.kind==='point').length>=15&&ref.saved.rundan?.score>0)
}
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
  assert(words.has('KISA  •  FOLKRACE'))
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
