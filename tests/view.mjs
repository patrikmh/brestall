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
 if(w===1920)assert(widths[1]>.22 && widths[1]<.26)
}
console.log('Rear camera projections',count)

// Compare motion using the actual perspective transform in both orientations.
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
 const clearance=(point.set(0,0,-15).project(cam).y-roof)*h/2
 const exposure=view.U.shutter.value*dt
 return {pixels,exposure,width,clearance,fov:cam.fov,distance:cam.position.z}
}
const still=cruise(0),slow=cruise(20),driving=cruise(40),fast=cruise(65)
assert.equal(still.exposure,0)
assert.ok(slow.fov>still.fov+1&&slow.exposure>.003)
assert.ok(driving.fov>slow.fov+3&&fast.fov>driving.fov)
assert.ok(fast.pixels>driving.pixels&&driving.pixels>36)
assert.ok(driving.distance-still.distance<1&&driving.width>still.width*.7)
const off=cruise(40,0),strong=cruise(40,1.54)
assert.equal(off.exposure,0)
assert.equal(off.fov,still.fov)
assert.ok(strong.fov>driving.fov&&strong.exposure>driving.exposure)
for(const hz of [60,120]){
 const moving=cruise(40,1,hz)
 assert.ok(Math.abs(moving.exposure-driving.exposure)<.0001)
 assert.ok(Math.abs(moving.pixels-driving.pixels)<.02)
}
// v24 reference values for the same snow patch and rear body width at
// parking speeds. Keep the 15 m sight line over a tall estate at 40 km/h.
for(const [w,h,kmh,px,body] of [
 [844,390,20,19.703,.18385], [844,390,40,38.313,.15482], [844,390,50,48.169,.14922],
 [390,844,20,9.614,.38739], [390,844,40,18.234,.34260], [390,844,50,22.937,.33329]
]){
 const frame=cruise(kmh,1,30,w,h)
 const id=w+'×'+h+' at '+kmh+' km/h'
 assert.ok(frame.pixels>px*1.10&&frame.pixels<px*1.18,'foreground speed '+id)
 assert.ok(Math.abs(frame.width/body-1)<.02,'rear scale '+id)
 if(kmh>=40)assert.ok(frame.clearance>10,'road obscured by roof '+id)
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
  if(prior!==undefined)assert.ok(Math.abs(cam.fov-prior)<2.1,'lens jump')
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
