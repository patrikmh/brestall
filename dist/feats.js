import {allModels as models} from './classics.js'
import {skogen,atLake,atDepot} from './bana.js'
import {snowmen as woodland} from './ulrika.js'
import {men as icemen} from './ammern.js'
import {halls,masts,station,streetLamps} from './site.js'

// Badges to win while driving about. Nothing has to be started and nothing can
// be failed: the rules look at how the car moves and at what it comes close to.
// Only numbers in and numbers out here, so that they can be tested.
const {abs,atan2,cos,floor,hypot,max,min,PI,sign,sin}=Math
const wrap=a=>atan2(sin(a),cos(a)),TURN=2*PI,deg=PI/180,kmh=1/3.6
const SLIDE=11*deg // The same limit as in the challenges.
export const groups=['Sladdar','Konster','Utflykter','Krockar','För samlare','Hemliga']
// how: what to do. secret: what the page says until it has happened.
export const feats=[
 {id:'sladden',group:0,name:'Första sladden',how:'Håll en sladd i tre sekunder.'},
 {id:'cirkeln',group:0,name:'Cirkeln',how:'Sladda ett helt varv utan att räta upp bilen.'},
 {id:'attan',group:0,name:'Åttan',how:'Sladda en åtta: ett varv åt ena hållet och direkt ett åt det andra.'},
 {id:'karusellen',group:0,name:'Karusellen',how:'Sladda fem varv i rad åt samma håll.'},
 {id:'ringen',group:0,name:'Stora ringen',how:'Sladda ett varv som är minst 20 meter brett.'},
 {id:'pendeln',group:0,name:'Pendeln',how:'Kasta bilen från sida till sida fem gånger i rad.'},
 {id:'brestall',group:0,name:'Bre’ställ',how:'Håll bilen på tvären, minst 50 grader, i en hel sekund. Kör minst 15 km/h.'},
 {id:'langdans',group:0,name:'Långdans',how:'Sladda 200 meter i sträck. Munkar på stället räknas inte.'},
 {id:'magen',group:0,name:'Is i magen',how:'Sladda förbi ett hinder med mindre än en halvmeter till godo, i minst 25 km/h.'},
 {id:'agenten',group:1,name:'Agenten',how:'Backa i minst 15 km/h, kasta om bilen och kör vidare åt samma håll.'},
 {id:'baklanges',group:1,name:'Fel håll',how:'Kasta runt bilen så att den glider baklänges i minst 20 km/h.'},
 {id:'parkeringen',group:1,name:'Snyggt parkerat',how:'Sladda in och stanna inom en meter från en parkerad bil, utan att nudda den.'},
 {id:'rundpingis',group:1,name:'Rundpingis',how:'Sladda ett helt varv runt en snögubbe utan att köra på den.'},
 {id:'smallen',group:1,name:'Smällkaramell',how:'Få avgaserna att smälla tre gånger på femton sekunder. Lättast med Busbygge: varva ur, släpp gasen och ge full gas igen direkt.'},
 {id:'knuten',group:2,name:'Runt knuten',how:'Kör ett varv runt hela affären utan att krocka.'},
 {id:'blixthalka',group:2,name:'Blixthalka',how:'Kom upp i 70 km/h. Runvägen är lång och rak.'},
 {id:'snoplogen',group:2,name:'Snöplogen',how:'Plöj 100 meter på fälten utan att stanna.'},
 {id:'tanken',group:2,name:'Full tank',how:'Stanna vid en pump på macken.'},
 {id:'granen',group:2,name:'Sista granen',how:'Macken saknar gran. Hämta en framför affären och kör dit den utan att krocka.'},
 {id:'busvader',group:2,name:'Busväder',how:'Sladda ett helt varv på natten i snöyra.'},
 {id:'norrsken',group:2,name:'Norrsken',how:'Sladda ett helt varv under norrskenet. Det syns svagt i norr på natten när vädret är klart.'},
 {id:'strike',group:3,name:'Strike',how:'Vält alla tio på kägelbanan i ett svep. Den ligger vid lastbilarna, och snögubbarna reser sig igen när du kör därifrån.'},
 {id:'tovader',group:3,name:'Töväder',how:'Kör på tjugo olika snögubbar. De står lite överallt, även ute på fälten.'},
 {id:'vagnar',group:3,name:'Vagnsamlaren',how:'Kör loss femtio kundvagnar på en runda.'},
 {id:'rivning',group:3,name:'Rivningskontoret',how:'Riv alla sex väderskydden för kundvagnar på en runda.'},
 {id:'skrotbilen',group:3,name:'Skrotbilen',how:'Buckla till bilen fram, bak och på båda sidorna. En omstart lagar den.'},
 {id:'familjen',group:4,name:'Hela familjen',how:'Sladda ett helt varv med varje bil i garaget.'},
 {id:'guldet',group:4,name:'Fyra guld',how:'Ta guld i alla fyra utmaningarna.'},
 {id:'stolpskott',group:5,name:'Stolpskott',how:'Du körde på en lyktstolpe i minst 30 km/h.',secret:'Den här brukar lösa sig av misstag.'},
 {id:'fikapaus',group:5,name:'Fikapaus',how:'Du stod still i en minut med motorn i gång.',secret:'Ta det lugnt en stund.'}
]
export const featNamed=id=>feats.find(f=>f.id===id)
// How many different snowmen it takes, out of all that stand about, and how
// much of the other things there is to knock down.
export const MEN=20,CROWD=26,PINS=10,CARTS=50,SHELTERS=6,CARS=models.length
// The snowmen at the other places count too, numbered after those at the depot.
export const FIRST=skogen?CROWD:atLake?CROWD+woodland.length:0
// Where the trees are sold, where they are wanted and where the pumps stand,
// as centre and half size.
const [far]=masts[0],depot=halls.depot??[far,far],sale=atDepot?[50,-66,5.5,4.6]:[far,far,0,0],yard=atDepot?[180,61,32,25]:sale
const pumps=[...[-6.6,6.6].map(k=>[station.x,station.z+k,.62,2.1]),...[-3.4,3.4].map(k=>[station.truck[0],station.truck[1]+k,.55,1.3])]
const lamps=[...masts,...streetLamps]
const within=([a,b,w,h],x,z)=>abs(x-a)<w&&abs(z-b)<h
// From the sides of the car, as the collisions see it, to a box.
function gap(car,[a,b,w,h,,yaw=0]){
 let g=99;const c=cos(yaw),s=sin(yaw)
 for(const o of [-1.52,0,1.52]){const x=car.x-sin(car.yaw)*o-a,z=car.z-cos(car.yaw)*o-b;g=min(g,hypot(max(0,abs(x*c-z*s)-w),max(0,abs(x*s+z*c)-h))-.93)}
 return g
}
// What an earlier visit has left behind. Anything that isn't known is dropped.
function tidy(old){
 const list=(v,ok)=>Array.isArray(v)?[...new Set(v)].filter(ok):[],small=n=>i=>Number.isInteger(i)&&i>=0&&i<n
 return {won:list(old?.won,id=>!!featNamed(id)),cars:list(old?.cars,small(CARS)),men:list(old?.men,small(CROWD+woodland.length+icemen.length))}
}

