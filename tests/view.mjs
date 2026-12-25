// Run from the checkout with node tests/view.mjs (Node 24).
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {chase} from '../dist/optics.js'

const point = new T.Vector3()
const rig = chase()
let count = 0
for(const [w,h,touch] of [[1440,900,false],[1920,1080,false],[844,390,true],[667,375,true],[1024,768,true],[390,844,true],[360,800,true],[344,882,true]]){
 const cam=new T.PerspectiveCamera(54,w/h,.05,320)
 const widths=[]
 for(let mode=0;mode<3;mode++){
  rig.view=mode
  let side=0,base=0,lid=1,first=0
  for(const [speed,slip] of [[0,0],[4,.3],[7,.66],[9,-.9],[11,.1],[14,-.5],[21,1.08],[27,-1.27]]){
   rig.reset()
   for(let frame=0;frame<145;frame++){
    rig.pose(cam,1/60,true,0,0,0,speed,slip*.9,slip,.02,.02,.1,frame/60,touch)
    if(frame<143)continue
    cam.updateMatrixWorld()
    const c=Math.cos(slip),s=Math.sin(slip)
    for(const x of [-.94,.94])for(const z of [-2.56,2.56])for(const y of [.16,1.57]){
     point.set(x*c+z*s,y,z*c-x*s).project(cam)
     side=Math.max(side,Math.abs(point.x))
     base=Math.max(base,(1-point.y)/2)
     lid=Math.min(lid,(1-point.y)/2)
     if(!speed)first=Math.max(first,Math.abs(point.x))
     assert(point.z>0&&point.z<1)
    }
    count++
   }
  }
  widths.push(first)
  const id=`${w}×${h}, mode ${mode}`
  assert(side<.95, `Side clipped at ${id}`)
  assert(lid>.16, `Roof clipped at ${id}`)
  assert(base<(touch?.669:.795), `Bumper below safe area at ${id}`)
 }
 assert(widths[0]>widths[1]&&widths[1]>widths[2])
 // The conservative bounding box includes both mirrors and the tow bar.
 if(w===1920)assert(widths[1]>.22 && widths[1]<.31,'rear at rest '+widths[1])
}
console.log('Rear camera projections',count)

// Compare motion using the actual perspective transform in both orientations.
// The camera sits low and close at rest and falls back as the car gets going.
function cruise(kmh,level=1,hz=30,w=844,h=390){
 const view=chase(),cam=new T.PerspectiveCamera(54,w/h,.05,320)
 view.intensity=level
 const dt=1/hz,speed=kmh/3.6
 for(let i=0;i<3*hz;i++){
  const z=(3*hz-1-i)*speed*dt
  view.pose(cam,dt,true,0,z,0,speed,0,0,0,0,0,dt*i,true)
  view.update(cam,dt,true,0,z,0,speed,dt*i,0,0)
 }
 // Intersect a lower-right ray with y=0. Track that patch of snow
 // as seen by a camera advancing for 1/30 s.
 const hit=new T.Vector3(.82,-.97,.5).unproject(cam).sub(cam.position)
 hit.multiplyScalar(-cam.position.y/hit.y).add(cam.position)
 hit.z+=speed/30
 const pixels=(hit.project(cam).x-.82)*w/2
 const width=point.set(.94,.4,2.4).project(cam).x
 const roof=point.set(0,1.57,2.3).project(cam).y
 const clearance=(point.set(0,0,-24).project(cam).y-roof)*h/2
 const exposure=view.U.shutter.value*dt
 return {pixels,exposure,width,clearance,fov:cam.fov,distance:cam.position.z}
}
const still=cruise(0),slow=cruise(20),driving=cruise(40),fast=cruise(65)
assert.equal(still.exposure,0)
assert.ok(slow.fov>still.fov+1&&slow.exposure>.003)
assert.ok(driving.fov>slow.fov+3&&fast.fov>driving.fov)
assert.ok(fast.pixels>driving.pixels&&driving.pixels>36)
assert.ok(driving.distance>still.distance+1&&slow.distance>still.distance+.6,'the camera should fall back')
assert.ok(driving.width<still.width*.58&&driving.width>still.width*.5)
const off=cruise(40,0),strong=cruise(40,1.54)
assert.equal(off.exposure,0)
assert.equal(off.fov,still.fov)
assert.ok(strong.fov>driving.fov&&strong.exposure>driving.exposure)
for(const hz of [60,120]){
 const moving=cruise(40,1,hz)
 assert.ok(Math.abs(moving.exposure-driving.exposure)<.0001)
 assert.ok(Math.abs(moving.pixels-driving.pixels)<.02)
}
// Speed of the same snow patch in version 24, and the width of the rear body
// from version 28 on. At 40 km/h the road two seconds ahead of the car has to
// be visible over the roof of a tall estate.
for(const [w,h,kmh,px,body] of [
 [844,390,20,19.703,.17132], [844,390,40,38.313,.13214], [844,390,50,48.169,.12877],
 [390,844,20,9.614,.37692], [390,844,40,18.234,.31116], [390,844,50,22.937,.30510]
]){
 const frame=cruise(kmh,1,30,w,h)
 const id=w+'×'+h+' at '+kmh+' km/h'
 assert.ok(frame.pixels>px*(kmh>=40?1.28:1.16),'foreground speed '+id)
 assert.ok(Math.abs(frame.width/body-1)<.02,'rear scale '+id)
 if(kmh>=40)assert.ok(frame.clearance>2,'road obscured by roof '+id)
}

