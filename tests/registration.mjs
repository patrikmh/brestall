import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {classicSpecs,models} from '../dist/classics.js'
import {nineties} from '../dist/nineties.js'
import {finishRegistration} from '../dist/registration.js'

// Positions on the uncalibrated shells. The PV has a pair of tall windows
// beside its number while the others have two downlights above it.
const fixtures={
 544:[.283,.012],144:[.146,.07],145:[.146,.07],244:[.125,.084],
 245:[.125,.078],744:[.125,.071],745:[.125,.084],850:[.166,.074],
 855:[.166,.074],940:[.146,.072],945:[.146,.072]
}
function canvas(w,h,draw){
 const commands=[]
 const c=new Proxy({},{get:(target,key)=>(...args)=>{
  assert(args.every(x=>typeof x!=='number'||Number.isFinite(x)),key)
  commands.push([key,...args])
  return {addColorStop(){}}
 }})
 draw(c,w,h)
 return new T.CanvasTexture({width:w,height:h,commands})
}
for(const model of models)for(const gpu of [false,true]){
 const body=new T.Group(),classic=classicSpecs[model]||nineties[model],width=classic?.48:.516
 body.userData.classic=classic
 const oldMap=new T.Texture(),mat=new T.MeshStandardMaterial({map:oldMap,emissiveMap:oldMap})
 const rear=new T.Mesh(new T.PlaneGeometry(width,.11),mat)
 const front=new T.Mesh(new T.PlaneGeometry(width,.11),classic?mat:mat.clone())
 const [dx,dy]=fixtures[model]
 rear.position.set(0,.6,2.3);front.position.set(0,.4,-2.3)
 body.add(rear,front)
 const lamps=[-1,1].map(s=>{
  const lamp=new T.Mesh(new T.BoxGeometry(.06,.005,.01),new T.MeshStandardMaterial())
  lamp.position.set(s*dx,.6+dy,2.322);body.add(lamp);return lamp
 })
 const day={value:0},night={value:1}
 finishRegistration({body,model,canvas,day,night,gpu})
 assert.deepEqual(body.userData.plateLight,[dx,dy])
 assert.notEqual(front.material,rear.material)
 assert.equal(front.material.emissiveIntensity,0)
 assert.notEqual(front.material.map,rear.material.map)
 const calls=rear.material.map.image.commands
 assert(calls.filter(([op])=>op==='lineTo').length>100)
 assert(calls.some(([op])=>op==='fillText'))
 assert(!front.material.map.image.commands.some(([op])=>op==='fillText'))
 assert.equal(calls.filter(([op])=>op==='createRadialGradient').length,gpu?0:2)
 if(!gpu){assert.equal(body.children.length,4);continue}
 const shader={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
 rear.material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.numberDay,day)
 assert.equal(shader.uniforms.numberNight,night)
 assert.deepEqual(shader.uniforms.numberLamp.value,[dx/width,+(model===544)])
 assert(!shader.fragmentShader.includes('#include <emissivemap_fragment>'))
 assert(shader.fragmentShader.includes('totalEmissiveRadiance=diffuseColor.rgb'))
 assert(lamps.every(l=>l.material.isMeshBasicMaterial&&l.material.color.r>1))
 assert.equal(lamps[0].material,lamps[1].material)
 assert.equal(body.children.length,6)
 for(const strip of body.children.slice(4)){
  const g=strip.geometry
  const {position,normal}=g.attributes
  assert(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  g.computeBoundingBox()
  assert(g.boundingBox.min.z>2&&g.boundingBox.max.z<2.58)
  assert(g.boundingBox.min.y>.39&&g.boundingBox.max.y<.605)
  assert(position.count<=3*310)
 }
}
console.log('PASS 11 registration panels, period lettering, plate lamps and bumper frost on WebGL and fallback')
