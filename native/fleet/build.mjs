// Bakes the parked cars. For every model: the shell with its windows, lamps
// and openings cut out, all loose parts, a light copy for the distance, the
// shut lines and the height of the upper side (for the snow).
//   node native/fleet/build.mjs            all models to dist/art/fleet.bin
import {writeFileSync} from 'node:fs'
import {deflateRawSync} from 'node:zlib'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {sample,cut,normalAt,reducer,centre,clamp,mix} from './solid.mjs'
import {shape} from './body.mjs'
import {models} from './models.mjs'
import {fittings} from './fittings.mjs'
import {kinds} from './kinds.mjs'
import {tracer,openness} from './light.mjs'
import {blanket} from './snow.mjs'
const {abs,min,max,hypot,round}=Math

// A bag of triangles with a normal and a kind for every corner.
export function bag(){return {p:[],n:[],k:[],f:[]}}
export function pour(to,m,{kind=null,move=p=>p,turn=n=>n,flip=false}={}){
 const seen=new Map()
 m.faces.forEach((t,i)=>{
  const k=kind??m.kinds[i],v=t.map(a=>{
   const key=a*64+k;let q=seen.get(key)
   if(q===undefined){q=to.p.length;seen.set(key,q);to.p.push(move(m.points[a]));to.n.push(turn(m.normals[a]));to.k.push(k)}
   return q})
  to.f.push(flip?[v[0],v[2],v[1]]:v)
 })
}
// Mesh a small solid of its own and thin it out.
export function part(f,low,high,cell,near,far,{kind=()=>0,cuts=[],weight=.012,drop=null}={}){
 const m=sample(f,low,high,cell)
 for(const g of cuts)cut(m,f,g,cell)
 let faces=m.faces.map(t=>[t,kind(...centre(m.points,t))]);if(drop!==null)faces=faces.filter(t=>t[1]!==drop)
 m.faces=faces.map(t=>t[0])
 const run=reducer(m,m.points.map(p=>normalAt(f,p)),faces.map(t=>t[1]),weight)
 return [near,...[far].flat()].filter(v=>v!==undefined).map((v,i)=>run(v,i?.18:.55))
}

export function car(name,{cell=.012,near=models[name].near??8000,middle=3000,far=1000}={}){
 const s=models[name],body=shape(s),f=body.solid,b={...body,name};s.perches=[];s.labels=s.side=null
 const fit=fittings(s,b),{cuts,kindAt,lines}=fit
 const m=sample(f,[-2*cell,.1,s.rear-.12],[s.half+.09,s.tall+.1,s.front+.12],cell)
 cut(m,f,x=>-x,cell,-1)
 cut(m,f,(x,y,z)=>fit.floor(x,y,z)-y,cell,-1)
 cut(m,f,(x,y,z)=>x>.3?b.arch-b.hub(y,z):-1,cell,-1)
 for(const g of cuts)cut(m,f,g,cell)
 const normals=m.points.map(p=>normalAt(f,p))
 const kind=m.faces.map(t=>{const c=centre(m.points,t),n=[0,1,2].map(k=>normals[t[0]][k]+normals[t[1]][k]+normals[t[2]][k]),l=hypot(...n);return kindAt(...c,n.map(v=>v/l))})
 // Shut lines, straight off the fine mesh.
 const marks=[]
 for(const {q,when,edge=0,only=0} of lines)for(let i=0;i<m.faces.length;i++){
  const t=m.faces[i],v=t.map(a=>q(...m.points[a])),hit=[]
  if(v.every(a=>a>0)||v.every(a=>a<=0)||v.some(a=>abs(a)>.2))continue
  for(let k=0;k<3;k++){const a=k,c=(k+1)%3;if(v[a]>0!==v[c]>0){const u=v[a]/(v[a]-v[c]);hit.push([0,1,2].map(j=>mix(m.points[t[a]][j],m.points[t[c]][j],u)))}}
  const mid=[0,1,2].map(j=>(hit[0][j]+hit[1][j])/2),n=normals[t[0]]
  if(when(...mid,n))marks.push({a:hit[0],b:hit[1],n,edge,only})
 }
 // The edge of every pane and lens, for seals, frost and black borders.
 {
  const edges=new Map()
  m.faces.forEach((t,i)=>{for(let k=0;k<3;k++){const a=t[k],c=t[(k+1)%3],e=a<c?a*4194304+c:c*4194304+a,l=edges.get(e);l?l.push(i):edges.set(e,[i])}})
  const pane=k=>kinds[k].pane
  for(const [e,l] of edges)if(l.length===2&&kind[l[0]]!==kind[l[1]]&&(pane(kind[l[0]])||pane(kind[l[1]]))){
   const a=Math.floor(e/4194304),c=e%4194304;marks.push({a:m.points[a],b:m.points[c],n:normals[a],edge:1,only:0})
  }
 }
 const kept=m.faces.map((t,i)=>[t,kind[i]])
 m.faces=kept.map(t=>t[0])
 const run=reducer(m,normals,kept.map(t=>t[1]))
 const out={near:bag(),glass:bag(),middle:bag(),pale:bag(),far:bag()}
 dress(run(near,.55,.3),out.near,out.glass,2);dress(run(middle,.4,.55),out.middle,out.pale,1);dress(run(far,.25),out.far,null,0)
 fit.loose({part,pour,out})
 return {name,s,out,marks,belt:body.belt(0),top:upperSide(f,s),raw:m.faces.length}
}

