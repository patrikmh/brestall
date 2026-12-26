// Crashes: what the car runs into, what comes loose and what it does to the
// bodywork. Run from the checkout with node tests/crash.mjs (Node 24).
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {overlap,bump,gapBetween,slipOff} from '../dist/collide.js'
import {createBodies,shape,turnOf} from '../dist/bodies.js'
import {createCrash,formOf,firm,crumpled} from '../dist/crash.js'
import {createBreakables,footing} from '../dist/breakables.js'
import {createDamage,depthOf,dentField,refine} from '../dist/damage.js'
import {createSnowmen,skittles,alley,snowmen,blotsFor} from '../dist/snowmen.js'
import {createBlots,stretch} from '../dist/blots.js'
import {mergeGeometries} from '../dist/geometry.js'
import {obstacles} from '../dist/site.js'
import {Chassis} from '../dist/chassis.js'
import {variants} from '../dist/coachwork.js'
import {classicSpecs,models} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'

const {PI,abs,cos,hypot,max,min,sin,sqrt}=Math,near=(a,b,e,text)=>assert(abs(a-b)<=e,(text??'')+' '+a+' '+b)
let seed=7;const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)

// ---- Boxes that touch.
{
 const car={x:0,z:0,w:.9,l:2.4,yaw:0}
 assert.equal(overlap(car,{x:2,z:0,w:.5,l:.5}),null);assert.equal(overlap(car,{x:0,z:-3.1,w:4,l:.5}),null)
 const wall=overlap(car,{x:0,z:-2.8,w:9,l:.5});near(wall.nz,1,1e-9);near(wall.depth,.1,1e-9);near(wall.wide,1.8,1e-9)
 // Turned boxes agree with what a grid of points says.
 for(let k=0;k<400;k++){
  const a={x:0,z:0,w:.9,l:2.4,yaw:rand()*7},b={x:rand()*6-3,z:rand()*6-3,w:.2+rand()*2,l:.2+rand()*2,yaw:rand()*7},h=overlap(a,b);let inside=0
  for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){const u=(i/12-1)*a.w,v=(j/12-1)*a.l,x=u*cos(a.yaw)+v*sin(a.yaw)-b.x,z=v*cos(a.yaw)-u*sin(a.yaw)-b.z;if(abs(x*cos(b.yaw)-z*sin(b.yaw))<b.w&&abs(x*sin(b.yaw)+z*cos(b.yaw))<b.l)inside++}
  if(inside>2)assert(h,'missed '+JSON.stringify([a,b]))
  if(!h){assert(gapBetween(a,b)>=0);continue}
  near(hypot(h.nx,h.nz),1,1e-9);assert.equal(overlap({...a,x:a.x+h.nx*(h.depth+1e-6),z:a.z+h.nz*(h.depth+1e-6)},b),null,'pushed all the way out')
 }
 // At speed the side it came in through counts, not the closest one.
 const post={x:.75,z:-2.05,w:.2,l:.2},slow=overlap(car,post),fast=overlap(car,post,0,-20);assert(abs(slow.nx)>.9);assert(fast.nz>.9)
}
// ---- A push keeps the momentum, takes energy and turns the car the right way.
for(let k=0;k<300;k++){
 const body=()=>({x:0,z:0,vx:rand()*20-10,vz:rand()*20-10,omega:rand()*4-2,mass:900+rand()*900,turn:1.2+rand()}),a=body(),b=body(),t=rand()*7,h={nx:cos(t),nz:sin(t),x:rand()*4-2,z:rand()*4-2}
 b.x=-h.nx*3;b.z=-h.nz*3
 const px=a.mass*a.vx+b.mass*b.vx,pz=a.mass*a.vz+b.mass*b.vz,energy=o=>o.mass*(o.vx**2+o.vz**2+o.turn*o.omega**2),before=energy(a)+energy(b)
 const v=bump(a,b,h);near(a.mass*a.vx+b.mass*b.vx,px,1e-6);near(a.mass*a.vz+b.mass*b.vz,pz,1e-6);assert(energy(a)+energy(b)<=before+1e-6);assert(v>=0)
}
const specs={...variants,...classicSpecs,...nineties},forms=models.map(m=>formOf(m,specs[m],new Chassis(m,specs[m])))
for(const [i,f] of forms.entries()){
 const spec=specs[models[i]]
 near(f.nose,spec.nose,1e-9)
 near(f.tail,spec.length-spec.nose,1e-9)
 assert(f.w>.75&&f.w<.92&&f.l>2.1&&f.l<2.5,JSON.stringify(f));near(f.nose+f.tail,2*f.l,1e-9)
}
// Drives a car at what is given, for a while, and tells how it went.
function drive(list,{x=0,z=0,yaw=0,vx=0,vz=0,omega=0,secs=1.5,form=forms[0],parked=[]}){
 const crash=createCrash({nearby:()=>list,parked}),car={x,z,yaw,vx,vz,omega},hits=[]
 for(let i=0;i<secs*120;i++){car.x+=car.vx/120;car.z+=car.vz/120;car.yaw+=car.omega/120;hits.push(...crash.touch(car,form).map(h=>({...h})));crash.slide(1/120)}
 return {car,hits,parked}
}
{
 const wall=[0,-20,30,.5,'wall'],{car,hits}=drive([wall],{vz:-14,z:-10})
 assert(car.vz>0&&car.vz<3,'bounces a little '+car.vz);near(car.omega,0,1e-6);assert(car.z-forms[0].nose>-19.5-.05,'through the wall')
 assert(hits[0].speed>13.9&&hits[0].nv>.99&&hits[0].wide>1.6);near(hits[0].v,-forms[0].nose,.2)
 // A post well inside the left corner turns the nose to the left, and the other way.
 // Keep the initial gap at 7.46 m so a change in bumper location
 // doesn't also change which fraction of a physics tick sees impact.
 const post=x=>drive([[x,-20,.2,.2,'post']],{vz:-12,z:-20+.2+7.46+forms[0].nose}).car
 const left=post(-.6),right=post(.6)
 assert(left.omega>.6,left.omega);near(left.omega,-right.omega,.05);assert(left.vz>-8&&left.vz<2.5,left.vz)
 // One that only catches the round of the corner lets the car by, pushed aside.
 for(const side of [-1,1]){
  let last=-12
  for(const overlap of [.02,.06,.10,.14]){
   const x=forms[0].w+.2-overlap,o=post(side*x)
   assert(o.vz<-3&&o.vz>=last-1e-9,x+' '+o.vz)
   last=o.vz
   assert(o.vx*side<-1,'not pushed aside '+o.vx)
  }
 }
 // The round corner by itself: from a scratch along the side to a blow straight on.
 {let last=1.01;for(let e=.02;e<.43;e+=.04){const a={x:0,z:0,w:.88,l:2.4,yaw:0},b={x:.88-e+.2,z:0,w:.2,l:.2};let h=null;for(let z=-2.8;z<-1.5&&!h;z+=.01){b.z=z;const o=overlap(a,b,0,-10);h=o&&slipOff(a,o)}
   assert(h,'never touches '+e);near(hypot(h.nx,h.nz),1,1e-9);assert(h.nx<=0&&h.nz>=0&&-h.nx<=last+1e-9,e+' '+h.nx);last=-h.nx;assert(h.depth<.03)}assert(last<.06,last)}
 // Never through, whatever the speed and the angle.
 for(let k=0;k<200;k++){
  const v=5+rand()*35,a=rand()*2-1,o=drive([wall],{x:rand()*10-5,z:-8,yaw:a+(rand()-.5)*3,vx:-sin(a)*v,vz:-cos(a)*v,omega:rand()*4-2,secs:2})
  assert(o.car.z>-19.6+.7,'inside the wall '+o.car.z);assert(hypot(o.car.vx,o.car.vz)<v*1.02+.5,'faster than before')
 }
 // A crushed car stands closer to the wall, and has not grown at the other end.
 {const f=forms[0],g=crumpled(f,.3,0),at=form=>{const c=createCrash({nearby:()=>[[0,-20,4,1,'wall']]}),car={x:0,z:-10,yaw:0,vx:0,vz:-3,omega:0};for(let i=0;i<900;i++){car.vz-=.02;car.z+=car.vz/120;c.touch(car,form)}return car.z};near(at(f)-at(g),.3,.02);near(g.tail,f.tail,1e-12);near(g.l*2,f.l*2-.3,1e-12);near(g.mid+g.nose,g.l,1e-12);assert.deepEqual(crumpled(f,0,0),f)}
 // Snow gives way, stone doesn't.
 const heap=drive([[0,-20,4,2,'heap']],{vz:-10,z:-10}).hits[0],stone=drive([[0,-20,4,2,'wall']],{vz:-10,z:-10}).hits[0];assert(heap.force<stone.force*.3)
}
{
 // A parked car is pushed along, turned if it is hit at one end, and stops.
 const row=()=>[{x:0,z:-20,w:.9,l:2.2,yaw:PI/2,mass:1400}],mid=drive([],{vz:-11,z:-10,secs:6,parked:row()}),end=drive([],{x:1.7,vz:-11,z:-10,secs:6,parked:row()})
 const p=mid.parked[0],q=end.parked[0];assert(p.z<-20.8,'pushed '+p.z);assert(!p.moving);assert(abs(q.yaw-PI/2)>.25,'turned '+q.yaw);assert(p.struck>5)
 // One goes on into the next, and a wall stops them.
 const two=drive([[0,-28.5,20,.5,'wall']],{vz:-19,z:-10,secs:6,parked:[...row(),{x:.3,z:-22.6,w:.9,l:2.2,yaw:PI/2,mass:1400}]}).parked
 assert(two[1].z<-22.8);for(const o of two)assert(o.z-.9>-28.1,'through the wall '+o.z);assert(gapBetween(...two)>-.03,'inside each other')
}
// ---- Loose things.
const cart={mass:26,boxes:[[0,.68,0,.24,.19,.42],[0,.1,0,.26,.1,.36],[0,1.0,.52,.25,.03,.03]],middle:[0,.52,.02],grip:.4,round:.42},sign={mass:16,boxes:[[0,1.5,0,.032,1.62,.032],[0,2.6,.045,.5,.3,.012]]}
const kinds={cart,sign,stick:{mass:1.1,boxes:[[0,.75,0,.017,.85,.017]],drag:.35},table:{mass:46,boxes:[[0,.76,0,.9,.03,.39],[0,.46,-.72,.9,.03,.14],[0,.46,.72,.9,.03,.14],[-.7,.4,0,.04,.38,.4],[.7,.4,0,.04,.38,.4]]},roof:{mass:230,boxes:[[0,2.52,0,2.78,.16,1.5]],grip:.5,slick:.05,bounce:.05},sack:{mass:13,boxes:[[0,0,0,.25,.13,.18]],grip:.6,bounce:.05}}
for(const [name,spec] of Object.entries(kinds)){
 const form=shape(spec);assert(form.light.every(v=>v>0&&Number.isFinite(v)));assert(form.points.length<160,name+' '+form.points.length)
 // Dropped with a spin: it comes to rest on the ground, and stays there.
 const w=createBodies({ground:()=>0}),b=w.add(form,{x:0,y:form.middle[1]+1,z:0,q:turnOf(.4),wx:2,wz:1.5,vx:3});let t=0;for(;t<12&&!b.asleep;t+=1/60)w.step(1/60)
 assert(b.asleep,name+' never rests');const low=min(...form.points.map(p=>b.y+b.r[3]*p[0]+b.r[4]*p[1]+b.r[5]*p[2]));assert(low>-.06&&low<.06,name+' '+low);near(hypot(...b.q),1,1e-6)
 // Hit by the car: it moves off, the car loses a little and nothing explodes.
 for(const kmh of [20,50,90]){
  const g=createBodies({ground:(x,z)=>.08*sin(x)*cos(z)}),o=g.add(form,{x:.3,y:form.middle[1],z:-6,q:turnOf(1)}),car={x:0,z:0,yaw:0,low:0,w:.88,l:2.4,cx:0,cz:0,vx:0,vz:-kmh/3.6,omega:0,mass:1390,turn:1.85,long:true};let top=0,fast=0
  for(let i=0;i<360;i++){car.x+=car.vx/60;car.z+=car.vz/60;car.cx=car.x;car.cz=car.z;g.step(1/60,car);car.vx+=car.jx/car.mass;car.vz+=car.jz/car.mass;car.omega+=car.jt/(car.mass*car.turn);top=max(top,o.y);fast=max(fast,hypot(o.vx,o.vy,o.vz));assert(Number.isFinite(o.x+o.y+o.z),name)}
  assert(top<9,name+' flew '+top+' m at '+kmh);assert(fast<kmh/3.6*2.3+2,name+' '+fast);assert(-car.vz*3.6<kmh+.5&&-car.vz*3.6>kmh*(name==='roof'?.3:.75),name+' '+kmh+' '+car.vz*3.6);assert(hypot(o.x-.3,o.z+6)>.5||name==='roof'||name==='sack',name)
 }
}
{
 // The same thing in the meshes of the kit: hit slowly it stands, hit harder it
 // flies, and after a new start every corner is back where it was.
 const count=24,mesh=()=>{const g=new T.BufferGeometry,p=new Float32Array(count*3).map(()=>rand()*2-1),n=new Int8Array(count*4).map((_,i)=>i%4===1?127:0),trait=new Uint8Array(count*4);for(let i=0;i<6;i++)trait[i*4+1]=10
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,4,true));g.setAttribute('trait',new T.BufferAttribute(trait,4,true));g.setAttribute('lamp',new T.BufferAttribute(new Uint8Array(count*4).fill(90),4,true));return Object.assign(new T.Mesh(g),{})}
 const world=()=>{
  const tile={mesh:mesh()},things=[{kind:'sign',hold:2.4,x:0,y:0,z:-8,yaw:.6,...sign,spans:[{b:tile,from:0,to:12}],copies:undefined}],lights=[[0,2.5,-30,.3,1]]
  for(const [kind,box] of [['roof',kinds.roof.boxes[0]],['gable',[2.62,1.2,0,.04,1.2,1.4]],['glass',[0,1.35,-1.46,.68,.95,.01]]])things.push({kind,group:'shelter0',mass:50,boxes:[box],x:0,y:0,z:-30,yaw:0,spans:[{b:tile,from:12,to:24}]})
  const shelter=[0,-30,2.68,1.44,'shelter'],glass=[],loose=createBreakables({kit:{things,lights,lampAt:()=>{}},at:()=>0,shelters:[shelter],burst:()=>{},chips:(...a)=>glass.push(a)})
  return {tile,loose,shelter,lights,glass,crash:createCrash({nearby:()=>[],loose})}
 }
 const run=(o,speed,z,secs=4)=>{const car={x:0,z,yaw:0,vx:0,vz:-speed,omega:0};for(let i=0;i<secs*60;i++){for(let k=0;k<2;k++){car.x+=car.vx/120;car.z+=car.vz/120;o.crash.touch(car,forms[0])}o.crash.settle(1/60,car,forms[0],{x:0,z:0})}return car}
 const a=world(),was=a.tile.mesh.geometry.attributes.position.array.slice();run(a,2,-4);assert(!a.loose.things[0].loose,'stood');assert.deepEqual(a.tile.mesh.geometry.attributes.position.array,was)
 const fast=run(a,12,-2,1.8);assert(a.loose.things[0].loose);assert(fast.vz<-11&&fast.vz>-11.9,'after the sign '+fast.vz);const P=a.tile.mesh.geometry.attributes.position.array;assert.notDeepEqual(P.slice(0,36),was.slice(0,36))
 for(let i=1;i<6;i++)near(P[i*3],P[0],1e-5,'the snow is gone')
 a.crash.reset();assert.deepEqual(a.tile.mesh.geometry.attributes.position.array,was);assert(!a.loose.things[0].loose)
 // A shelter is a wall for whoever creeps up to it, and falls for the others.
 const b=world(),slow=run(b,3.5,-24,3);assert(!b.shelter.off&&slow.z-forms[0].nose>-28.7,'through '+slow.z);const quick=run(b,15,-22,3);assert(b.shelter.off&&quick.vz<-6);assert.equal(b.loose.tally.shelters,1);assert(b.glass.length>4);assert.equal(b.lights[0][3],0,'its lamp is out');assert(b.loose.dark(0,-30));const lid=b.loose.things.find(t=>t.kind==='roof').body;assert(b.loose.lid(lid.x,lid.z)>lid.y&&b.loose.lid(lid.x,lid.z)<3&&b.loose.lid(lid.x+9,lid.z)<0,'the camera flies through the roof');assert(b.loose.listen().some(e=>e.kind==='glass'))
 let told=false;for(let i=0;i<900&&!told;i++){b.crash.settle(1/60,{x:90,z:90,yaw:0,vx:0,vz:0,omega:0},forms[0],{x:0,z:0});told=b.loose.news()}assert(told,'the shadows are never drawn anew');assert(b.loose.scars().some(s=>s.x0<0&&s.x1>0&&s.z0<-30&&s.z1>-30))
 b.crash.reset();assert(!b.shelter.off);assert(b.loose.lid(0,-30)<0);assert.equal(b.lights[0][3],.3);assert.equal(b.loose.tally.shelters,0)
 // A new start in the middle of a crash leaves no push behind.
 for(let stop=4;stop<40;stop+=3){const c=world(),car={x:0,z:-24,yaw:0,vx:0,vz:-15,omega:0};for(let i=0;i<stop;i++){for(let k=0;k<2;k++){car.x+=car.vx/120;car.z+=car.vz/120;c.crash.touch(car,forms[0])}c.crash.settle(1/60,car,forms[0],{x:0,z:0})}
  c.crash.reset();const next={x:40,z:40,yaw:1,vx:3,vz:-2,omega:0};for(let i=0;i<30;i++)c.crash.settle(1/60,next,forms[0],{x:0,z:0});assert.deepEqual([next.vx,next.vz,next.omega],[3,-2,0],'pushed after a new start')}
}
// Every solid thing on the site is of a kind that the crashes know.
for(const o of obstacles())assert(firm[o[4]],String(o[4]))
// ---- Dents.
{
 const nose={u:0,v:-2.34,nu:0,nv:1,low:0,top:3,wide:1.7},side={u:.9,v:0,nu:-1,nv:0,low:0,top:3,wide:.4},size={w:.91,nose:2.34,tail:2.45},out=[0,0,0,0]
 for(const h of [nose,side,{...nose,v:2.45,nv:-1},{...nose,u:.9,nu:-.7,nv:.7,wide:.2}]){
  assert.equal(depthOf({...h,force:1.2}),0);let last=0;for(let v=2;v<40;v+=2){const d=depthOf({...h,force:v});assert(d>last&&d<.45,JSON.stringify(h)+d);last=d}
  const f=dentField({...h,force:14},size);for(let k=0;k<4000;k++){const x=rand()*2-1,y=rand()*1.5,z=rand()*5-2.5;f.at(x,y,z,out);assert(out.every(Number.isFinite));assert(hypot(out[0],out[1],out[2])<f.deep*1.9+.05,'too far '+out)}
  // The metal goes the way it is pushed, most of all where it was hit.
  f.at(h.u,.6,h.v,out);assert(out[0]*h.nu+out[2]*h.nv>f.deep*.6)
 }
 // The nose is crushed, the doors and the roof are not.
 const f=dentField({...nose,force:20},size);for(const [x,y,z] of [[.9,.6,.2],[0,1.4,.3],[.8,.9,2.2],[0,.9,-.75]]){f.at(x,y,z,out);assert(hypot(out[0],out[1],out[2])<.012,[x,y,z]+' '+out)}
 // Cut finely: no long edges left, no holes and the same surface.
 const box=new T.BoxGeometry(1.8,.5,.3),cut=refine(box,.2),area=g=>{const p=g.attributes.position,i=g.index.array,a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;let s=0,long=0;const edges=new Map
  for(let k=0;k<i.length;k+=3){a.fromBufferAttribute(p,i[k]);b.fromBufferAttribute(p,i[k+1]);c.fromBufferAttribute(p,i[k+2]);long=max(long,a.distanceTo(b),b.distanceTo(c),c.distanceTo(a));s+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2
   const name=v=>v.toArray().map(q=>q.toFixed(5)).join();for(const [u,v] of [[a,b],[b,c],[c,a]]){const [m,n]=[name(u),name(v)],key=m<n?m+' '+n:n+' '+m;edges.set(key,(edges.get(key)??0)+1)}}
  return {s,long,open:[...edges.values()].filter(n=>n!==2).length}},A=area(box),B=area(cut);near(A.s,B.s,1e-6);assert(B.long<=.2+1e-9,B.long);assert.equal(B.open,0)
 // On a car: it bends, and is as good as new after a repair.
 const body=new T.Group,shell=new T.Mesh(new T.BoxGeometry(1.8,1,4.7,6,4,14),new T.MeshBasicMaterial),lens=new T.Mesh(new T.PlaneGeometry(.3,.2,2,2),new T.MeshBasicMaterial);shell.position.set(0,.7,0);lens.position.set(-.6,.7,-2.36);lens.rotation.y=PI;body.add(shell,lens);body.updateMatrixWorld(true)
 const whole=shell.geometry,damage=createDamage({fits:m=>({cell:.3,lens:m===lens})}),d=damage.dent(body,{...nose,force:14},size);assert.equal(d.part,'nose');assert.equal(d.broken.length,1);assert(damage.lampAt(body,{x:-.6,y:.7,z:-2.45}).broken)
 assert.notEqual(shell.geometry,whole);const p=shell.geometry.attributes;let front=9;for(let i=0;i<p.position.count;i++){if(p.position.getY(i)<.15)front=min(front,p.position.getZ(i));near(hypot(p.normal.getX(i),p.normal.getY(i),p.normal.getZ(i)),1,.001)}assert(front>-2.35+d.deep*.5,'the nose is still '+front)
 const deep=damage.survey(body).most;damage.dent(body,{...nose,force:14},size);let twice=9;for(let i=0;i<p.position.count;i++)if(p.position.getY(i)<.15)twice=min(twice,shell.geometry.attributes.position.getZ(i));assert(twice<front+deep*.5,'the same crash again does less')
 assert(damage.repair(body));assert.equal(shell.geometry,whole);assert(!damage.lampAt(body,{x:-.6,y:.7,z:-2.45}).broken);assert(!damage.repair(body))
 // One mesh can hold the glass of all four corners, and each breaks by itself.
 const amber=new T.Mesh(mergeGeometries([[-.7,-2.36],[.7,-2.36],[-.7,2.4],[.7,2.4]].map(([x,z])=>new T.BoxGeometry(.2,.1,.02).translate(x,.6,z))),new T.MeshBasicMaterial),four=new T.Group;amber.material.userData.road=false;four.add(amber);four.updateMatrixWorld(true);const lit=createDamage({fits:()=>({cell:.09,lens:true})})
 assert.equal(lit.dent(four,{...nose,u:.6,wide:.5,force:12},size).broken.length,1);const all=lit.lamps(four);assert.equal(all.length,4);assert.deepEqual(all.filter(l=>l.broken).map(l=>[l.side,Math.sign(l.z),l.main]),[[1,-1,false]])
 // Coloured glass at the front is a turn signal, and at the back it is the lamp.
 lit.repair(four);delete amber.material.userData.road;const plain=createDamage({fits:()=>({cell:.09,lens:true})});plain.prepare(four);assert(plain.lamps(four).every(l=>l.main===l.z>0))
 // A piece that falls off leaves the car, and comes back.
 const bar=new T.Mesh(new T.BoxGeometry(1.7,.15,.1),new T.MeshBasicMaterial);bar.position.set(0,.45,-2.4);const other=new T.Group;other.add(bar);other.updateMatrixWorld(true)
 const off=damage.tear(other,q=>q.z1<-2);assert.equal(off.meshes.length,1);near(off.box.max.x-off.box.min.x,1.7,1e-6);assert.equal(damage.tear(other,q=>q.z1<-2),null);damage.repair(other);assert(damage.tear(other,q=>q.z1<-2))
}
{
 // Prepared a little at a time or all at once: the same car.
 const build=()=>{const g=new T.Group,m=new T.Mesh(new T.BoxGeometry(1.8,1,4.7,3,2,5),new T.MeshBasicMaterial);m.position.y=.7;g.add(m);g.updateMatrixWorld(true);return g},a=createDamage({fits:()=>({cell:.3})}),b=createDamage({fits:()=>({cell:.3})}),one=build(),two=build();let calls=1
 assert(a.prepare(one));while(!b.prepare(two,-1))calls++;assert(calls>4,'all in one go');const [p,q]=[a.survey(one).parts[0],b.survey(two).parts[0]]
 for(const n of ['position','normal','uv','shift'])assert.deepEqual(p.bent.attributes[n].array,q.bent.attributes[n].array,n);assert.deepEqual(p.root,q.root);assert.deepEqual(p.flat,q.flat);assert.deepEqual(p.box,q.box)
}
// ---- The soft shadows under what moves.
{
 // Low light makes them long, and something high up in the air has none close by.
 const noon={x:0,y:1,z:0},low={x:-.98,y:.2,z:0};let [a,b]=stretch(.2,.1,noon);assert(a<-.4&&b>.4&&b<.8);[a,b]=stretch(.2,.1,low);assert(a<-.4&&b>1.2&&b<3);assert.equal(stretch(.2,4,low),null);assert(stretch(.2,2,noon)[1]<.6)
 const at=(x,z)=>.3*sin(x)*cos(z),scene={add(){}},blots=createBlots({scene,uniforms:{},at,fixed:4,shared:6}),P=blots.mesh.geometry.attributes.position,each=P.count/10,area=k=>{let x0=1e9,x1=-1e9;for(let i=k*each;i<(k+1)*each;i++){x0=min(x0,P.getX(i));x1=max(x1,P.getX(i))}return x1-x0}
 blots.aim(low);blots.flush();assert(!blots.mesh.visible);blots.set(2,5,at(5,3)+.1,3,.2);blots.flush();assert(blots.mesh.visible);assert(area(2)>1);assert.equal(area(1),0)
 for(let i=2*each;i<3*each;i++)near(P.getY(i),at(P.getX(i),P.getZ(i))+.012,1e-6,'it lies on the ground')
 // All face upwards, whichever way the light goes.
 const index=blots.mesh.geometry.index.array,[u,v,w]=[0,1,2].map(()=>new T.Vector3);for(const turn of [0,1,2.4,4,5.5]){blots.aim({x:sin(turn)*.9,y:.3,z:cos(turn)*.9});for(let i=0;i<index.length;i+=3)if(index[i]>=2*each&&index[i]<3*each){u.fromBufferAttribute(P,index[i]);v.fromBufferAttribute(P,index[i+1]).sub(u);w.fromBufferAttribute(P,index[i+2]).sub(u);assert(v.cross(w).y>0)}}
 // The one who asks when none is left takes the oldest, and nobody has two owners.
 const first=blots.claim(3),second=blots.claim(3);assert.deepEqual([...first,...second],[4,5,6,7,8,9]);const third=blots.claim(2);assert.deepEqual(first,[-1,-1,6]);assert.deepEqual(third,[4,5]);blots.set(4,0,.1,0,.2);blots.release(first);assert(area(4)>0);blots.release(third);assert.equal(area(4),0)
 blots.drop(2);blots.flush();assert.equal(blots.count,0);assert(!blots.mesh.visible);assert(blotsFor(false)>blotsFor(true)&&blotsFor(true)>snowmen.length+skittles.length*4)
}
// ---- The skittles, as they stand when there is no graphics card.
{
 const men=createSnowmen({at:()=>0,simple:()=>({visible:true})}),car={x:alley.x+20,z:alley.z,yaw:PI/2,vx:-10,vz:0,speed:10};let score=null,felled=0
 for(let i=0;i<60*8&&score===null;i++){car.x+=car.vx/60;const r=men.update(1/60,car);felled+=r.felled;score=r.score}
 assert(felled>=4&&felled<=skittles.length,felled);assert.equal(score,felled);assert.equal(men.pins.filter(p=>p.down).length,felled)
 // They get up again when the car has gone, but not under its nose.
 for(let i=0;i<60*6;i++)men.update(1/60,{...car,x:alley.x,vx:0,speed:0});assert(men.pins.some(p=>p.down))
 for(let i=0;i<60*6;i++)men.update(1/60,{...car,x:alley.x-60,vx:0,speed:0});assert(men.pins.every(p=>!p.down&&p.grown===1))
 const one=men.men[0];let who=null;for(let i=0;i<60;i++){const r=men.update(1/60,{x:one.x,z:one.z+4-i/12,yaw:0,vx:0,vz:-5,speed:5});who??=r.man}assert.equal(who,0);assert(one.down);men.stand();assert(!one.down)
}
console.log('PASS crashes: boxes, pushes,',Object.keys(kinds).length,'kinds of loose things, a shelter, dents, lamps, bumpers and skittles')
