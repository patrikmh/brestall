// Deep snow that is ploughed aside, and posts that snap. Run from the checkout
// with node tests/drifts.mjs (Node 24).
import assert from 'node:assert/strict'
import {createDrifts,rim} from '../dist/drifts.js'
import {cut,FLOOR,SLOPE} from '../dist/terrain.js'
import {snaps,weaker} from '../dist/ruin.js'
import {createCrash,formOf} from '../dist/crash.js'
import {pieces,shopRails,obstacles,masts,streetLamps,flagpoles} from '../dist/site.js'
import {createRooms} from '../dist/rooms.js'
import {createDamage} from '../dist/damage.js'
import * as T from '../dist/three.module.js'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
const {hypot,max,min,abs}=Math,form=formOf(745,variants[745],new Chassis(745,variants[745]))
// A heap 2.9 m high and 12 m across, on a grid of half a metre.
function field(){
 const n=120,g=new Float32Array(n*n),at=(i,j)=>g[max(0,min(n-1,j))*n+max(0,min(n-1,i))];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const d=hypot(i/2-30,j/2-30)/6;g[j*n+i]=2.9*max(0,1-d*d)**.74}
 const height=(x,z)=>{const u=x*2+60,v=z*2+60,i=Math.floor(u),j=Math.floor(v),f=u-i,q=v-j;return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-q)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*q}
 const carve=c=>{let gone=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=cut(i/2-30,j/2-30,c),k=j*n+i,was=g[k];g[k]=min(max(was,q.high),q.low);gone+=max(0,was-g[k])/4}return gone}
 return {g,height,carve}
}
function run(f,v,x=0,z=16,yaw=0){const car={x,z,yaw,vx:0,vz:-v,omega:0};let clouds=0;const d=createDrifts({height:f.height,carve:f.carve,thrown:()=>clouds++});for(let i=0;i<360;i++){d.step(1/60,car,form);car.x+=car.vx/60;car.z+=car.vz/60;car.yaw+=car.omega/60;assert([car.x,car.z,car.vx,car.vz,car.omega].every(Number.isFinite))}return {car,d,clouds}}
{
 // The faster it comes the farther in it gets, and nobody walks through slowly.
 let last=99;for(const v of [5,9,13,17]){const f=field(),r=run(f,v);assert(r.car.z<last-.3,v+' '+r.car.z);last=r.car.z;assert(r.d.moved>1&&r.clouds>2);assert(abs(r.car.x)<.3)}
 const slow=run(field(),5);assert(slow.car.z>4,'too easy '+slow.car.z);assert(run(field(),32).car.z<-8,'never through')
 // What it has cut stays open. The second time it goes farther.
 const f=field(),a=run(f,13).car.z,b=run(f,13).car.z;assert(b<a-1.5,a+' '+b);assert(f.height(0,a+1)<.25);assert(f.height(3.6,0)>1.2,'the rest is still there')
 // A corner in the snow turns the car towards it, and no snow means no change.
 const side=run(field(),12,3.8);assert(abs(side.car.yaw)>.03,side.car.yaw);const none=run({height:()=>0,carve:()=>assert.fail('cut in nothing')},12);assert.equal(none.car.vz,-12);assert(!none.d.news)
 const q=createDrifts({height:f.height,carve:f.carve});q.ram({x:0,z:5,yaw:0,vx:0,vz:-9,omega:0},form,9);assert(q.news);const [s]=q.scars();assert(s.x0<0&&s.x1>0);assert(!q.news)
}
// The sides of the trench are as steep as it says, and level at the bottom.
{const c={ax:0,az:-1,bx:0,bz:1,r:1,lip:.3};assert.equal(cut(0,0,c).low,FLOOR);assert(abs(cut(2,0,c).low-FLOOR-SLOPE)<1e-9);assert(abs(cut(1.5,0,c).high-.3)<1e-9);assert.equal(cut(0,3,c).high,0);assert.equal(rim(form).length,12)}
// ---- Posts: a tap leaves them standing, a hard blow takes them, and several
// lighter ones do as well.
for(const [kind,s] of Object.entries(snaps)){
 const go=v=>{const o=Object.assign([0,-10,.2,.2,'post'],{give:s.give,take:s.take}),c=createCrash({nearby:()=>[o]}),car={x:0,z:0,yaw:0,vx:0,vz:-v,omega:0};for(let i=0;i<300;i++){car.z+=car.vz/120;car.x+=car.vx/120;c.touch(car,form)}return {o,car}}
 assert(!go(s.give*.9).o.off,kind);const hard=go(s.give*1.3);assert(hard.o.off,kind);assert(hard.car.vz<-s.give*.3&&hard.car.vz>-s.give*1.3)
 let g=s.give;for(let i=0;i<20;i++)g=weaker(g,s.give,s.give*.7);assert.equal(g,s.give*.5)
}
const list=obstacles();for(const [x,z] of [...masts,...streetLamps,...flagpoles])assert.equal(list.filter(o=>o[0]===x&&o[1]===z).length,1)
for(const [a,b] of shopRails){const p=pieces(a,b,1.7);assert(abs(p.reduce((s,q)=>s+q[1]*2,0)-(b-a))<1e-9)}
// ---- Shop windows: only the one that is hit breaks, the hole grows, and all of
// them are whole again afterwards.
{
 const added=[],r=createRooms({scene:{add:m=>added.push(m)},uniforms:{},textures:{},coarse:true});r.pane(0,2,0,4,3,0,0);r.pane(5,2,0,4,3,0,0);r.pane(0,8,0,4,1,0,0);r.pane(-3,2,-3,4,3,-Math.PI/2,0);r.flush()
 const blow=added[0].geometry.attributes.blow.array,first=blow.slice(),hit=(x,big,dx=0,dz=-1)=>r.smash(x,1,.4,dx,dz,big,.3)
 const [a,...rest]=hit(.5,.6);assert(!rest.length&&abs(a.x-.5)<1e-6&&a.r===.6&&a.nz===1);assert(blow[2]>.59&&!blow[4*4+2]);assert.equal(hit(.5,.3).length,0);assert(hit(.5,.9)[0].r>=.9)
 assert.equal(hit(0,1,1,0).length,0,'from the side');assert.equal(r.smash(0,1,6,0,-1,1).length,0,'far away');assert.equal(hit(2.8,.8).length,1);r.mend();assert.deepEqual(blow,first)
}
// ---- A dent that is spread over several pictures ends up just like one that is
// made at once, and a repair in the middle of it leaves nothing behind.
{
 const car=()=>{const b=new T.Group;for(const [w,h,l,z] of [[1.7,.6,4.4,0],[1.5,.2,.4,-2]]){const m=new T.Mesh(new T.BoxGeometry(w,h,l,6,3,12),new T.MeshBasicMaterial);m.position.set(0,.6,z);b.add(m)}return b}
 const size={w:.86,nose:2.2,tail:2.2},hit={u:.2,v:-2.2,nu:0,nv:1,low:0,top:3,wide:1.4,force:14},shape=b=>b.children.map(m=>[...m.geometry.attributes.position.array])
 const A=createDamage(),a=car(),b=car(),whole=shape(b);A.dent(a,hit,size);const lent={...size};A.dent(b,hit,lent,true);Object.assign(lent,{w:.2,nose:9,tail:9});assert.deepEqual(shape(b),whole,'nothing yet');let n=0;while(A.work(0)&&n++<999);assert(n>0,'all at once');assert.deepEqual(shape(b),shape(a))
 A.dent(b,{...hit,force:22},size,true);A.work(0);A.repair(b);assert.equal(A.work(5),0);assert.deepEqual(shape(b),whole)
}
console.log('PASS heaps are ploughed, trenches stay, posts snap, windows break and dents take their time')
