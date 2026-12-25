import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
// The ones that hide in the woods, driven past by a car that is out to get them.
const {read,puppet}=await import('../dist/wild.js'),{surprises,createHunt,eggs,leg}=await import('../dist/surprises.js'),S=await import('../dist/site.js'),T=await import('../dist/three.module.js')
const {hypot,abs,sin,cos,PI,max}=Math

// ── The file ──
const models=read(new Uint8Array(readFileSync(new URL('../dist/art/wild.bin',import.meta.url))))
const size={moose:[2.2,2.75,3.6],hare:[.25,.55,.6],gnome:[.5,1.02,.5],angler:[.85,1.42,1.3]}
for(const [name,want] of Object.entries(size)){
 const m=models[name];assert.ok(m,name);assert.equal(m.levels.length,2);m.bones.forEach(([,p,at],i)=>assert.ok(p<i&&at.every(Number.isFinite),name+': bones'))
 assert.ok(m.levels[0].index.length>3*m.levels[1].index.length&&m.levels[0].index.length/3<20000,name+': budget')
 for(const l of m.levels){
  const low=[9,9,9],high=[-9,-9,-9];assert.ok(l.index.every(i=>i<l.n))
  for(let i=0;i<l.n;i++){for(let k=0;k<3;k++){low[k]=Math.min(low[k],l.place[i*3+k]);high[k]=max(high[k],l.place[i*3+k])}assert.ok(l.limb[i*4]<m.bones.length&&l.limb[i*4+1]<m.bones.length);const q=hypot(l.face[i*4],l.face[i*4+1],l.face[i*4+2]);assert.ok(q>120&&q<134,name+': normal')}
  want.forEach((w,k)=>assert.ok(abs(high[k]-low[k]-w)<w*.22+.05,`${name}: ${k} is ${(high[k]-low[k]).toFixed(2)}`));assert.ok(low[1]>-.03&&low[1]<.03,name+' stands on the ground')
 }
}
// One stride joins up with the next, and the foot on the ground is not bent.
for(const front of [true,false]){for(let p=0;p<6.3;p+=.02)leg(p,front).forEach((v,i)=>assert.ok(abs(v-leg(p+.02,front)[i])<.04));for(let p=.1;p<3;p+=.1)assert.ok(abs(leg(p,front)[2])<1e-9)}

// ── Keeping count ──
let kept;const count=createHunt({saved:['alg','nonsense'],keep:l=>kept=l})
assert.equal(count.got.size,1);assert.equal(count.find('alg'),false);assert.equal(count.view(.1),null);assert.ok(count.find('bock'));assert.deepEqual(kept,['alg','bock'])
assert.equal(count.view(.1,true),null);const first=count.view(.1);assert.ok(first.fresh&&first.score==='2/'+eggs.length&&!count.view(.1).fresh);for(let i=0;i<70;i++)count.view(.1);assert.equal(count.view(.1),null)
assert.equal(createHunt({saved:{length:3}}).got.size,0);assert.equal(new Set(eggs.map(e=>e.id)).size,eggs.length);assert.ok(eggs.every(e=>e.name.length<24&&e.found.length<46&&e.hint.length<56))

