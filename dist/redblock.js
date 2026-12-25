// 4-stroke inline four. The chassis owns RPM, including torque converter
// slip and unloaded rear wheel speed. No pitch offset based on road speed.
export const clip=x=>Math.max(0,Math.min(1,x))
const tau=Math.PI*2
export class Band{
 constructor(hz,q,rate){
  const w=tau*Math.min(hz/rate,.45),a=Math.sin(w)/(2*q)
  this.b=a/(1+a);this.c=2*Math.cos(w)/(1+a);this.d=(a-1)/(1+a)
  this.x1=this.x2=this.y1=this.y2=0
 }
 step(x){
  const y=this.b*(x-this.x2)+this.c*this.y1+this.d*this.y2
  this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y
  return y
 }
}

// 16 kHz, little-endian mono PCM. One optional download for all cars.
// Short crossfades at the joins are baked into the three looping textures.
export function readBank(buffer){
 if(buffer?.byteLength!==277120)return null
 const v=new DataView(buffer),pcm=new Float32Array(138560)
 for(let i=0;i<pcm.length;i++)pcm[i]=v.getInt16(2*i,true)/32768
 return {starter:pcm.subarray(0,16000),idle:pcm.subarray(16000,67200),
  load:pcm.subarray(67200,85440),snow:pcm.subarray(85440)}
}
export function sample(loop,phase){
 const i=phase|0,j=i+1<loop.length?i+1:0
 return loop[i]+(loop[j]-loop[i])*(phase-i)
}