// Regions sit at slightly different heights. Close the step between them and
// roll the edges of the openings.
function dress(m,solid,glass,level){
 const full=level>0
 const {points,normals,faces,kinds:kk}=m,lift=k=>full?kinds[k].lift??0:0
 const shift=(v,d)=>points[v].map((c,i)=>c+normals[v][i]*d)
 const seen=new Map()
 const put=(bag,v,k)=>{const key=(bag===glass?'g':'s')+v+'/'+k;let q=seen.get(key);if(q===undefined){q=bag.p.length;seen.set(key,q);bag.p.push(shift(v,lift(k)));bag.n.push(normals[v]);bag.k.push(k)}return q}
 const edges=new Map()
 faces.forEach((t,i)=>{
  const k=kk[i],info=kinds[k]
  for(let e=0;e<3;e++){const a=t[e],c=t[(e+1)%3],key=a<c?a*4194304+c:c*4194304+a,l=edges.get(key);l?l.push([i,a,c]):edges.set(key,[[i,a,c]])}
  if(info.open){
   // The bottom of the opening, a hand's width behind the panel.
   const deep=full?-.054:0
   solid.f.push(t.map(v=>{const key='o'+v;let q=seen.get(key);if(q===undefined){q=solid.p.length;seen.set(key,q);solid.p.push(shift(v,deep));solid.n.push(normals[v]);solid.k.push(kinds.open.id)}return q}))
   return
  }
  const bag=full&&info.clear?glass:solid
  bag.f.push(t.map(v=>put(bag,v,k)))
 })
 if(!full)return
 // Direction across each edge, averaged at the points they share.
 const strips=[],across=new Map()
 for(const l of edges.values()){
  const [i,a,c]=l[0],k=kk[i],j=l[1]?.[0],o=j===undefined?-1:kk[j]
  if(o===k||o<0&&points[a][0]<1e-4&&points[c][0]<1e-4)continue
  // The side that keeps its surface owns the rolled edge.
  const mine=kinds[k].open?null:[i,a,c,k,o],other=l[1]&&!kinds[o].open?[l[1][0],l[1][1],l[1][2],o,k]:null
  let own=mine
  if(mine&&other)own=lift(k)>=lift(o)?mine:other
  else own=mine??other
  if(!own)continue
  const [,p,q,ki,ko]=own
  if(ko>=0&&!kinds[ko].open&&lift(ki)===lift(ko))continue
  const d=[0,1,2].map(x=>points[q][x]-points[p][x])
  for(const v of [p,q]){
   const n=normals[v],w=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]],key=v+'/'+ki+'/'+ko,s=across.get(key)??[0,0,0]
   across.set(key,s.map((c,x)=>c+w[x]))
  }
  strips.push([p,q,ki,ko])
 }
 const rows=(ki,ko)=>{
  const a=kinds[ki].lift??0
  if(level===1){
   if(ko>=0&&!kinds[ko].open)return [[0,0,ki],[.002,-(a-(kinds[ko].lift??0))-.003,ki]]
   return ko<0?[[0,0,ki],[-.01,-.022,kinds.dark.id]]:[[0,0,ki],[.004,-.055,kinds.dark.id]]
  }
  if(ko>=0&&!kinds[ko].open){const d=a-(kinds[ko].lift??0),r=min(.0022,d*.6);return [[0,0,ki],[r*.5,-r*.35,ki],[r*.8,-d-.004,kinds[ko].clear||kinds[ki].clear?kinds.rubber.id:ki]]}
  if(ko<0)return [[0,0,ki],[.0015,-.0025,ki],[-.001,-.007,ki],[-.012,-.022,kinds.dark.id]]
  return [[0,0,ki],[.0022,-.0018,ki],[.0034,-.006,ki],[.005,-.055,kinds.dark.id]]
 }
 const cache=new Map()
 for(const [p,q,ki,ko] of strips){
  const R=rows(ki,ko),line=v=>{
   const key=v+'/'+ki+'/'+ko;let at=cache.get(key)
   if(!at){
    const w=across.get(key),l=hypot(...w)||1,b=w.map(c=>c/l),n=normals[v],a=kinds[ki].lift??0
    at=R.map(([o,d,k],r)=>{
     const t=(level===1?[[.2,.98],[1,.1]]:[[0,1],[.6,.8],[.97,.2],[1,.0]])[min(r,3)],i=solid.p.length
     solid.p.push(points[v].map((c,x)=>c+n[x]*(a+d)+b[x]*o));solid.n.push(n.map((c,x)=>c*t[1]+b[x]*t[0]));solid.k.push(k);return i})
    cache.set(key,at)
   }
   return at
  }
  const A=line(p),B=line(q)
  for(let r=0;r+1<R.length;r++)solid.f.push([A[r],A[r+1],B[r]],[B[r],A[r+1],B[r+1]])
 }
}

