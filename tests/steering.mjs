import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {Chassis} from '../dist/chassis.js'

// Check the actual Ackermann angles against the fitted floor and liners.
// Sample the inner 80% of each tyre width from below the hub to the
// crown, where a door panel can cut through the tread between vertices.
// Rear wheels keep the same angle and need just one pass.
export function checkSteering({body,model,spec},tag){
 const car=new Chassis(model,spec),ray=new T.Raycaster()
 const {base,rolling,tyre,arch=.38}=spec
 assert.ok(tyre>0&&rolling>0&&arch>0,tag+' tyre dimensions')
 const parts=[],axles=[-base/2,base/2]
 body.traverse(o=>{
  if(!o.isMesh)return
  const box=new T.Box3().setFromObject(o)
  if(box.min.y<2*rolling&&axles.some(z=>box.min.z<z+arch&&box.max.z>z-arch))
   parts.push({o,box})
 })
 assert.ok(parts.length,tag+' missing wheel housings')
 ray.far=.8*tyre
 for(const steer of [-1,-.5,0,.5,1]){
  car.steer=steer
  car.rack(0,steer,true,false,0)
  for(const {front,angle,x} of car.contacts)if(front||steer===0){
   const c=Math.cos(angle),s=Math.sin(angle)
   ray.ray.direction.set(c,0,-s)
   for(const end of [-1,1])for(const h of [-.25,0,.25,.65,.90,.96]){
    if(h===.96&&end===1)continue
    const z=end*rolling*Math.sqrt(.96**2-h*h)
    ray.ray.origin.set(x+s*z,rolling*(1+h),(front?-base:base)/2+c*z)
     .addScaledVector(ray.ray.direction,-ray.far/2)
    const hits=[]
    for(const {o,box} of parts)if(ray.ray.intersectsBox(box))o.raycast(ray,hits)
    assert.ok(!hits.length,tag+(front?' front':' rear')+' tyre crosses body at steering '+steer+', hub x='+x+', z='+z+', h='+h)
   }
  }
 }
}
