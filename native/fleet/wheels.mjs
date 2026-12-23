// Wheels for the parked cars, axle along x with the outside towards +x. The
// spokes are carved like the bodies, so every root has a real fillet.
import {smax,smin,clamp,mix,ease,settle} from './solid.mjs'
import {kinds} from './kinds.mjs'
import {lathe,join,smooth,block,unit} from './forms.mjs'
import {winterTyre} from '../../dist/tyres.js'
const {abs,min,max,sqrt,sin,cos,hypot,atan2,PI,floor}=Math
const K=Object.fromEntries(kinds.map(k=>[k.name,k.id]))

// The winter tyre of the driven cars, stretched to another rim.
function rubber(tyre,rim,wide){
 const g=winterTyre(2),p=g.attributes.position.array,n=g.attributes.normal.array,seen=new Map(),o={points:[],normals:[],faces:[],kinds:[]},k=(tyre-rim)/(.3275-.2)
 const id=[]
 for(let i=0;i<p.length;i+=3){
  const r=hypot(p[i+1],p[i+2]),q=rim+(r-.2)*k,key=[p[i],p[i+1],p[i+2],n[i],n[i+1],n[i+2]].map(v=>Math.round(v*2e4)).join()
  let j=seen.get(key)
  if(j===undefined){j=o.points.length;seen.set(key,j);o.points.push([p[i]*wide,p[i+1]*q/r,p[i+2]*q/r]);o.normals.push(unit([n[i],n[i+1],n[i+2]]))}
  id.push(j)
 }
 for(let i=0;i<id.length;i+=3)if(id[i]!==id[i+1]&&id[i+1]!==id[i+2]&&id[i]!==id[i+2]){o.faces.push([id[i],id[i+1],id[i+2]]);o.kinds.push(K.rubber)}
 return o
}

const styles={
 // Five pairs of slim spokes.
 twin:{n:5,face:.012,dish:.03,hub:.062,spoke:(a,r,R)=>abs(abs(a)-mix(.012,.036,r/R))-mix(.0125,.0105,r/R),thick:r=>.016},
 // Ten straight spokes.
 ten:{n:10,face:.0,dish:.035,hub:.07,spoke:(a,r,R)=>abs(a)-mix(.0125,.0145,r/R),thick:r=>.015},
 // Broad five-spoke wheel with a groove down each spoke.
 five:{n:5,face:.018,dish:.018,hub:.066,spoke:(a,r,R)=>abs(a)-mix(.034,.044,(r/R)**2),thick:r=>.018,groove:.006},
 // Closed aero wheel with five narrow slots.
 aero:{n:5,face:.032,dish:-.004,hub:.05,closed:true,slot:(a,r,R)=>smax(abs(a-.03*(r/R))-.0135,abs(r-.7*R)-.2*R,.01)},
 // Plastic cover on a steel wheel, seven openings.
 cover:{n:7,face:.03,dish:-.012,hub:.05,closed:true,slot:(a,r,R)=>smax(abs(a)-mix(.02,.036,r/R),abs(r-.7*R)-.105*R,.02)},
 // Bare pressed steel with round holes, for winter and for the van.
 steel:{n:8,face:-.006,dish:.0,hub:.07,closed:true,wave:.016,slot:(a,r,R)=>hypot(a,r-.74*R)-.019},
 // Sturdy six-spoke wheel.
 six:{n:6,face:.014,dish:.022,hub:.075,spoke:(a,r,R)=>abs(a)-mix(.03,.027,r/R),thick:r=>.021}
}

export function wheel(s,part){
 const {style='twin',rim:R=s.wheel*.69,wide=1,finish='alloy',cap='alloy'}=s.rim??{},t=styles[style],n=t.n,id=K[finish]
 const half=.1*wide,lip=half-.004
 const face=r=>lip-.03+t.face+t.dish*((r/R)**2-1)+(t.wave?t.wave*Math.exp(-(((r/R-.52)/.16)**2)):0)-.012*ease(.055,.03,r)
 const f=(x,y,z)=>{
  const r=hypot(y,z),step=2*PI/n;let q=atan2(z,y);q-=step*Math.round(q/step)
  const a=r*sin(q),along=r*cos(q),thick=t.thick?.(r)??.0045,mid=face(r)-thick,slab=abs(x-mid)-thick
  let v
  if(t.closed)v=smax(smax(slab,r-(R-.012),.008),-t.slot(a,along,R),.007)
  else{
   v=smax(t.spoke(a,along,R)+.4*max(0,x-mid)*max(0,x-mid)/thick,slab,.011)
   if(t.groove)v=max(v,-smax(abs(a)-.013,face(r)-t.groove-x,.004))
   v=max(v,-(along-.01))
   v=smin(v,smax(r-t.hub,slab,.01),.03)
   v=smax(v,r-(R-.004),.004)
  }
  // Flange and well of the rim.
  const ring=smax(abs(r-(R-.006))-.0075,abs(x-(lip-.01))-.0135,.007)
  return smin(v,ring,t.closed?.006:.016)
 }
 const [near,middle,far]=part(f,[lip-.085,-R-.012,-R-.012],[lip+.03,R+.012,R+.012],.0046,s.rim?.near??1900,[620,170],{kind:()=>id,weight:.006})
 const barrel=lathe([[R-.004,-half+.01],[R+.004,-half+.004],[R-.012,-half+.03],[R-.022,.02],[R-.014,lip-.02]],24,'dark')
 const back=lathe([[R-.03,-.01],[.03,-.01]],20,'dark'),disc=lathe([[R*.78,.012],[R*.78,.024],[R*.4,.024],[R*.38,.036],[0,.036]],24,'steel')
 const centre=lathe([[.034,face(0)-.004],[.0335,face(0)+.004],[.029,face(0)+.0075],[0,face(0)+.0088]],16,cap)
 const bolts=t.closed&&style!=='steel'?[]:Array.from({length:5},(_,i)=>{const q=2*PI*(i+.5)/5;return lathe([[.0085,face(.05)-.008],[.0085,face(.05)+.002],[0,face(.05)+.003]],6,'steel',{at:[0,.05*cos(q),.05*sin(q)]})})
 const tyre=rubber(s.wheel,R,wide)
 const plain=lathe([[R,-half+.01],[(R+s.wheel)/2,-half-.006],[s.wheel-.02,-half],[s.wheel,-half*.7],[s.wheel,half*.7],[s.wheel-.02,half],[(R+s.wheel)/2,half+.006],[R,half-.01]],14,'rubber')
 const soft=lathe([[R,-half+.01],[(R+s.wheel)/2,-half-.006],[s.wheel-.022,-half],[s.wheel-.004,-half*.78],[s.wheel,-half*.3],[s.wheel,half*.3],[s.wheel-.004,half*.78],[s.wheel-.022,half],[(R+s.wheel)/2,half+.006],[R,half-.01]],24,'rubber')
 return [join(tyre,near,barrel,back,disc,centre,...bolts),join(soft,middle,lathe([[R-.004,-half+.01],[R-.02,.02],[R*.5,0],[0,0]],14,'dark'),centre),join(plain,far,lathe([[R-.01,.0],[.0,.0]],10,'dark'))]
}
