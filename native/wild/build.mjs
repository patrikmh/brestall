// Bakes the animals and the people to dist/art/wild.bin.
//   node native/wild/build.mjs            all of them
import {writeFileSync} from 'node:fs'
import {deflateRawSync} from 'node:zlib'
import {shadeIt} from './sculpt.mjs'
import {moose,bones as mooseBones} from './moose.mjs'
import {hare,hareBones,gnome,gnomeBones,angler,anglerBones} from './folk.mjs'
const {round,abs,min,max}=Math

export const cast={
 moose:{bones:mooseBones,make:moose,reach:1.4},
 hare:{bones:hareBones,make:hare,reach:.3},
 gnome:{bones:gnomeBones,make:gnome,reach:.3},
 angler:{bones:anglerBones,make:angler,reach:.6}
}
export function bake(name){
 const {bones,make,reach}=cast[name],t=Date.now(),levels=make().map(m=>shadeIt(m,reach))
 console.log(name,levels.map(m=>m.f.length+' triangles').join(', '),Date.now()-t,'ms')
 return {name,bones,levels}
}
// Columns of bytes, low ones first, since those compress best side by side.
export function pack(list){
 const bytes=[],head=[],clamp=v=>max(0,min(255,round(v)))
 const wide=(l,k=2)=>{const at=bytes.length;for(let b=0;b<k;b++){let q=0;for(const v of l){const d=v-q;q=v;const z=d<0?-2*d-1:2*d;bytes.push(z>>8*b&255)}}return at}
 const slim=l=>{const at=bytes.length;for(const v of l)bytes.push(v);return at}
 for(const {name,bones,levels} of list)head.push({name,bones:bones.map(([n,p,at])=>[n,p,at]),levels:levels.map(m=>{
  // Points in the order in which the triangles use them.
  const id=new Int32Array(m.p.length).fill(-1),order=[],idx=[]
  for(const t of m.f)for(const v of t)if(id[v]<0){id[v]=order.length;order.push(v);idx.push(0)}else idx.push(order.length-id[v])
  const col=g=>order.map(g)
  return {n:order.length,i:idx.length,p:[0,1,2].map(k=>wide(col(v=>round(m.p[v][k]*5e3)))),q:[0,1,2].map(k=>slim(col(v=>round(m.n[v][k]*127)&255))),c:[0,1,2].map(k=>slim(col(v=>clamp(255*Math.sqrt(m.c[v][k]))))),
   s:slim(col(v=>clamp(255*m.s[v]))),a:slim(col(v=>clamp(255*m.a[v]))),b:[0,1].map(k=>slim(col(v=>m.b[v][k]))),w:slim(col(v=>clamp(255*m.w[v]))),f:(()=>{const at=bytes.length;for(let b=0;b<2;b++)for(const v of idx)bytes.push(v>>8*b&255);return at})()}
 })})
 const json=Buffer.from(JSON.stringify(head)),size=Buffer.alloc(4);size.writeUInt32LE(json.length)
 return deflateRawSync(Buffer.concat([size,json,Buffer.from(bytes)]),{level:9})
}
if(process.argv[1]?.endsWith('wild/build.mjs')){
 const file=pack(Object.keys(cast).map(bake)),to=new URL('../../dist/art/wild.bin',import.meta.url);writeFileSync(to,file);console.log(file.length,'bytes')
}
