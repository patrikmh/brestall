// The engine as it sounds from outside. One cylinder at a time, in the firing
// order of the real engine: the burst when the exhaust valve opens, what the
// piston pushes out after it, the pipes and silencers it has to pass, and the
// rattle of the engine itself. The chassis owns the revs. What tells one engine
// from another is in voices.js. Recordings are woven into it as soon as they
// have arrived, see weave.js.
import {Band,clip} from './redblock.js?v=42'
import {voice,tapeOf,filling} from './voices.js?v=68'
import {Weave,Start} from './weave.js?v=68'
import {Texture} from './sampler.js?v=42'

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

export function rotor(phase,rpm,gas,regen=0,drive){
 const moving=clip(rpm/500)
 return moving*((.011+.045*gas*(drive?.rear??1))*sin(4*phase)+(.009+.026*regen+.009*gas)*sin(8*phase)
   +((drive?.mesh??.004)*(.55+1.6*gas+.85*regen))*sin(24*phase))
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
  this.weave=new Weave(rate);this.start=new Start(rate);this.banks={};this.whistle=this.tones=null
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
   this.frontRegen=this.driveLoad=this.brakeLoad=0
   this.axleLag=pole(9,rate);this.inCab=0;this.cabLag=pole(5,rate)
   this.shaftNoise=new Band(1760,1.4,rate)
   this.lash=this.lashTime=this.frontSpeed=this.lastTorque=0
   this.lashDecay=exp(-92/rate);this.lashLag=pole(2.6,rate)
   this.fan=0;this.fanLag=pole(.7,rate)
   this.alertPhase=0;this.bearing=new Band(385,.65,rate);this.pedestrianAir=new Band(660,1.6,rate)
   this.slack=new Band(267,2.4,rate)
   return
  }
  const {exhaust:X,block:B,valves:C,intake:I,soundProfile:P}=V
  if(P){
   this.inletLow=new Band(P.low,2.1,rate);this.inletHigh=new Band(P.high,3.8,rate)
   this.throat=this.port=this.runner=this.branchPulse=this.piston=0
   this.branch=new Band(P.groupHz,2.5,rate)
   this.head=new Band(P.ringHz,2.1,rate)
  }
  this.front.tune(X.pipe[0],X.sound[0],-X.back[0],X.loss[0])
  this.middle.tune(X.pipe[1],X.sound[1],X.back[1],X.loss[1])
  this.tail.tune(X.pipe[2],X.sound[2],X.back[2],X.loss[2])
  this.box1=pole(X.box[0],rate);this.box2=pole(X.box[1],rate);this.mouth=pole(X.mouth,rate)
  const bands=list=>list.map(([hz,q,gain])=>({band:new Band(hz,q,rate),gain}))
  this.colour=bands(X.colour);this.modes=bands(B.modes);this.ticks=bands(C.modes);this.horns=bands(I.modes)
  this.knockDecay=exp(-B.decay/rate);this.tickDecay=exp(-C.decay/rate);this.edge=pole(420,rate)
  this.fanBand=new Band(V.fan.hz,.7,rate);this.airLow=pole(1500,rate)
  this.ventDecay=exp(-(V.turbo?.decay??9.1)/rate)
  if(V.turbo)this.dump=new Band(V.turbo.band,.93,rate)
  this.pistonDecay=exp(-(V.diesel?1450:870)/rate)
  this.pressure=0;this.pedal=0;this.pedalLag=pole(4.6,rate)
  this.releasePeak=this.liftLock=this.shiftLeft=this.unload=this.drag=0
  this.dragLag=pole(5.5,rate)
  this.gearCase=new Band(V.diesel?342:V.soundProfile.low*2.35,1.9,rate)
  this.cutFuel=V.trim!==2&&(V.diesel||V.code!=='B18A'&&V.code!=='B20A'&&V.code!=='20E')
  this.inCab=0;this.cabLag=pole(5,rate)
  this.phase=this.wobble=this.whine=this.air=0;this.slot=0
  this.gas=this.turbo=this.shift=this.lift=this.bite=this.vent=0;this.valveTime=1;this.armed=false
  this.push=this.burst=this.draw=this.suck=this.knock=this.tick=this.tap=0
  this.low1=this.low2=this.near=this.hissing=0
  this.burn=1;this.pop=0;this.ripple=0;this.cut=0;this.waiting=false;this.open=.5
  this.starterPhase=this.pinPhase=0;this.startBand=new Band(1260,1.3,rate)
  this.crankingHz=3.9-.38*V.litre
  this.start.stop();this.cold=0
  // What happened just now, for the sounds that the mixer plays.
  this.blew=this.lifted=0
  this.rpm=V.idle;this.count=0;this.turns=0;this.use()
 }
 // An electric car has no cylinders to follow. What was recorded for it goes on
 // for as long as it takes: the warning sound forwards and backwards, the
 // motor under load and the heat pump of a car that stands still.
 wire(bank){this.tones=bank?Object.fromEntries(Object.keys(bank.loops).map(k=>[k,new Texture(bank,k,this.rate)])):null}
 // The recordings of the engine in this car, if they have arrived.
 use(){this.weave.use(this.banks[tapeOf(this.model,this.trim)]??null)}
 update(s,prev,changed){
  if(changed)this.configure(s.model,s.trim)
  if(this.voice.electric){
   // Take up the gear clearance once, only on a quick change of torque
   // direction. A pedal going to neutral alone cannot knock repeatedly.
   const torque=s.throttle-(s.regen??0)
   if(changed||s.resume){this.lastTorque=torque;this.lash=0}
   else if(this.lastTorque*torque<-.08&&abs(s.speed)>1&&this.lashTime<=0){
    this.lash=this.voice.rotors.lash*clip(abs(torque-this.lastTorque))
    this.lashTime=.16
   }
   return
  }
  // Keep the torque interruption in sync with the current gearbox. A
  // manual upshift has a longer interruption than an automatic kickdown.
  const V=this.voice,reset=changed||s.resume
  const swap=!reset&&s.gear!==prev.gear&&s.gear>0&&prev.gear>0&&s.speed>1
  if(reset){
   this.armed=false;this.vent=this.lift=this.bite=this.shift=this.shiftLeft=this.liftLock=0
   this.releasePeak=this.pedal=this.gas=s.throttle
   this.start.stop()
  }
  if(swap){
   const down=s.gear<prev.gear
   this.unload=down?.28:V.drive.manual?.96:.61
   this.shiftLeft=s.shiftLeft??(down?.05:V.drive.shiftTime)
  }else if(this.shiftLeft>0&&s.shiftLeft!=null)this.shiftLeft=s.shiftLeft
  if(s.ignition){this.start.begin();this.starterPhase=this.pinPhase=0;this.cold=1}

  // The peak falls on the audio clock between control packets. A slow
  // squeeze through 43% is not a lift. A stepped trigger release can
  // span several frames, even on a phone running at 30 Hz.
  this.blew=this.lifted=0
  const drop=this.releasePeak-s.throttle
  const released=!reset&&!swap&&!s.shifting&&s.gear>0&&this.liftLock<=0&&drop>.24
  if(V.turbo){
   if(s.throttle>.52&&s.boost>.19)this.armed=true
   if(this.armed&&s.throttle<.4){
    this.armed=false
    if(released){
     const boost=clip(max(this.turbo,prev.boost??0,s.boost??0))
     this.vent=this.blew=(boost*boost*.65+.35*boost)*clip(drop*1.65)
     this.valveTime=0
    }
   }
  }
  if(released&&this.releasePeak>.51&&s.throttle<.32){
   this.lift=this.lifted=clip((prev.rpm-1300)/3000)*clip(drop*1.55)
   this.liftLock=.18
   this.releasePeak=s.throttle
  }
  this.releasePeak=max(s.throttle,this.releasePeak)
  // Use the physical flywheel transient, integrated at 120 Hz, rather
  // than the difference between two rendered frames.
  if(!reset&&s.jab!=null)this.bite=clip(s.jab*1.26)
 }
 // Everything that changes no faster than the driver's foot.
 settle(s){
  const V=this.voice,{exhaust:X,block:B,valves:C,intake:I,fan:F}=V
  const rpm=this.rpm,gas=this.gas*(1-this.shift*.8),bite=s.jab==null?clip((this.gas-this.pedal)*1.85):this.bite
  const span=clip((rpm-V.idle)/(V.limit-V.idle)),resting=clip(1.25-(rpm-V.idle)/620)
  // How well filled the cylinders are. A petrol engine breathes through a
  // throttle and pulls a vacuum when it is shut. A diesel always gets all the
  // air it wants, and it is the fuel that varies.
  const fuel=clip(gas**V.pedal+V.idling*resting*(1-gas))
  // Realised torque, including the boost that has actually built up.
  // Limit pressure but keep the part-throttle shape of the engine map.
  const air=filling(V,rpm,s.gear,this.turbo)
  this.pressure=min(1.70,.33+.67*air)
  const charge=V.diesel?1:V.idling*resting+(1-V.idling*resting)*gas**V.pedal*this.pressure
  this.load=fuel;this.span=span
  if(V.soundProfile){
   const P=V.soundProfile
   const high=clip((rpm-P.knee+450)/900)
   // New path under load, trailing pulses after a lift. Never retrigger
   // these during a shift, idle or pedal noise near zero.
   this.runner=high*high*(3-2*high)
   this.throat=(V.cylinders===4?.28:.65)*P.draw*(.14+.86*span)*(.18+.82*gas)*(1+1.25*bite)*this.pressure
   // Below the Omega's changeover, two groups of three feed separate
   // resonators. The Cologne always has two distinct exhaust banks.
   this.groupLevel=P.split*(V.code==='C30SE'?1-.94*this.runner:1)
      *(.18+.82*gas)*(.35+.65*span)*(V.turbo?.82:1)
   const pistonSpeed=P.stroke*rpm/30
   this.skin=P.radiation*(.22+.78*charge)*(.16+.84*pistonSpeed/16)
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
  // Once the wheels drive the crank, accent the transmission and mute
  // firing on injected cars. The wheel-speed check keeps a free rev,
  // locked driven wheels or a slow roll out of the overrun path.
  this.coast=s.gear>0&&!s.shifting&&!s.hand?gliding*clip(((s.speed??0)-1.5)/4)
    *clip((rpm-V.idle-390)/820)*(1-.68*clip(s.driveUtil??0)):0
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
  this.gurgle=V.gurgle*gliding*clip((rpm-1300)/900)*(this.cutFuel?1-this.drag:.35+.65*this.lift)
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
  this.open=max(.06,min(.94,.5+V.late[c]*this.fires+V.shake*n));this.waiting=true
  this.piston+=this.skin*burn*(1+.16*v)
 }
 step(s,n,v){
  const dt=this.dt,V=this.voice,X=V.exhaust
  this.rpm+=this.follow*(s.rpm-this.rpm)
  this.gas+=this.gasLag*(s.throttle-this.gas)
  this.inCab+=this.cabLag*((s.inside?1:0)-this.inCab)
  if(V.electric){
   // Audible rotor orders and gear mesh. Quiet at standstill, with a
   // softer, higher harmonic on regeneration. Never use the ICE samples.
   const drive=V.rotors
   this.phase+=tau*this.rpm*dt/60
   if(this.phase>=tau)this.phase-=tau
   const speed=abs(s.speed??0),back=s.gear===-1
   this.recovery+=this.gasLag*(clip(s.regen??0)-this.recovery)
   this.reverseMix+=this.gasLag*(Number(back)-this.reverseMix)
   this.warning+=this.follow*(pedestrianLevel(speed,back)-this.warning)
   const r=this.reverseMix
   this.whirr+=tau*(186+speed*8.6+82*r)*dt
   if(this.whirr>=tau)this.whirr-=tau
   // Reverse has a beating second tone, forward more filtered air.
   // Keep the warning local to the outside of the car.
   this.alertPhase+=tau*(2.26+speed*.16)*dt
   if(this.alertPhase>=tau)this.alertPhase-=tau
   const p=this.whirr,T=this.tones
   let warning=this.warning*(.91*sin(p)+.42*sin(2*p+r)+(.14+.16*r)*sin(3*p)
    +.29*r*sin(p+this.alertPhase)+(.91-.66*r)*this.pedestrianAir.step(v))
   let live=0
   if(T){
    // The pitch follows the speed, which the rules for such sounds ask for.
    if(this.warning>.0005)warning=.55*warning+this.warning*4*((1-r)*T.hum.step(.86+.045*speed)+(r>.01?r*T.back.step(.96+.03*speed):0))
    this.fan+=this.fanLag*((1-clip(speed/5))*(1-.35*this.gas)-this.fan)
    if(this.fan>.002)live+=.09*this.fan*T.fan.step(.97)
   }
   // The car reports signed power at the driven contacts. At light
   // positive pedal it can already be recovering rather than pulling.
   const generating=(s.regenPower??0)>0
   const driving=(s.drivePower??0)>0
   this.driveLoad+=this.axleLag*((generating?0:this.gas)-this.driveLoad)
   this.brakeLoad+=this.axleLag*((driving?0:this.recovery)-this.brakeLoad)
   const rolling=clip(this.rpm/2400),torque=this.driveLoad+.72*this.brakeLoad
   const air=this.shaftNoise.step(n)*rolling*(.008+.033*torque)
   if(T&&rolling>.02)live+=rolling*(.015+.06*torque)*T.whine.step(.62+1.05*clip(this.rpm/9000))
   // Broad rolling noise in the reduction drive. Above city speeds
   // it masks the electrical harmonics, especially on overrun.
   const bearing=this.bearing.step(v)*rolling*(.012+.085*torque)
   const mask=1-.54*clip((this.rpm-2600)/4200)
   // A second rotor order follows the front axle under load. Keep it
   // independent from the rear wheels on a split-friction surface.
   const share=drive.front?clip(s.frontDrive??0):0
   this.frontSpeed+=this.follow*((drive.front?abs(s.frontRPM??0):0)-this.frontSpeed)
   // Induction field leads the rotor in traction. No driven front axle
   // on Standard. Avoid a fixed interval between motors at wheelspin.
   const demand=share*this.driveLoad
   const returned=drive.front?clip(s.frontRecovery??0)*this.brakeLoad:0
   // Regeneration reverses the slip of the induction field. Split the
   // existing braking load between axles instead of adding it twice.
   this.frontRegen+=this.gasLag*(returned*clip(this.frontSpeed/800)-this.frontRegen)
   this.frontPhase+=tau*this.frontSpeed*(1+drive.slip*(demand-this.frontRegen))*dt/60
   if(this.frontPhase>=tau)this.frontPhase-=tau
   this.frontLevel+=this.gasLag*(demand*clip(this.frontSpeed/800)-this.frontLevel)
   const front=drive.front*((this.frontLevel+.51*this.frontRegen)*sin(6*this.frontPhase)
    +(.31*this.frontLevel+.24*this.frontRegen)*sin(12*this.frontPhase))
   this.lastTorque+=this.lashLag*(this.driveLoad-this.brakeLoad-this.lastTorque)
   this.lash*=this.lashDecay;this.lashTime=max(0,this.lashTime-dt)
   const contact=this.slack.step(this.lash*n)*2
   return mask*(rotor(this.phase,this.rpm,this.driveLoad*(1-.46*share),this.brakeLoad-returned,drive)+front)+air+bearing+contact+live*(1-.4*this.inCab)+warning*(1-.73*this.inCab)
  }
  this.pedal+=this.pedalLag*(this.gas-this.pedal)
  this.releasePeak=max(s.throttle,this.releasePeak-2.95*dt)
  if(this.liftLock>0)this.liftLock-=dt
  const boost=V.turbo?clip(s.boost??0):0
  this.turbo+=(boost>this.turbo?this.spinUp:this.spinDown)*(boost-this.turbo)
  if(this.shiftLeft>0){
   this.shiftLeft-=dt
   this.shift+=this.gasLag*(this.unload*clip(this.shiftLeft/.047)-this.shift)
  }else this.shift*=this.shiftDecay
  this.lift*=this.liftDecay;this.bite*=this.biteDecay
  if(--this.count<0){this.count=EVERY-1;this.settle(s)}
  this.drag+=this.dragLag*(this.coast-this.drag)
  this.wobble+=dt*8.34;if(this.wobble>=tau)this.wobble-=tau
  const flutter=(sin(this.wobble)+.48*sin(this.wobble*3))*this.rough
  this.phase+=dt*(this.rpm+flutter+this.ripple)*V.cylinders/120
  if(this.phase>=1){this.phase--;this.turns++;this.fire(s,n,v)}
  if(this.waiting&&this.phase>=this.open){
   this.waiting=false
   this.branchPulse+=V.soundProfile.branch[this.slot]*this.burn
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
  const plain=motor
  motor=this.weave.step(motor,this.turns+this.phase,this.fires,this.gas,this.burn/V.share[this.slot],this.up)
  if(V.soundProfile){
   // Inlet and valve cover sit in front of the driver, so keep this
   // path independent from the sampled exhaust and its silencer.
   // A short pulse per cylinder. Splitting the branches before
   // filtering preserves the bank rhythm without abrupt gain jumps.
   this.branchPulse*=this.drop
   this.piston*=this.pistonDecay
   const paired=this.branch.step(this.branchPulse)*this.groupLevel
   const metal=this.head.step(this.piston*v)*(V.diesel?.23:.12)
   const impulse=this.suck+.12*turn+.025*v
   const low=this.inletLow.step(impulse),high=this.inletHigh.step(impulse+.046*v)
   const intake=(.60*low*(1-.5*this.runner)+high*(.32+.94*this.runner))*this.throat
   // In the seat the tailpipe is farther away, the firewall and inlet
   // are near. Door and window losses follow in the stereo mixer.
   const cab=1-.15*this.inCab,front=(intake+paired+metal)*(1+.29*this.inCab)+this.port*(.2*turn+.12*this.hissing)
   motor=this.weave.match(plain*cab,motor*cab,front)
  }
  // Overrun is sustained while coupled, even after the initial gulp has
  // faded. A light mechanical rasp comes through the tunnel in the seat.
  const casing=this.gearCase.step(.53*turn+.25*flow+.21*v)
  motor=motor*(1-(this.cutFuel?.30:.10)*this.drag)+casing*this.drag*(.052+.09*this.inCab)
  if(V.turbo)motor+=this.charger(n,v)
  if(!this.start.on)return motor
  // A starter for engines without a suitable recording. Slow down
  // against compression, release the pinion as the engine catches.
  const bank=this.weave.bank,t=this.start.past
  const running=this.start.step(motor,bank,this.gas)
  if(bank||t>.65)return running
  const pace=this.crankingHz*(.66+.34*clip(t*12))*(1-.18*sin(this.starterPhase))
  this.starterPhase+=tau*pace*V.cylinders*.5*dt
  this.pinPhase+=tau*pace*112*dt
  const mesh=sin(this.pinPhase)+.34*sin(2*this.pinPhase)
  const air=this.startBand.step(n)
  const starter=.028*mesh+.082*air*(1+.64*sin(this.starterPhase))+.021*sin(this.starterPhase)
  return running+starter*clip(t*85)*clip((.65-t)*5)*(1-this.start.hurry)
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
  const release=this.vent*T.release*clip(age*140)*beat*(real?.45:1)
  return y+release*(this.dump.step(v)*(T.open?1.05:.61)+this.airBand.y1*.44)
 }
}
