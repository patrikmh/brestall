// The same stereo renderer runs in AudioWorklet, in the queued fallback
// and in the deterministic PCM tests. The recordings come one file at a time,
// and until then everything is worked out from noise and pulses.
import {Band,clip} from './redblock.js?v=42'
// Worklets have no document import map. Keep these URLs and their
// nested imports in sync with the pinned URLs in index.html.
import {Engine} from './engine.js?v=67'
import {engines,tapeOf} from './voices.js?v=67'
import {specification,charged} from './specifications.js?v=67'
import {Road} from './road-audio.js?v=72'
import {Crash} from './crash-audio.js?v=71'
import {Around} from './around.js?v=72'
import {Shots,Texture} from './sampler.js?v=42'

const defaults={
 session:0,model:745,trim:0,rpm:850,throttle:0,boost:0,gear:1,hand:false,brake:false,
 regen:0,speed:0,spin:0,slide:0,slip:0,spinRate:0,grip:.5,plough:0,heave:0,ridgeL:0,ridgeR:0,
 impact:0,pop:0,chime:0,ignition:false,flash:0,high:false,air:null,wall:0,wallDelay:.08,wallPan:0,roof:0,storm:0,camera:1,inside:0,hurt:0
}
// What a browser without Web Audio plays instead, and what everyone hears until
// the first samples are ready. One short loop for each kind of engine, rendered
// at a fixed speed by native/audio.mjs and played faster and slower.
export const loopSpeed=1620
export function loopFor(model,trim=0){
 const {kind}=engines[specification(model,trim).engine.code]
 if(kind==='electric')return null
 return kind==='oil'?'diesel':kind==='white'?'femman':trim===0&&kind==='rods'?'stotstang':['motor','turbo','busbygge'][trim]
}
// Short bell notes for the challenges, as delay, pitch, strength and decay:
// start, point, end without a medal, bronze, silver, gold and a new badge.
const chimes=[
 [[0,784,.11,16]],[[0,1175,.19,9],[.07,1568,.15,8]],[[0,440,.15,8],[.13,349,.15,6]],
 [[0,587,.17,8],[.11,880,.19,5]],[[0,587,.17,8],[.1,740,.18,7],[.2,1109,.2,4.5]],[[0,587,.17,8],[.09,740,.18,8],[.18,880,.19,7],[.3,1175,.24,3.2]],
 [[0,196,.2,30],[.04,1047,.16,9],[.12,1319,.17,8],[.2,1568,.19,7],[.32,2093,.2,4]]
]
// The notes are played on a vibraphone, which was recorded at this pitch.
const struck=1058.3
// How strong the mix is where it is held back the most.
const makeup=1.5
// And how high it may reach, with room for the filter after it.
const peak=.9,bend=4/(27*peak*peak)
// An old PV may be louder than a 940, but not so much that he reaches for the
// volume. In decibels.
const loud=(model,trim)=>trim===3?-2:model===544?-1.5:model<200?-2.5:model===850||model===855?-1.5:0
export class Motor{
 // banks: the files that have arrived, see give().
 constructor(rate,banks=[]){
  this.rate=rate
  this.controls={...defaults};this.voice=1
  this.engine=new Engine(rate)
  this.road=new Road(rate)
  this.crash=new Crash(rate)
  this.shots=new Shots(rate)
  this.around=new Around(rate)
  this.winter=this.wreck=this.cabin=null;this.sowing=0
  // In the driver's seat the doors and the glass keep out the top.
  this.cabinGain=1;this.indoors=this.farL=this.farR=this.dimL=this.dimR=0;this.pane=1-Math.exp(-2*Math.PI*1150/rate)
  this.road.update(defaults,defaults,true)
  this.fitCabin(defaults)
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
  this.held=0
  this.grab=1-Math.exp(-700/rate);this.ease=1-Math.exp(-7/rate)
  for(const b of banks)this.give(b)
 }
 // Estimate two broad air modes and a first reflection, only for the
 // driver. Wheelbase and track width come from the simulated car. The
 // estate shares a longer air volume with the cargo compartment.
 fitCabin(s){
  const estate=[145,245,745,855,945].includes(s.model)
  const hatch=[360,1089,2026].includes(s.model)
  this.roomBase=s.wheelbase;this.roomTrack=s.trackWidth
  const length=(s.wheelbase||2.67)*(estate?1.13:hatch?1.01:.87)
  const width=(s.trackWidth||1.46)*.97
  this.longMode=new Band(337/(2*length),1.85,this.rate)
  this.crossMode=new Band(337/(2*width),1.45,this.rate)
  this.rearDelay=Math.round(2*length/337*this.rate)
  this.spaceGain=estate?.27:hatch?.21:.14
  this.reflected=0
  const profile=this.engine.voice.soundProfile
  this.cabinGain=profile?.cabin??1
  this.pane=1-Math.exp(-2*Math.PI*(profile?.cutoff??1150)/this.rate)
  this.farL=this.farR=this.dimL=this.dimR=0
 }
 give(bank){
  if(!bank)return
  if(bank.kind==='engine'){this.engine.banks[bank.name]=bank;if(tapeOf(this.engine.model,this.engine.trim)===bank.name)this.engine.use()}
  else if(bank.kind==='around')this.around.use(bank)
  else if(bank.kind==='wreck'){this.wreck=bank;this.crash.more(bank);this.road.more(bank);this.cabin=['cabin','cabin'].map((k,i)=>new Texture(bank,k,this.rate,.5*i))}
  else{this.winter=bank;this.road.use(bank);this.crash.use(bank,this.shots);this.engine.whistle=new Texture(bank,'turbo',this.rate)}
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
  const s={...prev,impact:0,pop:0,chime:0,ignition:false,resume:false,crash:null,alarm:0,siren:0,pack:null,calls:null,...data}
  // The game may lose count for a moment. Then the last number goes on.
  for(const k in s)if(s[k]!==s[k])s[k]=prev[k]
  s.electric=!!specification(s.model,s.trim).engine.electric
  if(s.electric){
   s.pop=0
   if(s.hand){s.hand=false;s.brake=true}
  }
  if(!s.electric||s.model!==prev.model||s.trim!==prev.trim)s.regen=s.electric?data.regen??0:0
  if(!s.electric||!s.trim)s.frontDrive=s.frontRPM=s.frontRecovery=0
  else if(s.model!==prev.model||s.trim!==prev.trim){
   s.frontDrive=data.frontDrive??0;s.frontRPM=data.frontRPM??0;s.frontRecovery=data.frontRecovery??0
  }
  // Do not carry transient contact or body data from a previous car.
  if(s.model!==prev.model||s.trim!==prev.trim||s.session!==prev.session){
   for(const k of ['wheelbase','trackWidth','drivePower','regenPower','driveUtil','shiftLeft','jab'])s[k]=data[k]
  }
  this.crash.turn++
  if(s.crash)for(const [kind,force,pan] of s.crash)this.crash.add(kind,force,pan)
  this.crash.alarm=s.alarm;this.crash.siren=s.siren
  if(s.pack||this.crash.pack)this.crash.field(s.pack)
  if(s.calls)for(const [name,gain,pan,dull] of s.calls)this.shots.play(this.around.bank?.shots[name]?this.around.bank:this.winter,name,gain,{pan,dull})
  if(s.chime>0){
   const notes=chimes[s.chime-1]??[],real=this.winter
   this.notes=notes.map(([wait,hz,gain,fade])=>({t:-wait,hz,gain:real?gain*.55:gain,fade}))
   if(real)for(const [wait,hz,gain,fade] of notes)this.shots.play(real,'note',gain*4.6,{pitch:hz/struck,wait,fade:Math.max(2.9,fade*.55),spread:0})
  }
  const changed=s.session!==prev.session||s.trim!==prev.trim||s.model!==prev.model
  if(changed){
   this.echo.fill(0);this.bang=0;this.popTime=1;this.crash.list.length=0;this.shots.clear()
   this.wall=s.wall;this.roof=s.roof;this.wallDelay=s.wallDelay*this.rate
  }
  // A paused or muted interval is not a pedal edge or a gear change.
  const before=data.resume?s:prev
  this.voice=this.winter?10**(loud(s.model,s.trim)/20):1
  this.engine.update(s,before,changed)
  if(changed||this.roomBase!==s.wheelbase||this.roomTrack!==s.trackWidth)this.fitCabin(s)
  this.road.update(s,before,changed)
  if(s.pop>0){this.bang=Math.min(1.1,s.pop);this.popTime=0}
  if(this.winter)this.mechanics(s);this.forget()
  this.controls=s
 }
 // Everything in the car that clicks, thuds and hisses, as it happens.
 mechanics(s){
  const {engine,road,shots,winter}=this,news=road.news,play=(name,gain,more)=>shots.play(winter,name,gain,more)
  if(news.pull)play('pull',.44)
  if(news.drop)play('drop',.42)
  // An automatic changes by itself with a soft nudge. The lever is only heard
  // where there is one to move.
  if(news.gear)news.gear>.7||specification(s.model,s.trim).manual?play('gear',1.15*news.gear,{dull:.15}):play('bump',.46,{dull:.3,pitch:.9})
  if(news.press)play('soft',.27,{dull:.5,pitch:1.4})
  if(news.tick)play('tick',.24,{spread:.01})
  if(news.tock)play('tock',.20,{spread:.01})
  if(news.click)play('switch',.22)
  if(news.bump)play('bump',.35+.75*news.bump,{pitch:1.05-.15*news.bump})
  if(news.bank)play('bank',.30+.85*news.bank,{pan:.45*Math.sign(road.right.previous-road.left.previous),pitch:1.08-.2*news.bank})
  if(!s.electric&&s.trim===2){
   if(engine.blew){play('flutter',.62*engine.blew,{pitch:1.05});play('dump',.34*engine.blew,{take:0,pitch:1.1})}
   // The driveline owns afterfire. Crossing a pedal threshold alone
   // must never add a recorded bang with no exhaust event.
   if(s.pop>0)play('bangs',.19*s.pop,{dull:.25,pitch:1.1,wait:.05})
  }else if(engine.blew)play('dump',.62*engine.blew*engine.voice.turbo.release,{take:1,pitch:engine.voice.turbo.hz/935})
  if(s.pop>0)play('bang',(s.trim===2?1.05:s.trim===1?.85:.62)*Math.min(1.1,s.pop),{pitch:s.trim===2?.92:1.04})
 }
 // All of it is news only once, also when there was nothing to play it with.
 forget(){const {engine,road}=this;for(const k in road.news)road.news[k]=0;engine.blew=engine.lifted=0}
 // Lumps of snow that the tyres throw into the wheel arches.
 sow(){
  for(const [t,side] of [[this.road.left,-1],[this.road.right,1]]){
   const k=t.lumps??0;if(k<.02||Math.abs(this.shots.rand())>k*6*.005)continue
   const size=Math.abs(this.shots.rand())
   this.shots.play(this.winter,size>.86?'spray':'clod',(.05+.30*size*size)*(.5+.7*k),{pan:.7*side,dull:.30,pitch:1.15-.3*size,spread:.14})
  }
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
  return (this.winter?.5:1)*this.bang*(kick*.78+shell+.54*snap+(.16+.11*trim)*n*(edge+slap))*(1-Math.exp(-t*5300))
 }
 write(L,R){
  const s=this.controls,{road,engine,shots,around}=this,every=Math.round(this.rate*.005)
  const echo=this.echo,len=echo.length
  const delay=Math.max(2,Math.min(len-2,s.wallDelay*this.rate))
  const gain=s.camera===0?1.13:s.camera===2?.79:1
  // The PV outlet is closer to the centre line on the left.
  const tail=s.model===544?-.03:s.model<500?-.047:.047
  for(let i=0;i<L.length;i++){
   const n=this.rand(),v=this.rand()
   const motor=engine.step(s,n,v)*this.voice
   road.step(s,this.rand(),this.rand(),this.rand(),this.rand())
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
   if(this.winter&&--this.sowing<=0){this.sowing=every;this.sow()}
   if(shots.busy)shots.step();else shots.l=shots.r=0
   if(around.bank)around.step(s.air)
   const source=motor+bang
   echo[this.idx]=source+.21*(road.l+road.r)+.30*(crash.l+crash.r)+.24*(shots.l+shots.r)
   if(++this.idx===len)this.idx=0
   const centre=source*this.proximity+wall+roof+lot+(this.notes.length?this.bell():0)
   const side=wall*this.wallPan*.69+tail*source+.13*roof-.19*lot
   let l=centre+road.l-side+crash.l+shots.l+around.l,r=centre+road.r+side+crash.r+shots.r+around.r
   this.indoors+=this.sceneLag*((s.inside?1:0)-this.indoors)
   if(this.indoors>.001){
    const q=this.indoors,p=this.pane
    this.farL+=p*(l-this.farL);this.farR+=p*(r-this.farR);this.dimL+=p*(this.farL-this.dimL);this.dimR+=p*(this.farR-this.dimR)
    // What is left of the top, and the deep end that a closed box brings out.
    l+=q*(this.cabinGain*(.34*l+1.02*this.dimL)-l);r+=q*(this.cabinGain*(.34*r+1.02*this.dimR)-r)
    let rear=this.idx-1-this.rearDelay
    if(rear<0)rear+=len
    this.reflected+=p*(echo[rear]-this.reflected)
    const room=q*this.cabinGain*this.spaceGain
    const frontBack=this.longMode.step(source+.33*this.reflected)
    const across=this.crossMode.step((this.dimL-this.dimR)*.5)
    const body=room*(frontBack+.48*this.reflected)
    l+=body+room*across;r+=body-room*across
    if(this.cabin){const g=q*(.085+.05*Math.min(1,s.speed/18));l+=g*this.cabin[0].step(1);r+=g*this.cabin[1].step(1.01)}
   }
   // The cylinder pulses are not the same up and down. Take the constant part
   // away with a corner at 16 Hz, which leaves the fundamental at idle.
   this.dcL+=this.dcLag*(l-this.dcL);l-=this.dcL
   this.dcR+=this.dcLag*(r-this.dcR);r-=this.dcR
   // The mix is turned down by its own strength, both sides alike. That keeps
   // quiet things audible and makes room for a crash without breaking up the
   // engine. Only what is left over the top is rounded off.
   const top=Math.max(Math.abs(l),Math.abs(r));this.held+=(top>this.held?this.grab:this.ease)*(top-this.held)
   const down=makeup/(1.15+this.held),a=l*down,b=r*down
   L[i]=Math.abs(a)<1.5*peak?a-a*a*a*bend:Math.sign(a)*peak
   if(R)R[i]=Math.abs(b)<1.5*peak?b-b*b*b*bend:Math.sign(b)*peak
  }
  // One bad number would stay in the filters for the rest of the drive.
  if(!Number.isFinite(this.dcL+this.dcR+this.held)){L.fill(0);R?.fill(0);this.mend()}
 }
 mend(){
  const given=[...Object.values(this.engine.banks),this.winter,this.around.bank,this.wreck],s=this.controls
  this.engine=new Engine(this.rate);this.road=new Road(this.rate);this.crash=new Crash(this.rate)
  this.shots.clear();this.echo.fill(0);this.dcL=this.dcR=this.held=this.reflection=this.farL=this.farR=this.dimL=this.dimR=0
  for(const b of given)this.give(b)
  this.engine.update(s,s,true);this.fitCabin(s);this.road.update(s,s,true)
 }
}
if(typeof registerProcessor==='function'){
 registerProcessor('snow-motor',class extends AudioWorkletProcessor{
  constructor(){
   super()
   this.unit=new Motor(sampleRate)
   this.sent=false
   this.port.onmessage=e=>{
    if(e.data.bank)this.unit.give(e.data.bank)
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

// In a thread of its own, for a browser that cannot run it in the audio thread.
// It renders the sections that the page asks for, see makeQueue().
else if(typeof WorkerGlobalScope==='function'&&globalThis instanceof WorkerGlobalScope&&globalThis.name==='motor'){
 let unit
 globalThis.onmessage=({data:d})=>{
  if(d.rate)unit=new Motor(d.rate)
  else if(d.bank)unit.give(d.bank)
  else if(d.section){const l=new Float32Array(d.section),r=new Float32Array(d.section);unit.write(l,r);globalThis.postMessage({l,r},[l.buffer,r.buffer])}
  else unit.set(d)
 }
}

// Only the page can fetch and unpack the recordings, see sounds.js.
const sounds=()=>import('./sounds.js')
// Begin with what the car that stands there needs, long before it is started.
export function preloadMotor(model,trim){
 const tape=tapeOf(model,trim)
 return sounds().then(m=>Promise.all([m.fetchSound('winter'),tape&&m.fetchSound(tape)])).catch(()=>null)
}
// HTML audio without Web Audio. Render only the selected vehicle once,
// outside the drive loop. At 1,620 RPM ten full four-stroke cycles fill
// exactly 12,000 samples at this rate. Overlap the seam by another cycle.
export function backupWave(model,trim){
 const rate=16200,count=12000,fade=1200,bytes=count*2
 const motor=new Engine(rate),spec=specification(model,trim)
 const s={model,trim,rpm:loopSpeed,rpmLimit:spec.engine.limit,gear:2,throttle:.65,
  speed:12,boost:charged(trim,model)?.38:0,frontDrive:spec.frontBias??0,frontRPM:spec.awd?loopSpeed:0}
 motor.update(s,s,true)
 let seed=5
 const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)|0)/2147483648
 for(let i=0;i<3600;i++)motor.step(s,rand(),rand())
 const x=Float32Array.from({length:count+fade},()=>motor.step(s,rand(),rand()))
 const wav=new DataView(new ArrayBuffer(44+bytes))
 const tag=(at,s)=>{for(let i=0;i<s.length;i++)wav.setUint8(at+i,s.charCodeAt(i))}
 const number=(at,x)=>wav.setUint32(at,x,true)
 tag(0,'RIFF');number(4,36+bytes);tag(8,'WAVEfmt ');number(16,16)
 number(20,0x10001);number(24,rate);number(28,rate*2);number(32,0x100002)
 tag(36,'data');number(40,bytes)
 for(let i=0;i<count;i++){
  const f=i<fade?.5-.5*Math.cos(Math.PI*i/fade):1
  const y=i<fade?x[i]*f+x[i+count]*(1-f):x[i]
  wav.setInt16(44+i*2,32767*Math.tanh(y*1.6),true)
 }
 return wav.buffer
}
// The media player starts on the actual tap. It keeps playing if an embedded
// browser cannot run Web Audio. Switch only after its audio clock advances.
export function createMotor(report=()=>{}){
 let ctx,master,primary,gate,queued,spare,taking=false,next=0,timer,live=false,paused=false,latest,started=false
 let wakeTime=0,lastHeard=0,clock=0,usingMedia=false,failed=false,attempt=0
 const media=document.getElementById('backupEngine')
 const mediaOK=!!media?.play
 let mediaLoop='motor',pendingStart=false,localURL=null,mediaElectric=false
 const scheduled=new Set()
 // Which files the mixer has got, or is about to get. Nothing waits for them:
 // it plays what it has. One that failed is asked for again with the next car.
 const asked=new Set
 async function supply(name){
  if(!name||asked.has(name)||!primary&&!queued)return
  asked.add(name)
  const bank=await sounds().then(m=>m.takeSound(name)).catch(()=>null)
  if(!bank)asked.delete(name)
  else if(primary&&(!queued||taking))primary.port.postMessage({bank},[bank.data.buffer])
  else queued?.give(bank)
 }
 const stock=()=>Promise.all([supply('winter'),supply(tapeOf(latest?.model??745,latest?.trim??0))]).then(()=>supply('wreck')).then(()=>supply('around'))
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
 // The sound is worked out somewhere else than where the picture is drawn. It
 // takes a third of the time of every frame, which a phone cannot spare.
 function apart(rate){
  const worker=new Worker(new URL('./motor.js'+new URL(import.meta.url).search,import.meta.url),{type:'module',name:'motor'})
  const own={pending:0,set:d=>worker.postMessage(d),give:b=>worker.postMessage({bank:b},[b.data.buffer]),ask(n){own.pending++;worker.postMessage({section:n})},end:()=>worker.terminate()}
  worker.onmessage=({data:{l,r}})=>{own.pending--;if(queued===own&&audible())play(l,r)}
  // Without threads the page has to do it after all.
  worker.onerror=()=>{own.end();if(queued===own){queued=null;makeQueue(false,true)}}
  worker.postMessage({rate})
  return own
 }
 function play(l,r){
  const b=ctx.createBuffer(2,l.length,ctx.sampleRate)
  b.getChannelData(0).set(l);b.getChannelData(1).set(r)
  const source=ctx.createBufferSource()
  source.buffer=b;source.connect(spare)
  scheduled.add(source)
  source.onended=()=>scheduled.delete(source)
  if(next<ctx.currentTime)next=ctx.currentTime+.004
  source.start(next);next+=l.length/ctx.sampleRate
  started=true
 }
 // broken: the audio thread has failed for good. Otherwise it is only late,
 // and gets to take over as soon as it is ready.
 function makeQueue(broken=false,here=false){
  if(!ctx||queued)return
  if(broken&&primary){primary.disconnect();primary=null}
  if(!spare){spare=ctx.createGain();spare.connect(master)}
  spare.gain.cancelScheduledValues(0);spare.gain.value=1
  if(gate)gate.gain.value=0
  try{queued=here||typeof Worker!=='function'?null:apart(ctx.sampleRate)}catch{}
  queued??=new Motor(ctx.sampleRate)
  prime()
  next=0
  asked.clear();stock()
 }
 // The audio thread has come to life while the queue was playing. Hand it the
 // recordings first, and then fade from one to the other.
 function takeOver(node){
  taking=true;asked.clear()
  Promise.race([stock(),new Promise(go=>setTimeout(go,4000))]).catch(()=>{}).then(()=>{
   taking=false
   if(primary!==node||!queued)return
   const now=ctx.currentTime,old=queued;queued=null;old.end?.()
   gate.gain.setTargetAtTime(1,now,.012);spare.gain.setTargetAtTime(0,now,.012)
   for(const source of scheduled)source.stop?.(now+.09)
   scheduled.clear();next=0
  })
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
     if(queued.ask)while(queued.pending<8&&next+queued.pending*n/ctx.sampleRate<ctx.currentTime+.115)queued.ask(n)
     else while(next<ctx.currentTime+.079){const l=new Float32Array(n),r=new Float32Array(n);queued.write(l,r);play(l,r)}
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
    const node=new AudioWorkletNode(ctx,'snow-motor',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]})
    primary=node;gate=ctx.createGain();gate.gain.value=queued?0:1
    node.port.onmessage=()=>{if(primary!==node)return;if(queued)takeOver(node);else{started=true;status()}}
    node.onprocessorerror=()=>{started=false;if(queued){primary=null;node.disconnect()}else makeQueue(true)}
    prime()
    node.connect(gate);gate.connect(master)
    if(!queued){asked.clear();stock()}
    return
   }catch{}
  }
  makeQueue()
 }
 function selectMedia(){
  const model=latest?.model??745,trim=latest?.trim??0
  const loop=loopFor(model,trim)
  // A normal Web Audio unlock can use the small preloaded files. With
  // no audio context, keep the correct motor even on the last fallback.
  const key=failed||!loop?model+'-'+trim:loop
  if(key===mediaLoop)return
  const url=key===loop?null:URL.createObjectURL(new Blob([backupWave(model,trim)],{type:'audio/wav'}))
  media.src=url??new URL('./art/'+loop+'.wav',import.meta.url).href
  if(localURL)URL.revokeObjectURL(localURL)
  localURL=url;mediaLoop=key;mediaElectric=!loop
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
    selectMedia()
    media.loop=true;media.preservesPitch=false
    media.playbackRate=.68
    try{media.volume=mediaElectric?0:(failed?.84:.19)}catch{}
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
   const other=d.model!==latest?.model||d.trim!==latest?.trim
   latest={...d,pop:0,impact:0,chime:0,crash:null,calls:null,ignition:false}
   if(other)stock()
   if(d.ignition)pendingStart=true
   if(!audible())return
   if(primary||queued){
    if(primary)primary.port.postMessage(d)
    if(queued)queued.set(d)
    pendingStart=false
   }
   if(usingMedia)try{
    if(other&&failed){selectMedia();media.play()?.catch(()=>status())}
    media.playbackRate=Math.max(.5,Math.min(3.6,d.rpm/loopSpeed))
    if(mediaElectric)media.volume=clip(d.rpm/500)*(.26+.68*d.throttle)
    else if(failed||performance.now()-wakeTime>520)media.volume=.56+.37*d.throttle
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
