// Lines and areas on a plan, for the car park and the lake alike.
const {min,max,hypot,floor,ceil,sqrt,atan2}=Math
// Catmull-Rom through the measured points, so the bends come out round.
export function follow(pts,step=2){
 const out=[],at=i=>pts[max(0,min(pts.length-1,i))]
 for(let i=0;i<pts.length-1;i++){
  const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],n=max(1,ceil(hypot(c[0]-b[0],c[1]-b[1])/step))
  for(let j=0;j<n;j++){
   const t=j/n
   out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3)).concat(b[2]+(c[2]-b[2])*t))
  }
 }
 out.push([...pts.at(-1)])
 return out
}
// Signed distance to a polygon, negative inside.
export function polygon(p,x,z){
 let d=1e9,inside=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [ax,az]=p[i],[bx,bz]=p[j],ex=bx-ax,ez=bz-az,wx=x-ax,wz=z-az
  const t=max(0,min(1,(wx*ex+wz*ez)/(ex*ex+ez*ez))),dx=wx-ex*t,dz=wz-ez*t
  d=min(d,dx*dx+dz*dz)
  if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside
 }
 return inside?-sqrt(d):sqrt(d)
}
// Steel rails, as points along the line and the side that the car comes from.
// Each piece is a middle, half its length, its heading and that side.
export const railings=runs=>runs.flatMap(([pts,s])=>{
 const line=follow(pts.map(p=>[...p,0]),2);return line.slice(1).map(([c,d],i)=>{const [a,b]=line[i];return [(a+c)/2,(b+d)/2,hypot(c-a,d-b)/2,atan2(c-a,d-b),s]})
})
// A grid over a whole site, with n cells to the metre, and the ways to draw on it.
export function chart(site,n){
 const W=site.w*n,H=site.h*n,step=1/n
 const box=(xs,zs,pad,visit)=>{
  const i0=max(0,floor((min(...xs)-pad-site.x0)*n)),i1=min(W-1,ceil((max(...xs)+pad-site.x0)*n))
  const j0=max(0,floor((min(...zs)-pad-site.z0)*n)),j1=min(H-1,ceil((max(...zs)+pad-site.z0)*n))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)visit(j*W+i,site.x0+i*step,site.z0+j*step)
 }
 // Only edges close to a cell matter, so go through them one at a time.
 function rim(poly,out,pad){
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [ax,az]=poly[i],[bx,bz]=poly[j],ex=bx-ax,ez=bz-az,ll=ex*ex+ez*ez
   box([ax,bx],[az,bz],pad,(k,x,z)=>{
    const wx=x-ax,wz=z-az,t=max(0,min(1,(wx*ex+wz*ez)/ll)),d=hypot(wx-ex*t,wz-ez*t)
    if(d<out[k])out[k]=d
   })
  }
 }
 // Fill the inside with scan lines.
 function fill(poly,visit){
  const zs=poly.map(p=>p[1])
  for(let j=max(0,ceil((min(...zs)-site.z0)*n));j<=min(H-1,floor((max(...zs)-site.z0)*n));j++){
   const z=site.z0+j*step,cut=[]
   for(let i=0,q=poly.length-1;i<poly.length;q=i++){
    const [ax,az]=poly[i],[bx,bz]=poly[q]
    if(az>z!==bz>z)cut.push(ax+(bx-ax)*(z-az)/(bz-az))
   }
   cut.sort((a,b)=>a-b)
   for(let c=0;c+1<cut.length;c+=2)for(let i=max(0,ceil((cut[c]-site.x0)*n));i<=min(W-1,floor((cut[c+1]-site.x0)*n));i++)visit(j*W+i)
  }
 }
 function read(map,x,z){
  const u=(x-site.x0)*n,v=(z-site.z0)*n,i=max(0,min(W-2,floor(u))),j=max(0,min(H-2,floor(v))),k=j*W+i
  const f=max(0,min(1,u-i)),g=max(0,min(1,v-j))
  return (map[k]*(1-f)+map[k+1]*f)*(1-g)+(map[k+W]*(1-f)+map[k+W+1]*f)*g
 }
 return {W,H,box,rim,fill,read}
}
