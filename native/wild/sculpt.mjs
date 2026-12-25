// Animals and people out in the snow, carved the same way as the parked cars:
// soft shapes that melt together, sampled on a grid and thinned out. Every
// point remembers which bones it hangs on.
import {sample,cut,normalAt,reducer,centre,clamp,mix,smin,smax} from '../fleet/solid.mjs'
import {tracer,openness} from '../fleet/light.mjs'
const {abs,min,max,hypot,sqrt,exp,sin,cos}=Math

export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// ── Shapes. Each one is a function of a place, negative inside. ──
// A limb with round ends of different size.
export const limb=(a,b,r0,r1=r0,flat=1)=>{
 const d=sub(b,a),l2=dot(d,d)||1e-9
 return (x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=clamp((px*d[0]+py*d[1]+pz*d[2])/l2);return hypot((px-d[0]*t)/flat,py-d[1]*t,pz-d[2]*t)-mix(r0,r1,t)}
}
// An egg, turned by an angle round x (nodding) and one round z (leaning).
export const egg=(c,r,nod=0,lean=0)=>{
 const cn=cos(nod),sn=sin(nod),cl=cos(lean),sl=sin(lean),k=min(...r)
 return (x,y,z)=>{
  let u=x-c[0],v=y-c[1],w=z-c[2];[u,v]=[u*cl+v*sl,-u*sl+v*cl];[v,w]=[v*cn+w*sn,-v*sn+w*cn]
  const a=hypot(u/r[0],v/r[1],w/r[2]),b=hypot(u/(r[0]*r[0]),v/(r[1]*r[1]),w/(r[2]*r[2]));return b>1e-6?a*(a-1)/b:-k}
}
export const slab=(c,h,r=.01,turn=0,nod=0)=>{const ct=cos(turn),st=sin(turn),cn=cos(nod),sn=sin(nod);return (x,y,z)=>{let u=x-c[0],v=y-c[1],w=z-c[2];[u,w]=[u*ct-w*st,u*st+w*ct];[v,w]=[v*cn+w*sn,-v*sn+w*cn];const a=abs(u)-h[0]+r,b=abs(v)-h[1]+r,q=abs(w)-h[2]+r;return hypot(max(a,0),max(b,0),max(q,0))+min(max(a,b,q),0)-r}}
export {smin,smax,mix,clamp}

// parts: {f, bone, k} where k is how softly it joins what came before it.
// region(x,y,z,which) gives a number for the material, and colour(p,n,region)
// the paint of a corner as three numbers from 0 to 1 and how furry it is.
export function carve({parts,low,high,cell,sizes,region=()=>0,edges=[],colour,mirror=true,weight=.02,sharp=.05}){
 // Mirrored limbs are described on one side and folded over.
 const fold=mirror?abs:v=>v
 const f=(x,y,z)=>{const u=fold(x);let d=1e3;for(const p of parts)d=d>900?p.f(u,y,z,x):smin(d,p.f(u,y,z,x),p.k??.05);return d*.82}
 const m=sample(f,low,high,cell)
 if(mirror)cut(m,f,x=>-x,cell,-1)
 for(const g of edges)cut(m,f,g,cell)
 const normals=m.points.map(p=>normalAt(f,p,cell*.35)),kinds=m.faces.map(t=>region(...centre(m.points,t)))
 const run=reducer(m,normals,kinds,weight)
 return sizes.map((n,i)=>finish(run(n,i?.2:.45),{f,parts,colour,mirror,sharp}))
}
function finish(m,{parts,colour,mirror,sharp}){
 // A point on the border between two materials becomes one point for each.
 const at=new Map(),o={p:[],n:[],c:[],s:[],b:[],w:[],f:[]}
 m.faces.forEach((t,i)=>o.f.push(t.map(v=>{
  const key=v*32+m.kinds[i];let q=at.get(key)
  if(q===undefined){
   q=o.p.length;at.set(key,q);const p=m.points[v],n=m.normals[v],[r,g,b,soft]=colour(p,n,m.kinds[i])
   o.p.push(p);o.n.push(n);o.c.push([r,g,b]);o.s.push(soft)
   // The two bones whose shapes lie closest carry the point.
   const near=new Map(),d=parts.map(s=>s.f(p[0],p[1],p[2],p[0])),lowest=min(...d)
   parts.forEach((s,k)=>{const e=exp(-(d[k]-lowest)/(s.soft??sharp));near.set(s.bone,(near.get(s.bone)??0)+e)})
   const [a,c]=[...near].sort((x,y)=>y[1]-x[1]),sum=a[1]+(c?.[1]??0)
   o.b.push([a[0],c?.[0]??a[0]]);o.w.push(a[1]/sum)
  }
  return q})))
 return o
}
// Adds a second mesh, for horns, tools and other things that have a skin of
// their own.
export function join(...list){
 const o={p:[],n:[],c:[],s:[],b:[],w:[],f:[]}
 for(const m of list){const k=o.p.length;for(const q of ['p','n','c','s','b','w'])o[q].push(...m[q]);for(const t of m.f)o.f.push(t.map(i=>i+k))}
 return o
}
// The other half. twin tells which bone the mirrored side hangs on.
export function twinned(m,twin=b=>b){
 const k=m.p.length,o=join(m),id=[]
 m.p.forEach((p,i)=>{
  if(p[0]<1e-5){id[i]=i;return}
  id[i]=o.p.length;o.p.push([-p[0],p[1],p[2]]);o.n.push([-m.n[i][0],m.n[i][1],m.n[i][2]]);o.c.push(m.c[i]);o.s.push(m.s[i]);o.b.push(m.b[i].map(twin));o.w.push(m.w[i])
 })
 for(const [a,b,c] of m.f)o.f.push([id[a],id[c],id[b]])
 return o
}
// How much of the sky each point sees, with the ground below it.
export function shadeIt(m,reach){
 const tris=[];for(const t of m.f)for(const i of t)tris.push(...m.p[i]);const hit=tracer(Float64Array.from(tris))
 m.a=openness(m.p,m.n,hit,.05,reach);return m
}
