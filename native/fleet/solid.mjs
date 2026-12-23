// Turns an implicit solid into a light triangle mesh. The surface is sampled
// on a fine grid, cut exactly along the curves where the material changes and
// then reduced where it is flat. Normals always come from the solid itself, so
// a panel stays smooth however few triangles it has.
const {abs,min,max,sqrt,floor,ceil,hypot}=Math

export const clamp=(t,a=0,b=1)=>max(a,min(b,t)),mix=(a,b,t)=>a+(b-a)*t
export const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
// Smooth maximum and minimum with continuous curvature. r is about 1.7 times
// the radius of the fillet between two walls at a right angle.
export const smax=(a,b,r)=>{const h=max(r-abs(a-b),0)/r;return max(a,b)+h*h*h*r/6}
export const smin=(a,b,r)=>-smax(-a,-b,r)
// Zero before the bend and a straight slope after it.
export const knee=(t,r)=>t<=-r?0:t>=r?t:(t+r)**3*(3*r-t)/(16*r**3)

// Natural cubic spline through [t, value] points, straight outside them.
export function spline(points){
 const n=points.length,t=points.map(p=>p[0]),v=points.map(p=>p[1]),m=new Float64Array(n)
 if(n>2){
  const c=new Float64Array(n),d=new Float64Array(n)
  for(let i=1;i<n-1;i++){
   const a=t[i]-t[i-1],b=t[i+1]-t[i],w=2*(a+b)-a*c[i-1]
   c[i]=b/w;d[i]=(6*((v[i+1]-v[i])/b-(v[i]-v[i-1])/a)-a*d[i-1])/w
  }
  for(let i=n-2;i>0;i--)m[i]=d[i]-c[i]*m[i+1]
 }
 const slope=(i,j)=>{const h=t[i+1]-t[i];return (v[i+1]-v[i])/h+(j?h*(m[i]+2*m[i+1])/6:-h*(2*m[i]+m[i+1])/6)}
 const first=slope(0,0),last=slope(n-2,1)
 return x=>{
  if(x<=t[0])return v[0]+(x-t[0])*first
  if(x>=t[n-1])return v[n-1]+(x-t[n-1])*last
  let i=0;while(x>t[i+1])i++
  const h=t[i+1]-t[i],a=(t[i+1]-x)/h,b=1-a
  return a*v[i]+b*v[i+1]+((a*a*a-a)*m[i]+(b*b*b-b)*m[i+1])*h*h/6
 }
}

// Signed distance to a polygon in the plane, with rounded corners.
export function outline(points,r=0){
 const n=points.length
 let area=0
 points.forEach(([a,b],i)=>{const [c,d]=points[(i+1)%n];area+=a*d-c*b})
 const turn=area>0?1:-1
 const pull=(k,by)=>points.map(([a,b],i)=>{
  const p=points[(i+n-1)%n],q=points[(i+1)%n]
  const side=(u,v)=>{const l=hypot(v[0]-u[0],v[1]-u[1]);return [-(v[1]-u[1])/l*turn,(v[0]-u[0])/l*turn]}
  const e=side(p,[a,b]),f=side([a,b],q),s=1+e[0]*f[0]+e[1]*f[1]
  return [a+(e[0]+f[0])*by/s,b+(e[1]+f[1])*by/s]})
 const poly=r?pull(0,r):points
 return (u,v)=>{
  let d=1e9,inside=false
  for(let i=0,j=n-1;i<n;j=i++){
   const [ax,ay]=poly[i],[bx,by]=poly[j],ex=bx-ax,ey=by-ay,wx=u-ax,wy=v-ay
   const t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey)),qx=wx-ex*t,qy=wy-ey*t
   d=min(d,qx*qx+qy*qy)
   if(ay>v!==by>v&&u<ax+(v-ay)/(by-ay)*(bx-ax))inside=!inside
  }
  return (inside?-1:1)*sqrt(d)-r
 }
}

export function gradient(f,p,e=5e-4){
 const [x,y,z]=p,g=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]
 return g.map(v=>v/(2*e))
}
export function normalAt(f,p,e=8e-4){
 const g=gradient(f,p,e),l=hypot(...g)||1
 return [g[0]/l,g[1]/l,g[2]/l]
}
// Walk to the surface, and on the surface to the curve where g is zero.
export function settle(f,p,g=null,steps=5){
 for(let i=0;i<steps;i++){
  const a=f(...p),n=gradient(f,p),nn=n[0]*n[0]+n[1]*n[1]+n[2]*n[2]
  if(!(nn>1e-9))return p
  if(!g){
   if(abs(a)<1e-6)return p
   p=[p[0]-n[0]*a/nn,p[1]-n[1]*a/nn,p[2]-n[2]*a/nn];continue
  }
  const b=g(...p),m=gradient(g,p),mm=m[0]*m[0]+m[1]*m[1]+m[2]*m[2],nm=n[0]*m[0]+n[1]*m[1]+n[2]*m[2],det=nn*mm-nm*nm
  if(abs(a)<1e-6&&abs(b)<1e-6||!(det>1e-7*nn*mm))return p
  const s=(a*mm-b*nm)/det,t=(b*nn-a*nm)/det,move=[0,1,2].map(k=>-s*n[k]-t*m[k]),l=hypot(...move),lim=min(1,.02/(l||1))
  p=[p[0]+move[0]*lim,p[1]+move[1]*lim,p[2]+move[2]*lim]
 }
 return p
}

