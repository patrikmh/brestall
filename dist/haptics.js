// Tactile feedback runs once per displayed frame, outside the 120 Hz physics
// loop. Keep every command short even if the page stops receiving frames.
const strength=[0,.45,.74,1]
const sat=x=>Math.min(1,Math.max(0,x))

function dual(a){
 if(typeof a?.playEffect!=='function')return false
 try{
  return typeof a.canPlayEffectType==='function'
   ?a.canPlayEffectType('dual-rumble')
   :a.effects?.includes?.('dual-rumble')??(!a.type||a.type==='dual-rumble')
 }catch{return false}
}
function findMotor(pad){
 if(!pad||pad.connected===false)return null
 try{
  const a=pad.vibrationActuator
  if(dual(a)||typeof a?.pulse==='function')return a
  const other=pad.hapticActuators?.[0]
  if(dual(other)||typeof other?.pulse==='function')return other
 }catch{}
 return null
}

export class DriveFeedback {
 constructor({nav=globalThis.navigator,mobile=false}={}){
  this.nav=nav
  this.mobile=mobile
  this.phone=mobile&&typeof nav?.vibrate==='function'
  this.level=2
  this.output=null
  this.padIndex=null
  this.epoch=0
  this.failed=false
  this.stop()
  this.device(null)
 }
 device(pad,preferPhone=false){
  const actuator=findMotor(pad)
  const index=pad?.index??null
  const output=actuator&&!(preferPhone&&this.phone)?'pad':this.phone?'phone':null
  if(output!==this.output||index!==this.padIndex||pad?.id!==this.padId){
   this.stop()
   this.failed=false
   this.padIndex=index
   this.padId=pad?.id
   this.output=output
  }
  // Some browsers supply a fresh snapshot and actuator on each poll.
  this.motor=output==='pad'?actuator:null
 }
 get status(){
  if(!this.output){
   if(this.padIndex!==null)return 'Handkontrollen saknar vibrationsstöd här.'
   return this.mobile?'Webbläsaren kan inte vibrera telefonen. Prova en handkontroll.':'Anslut en handkontroll och tryck på en knapp.'
  }
  if(!this.level)return 'Vibrationer avstängda'
  if(this.failed)return 'Vibrationen nekades. Prova igen.'
  return this.output==='pad'?'Handkontroll':'Telefon'
 }
 setLevel(level){
  if(!Number.isInteger(level)||level<0||level>3)return
  this.stop()
  this.failed=false
  this.level=level
 }
 stop(){
  ++this.epoch
  if(this.running)try{
   const a=this.motor
   if(this.output==='phone')this.nav.vibrate(0)
   else if(a){
    const result=a.reset?a.reset():dual(a)?a.playEffect('dual-rumble',{duration:0,weakMagnitude:0,strongMagnitude:0}):a.pulse(0,0)
    result?.catch?.(()=>{})
   }
  }catch{}
  this.running=false
  this.end=this.next=this.bumpAt=this.tyreAt=0
  this.skid=this.spinning=this.bank=this.hand=false
  this.gear=null
 }
 test(now=performance.now()){
  this.stop()
  this.failed=false
  this.play(now,.68,.78,164)
 }
 play(now,low,high,duration){
  const gain=strength[this.level]
  if(!this.output||!gain||this.failed)return
  const token=++this.epoch
  const reject=()=>{if(token===this.epoch){this.failed=true;this.running=false}}
  const strongMagnitude=sat(low*gain),weakMagnitude=sat(high*gain)
  this.running=true
  try{
   if(this.output==='phone'){
    // Vibration API has no amplitude control. Use pulse length instead.
    const ms=Math.round(7+Math.max(strongMagnitude,weakMagnitude)*duration*.53)
    this.end=now+ms
    if(this.nav.vibrate(ms)===false)reject()
   }else{
    this.end=now+duration
    const a=this.motor
    const result=dual(a)
     ?a.playEffect('dual-rumble',{startDelay:0,duration,strongMagnitude,weakMagnitude})
     :a.pulse(Math.max(strongMagnitude,weakMagnitude),duration)
    result?.then?.(v=>{if(v===false)reject()},reject)
   }
  }catch{reject()}
 }
 update(now,chassis,speed,heavy,plough,impact,pop,hand,reverse,brake=false){
  if(!this.output||!this.level||this.failed)return
  if(now>=this.end)this.running=false
  const phone=this.output==='phone'
  const moving=sat((speed-.65)/6)
  const gear=reverse?-1:chassis.gear
  const changed=this.gear!==null&&this.gear!==gear
  // Excess driven tread speed can be large even with the car at rest. A
  // sideways slide can continue after that excess speed has disappeared.
  const driven=(!hand||chassis.fwd)&&!brake&&!reverse&&!changed&&!(chassis.shift>0)
  const spinning=driven&&chassis.spin>(this.spinning ? .9 : 2.1)
  const spin=sat((chassis.spin-.9)/8.5)
  const slip=sat((chassis.slide-.08)*1.3)*moving
  const snow=sat(heavy*1.35+.37*plough)*moving
  // Separate release and recovery thresholds avoid chatter near peak grip.
  const skid=slip>(this.skid ? .13 : .32),bank=snow>(this.bank ? .21 : .44)
  let low=0,high=0,ms=0
  if(impact>.75&&now>=this.bumpAt){
   const force=sat(impact/9)
   low=.34+.66*force;high=.28+.47*force;ms=74+Math.round(115*force)
   this.bumpAt=now+230
  }else if(pop){
   low=.58*pop;high=.92*pop;ms=72
  }else if(bank&&!this.bank){
   low=.48+.43*snow;high=.33;ms=127
  }else if(hand&&!this.hand&&speed>1.3){
   low=.44;high=.38;ms=69
  }else if(changed&&speed>2){
   low=.42;high=.09;ms=59
  }else if(now>=this.tyreAt&&spinning&&!this.spinning){
   low=.16+.18*spin;high=.79+.21*spin;ms=76
  }else if(now>=this.tyreAt&&this.spinning&&!spinning&&driven&&speed>1.6){
   low=.63;high=.18;ms=68
  }else if(now>=this.tyreAt&&!spinning&&!this.spinning&&skid!==this.skid){
   if(skid){low=.12;high=.61;ms=64}
   else if(speed>1.6&&driven&&!this.hand){low=.46;high=.15;ms=58}
  }
  this.skid=skid;this.gear=gear;this.hand=hand;this.bank=bank
  this.spinning=spinning
  if(ms){
   // Contact and drivetrain events always take priority over tyre chatter.
   this.tyreAt=now+Math.max(ms,phone?145:83)
   this.next=now+ms+(phone?136:18)
   this.play(now,low,high,ms)
  }else if(now>=this.next&&spinning){
   // A train of separated fast-motor pulses, tightening with wheelspin.
   // Phone and single-motor devices also convey it through pulse spacing.
   this.next=now+(phone?260-115*spin:149-69*spin)
   this.play(now,.10+.23*spin+.56*snow,.62+.38*spin,phone?87:52)
  }else if(now>=this.next&&(skid||snow>.18)){
   // The heavy motor carries snow load, the fast motor carries tyre slip.
   // Isolated ticks on the phone leave room for the next physical event.
   const load=Math.max(slip,snow)
   this.next=now+(phone?374-159*load:155-68*load)
   this.play(now,.09*slip+.56*snow,.53*slip+.13*snow,phone?63:74)
  }
 }
}