// Height of the upper side on a regular grid, tenths of a millimetre, from
// the tail forwards and from the middle outwards.
function upperSide(f,s){
 const nx=33,nz=129,h=[]
 for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){
  const x=i/(nx-1)*s.half,z=mix(s.rear,s.front,k/(nz-1))
  let y=s.tall+.1,step=.02
  while(y>.3&&f(x,y,z)>0)y-=step
  let a=y,b=y+step;for(let q=0;q<14;q++){const c=(a+b)/2;if(f(x,c,z)>0)b=c;else a=c}
  h.push(y<=.3?0:round(a*1e4))
 }
 return {nx,nz,h}
}

// The four flat views that the shut lines are drawn in: side, front, tail and
// top. A line goes into every view that sees it.
export const views=[[2,1,0,1],[0,1,2,1],[0,1,2,-1],[2,0,1,1]]
const viewOf=n=>{const w=[n[0],n[2],-n[2],n[1]];return w.indexOf(max(...w))}

// Open sky per point, for all levels against the finest one.
function shadeAll({s,out}){
 const tris=[],put=(b,side=1)=>{for(const t of b.f)for(const i of t)tris.push(b.p[i][0]*side,b.p[i][1],b.p[i][2])}
 put(out.middle);put(out.middle,-1);put(out.middleOne)
 const track=s.track??s.half-.125,spots=[1,-1].flatMap(x=>[1,-1].map(z=>[x,z]))
 for(const [x,z] of spots)for(const t of out.wheels[1].faces)for(const i of t){const p=out.wheels[1].points[i];tris.push(x*(p[0]+track),p[1]+s.wheel,p[2]+z*s.axle)}
 const hit=tracer(Float64Array.from(tris)),L=max(s.front,-s.rear)
 for(const k of ['near','glass','middle','pale','far','one','middleOne','farOne']){const b=out[k];b.a=openness(b.p,b.n,hit,s.half,L,i=>['dark','cabin','rubber'].includes(kinds[b.k[i]].name))}
 for(const w of out.wheels){
  w.kindOf=new Array(w.points.length).fill(0);w.faces.forEach((t,i)=>t.forEach(v=>{w.kindOf[v]=w.kinds[i]}))
  w.a=openness(w.points.map(p=>[p[0]+track,p[1]+s.wheel,p[2]+s.axle]),w.normals,hit,s.half,L)
 }
}

