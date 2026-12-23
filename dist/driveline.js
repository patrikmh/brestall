// Run on the physics clock. The turbo drives the torque curve, dial and induction
// sound together. A lift is measured at the pedal, independent of actuator lag,
// wheel slip, automatic changes of gear and the display refresh rate.
const sat = x => Math.max(0,Math.min(1,x))
const boostLimit = [0,.78,1.36]
const epsilon = 1e-6
export class Driveline {
 constructor(){this.reset()}
 reset(){
  this.spool=0
  this.pressure=-.48
  this.cooldown=0
  this.cancel()
 }
 cancel(){
  this.down=false
  this.hot=0
  this.lift=-1
  this.pop=0
 }
 step(dt,gas,blocked,rpm,pedal,trim){
  const demand=trim?sat((rpm-1350)/2340)*pedal:0
  this.spool+=(demand-this.spool)*(1-Math.exp(-dt*(demand>this.spool?(trim===1?6.6:5):12)))
  const target=boostLimit[trim]*this.spool-.48*(1-pedal)
  this.pressure+=(target-this.pressure)*(1-Math.exp(-dt*20))
  this.cooldown=Math.max(0,this.cooldown-dt)
  if(blocked){
   this.hot=0;this.lift=-1
  }else if(gas){
   if(!this.down&&this.lift>=0){
    // Re-open inside 120-320 ms, while the exhaust is still hot.
    if(this.lift+epsilon>=.12&&this.lift<=.32+epsilon&&!this.cooldown){
     this.pop=(.78+.12*trim)*(1-.24*sat(Math.abs(this.lift-.21)/.11))
     this.cooldown=.85
    }
    this.lift=-1
   }
   this.hot=rpm>=3800&&pedal>=.88?Math.min(1,this.hot+dt):0
  }else{
   if(this.down)this.lift=this.hot+epsilon>=.35&&rpm>=3800&&this.cooldown===0?0:-1
   if(this.lift>=0){
    this.lift+=dt
    if(this.lift>.32+epsilon)this.lift=-1
   }
   this.hot=0
  }
  this.down=gas
  return trim===2?1.47+.47*this.spool:trim===1?1.16+.26*this.spool:1
 }
 takePop(){
  const v=this.pop
  this.pop=0
  return v
 }
}
