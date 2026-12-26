import {skogen,atLake} from './bana.js?v=56'
import {doorways,flagpoles,goat,halls,lake,limit,polygon,shore,station} from './site.js?v=57'
import {Texture} from './sampler.js?v=42'

// What is heard of the place: the car park, the shop, the woods and the ice.
// The page works out how much of each there is where the car stands and which
// single sounds are due, and the audio thread plays them.
const {abs,cos,exp,hypot,max,min,sin,PI}=Math
const clip=x=>max(0,min(1,x))
// Loops, in the order that both sides agree on.
export const places=['town','shop','pump','forest','lake','storm','flags','fire']

// ── In the page ──
const box=([x,z,w,h],px,pz)=>hypot(max(0,abs(px-x)-w),max(0,abs(pz-z)-h))
const near=(d,r)=>1/(1+(d/r)**2)
const [parkX,parkZ]=[-2,28]
const flags=atLake?flagpoles:flagpoles.map(p=>[74,p[1]]),farm=halls.cottage??halls.farm,stable=halls.stable??halls.barn
export function createAround(random=Math.random){
 const air=new Array(2*places.length).fill(0);let calls=[],me={x:0,z:0,view:0},clock=0,old=0
 const due={}
 // Something is about to be heard, some time between a and b seconds from now.
 const again=(name,a,b)=>due[name]=clock+a+(b-a)*random()
 function say(name,x,z,force=1,reach=14,dull=0){
  const dx=x-me.x,dz=z-me.z,d=hypot(dx,dz),gain=force/(1+(d/reach)**1.5)
  if(gain>.012&&calls.length<8)calls.push([name,gain,d>2?(cos(me.view)*dx-sin(me.view)*dz)/d*min(1,d/8):0,clip(dull+d/170)])
 }
 // From somewhere out there, seldom straight ahead.
 const afar=(name,force,from,to,dull)=>{const a=random()*2*PI,d=from+(to-from)*random();say(name,me.x+sin(a)*d,me.z+cos(a)*d,force,40,dull)}
 const often=(name,on,a,b,go)=>{if(!on)delete due[name];else if(!(name in due))again(name,a*.4,b);else if(clock>due[name]){again(name,a,b);go()}}
 return {air,say,
  // night and storm: from 0 to 1. fire: how much the goat burns.
  step(dt,now){
   // What nobody has fetched since the last picture is too late to be heard.
   calls.splice(0,old);me=now;clock+=dt
   const {x,z,view=0,night=0,storm=0,fire=0,speed=0}=me,calm=1-.75*storm
   const put=(i,gain,px=x,pz=z)=>{const dx=px-x,dz=pz-z,d=hypot(dx,dz);air[2*i]=gain;air[2*i+1]=d>1?(cos(view)*dx-sin(view)*dz)/d*min(1,d/10):0}
   const park=skogen||atLake?0:clip(1-box([parkX,parkZ,76,98],x,z)/45),out=skogen?40:polygon(limit,x,z)
   // The woods begin where the track ends, and there are trees round the back.
   const trees=max(.35,clip(1+(out+4)/42)*(atLake?1:.55+.45*clip((90-x)/60)+.2*clip((-150-z)/60)))*(1-park),ice=shore(x,z),onIce=clip(1-ice/16)
   const door=doorways.reduce((a,b)=>abs(b-x)<abs(a-x)?b:a),gap=hypot(door-x,-72-z),pumps=hypot(max(0,abs(x-station.x)-4),max(0,abs(z-station.z)-9)),pole=flags.reduce((a,b)=>hypot(b[0]-x,b[1]-z)<hypot(a[0]-x,a[1]-z)?b:a),mast=hypot(pole[0]-x,pole[1]-z)
   put(0,park*(.115-.065*night)*calm);put(1,.22*near(gap,13)*(1-.45*night),door,-72);put(2,.18*near(pumps,9),station.x,station.z)
   put(3,min(1,trees)*(.135-.02*night)*(1-onIce)*calm);put(4,.19*onIce*calm);put(5,.25*storm*(1-.35*clip(1-min(gap,pumps)/12)))
   put(6,(.09+.11*storm)*near(mast,11),pole[0],pole[1]);put(7,.62*fire*near(hypot(goat[0]-x,goat[1]-z),13),goat[0],goat[1])
   // Single sounds, each in its own place and at its own hour.
   const wild=trees>.3&&storm<.6
   often('raven',night<.4&&(wild||park<.2&&storm<.6),16,46,()=>afar('raven',.34,35,70,.10))
   often('owl',night>.55&&wild,22,58,()=>afar('owl',.40,30,60,.05))
   often('dog',hypot(farm[0]-x,farm[1]-z)<120&&storm<.8,16,40,()=>say('dog',farm[0]+7,farm[1]+4,.60,30,.05))
   often('horse',hypot(stable[0]-x,stable[1]-z)<70,11,30,()=>say('horse',stable[0]+5,stable[1],.46,20,.12))
   often('halyard',mast<42,1.2+2.6*(1-storm),4.5-2*storm,()=>{const f=flags[random()*flags.length|0];say('halyard',f[0],f[1],.34+.3*storm,13)})
   // The small lake sings from its shores, Ämmern from anywhere out there.
   often('song',onIce>.15,9,26,()=>{if(atLake)return afar('song',.5,16,60,.1);const a=random()*lake.length|0;say('song',lake[a][0],lake[a][1],.44,34,.1)})
   often('crack',ice<-2&&speed>2,4,13,()=>say('crack',x+16*random()-8,z+16*random()-8,.44,14,.2))
   old=calls.length
  },
  // What is due now, once.
  take(){old=0;if(!calls.length)return null;const c=calls;calls=[];return c}
 }
}

// ── In the audio thread ──
// These come from all sides, the others from one place.
const wide=['town','forest','lake','storm']
export class Around{
 constructor(rate){this.rate=rate;this.gain=new Float64Array(2*places.length);this.lag=1-exp(-64*3.2/rate);this.wait=0;this.l=this.r=0;this.bank=null}
 use(bank){
  this.bank=bank;this.left=places.map((k,i)=>new Texture(bank,k,this.rate,.07*i));this.right=places.map((k,i)=>wide.includes(k)?new Texture(bank,k,this.rate,.5+.07*i):null)
 }
 // air: strength and side of every loop, as the page has worked it out.
 step(air){
  const g=this.gain
  if(--this.wait<=0){
   this.wait=64
   for(let i=0;i<g.length;i+=2){const p=(1+(air?.[i+1]??0))*PI/4,q=(air?.[i]??0)*1.414;g[i]+=this.lag*(q*cos(p)-g[i]);g[i+1]+=this.lag*(q*sin(p)-g[i+1])}
  }
  let l=0,r=0
  for(let i=0;i<places.length;i++){
   const a=g[2*i],b=g[2*i+1];if(a+b<.0012)continue
   const x=this.left[i].step(1),w=this.right[i];l+=a*x;r+=b*(w?w.step(1):x)
  }
  this.l=l;this.r=r
 }
}
