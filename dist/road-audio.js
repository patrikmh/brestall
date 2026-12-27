import {Band,clip} from './redblock.js?v=42'
import {Texture} from './sampler.js?v=42'
import {skogen,atLake} from './bana.js?v=56'
import {halls,station,shore} from './site.js?v=57'

// Evaluate the four tyre contacts on the game thread, in wheel order
// LF, LR, RF, RR. Transmit numbers only. The walls of the shop answer and
// the canopies at the filling station close in the sound, both from the plan.
const walls=skogen||atLake?Object.values(halls):[halls.depot]
const under=(x,z,a,b,w,h)=>clip((w-Math.abs(x-a))*.56)*clip((h-Math.abs(z-b))*.56)
// How much of the ground under two tyres is asphalt: 0 on snow and ice, 1 where
// it lies bare. See footing.js.
const bare=(a,b)=>clip(((a.foot??0)+(b.foot??0)-1.9)/1.1)
export function surroundings(chassis,wheels,x,z,view,footing){
 const [lf,lr,rf,rr]=chassis.contacts
 // The nearest real building, including the barns and boathouses. A
 // reflection crossing from one facade to another fades in Motor.
 let wallX=0,wallZ=0,wallDist=Infinity
 for(const [u,v,w,h] of walls){
  const dx=Math.max(u-w,Math.min(u+w,x))-x,dz=Math.max(v-h,Math.min(v+h,z))-z
  const d=Math.hypot(dx,dz)
  if(d<wallDist){wallX=dx;wallZ=dz;wallDist=d}
 }
 // AudioWorklet knows nothing of the selected course. Read the actual
 // wheel patches here and send only scalars, including for split grip.
 const patch=w=>{
  const u=w.px??x,v=w.pz??z
  if(skogen)return clip((footing?.at(u,v)??0)/.62)
  return clip(-shore(u,v)/2)
 }
 const left=skogen||atLake?(patch(wheels[0])+patch(wheels[1]))*.5:0
 const right=skogen||atLake?(patch(wheels[2])+patch(wheels[3]))*.5:0
 return {
  gravelL:skogen?left:0,gravelR:skogen?right:0,lakeL:atLake?left:0,lakeR:atLake?right:0,
  spin:chassis.spin,slide:chassis.slide,spinRate:chassis.omega,shifting:chassis.shift>0,
  shiftLeft:chassis.shift,drivePower:chassis.drivePower,regenPower:chassis.regenPower,driveUtil:chassis.driveUtil,jab:chassis.jab,
  frontRecovery:chassis.awd&&chassis.regen>0?clip((-lf.driveForce-rf.driveForce)/Math.max(.0001,-lf.driveForce-rf.driveForce-lr.driveForce-rr.driveForce)):0,
  // Wheels that have stopped turning on an old car, and the valves that keep
  // them from doing so on a newer one.
  lockL:chassis.absActive?0:Math.max(lf.brakeSlip??0,lr.brakeSlip??0),lockR:chassis.absActive?0:Math.max(rf.brakeSlip??0,rr.brakeSlip??0),abs:chassis.absActive,
  tyre:chassis.tyre,wheelbase:chassis.base,trackWidth:chassis.track,
  gripL:(lf.grip+lr.grip)*.5,gripR:(rf.grip+rr.grip)*.5,
  fwd:chassis.fwd,
  driveGripL:chassis.awd?lr.grip+chassis.frontDrive*(lf.grip-lr.grip):(chassis.fwd?lf:lr).grip,
  driveGripR:chassis.awd?rr.grip+chassis.frontDrive*(rf.grip-rr.grip):(chassis.fwd?rf:rr).grip,
  powderL:(wheels[0].powder+wheels[1].powder)*.5,
  powderR:(wheels[2].powder+wheels[3].powder)*.5,
  ridgeL:Math.max(wheels[0].bank,wheels[1].bank),
  ridgeR:Math.max(wheels[2].bank,wheels[3].bank),
  wall:clip(1-wallDist/34),wallDelay:2*Math.min(34,wallDist)/337,
  wallPan:(Math.cos(view)*wallX-Math.sin(view)*wallZ)/Math.max(wallDist,1),
  bareL:bare(lf,lr),bareR:bare(rf,rr),
  roof:Math.max(under(x,z,station.x,station.z,5.5,10.9),under(x,z,...station.truck,2.7,7.5))
 }
}

