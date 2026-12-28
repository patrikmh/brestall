import {skogen,atLake} from './bana.js?v=56'
import {doorways,flagpoles,goat,halls,lake,limit,polygon,shore,station} from './site.js?v=57'
import {camp,gate,tents} from './ammern.js?v=57'
import {Texture} from './sampler.js?v=42'

// What is heard of the place: the car park, the shop, the woods and the ice.
// The page works out how much of each there is where the car stands and which
// single sounds are due, and the audio thread plays them.
const {abs,cos,exp,hypot,max,min,sin,PI}=Math
const clip=x=>max(0,min(1,x))
// Loops, in the order that both sides agree on. No place has all of them.
export const places=['town','shop','pump','forest','lake','storm','flags','fire','brook','saw','camp','grill','power','crowd']
const nr=Object.fromEntries(places.map((k,i)=>[k,i]))
// Each track has a file of its own, see native/sound/build.py.
export const placeFile=skogen?'skogen':atLake?'ammern':'around'

// ── In the page ──
const box=([x,z,w,h],px,pz)=>hypot(max(0,abs(px-x)-w),max(0,abs(pz-z)-h))
const near=(d,r)=>1/(1+(d/r)**2)
const [parkX,parkZ]=[-2,28]
const flags=atLake?flagpoles:flagpoles.map(p=>[74,p[1]]),farm=halls.cottage??halls.farm,stable=halls.stable??halls.barn
// Where the road by Kävarp crosses a brook, and the dead tree that the
// woodpecker has chosen. They stand in surroundings.js, which draws them.
export const brook=[-127.44,102.04],snag=[-80.59,-155.37]
// Where the trolls live: the carved one by the road, the glade and the bog.
export const lairs=[[1.17,284.17],[-32.5,8],[88.5,239]]
// The main road past the car park.
const highway=[285,-20]
export function createAround(random=Math.random){
 const air=new Array(2*places.length).fill(0);let calls=[],me={x:0,z:0,view:0},clock=0,old=0
 const due={}
 let flex=0,answer=null,spoken=0
 // Something is about to be heard, some time between a and b seconds from now.
 const again=(name,a,b)=>due[name]=clock+a+(b-a)*random()
 // haze: how many metres of air it takes to shut out the high end. A bell or a
 // howl comes through where a bark does not.
 function say(name,x,z,force=1,reach=14,dull=0,haze=170,pitch=1){
  const dx=x-me.x,dz=z-me.z,d=hypot(dx,dz),gain=force/(1+(d/reach)**1.5)
  if(gain>.012&&calls.length<8)calls.push([name,gain,d>2?(cos(me.view??0)*dx-sin(me.view??0)*dz)/d*min(1,d/8):0,clip(dull+d/haze),pitch])
 }
 // From somewhere out there, seldom straight ahead.
 const afar=(name,force,from,to,dull,haze)=>{const a=random()*2*PI,d=from+(to-from)*random();say(name,me.x+sin(a)*d,me.z+cos(a)*d,force,40,dull,haze)}
 const nearest=(list,x,z)=>list.reduce((a,b)=>hypot(b[0]-x,b[1]-z)<hypot(a[0]-x,a[1]-z)?b:a)
 const often=(name,on,a,b,go)=>{if(!on)delete due[name];else if(!(name in due))again(name,a*.4,b);else if(clock>due[name]){again(name,a,b);go()}}
 // The loudspeakers at the start on Ämmern, one thing at a time. joy: how good
 // it was, from 0 to 3, for those who look on.
 function announce(name,joy=0){
  if(!atLake||clock<spoken)return
  spoken=clock+4.5;say(name,gate.x,gate.z,1.1,60,0,900)
  if(joy)say('cheer',halls.kiosk[0]-6,halls.kiosk[1]+16,.30+.10*joy,40,.05,400)
 }
 return {air,say,announce,
  // night and storm: from 0 to 1. fire: how much the goat burns.
  step(dt,now){
   // What nobody has fetched since the last picture is too late to be heard.
   calls.splice(0,old);me=now;clock+=dt
   const {x,z,view=0,night=0,storm=0,fire=0,speed=0}=me,calm=1-.75*storm
   const put=(name,gain,px=x,pz=z)=>{const i=2*nr[name],dx=px-x,dz=pz-z,d=hypot(dx,dz);air[i]=gain;air[i+1]=d>1?(cos(view)*dx-sin(view)*dz)/d*min(1,d/10):0}
   const to=([a,b])=>hypot(a-x,b-z),day=1-clip((night-.30)*3.3)
   const park=skogen||atLake?0:clip(1-box([parkX,parkZ,76,98],x,z)/45)
   // Follow the surveyed verge in the forest and the real shoreline (including
   // islands) at Ämmern. Looking left or right changes the stereo balance.
   const ice=shore(x,z),onIce=clip(1-ice/16)
   let trees
   if(skogen)trees=1-.78*clip(((me.plan?.inside(x,z)??4)-6)/14)
   else if(atLake)trees=clip((ice+24)/24)
   else trees=max(.35,clip(1+(polygon(limit,x,z)+4)/42)*(.55+.45*clip((90-x)/60)+.2*clip((-150-z)/60)))*(1-park)
   const door=doorways.reduce((a,b)=>abs(b-x)<abs(a-x)?b:a),gap=hypot(door-x,-72-z),pumps=hypot(max(0,abs(x-station.x)-4),max(0,abs(z-station.z)-9)),pole=nearest(flags,x,z),mast=to(pole)
   if(skogen||atLake){
    // No supermarket or pump on these maps. The wind has room to pick up
    // over the ice and the fields but dies away under a closed canopy.
    put('town',0);put('shop',0);put('pump',0)
    const gust=.74+.16*sin(.77*clock+.027*x)+.10*sin(1.37*clock-.046*z)
    const edge=(u,v)=>skogen?-(me.plan?.inside(u,v)??0):shore(u,v)
    const a=cos(view)*9,b=-sin(view)*9
    const bank=clip(.5+(edge(x+a,z+b)-edge(x-a,z-b))/28)-.5
    const exposure=1-trees
    put('forest',trees*(.18-.03*night)*(.72+.42*gust)*(1-.32*storm))
    put('lake',onIce*(.175+.07*exposure)*(.70+.43*gust)*(1-.26*storm))
    put('storm',storm*(.11+.28*exposure)*gust)
    air[2*nr.forest+1]=bank;air[2*nr.lake+1]=-bank;air[2*nr.storm+1]=-.55*bank
   }else{
    put('town',park*(.115-.065*night)*calm);put('shop',.22*near(gap,13)*(1-.45*night),door,-72);put('pump',.18*near(pumps,9),station.x,station.z)
    put('forest',min(1,trees)*(.135-.02*night)*(1-onIce)*calm);put('lake',.19*onIce*calm);put('storm',.25*storm*(1-.35*clip(1-min(gap,pumps)/12)))
   }
   put('flags',skogen?0:(.09+.11*storm)*near(mast,11),pole[0],pole[1]);put('fire',.62*fire*near(to(goat),13),goat[0],goat[1])
   if(skogen)woods(x,z,{trees,night,storm,day,speed,put,to})
   else if(atLake)start(x,z,{night,storm,day,onIce,put,to})
   else{
    // Somebody passes on the main road, a goods train goes through Mantorp and
    // a crow sits on one of the lamp posts.
    often('car',storm<.9,16+20*night,46+40*night,()=>say('car',highway[0],highway[1],1.1,60,.05,420))
    often('train',storm<.7,120,280,()=>afar('train',1.15,150,210,.05,380))
    often('crow',day>.5&&park>.4&&storm<.6,24,70,()=>afar('crow',.30,22,48,.05))
   }
   // Single sounds, each in its own place and at its own hour.
   const wild=trees>.3&&storm<.6
   often('raven',night<.4&&(wild||!atLake&&!skogen&&park<.2&&storm<.6),16,46,()=>afar('raven',.34,35,70,.10))
   often('owl',night>.55&&wild,22,58,()=>afar('owl',.40,30,60,.05))
   often('dog',to(farm)<120&&storm<.8,16,40,()=>say('dog',farm[0]+7,farm[1]+4,.60,30,.05))
   often('horse',to(stable)<70,11,30,()=>say(skogen&&random()<.6?'cow':'horse',stable[0]+5,stable[1],.46,20,.12))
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
 // Trollskogen. By day somebody works at the sawmill and the small birds and the
 // woodpecker are busy. At night the frost cracks the trunks, a wolf may howl,
 // and the trolls think that something is funny.
 function woods(x,z,{trees,night,storm,day,speed,put,to}){
  const {mill,tower}=halls,saw=box(mill,x,z),calm=storm<.55
  put('brook',.15*near(to(brook),9),brook[0],brook[1])
  put('saw',.17*day*near(saw,24),mill[0]-mill[2],mill[1])
  often('cut',day>.5&&saw<130,13,34,()=>say('cut',mill[0],mill[1],.40,34,.08))
  // The snow slides out of the crowns, with the dry snap of a branch.
  often('branch',trees>.68,8,24,()=>afar('twigs',(.12+.16*storm)*trees,8,22,.42))
  often('load',trees>.55,20,58,()=>afar('load',.30+.14*storm,7,24,.10))
  often('groan',trees>.55,26-16*storm,60-34*storm,()=>afar('groan',.17+.16*storm,6,20,.05))
  often('frost',trees>.4&&calm,night>.4?16:50,night>.4?50:150,()=>afar('frost',.36,10,42,.05,260))
  often('tit',day>.5&&calm&&trees>.25,9,30,()=>afar('tit',.20,7,24,0,260))
  often('woodpecker',day>.5&&calm&&trees>.25,18,52,()=>to(snag)<95?say('woodpecker',snag[0],snag[1],.62,30,0,260):afar('woodpecker',.42,34,74,.05,260))
  // It sits until the car is almost there.
  often('grouse',speed>5&&trees>.6,45,130,()=>afar('grouse',.50,6,14,0))
  often('wolf',night>.65&&calm,60,160,()=>afar('wolf',1.0,90,150,.05,420))
  often('bell',to(tower)<240,60,150,()=>say('bell',tower[0],tower[1],.52,60,0,520))
  const lair=nearest(lairs,x,z)
  often('troll',night>.55&&to(lair)<75,28,80,()=>say('troll',lair[0],lair[1],.62,30,.18,300))
 }
 // Ämmern. The generator hums behind the kiosk, sausages fry, and those who have
 // come to look talk to each other. Out on the ice there is more to hear the
 // larger the lake is: deep booms that nobody can tell where they come from.
 function start(x,z,{night,storm,day,onIce,put,to}){
  const {kiosk,tower}=halls,calm=storm<.6
  often('hello',hypot(gate.x-x,gate.z-z)<120,34,110,()=>announce('hello'))
  put('camp',.52*near(to(camp),9),camp[0],camp[1])
  put('grill',.10*near(box(kiosk,x,z),6),kiosk[0]-kiosk[2],kiosk[1])
  put('power',.15*near(hypot(kiosk[0]+4-x,kiosk[1]-7-z),13),kiosk[0]+4,kiosk[1]-7)
  put('crowd',(.13-.05*night)*(1-.5*storm)*near(min(box(kiosk,x,z),hypot(gate.x-x,gate.z-z)),19),kiosk[0]-6,kiosk[1]+8)
  often('rumble',onIce>.15,night>.4?14:22,night>.4?44:70,()=>afar('rumble',.95,50,130,0,600))
  // Somebody in the nearest tent makes the hole in the ice a little larger.
  const tent=nearest(tents,x,z)
  often('auger',day>.4&&calm&&to(tent)<110,16,52,()=>say('auger',tent[0],tent[1],.55,24,.05,300))
  often('sled',calm,70,190,()=>afar('sled',1.0,90,170,.05,420))
  often('bell',to(tower)<330,60,150,()=>say('bell',tower[0],tower[1],.58,70,0,700))
 }
}

// ── In the audio thread ──
// These come from all sides, the others from one place.
const wide=['town','forest','lake','storm','crowd']
export class Around{
 constructor(rate){this.rate=rate;this.gain=new Float64Array(2*places.length);this.lag=1-exp(-64*3.2/rate);this.wait=0;this.l=this.r=0;this.bank=null}
 use(bank){
  this.bank=bank
  // The file of this place only has what belongs here.
  const loop=(k,at)=>bank.loops[k]?new Texture(bank,k,this.rate,at%1):null
  this.left=places.map((k,i)=>loop(k,.07*i));this.right=places.map((k,i)=>wide.includes(k)?loop(k,.5+.07*i):null)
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
   const a=g[2*i],b=g[2*i+1],t=this.left[i];if(a+b<.0012||!t)continue
   const x=t.step(1),w=this.right[i];l+=a*x;r+=b*(w?w.step(1):x)
  }
  this.l=l;this.r=r
 }
}
