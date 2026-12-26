// Surfaces, gaps, mirrors and lamps of the cars, without a graphics card.
// Run from the checkout with node tests/finish.mjs (Node 24).
import assert from 'node:assert/strict'
import {lensesAtWing} from '../dist/nose.js'
import {tailAssembly} from '../dist/tail.js'
import {variants} from '../dist/coachwork.js'
import * as T from '../dist/three.module.js'
import {rowNormals,finishSkin} from '../dist/skin.js'
import {pressSeams} from '../dist/seams.js'
import {surroundView} from '../dist/nearby.js'
import {groundMesh} from '../dist/groundmesh.js'
import {lensPlaces} from '../dist/lampglass.js'

const {sin,cos,hypot,acos,max,min,abs,PI}=Math,degree=180/PI
const angle=(a,b)=>acos(max(-1,min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))*degree
// The same grid of points as loft() in game.js makes.
function panel(rows,material){
 const g=new T.BufferGeometry(),width=rows[0].length,faces=[],uv=[]
 g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3))
 for(let j=0;j<rows.length;j++)for(let i=0;i<width;i++){
  uv.push(i/(width-1),j/(rows.length-1));const a=j*width+i
  if(i&&j)faces.push(a-width-1,a-width,a,a-width-1,a,a-1)
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals();g.userData.grid=[rows.length,width]
 return new T.Mesh(g,material)
}
const normalOf=(m,i)=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.normal,i).toArray()

// A round shoulder whose points stand close together in some places and far
// apart in others. The mirror image must not show where.
const steps=[0,.03,.06,.26,.29,.5,.52,.55,.8,1.02,1.05,1.3,1.34,1.57],stations=[-.5,-.47,-.1,0,.02,.5]
const shoulder=stations.map(z=>steps.map(t=>[.4*sin(t),.4*cos(t),z]))
const round=rowNormals(new Float32Array(shoulder.flat(2)),stations.length,steps.length),plain=panel(shoulder)
let worst=0,before=0
stations.forEach((_,j)=>steps.forEach((t,i)=>{
 const k=j*steps.length+i,made=[...round.slice(3*k,3*k+3)],should=[sin(t),cos(t),0],sign=made[1]*should[1]+made[0]*should[0]<0?-1:1
 worst=max(worst,angle(made.map(v=>v*sign),should))
 const usual=normalOf(plain,k),back=usual[1]*should[1]+usual[0]*should[0]<0?-1:1;before=max(before,angle(usual.map(v=>v*back),should))
}))
assert(worst<2.2,`the shoulder is ${worst.toFixed(1)} degrees off`);assert(before>2.5*worst,`no better than before: ${before.toFixed(1)}`)

// Flat metal is flat right up to a sharp fold.
const folded=[0,.5].map(z=>[[-.3,0,z],[-.1,0,z],[-.01,0,z],[0,0,z],[0,-.01,z],[0,-.3,z]])
const bent=rowNormals(new Float32Array(folded.flat(2)),2,6)
for(const i of [0,1,2])assert(abs(bent[3*i+1])>.9999,`point ${i} beside the fold leans`)

// Two halves of one shoulder meet without a line. Where a lid meets a side at
// a right angle both keep their own direction. Nothing is moved.
const paint=new T.MeshStandardMaterial(),other=new T.MeshStandardMaterial(),body=new T.Group()
const half=(a,b,m=paint)=>panel(stations.map(z=>[0,.3,.7,1].map(t=>{const w=a+(b-a)*t;return [.4*sin(w),.4*cos(w),z]})),m)
const left=half(0,.8),right=half(.8,1.57),lid=panel([[[0,.4,-.5],[-.2,.4,-.5],[-.5,.4,-.5]],[[0,.4,.5],[-.2,.4,.5],[-.5,.4,.5]]],paint)
const front=panel([[[0,.4,-.5],[-.5,.4,-.5]],[[0,.1,-.5],[-.5,.1,-.5]]],paint),strange=half(0,1,other)
body.add(left,right,lid,front,strange)
const places=body.children.map(o=>[...o.geometry.attributes.position.array]),untouched=[...strange.geometry.attributes.normal.array]
assert.equal(finishSkin({body,paint}),4)
body.children.forEach((o,i)=>assert.deepEqual([...o.geometry.attributes.position.array],places[i]))
assert.deepEqual([...strange.geometry.attributes.normal.array],untouched)
stations.forEach((_,j)=>{const a=normalOf(left,4*j+3),b=normalOf(right,4*j),same=angle(a,b);assert(min(same,180-same)<.1,`a line between the halves at ${j}: ${same}`)})
assert(abs(normalOf(front,0)[2])>.99&&abs(normalOf(lid,1)[1])>.999)

