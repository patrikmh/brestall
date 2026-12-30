import * as T from './three.module.js'

// Fusing the stamped panels and cart parts leaves identical records in the
// triangle streams. Reuse an index only on bitwise agreement in every channel.
// Hard edges, UV seams, colours and primitive order must survive unchanged.
// Gives back where a position in the old stream has gone, for whoever keeps
// spans of vertices on the mesh.
function indexExact(g){
 const attrs=Object.values(g.attributes),p=g.attributes.position
 if(g.index||!p||p.count<540||g.groups.length||g.isInstancedBufferGeometry||
    attrs.some(a=>a.isInterleavedBufferAttribute||a.count!==p.count||a.usage!==T.StaticDrawUsage||!(a.array instanceof Float32Array)))return
 const n=p.count,channels=attrs.map(a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length))
 let size=1
 while(size<n*1.6)size*=2
 const table=new Int32Array(size),indices=new Uint32Array(n),coords=channels[0]
 let count=0
 for(let i=0;i<n;i++){
  const j=i*attrs[0].itemSize
  let key=Math.imul(coords[j],73856093)^Math.imul(coords[j+1],19349663)^Math.imul(coords[j+2],83492791)
  key=Math.imul(key^(key>>>16),0x7feb352d)
  let slot=(key^(key>>>15))&(size-1)
  probe:while(table[slot]){
   const match=table[slot]-1
   for(let a=0;a<attrs.length;a++){
    const c=channels[a],k=attrs[a].itemSize
    for(let b=0;b<k;b++)if(c[i*k+b]!==c[match*k+b]){
     slot=(slot+1)&(size-1);continue probe
    }
   }
   break
  }
  if(table[slot]){indices[i]=indices[table[slot]-1];continue}
  table[slot]=i+1
  indices[i]=count++
 }
 if(count>n*.88)return
 for(const [name,a] of Object.entries(g.attributes)){
  const k=a.itemSize,packed=new Float32Array(count*k)
  for(let i=0,next=0;i<n;i++)if(indices[i]===next){
   for(let j=0;j<k;j++)packed[next*k+j]=a.array[i*k+j]
   next++
  }
  g.setAttribute(name,new T.BufferAttribute(packed,k,a.normalized))
 }
 g.setIndex(new T.BufferAttribute(count<65535?new Uint16Array(indices):indices,1))
 const before=new Uint32Array(n+1);for(let i=0,next=0;i<n;i++){if(indices[i]===next)next++;before[i+1]=next}
 return i=>before[i]
}

// The only changing transforms belong to the selected car, the lights
// and sky. Flexing banners and particles change vertex data directly.
export function prepareWorld(scene,cars,sky,beamTarget,webgl){
 const seen=new Set(),moving=new Set([sky,beamTarget]),lights=[]
 for(const root of scene.children)if(root.isLight){moving.add(root);lights.push(root)}
 for(const c of cars){
  moving.add(c.car);moving.add(c.body);moving.add(c.body.userData.rs)
  for(const w of c.wheels){moving.add(w.pivot);moving.add(w.wheel)}
 }
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!moving.has(o))o.matrixAutoUpdate=false
  const g=o.geometry
  if(!webgl||!o.isMesh||!g||seen.has(g))return
  seen.add(g);const moved=indexExact(g),spans=o.userData.mirrorRanges
  // The mirrors are told apart by their vertices, see keepMirrors.
  if(moved&&spans)o.userData.mirrorRanges=spans.map(([a,b,side])=>[moved(a),moved(b),side]).filter(([a,b])=>b>a)
 })
 // Environment captures still use a normal traversal. During driving
 // the other three cars and thousands of parked objects remain untouched.
 return function update(car){
  car.updateMatrixWorld()
  sky.updateMatrixWorld()
  for(const l of lights)l.updateMatrixWorld()
  if(webgl)beamTarget.updateMatrixWorld()
 }
}

// CPU fallback only. Nothing in this separate scenery root moves. Compute
// exact world bounds once and reject whole blocks before projecting objects.
// Moving vehicles, people and lights are deliberately outside this index.
export function staticScenery(root){
 root.updateMatrixWorld(true)
 const cells=new Map()
 root.traverseVisible(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const g=o.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  const ball=g.boundingSphere.clone().applyMatrix4(o.matrixWorld)
  const key=Math.floor(ball.center.x/24)*65536+Math.floor(ball.center.z/24)
  let cell=cells.get(key)
  if(!cell){
   cell={bounds:new T.Box3(),items:[]}
   cells.set(key,cell)
  }
  const r=ball.radius,c=ball.center
  cell.bounds.expandByPoint(new T.Vector3(c.x-r,c.y-r,c.z-r))
  cell.bounds.expandByPoint(new T.Vector3(c.x+r,c.y+r,c.z+r))
  cell.items.push({o,ball})
 })
 const chunks=[...cells.values()]
 return (frustum,draw)=>{
  for(let i=0;i<chunks.length;i++){
   const {bounds,items}=chunks[i]
   if(!frustum.intersectsBox(bounds))continue
   for(let j=0;j<items.length;j++){
    const {o,ball}=items[j]
    if(frustum.intersectsSphere(ball))draw(o,o.matrixWorld)
   }
  }
 }
}
