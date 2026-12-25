import * as T from './three.module.js'

// Petrol that burns behind the exhaust pipe for a moment. The flame is made of
// the same clouds as the snow smoke, see powder.js, with a glow around it. For
// the processor renderer only the numbers are kept and the game draws them.
export function makeFlash(scene,glow,puff){
 const p=new T.Vector3(),axis=new T.Vector3(),flash={p,axis,energy:0,extent:0,age:1,fire,clear,update}
 const halo=puff&&glow(scene,0,0,0,1.5,1.3,0xff6712,1)
 let power=0,burst=false,shot=0
 function clear(){if(halo)halo.visible=false;flash.energy=0;flash.age=1;burst=false}
 function fire(level){power=level;flash.age=0;burst=true}
 // vx and vz: the speed of the car, which the flame keeps.
 function update(dt,body,car,vx=0,vz=0){
  if(flash.age>=.16){
   if(flash.energy>0)clear()
   return
  }
  const u=flash.age/.16
  flash.age+=dt
  flash.energy=power*(1-u)**1.35*(.93+.18*Math.cos(17*u))
  flash.extent=power*(.32+.45*Math.sin(3.14*Math.min(1,.17+u)))
  p.copy(body.userData.outlet).multiply(body.scale).applyEuler(body.rotation).add(body.position).applyEuler(car.rotation).add(car.position)
  axis.set(0,0,1).applyEuler(body.rotation).applyEuler(car.rotation)
  if(!puff)return
  halo.visible=true;halo.position.copy(p).addScaledVector(axis,.24);halo.material.opacity=.55*flash.energy
  // The scene skips its full transform update while driving.
  halo.updateMatrixWorld(true)
  if(!burst)return
  burst=false
  // Two tongues out of the pipe, then what is left of them rolls upwards.
  const send=(from,ahead,up,life,strength,size,kind)=>puff(false,p.x+axis.x*from,p.y-car.position.y,p.z+axis.z*from,vx+axis.x*ahead,up,vz+axis.z*ahead,life,strength,size,16+kind)
  shot++
  send(0,.6,.1,.12+.05*power,1,.60+.50*power,2+(shot&1));send(.05,2,.3,.17+.05*power,.8,.40+.40*power,3-(shot&1))
  send(.12,3.2,.5,.20,.8,.20+.20*power,shot&1);send(.3,2.6,.9,.27,.55,.24+.24*power,1-(shot&1))
 }
 clear()
 return flash
}