// A gap follows the shoulder. The folded metal lies less than half a
// millimetre above it, faces away into the slot, and the slot is dark.
const car=new T.Group(),metal=new T.MeshPhysicalMaterial(),made=[],cords=[]
const curve=t=>[.4*sin(t),1+.4*cos(t),0]
car.add(panel(Array.from({length:21},(_,j)=>Array.from({length:41},(_,i)=>[...curve(i/40*1.57).slice(0,2),-.3+.03*j])),metal))
finishSkin({body:car,paint:metal})
const joint=Array.from({length:9},(_,i)=>{const [a,b]=curve(.2+i*.13);return [a*1.004,1+(b-1)*1.004,.05]})
pressSeams({body:car,paint:metal,joints:[joint,[[.1,2,0],[.1,2,.2]]],mesh:(o,g,m)=>{const q=new T.Mesh(g,m);o.add(q);made.push(q);return q},cord:p=>cords.push(p)})
assert.equal(made.length,2);assert.equal(cords.length,1)
const [ribbon,slot]=made,at=new T.Vector3()
assert.equal(ribbon.material,metal);assert(slot.material.isMeshBasicMaterial&&slot.material.color.r<.01)
for(const m of made)for(let i=0;i<m.geometry.attributes.position.count;i++){
 at.fromBufferAttribute(m.geometry.attributes.position,i);const high=hypot(at.x,at.y-1)-.4
 assert(high>-.0004&&high<.0006,`the gap is ${(high*1000).toFixed(2)} mm from the panel`);assert(abs(at.z-.05)<.0095)
}
assert([...ribbon.geometry.attributes.uv.array].every(v=>v===2))
const turned=Array.from({length:ribbon.geometry.attributes.normal.count},(_,i)=>abs(normalOf(ribbon,i)[2]))
assert(max(...turned)>.9&&min(...turned)<.05,'the edges do not fold')

// The small pictures round the car: all six sides at first, then one at a time
// while something changes, and none when the car stands still.
function views(coarse){
 const taken=[],sky={position:new T.Vector3(9,2,9),updateMatrixWorld(){}},stage={scene:{},sky,car:{visible:true},layer:5,land:{prepare:(c,small)=>assert(small),finish(){}}}
 const R={isWebGLRenderer:true,coordinateSystem:T.WebGLCoordinateSystem,side:null,setRenderTarget(t,f){this.side=t?f:null},render(scene,camera){assert(!stage.car.visible,'the car sees itself');assert(camera.layers.isEnabled(5));taken.push(this.side)}}
 const view=surroundView({R,coarse})
 view.step(stage,0,0);assert.equal(taken.length,0)
 view.whole(stage,0,0);assert.deepEqual([...taken].sort(),[0,1,2,3,4,5]);assert(stage.car.visible&&sky.position.x===9)
 taken.length=0;for(let i=0;i<40;i++)view.step(stage,0,0);const still=[...taken]
 assert.equal(new Set(still).size,6);assert.equal(still.length,10)
 taken.length=0;for(let i=1;i<=20;i++)view.step(stage,i,0);const moving=taken.length
 taken.length=0;for(let i=0;i<40;i++)view.step(stage,20,0,'brake');assert.equal(taken.length,10)
 return moving
}
assert.equal(views(false),20);assert.equal(views(true),10);assert.equal(surroundView({R:{}}),null)

// The light ground has a quarter of the triangles and no holes, and the
// environment picture still gets the whole one.
for(const coarse of [false,true]){
 const land=groundMesh(coarse),{index,attributes:{position:p}}=land.mesh.geometry
 land.mesh.material={};const eye=new T.PerspectiveCamera(90,1,.1,270);eye.position.set(3,1,4);eye.updateMatrixWorld()
 const size=small=>{land.prepare(eye,small);return land.mesh.geometry.groups.reduce((s,g)=>s+g.count,0)}
 assert(size(true)<.27*size(false));land.finish()
 const whole=land.mesh.geometry.drawRange.count,covered=start=>{
  const cells=new Map()
  for(let i=start?whole:0;i<(start?index.count:whole);i+=3){
   const [a,b,c]=[0,1,2].map(k=>index.getX(i+k)),cell=p.getZ(a),x=n=>p.getX(n)*cell,y=n=>p.getY(n)*cell
   cells.set(cell,(cells.get(cell)||0)+abs((x(b)-x(a))*(y(c)-y(a))-(x(c)-x(a))*(y(b)-y(a)))/2)
  }
  return [...cells].map(([cell,area])=>area/cell**2)
 }
 const N=land.N,full=covered(false),light=covered(true);assert.equal(full.length,light.length)
 full.forEach((area,l)=>{const hole=step=>l?(N/2-2*step)**2:0;assert.equal(area,N*N-hole(1));assert.equal(light[l],N*N-hole(2))})
}

