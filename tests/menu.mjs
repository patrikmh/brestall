// The logo, the title and the menu.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from '../dist/three.module.js'
import * as S from '../dist/site.js'
import * as men from '../dist/snowmen.js'
import {winterOrder,winterModels} from '../dist/winterModels.js'
import {allModels,models,modelName} from '../dist/classics.js'
import {specification,trimsOf,DIESEL} from '../dist/specifications.js'
import {letters,height,size,page} from '../dist/logotype.js'
import {manner,manners,trims,about,figures,scales,share,conditions} from '../dist/menu.js'
import {order,W,H} from '../dist/cards.js'
import {ring,slide,shots,createStage} from '../dist/stage.js'

const file=name=>new URL('../dist/'+name,import.meta.url),read=name=>fs.readFileSync(file(name),'utf8')
const html=read('index.html')

// One logo, drawn in one place: the page, the pictures and the solid letters.
assert.equal(letters.map(l=>l.name).join(''),'BRE’STÄLL'.replace('’',letters[3].name))
for(const source of [html,read('art/logo.svg')])for(const part of ['steel','lamps'])assert.ok(source.includes(page[part]),'native/logo.mjs has been run, but the page has an old logo')
assert.ok(html.includes(`viewBox="0 0 ${page.width} ${page.height}"`))
let lamps=0
for(const {name,body,lamps:glass=[]} of letters)for(const [i,curve] of [...body,...glass].entries()){
 assert.ok(curve[0][0]==='M'&&curve.length>3)
 for(const [,...a] of curve)for(let k=0;k<a.length;k+=2)assert.ok(a[k]>-1&&a[k]<size[0]+1&&a[k+1]>-1&&a[k+1]<size[1]+1,`${name} is outside the logo`)
 if(i>=body.length)lamps++
}
assert.equal(lamps,2,'the two dots of the Ä are lamps');assert.equal(height,100)

// What the menu says about each car and each tune.
for(const model of allModels){
 assert.ok(manners[model],modelName(model)+' has no words of its own')
 let before=0
 for(const trim of trimsOf(model)){
  const f=figures(model,trim),spec=specification(model,trim)
  for(const k of Object.keys(scales)){const s=share(k,f[k]);assert.ok(Number.isInteger(f[k])&&s>.02&&s<.99,`${model} ${trims[trim]}: ${f[k]} ${k} is off the scale`)}
  if(trim===DIESEL)assert.ok(f.hk<before&&f.kg>figures(model).kg&&manner(model,trim)!==manner(model),'the diesel is weaker and heavier')
  else{assert.ok(f.hk>before,`${model}: ${trims[trim]} is no stronger`);before=f.hk}
  if(!trim||trim===DIESEL)assert.equal(f.hk,spec.engine.hk)
  if(winterModels[model])assert.equal(about(model,trim),winterModels[model].kind+' från '+winterModels[model].year+(model===2026&&trim?', fyrhjulsdrift':', bakhjulsdrift'))
  else assert.match(about(model,trim),/^(Kombi|Sedan|Tvådörrars) från 19\d\d, (fram|bak)hjulsdrift$/)
 }
}
assert.equal(about(745),'Kombi från 1987, bakhjulsdrift')
// One button for each tune that any car has, in the order that the key takes.
assert.deepEqual([...html.matchAll(/data-trim="(\d)"[^>]*><span>([^<]+)/g)].map(m=>[+m[1],m[2]]),trimsOf(244).map(t=>[t,trims[t]]))
assert.deepEqual(conditions(16.5,2),{part:'Kväll',sky:'snöfall',degrees:-6})
for(let h=0;h<24;h+=.5)for(const m of [0,1,2,3]){const c=conditions(h,m);assert.ok(c.degrees<0&&c.part&&c.sky)}

// The cards in the garage: two pictures of every car in one file.
assert.deepEqual(order,models)
assert.deepEqual([...order,...winterOrder],allModels)
for(const [sheet,ids] of [['garage',order],['winter-garage',winterOrder]]){
const webp=fs.readFileSync(file('art/'+sheet+'.webp'));assert.equal(webp.toString('latin1',12,16),'VP8X')
assert.deepEqual([webp.readUIntLE(24,3)+1,webp.readUIntLE(27,3)+1],[W,H*2*ids.length])
}

