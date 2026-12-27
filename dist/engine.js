// The engine as it sounds from outside. One cylinder at a time, in the firing
// order of the real engine: the burst when the exhaust valve opens, what the
// piston pushes out after it, the pipes and silencers it has to pass, and the
// rattle of the engine itself. The chassis owns the revs. What tells one engine
// from another is in voices.js. Recordings are woven into it as soon as they
// have arrived, see weave.js.
import {Band,clip} from './redblock.js?v=42'
import {voice,tapeOf} from './voices.js?v=61'
import {Weave,Start} from './weave.js?v=57'

const tau=Math.PI*2,{abs,exp,max,min,sin}=Math
// Often enough for the ear, and seldom enough not to cost anything.
const EVERY=32
// The recorded turbo sings at this pitch.
const whistled=627
const pole=(hz,rate)=>1-exp(-tau*hz/rate)

// A length of pipe that rings. With one end shut the wave comes back upside
// down and the pipe holds a quarter of it, with both ends open a half.
class Pipe{
 constructor(rate){this.rate=rate;this.line=new Float32Array(Math.ceil(.034*rate));this.tune(1,500,0,2000)}
 tune(metres,sound,back,loss){
  this.size=min(this.line.length,max(2,Math.round(2*metres/sound*this.rate)))
  this.back=back;this.loss=pole(loss,this.rate)
  this.line.fill(0);this.at=0;this.soft=0
 }
 step(x){
  this.soft+=this.loss*(this.line[this.at]-this.soft)
  const y=x+this.back*this.soft
  this.line[this.at]=y
  if(++this.at>=this.size)this.at=0
  return y
 }
}

export function rotor(phase,rpm,gas,regen=0){
 const moving=clip(rpm/500)
 return moving*((.011+.045*gas)*sin(4*phase)+(.009+.026*regen+.009*gas)*sin(8*phase)
   +(.004+.006*gas+.003*regen)*sin(24*phase))
}

// The pedestrian sound follows road speed rather than rotor rpm. The
// forward sound fades around 33 km/h, while reverse has its own moving
// spectrum. These are designed sounds, not a sampled Tesla warning.
export function pedestrianLevel(speed,reverse){
 return reverse?.053:clip(speed*3)*(.014+.023*clip(speed/9))*clip((9.6-speed)/.9)
}

