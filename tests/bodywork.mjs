// Run from the checkout with node tests/bodywork.mjs
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {variants,calibrate,stripRise,archLift} from '../dist/coachwork.js'
import {rearLayouts} from '../dist/tail.js'
import {backDoor} from '../dist/estate.js'
import {gateLine,softwarePane} from '../dist/corners.js'

for(const [id,spec] of Object.entries(variants)){
 const old=id[0]==='2',wagon=id.endsWith('5')
 const lamps=rearLayouts[id]
 const cells=lamps.flat()
 assert.equal(cells.filter(c=>c===2).length,1,'one reversing light per side')
 assert.equal(cells.filter(c=>c===3).length,1,'one indicator per side')
 assert.equal(cells.filter(c=>c===0||c===1).length,1,'one brake filament per side')
 if(wagon){
  assert.deepEqual(cells,[0,3,2,4])
  const door=backDoor(old,spec.sillEnd,spec.roofEnd,old?1.423:1.408)
  const {seam,point,edge,lo,hi}=door
  assert.equal(seam(0),gateLine(old,.914))
  assert.ok(seam(1)<seam(0))
  let previous=point(lo,0)
  for(let i=1;i<=128;i++){
   const t=lo+(hi-lo)*i/128
   const middle=point(t,0),left=point(t,-edge(t)),right=point(t,edge(t))
   assert.ok(edge(t)>.46&&edge(t)<seam(t))
   assert.ok(middle[2]>left[2])
   assert.ok(middle[1]>previous[1]&&middle[2]<previous[2])
   assert.equal(left[0],-right[0])
   assert.equal(left[2],right[2])
   previous=middle
  }
  assert.ok(old?seam(.5)-edge(.5)>.05:seam(.5)-edge(.5)<.02)

  // Check the silhouette after scaling the whole shell, including
  // the taper at the D-pillars. Ranges protect the two game models
  // from converging again, not a claim of factory glass dimensions.
  const stations=[point(lo,0),point(hi,0),point(.205,edge(.205)),point(.84,edge(.84))]
  const mock=new T.Group(),pane=new T.BufferGeometry()
  mock.userData.outlet=new T.Vector3(0,.15,2.52)
  pane.setAttribute('position',new T.Float32BufferAttribute(stations.flat(),3))
  pane.setAttribute('normal',new T.Float32BufferAttribute(stations.flatMap(()=>[.2,.3,1]),3))
  mock.add(new T.Mesh(pane))
  calibrate(mock,spec,T,null)
  const {position:p,normal:n}=pane.attributes
  const height=p.getY(1)-p.getY(0),rake=p.getZ(0)-p.getZ(1)
  const width=p.getX(2)*2*mock.scale.x,ratio=p.getX(3)/p.getX(2)
  assert.ok(old?height>.455&&height<.48:height>.505&&height<.535,id+' glass height')
  assert.ok(old?rake>.24&&rake<.27:rake>.16&&rake<.19,id+' rear rake')
  assert.ok(old?width>1.27&&width<1.32:width>1.34&&width<1.39,id+' glass width')
  assert.ok(old?ratio>.813&&ratio<.854:ratio>.86&&ratio<.9,id+' upper taper')
  for(let i=0;i<n.count;i++){
   assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5)
  }
  assert.equal(archLift(old,0),0)
  assert.equal(archLift(old,1),0)
  assert.ok(archLift(old,.71)>0)
  assert.equal(archLift(old,.71),archLift(old,-.71))
  assert.ok(spec.bLean>0&&spec.cLean>spec.bLean)
  assert.ok(spec.roofEnd-spec.dWidth>spec.cPost-spec.cLean+.75)
 }else{
  assert.deepEqual(lamps[0],old?[5,5,4]:[4,5,0])
  assert.deepEqual(lamps[1],old?[1,2,3]:[4,2,3])
 }
 const body=new T.Group()
 body.userData.outlet=new T.Vector3(0,.15,2.52)
 const test=new T.BufferGeometry()
 const points=[]
 for(let i=0;i<34;i++){
  const z=1.79+i*.014
  points.push(.874,.503+stripRise(z,wagon),z)
 }
 points.push(0,spec.stockRoof,.2,0,0,0,0,.316,spec.base/2)
 test.setAttribute('position',new T.Float32BufferAttribute(points,3))
 body.add(new T.Mesh(test))
 calibrate(body,spec,T,null)
 const pos=test.attributes.position
 // The 700 strip may vary by at most 1 mm along the rear quarter.
 if(!old)for(let i=0;i<34;i++)assert.ok(Math.abs(pos.getY(i)-.503)<.001)
 assert.ok(Math.abs(pos.getY(34)-spec.height)<.00001)
 assert.equal(pos.getY(35),0)
 assert.ok(Math.abs(pos.getZ(36)-spec.base/2)<.00001)
}

const lens={userData:{}}
let stop=false
softwarePane(lens,'tail',true,()=>stop)
const running=lens.userData.lens()
stop=true
const braking=lens.userData.lens()
const red=picture=>picture.data.filter((_,i)=>!(i%4)).reduce((a,b)=>a+b,0)
assert.ok(red(braking)>red(running))
stop=false
assert.equal(lens.userData.lens(),running)
console.log('PASS 244/245/744/745 · glass, waist, body dimensions and EU rear light circuits')
