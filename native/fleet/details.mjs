// Fittings that several of the parked cars share.
import {outline,smax,smin,ease,clamp,mix,spline,settle} from './solid.mjs'
import {kinds} from './kinds.mjs'
import {sheet,sweep,tube,lathe,block,join,moved,round,unit,plus,minus,times,smooth} from './forms.mjs'
const {abs,max,min,sqrt,sin,cos,tan,hypot,PI}=Math
const K=Object.fromEntries(kinds.map(k=>[k.name,k.id])),span=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))
const brick=(x,y,z,a,b,c,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r,w=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(w,0))+min(max(u,v,w),0)-r}

// Walk along the inside of a lamp outline at a fixed distance from its edge.
function inner(l,d,from,to,n){
 const g=outline(l.poly,l.r??.015),us=l.poly.map(p=>p[0]),out=[]
 for(const u of span(from,to,n)){
  // Highest and lowest point of the lens at this station.
  let lo=null,hi=null
  for(let y=min(...l.poly.map(p=>p[1]));y<=max(...l.poly.map(p=>p[1]));y+=.002)if(g(u,y)<-d){lo??=y;hi=y}
  if(lo!==null)out.push([u,lo,hi])
 }
 return out
}
export function headlamp({units=[],guide='low',size=.034,depth=.05,bezel='dark'}={}){
 return ({l,add,api})=>{
  const at=(u,y,d)=>{const p=api.onLamp(l,u,y);return p&&plus(p,l.t.dir,d)},g=l.g,us=l.poly.map(p=>p[0]),a=min(...us),b=max(...us)
  // Housing: a dark shell a few centimetres behind the lens.
  const rows=inner(l,.003,a+.004,b-.004,12).map(([u,lo,hi])=>span(0,1,4).map(t=>{const y=mix(lo,hi,t),e=min(t,1-t)*2;return at(u,y,.006+depth*min(1,2.6*e)*ease(0,.05,min(u-a,b-u)))})).filter(r=>r.every(Boolean))
  if(rows.length>1)add(sheet(rows,bezel,{flip:true}))
  for(const [i,u] of units.entries()){
   const q=inner(l,.004,u,u+1e-6,1)[0];if(!q)continue
   const y=(q[1]+q[2])/2,r=min(size,(q[2]-q[1])*.5),c=at(u,y,.028),n=[l.t.dir[0]*-.45,0,-l.t.dir[2]],ax=unit(n)
   add(lathe([[r*1.04,.012],[r,.016],[r*.9,.008],[r*.8,-.012],[r*.72,-.02]],22,'mirror',{at:c,axis:ax}))
   add(lathe([[r*.78,-.014],[r*.7,.002],[r*.45,.012],[0,.017]],18,'bead',{at:c,axis:ax}))
  }
  if(guide){
   const path=inner(l,.0085,a+.02,b-.02,22).map(([u,lo,hi])=>at(u,guide==='low'?lo:hi,.012)).filter(Boolean)
   if(path.length>3)add(tube(path,.0052,'guide',6))
  }
 }
}
// Slats that follow the curve of the front inside an opening.
export function slats({n=3,kind='gloss',tall=.011,deep=.02,back=.012,upright=0}={}){
 return ({l,add,api})=>{
  const ys=l.poly.map(p=>p[1]),y0=min(...ys),y1=max(...ys),g=l.g,section=[[-deep/2,-tall/2],[deep/2,-tall*.3],[deep/2,tall*.3],[-deep/2,tall/2]]
  const xs=max(...l.poly.map(p=>p[0]))
  for(let i=1;i<=n;i++){
   const y=mix(y0,y1,i/(n+1)),path=[]
   for(const x of span(0,xs,18))if(g(x,y)<-.002){const p=api.onLamp(l,x,y);if(p)path.push(plus(p,l.t.dir,back+deep/2))}
   if(path.length>2)add(sweep(path,section.map(([a,b])=>[b,a]),kind,{up:()=>[0,0,l.e]}))
  }
  for(let i=0;i<upright;i++){
   const x=(i+.5)/upright*xs,path=[]
   for(const y of span(y0,y1,6))if(g(x,y)<-.002){const p=api.onLamp(l,x,y);if(p)path.push(plus(p,l.t.dir,back+deep*.7))}
   if(path.length>2)add(sweep(path,[[-.003,-.006],[.003,-.006],[.003,.006],[-.003,.006]],kind,{up:()=>[0,0,l.e]}))
  }
 }
}

