// Simple swept and turned forms with smooth normals.
import {cross} from './solid.mjs'
import {kinds} from './kinds.mjs'
const {hypot,sin,cos,PI,min,max,abs}=Math
export const unit=v=>{const l=hypot(...v)||1;return v.map(c=>c/l)}
export const plus=(a,b,s=1)=>a.map((c,i)=>c+b[i]*s),minus=(a,b)=>a.map((c,i)=>c-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const times=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const idOf=k=>typeof k==='string'?kinds[k].id:k

export function smooth(points,faces,kind){
 const n=points.map(()=>[0,0,0])
 for(const t of faces){const c=cross(...t.map(i=>points[i]));for(const i of t)for(let k=0;k<3;k++)n[i][k]+=c[k]}
 return {points,normals:n.map(unit),faces,kinds:faces.map(()=>idOf(kind))}
}
// A sheet through rows of points. Rows of equal length, open or closed.
export function sheet(rows,kind,{closed=false,flip=false}={}){
 const w=rows[0].length,faces=[]
 for(let i=0;i+1<rows.length;i++)for(let j=0;j<(closed?w:w-1);j++){
  const a=i*w+j,b=i*w+(j+1)%w,c=a+w,d=b+w
  flip?faces.push([a,c,b],[b,c,d]):faces.push([a,b,c],[b,d,c])
 }
 return smooth(rows.flat(),faces,kind)
}
// Sweep a closed section along a path. up tells where the section's second
// coordinate points.
export function sweep(path,section,kind,{up=()=>[0,1,0],caps=true}={}){
 const rows=path.map((p,i)=>{
  const t=unit(minus(path[min(path.length-1,i+1)],path[max(0,i-1)])),u=up(i,p),s=unit(times(t,u)),v=times(s,t)
  const sec=typeof section==='function'?section(i/(path.length-1)):section
  return sec.map(([a,b])=>plus(plus(p,s,a),v,b))
 })
 const m=sheet(rows,kind,{closed:true})
 if(caps)for(const [r,turn] of [[0,1],[rows.length-1,-1]]){
  const w=rows[r].length,c=m.points.length,n=unit(minus(path[r?r-1:1],path[r])).map(v=>-v)
  rows[r].forEach(p=>{m.points.push(p);m.normals.push(n)})
  for(let j=1;j+1<w;j++){m.faces.push(turn>0?[c,c+j+1,c+j]:[c,c+j,c+j+1]);m.kinds.push(idOf(kind))}
 }
 return outward(m)
}
// A section can be given in either direction. The outside always ends up
// outside, or the sky would be measured from within and the part turn black.
function outward(m){
 const c=[0,1,2].map(k=>m.points.reduce((s,p)=>s+p[k],0)/m.points.length);let v=0
 for(const t of m.faces){const [a,b,d]=t.map(i=>minus(m.points[i],c)),n=times(b,d);v+=a[0]*n[0]+a[1]*n[1]+a[2]*n[2]}
 if(v<0){m.faces=m.faces.map(([a,b,d])=>[a,d,b]);m.normals=m.normals.map(n=>n.map(k=>-k))}
 return m
}
export const round=(r,n=8,squash=1)=>Array.from({length:n},(_,i)=>[r*cos(2*PI*i/n),r*squash*sin(2*PI*i/n)])
export const tube=(path,r,kind,n=8,opts)=>sweep(path,round(r,n),kind,{up:()=>[.03,1,.02],...opts})
// Turned form: [radius, distance along the axis] points.
export function lathe(profile,seg,kind,{at=[0,0,0],axis=[1,0,0],from=0,arc=2*PI}={}){
 const a=unit(axis),u=unit(times(abs(a[1])<.9?[0,1,0]:[1,0,0],a)),v=times(a,u),full=arc>6.28,n=full?seg:seg+1
 const rows=profile.map(([r,d])=>Array.from({length:n},(_,i)=>{const t=from+arc*i/seg;return plus(plus(plus(at,a,d),u,r*cos(t)),v,r*sin(t))}))
 return sheet(rows,kind,{closed:full})
}
// A block with rolled edges. Only the six faces are flat, so light runs
// around every edge without extra triangles.
export function block(at,size,r,kind,turn=p=>p){
 const h=size.map(v=>v/2),q=h.map(v=>v-min(r,v*.98)),points=[],normals=[],faces=[],id={}
 for(let a=0;a<3;a++)for(const s of [-1,1])for(const i of [-1,1])for(const j of [-1,1]){
  const p=[0,0,0],n=[0,0,0],b=(a+1)%3,c=(a+2)%3
  p[a]=s*h[a];p[b]=i*q[b];p[c]=j*q[c];n[a]=s
  id[[a,s,...[0,1,2].map(k=>k===a?s:k===b?i:j)].join()]=points.length;points.push(turn(p).map((v,k)=>v+at[k]));normals.push(turn(n))
 }
 const v=(a,x)=>id[[a,x[a],...x].join()],quad=(p,q,r,s)=>{const c=cross(points[p],points[q],points[r]),n=plus(plus(normals[p],normals[q]),normals[r]);dot(c,n)>0?faces.push([p,q,r],[p,r,s]):faces.push([p,r,q],[p,s,r])}
 for(let a=0;a<3;a++)for(const s of [-1,1]){
  const b=(a+1)%3,c=(a+2)%3,x=(i,j)=>{const e=[0,0,0];e[a]=s;e[b]=i;e[c]=j;return e}
  quad(v(a,x(-1,-1)),v(a,x(1,-1)),v(a,x(1,1)),v(a,x(-1,1)))
 }
 for(let c=0;c<3;c++)for(const i of [-1,1])for(const j of [-1,1]){
  const a=(c+1)%3,b=(c+2)%3,x=k=>{const e=[0,0,0];e[a]=i;e[b]=j;e[c]=k;return e}
  quad(v(a,x(-1)),v(a,x(1)),v(b,x(1)),v(b,x(-1)))
 }
 for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){const e=[i,j,k],t=[v(0,e),v(1,e),v(2,e)],c=cross(...t.map(q=>points[q]));faces.push(dot(c,e)>0?t:[t[0],t[2],t[1]])}
 return {points,normals,faces,kinds:faces.map(()=>idOf(kind))}
}
export const join=(...list)=>{
 const o={points:[],normals:[],faces:[],kinds:[]}
 for(const m of list.flat()){const b=o.points.length;o.points.push(...m.points);o.normals.push(...m.normals);o.faces.push(...m.faces.map(t=>t.map(i=>i+b)));o.kinds.push(...m.kinds)}
 return o
}
export const moved=(m,move,turn=n=>n,flip=false)=>({points:m.points.map(move),normals:m.normals.map(turn),faces:flip?m.faces.map(([a,b,c])=>[a,c,b]):m.faces,kinds:m.kinds})