export class Engine{
 constructor(rate){
  this.rate=rate;this.dt=1/rate
  this.follow=pole(14.6,rate);this.gasLag=pole(30.2,rate)
  this.spinUp=pole(2.87,rate);this.spinDown=pole(1,rate)
  this.shiftDecay=exp(-18/rate);this.liftDecay=exp(-8.1/rate);this.biteDecay=exp(-9.5/rate)
  this.warming=exp(-EVERY/rate/7)
  this.front=new Pipe(rate);this.middle=new Pipe(rate);this.tail=new Pipe(rate)
  this.weave=new Weave(rate);this.start=new Start(rate);this.banks={};this.whistle=null
  this.airBand=new Band(3470,1.3,rate);this.dump=new Band(1380,.93,rate);this.rush=new Band(2170,2.33,rate)
  this.configure(745,0)
 }
 configure(model,trim,V=voice(model,trim)){
  const rate=this.rate;this.voice=V
  this.model=model;this.trim=trim
  if(V.electric){
   this.start.stop();this.weave.use(null)
   this.rpm=this.phase=this.gas=this.turbo=this.vent=this.blew=this.lifted=0
   this.turns=this.cold=this.pop=this.cut=0
   this.warning=this.reverseMix=this.recovery=this.whirr=this.frontPhase=this.frontLevel=0
   this.shaftNoise=new Band(1760,1.4,rate)
   return
  }
  const {exhaust:X,block:B,valves:C,intake:I,soundProfile:P}=V
  if(P){
   this.inletLow=new Band(P.low,2.1,rate);this.inletHigh=new Band(P.high,3.8,rate)
   this.throat=this.port=this.runner=0
  }
  this.front.tune(X.pipe[0],X.sound[0],-X.back[0],X.loss[0])
  this.middle.tune(X.pipe[1],X.sound[1],X.back[1],X.loss[1])
  this.tail.tune(X.pipe[2],X.sound[2],X.back[2],X.loss[2])
  this.box1=pole(X.box[0],rate);this.box2=pole(X.box[1],rate);this.mouth=pole(X.mouth,rate)
  const bands=list=>list.map(([hz,q,gain])=>({band:new Band(hz,q,rate),gain}))
  this.colour=bands(X.colour);this.modes=bands(B.modes);this.ticks=bands(C.modes);this.horns=bands(I.modes)
  this.knockDecay=exp(-B.decay/rate);this.tickDecay=exp(-C.decay/rate);this.edge=pole(420,rate)
  this.fanBand=new Band(V.fan.hz,.7,rate);this.airLow=pole(1500,rate)
  this.ventDecay=exp(-(V.turbo?.open?6.6:9.1)/rate)
  this.phase=this.wobble=this.whine=this.air=0;this.slot=0
  this.gas=this.turbo=this.shift=this.lift=this.bite=this.vent=0;this.valveTime=1;this.armed=false
  this.push=this.burst=this.draw=this.suck=this.knock=this.tick=this.tap=0
  this.low1=this.low2=this.near=this.hissing=0
  this.burn=1;this.pop=0;this.ripple=0;this.cut=0;this.waiting=false;this.open=.5
  this.start.stop();this.cold=0
  // What happened just now, for the sounds that the mixer plays.
  this.blew=this.lifted=0
  this.rpm=V.idle;this.count=0;this.turns=0;this.use()
 }
 // The recordings of the engine in this car, if they have arrived.
 use(){this.weave.use(this.banks[tapeOf(this.model,this.trim)]??null)}
 update(s,prev,changed){
  if(changed)this.configure(s.model,s.trim)
  if(this.voice.electric)return
  if(!changed&&s.gear!==prev.gear&&s.speed>1)this.shift=1
  // Open the bypass once when crossing the pedal threshold under load.
  // Retain the pre-lift boost even when a slow frame spans the whole lift.
  if(s.resume){this.armed=false;this.vent=0;this.start.stop()}
  if(s.ignition){this.start.begin();this.cold=1}
  if(this.voice.turbo){
   if(s.throttle>.52&&s.boost>.19)this.armed=true
   if(!changed&&this.armed&&s.throttle<.4){
    this.armed=false
    const boost=clip(max(this.turbo,prev.boost,s.boost))
    this.vent=this.blew=boost*boost*.65+.35*boost
    this.valveTime=0
   }
  }
  // A throttle that is thrown open swallows a gulp of air, and the first strokes
  // after it bark. The pump of a diesel gives it more fuel, and the first knocks
  // are hard. Either is over in a tenth of a second and is heard before the revs
  // have had time to climb.
  const rise=s.throttle-prev.throttle
  if(!changed&&rise>.09)this.bite=min(1,max(this.bite,rise*1.45))
  if(!changed&&prev.throttle>.43&&s.throttle<.43)this.lift=this.lifted=clip((prev.rpm-1300)/3000)
 }
 // Everything that changes no faster than the driver's foot.
 settle(s){
  const V=this.voice,{exhaust:X,block:B,valves:C,intake:I,fan:F}=V
  const rpm=this.rpm,gas=this.gas*(1-this.shift*.8),bite=this.bite
  const span=clip((rpm-V.idle)/(V.limit-V.idle)),resting=clip(1.25-(rpm-V.idle)/620)
  // How well filled the cylinders are. A petrol engine breathes through a
  // throttle and pulls a vacuum when it is shut. A diesel always gets all the
  // air it wants, and it is the fuel that varies.
  const fuel=clip(gas**V.pedal+V.idling*resting*(1-gas))
  const charge=V.diesel?1+.5*this.turbo:V.idling*resting+(1-V.idling*resting)*gas**V.pedal*(1+.55*this.turbo)
  this.load=fuel;this.span=span
  if(V.soundProfile){
   const P=V.soundProfile
   const high=clip((rpm-P.knee+450)/900)
   // New path under load, trailing pulses after a lift. Never retrigger
   // these during a shift, idle or pedal noise near zero.
   this.runner=high*high*(3-2*high)
   this.throat=P.draw*(.14+.86*span)*(.18+.82*gas)*(1+1.25*bite)*(V.turbo?.76:1)
   this.port=P.overrun*this.lift*(1-gas)
  }
  // Pressure left in the cylinder when the valve opens. With the throttle shut
  // it is below that of the pipe, and the gas is sucked back in.
  const after=V.diesel?.30+.70*fuel*(1+.4*this.turbo):charge*1.16-.16*(1-resting)
  const turn=6*rpm
  this.fall=exp(-turn*this.dt/X.fall);this.rise=1-exp(-turn*this.dt/(X.rise*(1-.45*max(0,after))))
  this.blow=X.burst*after*(1+X.grow*span)*(1+.62*bite)
  this.swell=X.push*(.10+.90*charge)*(.35+.9*span)
  this.roar=X.roar*(span+.06)**1.5*(.18+.82*charge)
  const gliding=clip(1-gas*5)*(1-resting)
  this.exhaustGain=X.gain*(.74-.24*fuel+.20*span+(V.calm-1)*resting*(1-fuel))
  this.hot=1+X.heat*max(0,after)*(.6+.8*span)
  this.drop=exp(-turn*this.dt/I.fall);this.lead=1-exp(-turn*this.dt/I.rise)
  this.sip=I.draw*(V.diesel?.75+.25*span:gas**V.pedal*(.45+.75*span)*(1+1.3*bite))
  this.hiss=I.hiss*(V.diesel?.5+.5*span:gas*(.35+.65*span)*(1+1.3*bite))+.004*span
  // The knock of a diesel is hardest when it is cold and slow, and goes away
  // when the pump gives no fuel at all.
  this.strike=B.strike*(V.diesel?(.14+.86*clip(fuel*1.7))*(1.12-.42*span)*(1+.25*gas*(1-span))*(1+.9*this.cold)*(1+.5*bite):(.30+.70*charge)*(.5+.9*span))
  this.clatter=C.tick*(.62+.75*span)*(V.soundProfile?.edge??1)
  // Belts, bearings, tappets and pistons all at once. Nearly all of what is
  // heard of a petrol engine with the bonnet shut is a steady rustle.
  this.rustle=B.bed*(.62+1.15*span+.35*charge);this.whisper=C.bed*(.62+1.1*span)
  this.wind=F.gain*(rpm/3000)**1.6
  this.toothTurn=V.whine.teeth*rpm/60*this.dt*tau
  this.bodyGain=V.engine*(1.22-.62*span*fuel-.30*fuel)*(1+(V.near-1)*(1-fuel))
  // Standing still it may be heard a little more than the figures say.
  this.level=V.gain*(.70+.28*fuel+1.34*resting*(1-fuel)+.45*gliding)
  this.scatter=V.scatter*(1-.55*span)
  // With the throttle shut at speed the mixture is too thin to burn every time.
  // What is left over goes off in the pipe instead.
  this.gurgle=V.gurgle*gliding*clip((rpm-1300)/900)
  this.fires=rpm*V.cylinders/120
  this.up=clip((rpm-V.idle*1.22)/(V.idle*.75));this.up*=this.up*(3-2*this.up)
  this.cold*=this.warming;this.rough=V.rough*(1-span)*(1+.6*this.cold)
 }
 // The next cylinder in the order.
 fire(s,n,v){
  const V=this.voice,c=this.slot=(this.slot+1)%V.cylinders,rpm=this.rpm,gas=this.gas
  // Small variations from one turn to the next keep a held note from turning
  // into a steady oscillator. They are heard only, and never move the car.
  this.ripple=n*(10+15*this.span)*(V.scatter*9)*(1-.7*this.weave.arrived)
  let burn=V.share[c]*(1+v*this.scatter)
  this.pop=this.gurgle?this.gurgle*max(0,n-.30)*(1+v):0
  const cutAt=(s.rpmLimit??6200)-210
  if(V.diesel)burn*=1-.8*clip((rpm-cutAt)/200)*clip(gas*2)
  else if(rpm>cutAt&&gas>.88){
   // A soft cut close to the limit. It must not light anything in the exhaust.
   this.cut+=.08+.36*clip((rpm-cutAt)/190)
   if(this.cut>=1){this.cut--;burn*=.27}
  }else this.cut=0
  this.burn=burn
  this.knock+=this.strike*burn*(1+V.block.uneven*v)
  this.tick+=this.clatter*V.valves.set[c]*(1+.35*n)
  // The outer cylinders have further to go to where the pipes meet, so their
  // bursts are late. It is the same time at any speed, and more of a turn the
  // faster the engine runs.
  // No two turns burn at quite the same pace, which takes the edge off the
  // highest notes.
  this.open=clip(.5+V.late[c]*this.fires+V.shake*n,.06,.94);this.waiting=true
 }
 step(s,n,v){
  const dt=this.dt,V=this.voice,X=V.exhaust
  this.rpm+=this.follow*(s.rpm-this.rpm)
  this.gas+=this.gasLag*(s.throttle-this.gas)
  if(V.electric){
   // Audible rotor orders and gear mesh. Quiet at standstill, with a
   // softer, higher harmonic on regeneration. Never use the ICE samples.
   this.phase+=tau*this.rpm*dt/60
   if(this.phase>=tau)this.phase-=tau
   const speed=abs(s.speed??0),back=s.gear===-1
   this.recovery+=this.gasLag*(clip(s.regen??0)-this.recovery)
   this.reverseMix+=this.gasLag*(Number(back)-this.reverseMix)
   this.warning+=this.follow*(pedestrianLevel(speed,back)-this.warning)
   const r=this.reverseMix
   this.whirr+=tau*(186+speed*8.6+82*r)*dt
   if(this.whirr>=tau)this.whirr-=tau
   const p=this.whirr
   const warning=this.warning*(sin(p)+.48*sin(2*p+r)+(.14+.24*r)*sin(3*p))
   const air=this.shaftNoise.step(n)*clip(this.rpm/2400)*(.006+.021*this.gas+.013*this.recovery)
   // A second rotor order follows the front axle under load. Keep it
   // independent from the rear wheels on a split-friction surface.
   const rpm=abs(s.frontRPM??0)
   this.frontPhase+=tau*rpm*dt/60
   if(this.frontPhase>=tau)this.frontPhase-=tau
   this.frontLevel+=this.gasLag*(clip(s.frontDrive??0)*clip(rpm/800)*this.gas-this.frontLevel)
   const front=.026*this.frontLevel*sin(6*this.frontPhase)
   return rotor(this.phase,this.rpm,this.gas,this.recovery)+front+air+warning*(s.inside?.27:1)
  }
  const boost=V.turbo?clip(s.boost):0
  this.turbo+=(boost>this.turbo?this.spinUp:this.spinDown)*(boost-this.turbo)
  this.shift*=this.shiftDecay;this.lift*=this.liftDecay;this.bite*=this.biteDecay
  if(--this.count<0){this.count=EVERY-1;this.settle(s)}
  this.wobble+=dt*8.34;if(this.wobble>=tau)this.wobble-=tau
  const flutter=(sin(this.wobble)+.48*sin(this.wobble*3))*this.rough
  this.phase+=dt*(this.rpm+flutter+this.ripple)*V.cylinders/120
  if(this.phase>=1){this.phase--;this.turns++;this.fire(s,n,v)}
  if(this.waiting&&this.phase>=this.open){
   this.waiting=false
   this.push+=this.blow*this.burn+this.pop;this.draw+=this.sip*(.9+.2*this.burn)
   this.tick+=this.clatter*V.valves.set[V.cylinders-1-this.slot]*.8
  }
  // Out through the valve and along the pipes.
  this.push*=this.fall;this.burst+=this.rise*(this.push-this.burst)
  const turn=sin(this.phase*tau+1.1),flow=this.burst+this.swell*(V.breath[0]*turn+V.breath[1]*(1-2*turn*turn))
  this.hissing+=this.airLow*(n-this.hissing)
  const rush=this.roar*(.35+abs(flow)*1.3)
  let x=this.front.step(flow+rush*.4*this.hissing)
  this.low1+=this.box1*(x-this.low1);x=this.low1+X.leak*(x-this.low1)
  x=this.middle.step(x)
  this.low2+=this.box2*(x-this.low2);x=this.low2+X.leak*(x-this.low2)
  x=this.tail.step(x+rush*this.hissing)
  // What is heard is not how much gas comes out, but how fast that changes.
  this.near+=this.mouth*(x-this.near);x-=this.near
  let out=x*X.direct;for(const m of this.colour)out+=m.gain*m.band.step(x)
  out*=this.exhaustGain;out=out*this.hot/(1+X.grit*abs(out*this.hot))
  // The engine itself: combustion through the iron, valves and fan.
  this.knock*=this.knockDecay;this.tick*=this.tickDecay;this.tap+=this.edge*(this.tick-this.tap)
  const hit=this.knock*(V.block.tone+V.block.noise*v)+this.rustle*v*(1+.35*turn),click=n*(this.tap+this.whisper)
  let body=0;for(const m of this.modes)body+=m.gain*m.band.step(hit);for(const m of this.ticks)body+=m.gain*m.band.step(click)
  // The air on its way in.
  this.draw*=this.drop;this.suck+=this.lead*(this.draw-this.suck)
  const gulp=this.suck*(1+.5*v)+this.hiss*v
  for(const m of this.horns)body+=m.gain*m.band.step(gulp)
  this.whine+=this.toothTurn;if(this.whine>=tau)this.whine-=tau
  body+=this.wind*this.fanBand.step(v)*(1+.25*turn)+V.whine.gain*this.span*sin(this.whine)
  let motor=(out+body*this.bodyGain)*this.level
  motor+=.034*this.shift*turn+this.airBand.step(v)*.015*(this.load*this.span+this.lift)
  motor=this.weave.step(motor,this.turns+this.phase,this.fires,this.gas,this.burn/V.share[this.slot],this.up)
  if(V.soundProfile){
   const P=V.soundProfile
   // Inlet and valve cover sit in front of the driver, so keep this
   // path independent from the sampled exhaust and its silencer.
   const bank=P.banks?(this.slot%2?-P.banks:P.banks):0
   const impulse=(this.suck+.12*turn+.025*v)*(1+bank)
   const low=this.inletLow.step(impulse),high=this.inletHigh.step(impulse+.046*v)
   motor+=(.62*low*(1-.5*this.runner)+high*(.32+.94*this.runner))*this.throat
   motor+=this.port*(.2*turn+.12*this.hissing)
  }
  if(V.turbo)motor+=this.charger(n,v)
  return this.start.on?this.start.step(motor,this.weave.bank,this.gas):motor
 }
 // Compressor speed follows the pressure, not the crankshaft or the road.
 charger(n,v){
  const T=this.voice.turbo,dt=this.dt,spool=this.turbo
  // Leave a little pitch movement as air flow changes even when the
  // regulator is holding the same manifold pressure.
  const flow=.78+.22*this.span+.006*sin(this.wobble)+.021*v
  this.air+=tau*dt*(T.hz+flow*spool*T.rise)
  if(this.air>=tau)this.air-=tau
  const real=this.whistle
  let y=T.gain*spool*(this.rush.step(n)*(real?.055:.143)+sin(this.air)*(.009+.011*this.gas+.012*n)+.0032*sin(2*this.air))
  if(real&&spool>.02)y+=T.gain*spool*(.05+.09*this.gas)*real.step((T.hz+flow*spool*T.rise*.55)/whistled)
  const age=this.valveTime;this.valveTime+=dt
  this.vent*=this.ventDecay
  const beat=T.open?.79+.42*Math.cos(tau*age*(16-8*min(age,.6))):1
  const release=this.vent*clip(age*140)*beat*(real?.45:1)
  return y+release*(this.dump.step(v)*(T.open?1.05:.61)+this.airBand.y1*.44)
 }
}
