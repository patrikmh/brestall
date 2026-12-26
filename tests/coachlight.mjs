import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {coachLight,preparePanes} from '../dist/coachlight.js'
import {glazing} from '../dist/lacquer.js'

// As in the game, pane vertices use body coordinates after calibration.
// Tapered rear screen, a wider windscreen and an almost edge-on side pane.
const body=new T.Group(),glass=new T.MeshStandardMaterial({transparent:true})
body.userData.model=1201
glazing(glass,{body,climate:{}})
function pane(w,z,side=false){
 const g=new T.PlaneGeometry(w,1)
 if(side)g.rotateY(Math.PI/2).translate(.82,1,0)
 else g.translate(0,1,z)
 const o=new T.Mesh(g,glass)
 body.add(o)
 return o
}
const rear=pane(1.5,1),front=pane(1.62,-1),side=pane(1.8,0,true)
const pos=rear.geometry.attributes.position
for(let i=0;i<pos.count;i++)if(pos.getY(i)>1)pos.setX(i,pos.getX(i)*.8)
body.updateMatrixWorld()
preparePanes(body,glass,1201,false)
assert.ok(!rear.userData.window)
const shader={...T.ShaderLib.standard,uniforms:{}}
glass.onBeforeCompile(shader)
const u=shader.uniforms
assert.deepEqual(u.frontBounds.value.map(n=>+n.toFixed(3)),[.5,1.5,.81,.81])
assert.deepEqual(u.rearBounds.value.map(n=>+n.toFixed(3)),[.5,1.5,.75,.6])
assert.deepEqual(u.wireGrid.value,[.5,1,0,0])
assert.deepEqual(u.wipeFit.value,[1,0,12,0])

const windows=preparePanes(body,glass,1201)
assert.ok(windows.every(p=>p.o.userData.window))
assert.equal(windows.find(p=>p.o===side).side,true)
assert.equal(windows.find(p=>p.o===front).lines,0)
assert.equal(windows.find(p=>p.o===rear).lines,12)
const width=80,n=width*width,depth=new Float32Array(n),rgba=new Uint32Array(n)
const cam=new T.PerspectiveCamera(54,1,.05,30)
const finish=coachLight(),mid=40*width+39
const render=(background,z=4)=>{
 cam.position.set(0,1,z);cam.lookAt(0,1,0);cam.updateMatrixWorld()
 rgba.fill(background);depth.fill(0)
 // A wiper in front of the glass, a head restraint between the panes.
 depth[mid+1]=.5;depth[mid+2]=.25
 finish.begin(cam,{rgba,depth},width,width,80,.2)
 finish.drawWindows(windows,rgba)
 assert.equal(rgba[mid+1],background)
 assert.equal(rgba[0],background)
 assert.ok(Math.abs(depth[mid]-1/3)<1e-6&&Math.abs(depth[mid+2]-1/3)<1e-6)
 assert.equal(windows[0].o,z>0?front:rear)
 return [rgba[mid]&255,rgba[mid+2]&255]
}
const black=render(0xff000000),white=render(0xffffffff)
assert.ok(white[0]>black[0]&&white[0]<255,'transmission through both panes')
assert.ok(white[1]-black[1]>white[0]-black[0],'seat behind only one pane')
render(0xff363524,-4)
console.log('PASS screen taper, wiper and heater fit, window ordering, cabin depth and glass transmission')