// Full throttle from 25 km/h: within a quarter of a second the car has pulled
// away from the camera, long before the higher speed can be seen.
{
 const reach=push=>{
  const view=chase(),cam=new T.PerspectiveCamera(54,844/390,.05,320)
  let speed=25/3.6
  for(let i=0;i<120;i++)view.pose(cam,1/60,true,0,0,0,speed,0,0,0,0,0,i/60,true)
  const before=cam.position.z,lens=cam.fov
  for(let i=0;i<15;i++){speed+=push/60;view.pose(cam,1/60,true,0,0,0,speed,0,0,0,0,0,2+i/60,true)}
  return [cam.position.z-before,cam.fov-lens]
 }
 const [gas,lens]=reach(2.6),[brake]=reach(-4.5),[steady]=reach(0)
 assert.ok(gas>.36&&lens>2&&brake<-.4&&Math.abs(steady)<.01,'shove '+[gas,lens,brake,steady])
}

// Let a low-speed slide run through opposite lock while the camera catches
// up. Body angle, direction of travel and yaw rate can all disagree here.
for(const [w,h] of [[844,390],[344,882]])for(const level of [0,1.54]){
 const view=chase(),cam=new T.PerspectiveCamera(54,w/h,.05,320)
 view.view=0
 view.intensity=level
 let prior
 for(let i=0;i<240;i++){
  const t=i/30,angle=1.36*Math.sin(1.72*t),speed=8+4*Math.sin(1.19*t)
  view.pose(cam,1/30,true,0,0,0,speed,1.1*Math.cos(1.72*t),angle*.39,.045,.055,.28,t,true,angle)
  // The first moments start from a reset in the middle of a slide.
  if(i>20)assert.ok(Math.abs(cam.fov-prior)<1.6,'lens jump '+Math.abs(cam.fov-prior))
  prior=cam.fov
  cam.updateMatrixWorld()
  const c=Math.cos(angle),s=Math.sin(angle)
  for(const x of [-.94,.94])for(const z of [-2.56,2.56])for(const y of [.16,1.57]){
   point.set(x*c+z*s,y,z*c-x*s).project(cam)
   assert.ok(Math.abs(point.x)<.95&&point.y>-.338&&point.y<.68,'slide outside safe area')
  }
 }
 view.reset()
 assert.equal(view.stretch,0)
 assert.equal(view.U.shutter.value,0)
}
console.log('PASS speed response, foreground motion, exposure and steering transitions')

