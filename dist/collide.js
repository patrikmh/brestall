// Boxes that run into each other, seen from above. A box has a middle x and z,
// half its width w and half its length l, and a heading yaw as the cars have.
// What can move also has a mass and what it takes to turn it: turn is the
// square of its radius of gyration. Only numbers here, so it can be tested.
const {abs,cos,sin,hypot,max,min}=Math

const clip=[],spare=[]
// The part of b that lies inside a: cut b with the four sides of a.
function shared(a,ca,sa,b,cb,sb){
 let from=clip,to=spare;from.length=0
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const u=i*b.w,v=j*b.l,dx=b.x+u*cb+v*sb-a.x,dz=b.z-u*sb+v*cb-a.z
  from.push([dx*ca-dz*sa,dx*sa+dz*ca])
 }
 for(const [k,s,edge] of [[0,1,a.w],[0,-1,a.w],[1,1,a.l],[1,-1,a.l]]){
  to.length=0
  for(let i=0;i<from.length;i++){
   const p=from[i],q=from[(i+1)%from.length],d=edge-s*p[k],e=edge-s*q[k]
   if(d>=0)to.push(p)
   if(d>=0!==e>=0){const t=d/(d-e);to.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}
  }
  [from,to]=[to,from]
 }
 return from
}
// Where two boxes overlap: the shortest way out of b for a, how far it is, the
// middle of the patch where they touch and how wide that patch is. vx, vz is how
// a moves past b. At speed a is well inside b before anybody notices, and then
// the side that it came in through counts, not the one that is closest.
export function overlap(a,b,vx=0,vz=0){
 const ca=cos(a.yaw||0),sa=sin(a.yaw||0),cb=cos(b.yaw||0),sb=sin(b.yaw||0),dx=a.x-b.x,dz=a.z-b.z
 const c=abs(ca*cb+sa*sb),s=abs(sa*cb-ca*sb)
 const p=dx*cb-dz*sb,q=dx*sb+dz*cb,o0=b.w+a.w*c+a.l*s-abs(p);if(o0<=0)return null
 const o1=b.l+a.w*s+a.l*c-abs(q);if(o1<=0)return null
 const r=dx*ca-dz*sa,t=dx*sa+dz*ca,o2=a.w+b.w*c+b.l*s-abs(r);if(o2<=0)return null
 const o3=a.l+b.w*s+b.l*c-abs(t);if(o3<=0)return null
 // A side of the standing box is a steadier choice than one of the moving.
 const swift=min(o0,o1,o2,o3)>.07&&hypot(vx,vz)>2;let depth=0,nx=0,nz=0,best=1e9
 for(const [o,x,z,way,late] of [[o0,cb,-sb,p,0],[o1,sb,cb,q,0],[o2,ca,-sa,r,.004],[o3,sa,ca,t,.004]]){
  const k=way<0?-1:1,score=swift?o/max(.05,-(vx*x+vz*z)*k):o+late
  if(score<best){best=score;depth=o;nx=x*k;nz=z*k}
 }
 const poly=shared(a,ca,sa,b,cb,sb);let u=0,v=0,lo=1e9,hi=-1e9
 if(!poly.length)return {nx,nz,depth,x:b.x,z:b.z,wide:0}
 const tu=-nz*ca-nx*sa,tv=-nz*sa+nx*ca
 for(const [i,j] of poly){u+=i;v+=j;const k=i*tu+j*tv;lo=min(lo,k);hi=max(hi,k)}
 u/=poly.length;v/=poly.length
 return {nx,nz,depth,x:a.x+u*ca+v*sa,z:a.z-u*sa+v*ca,wide:hi-lo,patch:poly}
}
// The corners of a car are round. A post that meets one of them slips off and
// pushes the car aside, where a square corner would have stopped it dead. Gives
// back nothing when the round corner has not reached the post yet.
export function slipOff(a,h,r=.42){
 const c=cos(a.yaw||0),s=sin(a.yaw||0),dx=h.x-a.x,dz=h.z-a.z,su=Math.sign(dx*c-dz*s),sv=Math.sign(dx*s+dz*c),poly=h.patch,n=poly?.length??0;if(!n)return h
 for(const [u,v] of poly)if(su*u<a.w-r||sv*v<a.l-r)return h
 const cu=su*(a.w-r),cv=sv*(a.l-r);let best=1e9,pu=0,pv=0
 for(let i=0;i<n;i++){
  const [u,v]=poly[i],[p,q]=poly[(i+1)%n],eu=p-u,ev=q-v,t=max(0,min(1,((cu-u)*eu+(cv-v)*ev)/(eu*eu+ev*ev||1))),x=u+eu*t,y=v+ev*t,d=hypot(x-cu,y-cv)
  if(d<best){best=d;pu=x;pv=y}
 }
 if(best>=r||best<1e-6)return best>=r?null:h
 const nu=(cu-pu)/best,nv=(cv-pv)/best
 h.nx=nu*c+nv*s;h.nz=nv*c-nu*s;h.depth=r-best;h.x=a.x+pu*c+pv*s;h.z=a.z-pu*s+pv*c;return h
}
// How far it is between two boxes, or less than nothing when they overlap.
export function gapBetween(a,b){
 const h=overlap(a,b);if(h)return -h.depth
 let best=1e9
 for(const [p,q] of [[a,b],[b,a]]){
  const cp=cos(p.yaw||0),sp=sin(p.yaw||0),cq=cos(q.yaw||0),sq=sin(q.yaw||0)
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const u=i*q.w,v=j*q.l,dx=q.x+u*cq+v*sq-p.x,dz=q.z-u*sq+v*cq-p.z,x=dx*cp-dz*sp,z=dx*sp+dz*cp
   best=min(best,hypot(max(0,abs(x)-p.w),max(0,abs(z)-p.l)))
  }
 }
 return best
}

// The two bodies push each other apart where they touch, and rub against each
// other. A body has the place of its centre of mass x and z, speed vx and vz,
// omega, mass and turn. Without a mass it stands still. Gives back how fast
// they met.
export function bump(a,b,h,{bounce=.12,grip=.3}={}){
 const {nx,nz}=h,ax=h.x-a.x,az=h.z-a.z,bx=b?h.x-b.x:0,bz=b?h.z-b.z:0
 const ma=1/a.mass,mb=b?.mass?1/b.mass:0,ia=ma/a.turn,ib=mb?mb/b.turn:0
 // A place r from the middle moves with v + omega*(r.z, -r.x).
 const u=a.vx+a.omega*az-(mb?b.vx+b.omega*bz:0),w=a.vz-a.omega*ax-(mb?b.vz-b.omega*bx:0)
 const closing=-(u*nx+w*nz);if(closing<=0)return 0
 const armA=nx*az-nz*ax,armB=nx*bz-nz*bx
 const push=(1+bounce)*closing/(ma+mb+armA*armA*ia+armB*armB*ib)
 const tx=-nz,tz=nx,sideA=tx*az-tz*ax,sideB=tx*bz-tz*bx,slide=u*tx+w*tz
 const rub=max(-grip*push,min(grip*push,-slide/(ma+mb+sideA*sideA*ia+sideB*sideB*ib)))
 const jx=nx*push+tx*rub,jz=nz*push+tz*rub
 a.vx+=jx*ma;a.vz+=jz*ma;a.omega+=(jx*az-jz*ax)*ia
 if(mb){b.vx-=jx*mb;b.vz-=jz*mb;b.omega-=(jx*bz-jz*bx)*ib}
 return closing
}
