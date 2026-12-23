import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {deflateRawSync} from 'node:zlib'
import {inflate} from '../dist/inflate.js'
// The module starts to load its file at once. Nothing is served here.
globalThis.fetch=()=>Promise.resolve({ok:false})
const {read,single}=await import('../dist/fleet.js'),{kinds}=await import('../native/fleet/kinds.mjs')

// The unpacker against zlib, with long and short repeats and stored blocks.
const noise=Buffer.from(Array.from({length:70000},(_,i)=>Math.imul(i^i>>>7,2654435761)>>>24)),text=Buffer.from('snö på taket, '.repeat(9000))
for(const data of [Buffer.alloc(0),Buffer.from('a'),text,noise,Buffer.concat([noise,text,noise])])for(const level of [0,1,6,9])
 assert.equal(Buffer.compare(Buffer.from(inflate(deflateRawSync(data,{level}))),data),0)

const models=read(new Uint8Array(readFileSync(new URL('../dist/art/fleet.bin',import.meta.url))))
function whole(name,g){
 assert.equal(g.p.length,g.n*3,name);assert.ok(g.p.every(Number.isFinite),name)
 for(let i=0;i<g.n;i++)assert.ok(Math.abs(Math.hypot(g.q[i*3],g.q[i*3+1],g.q[i*3+2])-1)<.002,name+': normal')
 const used=new Uint8Array(g.n);for(const i of g.faces){assert.ok(i<g.n,name+': index');used[i]=1}
 assert.ok(used.every(Boolean),name+': unused point');assert.equal(g.faces.length%3,0)
 for(let i=0;i<g.faces.length;i+=3)assert.ok(g.faces[i]!==g.faces[i+1]&&g.faces[i+1]!==g.faces[i+2]&&g.faces[i]!==g.faces[i+2],name+': empty triangle')
 assert.ok(g.kind.every(k=>k<kinds.length)&&g.view.every(v=>v<4),name)
}
// One material for each triangle, and the same shape as before.
function plain(name,g){
 const s=single(g);assert.equal(s.faces.length,g.faces.length);assert.ok(s.p.length===s.n*3&&s.q.length===s.n*3&&s.sky.length===s.n&&s.n<g.n*1.45+9,name+': split')
 for(let i=0;i<s.faces.length;i+=3){
  const [a,b,c]=s.faces.subarray(i,i+3);assert.ok(s.kind[a]===s.kind[b]&&s.kind[b]===s.kind[c]&&s.view[a]===s.view[b]&&s.view[b]===s.view[c],name+': mixed triangle')
  for(let k=0;k<3;k++)for(let j=0;j<3;j++)assert.equal(s.p[s.faces[i+k]*3+j],g.p[g.faces[i+k]*3+j],name+': moved')
 }
}
const total=[0,0,0]
for(const m of models){
 const size=m.levels.map(l=>{for(const [k,g] of Object.entries(l)){whole(m.name+' '+k,g);plain(m.name+' '+k,g)}return 2*(l.solid.faces.length+(l.glass?.faces.length??0))+l.one.faces.length+4*l.wheel.faces.length})
 assert.equal(m.snow.length,2)
 for(const [i,g] of m.snow.flat().entries())whole(m.name+' snow '+i,g)
 // Three steps, each at most half of the one before.
 assert.ok(size[0]>2*size[1]&&size[1]>2*size[2],m.name+': levels');size.forEach((n,i)=>{total[i]+=n/3})
 assert.ok(size[0]/3<56000&&size[2]/3<7000,m.name+': budget')
 // The body keeps inside its stated size and stands on its wheels.
 const p=m.levels[0].solid.p;let x=0,front=-9,rear=9,top=0,low=9
 for(let i=0;i<p.length;i+=3){x=Math.max(x,p[i]);top=Math.max(top,p[i+1]);low=Math.min(low,p[i+1]);front=Math.max(front,p[i+2]);rear=Math.min(rear,p[i+2])}
 assert.ok(x>m.half-.02&&x<m.half+.28&&top<m.tall+.24&&low>.08,m.name+': size')
 assert.ok(Math.abs(front-m.front)<.16&&Math.abs(rear-m.rear)<.2&&m.axle+m.wheel<m.front&&-m.axle-m.wheel>m.rear,m.name+': length')
 assert.ok(m.lines.length>2000&&m.lines.every(l=>l.every(Number.isFinite)),m.name+': shut lines')
}
// Safari has no filters in its canvases, and flat values are slow there.
for(const name of ['fleet','fleetcoat','yardkit','courses']){const text=readFileSync(new URL('../dist/'+name+'.js',import.meta.url),'utf8');assert.ok(!/\.filter *= *['"`]|flat +(varying|in|out) /.test(text),name)}
// Every car on the yard has a model, and no two have the same plate.
const game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),rows=[...game.matchAll(/\{at:.*?model:'(\w+)'.*?number:'([^']+)'/g)]
assert.ok(rows.length>=10);for(const [,name] of rows)assert.ok(models.some(m=>m.name===name),name)
assert.equal(new Set(rows.map(r=>r[2])).size,rows.length)
console.log('PASS parked cars',models.length,'models',total.map(n=>Math.round(n/models.length)).join(' / '),'triangles')