// With its back to a wall the camera stays out of the building and still looks
// ahead. When a heap of snow lies in the way it climbs over it.
{
 const {halls,trucks}=await import('../dist/site.js')
 const boxes=[...Object.values(halls).map(([x,z,w,h])=>[x,z,w,h]),...trucks.map(([x,z,l,turn])=>turn?[x,z,l,1.3]:[x,z,1.3,l])]
 let tight=0
 for(const [w,h] of [[844,390],[390,844]])for(const [bx,bz,bw,bh] of boxes)for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const view=chase(),cam=new T.PerspectiveCamera(54,w/h,.05,320),a=Math.atan2(-nx,-nz),x=bx+nx*(bw+3),z=bz+nz*(bh+3)
  view.ground=()=>0
  // Another building may stand close to this one.
  if(boxes.some(([p,q,u,v])=>Math.abs(p-x)<u+2.6&&Math.abs(q-z)<v+2.6))continue
  for(let i=0;i<90;i++)view.pose(cam,1/60,true,x,z,a,0,0,0,0,0,0,i/60,true)
  cam.updateMatrixWorld()
  const {x:cx,y,z:cz}=cam.position
  assert(!boxes.some(([p,q,u,v])=>Math.abs(p-cx)<u+.1&&Math.abs(q-cz)<v+.1),`Camera inside a building at ${bx} ${bz}`)
  assert(y>1.5&&y<3.4)
  point.set(x+nx*2,.9,z+nz*2).project(cam);assert(Math.abs(point.x)<.9&&Math.abs(point.y)<1&&point.z<1,`Bonnet out of view at ${bx} ${bz}`)
  point.set(x+nx*60,1,z+nz*60).project(cam);assert(Math.abs(point.y)<.98,`Horizon out of view at ${bx} ${bz}`)
  tight++
 }
 assert(tight>50)
 // Back up to the shop. Check each frame while the camera is still moving.
 const wall=halls.depot[1]+halls.depot[3]
 for(const aspect of [844/390,390/844])for(const hz of [30,60]){
  const view=chase(),cam=new T.PerspectiveCamera(54,aspect,.16,900)
  view.ground=()=>0
  for(let i=0;i/hz<2.2;i++){
   view.pose(cam,1/hz,true,34,wall+20-8*i/hz,Math.PI,8,0,0,0,0,0,i/hz,true)
   assert(cam.position.z>wall+cam.near,'Camera entered the shop while reversing')
  }
 }
 const view=chase(),cam=new T.PerspectiveCamera(54,844/390,.05,320)
 const heap=view.ground=(x,z)=>2.4*Math.exp(-((z-6.5)**2+x*x)/5)
 for(let i=0;i<120;i++)view.pose(cam,1/60,true,0,0,0,0,0,0,0,0,0,i/60,true)
 const {x,y,z}=cam.position
 for(let t=.3;t<=1;t+=.05)assert(1+(y-1)*t>heap(x*t,z*t)+.02,'Snow hides the car at '+t.toFixed(2))
 // A shelter for trolleys is a wall for the camera until it has come down.
 const {shelters}=await import('../dist/site.js'),{free,watch}=await import('../dist/sightline.js'),[sx,sz]=shelters[0]
 assert(free(sx,sz+3,sx,sz-5)<.3);const hut=[0,5,2.7,1.45,'shelter'];watch([hut])
 assert.equal(free(sx,sz+3,sx,sz-5),1);assert(free(0,0,0,7.6)<.5);hut.off=true;assert.equal(free(0,0,0,7.6),1)
 console.log(`Camera clear of walls in ${tight} tight places, and over a heap at ${y.toFixed(1)} m`)
}
