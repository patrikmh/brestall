// Everything that is fitted to the shell of a parked car: which part of the
// surface is glass, lamp or plastic, where the doors open, and the loose
// parts from the wheels to the wipers.
import {spline,outline,smax,smin,ease,clamp,mix,settle} from './solid.mjs'
import {kinds} from './kinds.mjs'
import {sheet,sweep,tube,lathe,block,join,moved,round,unit,plus,minus,times,dot} from './forms.mjs'
import {wheel} from './wheels.mjs'
import {cabin} from './cabin.mjs'
const {abs,max,min,sqrt,sin,cos,hypot,PI}=Math
const K=Object.fromEntries(kinds.map(k=>[k.name,k.id])),span=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))

export function fittings(s,b){
 const {solid:f,front,rear,axle,belt,side,screen,glassBack,sideG,roofG,screenRun,backRun,hub,arch,face,end}=b
 const w={front:{side:.05,top:.07,base:.03},rear:{side:.085,top:.1,base:.06},side:{top:.068,screen:.1,back:.21,base:.016,r:.08},...s.glass}
 const cuts=[],lines=[],regions=[]
 // Later regions lie on top of earlier ones.
 const region=(kind,g)=>{cuts.push(g);regions.push([typeof kind==='string'?K[kind]:kind,g])}
 const on=(kind,g)=>regions.push([K[kind],g])

 // Windows follow the pillars at a fixed distance.
 const wind=(x,y,z)=>max(smax(sideG(x,y,z)+w.front.side,roofG(x,y,z)+w.front.top,.07),w.front.base-screenRun(x,y,z),-.09-screen(x,y,z))
 const hind=w.rear&&((x,y,z)=>max(smax(sideG(x,y,z)+w.rear.side,roofG(x,y,z)+w.rear.top,.09),w.rear.base-backRun(x,y,z),-.09-glassBack(x,y,z)))
 const pane=(x,y,z)=>{
  const {top,screen:c,back,base,r}=w.side
  let g=smax(roofG(x,y,z)+top,screen(x,y,z)+c,r);g=smax(g,glassBack(x,y,z)+back,w.side.r2??r)
  if(w.side.cut)g=smax(g,w.side.cut(y,z),r)
  return smax(g,belt(z)+base-y,r*.75)
 }
 const low=(k,g)=>k&&region(k,g)
 // Lower trim first, then glass, then lamps.
 if(s.sills)region('plastic',(x,y,z)=>y-s.sills(z,b))
 for(const t of s.trims??[])region(t.kind,(x,y,z)=>t.g(x,y,z,b))
 region('rubber',(x,y,z)=>x>.3?pane(x,y,z)-.014:.2)
 region('glass',(x,y,z)=>x>.3?pane(x,y,z):.2)
 for(const p of s.pillars){const band=(x,y,z)=>max(abs(z-p.z-p.lean*(y-belt(z)))-p.w,pane(x,y,z)-(p.w>.02?.0139:0));cuts.push((x,y,z)=>x>.3&&y>.7?abs(z-p.z-p.lean*(y-belt(z)))-p.w:.2);on(p.kind??'gloss',(x,y,z)=>x>.3?band(x,y,z):.2)}
 // Black panel under the windscreen, where the wipers sit.
 const cowlAt=x=>s.screen.z+(s.cowl??.06)-(s.screen.wrap??.13)*.95*(x/.65)**2
 region('plastic',(x,y,z)=>z>s.screen.z-.4?max(z-cowlAt(x),x-(s.cowlHalf??.69),screenRun(x,y,z)-w.front.base,s.screen.z-.36-z,.72-y):.2)
 region('rubber',(x,y,z)=>wind(x,y,z)-.008);region('glass',wind)
 if(hind){region('rubber',(x,y,z)=>hind(x,y,z)-.01);region('glass',hind)}

 // Lamps and openings are drawn on a plane turned towards the corner.
 const turned=(deg,e)=>{const c=cos(deg*PI/180),q=sin(deg*PI/180),o=e>0?front:rear;return {u:(x,z)=>x*c-e*(z-o)*q,at:(u,t)=>[u*c+t*q,o+e*(t*c-u*q)],dir:[-q,0,-e*c]}}
 const facing=[]
 for(const l of [...s.openings??[],...s.lamps]){
  const e=l.rear?-1:1,t=turned(l.angle??0,e),g=outline(l.poly,l.r??.015),reach=l.reach??(e>0?axle+.2:-axle-.2)
  const G=(x,y,z)=>e*(z-reach)>0?g(t.u(x,z),y):.2
  region(l.kind,G)
  for(const q of l.parts??[]){const h=outline(q.poly,q.r??.006);region(q.kind,(x,y,z)=>e*(z-reach)>0?max(h(t.u(x,z),y),g(t.u(x,z),y)):.2)}
  facing.push({...l,e,t,g,G})
 }
 const kindAt=(x,y,z,n)=>{let k=0;for(const [id,g] of regions)if(g(x,y,z)<0)k=id;return k}

 // Shut lines. Doors are curves of z over y.
 const d=s.doors,line=(q,when,more={})=>lines.push({q,when,...more}),flat=(x,y,z,n)=>x>.4&&n[0]>.25
 if(d){
  const curves=d.map(c=>typeof c==='function'?y=>c(y,b):spline(c)),foot=s.sill+(s.doorFoot??.055),head=w.side.top-.036
  const zA=curves[0],zC=curves.at(-1)
  const frame=(x,y,z)=>pane(x,y,z)-(s.frame??.036)
  for(const [i,c] of curves.entries())line((x,y,z)=>z-c(y),(x,y,z,n)=>flat(x,y,z,n)&&y>foot&&frame(x,y,z)<.0005+(y<belt(z)?1:0)&&(y<belt(z)+.02||i>0&&i<curves.length-1&&pane(x,y,z)>0))
  line(frame,(x,y,z,n)=>x>.3&&y>belt(z)+.004&&z<zA(y)+.5&&z>zC(y)-.6)
  line((x,y,z)=>y-foot-(s.footRise?.(z)??0),(x,y,z,n)=>flat(x,y,z,n)&&z<zA(y)&&z>zC(y))
 }
 for(const l of s.lines??[])line((x,y,z)=>l.q(x,y,z,b),(x,y,z,n)=>l.when(x,y,z,n,b),l)
 // Bonnet: along the wings and across above the lamps.
 if(s.bonnet){
  const edge=spline(s.bonnet.side),nose=x=>s.bonnet.front-(s.bonnet.bow??.12)*(x/.7)**2
  line((x,y,z)=>x-edge(z),(x,y,z,n)=>n[1]>.3&&z<nose(x)&&z>cowlAt(x)-.02)
  line((x,y,z)=>z-nose(x),(x,y,z,n)=>x<edge(z)&&n[1]>.2)
 }
 for(const l of s.hatches??[]){
  // Outlines seen from behind or from the front.
  const g=outline(l.poly,l.r??.05),e=l.rear?-1:1
  line((x,y,z)=>g(x,y),(x,y,z,n)=>n[2]*e>.12&&(!l.when||l.when(x,y,z,n,b)))
 }
 const floor=(x,y,z)=>s.sill+(s.floor?.(z)??0)

 // Find the surface along a ray.
 const probe=(o,dir,far=1.4)=>{
  let a=0,step=.012;const at=t=>plus(o,dir,t)
  while(a<far&&f(...at(a))>0)a+=step
  if(a>=far)return null
  let lo=a-step,hi=a;for(let i=0;i<16;i++){const c=(lo+hi)/2;if(f(...at(c))>0)lo=c;else hi=c}
  return at(hi)
 }
 const onSide=(y,z)=>probe([s.half+.25,y,z],[-1,0,0]),onTop=(x,z)=>probe([x,s.tall+.2,z],[0,-1,0]),onEnd=(x,y,e)=>probe([x,y,e>0?front+.2:rear-.2],[0,0,-e])
 const onLamp=(l,u,y)=>{const [x,z]=l.t.at(u,.5);return probe([x,y,z],l.t.dir,1.2)}
 const api={s,b,f,w,K,probe,onSide,onTop,onEnd,onLamp,pane,wind,hind,facing,span,cowlAt}

 function loose({part,pour,out}){
  const {near,far,middle}=out,one=out.one={p:[],n:[],k:[],f:[]},farOne=out.farOne={p:[],n:[],k:[],f:[]};out.middleOne={p:[],n:[],k:[],f:[]}
  const add=(m,to=near)=>m&&pour(to,m)
  // Wheels. Turned a little so that no two show the same spoke.
  out.wheels=wheel(s,part);api.wheels=out.wheels
  // Liners behind the wheels and a floor.
  const X=s.half
  for(const e of [-1,1]){
   const z0=e*axle,R=arch+.012,cy=s.archY??s.wheel
   const ring=span(.03*PI,.97*PI,14).map(t=>{const x=(onSide(cy+(R+.014)*sin(t),z0+(R+.014)*cos(t))?.[0]??X)-.016;return [[x,R-.004],[x-.04,R],[X-.33,R]].map(([x,r])=>[x,cy+r*sin(t),z0+r*cos(t)])})
   const shut=sheet(span(.03*PI,.97*PI,8).map(t=>[[X-.33,cy+R*sin(t),z0+R*cos(t)],[X-.33,cy-.02,z0]]),'dark',{flip:true}),tent=sheet(ring.filter((_,i)=>i%2===0).map(r=>[r[0],r[2]]),'dark',{flip:true})
   add(sheet(ring,'dark',{flip:true}));add(shut);add(tent,middle);add(shut,middle);add(tent,far)
  }
  const y0=s.sill+.035
  add(sheet(span(rear+.12,front-.12,10).map(z=>{const q=abs(abs(z)-axle)<arch+.05?X-.34:(onSide(y0,z)?.[0]??.5)-.025;return [0,.4,1].map(t=>[t*q,y0,z])}),'dark',{flip:true}))
  for(const o of [middle,far])add(sheet(span(rear+.2,front-.2,4).map(z=>[0,1].map(t=>[t*((onSide(y0,z)?.[0]??.5)-.06),y0,z])),'dark',{flip:true}),o)
  // Parts behind the lenses and slats in the openings.
  for(const l of facing){
   l.fit?.({l,api,part,add:(m,rough=m)=>{add(m);if(rough)add(rough,middle)}})
  }
  // A part is one mesh, or a fine and a coarse one.
  const both=(list,...to)=>{for(const m of list??[]){const l=Array.isArray(m)?m:[m,m];l.forEach((v,i)=>v&&to[i]&&add(v,to[i]))}}
  both(s.parts?.(api,part),near,middle,far);both(s.single?.(api,part),one,out.middleOne,farOne)
  cabin(api,part,(m,rough=null)=>{add(m);if(rough)add(rough,middle)},(m,rough=null)=>{add(m,one);if(rough)add(rough,out.middleOne)})
 }
 return {cuts,kindAt,lines,floor,loose,api}
}