// Surface nets over the box low..high. Blocks that the surface cannot reach
// are skipped.
export function sample(f,low,high,h){
 const n=[0,1,2].map(i=>ceil((high[i]-low[i])/h)+2),[nx,ny,nz]=n,at=(i,j,k)=>(k*ny+j)*nx+i
 const v=new Float32Array(nx*ny*nz),B=8,reach=B*h*.87*1.9
 for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){
  const c=f(low[0]+(i0+B/2)*h,low[1]+(j0+B/2)*h,low[2]+(k0+B/2)*h),far=abs(c)>reach
  for(let k=k0;k<min(nz,k0+B);k++)for(let j=j0;j<min(ny,j0+B);j++)for(let i=i0;i<min(nx,i0+B);i++)
   v[at(i,j,k)]=far?c:f(low[0]+i*h,low[1]+j*h,low[2]+k*h)
 }
 const points=[],faces=[],own=new Int32Array(v.length).fill(-1),o=[0,1,nx,nx+1].flatMap(a=>[a,a+nx*ny])
 const corner=[[0,0,0],[0,0,1],[1,0,0],[1,0,1],[0,1,0],[0,1,1],[1,1,0],[1,1,1]],edges=[]
 for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)if(corner[a].filter((q,i)=>q!==corner[b][i]).length===1)edges.push([a,b])
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const c=at(i,j,k);let inside=0
  for(let q=0;q<8;q++)if(v[c+o[q]]<0)inside++
  if(!inside||inside===8)continue
  let x=0,y=0,z=0,w=0
  for(const [a,b] of edges){
   const p=v[c+o[a]],q=v[c+o[b]];if(p<0===q<0)continue
   const t=p/(p-q);w++
   x+=mix(corner[a][0],corner[b][0],t);y+=mix(corner[a][1],corner[b][1],t);z+=mix(corner[a][2],corner[b][2],t)
  }
  own[c]=points.length;points.push(settle(f,[low[0]+(i+x/w)*h,low[1]+(j+y/w)*h,low[2]+(k+z/w)*h]))
 }
 const steps=[1,nx,nx*ny]
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const c=at(i,j,k)
  for(let a=0;a<3;a++){
   const s=v[c]<0;if(s===v[c+steps[a]]<0)continue
   const u=steps[(a+1)%3],w=steps[(a+2)%3],q=[own[c-u-w],own[c-w],own[c],own[c-u]]
   if(q.some(t=>t<0))continue
   if(!s)q.reverse()
   // Split along the shorter diagonal.
   const d=(a,b)=>hypot(points[a][0]-points[b][0],points[a][1]-points[b][1],points[a][2]-points[b][2])
   if(d(q[0],q[2])<d(q[1],q[3]))faces.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);else faces.push([q[1],q[2],q[3]],[q[1],q[3],q[0]])
  }
 }
 return {points,faces}
}

