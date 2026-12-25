// The same stereo renderer runs in AudioWorklet, in the queued fallback
// and in the deterministic PCM tests. An optional bank adds real textures.
import {Band,clip,readBank} from './redblock.js'
import {Engine} from './engine.js'
import {engines} from './voices.js'
import {specification} from './specifications.js'
import {Road} from './road-audio.js'
import {Crash} from './crash-audio.js'

const defaults={
 session:0,model:745,trim:0,rpm:850,throttle:0,boost:0,gear:1,hand:false,brake:false,
 speed:0,spin:0,slide:0,slip:0,spinRate:0,grip:.5,plough:0,heave:0,ridgeL:0,ridgeR:0,
 impact:0,pop:0,chime:0,ignition:false,flash:0,high:false,wall:0,wallDelay:.08,wallPan:0,roof:0,storm:0,camera:1
}
// What a browser without Web Audio plays instead, and what everyone hears until
// the first samples are ready. One short loop for each kind of engine, rendered
// at a fixed speed by native/audio.mjs and played faster and slower.
export const loopSpeed=1620
export function loopFor(model,trim=0){
 const {kind}=engines[specification(model,trim).engine.code]
 return kind==='oil'?'diesel':kind==='white'?'femman':trim===0&&kind==='rods'?'stotstang':['motor','turbo','busbygge'][trim]
}
// Short bell notes for the challenges, as delay, pitch, strength and decay:
// start, point, end without a medal, bronze, silver, gold and a new badge.
const chimes=[
 [[0,784,.11,16]],[[0,1175,.19,9],[.07,1568,.15,8]],[[0,440,.15,8],[.13,349,.15,6]],
 [[0,587,.17,8],[.11,880,.19,5]],[[0,587,.17,8],[.1,740,.18,7],[.2,1109,.2,4.5]],[[0,587,.17,8],[.09,740,.18,8],[.18,880,.19,7],[.3,1175,.24,3.2]],
 [[0,196,.2,30],[.04,1047,.16,9],[.12,1319,.17,8],[.2,1568,.19,7],[.32,2093,.2,4]]
]
export class Motor{
 constructor(rate,bank=null){
  this.rate=rate
  this.bank=bank
  this.controls={...defaults}
  this.engine=new Engine(rate)
  this.road=new Road(rate)
  this.crash=new Crash(rate)
  this.road.update(defaults,defaults,true)
  this.seed=85241
  this.crack=new Band(1790,.72,rate)
  this.shell=new Band(156,1.36,rate)
  this.bang=0;this.popTime=1;this.notes=[]
  this.envLag=1-Math.exp(-13/rate)
  this.sceneLag=1-Math.exp(-5/rate)
  this.echo=new Float32Array(Math.ceil(.25*rate))
  this.idx=0
  this.canopy=Math.round(rate*.021)
  this.openLot=Math.round(rate*.074)
  this.wallDelay=.08*rate
  this.wall=this.roof=this.wallPan=this.reflection=0
  this.proximity=1
  this.dcL=this.dcR=0
  this.dcLag=1-Math.exp(-2*Math.PI*16/rate)
 }
 rand(){
  this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
  return this.seed/2147483648
 }
 bell(){
  let y=0,alive=false
  for(const n of this.notes){
   n.t+=1/this.rate
   if(n.t<0){alive=true;continue}
   const env=n.gain*Math.exp(-n.t*n.fade);if(env<.0005)continue
   alive=true;const p=6.28318530718*n.hz*n.t
   y+=env*(1-Math.exp(-n.t*900))*(Math.sin(p)+.3*Math.exp(-n.t*n.fade*1.7)*Math.sin(2.756*p))
  }
  if(!alive)this.notes=[]
  return y
 }
 set(data){
  const prev=this.controls
  const s={...prev,impact:0,pop:0,chime:0,ignition:false,crash:null,alarm:0,...data}
  if(s.crash)for(const [kind,force,pan] of s.crash)this.crash.add(kind,force,pan)
  this.crash.alarm=s.alarm
  if(s.chime>0)this.notes=(chimes[s.chime-1]??[]).map(([wait,hz,gain,fade])=>({t:-wait,hz,gain,fade}))
  const changed=s.session!==prev.session||s.trim!==prev.trim||s.model!==prev.model
  if(changed){
   this.echo.fill(0);this.bang=0;this.popTime=1;this.crash.list.length=0
   this.wall=s.wall;this.roof=s.roof;this.wallDelay=s.wallDelay*this.rate
  }
  // A paused or muted interval is not a pedal edge or a gear change.
  const before=data.resume?s:prev
  this.engine.update(s,before,changed)
  this.road.update(s,before,changed)
  if(data.pop>0){this.bang=Math.min(1.1,data.pop);this.popTime=0}
  this.controls=s
 }
 combustion(n,v){
  if(this.popTime>=.32)return 0
  const t=this.popTime
  this.popTime+=1/this.rate
  // Only Driveline.takePop() can trigger a crack. Bypass venting and
  // automatic gear changes never ignite fuel or restart this envelope.
  const env=Math.exp(-t*28),edge=Math.exp(-t*132)
  const kick=Math.sin(6.28318530718*(69*t+.98*(1-env)))*env
  const slap=t<.041?0:Math.exp(-58*(t-.041))*.28
  const trim=this.controls.trim
  const snap=this.crack.step(n*(edge*2+slap))*(trim===2?1.13:trim===1?.86:.48)
  const shell=this.shell.step(v*(env+slap)+kick*.56)
  return this.bang*(kick*.78+shell+.54*snap+(.16+.11*trim)*n*(edge+slap))*(1-Math.exp(-t*5300))
 }
 write(L,R){
  const s=this.controls,road=this.road,engine=this.engine,bank=this.bank
  const echo=this.echo,len=echo.length
  const delay=Math.max(2,Math.min(len-2,s.wallDelay*this.rate))
  const gain=s.camera===0?1.13:s.camera===2?.79:1
  // The PV outlet is closer to the centre line on the left.
  const tail=s.model===544?-.03:s.model<500?-.047:.047
  for(let i=0;i<L.length;i++){
   const n=this.rand(),v=this.rand()
   const motor=engine.step(s,n,v,bank)
   road.step(s,this.rand(),this.rand(),this.rand(),this.rand(),bank)
   const bang=this.combustion(n,v)
   this.proximity+=this.sceneLag*(gain-this.proximity)
   this.wall+=this.envLag*(s.wall-this.wall)
   this.wallPan+=this.envLag*(s.wallPan-this.wallPan)
   this.roof+=this.envLag*(s.roof-this.roof)
   this.wallDelay+=this.envLag*(delay-this.wallDelay)
   // A moving delay tap for the shop facade plus early reflections under
   // the filling station roof. Interpolate through fractional samples.
   let k=this.idx-this.wallDelay
   if(k<0)k+=len
   const j=k|0,fromWall=echo[j]+(echo[j+1===len?0:j+1]-echo[j])*(k-j)
   this.reflection+=.28*(fromWall-this.reflection)
   const wall=.39*this.reflection*this.wall
   let near=this.idx-this.canopy,far=this.idx-this.openLot
   if(near<0)near+=len
   if(far<0)far+=len
   const roof=.31*this.roof*echo[near],lot=.082*echo[far]
   // Only a crash needs its own noise, so that the rest sounds the same.
   const crash=this.crash;if(crash.busy)crash.step();else crash.l=crash.r=0
   const source=motor+bang
   echo[this.idx]=source+.21*(road.l+road.r)+.30*(crash.l+crash.r)
   if(++this.idx===len)this.idx=0
   const centre=source*this.proximity+wall+roof+lot+(this.notes.length?this.bell():0)
   const side=wall*this.wallPan*.69+tail*source+.13*roof-.19*lot
   const l=centre+road.l-side+crash.l,r=centre+road.r+side+crash.r
   // A bounded soft knee gives the pop headroom even on a mono phone.
   // Remove the DC component of the asymmetric cylinder pulses after
   // waveshaping. A 16 Hz corner retains the fundamental at idle.
   const a=l/(.819+Math.abs(l)),b=r/(.819+Math.abs(r))
   this.dcL+=this.dcLag*(a-this.dcL)
   this.dcR+=this.dcLag*(b-this.dcR)
   L[i]=a-this.dcL
   if(R)R[i]=b-this.dcR
  }
 }
}
if(typeof registerProcessor==='function'){
 registerProcessor('snow-motor',class extends AudioWorkletProcessor{
  constructor(options){
   super()
   this.unit=new Motor(sampleRate,options?.processorOptions?.samples)
   this.sent=false
   this.port.onmessage=e=>{
    if(e.data.samples)this.unit.bank=e.data.samples
    else this.unit.set(e.data)
   }
  }
  process(_,out){
   this.unit.write(out[0][0],out[0][1])
   if(!this.sent){this.sent=true;this.port.postMessage('ready')}
   return true
  }
 })
}

