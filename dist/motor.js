// Combustion, induction, gear changes and two tyre contact patches.
// The same processor can run on a Web Audio worklet or a scheduled PCM queue.
const TAU=Math.PI*2
const sat=v=>Math.min(1,Math.max(0,v))
class Band{
 constructor(hz,q,rate){
  const w=TAU*hz/rate,a=Math.sin(w)/(2*q)
  this.b=a/(1+a);this.c=2*Math.cos(w)/(1+a);this.d=(a-1)/(1+a)
  this.x1=this.x2=this.y1=this.y2=0
 }
 step(x){
  const y=this.b*(x-this.x2)+this.c*this.y1+this.d*this.y2
  this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y
  return y
 }
}
export class Motor{
 constructor(rate){
  this.rate=rate
  this.rpm=844;this.gas=this.roll=this.ice=this.skid=this.powder=this.lateral=0
  this.wind=this.turbo=this.air=this.shift=this.click=this.knock=this.hiss=0
  this.cycle=this.phase=this.cylinder=this.cam=0
  this.pulse=1;this.firing=[1,.92,.986,.88]
  this.seed=85241
  this.controls={rpm:844,throttle:0,grip:.5,speed:0,slip:0,trim:0,plough:0,gear:1,hand:false,impact:0}
  const band=(f,q)=>new Band(f,q,rate)
  this.exhaust=band(88,1.08);this.port=band(204,1.34);this.growl=band(370,1.3);this.tappet=band(2190,2.4)
  this.rumble=band(79,1.13);this.windLo=band(280,.81);this.crunch=band(756,.66);this.spray=band(1710,.63)
  this.squeal=band(970,4.7);this.rasp=band(3420,1.27);this.clickBand=band(1840,2.3)
  this.blower=band(3040,2.15)
  this.block=band(123,1.63);this.intake=band(513,1.74)
  this.dump=band(1090,.91);this.valve=0
  this.crack=band(1790,.72);this.shell=band(156,1.36)
  this.popTime=1;this.bang=0
  this.release=Math.exp(-10.4/rate)
  this.pedalLag=1-Math.exp(-81/rate)
  this.echo=new Float32Array(Math.round(.0487*rate));this.idx=0
  this.glide=1-Math.exp(-34/rate);this.lag=1-Math.exp(-15/rate)
  this.valveDecay=Math.exp(-441/rate);this.tickDecay=Math.exp(-91/rate)
  this.shiftDecay=Math.exp(-19/rate);this.knockDecay=Math.exp(-16/rate);this.airDecay=Math.exp(-7/rate)
 }
 rand(){
  this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
  return this.seed/2147483648
 }
 set(data){
  let s=this.controls
  if(data.gear!==undefined&&data.gear!==s.gear&&s.speed>1)this.shift=1
  if(data.hand!==undefined&&data.hand!==s.hand)this.click=data.hand?1:.63
  if(data.impact>0)this.knock=Math.max(this.knock,sat(data.impact/8))
  if(data.pop>0){this.bang=Math.min(1.1,data.pop);this.popTime=0}
  if(s.trim&&s.throttle>.17&&data.throttle<s.throttle-.079){
   this.valve=Math.max(this.valve,(s.boost||0)*(.55+.27*s.trim))
  }
  Object.assign(s,data)
 }
 write(L,R){
  const s=this.controls,rate=this.rate,dt=1/rate,trim=s.trim
  const road=sat(s.speed/18)**.72,side=sat(Math.abs(s.slip)*1.23+(s.hand?.78:0))*sat(s.speed*.34)
  const ice=1-sat(s.grip),powder=sat(s.plough*1.52)*sat(s.speed/4)
  const boost=trim?(.51+.23*trim)*(s.boost??sat((s.rpm-1560)/2650)*s.throttle):0
  const {sin}=Math
  for(let i=0;i<L.length;i++){
   let n=this.rand(),v=this.rand()
   this.roll+=this.lag*(road-this.roll)
   this.skid+=this.glide*(side-this.skid)
   this.ice+=this.lag*(ice-this.ice)
   this.powder+=this.glide*(powder-this.powder)
   this.lateral+=this.lag*(s.slip-this.lateral)
   this.rpm+=this.glide*(s.rpm-this.rpm)
   this.gas+=this.pedalLag*(s.throttle-this.gas)
   this.turbo+=this.glide*.7*(boost-this.turbo)
   this.hiss=Math.max(this.hiss*this.airDecay,this.turbo-boost)
   this.valve*=this.release;this.shift*=this.shiftDecay;this.click*=this.tickDecay;this.knock*=this.knockDecay
   this.cam*=this.valveDecay
   const gas=this.gas*(1-this.shift*.82),rpm=this.rpm,f=sat((rpm-840)/4650)
   this.cycle=(this.cycle+dt*TAU*1.39)%TAU
   this.phase+=dt*(rpm+sin(this.cycle)*13+sin(this.cycle*3)*6)*.03333333
   if(this.phase>=1){
    this.phase--
    this.cylinder=(this.cylinder+1)&3
    this.pulse=this.firing[this.cylinder]*(1+v*(.072-f*.049))
    this.cam=.65+n*.25
   }
   const t=this.phase,theta=t*TAU
   // Two crank revolutions, four uneven firing pulses. Exhaust and intake
   // resonances remain fixed as the pitch follows crank speed.
   let fire=this.pulse*(1/(1+88*t*t)-.157)
   let low=this.exhaust.step(fire),inlet=this.port.step(fire+gas*.022*v)
   let rasp=this.growl.step(fire*(.93+.18*n))
   let tick=this.tappet.step(n*this.cam)
   const overtone=.047*sin(theta)+.058*sin(theta*2-.55)+.029*sin(theta*3+.33)+.037*sin((t+this.cylinder)*Math.PI)
   let motor=(.43+.4*gas+.11*f+trim*.047)*(.83*low+.48*inlet+(.13+.29*gas+.076*trim)*rasp+overtone)
   motor+=tick*(.164-.05*f)+this.shift*.048*sin(theta*.5+Math.PI*this.cylinder)
   this.air=(this.air+dt*TAU*(755+rpm*.113+this.turbo*342))%TAU
   // Long exhaust pipe, low off-throttle vibration, induction bark and
   // recirculation. Valve noise responds to boost before the lift.
   const coast=(1-gas)*f
   motor+=this.block.step(fire*(.9+n*.14))*(.29+.28*coast+.1*trim)
   motor+=this.intake.step(v*.53+fire)*gas*(.11+.17*f)
   motor+=this.blower.step(n)*(.023*gas+.068*this.turbo+.15*this.hiss)+.0075*this.turbo*sin(this.air)
   motor+=this.dump.step(v)*(.42+.15*sin(theta*.5))*this.valve
   let bang=0
   if(this.popTime<.32){
    const t=this.popTime
    this.popTime+=dt
    // Ignition crack, decelerating pressure wave, brief reflection off
    // the apron. The previous-frame event cannot retrigger this envelope.
    const env=Math.exp(-t*28),edge=Math.exp(-t*132)
    const kick=sin(TAU*(69*t+.98*(1-env)))*env
    const slap=t<.041?0:Math.exp(-58*(t-.041))*.28
    const snap=this.crack.step(n*(edge*2+slap))
    const shell=this.shell.step(v*(env+slap)+kick*.56)
    bang=this.bang*(kick*.78+shell+.54*snap+.32*n*(edge+slap))*(1-Math.exp(-t*5300))
   }
   const wind=this.windLo.step(n)*this.roll*this.roll*.28
   const bass=this.rumble.step(v)*(.34*this.roll+.84*this.powder+2*this.knock+.23*this.shift)
   const crackle=this.crunch.step(v)*(.15*this.roll*(1-this.ice)+.32*this.powder+.19*this.skid+.42*this.knock)
   const tread=this.spray.step(n)*(.074*this.roll+.128*this.skid+.148*this.powder)
   const skid=this.squeal.step(n)*this.skid*(.12+.31*this.ice)
   const high=this.rasp.step(v)*(.055*this.ice*this.roll+.056*this.skid+.05*this.powder)
   const clack=this.clickBand.step(v)*(.48*this.click+.1*this.knock)
   const stereo=Math.min(.29,Math.max(-.29,this.lateral*.3))
   const centre=motor+wind+bass+skid+clack+bang
   const channel=bang*.061+(crackle-tread)*.3+(crackle+tread)*stereo+high*.5
   const mono=centre+crackle+tread+high,back=this.echo[this.idx]
   this.echo[this.idx]=mono+.18*back
   if(++this.idx===this.echo.length)this.idx=0
   const l=mono+channel+.088*back,r=mono-channel+.116*back
   L[i]=l/(.888+Math.abs(l));if(R)R[i]=r/(.888+Math.abs(r))
  }
 }
}
if(typeof registerProcessor==='function'){
 registerProcessor('snow-motor',class extends AudioWorkletProcessor{
  constructor(){super();this.unit=new Motor(sampleRate);this.sent=false;this.port.onmessage=e=>this.unit.set(e.data)}
  process(_,out){
   this.unit.write(out[0][0],out[0][1])
   if(!this.sent){this.sent=true;this.port.postMessage('ready')}
   return true
  }
 })
}
// The media player starts on the actual tap. It keeps playing if an embedded
// browser cannot run Web Audio. Switch only after its audio clock advances.
export function createMotor(report=()=>{}){
 let ctx,master,primary,queued,next=0,timer,live=false,paused=false,latest,started=false
 let wakeTime=0,clock=0,usingMedia=false,failed=false,attempt=0
 const media=document.getElementById('backupEngine')
 const mediaOK=!!media?.play
 const audible=()=>live&&!paused
 function stopMedia(){
  if(!usingMedia)return
  usingMedia=false
  media.pause()
 }
 function status(){
  if(!audible())return
  const working=ctx&&ctx.state==='running'&&ctx.currentTime>clock+.025&&started
  if(working){stopMedia();report('playing')}
  else if(mediaOK&&usingMedia&&!media.paused&&media.readyState>=2)report('playing')
  else if(performance.now()-wakeTime>850)report('blocked')
 }
 function makeQueue(){
  if(!ctx||queued)return
  if(primary){primary.disconnect();primary=null}
  queued=new Motor(ctx.sampleRate)
  if(latest)queued.set(latest)
  next=0
 }
 function pump(){
  if(!audible())return
  if(ctx&&!failed){
   try{
    if(!started&&performance.now()-wakeTime>520)makeQueue()
    // Schedule short sections ahead of the playhead if AudioWorklet isn't available.
    if(queued&&ctx.state==='running'){
     const n=Math.ceil(ctx.sampleRate*.032)
     if(next<ctx.currentTime)next=ctx.currentTime+.004
     while(next<ctx.currentTime+.079){
      const b=ctx.createBuffer(2,n,ctx.sampleRate)
      queued.write(b.getChannelData(0),b.getChannelData(1))
      const source=ctx.createBufferSource()
      source.buffer=b;source.connect(master);source.start(next)
      next+=n/ctx.sampleRate
     }
     started=true
    }
   }catch{failed=true;started=false}
  }
  status()
 }
 async function startGraph(){
  if(ctx.audioWorklet&&typeof AudioWorkletNode==='function'){
   try{
    await ctx.audioWorklet.addModule(new URL('./motor.js',import.meta.url))
    if(queued)return
    const node=new AudioWorkletNode(ctx,'snow-motor',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]})
    primary=node
    node.port.onmessage=()=>{if(primary===node){started=true;status()}}
    node.onprocessorerror=()=>{started=false;makeQueue()}
    if(latest)node.port.postMessage(latest)
    node.connect(master)
    return
   }catch{}
  }
  makeQueue()
 }
 function wake(force=false){
  if(!audible())return
  if(!force&&ctx?.state==='running'&&started)return
  if(!force&&usingMedia&&!media.paused&&!ctx)return
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  wakeTime=performance.now()
  if(!ctx&&!failed){
   try{
    const Audio=window.AudioContext||window.webkitAudioContext
    try{ctx=new Audio({latencyHint:'interactive'})}catch{ctx=new Audio()}
    master=ctx.createGain();master.gain.value=0
    const presence=ctx.createBiquadFilter()
    presence.type='peaking';presence.frequency.value=470;presence.Q.value=.72;presence.gain.value=4
    master.connect(presence);presence.connect(ctx.destination)
    startGraph().catch(()=>{failed=true})
   }catch{failed=true;ctx=null}
  }
  if(mediaOK&&(!started||failed||ctx?.state!=='running')){
   usingMedia=true
   try{
    media.loop=true;media.preservesPitch=false
    media.playbackRate=.76
    const ticket=++attempt
    media.play()?.catch(()=>{if(ticket===attempt)status()})
   }catch{usingMedia=false}
  }
  if(ctx&&!failed){
   clock=ctx.currentTime
   try{
    ctx.resume().catch(()=>{})
    master.gain.cancelScheduledValues(clock)
    master.gain.setTargetAtTime(1.05,clock,.013)
   }catch{}
  }
  clearInterval(timer);timer=setInterval(pump,23);pump()
 }
 function hush(){
  clearInterval(timer);stopMedia();attempt++;report('off')
  if(!ctx||!master)return
  try{
   master.gain.cancelScheduledValues(ctx.currentTime)
   master.gain.setTargetAtTime(0,ctx.currentTime,.009)
   const which=attempt
   setTimeout(()=>{if(which===attempt&&!audible())ctx.suspend().catch(()=>{})},55)
  }catch{}
 }
 return {
  set(d){
   latest=d.pop?{...d,pop:0}:d
   if(!audible())return
   if(primary)primary.port.postMessage(d)
   if(queued)queued.set(d)
   if(usingMedia)try{media.playbackRate=Math.max(.7,Math.min(3.2,d.rpm/1210))}catch{}
  },
  active(on){live=on;paused=false;if(on)wake(true);else hush()},
  pause(){paused=true;hush()},
  unlock(){if(!live)return;let was=paused;paused=false;wake(was)}
 }
}
