// The snow on a car, carved as a solid of its own on top of the panels. It is
// softer than the metal below, has a round rim and hangs over the edges.
import {sample,cut,normalAt,settle,reducer,smax,clamp,mix,ease,cross} from './solid.mjs'
const {abs,min,max,sqrt,floor,exp,hypot,PI}=Math

// Smooth noise with values around 0, about one bump per unit.
const roll=(i,j,s)=>{let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(s,1274126177);n=Math.imul(n^n>>>13,1103515245);return ((n^n>>>16)>>>0)/4294967296-.5}
export function noise(x,y,s=1){
 const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10)
 return mix(mix(roll(i,j,s),roll(i+1,j,s),a),mix(roll(i,j+1,s),roll(i+1,j+1,s),a),b)
}
const layers=(x,y,s)=>noise(x,y,s)+.5*noise(x*2.1+7,y*2.1,s+1)+.25*noise(x*4.3,y*4.3+3,s+2)

// The upper side of the car on a grid with rounded steps between the points.
function relief(top,s){
 const {nx,nz}=top,h=Float64Array.from(top.h,v=>v/1e4),at=(i,k)=>h[min(nz-1,max(0,k))*nx+min(nx-1,abs(i))]
 const w=(t)=>[((2-t)*t-1)*t/2,((3*t-5)*t*t+2)/2,((4-3*t)*t+1)*t/2,(t-1)*t*t/2]
 return (x,z)=>{
  const u=abs(x)/s.half*(nx-1),v=(z-s.rear)/(s.front-s.rear)*(nz-1),i=floor(u),k=floor(v),a=w(u-i),b=w(v-k);let r=0
  for(let q=0;q<4;q++)for(let p=0;p<4;p++)r+=at(i+p-1,k+q-1)*a[p]*b[q]
  return r
 }
}

// Even out the edge that the cuts have left.
function comb(m,f,times=8){
 const next=new Map(),count=new Map(),key=(a,b)=>a<b?a*4194304+b:b*4194304+a
 for(const t of m.faces)for(let k=0;k<3;k++){const e=key(t[k],t[(k+1)%3]);count.set(e,(count.get(e)??0)+1)}
 for(const [e,n] of count)if(n===1)for(const [a,b] of [[floor(e/4194304),e%4194304],[e%4194304,floor(e/4194304)]]){const l=next.get(a);l?l.push(b):next.set(a,[b])}
 for(let i=0;i<times;i++){
  const moved=[...next].filter(([,l])=>l.length===2).map(([v,l])=>[v,m.points[v].map((c,k)=>c*.4+.3*(m.points[l[0]][k]+m.points[l[1]][k]))])
  for(const [v,p] of moved)m.points[v]=p
 }
 for(const v of next.keys())m.points[v]=settle(f,m.points[v],null,3)
 return m
}

