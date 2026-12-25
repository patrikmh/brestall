import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from '../dist/three.module.js'
import {makeFlash} from '../dist/afterfire.js'
import {makePowder} from '../dist/powder.js'
import {landing} from '../dist/grains.js'

// Crumbs from the tyres are drawn from a formula. Compare it with a simulation
// in small steps, over flat ground and over the edge of a bank.
const grounds={flat:()=>.04,bank:(x,z)=>.05+.5/(1+Math.exp(-(x*.8+z*.3)*3))}
let furthest=0,latest=0,count=0
for(const [name,ground] of Object.entries(grounds))for(const storm of [0,1])for(let i=0;i<120;i++){
 const own=i*.618034%1,vx=(i%7-3)*1.3,vy=.5+(i%11)*.55,vz=(i%5-2)*2.1,y=ground(0,0)+.09+(i%3)*.05
 const got={...landing(0,y,0,vx,vy,vz,own,storm,ground)}
 const k=.34+1.6*(1-own),dt=.0005;let p=[0,y,0],v=[vx,vy,vz],t=0
 while(t<6){
  v[0]+=(.74+storm*3.23-v[0])*k*dt;v[2]+=(-storm-v[2])*k*dt;v[1]-=(9.81+.27*v[1])*dt
  for(let j=0;j<3;j++)p[j]+=v[j]*dt
  t+=dt
  if(v[1]<0&&p[1]<=ground(p[0],p[2])+.012)break
 }
 const miss=Math.hypot(got.x-p[0],got.z-p[2])
 furthest=Math.max(furthest,name==='flat'?miss:0);latest=Math.max(latest,name==='flat'?Math.abs(got.time-t):0);count++
 assert.ok(miss<(name==='flat'?.03:.45),`crumb ${i} over ${name} ground lands ${miss.toFixed(2)} m off`)
 assert.ok(Math.abs(got.y-ground(got.x,got.z)-.012)<1e-9,'a crumb rests on the snow')
}

// smoothstep is undefined when the first edge is the larger one. Some phones
// then draw black or nothing at all.
const number=/^-?\d*\.?\d+\.?$|^-?\d+\.$/
let steps=0
for(const file of fs.readdirSync(new URL('../dist/',import.meta.url)).filter(f=>f.endsWith('.js')&&!f.startsWith('three'))){
 const text=fs.readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
 for(let i=text.indexOf('smoothstep(');i>=0;i=text.indexOf('smoothstep(',i+1)){
  const parts=[''];let depth=0
  for(let j=i+11;j<text.length;j++){
   const c=text[j];if('([{'.includes(c))depth++
   if(')]}'.includes(c)&&depth--===0)break
   if(c===','&&!depth)parts.push('');else parts[parts.length-1]+=c
  }
  if(parts.length!==3||!number.test(parts[0].trim())||!number.test(parts[1].trim()))continue
  steps++;assert.ok(+parts[0]<+parts[1],`${file}: smoothstep(${parts[0]},${parts[1]},…) has its edges the wrong way round`)
 }
}
assert.ok(steps>300)
console.log(`PASS ${count} crumbs land within ${(furthest*100).toFixed(1)} cm and ${(latest*1000).toFixed(0)} ms of a simulation, ${steps} shader steps in order`)

// The game skips the full scene traversal while driving. The halo has to
// follow the exhaust on every frame of a burst even with the scene frozen.
{
 const scene=new T.Scene(),car=new T.Group(),body=new T.Group(),halo=new T.Sprite()
 scene.matrixWorldAutoUpdate=false
 scene.add(car);car.add(body);body.userData.outlet=new T.Vector3(-.72,.24,2.4)
 const flash=makeFlash(scene,parent=>{parent.add(halo);return halo},()=>{})
 flash.fire(1)
 for(const x of [45,46]){
  car.position.set(x,0,9);flash.update(1/30,body,car);car.updateMatrixWorld()
  assert(halo.visible&&halo.position.x>40)
  assert(new T.Vector3().setFromMatrixPosition(halo.matrixWorld).equals(halo.position),'Exhaust halo left behind')
 }
}

// Mirroring a powder sprite reverses its winding. Keep both orientations in
// one draw so the left and right tyres can each throw a visible jet.
{
 const scene=new T.Scene(),R={setRenderTarget(){},getClearAlpha(){return 1},setClearAlpha(){},clear(){}}
 makePowder({R,air:{scene},coarse:true,loader:{load(){}}})
 const material=scene.children[0].material
 assert.equal(material.side,T.DoubleSide,'Mirrored powder would be culled')
 assert.equal(material.forceSinglePass,true)
}
console.log('PASS exhaust halo follows the car and mirrored powder renders in one pass')
