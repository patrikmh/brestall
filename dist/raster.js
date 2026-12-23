// Used only by the existing software renderer. No Wasm download, heap or
// profiling overhead on WebGL2 devices. A missing/blocked module is harmless.
export async function makeRaster(){
 if(typeof WebAssembly==='undefined')return null
 const res=await fetch(new URL('./raster.wasm',import.meta.url))
 if(!res.ok)return null
 const {instance}=await WebAssembly.instantiate(await res.arrayBuffer(),{})
 const api=instance.exports,mem=api.memory,geometries=new WeakMap()
 // Reserve room once. If a mesh cannot fit it is drawn with the JS routine
 // against exactly the same colour/depth buffers.
 mem.grow(192)
 const base=mem.buffer
 const buffer=(type,i,n)=>new type(base,api.buffers(i),n)
 const rgba=buffer(Uint32Array,0,996*700),depth=buffer(Float32Array,1,996*700)
 const sky=buffer(Uint8Array,2,1024*512*4)
 const matrix=buffer(Float64Array,3,16),normals=buffer(Float64Array,4,9),camera=buffer(Float64Array,5,16)
 let lastSky,ptr=Number(api.__heap_base.value)
 function start(w,h,e,angle,pixels){
  camera.set(e)
  if(pixels.sky&&pixels.sky!==lastSky){sky.set(pixels.sky);lastSky=pixels.sky}
  api.begin(w,h,angle,!!pixels.sky)
 }
 function reserve(g){
  const pos=g.attributes.position,n=g.attributes.normal,idx=g.index
  const p=pos.array.length,t=idx?.count||0
  if(n?.itemSize!==3||pos.itemSize!==3||n.count!==pos.count||pos.count>65536||
   n.normalized||pos.normalized||n.isInterleavedBufferAttribute||pos.isInterleavedBufferAttribute||
   !(n.array instanceof Float32Array)||!(pos.array instanceof Float32Array)||
   ptr+4*(2*p+t)>base.byteLength)return null
  const a=ptr,b=a+p*4,c=t?b+p*4:0
  ptr+=4*(2*p+t)
  return {a,b,c,pa:new Float32Array(base,a,p),na:new Float32Array(base,b,p),ix:t?new Uint32Array(base,c,t):null,
   posVersion:-1,normalVersion:-1,indexVersion:-1}
 }
 function draw(g,m,normal,f,col,ma){
  let row=geometries.get(g)
  if(row===undefined){row=reserve(g);geometries.set(g,row)}
  if(!row)return false
  const {position:p,normal:n}=g.attributes,idx=g.index
  if(p.version!==row.posVersion){row.pa.set(p.array);row.posVersion=p.version}
  if(n.version!==row.normalVersion){row.na.set(n.array);row.normalVersion=n.version}
  if(idx&&idx.version!==row.indexVersion){row.ix.set(idx.array);row.indexVersion=idx.version}
  matrix.set(m.elements);normals.set(normal.elements)
  api.mesh(row.a,row.b,row.c,p.count,idx?idx.count:p.count,f,col.r*255,col.g*255,col.b*255,
   ma.userData?.carFinish?3:ma.isMeshBasicMaterial?1:ma.isMeshStandardMaterial?2:0,ma.metalness>.6?1:ma.metalness>.3?.57:0)
  return true
 }
 return {start,draw,rgba,depth}
}
