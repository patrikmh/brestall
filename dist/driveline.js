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
 B18A:[3400,7.8],B20A:[2820,9.7],B230F:[2870,10.6],B230FB:[3040,10],
 B230FT:[0,9.5],B5254F:[2900,10.2],B5234T:[0,12.5],
 M50B25TU:[3270,10.8],N9C:[2690,11.3],B200E:[3200,9.2],'M102.962':[3150,8.4],
 C30SE:[2720,11.5],'20E':[3360,8.2],PRC:[2470,11.2],B6304FS:[2750,9.9]
}
// Effective pedal linkage, by car and tune. A negative value gives more
// travel for fine control, a positive value a livelier mid-stroke.
// Standard / Turbo / Busbygge / Diesel. Electric torque has its own map.
const linkage={
 544:[-.18,.02,.27],144:[-.16,.06,.24],145:[-.21,.02,.18],
 244:[-.05,.12,.32,-.24],245:[-.12,.06,.27,-.28],
 744:[.04,.30,.41],745:[-.08,.21,.37],
 940:[-.05,.25,.40],945:[-.13,.17,.35],
 850:[.04,.19,.28],855:[-.04,.14,.24],
 1036:[.16,.23,.39],1089:[.04,.13,.26],360:[.06,.22,.38],
 1201:[-.20,-.03,.15],1300:[.10,.19,.31],1079:[.18,.29,.43],
 1083:[-.23,-.04,.13],960:[-.25,-.06,.16]
}
// How far the throttle opens for a pedal position. The first few percent of the
// travel open it to where the engine carries the car at the speed it already
// has. Everything above that is pull, so the pedal has no dead travel at any
// speed, and it still reaches full throttle at the end.
export function opening(pedal,cruise=0,model,trim=0){
 if(pedal<=0)return 0
 const take=sat(pedal/.05),floor=.97*cruise*take*take*(3-2*take)
 const p=sat(pedal),bias=linkage[model]?.[trim]??0
 // Same take-up, zero and full throttle. Keep fine metering at both
 // ends. The largest adjustment, on the Ascona build, is 10.75 points.
 const travel=p+4*bias*p*p*(1-p)*(1-p)
 return floor+(1-floor)*travel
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
  this.buildRPM=build?build[0]+800:0
  this.buildRate=build?build[1]*.76:0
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
  // The larger turbine needs exhaust flow before it starts to spool.
  const onset=trim===2?1900:1350
  const flow=charged(trim,this.model)?sat((rpm-onset)/((trim===1?this.boostRPM:this.buildRPM)-onset)):0
  const demand=flow*pedal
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