const tau=Math.PI*2
// The recorded textures under a tyre: packed snow, fast and slow, studs on ice,
// sliding on either and spinning on either.
const kinds=['roll','crunch','studs','slide','scratch','dig','whirr']
// And those that only belong to one place: gravel at speed, at a walking pace
// and going sideways, and the hollow sound of a car on thick ice.
const special=['gravel','grit','skid','hollow']
class Track{
 constructor(rate,side){
  this.side=side
  this.roll=this.scrape=this.ice=this.snow=this.hit=this.hard=0
  this.rollTarget=this.scrapeTarget=this.iceTarget=this.snowTarget=this.speed=0
  this.road=new Band(side?136:114,1.08,rate)
  this.crust=new Band(side?688:603,.81,rate)
  this.chip=new Band(side?3144:3680,2.1,rate)
  this.plate=new Band(side?271:249,5.3,rate)
  this.skate=new Band(side?1337:1094,3.8,rate)
  this.attack=1-Math.exp(-34/rate)
  this.letGo=Math.exp(-18/rate)
  this.shed=Math.exp(-617/rate)
  this.spinAttack=1-Math.exp(-76/rate)
  this.lock=1-Math.exp(-265/rate)
  this.dt=1/rate
  this.rate=rate
  this.textures=this.asphalt=null;this.heard=this.dry=this.dryTarget=this.wet=this.squeal=this.paceWet=this.paceSqueal=0
  this.gain=new Float32Array(kinds.length);this.pace=new Float32Array(kinds.length).fill(1);this.wait=0
  this.own=null;this.ownGain=new Float32Array(special.length);this.ownPace=new Float32Array(special.length).fill(1)
  this.resetSpin()
 }
 use(bank){
  // The two sides start in different places and never go quite as fast.
  this.textures=bank?kinds.map((k,i)=>new Texture(bank,k,this.rate,this.side?.53+.03*i:.02*i)):null;this.heard=0
 }
 // From the file of the place. No track has both gravel and ice.
 place(bank){this.own=bank&&special.some(k=>bank.loops[k])?special.map((k,i)=>bank.loops[k]?new Texture(bank,k,this.rate,this.side?.49+.05*i:.04*i):null):null;this.ownGain.fill(0)}
 // Asphalt, from the file that is fetched last.
 more(bank){this.asphalt=bank?['wet','squeal'].map((k,i)=>new Texture(bank,k,this.rate,this.side?.51+.07*i:.03*i)):null}
 resetSpin(){
  this.drive=this.pack=this.pulse=this.travel=0
  this.bias=this.biasTarget=0
  this.gravel=this.lake=this.gravelTarget=this.lakeTarget=0
  this.spacing=this.side?.039:.044
 }
 update(s){
  const right=this.side
  const ridge=right?s.ridgeR:s.ridgeL
  const powder=(right?s.powderR:s.powderL)??s.plough
  const grip=(right?s.gripR:s.gripL)??s.grip
  // Excess tread speed in m/s comes from the driven axle. A broadside
  // slide, high road speed or engine revs alone cannot start this layer.
  const locked=(s.hand&&!s.fwd)||s.brake
  const spin=locked?0:s.spin
  this.driveTarget=clip((spin-.9)/8.5)**.66
  this.stud=s.tyre==='friction'?0:s.tyre==='ice'?1:.64
  this.driveRate=locked?this.lock:this.spinAttack
  this.advance=spin*this.dt
  const driven=(right?s.driveGripR:s.driveGripL)??grip
  // Both wheels share a simulated driveline speed. Weight the audible
  // scrub towards the less grippy patch, without inventing independent
  // wheel speeds. Freeze small variations around a straight run.
  const across=(right?s.driveGripL:s.driveGripR)??driven
  const spread=across-driven
  this.biasTarget=Math.sign(spread)*clip((Math.abs(spread)-.055)*1.55)
  this.packTarget=clip(driven+.64*powder)
  const speed=s.speed
  const movement=clip(speed*.31+spin*.21)
  const turning=Math.max(s.slide,Math.abs(s.slip)*1.13)
  const slip=clip(turning+(s.hand?.8:0)+.18*Number(s.brake)+.62*((right?s.lockR:s.lockL)??0))*movement
  this.iceTarget=clip(1-grip)
  this.dryTarget=((right?s.bareR:s.bareL)??0)*(1-clip(powder*1.4))
  const exposed=1-clip(1.7*powder)
  this.gravelTarget=exposed*((right?s.gravelR:s.gravelL)??0)
  this.lakeTarget=exposed*((right?s.lakeR:s.lakeL)??0)
  this.rollTarget=clip(speed/18+spin*.036)**.72
  this.scrapeTarget=slip
  this.snowTarget=clip(.43*grip*this.rollTarget+
    (1.22*powder+.67*ridge)*movement+.48*grip*slip)
  this.ground=speed;this.spun=spin;this.loose=clip(powder)
  // How fast lumps of snow are thrown into the wheel arch.
  this.lumps=clip(spin/9)*(.35+.65*clip(driven+powder))+.55*clip(powder+ridge)*movement*clip(speed/9)+.22*slip*grip*clip(speed/10)
  // Contact spike followed by smaller pieces falling back into the arch.
  this.hit=Math.max(this.hit,clip((ridge-(this.previous??0))*1.18)*movement)
  this.previous=ridge
 }
 step(n,v,breakaway){
  const a=this.attack
  this.roll+=a*(this.rollTarget-this.roll)
  this.scrape+=a*(this.scrapeTarget-this.scrape)
  this.snow+=a*(this.snowTarget-this.snow)
  this.ice+=a*(this.iceTarget-this.ice)
  this.gravel+=a*(this.gravelTarget-this.gravel)
  this.lake+=a*(this.lakeTarget-this.lake)
  const {roll,scrape,ice,snow}=this
  // Uneven tread spacing breaks the scraping sound into little bursts.
  // Their rate follows distance scrubbed across the surface, even when
  // the car itself is barely moving. No pitched tyre squeal.
  this.drive+=this.driveRate*(this.driveTarget-this.drive)
  this.bias+=a*(this.biasTarget-this.bias)
  this.pack+=a*(this.packTarget-this.pack)
  this.travel+=this.advance
  this.pulse*=this.shed
  if(this.travel>=this.spacing){
   this.travel-=this.spacing
   this.spacing=.043+.011*n
   this.pulse=1+.39*v
  }
  const churn=this.drive*(.69+.87*this.pulse)*(1+.37*this.bias)
  const rasp=churn*(1-this.pack),spray=churn*this.pack
  const eventRate=(44*roll+98*scrape)*(ice+.29)+this.hit*175+390*rasp
  this.hard*=this.shed
  if(n>1-2*eventRate*this.dt)this.hard=.42+Math.abs(v)*.58
  const pattern=this.chip.step(v*this.hard)
  const bass=this.road.step(n)*(.29*roll+.29*snow+.92*this.hit+.41*spray)
  // The rattle of the studs and the hiss of packed snow grow faster than the
  // speed. They carry on a phone, where the low rumble is not heard at all.
  const pace=roll*roll*roll
  const grain=this.crust.step(v),edge=this.skate.step(n)
  const crunch=grain*(.064*roll+.86*pace+.088*scrape+.143*snow+.26*this.hit+.25*churn+.13*spray)
  const skitter=edge*(.019*roll*ice+.46*pace+(.10+.217*ice)*scrape+.37*rasp)
  let sound=bass+crunch+skitter+pattern*(.09*roll+.36*pace+.11*scrape+.09*this.hit+.33*rasp+.11*spray)
  if(this.textures){
   if(this.heard<1)this.heard=Math.min(1,this.heard+this.dt*3)
   if(--this.wait<=0){this.wait=16;this.blend()}
   let real=0;const g=this.gain,p=this.pace
   for(let i=0;i<g.length;i++)if(g[i]>.0015)real+=g[i]*this.textures[i].step(p[i])
   if(this.own){const g=this.ownGain,p=this.ownPace;for(let i=0;i<g.length;i++)if(g[i]>.0015)real+=g[i]*this.own[i].step(p[i])}
   if(this.asphalt){
    if(this.wet>.0015)real+=this.wet*this.asphalt[0].step(this.paceWet)
    if(this.squeal>.0015)real+=this.squeal*this.asphalt[1].step(this.paceSqueal)
   }
   // The noise that is worked out only keeps the edge, which a phone needs.
   sound=sound*(1-.76*this.heard)+1.43*real*this.heard
  }
  // The first loading of the tread is brief. Only the driven patch
  // colours this release. Reuse the two broad noise bands, with more
  // upper edge from studs on glass and a softer crunch on packed snow.
  if(breakaway>.001){
   const hard=(1-this.pack)*(.52+.48*this.stud)
   sound+=breakaway*(1+.34*this.bias)*((.63-.38*hard)*grain+(.14+.72*hard)*edge)
  }
  // A low ring under the studs on the lake. On gravel the individual
  // impacts in the arches stand out even before the recordings arrive.
  if(this.lake>.001)sound+=this.lake*this.plate.step(n*(.11*roll+.24*scrape+.48*this.hard)*(.55+.70*this.stud))
  if(this.gravel>.001)sound+=this.gravel*pattern*(.16*roll+.37*scrape+.24*churn)
  // Studs tap on the hard surface, not through loose powder. Let the
  // taps follow distance scrubbed even while the car hardly moves.
  if(ice>.1)sound+=ice*(1-this.loose)*this.stud*(.042*roll+.19*churn)*pattern
  this.hit*=this.letGo
  return sound
 }
 // How much is heard of each texture, and how fast it goes by.
 blend(){
  const {roll,scrape,ice,snow,drive,pack,ground=0,spun=0,loose=0,gain,pace}=this,soft=1-ice,quick=clip(ground/17),side=this.side?1.03:.97
  const slow=clip(ground*1.3)*(1-clip((ground-4.5)/8)),rolls=roll*(1-.45*scrape)
  gain[0]=soft*rolls*(.08+.83*quick)+.18*loose*roll
  gain[1]=(.30*soft+.55*loose)*slow*(1-.5*scrape)
  gain[2]=ice*roll*(.14+.64*quick)*(1-.35*scrape)*(.16+1.15*this.stud)
  gain[3]=scrape*soft*(.20+1.05*quick)+.26*snow*loose*quick
  gain[4]=scrape*ice*(.24+.95*quick)
  const spinLevel=drive*(1+.37*this.bias)
  gain[5]=spinLevel*(.16+.84*pack)*.42
  gain[6]=spinLevel*(1-pack)*.40
  pace[0]=(.74+.46*quick)*side;pace[1]=(.70+.055*Math.min(ground,9))*side;pace[2]=(.72+.62*quick)*side
  pace[3]=(.80+.38*quick)*side;pace[4]=(.82+.40*quick)*side
  const turning=clip(spun/12);pace[5]=(.74+.58*turning+.05*this.pulse)*side;pace[6]=(.80+.66*turning)*side
  // Exposed gravel in the woods, and the lake that answers under the car. Until
  // the file of the place has come, the textures above have to do.
  const {own,ownGain:more}=this
  if(own?.[0]&&this.gravel>.002){
   const g=this.gravel,p=this.ownPace,crawl=clip(ground*1.1)*(1-clip((ground-3.5)/7))
   more[0]=g*rolls*(.10+.80*quick);more[1]=g*crawl*(.27-.12*scrape);more[2]=g*(scrape*(.24+.80*quick)+drive*(.44+.14*quick))
   p[0]=(.78+.42*quick)*side;p[1]=(.66+.07*Math.min(ground,8))*side;p[2]=(.80+.30*quick+.12*clip(spun/12)+.04*this.pulse)*side
   const less=1-.86*g;gain[0]*=less;gain[1]*=less;gain[2]*=1-.70*g;gain[3]*=less;gain[4]*=less;gain[5]*=1-.62*g;gain[6]*=1-.62*g
  }else if(this.gravel>.002){
   const g=this.gravel
   gain[0]+=g*rolls*(.22+.26*quick)
   gain[2]*=1-.60*g;gain[3]*=1-.68*g;gain[4]*=1-.64*g
   gain[5]+=g*(scrape*(.29+.54*quick)+drive*.31)
   pace[5]+=g*scrape*.26*quick
  }
  if(this.lake>.002){
   const k=this.lake
   gain[0]*=1-.72*k;gain[3]*=1-.68*k
   gain[2]+=k*rolls*(.11+.23*quick)
   gain[4]+=k*scrape*(.12+.33*quick)
   gain[6]+=k*drive*.15
  }
  if(own?.[3]){more[3]=this.lake*rolls*(.10+.62*quick);this.ownPace[3]=(.80+.34*quick)*side}
  // On asphalt the studs rattle, the water hisses, and a slide makes the rubber
  // sing. There is no snow left there to crunch.
  this.dry+=.0022*(this.dryTarget-this.dry);const dry=this.asphalt?this.dry:0
  if(dry>.002){
   const less=1-.80*dry;gain[0]*=less;gain[1]*=less;gain[3]*=1-.72*dry;gain[5]*=1-.75*dry;gain[2]+=dry*rolls*(.06+.30*quick)
   const push=clip((scrape-.20)*1.5)*clip(ground/5),burn=drive*(1-.5*quick)
   this.wet=dry*roll*(.10+.62*quick);this.squeal=dry*Math.max(.62*push,.48*burn)
   this.paceWet=(.78+.42*quick)*side;this.paceSqueal=(.80+.16*quick+.10*scrape+.03*this.pulse)*side
  }else this.wet=this.squeal=0
 }
}