// Even out the relief, the way a thick layer hides what lies below it.
function calm(top,s,wide){
 const {nx,nz}=top,dx=s.half/(nx-1),dz=(s.front-s.rear)/(nz-1);let h=Float64Array.from(top.h)
 const run=(step,n,m,at)=>{
  const r=Math.ceil(2.4*wide/step),w=Array.from({length:2*r+1},(_,i)=>exp(-(((i-r)*step/wide)**2))),o=new Float64Array(h.length)
  for(let k=0;k<m;k++)for(let i=0;i<n;i++){
   let a=0,q=0;const own=h[at(i,k)];if(!own)continue
   // A step down at the edge of the car is not a hollow, so leave it out.
   for(let j=-r;j<=r;j++){const v=h[at(i+j,k)];if(!v||own-v>1600)continue;a+=v*w[j+r];q+=w[j+r]}
   o[at(i,k)]=q?a/q:own
  }
  h=o
 }
 run(dx,nx,nz,(i,k)=>k*nx+min(nx-1,abs(i)));run(dz,nz,nx,(k,i)=>min(nz-1,max(0,k))*nx+i)
 return {nx,nz,h:Array.from(h,(v,i)=>max(v,top.h[i]))}
}
// deep: a car that has stood overnight. buried: one that nobody has touched
// for a week. swept: brushed off in a hurry. thawed: swept, and then left with
// the engine running. Thinner layers than these are drawn on the paint.
const looks={
 deep:{thick:.125,calm:.05,over:.018,cell:.02,near:3000,far:560},
 buried:{thick:.235,calm:.1,over:.034,cell:.024,near:2800,far:560},
 swept:{thick:.062,calm:.02,over:-.03,cell:.018,near:2600,far:440},
 thawed:{thick:.05,calm:.02,over:-.035,cell:.018,near:2400,far:420}
}
export function blanket({s,top},body,style,seed){
 const look=looks[style],full=style==='deep'||style==='buried',T=look.thick
 const H=relief(top,s),Hs=look.calm?relief(calm(top,s,look.calm),s):H,e=.02,slope=(x,z)=>{const a=(H(x+e,z)-H(x-e,z))/(2*e),b=(H(x,z+e)-H(x,z-e))/(2*e);return 1/sqrt(1+a*a+b*b)}
 const nz=140,edge=[]
 // How far out the surface still carries snow, for every station.
 for(let k=0;k<=nz;k++){const z=mix(s.rear,s.front,k/nz);let x=0;while(x<s.half-.01&&slope(x,z)>.6&&H(x,z)>s.sill+.35)x+=.01;edge.push(x)}
 const soft=edge.map((_,k)=>{let a=0,w=0;for(let q=-4;q<=4;q++){const v=edge[clamp(k+q,0,nz)],g=exp(-q*q/9);a+=v*g;w+=g}return min(a/w,edge[k]+.015)})
 const reach=z=>{const v=clamp((z-s.rear)/(s.front-s.rear))*nz,k=min(nz-1,floor(v));return mix(soft[k],soft[k+1],v-k)}
 // Where the glass begins and ends along the middle of the car.
 const {y,z,rake}=s.screen,foot=z+.02,head=z-(s.tall-y-.06)/Math.tan(rake*PI/180),steep=s.back.rake>=80
 const crown=mix(head,s.back.z,.45)
 const clear=(x,Z)=>{
  if(full)return 1
  const wob=.05*layers(x*2.4,seed,9),rag=.045*layers(x*6.1+4,Z*6.1,seed+2)
  // The windscreen is scraped. The brush has gone once along each side of the
  // roof and over the edges of the bonnet. A warm engine melts a hole.
  const front=max(head+.03-Z+wob,Z-foot-.07-wob*.6),back=steep?.3:max(Z-s.back.z-.42-wob,s.back.z-.03-Z)
  const roof=Z<foot?s.half*(.66+.10*layers(Z*1.3,seed,4))-abs(x+.05*layers(Z*.7,seed,8)):1
  const side=Z>foot?s.half*(.70+.07*layers(Z*1.9,seed,3))-abs(x)-.10*ease(foot+.1,foot+.7,Z):1,engine=foot+.52
  const hole=style==='thawed'&&Z>foot?hypot(x*.92+.05*layers(Z*2,seed,5),(Z-engine)*1.15)-.50-.09*layers(x*3.1,Z*3.1,seed+7):1
  return min(front,back,roof+rag,side+rag,hole+rag)
 }
 const height=(x,Z)=>{
  const n=layers(x*1.6+seed,Z*1.6,seed),fine=layers(x*7+seed*3,Z*7,seed+5),lie=ease(.42,.8,slope(x,Z))
  let t=T*(1+(full?.34:.6)*n+(full?.07:.16)*fine)*mix(full?.42:.25,1,lie)
  if(full){
   // Wind from the side has moved some of it over to the lee edge.
   t*=1+.16*clamp(x/s.half,-1,1)
   // Thinner over the engine, and heaped up against the wipers.
   t*=mix(1,.86,ease(foot,foot+.3,Z));t+=T*.28*exp(-(((Z-foot-.03)/.12)**2))*(1-ease(.5,.78,abs(x)))
   // A slab on its way down the windscreen has opened a crack along the roof.
   if(style==='buried')t-=T*.34*exp(-(((Z-head-.05-.05*n)/.035)**2))*ease(.75,.5,abs(x))
  }else{
   // What the brush has pushed aside lies in a ridge along the cleared part.
   t*=1+.9*exp(-(((clear(x,Z)-.05)/.05)**2))*(Z<foot?1:.6)
   t*=mix(1,.7,ease(foot,foot+.3,Z))
  }
  return t
 }
 const r=T*1.2+.012,wobble=full?.018:.024
 const solid=(x,Y,Z)=>{
  const R=reach(Z),t=height(x,Z),wob=wobble*layers(Z*3.1,seed+x*.5,3),out=abs(x)-R
  // Hanging snow sinks a little where nothing carries it.
  const drop=full?max(0,out)*.9:0
  let f=Y-Hs(clamp(x,-R,R),Z)-t+drop
  f=smax(f,out-look.over-wob,r)
  // Steep glass holds nothing but a sliver, and that has fallen off.
  f=max(f,(.17-R)*2)
  f=smax(f,Z-s.front+(full?.075:.14)+.1*(x/.7)**2+wob,r);f=smax(f,s.rear+(full?.02:.06)+.05*(x/.7)**2-Z+wob,r)
  if(!full)f=smax(f,-clear(x,Z),r)
  return f*.8
 }
 const m=sample(solid,[-s.half-.08,s.sill+.3,s.rear-.06],[s.half+.08,s.tall+T*2+.08,s.front+.06],look.cell)
 // Only what sticks up from the car is kept.
 cut(m,solid,(x,Y,Z)=>.0035-body(x,Y,Z),look.cell,-1)
 cut(m,solid,(x,Y,Z)=>H(clamp(x,-reach(Z),reach(Z)),Z)-(full?.075:.05)-Y,look.cell,-1)
 comb(m,solid)
 const run=reducer(m,m.points.map(p=>normalAt(solid,p,.004)),m.faces.map(()=>0),.02)
 const near=run(look.near),far=run(look.far,.3)
 // Hats on the mirrors, the spare wheel and whatever else is level.
 for(const [i,q] of (s.perches??[]).entries()){
  const h=min(q.h??1,1)*T*(full?1.05:.9)
  for(const side of q.both===false?[1]:[1,-1]){append(near,cushion(q,h,side,seed+i*3+side,7));append(far,cushion(q,h,side,seed+i*3+side,3))}
 }
 return [near,far]
}
// A dome on a small level place, a little wider than what carries it.
function cushion({x,y,z,w,d,turn=0},h,side,seed,n){
 const points=[],faces=[],c=Math.cos(turn),q=Math.sin(turn)
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const u=i/n*2-1,v=j/n*2-1,a=max(abs(u),abs(v)),l=sqrt(u*u+v*v)||1,k=mix(1,a/l,.72),e=max(0,1-a**3.2)**.62
  const X=u*k*w*1.07,Z=v*k*d*1.07;points.push([side*(x+X*c+Z*q),y-.012*(a>.99)+h*e*(1+.35*noise(u*1.4+seed,v*1.4,seed&31)),z-X*q+Z*c])
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,p=a+n+1,o=p+1;side>0?faces.push([a,p,b],[b,p,o]):faces.push([a,b,p],[b,o,p])}
 const normals=points.map(()=>[0,0,0])
 for(const t of faces){const m=cross(...t.map(i=>points[i]));for(const i of t)for(let k=0;k<3;k++)normals[i][k]+=m[k]}
 return {points,faces,normals:normals.map(v=>{const l=Math.hypot(...v)||1;return v.map(k=>k/l)})}
}
function append(to,m){
 const b=to.points.length;to.points.push(...m.points);to.normals.push(...m.normals);for(const t of m.faces){to.faces.push(t.map(i=>i+b));to.kinds.push(0)}
}
