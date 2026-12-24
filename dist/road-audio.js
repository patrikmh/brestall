import {Band,clip,sample} from './redblock.js'
import {halls,station} from './site.js'

// Evaluate the four tyre contacts on the game thread, in wheel order
// LF, LR, RF, RR. Transmit numbers only. The walls of the shop answer and
// the canopies at the filling station close in the sound, both from the plan.
const [shopX,shopZ,shopW,shopH]=halls.depot
const under=(x,z,a,b,w,h)=>clip((w-Math.abs(x-a))*.56)*clip((h-Math.abs(z-b))*.56)
export function surroundings(chassis,wheels,x,z,view){
 const [lf,lr,rf,rr]=chassis.contacts
 const wallX=Math.max(shopX-shopW,Math.min(shopX+shopW,x))-x,wallZ=Math.max(shopZ-shopH,Math.min(shopZ+shopH,z))-z
 const wallDist=Math.hypot(wallX,wallZ)
 return {
  spin:chassis.spin,slide:chassis.slide,spinRate:chassis.omega,shifting:chassis.shift>0,
  gripL:(lf.grip+lr.grip)*.5,gripR:(rf.grip+rr.grip)*.5,
  fwd:chassis.fwd,driveGripL:(chassis.fwd?lf:lr).grip,driveGripR:(chassis.fwd?rf:rr).grip,
  powderL:(wheels[0].powder+wheels[1].powder)*.5,
  powderR:(wheels[2].powder+wheels[3].powder)*.5,
  ridgeL:Math.max(wheels[0].bank,wheels[1].bank),
  ridgeR:Math.max(wheels[2].bank,wheels[3].bank),
  wall:clip(1-wallDist/34),wallDelay:2*Math.min(34,wallDist)/337,
  wallPan:(Math.cos(view)*wallX-Math.sin(view)*wallZ)/Math.max(wallDist,1),
  roof:Math.max(under(x,z,station.x,station.z,5.5,10.9),under(x,z,...station.truck,2.7,7.5))
 }
}

