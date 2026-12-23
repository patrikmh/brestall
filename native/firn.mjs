// Run from the repository root with Node. A seamless packed ground texture.
// The two signed slopes are stored in RG and the compacted crust in B.
// Baking offline means a single filtered sample can recover a noisy normal,
// fleck mask and diffuse occlusion, without per-pixel noise loops.
import fs from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
const size=768,n=size*size,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u
let seed=31419
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function noise(w,h=w){
 const g=Float32Array.from({length:w*h},()=>rand()-.5)
 return (u,v)=>{
  u=(u+3)*w;v=(v+3)*h
  const i=Math.floor(u),j=Math.floor(v),t=u-i,q=v-j
  const x=i%w,y=(j%h)*w,r=(x+1)%w,b=((j+1)%h)*w
  return mix(mix(g[y+x],g[y+r],t*t*(3-2*t)),mix(g[b+x],g[b+r],t*t*(3-2*t)),q*q*(3-2*q))
 }
}
const shape=noise(6,7),warp=noise(11,14),clod=noise(42,65),crumb=noise(124,137),scab=noise(339,328),streak=noise(21,102)
const elev=new Float32Array(n),layer=new Float32Array(n)
for(let i=0;i<n;++i){
 let x=(i%size)/size,y=Math.floor(i/size)/size
 let broad=shape(x,y),wv=warp(x+.065*broad,y),small=crumb(x,y)
 let u=x+.023*wv+.008*small, v=y+.044*wv+.009*small+.055*broad
 let lump=clod(u,v),grit=scab(x,y),wind=streak(u,v+.013*lump)
 let cap=clamp(.26+.72*broad+.86*lump+.46*wind+.34*small+.23*grit)
 let worn=clamp(.13+.72*wind+.62*small-.3*broad-.29*wv)
 let ridge=clamp(.5+(wv+.36*wind+small*.043)*4.6)
 let edge=Math.max(0,1-Math.abs(ridge-.52)*2.1)
 elev[i]=.49*broad+.24*lump+.09*small+.06*grit+cap*.52+wind*.22+ridge*.27+.059*edge-.14*worn
 layer[i]=.44+.18*broad+.24*lump+.23*small+.185*grit+.18*wind+.21*cap-.32*worn+.089*edge
}
const at=(x,y)=>(x+size)%size+((y+size)%size)*size
// Scattered chunks from displaced snow, long loose clusters on the lee side.
for(let i=0;i<9600;i++){
 const x=rand()*size,y=rand()*size,r=.47+rand()**3*3.86,f=(rand()>.21?1:-.7)*(.043+.41*rand()),w=.52+.65*rand()
 for(let j=Math.floor(y-r*w);j<=y+r*w;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
  const a=at(k,j),q=clamp(1-((x-k)**2+((y-j)/w)**2)/(r*r))
  elev[a]+=f*q;layer[a]+=f*q*.74
 }
}
const stride=size*3+1,rows=Buffer.alloc(size*stride)
const byte=x=>Math.round(clamp(x)*63)*4
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const k=y*stride+1+3*x,i=y*size+x
 const a=elev[at(x-1,y)],b=elev[at(x+1,y)],c=elev[at(x,y-1)],d=elev[at(x,y+1)]
 const convex=elev[i]-.25*(a+b+c+d)
 rows[k]=byte(.51+(a-b)*1.22)
 rows[k+1]=byte(.51+(d-c)*1.22)
 rows[k+2]=byte(layer[i]+convex*.83+(rand()-.5)*.046)
}
function chunk(kind,d){
 const t=Buffer.concat([Buffer.from(kind),d])
 let b=Buffer.alloc(4),c=Buffer.alloc(4);b.writeUInt32BE(d.length);c.writeUInt32BE(crc32(t))
 return Buffer.concat([b,t,c])
}
const h=Buffer.alloc(13)
h.writeUInt32BE(size,0);h.writeUInt32BE(size,4);h[8]=8;h[9]=2
fs.writeFileSync('dist/art/firn.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',h),chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',Buffer.alloc(0))]))