// The car in the title is led round a circle. Nothing may stand there, and no
// camera near the ground may stand in anything.
const things=[...S.obstacles(),...men.snowmen.map(([x,z])=>[x,z,.6,.6]),...(men.skittles??[]).map(([x,z])=>[x,z,.5,.5])]
const nearest=(x,z)=>Math.min(...things.map(([a,b,w,h])=>Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(z-b)-h))))
let old=null,time=0,close=1e9
for(let t=-6;t<120;t+=1/60){
 const p=slide(t);close=Math.min(close,nearest(p.x,p.z))
 for(const [k,v] of Object.entries(p))assert.ok(Number.isFinite(v),k)
 if(old){
  assert.ok(Math.hypot(p.x-old.x,p.z-old.z)<ring.speed/60*1.1,'the car jumps')
  assert.ok(Math.abs((p.yaw-old.yaw)*60-p.omega)<.02,'the car turns at another rate than it says')
 }
 // It slides: the nose points well into the bend.
 const slip=Math.atan2(p.vx*-Math.cos(p.yaw)+p.vz*Math.sin(p.yaw),-p.vx*Math.sin(p.yaw)-p.vz*Math.cos(p.yaw))
 assert.ok(Math.abs(slip)>.42&&Math.abs(slip)<.9,'slip '+slip)
 old=p
}
assert.ok(close>2.9,`the title car comes within ${close.toFixed(1)} m of something`)
for(const [n,s] of shots.entries())for(const tall of [false,true]){
 for(let t=0;t<=s.long;t+=.05){
  const c=slide(time+t),p=s.camera(t,c,tall),[x,y,z]=p.eye
  assert.ok([...p.eye,...p.aim,p.fov].every(Number.isFinite)&&p.fov>12&&p.fov<60)
  assert.ok(y>.4,`camera ${n} is in the snow`)
  if(y<3)assert.ok(nearest(x,z)>.8,`camera ${n} stands in something`)
  // Never inside the car, which is 4.8 by 1.8 metres.
  const dx=x-c.x,dz=z-c.z,side=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw),ahead=-dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw)
  assert.ok(y>2||Math.abs(side)>1.15||Math.abs(ahead)>2.7,`camera ${n} is inside the car`)
 }
 time+=s.long
}
// The solid letters hang still, 30 metres away, as wide as the flat ones they
// took over from. They stay in the picture for as long as the camera looks.
for(const [tall,aspect,width] of [[true,390/844,.86],[true,.75,.86],[false,844/390,.64],[false,4/3,.64]])for(const side of [-1,1]){
 const across=at=>{const {eye,aim,fov}=shots[0].camera(at,slide(at),tall),f=[aim[0]-eye[0],aim[1]-eye[1],aim[2]-eye[2]],l=Math.hypot(...f);return {eye,f:f.map(v=>v/l),r:[-f[2],0,f[0]].map(v=>v/Math.hypot(f[0],f[2])),half:Math.tan(fov*Math.PI/360)*aspect}}
 const a=across(0),edge=a.eye.map((v,i)=>v+30*a.f[i]+30*a.half*width*side*a.r[i])
 for(let t=0;t<=shots[0].long;t+=.2){const b=across(t),d=edge.map((v,i)=>v-b.eye[i]),dot=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],x=dot(b.r)/dot(b.f)/b.half;assert.ok(Math.abs(x)<.98,`the title leaves the picture after ${t.toFixed(1)} s, ${x.toFixed(2)}`)}
}

// Without WebGL2, and in the frame rate test, the curtain opens on the menu.
{
 const el=()=>({dataset:{},classList:{add(){},remove(){},toggle(){}},style:{setProperty(){}},hidden:true,setAttribute(){},getBoundingClientRect:()=>({left:0,top:0,right:0,bottom:0,width:0,height:0})}),all={}
 globalThis.document={body:el()};globalThis.innerWidth=844;globalThis.innerHeight=390
 const shown=[],cam=new T.PerspectiveCamera(50,844/390,.1,900);let ready=false
 const stage=createStage({cam,film:null,scene:new T.Scene,get:n=>all[n]??=el(),panel:()=>null,shine(){},park(){},show:on=>{shown.push(on);stage.turn(on)},ready:()=>ready})
 const c={x:43,z:24,yaw:.16,angle:.75,lift:0,zoom:1},step=()=>stage.camera(1/30,c)
 assert.equal(stage.leads,false);step();assert.equal(stage.loading,true);assert.deepEqual(shown,[])
 ready=true;step();assert.equal(stage.act,'menu');assert.deepEqual(shown,[false])
 step();const inPicture=new T.Vector3(c.x,.74,c.z).project(cam);cam.updateMatrixWorld();inPicture.set(c.x,.74,c.z).project(cam)
 assert.ok(inPicture.x>.1&&inPicture.x<.5&&Math.abs(inPicture.y)<.2,'the car stands beside the words')
 // Changing cars without the film happens at once, and so does the way to the road.
 let changed=0;stage.refocus(()=>changed++);assert.equal(changed,1)
 stage.turn(true);cam.position.set(43,2,30);cam.lookAt(43,1,24);const at=cam.position.clone();step();assert.ok(cam.position.equals(at));assert.equal(document.body.dataset.act,'drive')
}

// The app on the home screen.
const app=JSON.parse(read('app.webmanifest'))
for(const {src} of app.icons)assert.ok(fs.existsSync(file(src)),src)
for(const [,href] of html.matchAll(/<(?:link|script)[^>]*(?:href|src)="([^":?]+)(?:\?[^"]*)?"/g))assert.ok(fs.existsSync(file(href)),href+' is missing')
for(const [,name] of html.matchAll(/"\.\/([\w.-]+)": "/g))assert.ok(fs.existsSync(file(name)),name+' is in the import map only')
console.log(`PASS logo in ${letters.length} letters, ${allModels.length} cars with ${trims.length} tunes, title car ${close.toFixed(1)} m clear, ${shots.length} cameras`)
