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
