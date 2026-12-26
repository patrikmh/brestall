import {Vector3,Box3,MathUtils} from './three.module.js'

// Find a separate rear flasher in the unbatched car. Some models share
// its material with both front lamps and the little wing repeaters.
export function rearLens(body,material){
 const lens=new Box3(),bounds=new Box3()
 for(const o of body.children){
  if(!o.isMesh||o.material!==material)continue
  o.updateMatrix()
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  bounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrix)
  if(bounds.max.z>1.5&&bounds.min.x>0)lens.union(bounds)
 }
 if(lens.isEmpty())return null
 const v=lens.getCenter(new Vector3())
 return [v.x,v.y,lens.max.z]
}

// Heating and cooling of a tungsten filament. The switch itself remains
// digital for the dashboard and audio. Never draw the wrong side on a
// quick left/right change. No time-based state survives a car change.
export function filament(value,target,dt){
 if(value*target<0)value=0
 if(value===target)return target
 const next=target+(value-target)*Math.exp(-dt/(target?.026:.056))
 return Math.abs(next-target)<.003?target:next
}

export function makeLampRig(){
 // Rear pairs in order of running, brake, reverse and signal. Share the
 // same world positions between the yard, polished ice and airborne snow.
 const bulbs=Array.from({length:8},()=>new Vector3())
 const lampFront={value:new Vector3()},carFoot={value:new Vector3()}
 const br={value:0},rv={value:0},flash={value:0},indicatorRGB={value:new Vector3()}
 // Slope of the ground along x and z, and how high up the car stands on it.
 const lie={value:new Vector3()}
 const uniforms={rearBulbs:{value:bulbs},lampFront,carFoot,br,rv,flash,indicatorRGB,lie}
 function reset(){
  br.value=rv.value=flash.value=0
 }
 function update(body,tails,x,z,sn,cs,cam,dt,braking,reverse,signal,gpu){
  const {rear:r,spec,model}=body.userData
  const filamentBulb=gpu&&model!==2026
  const stop=br.value=filamentBulb?filament(br.value,+braking,dt):+braking
  const back=rv.value=filamentBulb?filament(rv.value,+reverse,dt):+reverse
  const blink=flash.value=filamentBulb?filament(flash.value,signal,dt):signal
  r.bus.stopLamp.value=stop;r.bus.reverseLamp.value=back;r.bus.signalSide.value=blink
  body.userData.residue.value.z=stop;body.userData.residue.value.w=back
  // The added models declare whether the two filaments share a lens.
  // Keep the original Volvo wiring when a model uses the earlier system.
  const combined=body.userData.classicLights?.combined??(
   model===245||model===744||model===745||model===945||model===544)
  const sharedStop=combined?stop:0
  r.red.emissiveIntensity=1.06+4.74*sharedStop
  r.brakeChamber.emissiveIntensity=.037+7.163*stop
  if(model===1036){
   const centre=body.userData.stop.material
   centre.emissiveIntensity=r.brakeChamber.emissiveIntensity
   r.brakeChamber.emissiveIntensity=.92+6.28*stop
   if(!gpu)centre.color.set(braking?0xff3722:0x760611)
  }
  r.backChamber.emissiveIntensity=.048+4.752*back
  if(!gpu){
   r.red.color.set(sharedStop?0xff5843:0xf7231b)
   r.backChamber.color.set(reverse?0xfffced:0x9f9e9c)
   r.brakeChamber.color.set(braking?0xff3722:model===1036?0xdf1713:0x760611)
  }
  // Body already includes suspension pitch, roll, heave and calibration.
  // Average the height of the front pair so roll cannot tilt both beams.
  const a=lampFront.value.copy(r.head).multiply(body.scale)
  const half=Math.abs(a.x)
  a.x=0;a.applyQuaternion(body.quaternion).add(body.position);a.x=half
  const nose=spec.nose??-a.z+.10
  carFoot.value.set(spec.width*.5,nose,spec.length-nose)
  indicatorRGB.value.set(1,model===544?.046:.251,model===544?.003:.012)
  for(let i=0;i<8;i++){
   const side=i&1,group=i>>1
   const sprite=(group===0?tails:group===1?r.stops:group===2?r.backs:r.turns)[side]
   const b=bulbs[i].copy(sprite.position).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position)
   const dx=b.x*cs+b.z*sn,dz=b.z*cs-b.x*sn
   b.x=x+dx;b.z=z+dz;b.y+=lie.value.z+lie.value.x*dx+lie.value.y*dz
   // Fade additive halos when the camera travels past the wing. Keep
   // illuminating the ground even when the lens itself is out of sight.
   const u=cam.x-b.x,w=cam.z-b.z
   const facing=(u*sn+w*cs)/Math.sqrt(.01+u*u+w*w)
   const level=sprite.userData.dead?0:group===0?.51+.42*sharedStop:group===1?stop:group===2?.85*back:.62*Math.max(0,blink*(side?1:-1))
   sprite.material.opacity=level*MathUtils.smoothstep(facing,-.12,.62)
   sprite.visible=sprite.material.opacity>.001
  }
  return blink
 }
 return {uniforms,update,reset}
}
