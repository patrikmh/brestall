import {classicSpecs} from "../dist/classics.js"
import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {casterMesh} from '../dist/occlusion.js'
import {sidewallBand,winterTyre} from '../dist/tyres.js'
import {variants,waistDrop} from '../dist/coachwork.js'
import {glazing,lacquer} from '../dist/lacquer.js'
import {wheelPatina} from '../dist/coachfinish.js'

// Generated car parts: finite numbers, real dimensions and a fixed budget.
const triangles=g=>(g.index?.count??g.attributes.position.count)/3
const budget=[9000,6200,2600]
budget.forEach((limit,level)=>{
 const tyre=winterTyre(level),{position,normal}=tyre.attributes
 for(const {array} of [position,normal])assert(array.every(Number.isFinite),`tyre ${level} has a broken vertex`)
 for(let i=0;i<normal.count;i++){
  const length=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))
  assert(Math.abs(length-1)<.02,`tyre ${level} normal ${i} is ${length}`)
 }
 let radius=0,width=0
 for(let i=0;i<position.count;i++){
  radius=Math.max(radius,Math.hypot(position.getY(i),position.getZ(i)))
  width=Math.max(width,Math.abs(position.getX(i)))
 }
 assert(radius>.315&&radius<.331,`tyre ${level} radius ${radius}`)
 assert(width>.1&&width<.114,`tyre ${level} half width ${width}`)
 assert(triangles(tyre)<limit,`tyre ${level} uses ${triangles(tyre)} triangles`)
})
assert(sidewallBand().attributes.position.array.every(Number.isFinite))

// Both finishes must track the calibrated shell and the live brake/reverse
// channels. Parked cars use their own dimensions, without a Volvo waist drop.
function shaderFor(material){
 const {vertexShader,fragmentShader}=T.ShaderLib.standard
 const shader={vertexShader,fragmentShader,uniforms:{}}
 material.onBeforeCompile(shader)
 return shader
}
for(const id of Object.keys(variants)){
 const old=Number(id)<500,wagon=id.endsWith('5')
 const body=new T.Group()
 body.userData.residue={value:new T.Vector4()}
 for(const finish of [glazing,lacquer]){
  const {uniforms}=shaderFor(finish(new T.MeshPhysicalMaterial(),{body,old,wagon,climate:{}}))
  assert.equal(uniforms.panelDrop.value,waistDrop(old,wagon))
  assert.equal(uniforms.residue,body.userData.residue)
  const parked=finish(new T.MeshPhysicalMaterial(),{parked:1.35,climate:{}})
  assert.equal(shaderFor(parked).uniforms.panelDrop.value,0)
 }
}
const wheelMaterial=new T.MeshStandardMaterial()
wheelPatina(wheelMaterial,{value:.25},null,.316,{value:1})
// "packed" is a reserved layout qualifier on GLSL ES compilers.
assert.doesNotMatch(shaderFor(wheelMaterial).fragmentShader,/\bfloat\s+packed\b/)

// The shadow proxy keeps large panels and drops glass and thin trim.
const body=new T.Group,panel=new T.Mesh(new T.BoxGeometry(1.6,.5,4),new T.MeshStandardMaterial)
const glass=new T.Mesh(new T.BoxGeometry(1,.4,1),new T.MeshStandardMaterial({transparent:true}))
const strip=new T.Mesh(new T.BoxGeometry(.01,.01,.1),new T.MeshStandardMaterial)
glass.position.y=2;strip.position.y=3;body.add(panel,glass,strip)
const caster=casterMesh(body,[glass]),geometry=caster.geometry??caster
geometry.computeBoundingBox()
assert(geometry.boundingBox.max.y<1&&geometry.boundingBox.max.z>1.9,'shadow proxy has the wrong parts')
console.log('PASS car parts',budget.map((_,i)=>triangles(winterTyre(i))))

// Paint exists before the lamp housings are fitted. The shader must read
// their final positions when it compiles and skip later-model body offsets.
for(const [id,classic] of Object.entries(classicSpecs)){
 const shell=new T.Group()
 shell.userData.classic=classic
 const options={body:shell,old:true,wagon:id==='145',climate:{}}
 const enamel=lacquer(new T.MeshPhysicalMaterial(),options)
 shell.userData.plateY=.602
 shell.userData.classicLights={rear:[.73,.65,2.24],reverse:[.71,.7,2.26]}
 const paint=shaderFor(enamel).uniforms,glazed=shaderFor(glazing(new T.MeshPhysicalMaterial(),options)).uniforms
 assert.equal(paint.panelDrop.value,0)
 assert.equal(paint.axle.value,classic.base/2)
 assert.equal(paint.plateDatum.value[0],.602)
 assert.deepEqual(paint.rearOptics.value,[.73,.65,.71,.7])
 assert.deepEqual(glazed.glassFeatures.value,[id==='544'?0:1,0])
}
