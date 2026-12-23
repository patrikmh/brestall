// The snow on a car, carved as a solid of its own on top of the panels. It is
// softer than the metal below, has a round rim and hangs over the edges.
import {sample,cut,normalAt,settle,reducer,centre,smax,smin,clamp,mix,ease} from './solid.mjs'
import {kinds} from './kinds.mjs'
const {abs,min,max,sqrt,sin,cos,hypot,floor,exp,PI}=Math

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

// style: deep is a car that has stood overnight, swept one that somebody has
// brushed off in a hurry.
export function blanket({s,top},body,style,seed){
 const H=relief(top,s),e=.02,slope=(x,z)=>{const a=(H(x+e,z)-H(x-e,z))/(2*e),b=(H(x,z+e)-H(x,z-e))/(2*e);return 1/sqrt(1+a*a+b*b)}
 const deep=style==='deep',T=deep?.085:.03,nz=140,edge=[]
 // How far out the surface still carries snow, for every station.
 for(let k=0;k<=nz;k++){const z=mix(s.rear,s.front,k/nz);let x=0;while(x<s.half-.01&&slope(x,z)>.6&&H(x,z)>s.sill+.35)x+=.01;edge.push(x)}
 const soft=edge.map((_,k)=>{let a=0,w=0;for(let q=-4;q<=4;q++){const v=edge[clamp(k+q,0,nz)],g=exp(-q*q/9);a+=v*g;w+=g}return min(a/w,edge[k]+.015)})
 const reach=z=>{const v=clamp((z-s.rear)/(s.front-s.rear))*nz,k=min(nz-1,floor(v));return mix(soft[k],soft[k+1],v-k)}
 // Where the glass begins and ends along the middle of the car.
 const {y,z,rake}=s.screen,foot=z+.02,head=z-(s.tall-y-.06)/Math.tan(rake*PI/180)
 const clear=(x,Z)=>{
  if(deep)return 1
  // The windscreen is scraped and the bonnet has shed most of its load.
  const wob=.05*layers(x*2.4,seed,9)
  const front=max(head+.02-Z+wob,Z-foot-.1-wob),back=s.back.rake<80?max(Z-s.back.z-.42-wob,s.back.z-.03-Z):.3
  return min(front,back)
 }
 const height=(x,Z)=>{
  const n=layers(x*1.6+seed,Z*1.6,seed),fine=layers(x*7+seed*3,Z*7,seed+5),lie=ease(.42,.8,slope(x,Z))
  let t=T*(1+.55*n+.14*fine)*mix(.25,1,lie)
  // Warmth from the engine and from the cabin has thinned the bonnet.
  t*=mix(1,deep?.82:.55,ease(foot,foot+.3,Z))
  // Snow slides down and heaps up against the wipers.
  if(deep)t+=.03*exp(-(((Z-foot-.02)/.09)**2))*(1-ease(.5,.75,abs(x)))
  return t
 }
 const solid=(x,Y,Z)=>{
  const t=height(x,Z),wob=.022*layers(Z*3.1,seed+x*.5,3),r=T*1.25+.012
  let f=Y-H(clamp(x,-reach(Z),reach(Z)),Z)-t
  f=smax(f,abs(x)-reach(Z)-(deep?.004:-.025)-wob,r)
  f=smax(f,Z-s.front+.13+.1*(x/.7)**2+wob,r);f=smax(f,s.rear+.05+.05*(x/.7)**2-Z+wob,r)
  if(!deep)f=smax(f,-clear(x,Z),r)
  return f*.8
 }
 const cell=.019,m=sample(solid,[-s.half-.06,s.sill+.3,s.rear-.04],[s.half+.06,s.tall+.16,s.front+.04],cell)
 // Only what sticks up from the car is kept.
 cut(m,solid,(x,Y,Z)=>.0035-body(x,Y,Z),cell,-1)
 cut(m,solid,(x,Y,Z)=>H(clamp(x,-reach(Z),reach(Z)),Z)-.05-Y,cell,-1)
 comb(m,solid)
 const run=reducer(m,m.points.map(p=>normalAt(solid,p,.004)),m.faces.map(()=>0),.02)
 return [run(deep?3000:2200),run(deep?560:420,.3)]
}

// Snow that the wind has packed around the four wheels.
export function berms({s},seed){
 const f=(x,Y,Z)=>{
  let v=1
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x-a*(s.half-.13),w=Z-b*s.axle,d=hypot(u*.86,w*.74),n=layers(x*4+seed,Z*4,seed),h=.075*(1+.9*n)*exp(-((max(0,d-.12)/.17)**2))-.03
   v=min(v,Y-h)
  }
  return v*.75
 }
 const m=sample(f,[-s.half-.5,-.035,-s.axle-.75],[s.half+.5,.16,s.axle+.75],.026)
 cut(m,f,(x,Y)=>-.022-Y,.026,-1)
 comb(m,f,12)
 return reducer(m,m.points.map(p=>normalAt(f,p,.004)),m.faces.map(()=>0),.02)(900)
}
