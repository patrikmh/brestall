import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {staticScenery} from '../dist/visibility.js'
import {createFilm} from '../dist/film.js'
import {wheelTracks} from '../dist/tracks.js'
import {composite} from '../dist/terrain-pool.js'
import {bankShapes} from '../dist/reserve.js'

// Four bilinear lookups instead of nine, including the fractional texel
// offsets of odd-sized render targets and clamp-to-edge at the borders.
for(const count of [2,3,7,131,256,713])for(const out of [2*count,2*count+1]){
 const src=Array.from({length:count},(_,i)=>Math.sin(i*3+.4)**2)
 const pixel=i=>src[Math.min(count-1,Math.max(0,i))]
 const sample=x=>{const i=Math.floor(x);return pixel(i)+(pixel(i+1)-pixel(i))*(x-i)}
 for(let i=0;i<out;i++){
  const p=(i+.5)*count/out-.5,f=p-Math.floor(p),b=1+2*f,a=4-b
  const whole=(sample(p-1)+2*sample(p)+sample(p+1))*.25
  const paired=(a*sample(p-f-(1-f)/a)+b*sample(p+1-f+f/b))*.25
  assert(Math.abs(whole-paired)<1e-12)
 }
}
for(const coarse of [false,true]){
 let calls=0,unbinds=0,target=null
 const R={capabilities:{maxSamples:4},extensions:{has:()=>true},autoClear:true,
  setRenderTarget(t){target=t;if(!t)unbinds++;calls++},
  getDrawingBufferSize:s=>s.set(811,437),render(){calls++},clear(){calls++},
  getClearAlpha:()=>1,getClearColor(){},setClearColor(){}}
 const f=createFilm({R,coarse,rig:{U:{}},climate:{}})
 f.resize();f.develop()
 assert.equal(unbinds,1);assert.equal(target,null)
 assert.equal(f.movie.samples,coarse?2:4)
 const tracks=wheelTracks(R,coarse)
 tracks.update(10,11)
 const before=calls
 tracks.update(10,11);assert.equal(calls,before)
 tracks.add(0,10,11,10.03,11.02,.18,.9,.2,1,1,.1)
 tracks.update(10,11);assert(calls>before)
}
const root=new T.Group(),cube=new T.BoxGeometry(),m=new T.MeshBasicMaterial()
for(let i=0;i<300;i++){
 const a=new T.Mesh(cube,m)
 a.position.set(Math.sin(i*.27)*i,.6,Math.cos(i*.27)*i)
 a.scale.set(.4+i%5,1,1)
 root.add(a)
}
const query=staticScenery(root),cam=new T.PerspectiveCamera(54,1.3,.16,220)
for(let i=0;i<40;i++){
 cam.position.set(i-12,3,8);cam.rotation.y=i*.16;cam.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const got=new Set()
 query(frustum,o=>got.add(o.id))
 assert.deepEqual(got,new Set(root.children.filter(o=>frustum.intersectsObject(o)).map(o=>o.id)))
}
const {banks,ice,stone}=bankShapes(T)
for(const geo of [ice,stone,...banks]){
 geo.computeBoundingBox()
 assert.equal(geo.boundingBox.min.y,0)
 assert(geo.boundingBox.max.y>0)
}
for(const n of [2,3]){
 const w=17,h=31,target=new Uint32Array(w*h),colour=target.map((_,i)=>1000+i),depth=target.map((_,i)=>+(i%7===0))
 const strips=Array.from({length:n},(_,k)=>new Uint32Array(w*Math.ceil(h/n)).map((_,i)=>i%w+w*(k+Math.floor(i/w)*n)))
 composite(target,depth,colour,strips,w,h)
 assert(target.every((v,i)=>v===(depth[i]?colour[i]:i)))
}
console.log('PASS bloom weights, target chain, tyre updates, scenery, snowbanks and strips')