// Lamp glass is measured in even steps, straight ahead or round a corner.
const glass=lensPlaces(panel([0,.1,.11,.4].map(y=>[-.2,-.19,.05,.2].map(x=>[x+3,y+1,.02*x]))))
;[0,.1,.11,.4].forEach((y,j)=>[-.2,-.19,.05,.2].forEach((x,i)=>{const {uv}=glass.geometry.attributes;assert(abs(uv.getX(4*j+i)-(x+.2)/.4)<1e-5&&abs(uv.getY(4*j+i)-y/.4)<1e-5)}))
const corner=lensPlaces(panel([[0,0],[.1,0],[.2,0],[.2,-.1],[.2,-.4]].map(([x,z])=>[0,.01,.06].map(y=>[x,y,z]))),false).geometry.attributes.uv
;[0,.1,.2,.3,.6].forEach((way,j)=>assert(abs(corner.getY(3*j)-way/.6)<1e-5))

// Look at the physical panes on both sides before coachwork calibration.
// The camera, damage and ground lighting all use these same lamp centres.
for(const model of [244,245,744,745])for(const gpu of [false,true]){
 const old=model<500,wagon=model%10===5,spec=variants[model],body=new T.Group()
 const tag=model+(gpu?' GPU':' CPU')
 const loft=(o,rows,m)=>{const part=panel(rows,m);o.add(part);return part}
 const mesh=(o,g,m)=>{const part=new T.Mesh(g,m);o.add(part);return part}
 const glow=(o,x,y,z)=>new T.Vector3(x,y,z)
 const mat=()=>new T.MeshBasicMaterial({side:T.DoubleSide})
 const paint=mat(),amber=mat(),white=mat(),main=mat(),red=mat(),backChamber=mat(),brakeChamber=mat()
 const common={body,loft,gpu,old,paint,alloy:mat(),bright:mat(),rubber:mat(),gap:mat(),mould:mat()}
 const tails=[],stops=[],backs=[],turns=[],indicators=[mat(),mat()]
 body.userData.rear={turns}
 const deckEdge=[1.54,1.71,1.98,2.21,2.29,2.31,2.34,2.35].map(z=>[.76,.91,z])
 tailAssembly({...common,mesh,glow,wagon,deckEdge,tails,stops,backs,indicators,red,backChamber,brakeChamber,unlitRed:mat()})
 for(const [i,s] of [-1,1].entries()){
  lensesAtWing({...common,s,gw:old?.734:.641,fw:spec.screen,main,white,amber,chrome:mat(),graphite:mat()})
  const hit=(x,y,end)=>new T.Raycaster(new T.Vector3(s*x,y,end*3),new T.Vector3(0,0,-end)).intersectObject(body,true)[0]
  const front=(x,y,m)=>assert.ok(hit(x,y,-1)?.object.material===m,tag+' front '+s+' at '+x+','+y)
  front(.55,.55,old?main:paint)
  front(.55,.62,main)
  front(.78,.636,amber)
  front(.78,.68,white)
  const rear=(point,role,m)=>{
   const x=point.x*s,y=point.y,h=hit(x,y,1)
   assert.ok(h&&x>0&&point.z>h.point.z&&point.z-h.point.z<.05,tag+' glow behind or off lens')
   if(gpu)assert.equal(h.object.geometry.attributes.circuit?.getX(h.face.a),role,tag+' circuit '+role)
   else assert.ok(h.object.material===m,tag+' software circuit '+role)
  }
  rear(turns[i],3,indicators[i])
  rear(backs[i],2,backChamber)
  rear(stops[i],model===244?1:0,model===244?brakeChamber:red)
  if(wagon)rear(tails[i],0,red)
  else{
   assert.ok(turns[i].x*s>.72,tag+' outer indicator too wide')
   assert.ok(backs[i].x*s>.55,tag+' centre lens displaced')
   assert.ok(old?stops[i].x*s<.5:stops[i].x*s>.68,tag+' stop on wrong end')
  }
 }
}
console.log('PASS car finish · shoulder',worst.toFixed(1)+'°, was',before.toFixed(1)+'° · folds, gaps, mirrors, light ground, lamp glass and 240/740 glow positions')
