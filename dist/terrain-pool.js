import {packMaps} from './software.js'
import {track,atLake} from './bana.js'

// CPU renderer only. At most one frame in flight, no speculative inputs.
// Each frame uses the same camera and compressed snow as the foreground.
export function terrainPool(){
 const cores=globalThis.navigator?.hardwareConcurrency??2
 // Each worker owns a strip of the same view. All tracks use the pool.
 if(typeof Worker==='undefined'||cores<3)return null
 // Limit the copies of the large lake map on small devices.
 const count=cores>=6&&(!atLake||(globalThis.navigator?.deviceMemory??4)>=4)?3:2
 const crew=[],rows=[]
 let ready=0,waiting=0,finish,timer,failed=false,patch=null,revision=-1
 function settle(result){
  clearTimeout(timer)
  const done=finish
  finish=null;waiting=0
  done?.(result)
 }
 function fail(){
  failed=true
  for(const w of crew)w.terminate()
  crew.length=0
  settle(null)
 }
 function launch(pixels,mask,texture,chart){
  try{
   revision=texture.version
   for(let lane=0;lane<count;lane++){
    const worker=new Worker(new URL('./terrain-thread.js?v=62&bana='+track,import.meta.url),{type:'module'})
    crew.push(worker)
    worker.onerror=worker.onmessageerror=fail
    worker.onmessage=({data})=>{
     if(data===true){ready++;return}
     if(!waiting)return
     rows[lane]=data
     if(--waiting===0)settle(rows)
    }
    worker.postMessage({init:true,lane,count,pixels:{sky:pixels.sky,terrain:pixels.terrain},mask,field:texture.image.data,chart})
   }
  }catch{fail()}
 }
 function update(bytes,left,top,width,height,version){
  if(ready===count&&!failed&&width*height<=4096){
   patch={bytes:bytes.slice(0,width*height),left,top,width,height,version}
  }else patch=null
 }
 function start(w,h,eye,e,f,x,z,fx,fz,beam,reverse,brake,day,pixels,mask,texture,chart){
  if(failed||!pixels.sky||waiting)return
  if(!pixels.terrain&&pixels.snow&&pixels.road&&pixels.ice)packMaps(pixels)
  if(!pixels.terrain)return
  if(!crew.length)launch(pixels,mask,texture,chart)
  if(ready!==count)return
  const version=texture.version
  const change=revision+1===version&&patch?.version===version?patch:null
  const field=version===revision||change?null:texture.image.data
  patch=null;revision=version
  const params={w,h,eye:{x:eye.x,y:eye.y,z:eye.z},e,f,x,z,fx,fz,beam,reverse,brake,day,version,field,patch:change}
  return new Promise(resolve=>{
   finish=resolve;waiting=count
   timer=setTimeout(fail,1800)
   try{
    for(let i=0;i<count;i++){
     const out=rows[i]
     crew[i].postMessage({...params,recycle:out},out?[out.buffer]:[])
    }
   }catch{fail()}
  })
 }
 return {start,update}
}
export function composite(target,depth,foreground,rows,w,h){
 const n=rows.length
 for(let y=0,dst=0;y<h;y++){
  const src=rows[y%n],begin=Math.floor(y/n)*w
  for(let i=begin;i<begin+w;i++,dst++)target[dst]=depth[dst]?foreground[dst]:src[i]
 }
}
