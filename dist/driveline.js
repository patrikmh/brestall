import {specification,charged,DIESEL} from './specifications.js'
// Run on the physics clock. The turbo drives the torque curve, dial and induction
// sound together. A lift is measured at the pedal, independent of actuator lag,
// wheel slip, automatic changes of gear and the display refresh rate.
const sat = x => Math.max(0,Math.min(1,x))
const boostLimit = [0,.78,1.36]
const epsilon = 1e-6
// [full boost rpm for a conversion, turbine response in 1/s]. A factory
// installation reaches full boost by the engine's rated torque plateau.
// Conversions are game builds. The larger Busbygge turbine wakes later.
const spoolTune={
 B18A:[3470,8.4],B20A:[3210,8.8],B230F:[3000,9.3],B230FB:[3090,9.4],
 B230FT:[0,9.5],B5254F:[2900,10.2],B5234T:[0,12.5],
 M50B25TU:[3060,10.5],N9A:[2960,9.2],B200E:[3300,8.7],'M102.962':[3160,9],
 C30SE:[2790,11.1],'20E':[3300,8.6],PRC:[2860,9.7],B6304FS:[2730,10.7]
}
// How far the throttle opens for a pedal position. The first few percent of the
// travel open it to where the engine carries the car at the speed it already
// has. Everything above that is pull, so the pedal has no dead travel at any
// speed, and it still reaches full throttle at the end.
export function opening(pedal,cruise=0){
 if(pedal<=0)return 0
 const take=sat(pedal/.05),floor=.97*cruise*take*take*(3-2*take)
 return floor+(1-floor)*Math.min(1,pedal)
}
export class Driveline {
 constructor(model=745){this.reset(model)}
 reset(model=this.model){
  this.model=model
  const {engine}=specification(model,1)
  this.electric=!!engine.electric
  const stock=specification(model).engine
  const turbo=spoolTune[engine.code],build=spoolTune[stock.code]
  this.boostRPM=engine.boosted?engine.at:turbo?.[0]??0
  this.turbineRate=turbo?.[1]??0
  this.buildRPM=build?build[0]+680:0
  this.buildRate=build?build[1]*.8:0
  this.shaft=this.spool=0
  this.pressure=this.electric?0:-.48
  this.cooldown=0
  this.cancel()
 }
 cancel(){
  this.crossing=0
  this.down=false
  this.hot=0
  this.lift=-1
  this.pop=0
 }
 step(dt,gas,blocked,rpm,pedal,trim,partialTrigger=false){
  if(this.electric)return 0
  const demand=charged(trim)?sat((rpm-1350)/((trim===1?this.boostRPM:this.buildRPM)-1350))*pedal:0
  // The turbine keeps spinning when the pedal comes up. The pressure behind it
  // is let out at once and is back as soon as the throttle opens again.
  this.shaft+=(demand-this.shaft)*(1-Math.exp(-dt*(demand>this.shaft?(trim===1?this.turbineRate:this.buildRate):1.5)))
  this.spool+=(Math.min(demand,this.shaft)-this.spool)*(1-Math.exp(-dt*28))
  const target=(boostLimit[trim]??0)*this.spool-.48*(1-pedal)
  this.pressure+=(target-this.pressure)*(1-Math.exp(-dt*20))
  this.cooldown=Math.max(0,this.cooldown-dt)
  // A fast trigger release or squeeze still passes through intermediate
  // positions. Keep the existing timing window, requiring both endpoints.
  this.crossing=partialTrigger?this.crossing+dt:0
  if(!blocked&&partialTrigger&&this.crossing<=.067){
   if(this.lift>=0)this.lift+=dt
   return this.spool
  }
  if(blocked||partialTrigger){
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
   // A diesel has nothing left to burn in the exhaust.
   this.hot=trim!==DIESEL&&rpm>=3800&&pedal>=.88?Math.min(1,this.hot+dt):0
  }else{
   if(this.down)this.lift=this.hot+epsilon>=.35&&rpm>=3800&&this.cooldown===0?0:-1
   if(this.lift>=0){
    this.lift+=dt
    if(this.lift>.32+epsilon)this.lift=-1
   }
   this.hot=0
  }
  this.down=gas
  return this.spool
 }
 takePop(){
  const v=this.pop
  this.pop=0
  return v
 }
}
