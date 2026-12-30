import assert from 'node:assert/strict'
import * as T from '../dist/three.module.js'
import {mergeGeometries,mergeVertices} from '../dist/geometry.js'
import {createCrash} from '../dist/crash.js'
import {createDamage,keepMirrors,looseLenses,refine} from '../dist/damage.js'

const body=new T.Group(),trim=new T.MeshStandardMaterial(),glass=new T.MeshStandardMaterial()
const box=(x,y,z,w,h,d)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
function batch(objects){
 const parts=objects.map(o=>o.geometry.index?o.geometry.toNonIndexed():o.geometry)
 const mesh=new T.Mesh(mergeGeometries(parts),trim)
 keepMirrors(mesh,objects,parts)
 return mesh
}
// One material used twice for the mirrors and for trim right inside them.
// Simulate fuse followed by batchSolids, then refine the shared triangles.
function pod(side){
 const mesh=new T.Mesh(box(side,1,-.5,.20,.12,.16),trim)
 mesh.userData.mirrorSide=side
 return mesh
}
const strip=new T.Mesh(box(.91,1,-.5,.03,.10,.15),trim)
const both=batch([strip,batch([pod(-1),strip,pod(1)])])
body.add(both)
const lights=new T.Mesh(mergeGeometries([-1,1].flatMap(s=>[-1,1].map(end=>
 box(s*.65,.69,end*2.15,.32,.17,.09)))),glass)
body.add(lights,new T.Mesh(box(0,.71,2.15,1.56,.04,.03),glass))
const damage=createDamage({fits:m=>({cell:.08,lens:m.material===glass})})
damage.prepare(body)
const pods=damage.mirrors(body)
assert.equal(pods.length,2)
const size={w:.86,nose:2.2,tail:2.2,l:2.2,mid:0,turn:1.75,offset:0,mass:1460}
function graze(side,kind='post',speed=10,yaw=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),x=side,z=-.62
 const car={x:0,z:0,yaw,vx:-speed*s,vz:-speed*c,omega:0}
 const crash=createCrash({nearby:()=>[[x*c+z*s,z*c-x*s,.07,.07,kind,yaw]]})
 const before={...car},hits=crash.touch(car,size,pods)
 assert.deepEqual(car,before,'clipping a mirror should not kick the car')
 return hits.map(h=>h.mirror)
}
assert.deepEqual(graze(1,'kerb'),[])
assert.deepEqual(graze(1,'hedge',36),[])
assert.deepEqual(graze(1,'post',2),[])
assert.deepEqual(graze(1),[1])
assert.deepEqual(graze(-1,'post',12,1.3),[-1])
const detach=()=>damage.tear(body,q=>q.mirrorSide===1)
const mirror=detach()
assert.ok(mirror.box.min.x>.89&&mirror.box.max.x>1.09)
assert.equal(mirror.meshes[0].geometry.index.count,refine(pod(1).geometry.toNonIndexed(),.08).index.count)
assert.equal(detach(),null)
assert.deepEqual(graze(1),[])
assert.deepEqual(graze(-1),[-1])
assert.ok(damage.survey(body).parts[0].pieces.filter(q=>!q.mirrorSide).every(q=>!q.gone))
damage.repair(body)
assert.deepEqual(graze(1),[1])

