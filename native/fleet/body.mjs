// The shape of a car as one implicit solid: a lower body and a greenhouse,
// each bounded by a few curves seen from the side, from above and from the
// front. Positive z is forwards, y is up and x is the distance from the
// middle. Everything is in metres.
import {spline,smax,smin,knee,ease,clamp,mix} from './solid.mjs'
const {abs,max,min,sqrt,sin,cos,tan,hypot,exp,PI}=Math
const rad=v=>v*PI/180,sq=v=>v*v,bell=v=>exp(-v*v)

export function shape(s){
 const belt=spline(s.belt),plan=spline(s.plan),roof=spline(s.roof),nose=spline(s.nose),tail=spline(s.tail)
 const crease=s.crease?spline(s.crease):null,fold=s.fold?spline(s.fold):null,crown=spline(s.crown??[[-2,.05],[2,.05]])
 const ridge=s.ridge?spline(s.ridge):null,{front,rear,axle,wheel}=s,arch=s.arch??wheel*1.13
 const rake=rad(s.screen.rake),back=rad(s.back.rake)
 const wheelZ=z=>abs(abs(z)-axle)
 // Distance from the centre of the nearest wheel, seen from the side.
 const hub=(y,z)=>hypot(wheelZ(z)+(z<0?s.archBack??0:0),y-(s.archY??wheel))
 const flare=s.flare??{out:.014,wide:.075}
 const side=(y,z)=>{
  const h=hub(y,z),close=bell(max(0,h-arch)/.16)
  let x=plan(z)
  const lo=max(0,s.waist-y)/(s.waist-s.sill)
  x-=s.tuck*lo**2.1*(1-.72*close)
  x-=(s.bulge??.05)*max(0,y-s.waist)**2
  if(crease){const c=crease(z);x-=(s.lean??.5)*knee(y-c,s.creaseR??.011)*(s.creaseFade?s.creaseFade(z):1)}
  if(fold){
   // A hollow above a crisp lower edge that catches the light.
   const t=y-fold(z),k=t>0?bell(t/(s.foldTall??.13)):bell(t/.02)
   x-=(s.foldDeep??.016)*k*ease(s.foldSpan[0],s.foldSpan[0]+.35,z)*(1-ease(s.foldSpan[1]-.35,s.foldSpan[1],z))
  }
  x+=flare.out*bell(max(0,h-arch-(flare.flat??0))/flare.wide)*(1-ease(s.waist+.13,s.waist+.3,y))
  return s.flank?s.flank(x,y,z):x
 }
 const deck=(x,z)=>{
  const p=plan(z),u=x/p
  let y=belt(z)+crown(z)*(1-u*u)
  if(ridge&&z>.3){const r=ridge(z);y-=(s.ridgeDrop??.17)*knee(x-r,.014)}
  return s.lid?s.lid(y,x,z):y
 }
 const bow=(x,b)=>b[0]*(x/s.plan0)**2+b[1]*(x/s.plan0)**4
 const face=(x,y)=>front+nose(y)-bow(x,s.noseBow??[.08,.05])
 const end=(x,y)=>rear+tail(y)+bow(x,s.tailBow??[.05,.04])
 const cs=cos(rake),sn=sin(rake),cb=cos(back),sb=sin(back)
 const sideG=(x,y,z)=>{
  const b=belt(z),t=y-b
  return x-(side(b,z)-(s.inset??.028)-(s.tumble??.38)*t-(s.barrel??.35)*max(0,t)**2)-(s.cheek?s.cheek(y,z):0)
 }
 const roofG=(x,y,z)=>y-(roof(z)-(s.roofCrown??.045)*(x/.6)**2)
 const screen=(x,y,z)=>{
  const a=y-s.screen.y,b=z-s.screen.z,along=a*sn-b*cs
  return a*cs+b*sn+(s.screen.wrap??.13)*sn*(x/.65)**2+(s.screen.curve??.06)*(along-.4)**2
 }
 const glassBack=(x,y,z)=>{
  const a=y-s.back.y,b=z-s.back.z,along=a*sb+b*cb
  return a*cb-b*sb+(s.back.wrap??.12)*sb*(x/.65)**2+(s.back.curve??.08)*(along-.25)**2
 }
 const r={corner:.42,tailCorner:.36,lip:.13,shoulder:.07,roofSide:.17,header:.3,rearHeader:.12,pillar:.1,base:.035,rearPillar:.13,tailLip:.1,...s.round}
 const lower=(x,y,z)=>{
  const a=x-side(y,z),b=z-face(x,y),c=end(x,y)-z
  let f=smax(a,b,r.corner);f=smax(f,c,r.tailCorner)
  // The edge of the bonnet is softer in front than along the doors.
  const top=y-deck(x,z),k=mix(r.shoulder,r.lip,ease(1.1,front-.25,z))
  return smax(f,top,z<rear+.7?mix(r.tailLip,k,ease(rear+.25,rear+.7,z)):k)
 }
 const upper=(x,y,z)=>{
  let f=smax(screen(x,y,z),roofG(x,y,z),r.header)
  f=smax(f,glassBack(x,y,z),r.rearHeader)
  f=smax(f,sideG(x,y,z),mix(r.pillar,mix(r.roofSide,r.rearPillar,ease(-.6,-1.3,z)),ease(1,.3,z)))
  // Below the glass the tailgate carries on in the surface of the tail.
  f=smax(f,end(x,y)-z+.004+.05*ease(-.02,-.1,y-belt(z)),.05)
  return max(f,belt(z)-.12-y)
 }
 const solid=(x,y,z)=>{
  x=abs(x)
  let f=smin(lower(x,y,z),upper(x,y,z),r.base)
  return s.extra?s.extra(f,x,y,z,api):f
 }
 const screenRun=(x,y,z)=>(y-s.screen.y)*sn-(z-s.screen.z)*cs,backRun=(x,y,z)=>(y-s.back.y)*sb+(z-s.back.z)*cb
 const api={s,screenRun,backRun,nose,tail,front,rear,axle,wheel,wheelZ,belt,plan,roof,crease,fold,side,deck,face,end,sideG,roofG,screen,glassBack,lower,upper,hub,arch,solid}
 return api
}