const tau=Math.PI*2
class Track{
 constructor(rate,side){
  this.side=side
  this.roll=this.scrape=this.ice=this.snow=this.hit=this.hard=0
  this.rollTarget=this.scrapeTarget=this.iceTarget=this.snowTarget=this.speed=0
  this.road=new Band(side?136:114,1.08,rate)
  this.crust=new Band(side?688:603,.81,rate)
  this.chip=new Band(side?3144:3680,2.1,rate)
  this.skate=new Band(side?1337:1094,3.8,rate)
  this.attack=1-Math.exp(-34/rate)
  this.letGo=Math.exp(-18/rate)
  this.shed=Math.exp(-617/rate)
  this.spinAttack=1-Math.exp(-76/rate)
  this.lock=1-Math.exp(-265/rate)
  this.dt=1/rate
  this.offset=side?29873:0
  this.resetSpin()
 }
 resetSpin(){
  this.drive=this.pack=this.pulse=this.travel=0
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
  this.driveRate=locked?this.lock:this.spinAttack
  this.advance=spin*this.dt
  const driven=(right?s.driveGripR:s.driveGripL)??grip
  this.packTarget=clip(driven+.64*powder)
  const speed=s.speed
  const movement=clip(speed*.31+spin*.21)
  const turning=Math.max(s.slide,Math.abs(s.slip)*1.13)
  const slip=clip(turning+(s.hand?.8:0)+.18*Number(s.brake))*movement
  this.iceTarget=clip(1-grip)
  this.rollTarget=clip(speed/18+spin*.036)**.72
  this.scrapeTarget=slip
  this.snowTarget=clip(.43*grip*this.rollTarget+
    (1.22*powder+.67*ridge)*movement+.48*grip*slip)
  this.speed=(.52+.57*clip(speed/15)+.37*clip(spin/11))*(right?1.041:.964)
  // Contact spike followed by smaller pieces falling back into the arch.
  this.hit=Math.max(this.hit,clip((ridge-(this.previous??0))*1.18)*movement)
  this.previous=ridge
 }
 step(n,v,bank){
  const a=this.attack
  this.roll+=a*(this.rollTarget-this.roll)
  this.scrape+=a*(this.scrapeTarget-this.scrape)
  this.snow+=a*(this.snowTarget-this.snow)
  this.ice+=a*(this.iceTarget-this.ice)
  const {roll,scrape,ice,snow}=this
  // Uneven tread spacing breaks the scraping sound into little bursts.
  // Their rate follows distance scrubbed across the surface, even when
  // the car itself is barely moving. No pitched tyre squeal.
  this.drive+=this.driveRate*(this.driveTarget-this.drive)
  this.pack+=a*(this.packTarget-this.pack)
  this.travel+=this.advance
  this.pulse*=this.shed
  if(this.travel>=this.spacing){
   this.travel-=this.spacing
   this.spacing=.043+.011*n
   this.pulse=1+.39*v
  }
  const churn=this.drive*(.69+.87*this.pulse)
  const rasp=churn*(1-this.pack),spray=churn*this.pack
  const eventRate=(44*roll+98*scrape)*(ice+.29)+this.hit*175+390*rasp
  this.hard*=this.shed
  if(n>1-2*eventRate*this.dt)this.hard=.42+Math.abs(v)*.58
  const pattern=this.chip.step(v*this.hard)
  const bass=this.road.step(n)*(.29*roll+.29*snow+.92*this.hit+.41*spray)
  // The rattle of the studs and the hiss of packed snow grow faster than the
  // speed. They carry on a phone, where the low rumble is not heard at all.
  const pace=roll*roll*roll
  const crunch=this.crust.step(v)*(.064*roll+.86*pace+.088*scrape+.143*snow+.26*this.hit+.25*churn+.13*spray)
  const skitter=this.skate.step(n)*(.019*roll*ice+.46*pace+(.10+.217*ice)*scrape+.37*rasp)
  let sound=bass+crunch+skitter+pattern*(.09*roll+.36*pace+.11*scrape+.09*this.hit+.33*rasp+.11*spray)
  if(bank){
   const foley=sample(bank.snow,this.offset)
   this.offset+=16000*this.dt*this.speed
   if(this.offset>=bank.snow.length)this.offset-=bank.snow.length
   sound+=foley*(.247*snow+.205*this.hit+.27*spray)
  }
  this.hit*=this.letGo
  return sound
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
  this.tick=Math.exp(-122/rate)
  this.dt=1/rate
  this.gust=this.windMix=this.squall=this.speed=this.pan=0
  this.reverse=this.gearAngle=this.braking=0
  this.l=this.r=0;this.reset()
 }
 reset(){
  this.hand=this.hit=this.clutch=this.clack=this.brakeTick=this.bump=this.catch=0
  this.spinPeak=0
  this.left.resetSpin();this.right.resetSpin()
  this.left.previous=this.right.previous=0
  this.left.roll=this.right.roll=this.left.scrape=this.right.scrape=0
  this.left.snow=this.right.snow=this.left.hit=this.right.hit=0
  this.speed=this.reverse=this.braking=this.windMix=0
 }
 update(s,prev,changed){
  if(changed||s.resume)this.reset()
  else{
   if(s.gear!==prev.gear)this.clutch=s.gear===-1||prev.gear===-1?.79:.61
   if(s.hand!==prev.hand)this.hand=s.hand?1:.62
   if(s.brake&&!prev.brake)this.brakeTick=.38
   // Match the haptic release and recovery thresholds. A short axle
   // shudder on regaining grip varies with the peak excess tread speed.
   if((s.hand&&!s.fwd)||s.brake||s.shifting||s.gear!==prev.gear||s.gear<0)this.spinPeak=0
   else if(s.spin>2.1&&s.throttle>.35)this.spinPeak=Math.max(s.spin,this.spinPeak)
   else if(this.spinPeak&&s.spin<=.9){
    if(s.speed>1.6)this.catch=.37+.63*clip(this.spinPeak/8)
    this.spinPeak=0
   }
   if(s.flash!==prev.flash)this.clack=s.flash?.76:.44
   if(s.high!==prev.high)this.clack=.94
   // The sprung body lands on its bump stops when it crests a snowbank.
   this.bump=Math.max(this.bump,clip(Math.abs(s.heave-prev.heave)*9)*clip(s.speed/4))
  }
  if(s.impact>0)this.hit=Math.max(this.hit,clip(s.impact/8))
  this.left.update(s);this.right.update(s)
  // Air passing the body follows ground speed, even when the rear tyres
  // spin in place. Most of the rush is there at 40 km/h, where the slides
  // are, and the rest comes on the open road.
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
 step(s,n,v,w,q,bank){
  const l=this.left.step(n,v,bank),r=this.right.step(w,q,bank)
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
  const whine=Math.sin(this.gearAngle)*(.026*this.reverse+.004*clip(s.speed/11))*clip(this.speed*.38)
  const shift=this.clutch*.99
  const bottom=this.thud.step(n)*(.4*s.plough+2.6*this.hit+shift+1.6*this.bump+1.4*this.catch)
  const click=this.latch.step(v)*(.87*this.hand+.68*this.hit+.41*this.brakeTick+.23*this.catch*this.catch)
  const relay=this.relay.step(n)*this.clack
  const common=wind+hiss+grit+whine+bottom+click+relay
  const cross=l*.31+r*.31,side=(r+l+rush)*this.pan+.16*frame*(glass-.29*edge)
  this.l=common+cross+.67*l-side
  this.r=common+cross+.67*r+side
 }
}