const hit={u:.65,v:-2.2,nu:0,nv:1,low:0,top:2,wide:.25,force:13}
function collision(patch={}){
 const h={...hit,...patch},field=damage.dent(body,h,size,true)
 while(damage.work(5)){}
 return looseLenses(damage.lamps(body),h,field)
}
assert.equal(collision({force:5}).size,0)
assert.ok(damage.lamps(body).some(l=>l.broken),'first blow cracks a lamp')
assert.equal(collision({top:.36}).size,0)
assert.equal(collision({made:'snow'}).size,0)
assert.equal(collision({u:0,wide:.1}).size,0)
const broken=collision()
assert.equal(broken.size,1)
assert.ok([...broken][0].x>0&&[...broken][0].z<0)
const tear=()=>damage.tear(body,q=>broken.has(q.lamp),true)
const piece=tear()
assert.equal(piece.meshes.length,1)
assert.ok(piece.box.min.x>0&&piece.box.max.z<0)
const shift=piece.meshes[0].geometry.attributes.shift
for(let i=0;i<shift.count;i++)assert.equal(shift.getW(i),0)
assert.equal(tear(),null)
damage.repair(body)
assert.ok(damage.lamps(body).every(l=>!l.broken))
const rear=collision({u:0,v:2.2,nv:-1,wide:1.72})
assert.equal(rear.size,2,'a wall across the tail can touch both sides')
assert.ok([...rear].every(l=>l.z>0&&!l.shared))
assert.equal(damage.tear(body,q=>rear.has(q.lamp),true).meshes.length,1,'continuous centre bar stays')
damage.repair(body)
assert.equal(collision().size,1)
assert.ok(tear())
// The world packs identical vertices together once everything is built. The
// mirrors have to be found after that too, or the game stops while driving.
{
 const {prepareWorld}=await import('../dist/visibility.js')
 const root=new T.Group(),plain=()=>new T.Mesh(box(0,.5,0,1.4,.6,3).toNonIndexed(),trim),many=Array.from({length:20},plain)
 const packed=batch([...many,pod(-1),pod(1)]),before=packed.geometry.attributes.position.count
 root.add(packed);const scene=new T.Scene();scene.add(root)
 prepareWorld(scene,[],new T.Group(),new T.Group(),true)
 assert.ok(packed.geometry.attributes.position.count<before,'nothing was packed')
 const own=createDamage({fits:()=>({cell:.2})});own.prepare(root)
 assert.deepEqual(own.mirrors(root).map(m=>m.side).sort(),[-1,1])
 for(const m of own.mirrors(root))assert.ok(m.u*m.side>.8,'the wrong part is a mirror')
}
// Trim comes off where the blow landed, and the bonnet is found by itself.
{
 const {looseTrim,bonnetOf,dentField}=await import('../dist/damage.js')
 const shell=new T.Group(),add=(...b)=>{
  // Pressed parts hang together at the corners, so weld the faces of the box.
  const g=box(...b);g.deleteAttribute('normal');g.deleteAttribute('uv');const w=mergeVertices(g);w.computeVertexNormals();shell.add(new T.Mesh(w,trim))
 }
 add(0,.85,-1.45,1.55,.12,1.4);add(.86,.5,.3,.03,.05,1);add(-.86,.5,.3,.03,.05,1);add(0,.6,-2.19,.52,.11,.02);add(0,1.12,0,1.5,.5,.03)
 const own=createDamage({fits:m=>({cell:.2,painted:m===shell.children[0]})});own.prepare(shell);const parts=own.survey(shell).parts
 const at=h=>{const f={low:0,top:2,made:'metal',wide:1.5,...h};return looseTrim(parts,f,dentField(f,size),size,3)}
 const side=at({u:.86,v:.3,nu:-1,nv:0,force:11}),nose=at({u:0,v:-2.2,nu:0,nv:1,force:11})
 assert.equal(side.length,1);assert.ok(side[0].q.x0>.8);assert.equal(nose.length,1);assert.ok(nose[0].q.z1<-2.1)
 assert.equal(at({u:.86,v:.3,nu:-1,nv:0,force:3}).length,0);assert.equal(at({u:0,v:-2.2,nu:0,nv:1,force:20,made:'snow'}).length,0)
 const {lid,inside}=bonnetOf(parts,size);assert.ok(lid.z1<-.7&&inside(lid)&&!inside(side[0].q))
}
console.log('PASS batched mirror housings, isolated grazes, broken lenses, height, side and repairs')
