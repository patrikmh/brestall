import * as T from './three.module.js'

// Partition the existing triangles, including the long faces around the rim.
// Height bounds include every possible displacement from the R8 depth map.
// Each strip is submitted as a run of adjacent visible tiles, no vertex uploads.
export function snowVisibility(ground){
 const geo=ground.geometry,p=geo.attributes.position,cols=geo.parameters.widthSegments,rows=geo.parameters.heightSegments
 const source=geo.index.array,ordered=new source.constructor(source.length)
 const cells=[],span=Math.round(cols/12)
 let next=0
 for(let j=0;j<rows;j+=span){
  const j1=Math.min(rows,j+span)
  for(let i=0;i<cols;i+=span){
   const i1=Math.min(cols,i+span),a=j*(cols+1)+i,b=j1*(cols+1)+i1
   const box=new T.Box3(new T.Vector3(p.getX(a)-.05,-.05,-p.getY(a)-.05),
    new T.Vector3(p.getX(b)+.05,.77,-p.getY(b)+.05))
   cells.push({box,start:next,count:(j1-j)*(i1-i)*6})
   for(let z=j;z<j1;z++){
    ordered.set(source.subarray(6*(z*cols+i),6*(z*cols+i1)),next)
    next+=6*(i1-i)
   }
  }
 }
 source.set(ordered)
 const material=ground.material,groups=[material],view=new T.Frustum(),vp=new T.Matrix4()
 const runs=[]
 // Keep the entire surface available for the six environment-map faces.
 function prepare(cam){
  view.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  let end=-1,n=0,run
  ground.material=groups
  for(const tile of cells){
   if(!view.intersectsBox(tile.box))continue
   if(end!==tile.start){
    run=runs[n]??={start:0,count:0,materialIndex:0}
    run.start=tile.start
    geo.groups[n++]=run
   }
   end=tile.start+tile.count
   run.count=end-run.start
  }
  geo.groups.length=n
 }
 function finish(){ground.material=material;geo.groups.length=0}
 return {prepare,finish}
}

// Fusing the stamped panels and cart parts leaves identical records in the
// triangle streams. Reuse an index only on bitwise agreement in every channel.
// Hard edges, UV seams, colours and primitive order must survive unchanged.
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
  seen.add(g);indexExact(g)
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

// Preserve primitive order in opaque merged scenery. Skip only complete,
// non-visible blocks of the existing index buffer, separately for both views.
// Small gaps are cheaper to draw than to split into additional render calls.
export function sceneryVisibility(scene,excluded){
 const chunks=[],sets=[],refs=new Map(),perspective=new T.Matrix4(),frustum=new T.Frustum()
 const point=new T.Vector3(),instance=new T.Matrix4()
 scene.traverse(o=>{if(o.geometry)refs.set(o.geometry,(refs.get(o.geometry)||0)+1)})
 for(const root of scene.children){
  if(excluded.includes(root))continue
  root.traverse(o=>{
   const g=o.geometry,m=o.material
   if(!o.isMesh||!g||!m?.isMeshStandardMaterial||m.transparent||o.isSkinnedMesh||!o.visible)return
   if(o.isInstancedMesh){
    // Depot detail props are main-camera-only. Never compact a shared
    // reflection/LOD instance set in place between the two cameras.
    if(o.layers.mask!==2||o.instanceColor||o.count<2||o.count>30)return
    if(!o.boundingSphere)o.computeBoundingSphere()
    if(!g.boundingBox)g.computeBoundingBox()
    const boxes=[]
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,instance)
     boxes.push(g.boundingBox.clone().applyMatrix4(instance.premultiply(o.matrixWorld)).expandByScalar(.04))
    }
    sets.push({o,boxes,src:o.instanceMatrix.array.slice(),mask:-1})
    return
   }
   if(refs.get(g)!==1||g.groups.length||!g.index||g.index.count<3*3600||g.isInstancedBufferGeometry)return
   const p=g.attributes.position
   if(!g.boundingBox)g.computeBoundingBox()
   if(g.boundingBox.getSize(point).length()<11)return
   const blocks=[],idx=g.index.array
   for(let start=0;start<idx.length;start+=1536){
    const end=Math.min(start+1536,idx.length),box=new T.Box3()
    for(let i=start;i<end;i++)box.expandByPoint(point.fromBufferAttribute(p,idx[i]))
    box.applyMatrix4(o.matrixWorld).expandByScalar(.065)
    blocks.push({box,start,end})
   }
   chunks.push({o,g,m,mat:[m],blocks,runs:[]})
  })
 }
 function prepare(cam){
  frustum.setFromProjectionMatrix(perspective.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  for(const entry of chunks){
   const {o,g,mat,blocks,runs}=entry
   let n=0,last=-1,run
   for(const chunk of blocks){
    if(!frustum.intersectsBox(chunk.box))continue
    if(last<0||chunk.start-last>3072){
     run=runs[n]??={start:0,count:0,materialIndex:0}
     run.start=chunk.start
     g.groups[n++]=run
    }
    last=chunk.end
    run.count=last-run.start
   }
   g.groups.length=n
   o.material=mat
  }
  if(cam.layers.mask&2)for(const set of sets){
   const {o,boxes,src}=set
   let mask=0
   for(let i=0;i<boxes.length;i++)if(frustum.intersectsBox(boxes[i]))mask|=1<<i
   if(mask===set.mask)continue
   set.mask=mask
   let count=0
   for(let i=0;i<boxes.length;i++)if(mask&(1<<i)){
    o.instanceMatrix.array.set(src.subarray(i*16,i*16+16),count++*16)
   }
   o.count=count
   o.instanceMatrix.needsUpdate=true
  }
 }
 function restore(){
  for(const {o,g,m} of chunks){o.material=m;g.groups.length=0}
 }
 return {prepare,restore}
}