// Cut all triangles along g=0. Points close to the curve move onto it first,
// which keeps slivers away.
export function cut(mesh,f,g,h,keep=null){
 const {points,faces}=mesh,held=mesh.held??=new Uint8Array(0),value=points.map(p=>g(...p)),on=new Uint8Array(points.length)
 const busy=i=>held[i]
 for(let i=0;i<points.length;i++){
  if(abs(value[i])>h||busy(i))continue
  const m=gradient(g,points[i]),l=hypot(...m)||1
  if(abs(value[i])/l>.33*h)continue
  const p=settle(f,points[i],g,6)
  if(hypot(p[0]-points[i][0],p[1]-points[i][1],p[2]-points[i][2])<.62*h&&abs(g(...p))<2e-4){points[i]=p;value[i]=0;on[i]=1}
 }
 const cache=new Map(),marks=[...held].concat(new Array(points.length-held.length).fill(0))
 on.forEach((v,i)=>{if(v)marks[i]=1})
 const side=i=>value[i]===0?0:value[i]<0?-1:1
 const between=(a,b)=>{
  if(a>b)[a,b]=[b,a]
  const key=a*4194304+b;let c=cache.get(key)
  if(c===undefined){
   let lo=points[a],hi=points[b],va=value[a],p=lo
   for(let i=0;i<22;i++){p=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2];if(g(...p)<0===va<0)lo=p;else hi=p}
   const s=settle(f,p,g,4),good=hypot(s[0]-p[0],s[1]-p[1],s[2]-p[2])<h
   c=points.length;points.push(good?s:p);value.push(0);marks.push(1);cache.set(key,c)
  }
  return c
 }
 const out=[]
 for(const t of faces){
  const s=t.map(side)
  if(!(s.includes(-1)&&s.includes(1))){out.push(t);continue}
  // Turn the triangle so that a single corner stands alone on its side.
  const lone=s.findIndex((q,i)=>q!==0&&s.every((r,j)=>i===j||r!==q))
  const [a,b,c]=[t[lone],t[(lone+1)%3],t[(lone+2)%3]],sb=side(b),sc=side(c)
  if(sb===0){const q=between(a,c);out.push([a,b,q],[b,c,q])}
  else if(sc===0){const q=between(a,b);out.push([a,q,c],[q,b,c])}
  else{const p=between(a,b),q=between(a,c);out.push([a,p,q],[p,b,c],[p,c,q])}
 }
 mesh.faces=out;mesh.held=Uint8Array.from(marks)
 if(keep!==null)mesh.faces=out.filter(t=>{const v=t.map(side),s=v.find(q=>q!==0)??keep;return s===keep})
 return mesh
}

export const centre=(points,t)=>[0,1,2].map(k=>(points[t[0]][k]+points[t[1]][k]+points[t[2]][k])/3)
export function cross(a,b,c){
 const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
 return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
}

