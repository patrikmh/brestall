// Seats, dashboard and shelf. Seen through glass, so only the shapes that
// break the light from the other side are here.
import {smax,smin,clamp,mix,ease} from './solid.mjs'
import {kinds} from './kinds.mjs'
import {sheet,sweep,tube,lathe,block,join,moved,round,unit} from './forms.mjs'
const {abs,min,max,sin,cos,hypot,PI}=Math
const K=Object.fromEntries(kinds.map(k=>[k.name,k.id])),span=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))
const brick=(x,y,z,a,b,c,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r,w=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(w,0))+min(max(u,v,w),0)-r}
const tilt=(y,z,y0,z0,a)=>{const c=cos(a),s=sin(a),u=y-y0,v=z-z0;return [u*c-v*s,u*s+v*c]}

export function cabin({s,b,span:_},part,add,one){
 const c={seats:[-.12],bench:-.95,x:.365,tone:'cloth',...s.cabin},hip=c.hip??s.sill+.34,top=b.belt(0)
 const chair=wide=>(x,y,z)=>{
  // Cushion, back with side bolsters, and a separate head restraint.
  let f=brick(x,y,z-.03,wide,.075,.25,.05)-.018*ease(wide*.55,wide,abs(x))
  const [v,w]=tilt(y,z,.02,-.23,-.3)
  const back=brick(x,v-.29,w,wide*mix(1,.86,ease(.2,.55,v)),.3,.055,.045)-.03*ease(wide*.5,wide*.92,abs(x))*ease(.62,.3,v)
  f=smin(f,back,.05)
  return f
 }
 const heads=(xs,wide)=>(x,y,z)=>{const [v,w]=tilt(y,z,.02,-.23,-.3);let f=1;for(const q of xs)f=min(f,brick(x-q,v-.69,w-.006,.125,.075,.04,.036),hypot(abs(x-q)-.05,w)-.0065+max(0,abs(v-.61)-.05));return f}
 const seat=part(chair(.25),[-.31,-.14,-.6],[.31,.72,.32],.021,420,130,{kind:()=>K[c.tone],weight:.02})
 const rest=part(heads([0]),[-.15,.5,-.6],[.15,.85,-.2],.0125,150,50,{kind:()=>K[c.tone],weight:.02})
 for(const z of c.seats)for(const m of [seat,rest])add(...m.map(v=>moved(v,p=>[p[0]+c.x,p[1]+hip,p[2]+z])))
 if(c.bench!==null){
  const wide=c.benchHalf??.6
  const bench=part(chair(wide),[-.02,-.14,-.6],[wide+.06,.72,.32],.024,420,130,{kind:()=>K[c.tone],weight:.02,cuts:[x=>-x]})
  const caps=part(heads([wide*.62]),[wide*.62-.15,.5,-.6],[wide*.62+.15,.85,-.2],.0125,150,50,{kind:()=>K[c.tone],weight:.02})
  for(const m of [bench,caps])add(...m.map(v=>moved(v,p=>[p[0],p[1]+hip+(c.benchUp??0),p[2]+c.bench])))
 }
 // Dashboard from door to door, with a hood over the instruments.
 const z0=s.screen.z-.02,yd=b.belt(s.screen.z-.3)+(c.dash??-.005),half=x=>b.side(yd-.05,z0-.3)-.06
 const deep=c.deep??.5,section=x=>{const e=.05*(x/.7)**4;return [[z0+.03,yd-.03-e],[z0-.12,yd+.012-e],[z0-deep+.12,yd+.02-e],[z0-deep+.02,yd-.01-e],[z0-deep,yd-.06-e],[z0-deep+.05,yd-.2],[z0-deep+.09,yd-.34]]}
 const board=n=>sheet(span(0,1,n).map(t=>{const x=t*half();return section(x).map(([z,y])=>[x,y,z])}),'cabin');add(board(7),board(3))
 const zw=z0-deep-.1,yw=yd-.01
 one(sheet(span(-1,1,8).map(t=>{const x=c.x+t*.19,e=1-abs(t)**3;return [[z0-deep+.2,yd+.012],[z0-deep+.1,yd+.02+.06*e],[z0-deep-.02,yd+.02+.065*e],[z0-deep-.03,yd+.01+.05*e],[z0-deep+.02,yd-.03]].map(([z,y])=>[x,y,z])}),'cabin'))
 // Steering wheel and column.
 const turn=(q,r,d=0)=>{const a=.42,y=r*cos(q),x=r*sin(q);return [c.x+x,yw+y*cos(a)+d*sin(a),zw-y*sin(a)*-1*-1+d*cos(a)]}
 const ring=n=>span(0,2*PI,n).map(q=>turn(q,.183));one(tube(ring(26),.0145,'cabin',7,{caps:false}),tube(ring(14),.0145,'cabin',4,{caps:false}))
 for(const q of [PI/2,-PI/2,PI])one(tube([turn(q,.18),turn(q,.1,.012),turn(q,.02,.02)],.012,'cabin',5))
 one(lathe([[0,-.012],[.05,-.008],[.066,.012],[.05,.04]],14,'cabin',{at:turn(0,0),axis:unit([0,sin(.42),cos(.42)])}))
 one(tube([turn(0,0,.03),[c.x,yw-.05,zw+.16]],.04,'cabin',8))
 // Mirror, console and what covers the luggage.
 const m=s.screen,ym=b.roof(m.z-.62)-.115;add(block([.055,ym,m.z-(ym-m.y)/Math.tan(m.rake*PI/180)-.075],[.13,.058,.022],.01,'cabin'))
 add(block([.055,hip+.02,c.seats[0]+.16],[.13,.2,.72],.03,'cabin'))
 if(c.shelf){const [za,zb,y]=c.shelf;add(sheet([za,zb].map(z=>[0,.5,1].map(t=>[t*(b.side(y,z)-.09),y,z])),'cabin'))}
 if(c.wall!==undefined)add(sheet([s.sill+.05,b.belt(c.wall),b.roof(c.wall)-.12].map(y=>[0,.5,1].map(t=>[t*(b.side(min(y,b.belt(c.wall)),c.wall)-.05-(y>b.belt(c.wall)?.12:0)),y,c.wall])),'cabin'))
 // Belts hang down from the pillars.
 if(c.belts!==false&&s.pillars[0]){const p=s.pillars[0],x0=b.side(top,p.z)-.12;add(sheet([[x0-.13,top+.33],[x0-.02,top-.02],[x0,top-.3]].map(([x,y])=>[-.024,.024].map(o=>[x,y,p.z-.05+o])),'dark'))}
}