let bankPromise,loaded
export function preloadMotor(){
 if(!bankPromise)bankPromise=fetch(new URL('./art/vinter.pcm',import.meta.url))
  .then(r=>r.ok?r.arrayBuffer():null)
  .then(buf=>loaded=readBank(buf))
  .catch(()=>null)
 return bankPromise
}
// The media player starts on the actual tap. It keeps playing if an embedded
// browser cannot run Web Audio. Switch only after its audio clock advances.
export function createMotor(report=()=>{}){
 let ctx,master,primary,queued,next=0,timer,live=false,paused=false,latest,started=false
 let wakeTime=0,lastHeard=0,clock=0,usingMedia=false,failed=false,attempt=0
 const media=document.getElementById('backupEngine')
 const mediaOK=!!media?.play
 let mediaLoop='motor',pendingStart=false
 const scheduled=new Set()
 // Never stall the graph waiting for an optional texture download.
 if(!loaded&&typeof fetch==='function')preloadMotor().then(samples=>{
  if(!samples)return
  if(queued)queued.bank=samples
  if(primary)primary.port.postMessage({samples})
 })
 function prime(){
  const initial={...latest,ignition:pendingStart,resume:true}
  pendingStart=false
  if(primary)primary.port.postMessage(initial)
  if(queued)queued.set(initial)
 }
 const audible=()=>live&&!paused
 function stopMedia(){
  if(!usingMedia)return
  usingMedia=false
  media.pause()
 }
 function status(){
  if(!audible())return
  const working=ctx&&ctx.state==='running'&&ctx.currentTime>clock+.025&&started
  // A looping HTMLAudioElement can briefly report HAVE_METADATA at
  // its loop boundary. Only show retry after sustained loss of playback.
  const now=performance.now()
  if(working)stopMedia()
  if(working||(mediaOK&&usingMedia&&!media.paused&&media.readyState>=2)){
   lastHeard=now
   report('playing')
  }else if(now-Math.max(wakeTime,lastHeard)>850)report('blocked')
 }
 function makeQueue(){
  if(!ctx||queued)return
  if(primary){primary.disconnect();primary=null}
  queued=new Motor(ctx.sampleRate,loaded)
  prime()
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
      source.buffer=b;source.connect(master)
      scheduled.add(source)
      source.onended=()=>scheduled.delete(source)
      source.start(next)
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
    // The import map does not reach the audio thread, so take the version along.
    await ctx.audioWorklet.addModule(new URL('./motor.js'+new URL(import.meta.url).search,import.meta.url))
    if(queued)return
    const node=new AudioWorkletNode(ctx,'snow-motor',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{samples:loaded}})
    primary=node
    node.port.onmessage=()=>{if(primary===node){started=true;status()}}
    node.onprocessorerror=()=>{started=false;makeQueue()}
    prime()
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
    presence.type='peaking';presence.frequency.value=407;presence.Q.value=.75;presence.gain.value=1.45
    master.connect(presence);presence.connect(ctx.destination)
    startGraph().catch(()=>{failed=true})
   }catch{failed=true;ctx=null}
  }
  if(mediaOK&&(!started||failed||ctx?.state!=='running')){
   usingMedia=true
   try{
    const loop=latest?loopFor(latest.model,latest.trim):mediaLoop
    if(loop!==mediaLoop){
     media.src=new URL('./art/'+loop+'.wav',import.meta.url).href
     mediaLoop=loop
    }
    media.loop=true;media.preservesPitch=false
    media.playbackRate=.68
    try{media.volume=failed?.84:.19}catch{}
    const ticket=++attempt
    media.play()?.catch(()=>{if(ticket===attempt)status()})
   }catch{usingMedia=false}
  }
  if(ctx&&!failed){
   clock=ctx.currentTime
   try{
    ctx.resume().catch(()=>{})
    master.gain.cancelScheduledValues(clock)
    master.gain.setTargetAtTime(.955,clock,.013)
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
   // Flush buffered PCM while fading out. Do not replay old wheel or
   // ignition events when resuming, or on entering with another model.
   for(const source of scheduled)source.stop?.(ctx.currentTime+.043)
   scheduled.clear();next=0
   const which=attempt
   setTimeout(()=>{if(which===attempt&&!audible())ctx.suspend().catch(()=>{})},55)
  }catch{}
 }
 return {
  set(d){
   latest={...d,pop:0,impact:0,chime:0,crash:null,ignition:false}
   if(d.ignition)pendingStart=true
   if(!audible())return
   if(primary||queued){
    if(primary)primary.port.postMessage(d)
    if(queued)queued.set(d)
    pendingStart=false
   }
   if(usingMedia)try{
    media.playbackRate=Math.max(.5,Math.min(3.6,d.rpm/loopSpeed))
    if(failed||performance.now()-wakeTime>520)media.volume=.56+.37*d.throttle
   }catch{}
  },
  active(on){
   live=on;paused=false
   if(on){
    if(primary||queued)prime()
    wake(true)
   }else{pendingStart=false;hush()}
  },
  pause(){paused=true;hush()},
  unlock(){if(!live)return;let was=paused;paused=false;if(was&&(primary||queued))prime();wake(was)}
 }
}