// Reduce the mesh by collapsing edges into one of their ends. The error
// counts both the distance to the old surface and the turn of the normal.
// Curves between two kinds of material only shorten along themselves.
export function reducer(mesh,normals,kinds,weight=.02){
 const {points}=mesh,faces=mesh.faces.map(t=>t.slice()),N=points.length,K=23
 const q=new Float64Array(N*K),around=Array.from({length:N},()=>[]),alive=new Uint8Array(faces.length).fill(1)
 faces.forEach((t,i)=>{for(const v of t)around[v].push(i)})
 const add=(v,n,d,w)=>{const o=v*K
  q[o]+=w*n[0]*n[0];q[o+1]+=w*n[0]*n[1];q[o+2]+=w*n[0]*n[2];q[o+3]+=w*n[1]*n[1];q[o+4]+=w*n[1]*n[2];q[o+5]+=w*n[2]*n[2]
  q[o+6]+=w*d*n[0];q[o+7]+=w*d*n[1];q[o+8]+=w*d*n[2];q[o+9]+=w*d*d}
 for(const t of faces){
  const [a,b,c]=t.map(i=>points[i]),n=cross(a,b,c),l=hypot(...n),area=l/2
  if(!(l>1e-12))continue
  const m=n.map(v=>v/l),d=-(m[0]*a[0]+m[1]*a[1]+m[2]*a[2])
  for(const v of t)add(v,m,d,area)
  // The gradient of each part of the normal over the triangle.
  const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]]
  const x=[e2[1]*m[2]-e2[2]*m[1],e2[2]*m[0]-e2[0]*m[2],e2[0]*m[1]-e2[1]*m[0]],y=[m[1]*e1[2]-m[2]*e1[1],m[2]*e1[0]-m[0]*e1[2],m[0]*e1[1]-m[1]*e1[0]]
  for(let k=0;k<3;k++){
   const s=t.map(i=>normals[i][k]*weight),g=[0,1,2].map(i=>((s[1]-s[0])*x[i]+(s[2]-s[0])*y[i])/l),h=s[0]-(g[0]*a[0]+g[1]*a[1]+g[2]*a[2])
   for(const v of t){
    add(v,g,h,area);const o=v*K+10+k*4
    q[o]+=area*g[0];q[o+1]+=area*g[1];q[o+2]+=area*g[2];q[o+3]+=area*h
   }
  }
  for(const v of t)q[v*K+22]+=area
 }
 // Feature edges: a change of kind, or the edge of the mesh.
 const edge=new Map(),key=(a,b)=>a<b?a*4194304+b:b*4194304+a
 faces.forEach((t,i)=>{for(let k=0;k<3;k++){const e=key(t[k],t[(k+1)%3]);const l=edge.get(e);l?l.push(i):edge.set(e,[i])}})
 const lines=Array.from({length:N},()=>[])
 for(const [e,l] of edge){
  if(l.length===2&&kinds[l[0]]===kinds[l[1]])continue
  const a=floor(e/4194304),b=e%4194304
  lines[a].push(b);lines[b].push(a)
  const d=[0,1,2].map(k=>points[b][k]-points[a][k]),len=hypot(...d)||1
  for(const v of [a,b]){
   const n=normals[v],s=[d[1]*n[2]-d[2]*n[1],d[2]*n[0]-d[0]*n[2],d[0]*n[1]-d[1]*n[0]],r=hypot(...s)||1,m=s.map(t=>t/r)
   add(v,m,-(m[0]*points[a][0]+m[1]*points[a][1]+m[2]*points[a][2]),len*.03)
  }
 }
 const locked=new Uint8Array(N)
 lines.forEach((l,v)=>{
  if(!l.length)return
  if(l.length!==2){locked[v]=1;return}
  const [a,b]=l.map(u=>[0,1,2].map(k=>points[u][k]-points[v][k])),c=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(hypot(...a)*hypot(...b)||1)
  if(c>-.5)locked[v]=1
 })
 const cost=(v,u)=>{
  const p=points[u],n=normals[u],[x,y,z]=p;let e=0
  for(const w of [v,u]){
   const o=w*K
   e+=q[o]*x*x+2*q[o+1]*x*y+2*q[o+2]*x*z+q[o+3]*y*y+2*q[o+4]*y*z+q[o+5]*z*z+2*(q[o+6]*x+q[o+7]*y+q[o+8]*z)+q[o+9]
   for(let k=0;k<3;k++){const r=o+10+k*4,s=n[k]*weight;e+=-2*s*(q[r]*x+q[r+1]*y+q[r+2]*z+q[r+3])+q[o+22]*s*s}
  }
  return e
 }
 const stamp=new Uint32Array(N),heap=[]
 const up=i=>{while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}}
 const push=e=>{heap.push(e);up(heap.length-1)}
 const pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return r}
 const near=v=>{const s=new Set();for(const i of around[v])if(alive[i])for(const w of faces[i])if(w!==v)s.add(w);return s}
 const offer=v=>{if(locked[v])return;for(const u of lines[v].length?lines[v]:near(v))push([cost(v,u),v,u,stamp[v],stamp[u]])}
 let count=faces.length
 // turn: how far a triangle may tilt from its normals, 1 is not at all.
 // longest: no edge may grow beyond this.
 function run(target,turn=.55,longest=9){
  heap.length=0;for(let v=0;v<N;v++)if(around[v].length)offer(v)
  while(count>target&&heap.length){
   const [e,v,u,sv,su]=pop()
   if(stamp[v]!==sv||stamp[u]!==su||locked[v])continue
   if(lines[v].length&&!lines[v].includes(u))continue
   const nu=near(u),both=[...near(v)].filter(w=>nu.has(w)),shared=around[v].filter(i=>alive[i]&&faces[i].includes(u))
   if(both.length!==shared.length||!shared.length)continue
   // No triangle may turn over or become a needle.
   let ok=true
   for(const i of around[v]){
    if(!alive[i]||faces[i].includes(u))continue
    const t=faces[i].map(w=>w===v?u:w),c=cross(...t.map(w=>points[w])),l=hypot(...c)
    const long=max(...[0,1,2].map(k=>hypot(...[0,1,2].map(j=>points[t[k]][j]-points[t[(k+1)%3]][j]))))
    if(l<long*long*.06*turn||long>longest){ok=false;break}
    for(const w of t)if((c[0]*normals[w][0]+c[1]*normals[w][1]+c[2]*normals[w][2])/l<turn){ok=false;break}
    if(!ok)break
   }
   if(!ok)continue
   for(const i of shared){alive[i]=0;count--}
   for(const i of around[v])if(alive[i]){const t=faces[i];t[t.indexOf(v)]=u;around[u].push(i)}
   around[u]=around[u].filter(i=>alive[i]);around[v]=[]
   for(let k=0;k<K;k++)q[u*K+k]+=q[v*K+k]
   if(lines[v].length){
    const other=lines[v].find(w=>w!==u)
    lines[u]=lines[u].filter(w=>w!==v)
    if(other!==undefined){lines[u].push(other);lines[other]=lines[other].map(w=>w===v?u:w)}
    lines[v]=[];stamp[v]++
   }
   stamp[v]++;stamp[u]++
   offer(u);for(const w of near(u)){if(!locked[w]){for(const r of lines[w].length?lines[w].filter(r=>r===u):[u])push([cost(w,r),w,r,stamp[w],stamp[r]])}}
  }
  const map=new Map(),out={points:[],normals:[],faces:[],kinds:[]}
  faces.forEach((t,i)=>{
   if(!alive[i])return
   out.kinds.push(kinds[i]);out.faces.push(t.map(v=>{let k=map.get(v);if(k===undefined){k=out.points.length;map.set(v,k);out.points.push(points[v]);out.normals.push(normals[v])}return k}))
  })
  return out
 }
 return run
}
