// How much open sky every point of a car sees, traced against its own
// triangles. Rays that end on the ground count as open, except under the car.
import {clamp} from './solid.mjs'
const {abs,min,max,sqrt,sin,cos,hypot,PI,floor}=Math

export function tracer(tris){
 // tris: Float64Array of nine numbers per triangle. Median split tree.
 const n=tris.length/9,order=Int32Array.from({length:n},(_,i)=>i),mid=new Float64Array(n*3),box=[],kids=[]
 for(let i=0;i<n;i++)for(let k=0;k<3;k++)mid[i*3+k]=(tris[i*9+k]+tris[i*9+3+k]+tris[i*9+6+k])/3
 const build=(a,b)=>{
  const id=kids.length,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],cl=[1e9,1e9,1e9],ch=[-1e9,-1e9,-1e9]
  kids.push([a,b,-1]);box.push(0)
  for(let i=a;i<b;i++){const t=order[i];for(let k=0;k<3;k++){for(let c=0;c<9;c+=3){const v=tris[t*9+c+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}const m=mid[t*3+k];if(m<cl[k])cl[k]=m;if(m>ch[k])ch[k]=m}}
  box[id]=[...lo,...hi]
  if(b-a>4){
   const w=[0,1,2].map(k=>ch[k]-cl[k]),axis=w.indexOf(max(...w)),cut=(cl[axis]+ch[axis])/2
   let i=a,j=b-1
   while(i<=j){if(mid[order[i]*3+axis]<cut)i++;else{const t=order[i];order[i]=order[j];order[j]=t;j--}}
   if(i===a||i===b)i=a+b>>1
   const l=build(a,i),r=build(i,b);kids[id]=[l,r,1]
  }
  return id
 }
 build(0,n)
 const B=Float64Array.from(box.flat()),C=Int32Array.from(kids.flat()),stack=new Int32Array(96)
 // True if anything is hit between near and far.
 return (ox,oy,oz,dx,dy,dz,near,far)=>{
  const ix=1/dx,iy=1/dy,iz=1/dz;let s=0;stack[s++]=0
  while(s){
   const q=stack[--s],b=q*6
   let t0=(B[b]-ox)*ix,t1=(B[b+3]-ox)*ix,lo=min(t0,t1),hi=max(t0,t1)
   t0=(B[b+1]-oy)*iy;t1=(B[b+4]-oy)*iy;lo=max(lo,min(t0,t1));hi=min(hi,max(t0,t1))
   t0=(B[b+2]-oz)*iz;t1=(B[b+5]-oz)*iz;lo=max(lo,min(t0,t1));hi=min(hi,max(t0,t1))
   if(hi<max(lo,near)||lo>far)continue
   if(C[q*3+2]===1){stack[s++]=C[q*3];stack[s++]=C[q*3+1];continue}
   for(let i=C[q*3];i<C[q*3+1];i++){
    const o=order[i]*9,ax=tris[o],ay=tris[o+1],az=tris[o+2],ux=tris[o+3]-ax,uy=tris[o+4]-ay,uz=tris[o+5]-az,vx=tris[o+6]-ax,vy=tris[o+7]-ay,vz=tris[o+8]-az
    const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,det=ux*px+uy*py+uz*pz
    if(abs(det)<1e-14)continue
    const f=1/det,wx=ox-ax,wy=oy-ay,wz=oz-az,u=(wx*px+wy*py+wz*pz)*f;if(u<0||u>1)continue
    const qx=wy*uz-wz*uy,qy=wz*ux-wx*uz,qz=wx*uy-wy*ux,v=(dx*qx+dy*qy+dz*qz)*f;if(v<0||u+v>1)continue
    const t=(vx*qx+vy*qy+vz*qz)*f;if(t>near&&t<far)return true
   }
  }
  return false
 }
}
const dirs=Array.from({length:72},(_,i)=>{const r=sqrt((i+.5)/72),a=i*2.399963;return [r*cos(a),r*sin(a),sqrt(1-r*r)]})
export function openness(points,normals,hit,half,length,twoSided=()=>false){
 return points.map((p,i)=>{
  const look=n=>{
   const u=abs(n[1])<.9?[n[2],0,-n[0]]:[0,-n[2],n[1]],l=hypot(...u),a=u.map(v=>v/l),b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]]
   let sum=0
   for(const [x,y,z] of dirs){
    const d=[0,1,2].map(k=>a[k]*x+b[k]*y+n[k]*z),o=p.map((v,k)=>v+n[k]*.0035)
    if(hit(...o,...d,.0008,1.6))continue
    if(d[1]>=0){sum++;continue}
    const t=max(0,o[1])/max(.03,-d[1]),gx=abs(o[0]+d[0]*t)-half+.12,gz=abs(o[2]+d[2]*t)-length+.28,away=hypot(max(gx,0),max(gz,0))+min(max(gx,gz),0),e=clamp((away+.31)/1.1)
    sum+=.06+.94*e*e*(3-2*e)
   }
   return sum/dirs.length
  }
  return twoSided(i)?max(look(normals[i]),look(normals[i].map(v=>-v))):look(normals[i])
 })
}
