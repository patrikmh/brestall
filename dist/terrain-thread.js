import {softwareFloor,span} from './software.js?v=69'
// Interleaved rows give each worker the same mix of sky, ice and snow.
const paint=softwareFloor()
let pixels,mask,field,chart,lane,count,engine=null
async function init(m){
 ;({pixels,mask,field,chart,lane,count}=m)
 // The precompiled surface kernel uses the depot's dimensions. Other
 // maps have their own stride and origin. Run their JS kernel in parallel.
 if(span.w!==464*4||span.h!==560*4){self.postMessage(true);return}
 try{
  // Worker-local memory keeps the snow and terrain resident. Only this
  // frame's changed tyre depressions and the scan lines cross threads.
  const file=await fetch(new URL('./surface.wasm',import.meta.url))
  if(!file.ok)throw Error('Local surface module unavailable')
  const {instance}=await WebAssembly.instantiate(await file.arrayBuffer(),{math:{exp:Math.exp,atan:Math.atan}})
  const api=instance.exports,heap=api.memory.buffer
  const area=(type,i,n)=>new type(heap,api.buffer(i),n)
  area(Uint32Array,0,1024*1024).set(pixels.terrain)
  area(Uint8Array,1,1024*512*4).set(pixels.sky)
  area(Uint8Array,2,512*512).set(mask)
  const snow=area(Uint8Array,3,span.w*span.h)
  snow.set(field);area(Uint32Array,6,chart.length).set(chart)
  api.init()
  engine={api,matrix:area(Float64Array,4,16),rows:area(Uint32Array,5,996*350)}
  field=snow;mask=pixels=chart=null
 }catch{engine=null}
 self.postMessage(true)
}
self.onmessage=({data:m})=>{
 if(m.init)return init(m)
 if(m.field)field.set(m.field)
 if(m.patch){
  const {left,top,width,height,bytes}=m.patch
  for(let j=0;j<height;j++)field.set(bytes.subarray(width*j,width*(j+1)),(top+j)*span.w+left)
 }
 const {w,h,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,version}=m
 const size=w*Math.ceil(h/count)
 const output=m.recycle?.length===size?m.recycle:new Uint32Array(size)
 if(engine){
  engine.matrix.set(e)
  engine.api.rows(w,h,lane,count,eye.x,eye.y,eye.z,f,512+Math.atan2(-e[8],e[10])*163,x,z,fx,fz,beam,+reverse,brake,day)
  output.set(engine.rows.subarray(0,size))
 }else{
  paint(output,w,h,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,pixels,mask,{image:{data:field},version},chart,lane,count)
 }
 self.postMessage(output,[output.buffer])
}
