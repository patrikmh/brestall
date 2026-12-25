// What the engine, the tyres and the tests share: a filter and the recordings
// of a real red block. The engines themselves are in engine.js.
export const clip=x=>Math.max(0,Math.min(1,x))
const tau=Math.PI*2
export class Band{
 constructor(hz,q,rate){
  const w=tau*Math.min(hz/rate,.45),a=Math.sin(w)/(2*q)
  this.b=a/(1+a);this.c=2*Math.cos(w)/(1+a);this.d=(a-1)/(1+a)
  this.x1=this.x2=this.y1=this.y2=0
 }
 step(x){
  const y=this.b*(x-this.x2)+this.c*this.y1+this.d*this.y2
  this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y
  return y
 }
}

// 16 kHz, little-endian mono PCM. One optional download for all cars.
// Short crossfades at the joins are baked into the three looping textures.
export function readBank(buffer){
 if(buffer?.byteLength!==277120)return null
 const v=new DataView(buffer),pcm=new Float32Array(138560)
 for(let i=0;i<pcm.length;i++)pcm[i]=v.getInt16(2*i,true)/32768
 return {starter:pcm.subarray(0,16000),idle:pcm.subarray(16000,67200),
  load:pcm.subarray(67200,85440),snow:pcm.subarray(85440)}
}
export function sample(loop,phase){
 const i=phase|0,j=i+1<loop.length?i+1:0
 return loop[i]+(loop[j]-loop[i])*(phase-i)
}