// ---- The file. Everything is stored as differences and then deflated.
export function pack(cars){
 const bytes=[],head=[]
 const ints=(list,wide=2)=>{const at=bytes.length;for(let k=0;k<wide;k++)for(const v of list)bytes.push(v>>8*k&255);return [at,list.length]}
 const zig=v=>v<0?-2*v-1:2*v
 const oct=n=>{const l=abs(n[0])+abs(n[1])+abs(n[2])||1;let a=n[0]/l,b=n[1]/l;if(n[2]<0)[a,b]=[(1-abs(b))*(a<0?-1:1),(1-abs(a))*(b<0?-1:1)];return [round(a*4095),round(b*4095)]}
 const store=({p,n,k,a,f})=>{
  // Order the points as the triangles use them. 0 is a new one, other numbers
  // count backwards from the latest.
  const id=new Int32Array(p.length).fill(-1),order=[],idx=[]
  for(const t of f)for(const v of t)if(id[v]<0){id[v]=order.length;order.push(v);idx.push(0)}else idx.push(order.length-id[v])
  const delta=list=>{let q=0;return list.map(v=>{const d=v-q<<16>>16;q=v;return zig(d)})},ax=g=>delta(order.map(g))
  const o=order.map(v=>oct(n[v]))
  return {n:order.length,p:[0,1,2].map(c=>ints(ax(v=>round(p[v][c]*5e3)))),o:[0,1].map(c=>ints(delta(o.map(v=>v[c])))),
   k:ints(order.map(v=>k[v]),1),v:ints(order.map(v=>viewOf(n[v])),1),a:ints(order.map(v=>round(clamp(a[v])*255)),1),i:ints(idx)}
 }
 for(const c of cars){
  const {out,s}=c,wheel=w=>store({p:w.points,n:w.normals,k:w.kindOf,a:w.a,f:w.faces})
  const lines=[]
  for(const m of c.marks)views.forEach(([u,v,w,e],i)=>{
   if(m.n[w]*e<.3)return
   const q=[m.a[u],m.a[v],m.b[u],m.b[v]].map(t=>round(t*2e3));if(q[0]===q[2]&&q[1]===q[3])return
   lines.push([i+4*m.edge,...q])})
  lines.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const seen=[0,0,0,0],bare=m=>store({p:m.points,n:m.normals,k:m.points.map(()=>0),a:m.points.map(()=>1),f:m.faces})
  head.push({name:c.name,front:s.front,rear:s.rear,half:s.half,tall:s.tall,axle:s.axle,wheel:s.wheel,track:s.track??s.half-.125,sill:s.sill,belt:c.belt,screen:[s.screen.y,s.screen.z,s.screen.rake],plate:s.plate,labels:s.labels,side:s.side,
   levels:[{solid:store(out.near),one:store(out.one),glass:store(out.glass),wheel:wheel(out.wheels[0])},{solid:store(out.middle),one:store(out.middleOne),glass:store(out.pale),wheel:wheel(out.wheels[1])},{solid:store(out.far),one:store(out.farOne),wheel:wheel(out.wheels[2])}],
   lines:{kind:ints(lines.map(l=>l[0]),1),at:[0,1,2,3].map(k=>ints(lines.map(l=>{const v=k<2?l[k+1]:l[k+1]-l[k-1],d=k<2?v-seen[k]:v;if(k<2)seen[k]=v;return zig(d)})))},
   snow:Object.fromEntries(Object.entries(c.snow).map(([k,l])=>[k,l.map(bare)]))})
 }
 const json=Buffer.from(JSON.stringify(head)),size=Buffer.alloc(4);size.writeUInt32LE(json.length)
 return deflateRawSync(Buffer.concat([size,json,Buffer.from(bytes)]),{level:9})
}

// Which layers of snow a model needs. Each one is stored in two sizes.
export const styles=['deep','swept','thawed','buried']
export function bake(name){const c=car(name);shadeAll(c);return c}
export function whiten(c,number){
 const body=shape(c.s).solid
 return Object.fromEntries((c.s.covers??styles).map(v=>[v,blanket(c,body,v,3+styles.indexOf(v)+number*2)]))
}
export function tidy(c,snow){
 const {s,out,name}=c,{front,rear,half,tall,axle,wheel,track,sill,plate,labels,side}=s,{y,z,rake}=s.screen
 return {name,out,marks:c.marks,belt:c.belt,snow,s:{front,rear,half,tall,axle,wheel,track,sill,plate,labels,side,screen:{y,z,rake}}}
}
function finished(name,number){
 const t=Date.now(),c=bake(name),snow=whiten(c,number),{out}=c
 console.log(name,c.raw,'triangles →',2*(out.near.f.length+out.glass.f.length)+out.one.f.length+4*out.wheels[0].faces.length,'snow',Object.entries(snow).map(([k,l])=>k+' '+l.map(m=>m.faces.length)).join(', '),Date.now()-t,'ms')
 return tidy(c,snow)
}
const names=Object.keys(models)
if(!isMainThread&&workerData?.fleet)parentPort.on('message',i=>{parentPort.postMessage([i,finished(names[i],i)])})
else if(process.argv[1]?.endsWith('fleet/build.mjs')){
 const cars=[],queue=names.map((_,i)=>i)
 await Promise.all(Array.from({length:Math.min(names.length,availableParallelism())},()=>new Promise((done,fail)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{fleet:true}}),next=()=>{const i=queue.shift();if(i===undefined){w.terminate();done()}else w.postMessage(i)}
  w.on('message',([i,c])=>{cars[i]=c;next()});w.on('error',fail);next()
 })))
 const file=pack(cars),to=new URL('../../dist/art/fleet.bin',import.meta.url);writeFileSync(to,file);console.log(file.length,'bytes')
}