// Exhaust tuning is a voicing choice, not a measured transfer function.
// The muffler rolls off the stock exhaust. The turbo absorbs pulse edges
// upstream, while the larger system on the modified car lets them through.
const voices=[
 {bass:96,port:227,pipe: .0068,feedback:.24,edge:.20,body:.57,mouth:.22,air:0},
 {bass:83,port:177,pipe: .0075,feedback:.33,edge:.12,body:.73,mouth:.17,air:.74},
 {bass:78,port:247,pipe: .0081,feedback:.42,edge:.53,body:.84,mouth:.39,air:1.04}
]
const order=[0,2,3,1],balance=[1,.919,.966,.891]
export class Redblock{
 constructor(rate){
  this.rate=rate
  this.dt=1/rate
  this.gasLag=1-Math.exp(-190/rate)
  this.follow=1-Math.exp(-92/rate)
  this.spinUp=1-Math.exp(-18/rate)
  this.spinDown=1-Math.exp(-6.3/rate)
  this.valveDecay=Math.exp(-413/rate)
  this.shiftDecay=Math.exp(-18/rate)
  this.liftDecay=Math.exp(-8.1/rate)
  this.biteDecay=Math.exp(-9.5/rate)
  this.grain=1-Math.exp(-67/rate)
  this.airBand=new Band(3470,1.3,rate)
  this.dump=new Band(1380,.93,rate)
  this.rush=new Band(2170,2.33,rate)
  this.pipe=new Float32Array(Math.ceil(.011*rate))
  this.configure(745,0)
 }
 configure(model,trim){
  this.model=model
  this.trim=trim
  const p=this.profile=voices[trim]
  // Pushrod B18/B20: a sharper rocker tick, a more audible carburettor
  // under load and shorter resonating pipes. Keep the same firing order
  // and cylinder rate as the later overhead-cam fours.
  const pv=model===544,b20=model===144||model===145,wagon=model%10===5
  this.rough=(pv?31:b20?25:model<500?19:14)+(trim===2?17:0)
  this.tick=pv?1.22:b20?1.03:model<500?.79:.65
  this.intake=p.mouth+(pv?.17:b20?.115:0)*(trim?.4:1)
  this.recording=(pv||b20)?.32:1
  this.camBand=new Band(pv?3050:b20?2680:2310,2.4,this.rate)
  this.filter=new Band(pv?815:b20?728:624,1.51,this.rate)
  this.lump=new Band(pv?156:b20?141:127,1.67,this.rate)
  const scale=(pv?1.257:b20?1.142:model<500?1.063:1)*(wagon?.963:1)
  this.depth=new Band(p.bass*scale,1.16,this.rate)
  this.head=new Band(p.port*scale,1.46,this.rate)
  this.bark=new Band((trim===2?473:371)*scale,1.54,this.rate)
  this.length=Math.round(this.rate*p.pipe/scale)
  this.ventDecay=Math.exp(-(trim===2?6.6:9.1)/this.rate)
  this.pipe.fill(0)
  this.pos=this.cam=this.slot=this.phase=this.wobble=this.air=this.turbo=0
  this.idlePos=this.loadPos=this.gas=this.shift=this.vent=this.lift=this.bite=0
  this.valveTime=1
  this.firing=1;this.pressure=0;this.rpm=850;this.cut=0;this.ripple=0
  this.activeStart=false;this.starter=16000
  this.textureGain=0
  this.armed=false
 }
 update(s,prev,changed){
  if(changed)this.configure(s.model,s.trim)
  if(!changed&&s.gear!==prev.gear&&s.speed>1)this.shift=1
  // Open the bypass once when crossing the pedal threshold under load.
  // Retain the pre-lift boost even when a slow frame spans the whole lift.
  if(s.resume){this.armed=false;this.vent=0;this.activeStart=false}
  if(s.ignition){this.activeStart=true;this.starter=0}
  if(s.trim){
   if(s.throttle>.52&&s.boost>.19)this.armed=true
   if(!changed&&this.armed&&s.throttle<.4){
    this.armed=false
    const boost=clip(Math.max(this.turbo,prev.boost,s.boost))
    this.vent=boost*boost*.65+.35*boost
    this.valveTime=0
   }
  }
  // A throttle that is thrown open swallows a gulp of air, and the first strokes
  // after it bark. It is over in a tenth of a second and is heard before the
  // revs have had time to climb.
  const rise=s.throttle-prev.throttle
  if(!changed&&rise>.09)this.bite=Math.min(1,Math.max(this.bite,rise*1.45))
  if(!changed&&prev.throttle>.43&&s.throttle<.43)this.lift=clip((prev.rpm-1300)/3000)
 }
 step(s,n,v,bank){
  const dt=this.dt,p=this.profile,trim=this.trim,boost=trim?clip(s.boost):0
  this.rpm+=this.follow*(s.rpm-this.rpm)
  this.gas+=this.gasLag*(s.throttle-this.gas)
  this.turbo+=(boost>this.turbo?this.spinUp:this.spinDown)*(boost-this.turbo)
  this.cam*=this.valveDecay;this.shift*=this.shiftDecay;this.lift*=this.liftDecay;this.bite*=this.biteDecay
  const gas=this.gas*(1-this.shift*.8),rpm=this.rpm,f=clip((rpm-820)/5200)
  const coast=(1-gas)*f,load=gas*(.78+.22*f)
  this.wobble+=dt*8.34
  if(this.wobble>=tau)this.wobble-=tau
  const flutter=(Math.sin(this.wobble)+.48*Math.sin(this.wobble*3))*this.rough*(1-f)
  // Two firing events per revolution, in 1-3-4-2 order.
  this.phase+=dt*(rpm+flutter+this.ripple)/30
  if(this.phase>=1){
   this.phase--
   this.slot=(this.slot+1)&3
   // Small cycle-to-cycle variations keep a held note from turning into
   // a steady oscillator. They affect sound only, never chassis RPM.
   this.ripple=n*(10+f*15+(trim===2?12:0))
   const uneven=trim===2?(1-f)*.103:0
   this.firing=balance[order[this.slot]]*(1+v*(.074-.049*f+uneven))
   // A soft ignition cut close to the chassis limit. Never schedule an
   // afterfire or alter the physics clock from the audio thread.
   const cutAt=(s.rpmLimit??6200)-210
   if(rpm>cutAt&&gas>.88){
    this.cut+=.08+.36*clip((rpm-cutAt)/190)
    if(this.cut>=1){this.cut--;this.firing*=.27}
   }else this.cut=0
   this.cam=this.tick+n*.16
  }
  const t=this.phase,theta=t*tau
  // A positive pressure front followed by rarefaction. Smooth the edge
  // before the resonators, more aggressively through a turbine housing.
  const pulse=this.firing*(1/(1+105*t*t)-.144)
  this.pressure+=Math.min(.96,(trim===1?10100:trim===2?21100:14400)*dt)*(pulse-this.pressure)
  const source=this.pressure*(1+(.09+.095*load)*n)
  const back=this.pipe[this.pos]
  this.pipe[this.pos]=source-p.feedback*back
  if(++this.pos===this.length)this.pos=0
  const pipe=source-.64*back
  const bass=this.depth.step(pipe),head=this.head.step(pipe+.024*v*gas)
  const bark=this.bark.step(source*(.9+.22*n))
  const beat=Math.sin(theta*.5+Math.PI*this.slot)
  const harmonics=.033*Math.sin(theta)+.026*Math.sin(theta*2-.55)+.028*beat
  const bite=this.bite
  let motor=(.4+.49*gas+.121*f+.078*this.turbo+.17*bite)*(p.body*bass+.44*head+
    (.102+p.edge*load+.15*coast+.42*bite)*bark+harmonics+.11*source)
  motor+=this.lump.step(source)*(.26+.16*coast+.031*trim)
  // Parallel exhaust saturation adds smaller-speaker harmonics while
  // keeping a low, muffled stock tailpipe and a harder modified one.
  const hot=pipe*(1.9+load*2.7)
  motor+=hot/(1+Math.abs(hot))*(.031+load*(trim===2?.158:trim===1?.049:.072))
  motor+=this.filter.step(v*.31+source)*(this.intake*load+.042*f+(.2+.7*this.intake)*bite)
  motor+=this.camBand.step(n*this.cam)*(.123-.042*f)
  motor+=.034*this.shift*beat+.056*this.lift*bark
  motor+=this.airBand.step(v)*(.015*load+.015*this.lift+.05*bite)
  if(trim){
   // Compressor speed follows the spool, not crank RPM or vehicle speed.
   const spool=this.turbo
   // Leave a little pitch movement as air flow changes even when the
   // regulator is holding the same manifold pressure.
   const flow=.78+.22*f+.006*Math.sin(this.wobble)+.021*v
   this.air+=tau*dt*((trim===1?787:929)+flow*spool*(trim===1?1280:1790))
   if(this.air>=tau)this.air-=tau
   motor+=p.air*spool*(this.rush.step(n)*.143+
    Math.sin(this.air)*(.009+.011*gas+.012*n)+.0032*Math.sin(2*this.air))
   const age=this.valveTime
   this.valveTime+=dt
   this.vent*=this.ventDecay
   const pulse=trim===2?.79+.42*Math.cos(tau*age*(16-8*Math.min(age,.6))):1
   const release=this.vent*clip(age*140)*pulse
   motor+=release*(this.dump.step(v)*(trim===2?1.05:.61)+this.airBand.y1*.44)
  }
  // Blend physical pulses with filtered fragments of a real 240 DL.
  // At high RPM the recording yields to the pressure model. No long
  // recording of an entire acceleration is played over the simulation.
  if(bank){
   const inc=16000*dt
   this.textureGain+=this.grain*(1-this.textureGain)
   let detail=sample(bank.idle,this.idlePos)*(.204-.135*clip((rpm-850)/1750))
   detail+=sample(bank.load,this.loadPos)*load*(.144+.09*f)
   this.idlePos+=inc*Math.min(2.06,rpm/788)
   this.loadPos+=inc*(.48+f*1.12)
   if(this.idlePos>=bank.idle.length)this.idlePos-=bank.idle.length
   if(this.loadPos>=bank.load.length)this.loadPos-=bank.load.length
   motor+=detail*this.textureGain*this.recording
  }
  if(this.activeStart){
   const fire=clip((this.starter-7030)/4730)
   if(bank){
    const blend=(1-fire)*(1-gas)
    motor=motor*(1-.83*blend)+sample(bank.starter,this.starter)*blend*.66*this.textureGain
   }
   this.starter+=16000*dt
   if(this.starter>=16000||this.gas>.88)this.activeStart=false
  }
  return motor
 }
}
