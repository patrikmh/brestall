// Run from the checkout with node tests/bodywork.mjs
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {variants,calibrate,stripRise,archLift} from '../dist/coachwork.js'
import {rearLayouts} from '../dist/tail.js'
import {estatePressing} from '../dist/estate.js'
import {gateLine,softwarePane} from '../dist/corners.js'
import {softwareTyre} from '../dist/tyres.js'

// Shared CPU wheel, before scaling to the model's track and rolling radius.
{
 const tyre=softwareTyre(),{position,uv}=tyre.attributes
 assert.equal(uv.count,position.count,'compatible with indexed rubber fittings')
 assert.equal(new Set(tyre.index.array).size,position.count,'unused tyre vertices')
 assert.ok(tyre.index.count/3<=960,'mobile CPU triangle budget')
 const radii=[],centre=[]
 for(let i=0;i<position.count;i++){
  const r=Math.hypot(position.getY(i),position.getZ(i))
  radii.push(r)
  if(position.getX(i)===0)centre.push(r)
 }
 tyre.computeBoundingBox()
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
 near(tyre.boundingBox.min.x,-.1117);near(tyre.boundingBox.max.x,.1117)
 near(Math.min(...radii),.2);near(Math.max(...radii),.3275)
 near(Math.max(...centre)-Math.min(...centre),.0088)
}

for(const [id,spec] of Object.entries(variants)){
 const old=id[0]==='2',wagon=id.endsWith('5')
 const lamps=rearLayouts[id]
 const cells=lamps.flat()
 assert.equal(cells.filter(c=>c===2).length,1,'one reversing light per side')
 assert.equal(cells.filter(c=>c===3).length,1,'one indicator per side')
 assert.equal(cells.filter(c=>c===0||c===1).length,1,'one brake filament per side')
 if(wagon){
  assert.deepEqual(cells,[0,3,2,4])
  const top=old?1.423:1.408
  const roof=estatePressing(old,spec,top)
  const {door,skin,rail,header,joint,reveals}=roof
  const last=skin.at(-1),upright=roof.post(1)
  const side=upright.length-1
  assert.deepEqual(last.slice(side,-side),header)
  assert.deepEqual(last.slice(-upright.length),upright)
  assert.deepEqual(joint.at(-1),reveals.at(-1))
  assert.equal(rail.at(-1)[2],roof.sideEnd(top))
  for(let i=0;i<skin.length;i++){
   const row=skin[i]
   assert.equal(row.length,roof.samples.length)
   assert.deepEqual(rail[i],row.at(-1))
   for(let j=0;j<row.length;j++){
    const [x,y,z]=row[j],other=row.at(-j-1)
    assert.ok([x,y,z].every(Number.isFinite))
    assert.ok(x===-other[0]&&y===other[1]&&z===other[2],id+' symmetric roof')
    assert.ok(y<=spec.stockRoof&&y>=top-.001,id+' roof envelope')
    if(i)assert.ok(z>skin[i-1][j][2],id+' folded roof row '+i)
   }
  }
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
   const jamb=roof.post(t)
   assert.deepEqual(jamb[0],point(t,seam(t),.002))
   assert.equal(jamb.at(-1)[2],roof.sideEnd(jamb[0][1]))
   for(let j=1;j<jamb.length;j++)assert.ok(jamb[j][2]<jamb[j-1][2],id+' crossed D-post')
   previous=middle
  }
  assert.ok(old?seam(.5)-edge(.5)>.05:seam(.5)-edge(.5)<.02)

  // Check the silhouette after scaling the whole shell, including
  // the taper at the D-pillars. Ranges protect the two game models
  // from converging again, not a claim of factory glass dimensions.
  const stations=[point(lo,0),point(hi,0),point(.205,edge(.205)),point(.84,edge(.84)),
   point((lo+hi)/2,0),point((lo+hi)/2,.55),point(lo,seam(lo)),point(hi,seam(hi)),
   ...[0,.5,1].flatMap(t=>{const row=roof.post(t);return [row[0],row[6]]})]
  const mock=new T.Group(),pane=new T.BufferGeometry()
  mock.userData.outlet=new T.Vector3(0,.15,2.52)
  pane.setAttribute('position',new T.Float32BufferAttribute(stations.flat(),3))
  pane.setAttribute('normal',new T.Float32BufferAttribute(stations.flatMap(()=>[.2,.3,1]),3))
  mock.add(new T.Mesh(pane))
  calibrate(mock,spec,T,null)
  const {position:p,normal:n}=pane.attributes
  // Measure the visible return from hatch reveal to shoulder, not
  // the glass width. Keep the lamp seat wide while narrowing the top.
  const [foot,mid,tip]=[8,10,12].map(i=>(p.getX(i+1)-p.getX(i))*mock.scale.x)
  assert.ok(foot>mid&&mid>tip&&tip>.05&&tip<.078,id+' D-post width')
  const height=p.getY(1)-p.getY(0),rake=p.getZ(0)-p.getZ(1)
  const width=p.getX(2)*2*mock.scale.x,ratio=p.getX(3)/p.getX(2)
  const degrees=(front,back)=>Math.atan2(p.getZ(front)-p.getZ(back),p.getY(back)-p.getY(front))*180/Math.PI
  const centre=degrees(0,1),post=degrees(6,7)
  const bow=p.getZ(4)-p.getZ(5)
  const crown=p.getZ(4)-(p.getZ(0)+p.getZ(1))/2
  // Check both the centre and the door shut line. Straightening only
  // the glass would leave the outer silhouette unchanged in profile.
  assert.ok(old?height>.415&&height<.44:height>.49&&height<.51,id+' glass height')
  assert.ok(old?rake>.145&&rake<.166:rake>.11&&rake<.133,id+' rear setback')
  assert.ok(old?centre>19&&centre<21:centre>13&&centre<15,id+' backlight angle')
  assert.ok(Math.abs(centre-post)<1.5,id+' D-post follows glass')
  assert.ok(bow>.004&&bow<.013,id+' transverse camber')
  assert.ok(crown>0&&crown<.007,id+' vertical camber')
  assert.ok(old?width>1.24&&width<1.27:width>1.34&&width<1.39,id+' glass width')
  assert.ok(old?ratio>.85&&ratio<.88:ratio>.86&&ratio<.9,id+' upper taper')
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
console.log('PASS 244/245/744/745 · roof joints, D-posts, glass, waist, body dimensions and EU rear light circuits')