export class Road{
 constructor(rate){
  this.left=new Track(rate,0);this.right=new Track(rate,1)
  this.thud=new Band(84,1.46,rate)
  this.latch=new Band(1450,2.81,rate)
  this.relay=new Band(2400,4.14,rate)
  this.buffet=new Band(240,.68,rate)
  this.wind=new Band(835,.7,rate)
  this.splash=new Band(3050,1.3,rate)
  this.relax=1-Math.exp(-18/rate)
  this.slow=1-Math.exp(-3.8/rate)
  this.release=Math.exp(-17/rate)
  this.peelDecay=Math.exp(-25/rate)
  this.peelAttack=1-Math.exp(-440/rate)
  this.tick=Math.exp(-122/rate)
  this.dt=1/rate
  this.gust=this.windMix=this.squall=this.speed=this.pan=0
  this.reverse=this.gearAngle=this.braking=0
  this.l=this.r=0;this.reset()
  this.rate=rate;this.air=this.rattle=this.valves=null;this.shaken=this.shakes=0
  this.held=this.holding=this.beat=this.stroke=0;this.strokeDecay=Math.exp(-34/rate)
 }
 // Gravel or thick ice, whichever there is here.
 place(bank){this.left.place(bank);this.right.place(bank)}
 // The rest of it: asphalt, and loose metal on a car that has been in a crash.
 more(bank){this.left.more(bank);this.right.more(bank);this.rattle=bank?new Texture(bank,'rattle',this.rate):null;this.valves=bank?.loops.abs?new Texture(bank,'abs',this.rate):null}
 use(bank){this.left.use(bank);this.right.use(bank);this.air=bank?[new Texture(bank,'wind',this.rate,0),new Texture(bank,'wind',this.rate,.47)]:null}
 reset(){
  // What happened just now, for the sounds that Motor plays.
  this.news={pull:0,drop:0,gear:0,press:0,tick:0,tock:0,click:0,bump:0,bank:0}
  this.hand=this.hit=this.clutch=this.clack=this.brakeTick=this.bump=this.catch=0
  this.spinPeak=this.peel=this.edge=this.seat=this.intensity=0
  this.left.resetSpin();this.right.resetSpin()
  this.left.previous=this.right.previous=0
  this.left.roll=this.right.roll=this.left.scrape=this.right.scrape=0
  this.left.snow=this.right.snow=this.left.hit=this.right.hit=0
  this.speed=this.reverse=this.braking=this.windMix=0
 }
 update(s,prev,changed){
  if(changed||s.resume)this.reset()
  else{
   const news=this.news
   if(!s.electric&&s.gear!==prev.gear){this.clutch=s.gear===-1||prev.gear===-1?.79:.61;news.gear=this.clutch}
   if(!s.electric&&s.hand!==prev.hand){this.hand=s.hand?1:.62;if(s.hand)news.pull=1;else news.drop=1}
   if(s.brake&&!prev.brake){this.brakeTick=.38;news.press=1}
   // Use actual driven tread overspeed, not a throttle edge. Partial
   // gas on ice can break traction well before the full haptic pulse.
   // Crossing the lower threshold rearms it. One cue per loss of grip.
   if((s.hand&&!s.fwd)||s.brake||s.shifting||s.gear!==prev.gear||s.gear<0){
    this.spinPeak=this.peel=this.catch=0
   }else{
    const crossing=(prev.spin<=.72&&s.spin>.72)||(prev.spin<=2.1&&s.spin>2.1)
    if(!this.spinPeak&&crossing&&s.throttle>.025){
     this.peel=1
     this.spinPeak=s.spin
    }
    if(this.spinPeak){
     const peak=this.spinPeak=Math.max(s.spin,this.spinPeak)
     // A short soft take-up on a partial lift. On a long burnout
     // recover at the haptic threshold. Avoid announcing a straight
     // car when the driven axle is still sliding sideways.
     if(s.spin<=(peak>2.1?.9:.38)){
      const pull=peak>2.1?.37+.63*clip(peak/8):.52*clip((peak-.72)/1.38)
      if(s.speed>1.6)this.catch=pull*(1-.64*clip(s.slide))
      this.spinPeak=this.peel=0
     }
    }
   }
   if(s.flash!==prev.flash){this.clack=s.flash?.76:.44;if(s.flash)news.tick=1;else news.tock=1}
   if(s.high!==prev.high){this.clack=.94;news.click=1}
   // The sprung body lands on its bump stops when it crests a snowbank.
   const jolt=clip(Math.abs(s.heave-prev.heave)*9)*clip(s.speed/4)
   if(jolt>.18&&this.bump<.12)news.bump=jolt
   this.bump=Math.max(this.bump,jolt)
   // One wheel or two that go into a bank.
   const before=Math.max(this.left.previous??0,this.right.previous??0),wall=Math.max(s.ridgeL??0,s.ridgeR??0)
   if(wall-before>.10&&s.speed>2)news.bank=Math.max(news.bank,clip((wall-before)*2.2)*clip(s.speed/9))
  }
  if(s.impact>0)this.hit=Math.max(this.hit,clip(s.impact/8))
  this.intensity=clip((this.spinPeak-.72)/1.38)**.52
  this.left.update(s);this.right.update(s)
  // Air passing the body follows ground speed, even when the rear tyres
  // spin in place. Most of the rush is there at 40 km/h, where the slides
  // are, and the rest comes on the open road.
  // A dented car rattles, most of all where the ground is rough.
  const hurt=clip(s.hurt??0),rough=clip(Math.abs(s.heave-prev.heave)*6)+.6*clip(s.plough)+.5*this.hit
  this.shakes=hurt<.05?0:hurt*clip(s.speed/9)*(.20+.26*clip(s.speed/18)+.55*Math.min(1,rough))
  this.holding=s.brake?clip((s.abs??0)*1.6)*clip((s.speed-.6)*.5):0
  const air=clip(s.speed/18)
  this.windTarget=air*(.48+.52*air)
  // Voicing by silhouette. A square tail has more low wake. The older
  // window frames let a brighter edge through on small phone speakers.
  const wagon=s.model%10===5,pv=s.model===544
  this.wake=wagon?.438:pv?.317:.354
  this.frame=pv?.72:s.model<200?.66:s.model<500?.60:.54
  this.rainTarget=clip(s.storm)
  this.panTarget=.29*Math.max(-1,Math.min(1,s.slip*1.03+s.spinRate*.13))
  this.brakeTarget=s.brake&&!s.hand?clip(s.speed*.7)*clip(1.37-s.speed*.16):0
 }
 step(s,n,v,w,q){
  this.peel*=this.peelDecay
  this.edge+=this.peelAttack*(this.peel*this.intensity-this.edge)
  const l=this.left.step(n,v,this.edge),r=this.right.step(w,q,this.edge)
  const a=this.relax
  this.pan+=a*(this.panTarget-this.pan)
  this.windMix+=a*(this.windTarget-this.windMix)
  this.speed+=a*(s.speed-this.speed)
  this.squall+=this.slow*(this.rainTarget-this.squall)
  this.reverse+=a*((s.gear===-1?1:0)-this.reverse)
  this.braking+=a*(this.brakeTarget-this.braking)
  this.gust+=this.dt*1.57
  if(this.gust>tau)this.gust-=tau
  const gust=this.squall*(.75+.25*Math.sin(this.gust))
  const wind=this.buffet.step(w)*(this.wake*this.windMix+.103*gust+.012)
  // Reuse two independent noise bands for the window and mirror rush.
  // Keep the middle present in mono and let the leading side brighten
  // in a slide, without shifting the engine or the weather.
  const glass=this.wind.step(v),edge=this.splash.step(q)
  const frame=this.frame*this.windMix
  const rush=frame*(glass+.29*edge)
  const hiss=rush+glass*.037*gust
  const grit=edge*(this.braking*.044+.011*gust)
  this.hand*=this.tick;this.clack*=this.tick
  this.hit*=this.release;this.clutch*=this.release
  this.bump*=this.release;this.brakeTick*=this.tick;this.catch*=this.release
  // Transmission mesh is tied to axle speed. Reverse has its own pitch.
  this.gearAngle+=tau*this.dt*(this.speed*(this.reverse*68+19)+31)
  if(this.gearAngle>tau)this.gearAngle-=tau
  const whine=s.electric?0:Math.sin(this.gearAngle)*(.026*this.reverse+.004*clip(s.speed/11))*clip(this.speed*.38)
  // No sample replaces this axle shake. Keep it even after the
  // recordings load. Round its leading edge and include body noise
  // above the bass roll-off of small speakers.
  this.seat+=this.peelAttack*(this.catch-this.seat)
  const shift=this.clutch*.99
  const hub=this.thud.step(n)
  const bottom=hub*(.4*s.plough+2.6*this.hit+shift+1.6*this.bump)
  const click=this.latch.step(v)*(.87*this.hand+.68*this.hit+.41*this.brakeTick)
  const relay=this.relay.step(n)*this.clack
  const bite=this.seat*(1.34*hub+.33*glass)
  // Recorded clicks and thuds take over from these when they are there.
  const real=this.air?.3:1,common=wind+hiss+grit+whine+bite+bottom*real+(click+relay)*real*(this.air?.35:1)
  let airL=0,airR=0
  if(this.air&&this.windMix>.002){const g=this.windMix*(.24+.34*this.windMix),p=.78+.40*this.windMix;airL=g*this.air[0].step(p);airR=g*this.air[1].step(p*1.02)}
  const cross=l*.31+r*.31,side=(r+l+rush)*this.pan+.16*frame*(glass-.29*edge)
  // Rolling along, the road stays under the engine. A slide comes forward.
  // The levels are set after measurements, see docs/ljud.md.
  const near=this.air?.44+.36*clip(this.speed/10)-.28*clip((this.speed-12)/6)+Math.min(1,.7*(this.left.scrape+this.right.scrape))*(.04+.24*clip(this.speed/14)):1
  this.l=near*(common+cross+.67*l-side+airL)
  this.r=near*(common+cross+.67*r+side+airR)
  // The valves of the anti-lock brakes rattle under the floor, some ten times
  // a second, and not quite evenly.
  this.held+=a*(this.holding-this.held)
  if(this.held>.004){
   this.beat+=this.dt*(10.5+1.4*n);if(this.beat>=1){this.beat--;this.stroke=.75+.25*v}
   this.stroke*=this.strokeDecay
   const q=this.held*this.stroke*(s.inside?1.8:1.3)*(this.valves?this.valves.step(1.06):.16*hub)
   this.l+=q;this.r+=q
  }else this.beat=.98
  if(this.rattle){
   this.shaken+=a*(this.shakes-this.shaken)
   if(this.shaken>.002){const q=this.shaken*this.rattle.step(.90+.22*clip(this.speed/18));this.l+=q;this.r+=.86*q}
  }
 }
}
