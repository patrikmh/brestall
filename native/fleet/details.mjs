// Fittings that several of the parked cars share.
import {outline,smax,smin,ease,clamp,mix,normalAt} from './solid.mjs'
import {kinds} from './kinds.mjs'
import {sheet,sweep,tube,lathe,block,join,moved,round,unit,plus} from './forms.mjs'
const {abs,max,min,sqrt,sin,cos,PI}=Math
const K=Object.fromEntries(kinds.map(k=>[k.name,k.id])),span=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))

// Walk along the inside of a lamp outline at a fixed distance from its edge.
function inner(l,d,from,to,n){
 const g=outline(l.poly,l.r??.015),out=[]
 for(const u of span(from,to,n)){
  // Highest and lowest point of the lens at this station.
  let lo=null,hi=null
  for(let y=min(...l.poly.map(p=>p[1]));y<=max(...l.poly.map(p=>p[1]));y+=.002)if(g(u,y)<-d){lo??=y;hi=y}
  if(lo!==null)out.push([u,lo,hi])
 }
 return out
}
export function headlamp({units=[],guide='low',size=.034,depth=.05,bezel='dark',blink=null}={}){
 return ({l,add,api})=>{
  const at=(u,y,d)=>{const p=api.onLamp(l,u,y);return p&&plus(p,l.t.dir,d)},us=l.poly.map(p=>p[0]),a=min(...us),b=max(...us)
  // Housing: a dark shell a few centimetres behind the lens.
  const rows=inner(l,.003,a+.004,b-.004,12).map(([u,lo,hi])=>span(0,1,4).map(t=>{const y=mix(lo,hi,t),e=min(t,1-t)*2;return at(u,y,.006+depth*min(1,2.6*e)*ease(0,.05,min(u-a,b-u)))})).filter(r=>r.every(Boolean))
  if(rows.length>1)add(sheet(rows,bezel,{flip:true}))
  // A bright lip runs round the inside of the lens.
  const ring=[...inner(l,.0055,a+.012,b-.012,14).map(([u,lo])=>at(u,lo,.0045)),...inner(l,.0055,a+.012,b-.012,14).reverse().map(([u,,hi])=>at(u,hi,.0045))].filter(Boolean)
  if(ring.length>8)add(tube([...ring,ring[0]],.0026,'alloy',4,{caps:false}),null)
  for(const u of units){
   const q=inner(l,.004,u,u+1e-6,1)[0];if(!q)continue
   const y=(q[1]+q[2])/2,r=min(size,(q[2]-q[1])*.5),c=at(u,y,.026),n=[l.t.dir[0]*-.45,0,-l.t.dir[2]],ax=unit(n)
   // A stepped bowl, a dark collar and the thick lens in the middle.
   add(lathe([[r*1.06,.013],[r*1.02,.018],[r*.96,.014],[r*.94,.007],[r*.86,.005],[r*.84,-.003],[r*.76,-.006],[r*.74,-.018]],24,'mirror',{at:c,axis:ax}))
   add(lathe([[r*.77,-.007],[r*.74,.004],[r*.69,.004],[r*.68,-.01]],18,'dark',{at:c,axis:ax}),null)
   add(lathe([[r*.68,-.012],[r*.63,.003],[r*.47,.0125],[r*.24,.0175],[0,.019]],18,'bead',{at:c,axis:ax}))
  }
  if(guide){
   const path=inner(l,.0085,a+.02,b-.02,22).map(([u,lo,hi])=>at(u,guide==='low'?lo:hi,.012)).filter(Boolean)
   if(path.length>3)add(tube(path,.0052,'guide',6))
  }
  // The indicator sits behind the same glass.
  if(blink){
   const path=inner(l,.012,blink[0],blink[1],8).map(([u,lo,hi])=>at(u,mix(lo,hi,.5),.02)).filter(Boolean)
   if(path.length>3)add(sweep(path,round(.011,8,.7),'amber',{up:()=>[0,1,.01]}))
  }
 }
}
// Several fittings in one opening.
export const all=(...list)=>o=>{for(const f of list)f(o)}
// A frame that follows the rim of an opening. Openings in the middle are only
// described on one side, so the frame starts and ends where the sides meet.
export function rim({kind='chrome',r=.007,out=.003,squash=.8,part='all'}={}){
 return ({l,add,api})=>{
  const half=l.poly.some(p=>p[0]<0),n=l.poly.length,g=outline(l.poly,l.r??.015),pts=[]
  const cx=half?0:l.poly.reduce((a,p)=>a+p[0],0)/n,cy=l.poly.reduce((a,p)=>a+p[1],0)/n
  // Cast rays from the middle of the opening until they leave it.
  const wide=max(...l.poly.map(p=>abs(p[0]-cx))),tall=max(...l.poly.map(p=>abs(p[1]-cy)))
  const to=t=>{const c=cos(t)*wide,q=sin(t)*tall;let a=0,b=2;for(let i=0;i<26;i++){const m=(a+b)/2;g(cx+c*m,cy+q*m)<0?a=m:b=m}return [cx+c*a,cy+q*a]}
  const [from,end]=part==='low'?[-PI/2,.1]:part==='high'?[-.1,PI/2]:half?[-PI/2,PI/2]:[0,2*PI]
  for(const t of span(from,end,half?30:44)){const [u,y]=to(t),p=api.onLamp(l,max(half?0:-9,u),y);if(p)pts.push(plus(p,l.t.dir,-out))}
  if(pts.length>6)add(sweep(pts,round(r,7,squash),kind,{up:()=>[l.t.dir[0]*-1,.02,-l.t.dir[2]],caps:half}),half?sweep(pts.filter((_,i)=>i%3===0),round(r,4,squash),kind,{up:()=>[l.t.dir[0]*-1,.02,-l.t.dir[2]],caps:false}):null)
 }
}
// A maker's badge that does not belong to anybody: a chrome ring round a dark
// disc with a raised drop in the middle.
export function badge({b,onEnd},{e=1,y=.6,r=.034}={}){
 const p=onEnd(0,y,e);if(!p)return []
 const n=normalAt(b.solid,p),o=unit([0,n[1],n[2]]),up=unit([0,abs(o[2]),-o[1]*Math.sign(o[2])]),drop=[]
 for(let i=0;i<=5;i++){const t=i/5;drop.push(plus(plus(p,up,mix(-r*.46,r*.52,t)),o,.0062))}
 return [[lathe([[r,-.004],[r,.004],[r*.93,.0068],[r*.84,.0064],[r*.8,.0035]],22,'chrome',{at:p,axis:o}),lathe([[r,-.004],[r,.005],[0,.006]],10,'chrome',{at:p,axis:o}),null],
  [lathe([[r*.82,.0034],[0,.0042]],16,'gloss',{at:p,axis:o}),null,null],
  [sweep(drop,t=>round(r*.30*sqrt(max(.02,sin(PI*(.12+.88*(1-t))))),8,.4),'chrome',{up:()=>o}),null,null]]
}
// Name of the model on the tailgate. The letters are drawn by the game.
export function script({s,onEnd},{x,y,w=.26,h=.042}){
 const rows=span(0,1,5).map(t=>[-1,1].map(k=>{const p=onEnd(abs(x+(t-.5)*w),y+k*h/2,-1);return p&&[x+(t-.5)*w,p[1],p[2]-.0022]}))
 if(rows.some(r=>r.some(p=>!p)))return []
 s.labels=[x,y,w,h];return [[sheet(rows,'script'),null,null]]
}
// Bright strip below the side windows, or a rubbing strip along the doors.
export function strip({b,onSide},{from,to,y=z=>b.belt(z)+.006,r=.0062,squash=.55,kind='chrome',n=20,far=false}={}){
 const at=m=>span(0,1,m).map(t=>{const z=mix(from,to,t),p=onSide(y(z),z);return p&&[p[0]+r*squash*.35,p[1],z]}).filter(Boolean)
 const make=(m,k)=>sweep(at(m),round(r,k,squash).map(([a,c])=>[a,c]),kind,{up:()=>[1,0,.001]})
 return [[make(n,7),make(7,4),far?make(4,4):null]]
}
// Parking sensors, tow covers and lamps that lie flush in the bumpers.
export function studs({b,onEnd},{e=1,y=.45,xs=[.18,.52],r=.0095,kind='plastic'}){
 return xs.map(x=>{const p=onEnd(x,y,e);return p&&[lathe([[r,-.002],[r,.0022],[r*.8,.003],[0,.003]],9,kind,{at:p,axis:normalAt(b.solid,p)}),null,null]}).filter(Boolean)
}
// A flat lens let into the side or an end: reflectors and side repeaters.
export function flush({b,onSide,onEnd},{e=0,x=0,y,z=0,w=.05,h=.02,kind='amber'}){
 const p=e?onEnd(x,y,e):onSide(y,z);if(!p)return []
 const n=normalAt(b.solid,p),side=unit([n[2],0,-n[0]]),up=unit([n[1]*side[2]-n[2]*side[1],n[2]*side[0]-n[0]*side[2],n[0]*side[1]-n[1]*side[0]].map((v,i,a)=>a[1]<0?-v:v))
 const put=([a,c,d])=>[0,1,2].map(i=>p[i]+side[i]*a+up[i]*c+n[i]*d)
 return [[moved(block([0,0,.001],[w,h,.009],.003,kind),put,v=>unit([0,1,2].map(i=>side[i]*v[0]+up[i]*v[1]+n[i]*v[2])),side[0]*(up[1]*n[2]-up[2]*n[1])-side[1]*(up[0]*n[2]-up[2]*n[0])+side[2]*(up[0]*n[1]-up[1]*n[0])<0),null,null]]
}
// Two small jets that wash the windscreen.
export function jets({s,onTop}){
 return [.24].map(x=>{const z=s.screen.z+.22,p=onTop(x,z);return [block([x,p[1]+.003,z],[.026,.012,.03],.004,'plastic'),null,null]})
}
// Tow bar with a ball, and its socket beside it.
export function towbar({s}){
 const z=s.rear
 return [[join(tube([[0,.33,z+.12],[0,.335,z-.02],[0,.35,z-.06],[0,.395,z-.07]],.017,'dark',8),lathe([[.012,-.012],[.021,-.004],[.025,.01],[.021,.024],[.011,.031],[0,.032]],12,'steel',{at:[0,.405,z-.07],axis:[0,1,0]}),block([.1,.33,z-.01],[.07,.055,.03],.008,'plastic')),tube([[0,.33,z+.1],[0,.36,z-.07],[0,.42,z-.07]],.02,'dark',4),null]]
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
 ;(s.perches??=[]).push({x:x-.006,y:y+h*.80,z:z+.012,w:w*.98,d:d*.86,turn:-.21,h:.62})
 // A lens for the indicator on the edge of the shell.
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
  const up=onEnd(0,y+.05,e),down=onEnd(0,y-.05,e),deep=e>0?max(up[2],down[2])+.006:min(up[2],down[2])-.006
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
 ;(s.perches??=[]).push({x:.16,y:1.02+s.wheel*.985,z:s.rear-.15,w:.17,d:.1,both:false,h:.8})
 const c=[.16,1.02,s.rear-.15],turn=([x,y,z])=>[-z,y,x].map((v,i)=>[-1,1,-1][i]*v)
 return [[join(moved(wheels[0],p=>turn(p).map((v,i)=>v+c[i]),turn),block([c[0],c[1],s.rear-.03],[.2,.16,.09],.02,'dark')),moved(wheels[1],p=>turn(p).map((v,i)=>v+c[i]),turn),moved(wheels[2],p=>turn(p).map((v,i)=>v+c[i]),turn)]]
}
// Steel bumpers and mud flaps of the off-roader.
export function bars({s,onEnd}){
 const out=[]
 for(const e of [1,-1]){
  const y=.55,z=(e>0?s.front:s.rear)+e*.055
  out.push(sweep([[0,y,z],[.62,y,z],[.76,y,z-e*.035],[.83,y,z-e*.13],[.835,y,z-e*.22]],[[-.026,-.07],[.026,-.07],[.03,-.06],[.03,.06],[.026,.07],[-.026,.07]],'plastic',{up:()=>[0,1,0]}))
  // Two hooks, and a row of bolts along the middle.
  out.push(tube([[.46,y+.02,z+e*.03],[.46,y+.025,z+e*.075],[.46,y-.03,z+e*.085],[.46,y-.045,z+e*.03]],.0095,'amber',7));for(const x of [.12,.30,.62])out.push(lathe([[.0,.012],[.011,.012],[.013,.0]],7,'alloy',{at:[x,y-.028,z+e*.029],axis:[0,0,e]}))
  // A strip of snow stays on top on either side of the middle.
  ;(s.perches??=[]).push({x:.385,y:y+.066,z:z-e*.002,w:.36,d:.026,h:.34})
  out.push(block([s.half-.12,.37,e*s.axle-.47],[.2,.24,.012],.004,'rubber'))
 }
 return out
}