// ── The real plan, with a kit that builds nothing ──
const plan=S.survey(),trees=S.woods(plan),obstacles=S.obstacles(),scene=new T.Scene
const kit=new Proxy({repeat:(g,rows)=>{const m=new T.InstancedMesh(new T.BufferGeometry,new T.MeshBasicMaterial,rows.length);m.geometry.setAttribute('instTint',new T.InstancedBufferAttribute(new Uint8Array(rows.length*4).fill(255),4,true));return m},prototype:f=>{f(kit);return null}},{get:(o,k)=>o[k]??(()=>kit)})
const value=v=>({value:v}),uniforms={eve:value(1),bonfire:value(new T.Vector4(0,0,0,0))};let seed=5;const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
const hunt=createHunt(),world=surprises({scene,kit,uniforms,coarse:false,canvas:()=>new T.Texture,at:(x,z)=>.17,plan,trees,obstacles,models,hunt,random})
const me={x:0,z:0,vx:0,vz:0,speed:0,playing:true,night:0,sky:1,zoom:1,tall:700,eye:new T.Vector3(0,1.6,0),ahead:new T.Vector3(0,0,-1),flame:{energy:0,x:0,y:0,z:0},spawn(...a){assert.ok(a.every(Number.isFinite),'vapour')}}
// Moves the car towards a place at so many metres a second, looking there or
// at something else.
function drive(to,speed,seconds,each=()=>{},look){
 for(let i=0;i<seconds*30;i++){
  const [tx,tz]=typeof to==='function'?to():to,dx=tx-me.x,dz=tz-me.z,d=max(.001,hypot(dx,dz)),v=d<.5?0:speed;me.vx=dx/d*v;me.vz=dz/d*v;me.speed=v;me.x+=me.vx/30;me.z+=me.vz/30
  const u=look?look[0]-me.x:dx,w=look?look[1]-me.z:dz,l=max(.001,hypot(u,w));me.eye.set(me.x-u/l*5,1.7,me.z-w/l*5);me.ahead.set(u/l,0,w/l);world.step(1/30,me);each()
 }
}
const {moose,gnome,hare,goat}=world.by
// Someone who drives by slowly gets to see the moose, and he stays where he is.
moose.put(0);const [mx,mz]=S.mooseSpots[0];[me.x,me.z]=[-85.6,mz+40];drive([-85.6,mz],7,8);assert.equal(moose.mode,'idle');drive([-85.6,mz],0,2,undefined,[mx,mz]);assert.ok(hunt.got.has('alg'),'The moose is seen from the road')
// Chased from every spot he gets away unharmed, and turns up somewhere else.
for(const [i,[x,z]] of S.mooseSpots.entries()){
 moose.put(i);const road=S.lines.filter(r=>r.kind!=='trail').flatMap(r=>r.line).sort((a,b)=>hypot(a[0]-x,a[1]-z)-hypot(b[0]-x,b[1]-z))[0];[me.x,me.z]=road;let least=99,longest=0
 drive(()=>[moose.at[0],moose.at[2]],14,14,()=>{if(moose.mode!=='away'){least=Math.min(least,hypot(moose.at[0]-me.x,moose.at[2]-me.z));longest++}})
 assert.ok(least>3.2,`The moose was hit at spot ${i}, ${least.toFixed(1)} m`);assert.ok(moose.at.every(Number.isFinite));[me.x,me.z]=[250,0];drive([252,0],1,70);assert.equal(moose.mode,'idle',`He never came back after spot ${i}`);assert.ok(hypot(moose.at[0]-me.x,moose.at[2]-me.z)>90)
}
// The gnome has the spruce between himself and the car, however it circles.
{
 const [tx,tz]=S.gnome;let a=0;[me.x,me.z]=[tx+20,tz];drive([tx+20,tz],0,6);let hidden=0,all=0
 drive(()=>{a+=.0016;return [tx+20*cos(a),tz+20*sin(a)]},3,30,()=>{const [x,,z]=gnome.at,u=tx-me.x,v=tz-me.z,d=hypot(u,v);all++;if(((x-tx)*u+(z-tz)*v)/d>.9)hidden++});assert.ok(hidden/all>.97,`He was seen ${all-hidden} times of ${all}`)
 // Stand still, and he takes a look.
 let out=0;const stay=[me.x,me.z];drive(stay,0,8,()=>{const [x,,z]=gnome.at,u=tx-me.x,v=tz-me.z,d=hypot(u,v);out=max(out,abs((x-tx)*v-(z-tz)*u)/d)},[tx,tz]);assert.ok(out>.8,'The gnome never looks');assert.ok(hunt.got.has('tomte'))
}
// The hare outruns the car, too.
hare.put(1);{const [x,,z]=hare.at;[me.x,me.z]=[x+30,z];let least=99;drive(()=>[hare.at[0],hare.at[2]],16,9,()=>{if(hare.mode==='run')least=Math.min(least,hypot(hare.at[0]-me.x,hare.at[2]-me.z))});assert.ok(least>2.2&&hunt.got.has('hare'),`The hare was hit, ${least}`)}
// Nothing but a flame close by sets fire to the goat, and it only burns once.
{
 const [x,z]=S.goat;[me.x,me.z]=[x,z-5];Object.assign(me.flame,{x,z:z-9,energy:1});drive([x,z-5],0,1);assert.ok(goat.burn<0);me.flame.energy=0;me.flame.z=z-3;drive([x,z-5],0,1);assert.ok(goat.burn<0)
 me.flame.energy=1;drive([x,z-5],0,.1);me.flame.energy=0;let most=0;drive([x,z-8],1,30,()=>most=max(most,uniforms.bonfire.value.w));assert.ok(most>.8&&hunt.got.has('bock'));drive([x,z-8],0,45);assert.equal(uniforms.bonfire.value.w,0)
 // Afterwards the light belongs to the lantern of the gnome again, close to him.
 ;[me.x,me.z]=[S.gnome[0]+20,S.gnome[1]];drive([me.x,me.z],0,2);const {x:u,y:v,z:w,w:lit}=uniforms.bonfire.value;assert.ok(lit<-.2&&hypot(u-gnome.at[0],w-gnome.at[2])<.7&&v>.2&&v<.9,`The lantern does not shine, ${lit}`);[me.x,me.z]=[x,z-8];drive([x,z-8],0,.2);assert.ok(uniforms.bonfire.value.w===0)
}
// The man on the ice, who only gets a bite if one waits, and the car in the woods.
[me.x,me.z]=[S.angler[0]+9,S.angler[1]-12];drive([me.x,me.z],0,6,undefined,S.angler);assert.ok(hunt.got.has('fiskare')&&!hunt.got.has('napp'));drive([me.x,me.z],0,18,undefined,S.angler);assert.ok(hunt.got.has('napp'))
;[me.x,me.z]=[S.wreck[0]+12,S.wreck[1]];drive([S.wreck[0],S.wreck[1]],3,2);assert.ok(hunt.got.has('vrak'))
assert.equal(hunt.got.size,eggs.length)
// Nobody stands on a road or inside something.
for(const [x,z] of [S.gnome,S.wreck,S.goat,...S.mooseSpots])assert.ok(plan.paved(x,z)>2.5)
console.log('PASS the ones that hide',Object.keys(models).length,'creatures',eggs.length,'easter eggs')
