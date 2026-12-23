import * as T from './three.module.js'

// A short plume tied to the exhaust in body space. Reuse the already compiled
// additive sprite shader. No permanent point light, new target or bloom pass.
export function makeFlash(scene,glow,gpu){
 const rig=new T.Group(),p=new T.Vector3(),axis=new T.Vector3()
 const embers=[0xe1ecff,0xffedb5,0xffcf72,0xff963a,0xff6611,0xff5515,0xff7118]
 const sparks=[]
 const flash={p,axis,energy:0,extent:0,age:1,fire,clear,update}
 if(gpu){
  for(const col of embers)sparks.push(glow(rig,0,0,0,.2,.2,col,1))
  sparks.push(glow(rig,0,0,0,1.22,1.1,0xff6712,1))
  scene.add(rig)
 }
 let power=0
 function clear(){rig.visible=false;flash.energy=0;flash.age=1}
 function fire(level){power=level;flash.age=0}
 function update(dt,body,car){
  if(flash.age>=.16){
   if(flash.energy>0)clear()
   return
  }
  const u=flash.age/.16
  flash.age+=dt
  const intensity=flash.energy=power*(1-u)**1.35*(.93+.18*Math.cos(17*u))
  const length=flash.extent=power*(.32+.45*Math.sin(3.14*Math.min(1,.17+u)))
  p.copy(body.userData.outlet).multiply(body.scale).applyEuler(body.rotation).add(body.position).applyEuler(car.rotation).add(car.position)
  axis.set(0,0,1).applyEuler(body.rotation).applyEuler(car.rotation)
  if(!gpu)return
  rig.visible=true
  for(let i=0;i<7;i++){
   const k=i/6,s=sparks[i]
   s.position.copy(p).addScaledVector(axis,k*length)
   const wiggle=k*.025*Math.sin(i*2.35+u*27)
   s.position.x+=axis.z*wiggle;s.position.z-=axis.x*wiggle
   s.position.y+=k*(.018*Math.cos(i*1.8-17*u)+.056*u)
   const r=(.196+.108*Math.sin(k*3.1)-.085*k)*(.75+.25*intensity)
   s.scale.set(r,r*.85,1);s.material.opacity=intensity*(3.25-k*2.35)
  }
  const halo=sparks[7]
  halo.position.copy(p).addScaledVector(axis,.2);halo.material.opacity=.6*intensity
  rig.updateMatrixWorld(true)
 }
 clear()
 return flash
}