// Door mirror, carved: shell, foot and the glass that faces backwards.
export function mirrorPod({s,b},part,{z=.8,y,out=.115,size=[.112,.076,.078],kind='paint',base='plastic'}={}){
 y??=b.belt(z)+.075
 const x0=b.side(b.belt(z)-.02,z)-.03,x=x0+out+.03,[w,h,d]=size
 const f=(X,Y,Z)=>{
  const u=X-x,v=Y-y+.12*u*u,q=Z-z-.02+.22*u,k=1-.28*clamp((u+w)/(2*w))
  // Rounded egg, cut off flat behind.
  let e=sqrt((u/w)**2+(v/(h*k))**2+(q/d)**2)
  e=(e**1-1)*min(w,h,d)*.95
  const box=smax(smax(abs(u)-w,abs(v)-h*k,.05),abs(q)-d,.06)
  let g=mix(e,box,.72)
  g=smax(g,-(q+.028),.008)
  const foot=smax(smax(abs(Y-(y-.055-.25*(u+w)))-.013,abs(Z-z-.03)-.035,.012),max(u+w*.3,x0-X),.01)
  return smin(g,foot,.018)
 }
 const res=part(f,[x0-.02,y-.13,z-.11],[x+w+.05,y+h+.04,z+.14],.0085,460,[170,60],{cuts:[(X,Y,Z)=>Z-z-.02+.22*(X-x)+.024,(X,Y)=>Y-(y-.32*h)],kind:(X,Y,Z)=>Z-z-.02+.22*(X-x)<-.0245&&X>x-w*.9?K.mirror:Y<y-.32*h?K[base]:K[kind],weight:.008})
 return [res]
}
// Bow handle that stands off the door.
export function handle({b},{z,y,long=.1,kind='paint',lift=.024}){
 const path=span(-1,1,10).map(t=>{const Z=z+t*long,Y=y+(b.crease?b.crease(Z)-b.crease(z):0)*.6;return [b.side(Y,Z)+lift*sqrt(max(0,1-t**6))-.004,Y,Z]})
 return [sweep(path,round(.0105,8,.62).map(([a,b])=>[a*1.25,b]),kind,{up:()=>[1,0,0]})]
}
// Arms and blades on the windscreen. Both sweep the same way.
export function wipers({s,b,f}){
 const on=(x,run,off)=>{
  const a=s.screen.rake*PI/180,cs=cos(a),sn=sin(a);let d=0
  for(let i=0;i<8;i++){const p=[x,s.screen.y+run*sn+cs*d,s.screen.z-run*cs+sn*d];d-=b.screen(...p)}
  return [x,s.screen.y+run*sn+cs*(d+off),s.screen.z-run*cs+sn*(d+off)]
 }
 const out=[],one=(x0,x1,r0,r1,xp,rp)=>{
  const blade=span(0,1,8).map(t=>on(mix(x0,x1,t),mix(r0,r1,t)+.012*sin(PI*t),.012))
  out.push(sweep(blade,[[-.004,-.009],[.004,-.009],[.0055,.006],[-.0055,.006]],'rubber',{up:()=>[0,.8,.6]}))
  const m=blade[4];out.push(tube([on(xp,rp,.012),plus(on(mix(xp,m[0],.45),mix(rp,(r0+r1)/2,.45),.03),[0,0,0]),plus(m,[0,.012,.006])],.0062,'plastic',5))
  out.push(lathe([[.017,-.01],[.016,.008],[0,.012]],10,'plastic',{at:on(xp,rp,.008),axis:[0,.8,.6]}))
 }
 const w=s.screen.half??.62
 one(w*.92,w*.02,.075,.05,w*.78,.0);one(-w*.06,-w*.86,.05,.078,-w*.14,.0)
 return out
}
// Plate holders. The plates themselves are drawn when the game starts.
export function plates({s,onEnd},{front,rear,x=0}){
 const out=[];s.plate={}
 for(const [e,y] of [[1,front],[-1,rear]]){
  if(y===undefined)continue
  const up=onEnd(0,y+.05,e),down=onEnd(0,y-.05,e),deep=e>0?max(up[2],down[2])+.006:min(up[2],down[2])-.006,lean=(up[2]-down[2])/.1
  s.plate[e>0?'front':'rear']=[y,deep+e*.0075]
  out.push(block([.1355,y,deep],[.271,.122,.012],.004,'plastic'))
 }
 return out
}
export function pipe({s,onEnd},{x=-.5,y=.235,r=.026}={}){
 const p=onEnd(abs(x),.34,-1),z=p?p[2]+.03:s.rear
 return [lathe([[r*.8,.12],[r*.86,-.0],[r,-.002],[r,.14]],14,'steel',{at:[x,y,z],axis:[0,0,1]}),lathe([[r*.86,.05],[0,.05]],10,'dark',{at:[x,y,z],axis:[0,0,1]})]
}
// Small aerial fin on the roof: steep behind, long slope in front.
export function fin({onTop},part,{z=-1.3,kind='paint'}={}){
 const y=onTop(0,z)[1]
 const f=(X,Y,Z)=>{
  const u=Z-z,v=Y-y,top=.058*(1-ease(-.045,.105,u))*(1-ease(-.045,-.075,u))**.5
  return smax(abs(X)-.02*(1-clamp(v/.075)*.72)*sqrt(max(.02,1-((u-.015)/.1)**2)),max((v-top)*.6,-.012-v),.008)
 }
 return [part(f,[-.05,y-.03,z-.1],[.05,y+.08,z+.13],.006,150,50,{kind:()=>K[kind],weight:.008})]
}
// Whip aerial.
export function mast({onTop},{x=0,z=.2,long=.42}={}){
 const [,y]=onTop(x,z);return [[tube([[x,y-.01,z],[x,y+.03,z-.01],[x,y+long*.8,z-long*.6]],.0028,'rubber',5),null]]
}
// Rails along the edges of the roof.
export function rails({s,b,onTop},{from,to,kind='alloy',x=null}){
 const at=z=>{const X=x??.56-.03*(1-ease(from,from+.4,z));const p=onTop(X,z);return [X,p[1],z]}
 const path=[...span(0,1,16)].map(t=>{const z=mix(from,to,t),p=at(z);return [p[0],p[1]+.034*min(1,3.4*Math.sqrt(Math.max(0,min(t,1-t))))-.004,p[2]]})
 const m=n=>sweep(n,round(.0125,7),kind,{up:()=>[0,1,.01]}),mid=at(mix(from,to,.5))
 return [[join(m(path),block([mid[0],mid[1]+.012,mid[2]],[.02,.034,.07],.005,kind)),m(path.filter((_,i)=>i%4===0))]]
}
export function rearWiper({s,b}){
 const on=(x,run,off)=>{const a=s.back.rake*PI/180,cs=cos(a),sn=sin(a);let d=0;for(let i=0;i<8;i++)d-=b.glassBack(x,s.back.y+run*sn+cs*d,s.back.z+run*cs-sn*d);return [x,s.back.y+run*sn+cs*(d+off),s.back.z+run*cs-sn*(d+off)]}
 const blade=span(0,1,6).map(t=>on(mix(-.05,.33,t),.075+.012*sin(PI*t),.012))
 return [sweep(blade,[[-.004,-.008],[.004,-.008],[.005,.006],[-.005,.006]],'rubber',{up:()=>[0,.7,-.6]}),tube([on(0,.028,.018),on(.08,.05,.026),on(.15,.082,.02)],.007,'plastic',5),lathe([[.02,-.01],[.018,.014],[0,.018]],10,'plastic',{at:on(0,.028,.004),axis:[0,.6,-.8]})]
}
// Side step and steel bumpers of the off-roader.
export function step({s}){
 const X=s.half
 return [tube([[X-.1,.4,.72],[X-.01,.38,.66],[X-.01,.38,-.68],[X-.1,.4,-.74]],.028,'dark',8)]
}
// Roof rack with cross bars.
export function rack({s,onTop}){
 const y=onTop(.5,-.8)[1]+.095,out=[],bar=(p,q,r=.011)=>tube([p,q],r,'dark',6)
 const X=.6,a=-1.75,b=.3
 for(const h of [0,.075])out.push(tube([[0,y+h,b],[X-.05,y+h,b],[X,y+h,b-.05],[X,y+h,a+.05],[X-.05,y+h,a],[0,y+h,a]],.012,'dark',6))
 for(const z of span(a,b,5)){out.push(bar([X,y,z],[X,y+.075,z],.009));out.push(bar([X,y,z],[X+.03,y-.1,z],.012))}
 for(const z of span(a+.15,b-.15,7))out.push(bar([0,y,z],[X,y,z],.008))
 return [[join(...out),join(...out.slice(0,2))]]
}
// Spare wheel on its bracket behind the tailgate.
export function spare({s,wheels}){
 const c=[.16,1.02,s.rear-.15],turn=([x,y,z])=>[-z,y,x].map((v,i)=>[-1,1,-1][i]*v)
 return [[join(moved(wheels[0],p=>turn(p).map((v,i)=>v+c[i]),turn),block([c[0],c[1],s.rear-.03],[.2,.16,.09],.02,'dark')),moved(wheels[1],p=>turn(p).map((v,i)=>v+c[i]),turn),moved(wheels[2],p=>turn(p).map((v,i)=>v+c[i]),turn)]]
}
// Steel bumpers and mud flaps of the off-roader.
export function bars({s,onEnd}){
 const out=[]
 for(const e of [1,-1]){
  const y=.55,z=(e>0?s.front:s.rear)+e*.055
  out.push(sweep([[0,y,z],[.62,y,z],[.76,y,z-e*.035],[.83,y,z-e*.13],[.835,y,z-e*.22]],[[-.026,-.07],[.026,-.07],[.03,-.06],[.03,.06],[.026,.07],[-.026,.07]],'plastic',{up:()=>[0,1,0]}))
  out.push(block([s.half-.12,.37,e*s.axle-.47],[.2,.24,.012],.004,'rubber'))
 }
 return out
}
