import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {makeLampRig,filament} from '../dist/lamps.js'
import {badgeGeometry} from '../dist/badges.js'
import {variants} from '../dist/coachwork.js'
import {models,classicSpecs} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b)
for(const hz of [15,30,60,120]){
 let v=0
 for(let j=0;j<hz/15;j++)v=filament(v,1,1/hz)
 near(v,1-Math.exp(-1/15/.026))
 const lit=v
 for(let j=0;j<hz/15;j++)v=filament(v,0,1/hz)
 near(v,lit*Math.exp(-1/15/.056))
 assert.ok(filament(-1,1,1/hz)>0)
}
const rig=makeLampRig(),u=rig.uniforms,bulbs=u.rearBulbs.value
const m=()=>new T.MeshStandardMaterial()
const pair=(x,y,z)=>[-1,1].map(s=>{
 const t=new T.Sprite();t.position.set(s*x,y,z);return t
})
const car=new T.Group(),body=new T.Group()
car.add(body);body.rotation.set(.052,0,-.071);body.position.y=.12
const yaw=.84,cs=Math.cos(yaw),sn=Math.sin(yaw)
car.position.set(44,0,-57);car.rotation.y=yaw
const cam=new T.Vector3(0,1.64,6).applyEuler(car.rotation).add(car.position)
const bus={stopLamp:{},reverseLamp:{},signalSide:{}}
const r={bus,red:m(),brakeChamber:m(),backChamber:m(),head:new T.Vector3(.58,.65,-2.16),
 stops:pair(.49,.715,2.3),backs:pair(.68,.73,2.32),turns:pair(.78,.79,2.35)}
const tails=pair(.62,.65,2.33),all=[...tails,...r.stops,...r.backs,...r.turns]
body.add(...all)
const coat=new T.Vector4(.25,.36,0,0)
const step=(dt,br,rv,flash,gpu=true,eye=cam)=>rig.update(body,tails,44,-57,sn,cs,eye,dt,br,rv,flash,gpu)
for(const model of models){
 const spec=variants[model]||classicSpecs[model]||nineties[model]
 body.userData={model,spec,rear:r,residue:{value:coat}}
 body.scale.x=variants[model]?spec.width/1.825:1
 rig.reset();step(0,false,false,0)
 for(const [i,t] of all.entries()){
  assert.ok(bulbs[i].distanceTo(t.getWorldPosition(new T.Vector3()))<1e-8)
  assert.equal(t.visible,i<2)
 }
 near(u.carFoot.value.y+u.carFoot.value.z,spec.length)
 near(u.carFoot.value.y,spec.nose)
 near(u.carFoot.value.x,spec.width/2)
 near(u.lampFront.value.x,r.head.x*body.scale.x)
 near(u.indicatorRGB.value.y,model===544?.046:.251)
 step(.032,true,false,-1)
 assert.ok(bus.stopLamp.value>0&&bus.stopLamp.value<1)
 assert.equal(bus.stopLamp.value,coat.z);assert.equal(coat.z,u.br.value)
 assert.deepEqual(coat.toArray().slice(0,2),[.25,.36])
 assert.ok(r.turns[0].visible&&!r.turns[1].visible)
 step(.04,false,true,1)
 assert.ok(!r.turns[0].visible&&r.turns[1].visible)
 assert.ok(coat.z>0&&coat.w>0);assert.equal(coat.w,bus.reverseLamp.value)
 step(.55,false,true,0)
 assert.equal(coat.w,1);assert.equal(coat.z,0);assert.equal(bus.signalSide.value,0)
 const front=car.position.clone().multiplyScalar(2).sub(cam)
 step(.04,false,true,0,true,front)
 assert.ok(all.every(t=>!t.visible),'no sprites through the body')
 step(.001,true,false,-1,false)
 assert.deepEqual([u.br.value,u.rv.value,u.flash.value],[1,0,-1])
 if([144,145,244,850,855,940].includes(model))near(r.red.emissiveIntensity,1.06)
 else assert.ok(r.red.emissiveIntensity>5)
 assert.ok(r.brakeChamber.emissiveIntensity>7)
 assert.equal(u.rearBulbs.value,bulbs)
}
const badge=badgeGeometry('740 GLE',.246,.035)
assert.ok(badge.attributes.position.array.every(Number.isFinite))
console.log('PASS 11 car footprints, transformed lamp positions, halos, GL/CPU switches and filament timing')