// Air intake that runs up along the windscreen pillar, for deep water.
export function snorkel({s,b}){
 const x=-(s.half-.012),y=b.belt(s.screen.z),z=s.screen.z,path=[[x+.05,y-.16,z+.34],[x-.004,y-.11,z+.26],[x-.006,y+.02,z+.13],[x+.035,y+.27,z-.03],[x+.082,y+.52,z-.17],[x+.085,y+.66,z-.20]]
 return [[join(sweep(path,round(.034,9,.9),'plastic',{up:()=>[1,0,.1]}),block([x+.085,y+.70,z-.17],[.09,.1,.13],.02,'plastic'),block([x+.085,y+.70,z-.102],[.07,.075,.008],.002,'dark')),sweep(path.filter((_,i)=>i%2===0),round(.034,5),'plastic',{up:()=>[1,0,.1]}),null]]
}
// Working lamps on the front of the roof rack.
export function rackLamps({onTop}){
 const y=onTop(.5,-.8)[1]+.21,z=.325
 return [.2,.44].map(x=>[join(lathe([[.03,-.05],[.066,-.012],[.074,.014],[.07,.022],[.064,.022]],16,'dark',{at:[x,y,z],axis:[0,0,1]}),lathe([[.064,.018],[.03,.004],[0,.002]],16,'mirror',{at:[x,y,z],axis:[0,0,1]}),block([x,y-.075,z-.01],[.02,.05,.03],.004,'dark')),lathe([[.074,-.03],[.07,.022],[0,.02]],8,'dark',{at:[x,y,z],axis:[0,0,1]}),null])
}
// A ladder strapped to two bars across the roof.
export function ladder({onTop}){
 const y=onTop(0,-.6)[1]+.13,bars=[],a=-2.15,b=.55
 for(const z of [-1.75,-.05]){const e=onTop(.66,z)[1];bars.push(tube([[-.72,e+.0,z],[-.7,y-.03,z],[0,y-.02,z],[.7,y-.03,z],[.72,e+.0,z]],.016,'alloy',6))}
 for(const x of [-.38,-.06])bars.push(block([x,y+.03,(a+b)/2],[.026,.07,b-a],.004,'alloy'))
 for(let i=0;i<10;i++)bars.push(tube([[-.38,y+.03,mix(a+.12,b-.12,i/9)],[-.06,y+.03,mix(a+.12,b-.12,i/9)]],.013,'alloy',5))
 bars.push(block([-.22,y+.066,-.05],[.44,.006,.05],.002,'amber'),block([-.22,y+.066,-1.75],[.44,.006,.05],.002,'amber'))
 return [[join(...bars),join(...bars.slice(0,4)),join(...bars.slice(2,4))]]
}
// A painted name along the side of the van, both sides.
export function livery({s,onSide},{z0,z1,y,h}){
 const m=n=>sheet(span(0,1,n).map(t=>[-1,0,1].map(k=>{const p=onSide(y+k*h/2,mix(z0,z1,t));return [p[0]+.0022,p[1],p[2]]})),'script')
 s.side=[z0,z1,y,h];return [[m(8),m(4),null]]
}