// things(x,z): what can be hit near a place, as centre and half size. parked:
// the parked cars, the same way. men: the snowmen, each with x, z and whether it
// is down. keep is called when there is more to save.
export function createFeats({things=()=>[],parked=[],men=[],saved:old=null,keep=()=>{}}={}){
 const saved=tidy(old),got=id=>saved.won.includes(id)
 let events=[],time=0,last=null,chain=null,pops=[],back=null,slid=null,brush=null,news=null
 let ring=null,bump=-9,broad=0,wrong=0,deep=0,shallow=0,pumped=0,idle=0,loaded=0,round=0,asked=0,carrying=false,wrecked=[0,0,0]
 const win=id=>{if(got(id))return;saved.won.push(id);if(news?.id===id)news=null;keep(saved);events.push({kind:'won',id})}
 // Something counted. The line stays up for a moment.
 const shout=(id,text,f=0)=>{news={id,text,f,until:time+3.4};events.push({kind:'step',id})}
 const tell=(id,text,f=0)=>{if(!got(id))shout(id,text,f)}
 const leg=side=>({side,time:0,turned:0,bend:0,dist:0,peak:0,path:[]})
 const laps=l=>l.turned/TURN
 // How many times in a row the tail has swung over.
 function swings(){
  let n=0
  for(let i=chain.legs.length-1;i>=0;i--){const l=chain.legs[i];if(l.peak<17*deg||l.time>4||abs(l.turned)>3.6)break;n++}
  return max(0,n-1)
 }
 // A slide goes on until the car has been straight for most of a second.
 // Going round on the spot with the wheels spinning is one too, although the
 // car points almost the same way as it moves.
 function slide(dt,car,drift,course){
  const turn=car.yaw-last.yaw,donut=car.spin>2.4&&abs(turn)>.7*dt
  const on=!car.reverse&&(car.speed>1.7&&abs(car.slip)>SLIDE||donut),side=donut?sign(turn):sign(drift)||1
  if(!chain&&on)chain={time:0,far:0,loose:0,legs:[leg(side)],around:men.map(()=>0)}
  if(!chain){if(ring&&(ring.met||time-ring.at>3.5))ring=null;return}
  chain.loose=on?max(0,chain.loose-dt*3):chain.loose+dt
  if(chain.loose>.9||car.impact>1.2||car.reverse){chain=null;return}
  const legs=chain.legs;let l=legs.at(-1)
  if(on&&side!==l.side){
   // A twitch is no change of direction.
   if(l.time<.3&&legs.length>1){legs.pop();l=legs.at(-1)}
   if(side!==l.side){legs.push(l=leg(side));if(legs.length>9)legs.shift()}
  }
  // Changing the weather mid-slide starts a new lap for that badge only.
  const weather=car.night&&car.storm?'busvader':car.night&&car.clear?'norrsken':null
  if(chain.weather!==weather||chain.weatherLeg!==l){
   chain.weather=weather;chain.weatherLeg=l;chain.weatherFrom=l.turned
  }
  const step=car.speed*dt
  l.time+=dt;l.dist+=step;l.peak=max(l.peak,abs(drift));l.turned+=wrap(turn)*l.side
  if(car.speed>1.5)l.bend+=wrap(course-last.course)*l.side
  if(on)chain.time+=dt
  if(on&&car.speed>12*kmh)chain.far+=step
  // The path is kept so that the length of the last lap can be measured.
  if(!l.path.length||l.bend>l.path.at(-1)[0]+.1)l.path.push([l.bend,l.dist])
  while(l.path.length>1&&l.path[1][0]<=l.bend-TURN)l.path.shift()
  if(chain.time>=3)win('sladden')
  const n=laps(l)
  if(n>=1){
   win('cirkeln')
   if(weather&&l.turned-chain.weatherFrom>=TURN)win(weather)
   if(!saved.cars.includes(car.model)&&car.model<CARS){
    saved.cars.push(car.model);keep(saved)
    if(saved.cars.length>=CARS)win('familjen');else if(saved.cars.length>1)tell('familjen',saved.cars.length+' av '+CARS+' bilar',saved.cars.length/CARS)
   }
  }
  if(n>=5)win('karusellen')
  // The other half of an eight has to begin soon after the first.
  if(n>=.94){if(ring?.side===-l.side&&ring.met)win('attan');else ring={side:l.side,at:time}}
  if(ring&&l.side!==ring.side&&n>.05&&n<.5&&!ring.met){if(time-ring.at<3.5)ring.met=true;else ring=null}
  if(l.bend>=TURN&&l.dist-l.path[0][1]>=20*PI)win('ringen')
  if(swings()>=5)win('pendeln')
  if(chain.far>=200)win('langdans')
  men.forEach((m,i)=>{
   const [a,b]=m.down?[1e6,0]:[m.x,m.z]
   if(hypot(car.x-a,car.z-b)>24){chain.around[i]=0;return}
   chain.around[i]+=wrap(atan2(car.x-a,car.z-b)-atan2(last.x-a,last.z-b))
   if(abs(chain.around[i])>=TURN*.98)win('rundpingis')
  })
 }
 function tricks(dt,car,drift,course){
  const going=car.speed*cos(drift) // Forwards along the car.
  broad=abs(drift)>50*deg&&abs(drift)<115*deg&&car.speed>=15*kmh&&!car.reverse?broad+dt:0
  if(broad>=1)win('brestall')
  // Close by, sideways and at speed. It counts when the car has got away.
  if(car.impact>.3){brush=null;bump=time}
  if(abs(car.slip)>20*deg&&car.speed>=25*kmh&&time-bump>1.5)for(const o of things(car.x,car.z)){const g=gap(car,o);if(g<.5&&g>0&&(!brush||brush.o!==o))brush={o,at:time}}
  if(brush&&time-brush.at>1){brush=null;win('magen')}
  if(car.reverse&&going<-15*kmh&&abs(drift)>150*deg)back={yaw:car.yaw,course,at:time}
  if(back&&time-back.at>4||car.impact>1.2)back=null
  if(back&&going>9*kmh&&abs(wrap(car.yaw-back.yaw))>140*deg&&abs(wrap(course-back.course))<70*deg){back=null;win('agenten')}
  wrong=!car.reverse&&!back&&abs(drift)>145*deg&&car.speed>=20*kmh?wrong+dt:0
  if(wrong>.2)win('baklanges')
  if(abs(car.slip)>30*deg&&car.speed>4&&!car.reverse)slid={at:time,still:0}
  if(slid&&(car.impact>.3||time-slid.at>4))slid=null
  if(slid&&car.speed<.3&&(slid.still+=dt)>.3){if(parked.some(o=>gap(car,o)<1))win('parkeringen');slid=null}
  if(car.pop){
   pops=[...pops.filter(t=>time-t<15),time]
   if(pops.length>2)win('smallen');else tell('smallen',pops.length+' av 3 smällar',pops.length/3)
  }
 }
 function trips(dt,car){
  // Round the shop, whichever way. A crash means starting over.
  if(car.impact>1.5){if(abs(round)>2)tell('knuten','Krock. Varvet börjar om.');round=asked=0}
  round+=wrap(atan2(car.x-depot[0],car.z-depot[1])-atan2(last.x-depot[0],last.z-depot[1]))
  const quarter=floor(abs(round)/TURN*4+.02)
  if(quarter>asked){asked=quarter;if(quarter===2)tell('knuten','Halva varvet kvar',.5);else if(quarter===3)tell('knuten','En fjärdedel kvar',.75)}
  if(abs(round)>=TURN){round=asked=0;win('knuten')}
  if(car.speed>=70*kmh)win('blixthalka')
  if(car.deep>.12&&car.speed>1){deep+=car.speed*dt;shallow=max(0,shallow-dt)}
  else if((shallow+=dt)>(car.speed>1?1.2:.8))deep=0
  if(deep>=100)win('snoplogen')
  const still=car.speed<.3
  pumped=still&&pumps.some(o=>gap(car,o)<1.7)?pumped+dt:0
  if(pumped>1)win('tanken')
  loaded=still&&within(carrying?yard:sale,car.x,car.z)?loaded+dt:0
  if(!carrying&&loaded>1&&!got('granen')){carrying=true;loaded=0;events.push({kind:'tree'});tell('granen','Granen är på taket. Kör den till macken.',.5)}
  else if(carrying&&car.impact>3){carrying=false;events.push({kind:'tree'});tell('granen','Granen ramlade av. Hämta en ny.')}
  else if(carrying&&loaded>.6){carrying=false;win('granen')}
  if(car.man!=null&&!saved.men.includes(car.man)&&!got('tovader')){
   saved.men.push(car.man);keep(saved)
   if(saved.men.length>=MEN)win('tovader');else tell('tovader',saved.men.length+' av '+MEN+' snögubbar',saved.men.length/MEN)
  }
  if(car.golds>=4)win('guldet')
  // The result of a throw is told every time, also when the badge is won.
  if(car.score!=null){if(car.score>=PINS&&!got('strike'))win('strike');else shout('strike',car.score>=PINS?'Strike!':car.score+' av '+PINS+' käglor',car.score/PINS)}
  const {carts=0,torn=0,sides=0}=car,[a,b,c]=wrecked
  if(carts!==a||torn!==b||sides!==c){
   wrecked=[carts,torn,sides]
   if(carts>=CARTS)win('vagnar');else if(floor(carts/10)>floor(a/10))tell('vagnar',carts+' av '+CARTS+' kundvagnar',carts/CARTS)
   if(torn>=SHELTERS)win('rivning');else if(torn>b)tell('rivning',torn+' av '+SHELTERS+' väderskydd',torn/SHELTERS)
   if(sides>=4)win('skrotbilen');else if(sides>c&&sides>1)tell('skrotbilen',sides+' av 4 sidor',sides/4)
  }
  if(car.impact>=30*kmh&&lamps.some(([x,z])=>hypot(x-car.x,z-car.z)<3.4))win('stolpskott')
  idle=car.speed<.2&&!car.busy?idle+dt:0
  if(idle>=60)win('fikapaus')
 }
 function update(dt,car){
  events=[];time+=dt
  const course=car.speed>.5?atan2(-car.vx,-car.vz):last?.course??car.yaw,drift=car.speed>.5?wrap(car.yaw-course):0
  // The first step after a start only shows where the car is.
  last??={x:car.x,z:car.z,yaw:car.yaw,course}
  slide(dt,car,drift,course);tricks(dt,car,drift,course);trips(dt,car)
  last={x:car.x,z:car.z,yaw:car.yaw,course}
  if(news&&time>news.until)news=null
  return events
 }
 // What the driver is in the middle of and closest to finishing.
 function view(){
  if(news)return news
  if(!chain){return deep>35&&!got('snoplogen')?{id:'snoplogen',f:deep/100,text:floor(deep)+' av 100 m'}:null}
  const l=chain.legs.at(-1),n=laps(l),list=[]
  const add=(id,f,text,from=.3)=>{if(!got(id)&&f>from)list.push({id,f:min(.99,f),text})}
  add('cirkeln',n,'',.45)
  if(ring?.met&&l.side!==ring.side)add('attan',.5+n/2,'Ett varv till åt det här hållet')
  else if(n>=.94)add('attan',.5,'Kasta om och ta ett varv åt andra hållet')
  if(n>=1)add('karusellen',n/5,floor(n)+' av 5 varv')
  if(got('cirkeln')&&l.bend>2){const wide=2*(l.dist-l.path[0][1])/(l.bend-l.path[0][0]);if(wide>=18)add('ringen',l.bend/TURN,floor(wide)+' m brett')}
  const s=swings();if(s>1)add('pendeln',s/5,s+' av 5')
  add('langdans',chain.far/200,floor(chain.far)+' av 200 m')
  if(got('cirkeln'))add('rundpingis',max(0,...chain.around.map(abs))/TURN,'',.4)
  return list.reduce((a,b)=>a&&a.f>=b.f?a:b,null)
 }
 // How far along something is that is gathered over many drives.
 const counted=id=>got(id)?null:id==='familjen'?[saved.cars.length,CARS]:id==='tovader'?[saved.men.length,MEN]:null
 // The car has been moved. What was going on is over, but nothing is lost.
 function reset(){last=chain=ring=back=slid=brush=news=null;pops=[];broad=wrong=deep=shallow=pumped=idle=loaded=round=asked=0;carrying=false;wrecked=[0,0,0]}
 return {update,view,reset,counted,saved,got,get carrying(){return carrying}}
}
