import {skogen,atLake} from './bana.js?v=69'
import {doorways,flagpoles,goat,halls,lake,limit,polygon,shore,station} from './site.js?v=69'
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
 let flex=0,answer=null
 // Something is about to be heard, some time between a and b seconds from now.
 const again=(name,a,b)=>due[name]=clock+a+(b-a)*random()
 function say(name,x,z,force=1,reach=14,dull=0){
  const dx=x-me.x,dz=z-me.z,d=hypot(dx,dz),gain=force/(1+(d/reach)**1.5)
  if(gain>.012&&calls.length<8)calls.push([name,gain,d>2?(cos(me.view??0)*dx-sin(me.view??0)*dz)/d*min(1,d/8):0,clip(dull+d/170)])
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
   const park=skogen||atLake?0:clip(1-box([parkX,parkZ,76,98],x,z)/45)
   // Follow the surveyed verge in the forest and the real shoreline (including
   // islands) at Ämmern. Looking left or right changes the stereo balance.
   const ice=shore(x,z),onIce=clip(1-ice/16)
   let trees
   if(skogen)trees=1-.78*clip(((me.plan?.inside(x,z)??4)-6)/14)
   else if(atLake)trees=clip((ice+24)/24)
   else trees=max(.35,clip(1+(polygon(limit,x,z)+4)/42)*(.55+.45*clip((90-x)/60)+.2*clip((-150-z)/60)))*(1-park)
   const door=doorways.reduce((a,b)=>abs(b-x)<abs(a-x)?b:a),gap=hypot(door-x,-72-z),pumps=hypot(max(0,abs(x-station.x)-4),max(0,abs(z-station.z)-9)),pole=flags.reduce((a,b)=>hypot(b[0]-x,b[1]-z)<hypot(a[0]-x,a[1]-z)?b:a),mast=hypot(pole[0]-x,pole[1]-z)
   if(skogen||atLake){
    // No supermarket or pump on these maps. The wind has room to pick up
    // over the ice and the fields but dies away under a closed canopy.
    put(0,0);put(1,0);put(2,0)
    const gust=.74+.16*sin(.77*clock+.027*x)+.10*sin(1.37*clock-.046*z)
    const edge=(u,v)=>skogen?-(me.plan?.inside(u,v)??0):shore(u,v)
    const a=cos(view)*9,b=-sin(view)*9
    const bank=clip(.5+(edge(x+a,z+b)-edge(x-a,z-b))/28)-.5
    const exposure=1-trees
    put(3,trees*(.21-.036*night)*(.72+.42*gust)*(1-.32*storm))
    put(4,onIce*(.23+.085*exposure)*(.70+.43*gust)*(1-.26*storm))
    put(5,storm*(.11+.28*exposure)*gust)
    air[7]=bank;air[9]=-bank;air[11]=-.55*bank
    // The snow slides out of the crowns, with the dry snap of a branch.
    often('branch',skogen&&trees>.68,8,24,()=>afar('twigs',(.12+.16*storm)*trees,8,22,.42))
   }else{
    put(0,park*(.115-.065*night)*calm);put(1,.22*near(gap,13)*(1-.45*night),door,-72);put(2,.18*near(pumps,9),station.x,station.z)
    put(3,min(1,trees)*(.135-.02*night)*(1-onIce)*calm);put(4,.19*onIce*calm);put(5,.25*storm*(1-.35*clip(1-min(gap,pumps)/12)))
   }
   put(6,skogen?0:(.09+.11*storm)*near(mast,11),pole[0],pole[1]);put(7,.62*fire*near(hypot(goat[0]-x,goat[1]-z),13),goat[0],goat[1])
   // Single sounds, each in its own place and at its own hour.
   const wild=trees>.3&&storm<.6
   often('raven',night<.4&&(wild||!atLake&&!skogen&&park<.2&&storm<.6),16,46,()=>afar('raven',.34,35,70,.10))
   often('owl',night>.55&&wild,22,58,()=>afar('owl',.40,30,60,.05))
   often('dog',hypot(farm[0]-x,farm[1]-z)<120&&storm<.8,16,40,()=>say('dog',farm[0]+7,farm[1]+4,.60,30,.05))
   often('horse',hypot(stable[0]-x,stable[1]-z)<70,11,30,()=>say('horse',stable[0]+5,stable[1],.46,20,.12))
   often('halyard',mast<42,1.2+2.6*(1-storm),4.5-2*storm,()=>{const f=flags[random()*flags.length|0];say('halyard',f[0],f[1],.34+.3*storm,13)})
   // The small lake sings from its shores, Ämmern from anywhere out there.
   often('song',onIce>.15,9,26,()=>{if(atLake)return afar('song',.5,16,60,.1);const a=random()*lake.length|0;say('song',lake[a][0],lake[a][1],.44,34,.1)})
   if(!atLake)often('crack',ice<-2&&speed>2,4,13,()=>say('crack',x+16*random()-8,z+16*random()-8,.44,14,.2))
   else if(ice>=-2){flex=0;answer=null}
   else{
    // Crossing a stress line, not a timer at idle. A short, sharp crack
    // nearby can be answered farther along the ice on the opposite side.
    if(answer&&clock>=answer.when){
     say('song',answer.x,answer.z,.29,26,.17)
     answer=null
    }
    if(speed>2){
     if(!flex)flex=32+random()*76
     flex-=speed*dt
     if(flex<=0){
      const angle=2*PI*random(),dx=cos(angle),dz=sin(angle),r=min(-ice-.5,8)
      say('crack',x+dx*r,z+dz*r,.38+.34*clip(speed/18),15,.09)
      if(random()<.36&&shore(x-22*dx,z-22*dz)<-2)answer={when:clock+.23+.2*random(),x:x-22*dx,z:z-22*dz}
      flex=68+random()*130
     }
    }
   }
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
