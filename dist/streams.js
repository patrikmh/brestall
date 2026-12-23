import * as T from './three.module.js'

// Simulation always evolves the complete storm. Only camera-visible points
// cross the CPU/GPU boundary, in the original order for alpha compositing.
// The extra margin is outside both the clip planes and the vertex shader gate.
export function snowfallStream(geometry,capacity){
 const initial=geometry.attributes.position
 const slots=3
 const data=new T.InterleavedBuffer(new Float32Array(slots*capacity*4),4)
 data.setUsage(T.StreamDrawUsage)
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
 geometry.setAttribute('kind',new T.InterleavedBufferAttribute(data,1,3))
 // Fix the transparent sort centre in world space even as the ring wraps.
 // The snow shader works in world coordinates and handles its own bounds.
 let slot=0
 const vp=new T.Matrix4()
 return function submit(cam,flakes,kind,n,x,z){
  if(!geometry.boundingSphere){
   // Use the entire initial field, exactly as with the uncompressed stream.
   const active=geometry.attributes.position
   geometry.setAttribute('position',initial)
   geometry.computeBoundingSphere()
   geometry.setAttribute('position',active)
  }
  const m=vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements
  const base=slot*capacity,v=data.array
  let k=base*4
  for(let i=0;i<n;i++){
   const j=i*3,a=flakes[j],b=flakes[j+1],c=flakes[j+2]
   const dx=a-x,dz=c-z
   if(dx*dx+dz*dz>625.25)continue
   const depth=a*m[3]+b*m[7]+c*m[11]+m[15]
   if(depth<.237)continue
   const edge=depth*1.225+.002
   if(Math.abs(a*m[0]+b*m[4]+c*m[8]+m[12])>edge||
      Math.abs(a*m[1]+b*m[5]+c*m[9]+m[13])>edge)continue
   v[k++]=a;v[k++]=b;v[k++]=c;v[k++]=kind[i]
  }
  const len=k-4*base
  geometry.setDrawRange(base,len/4)
  if(!len)return
  data.clearUpdateRanges()
  data.addUpdateRange(base*4,len)
  data.needsUpdate=true
  slot=(slot+1)%slots
 }
}

// One interleaved stream instead of uploading the (usually nearly empty)
// span between the first and last live particles in the simulation ring.
export function sprayStream(geometry,capacity){
 const data=new T.InterleavedBuffer(new Float32Array(3*capacity*4),4)
 data.setUsage(T.StreamDrawUsage)
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
 geometry.setAttribute('seed',new T.InterleavedBufferAttribute(data,1,3))
 // Draws last in its own renderOrder, with frustum tests disabled.
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),1)
 let slot=0
 return function submit(pos,seed,first,last){
  const base=slot*capacity,v=data.array
  let k=base*4
  for(let i=first;i<=last;i+=3){
   if(pos[i+1]<=0)continue
   v[k++]=pos[i];v[k++]=pos[i+1];v[k++]=pos[i+2];v[k++]=seed[i/3]
  }
  geometry.setDrawRange(base,k/4-base)
  data.clearUpdateRanges()
  data.addUpdateRange(base*4,k-base*4)
  data.needsUpdate=true
  slot=(slot+1)%3
 }
}
