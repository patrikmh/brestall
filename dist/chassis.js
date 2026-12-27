import {specification,crankTorque,charged,converterSlipRPM} from './specifications.js'
import {behaviour,driveSystem} from './suspension.js'
import {compounds,winterBite} from './tyreChoice.js'

// Estimated yaw radii of gyration (m). All forces below are per kg.
const yawRadius={144:1.203,145:1.267,544:1.106,244:1.235,245:1.308,
 1036:1.207,1089:1.191,360:1.074,1201:1.223,1300:1.307,1079:1.124,2026:1.287,1083:1.354,960:1.328,
 744:1.285,745:1.366,940:1.311,945:1.391,850:1.233,855:1.298}
// How hard the engine holds back on a closed throttle. All that has to do with
// springs, tyres, brakes and axles is worked out in suspension.js.
const airArea={1036:.59,1089:.66,360:.78,1201:.65,1300:.65,1079:.87,2026:.56,1083:.91,960:.74}
const coast={1036:1.29,1089:1.33,360:1.15,1201:1.24,1300:1.35,1079:1.39,1083:1.18,960:.91,
 544:1.54,144:1.31,145:1.07,244:1.12,245:.92,744:.98,745:.77,940:1.04,945:.86,850:1.11,855:.97}
// What the ground gives. A footing of 0 is ice and 1 is packed snow at its best.
// Bare, sanded asphalt goes up to 2 and wet, polished ice down to -.5. On the
// former a slide has to be provoked, on the latter it starts by itself.
const friction=foot=>foot<0?.258+.30*foot:.258+.295*foot
// The handbrake turns the car round, faster the less there is to hold it back.
const whirl={turn:7.5,rate:2.3}
const {sin,cos,abs,min,max,sign,atan,atan2,tan,sqrt,exp,PI}=Math
const clip=(v,l=0,h=1)=>max(l,min(h,v))
// How the rear answers the throttle. Kick is the yaw acceleration of a stab at
// the pedal, scrub how much sideways grip a spinning tyre gives away, dig the
// push from snow thrown backwards, side the hold of the snow that piles up
// against the tyres of a sliding car, and hold what keeps a slide from growing on
// its own past from (radians). Swap helps a flick from one side to the other.
const rear={studs:.56,kick:4.6,scrub:.45,dig:.23,side:1.6,from:.47,hold:1.75,swap:3.4,calm:2.2,settle:5,line:4,aim:8}
// How the engine and the gearbox answer the pedal. Spin is how fast the driven
// wheels break loose and rev how fast the needle climbs, both per second. Jab is
// the shove from the flywheel when the pedal goes down in one go, and it is over
// in the time given by fade. Floored tells from which pedal position the box
// drops a gear, and eager for how many seconds it then holds on to a low one.
export const answer={spin:52,rev:24,jab:.17,fade:6.5,floored:[.6,.8],eager:1.5}
// How fast the throttle follows the thumb, down and up.
export const pedalRate=gas=>gas?90:48
function approach(v,target,k,dt){return v+(target-v)*(1-exp(-k*dt))}
// From the kerb-to-kerb circle to the centre line of the car at the rear
// axle. The steering rack and the front wheel houses use the same stop.
const turnRadius=(base,track,{circle,width})=>sqrt(((circle-width)/2)**2-base**2)-track/2
export function frontWellHalfWidth(model,{base,frontTrack,tyre,rolling}){
 const half=frontTrack/2
 const lock=atan2(base,turnRadius(base,frontTrack,specification(model))-half)
 // Sweep the full width and the uncompressed crown of winterTyre. Leave
 // six millimetres between that envelope and the inboard liner.
 const radius=rolling*.3275/.323,t=min(lock,atan2(radius,tyre/2))
 return half-cos(t)*tyre/2-sin(t)*radius-.006
}
export class Chassis{
 constructor(model,spec){
  this.model=model
  this.setTyre('friction')
  const {base,frontTrack,rearTrack}=spec
  this.fwd=!!spec.fwd
  this.inertia=yawRadius[model]**2
  this.dragArea=airArea[model]??(model===544?.87:model<500?.89:this.fwd?.65:.77)+(model%10===5?.04:0)
  this.base=base;this.stockFront=frontTrack;this.stockRear=rearTrack
  this.contacts=[]
  for(const s of [-1,1])for(const front of [true,false]){
   this.contacts.push({front,driven:front===this.fwd,s,x:0,
    arm:0,angle:0,velocity:0,grip:.5,foot:.5,patch:null,edge:0,weight:.25,bank:0,alpha:0})
  }
  this.reset()
 }
 setTyre(id){
  if(!Object.hasOwn(compounds,id))throw new RangeError('Unknown tyre '+id)
  this.tyre=id
  this.compound=compounds[id]
 }
 configure(trim){
  const spec=this.spec=specification(this.model,trim)
  this.frontTrack=spec.frontTrack??this.stockFront
  this.rearTrack=spec.rearTrack??this.stockRear
  this.track=(this.frontTrack+this.rearTrack)/2
  this.awd=!!spec.awd
  this.frontDrive=this.frontRPM=0
  for(const t of this.contacts){
   t.x=t.s*(t.front?this.frontTrack:this.rearTrack)*.5
   t.driven=this.awd||t.front===this.fwd
   t.driveForce=0
  }
  this.trim=trim
  // A tuned car also has more to spin its wheels with.
  this.tuned=charged(trim,this.model)?trim:0
  const {mass,share,rolling,engine,gears,final,steeringRatio,turns}=spec
  this.mass=mass;this.share=share;this.rolling=rolling
  this.engine=engine;this.gears=gears;this.final=final
  this.offset=(share-.5)*this.base
  const tune=this.tune=behaviour(this.model,trim,{mass,share,base:this.base,frontTrack:this.frontTrack,rearTrack:this.rearTrack,yaw:yawRadius[this.model],fwd:this.fwd})
  this.cgHeight=tune.cg
  this.aid=driveSystem(this.model,trim)
  this.tc=this.esc=this.absActive=this.crossLock=this.stability=0
  this.regen=this.drivePower=this.regenPower=0
  for(const t of this.contacts)t.arm=(t.front?1:-1)*this.base*.5-this.offset
  this.steeringRatio=steeringRatio
  this.travel=PI*turns
  // A similar hand speed moves a short steering rack further per tick.
  // Limit the spread for fast slides on the slowest steering boxes.
  this.rackSpeed=clip(3.5/turns,.80,1.35)
  // Load per unit tread width approximates contact length at similar
  // pressure. Longer patches and larger rolling radii build lateral
  // force over more distance. Sidewall compliance is in tune.relax.
  for(const t of this.contacts){
   const width=t.front?spec.width:(spec.rearWidth??spec.width)
   const load=mass*(t.front?share:1-share)
   const patch=(load/width)/(750/.195)
   t.relax=clip(sqrt(.31/(rolling*patch)),.86,1.16)
  }
  this.lock=atan(this.base/turnRadius(this.base,this.frontTrack,spec))
 }
 reset(trim=0){
  this.configure(trim)
  this.wasOpen=false;this.kickTime=0;this.lastSpeed=null;this.roadAccel=0
  this.powerSlip=this.driveUtil=this.settled=this.straight=this.jab=this.eager=this.pressed=this.cruise=this.tossed=this.swung=this.leaned=this.squeeze=0;this.steer=this.omega=this.ax=this.ay=this.surge=this.sway=this.spin=0
  this.roll=this.pitch=this.dRoll=this.dPitch=this.shift=this.lockout=0
  this.curvature=this.roadAngle=0
  this.regenLights=false
  this.gear=1;this.rpm=this.engine.idle
  this.grip=.5;this.slide=0;this.slip=0;this.mu=.4;this.recentSlide=0;this.unwinding=0
  for(const t of this.contacts){t.alpha=t.brakeSlip=t.velocity=t.angle=t.bank=t.edge=0;t.patch=null;t.grip=t.foot=.5;t.weight=.25}
 }
 rack(dt,input,rim,swipe,u){
  // Match a short thumb stroke to the long lock-to-lock travel. At
  // speed, soften the centre more than the stops. Let the driver use
  // the available counterlock as the body starts to slide.
  const fast=clip((abs(u)-3)/15)
  const speed=fast*fast*(3-2*fast)
  const drift=clip((abs(this.slip)-.04)*3.6)
  const counter=input*this.slip<0?drift:0
  let target=input,rate=55,slew=12
  if(!rim){
   if(swipe){
    const centre=.60-.16*speed
    target=input*(centre+(1-centre)*input*input)*(1-.30*speed*(1-.85*counter*counter))
    rate=24
    slew=5.5
   }else{
    target=input*(1-.54*clip((abs(u)-3)/12)*(1-.5*counter*counter))
    rate=6.8
    slew=2.6
   }
   // Change the turn-in effort without changing the factory turning
   // circle or slowing down recovery when the driver countersteers.
   const feel=1+(this.tune.turn-1)*(1-counter)
   // Near centre a thumb movement represents a similar hand movement
   // across cars. Blend out towards full rack travel and on counterlock.
   const decisive=swipe?clip((abs(input)-.75)*4)*counter:0
   const hands=1+(this.rackSpeed-1)*(1-counter)
   const centreGain=swipe?.56*feel+.44*hands:feel
   target*=1+(centreGain-1)*(1-abs(input))
   // Digital input is already filtered more slowly than a thumbstick.
   // Preserve the driver's ability to cross to the other lock in time.
   const response=swipe?hands*sqrt(feel):max(.90,feel)
   rate*=response
   slew*=response
   // Unwind quickly when the stick springs back or crosses centre.
   // The steering target remains the player's own request.
   if(input*this.steer<0){
    // Take up the old lock first. A decisive reversal gets more
    // travel than a small correction, especially with binary keys.
    const flip=clip(1.35*abs(input))
    rate=(swipe?34:14.5)+flip*(swipe?8:6)
    slew=(swipe?9.5:6.3)+1.8*counter+flip*(swipe?2.3:1.9)
    // Only a deliberate change towards counterlock gets this extra speed.
    slew+=2.6*decisive
   }else if(abs(target)<abs(this.steer)){
    const unwind=swipe?clip(sqrt(this.rackSpeed*feel),.87,1.22):1
    rate=(swipe?33:16)*unwind
    slew=((swipe?7.8:5.2)+1.6*speed)*unwind
   }else if(counter>0){
    rate+=(swipe?10:3.4)*counter
    slew+=(swipe?2.35:.94)*counter+1.45*decisive
   }
  }
  const step=dt*slew
  this.steer+=clip((target-this.steer)*(1-exp(-rate*dt)),-step,step)
  if(abs(this.steer)<.0008&&!input)this.steer=0
  // Match ratio at centre and kerb-to-kerb turning circle at the stops.
  const near=this.travel/this.steeringRatio
  this.roadAngle=this.steer*(near+(this.lock-near)*this.steer**2)
  this.curvature=tan(this.roadAngle)/this.base
  for(const t of this.contacts)if(t.front)t.angle=atan2(this.base*this.curvature,1+t.x*this.curvature)
 }
 // Position origin is the axle midpoint. u and v are forward and right
 // velocities at the CG. Positive steer and yaw rate turn to the left.
 step(dt,u,v,x,z,sn,cs,surface,gas,spool,trim,brake,hand,reverse,plough){
  if(trim!==this.trim)this.configure(trim)
  const V=abs(u),speed=sqrt(u*u+v*v),tune=this.tune,tuned=this.tuned
  // A held Park request on the Model Y is an emergency stop, not the
  // mechanical lever of a 740. Feed the brake controller and cut propulsion.
  const ev=this.engine.electric,awd=this.awd,sport=awd&&trim===2
  if(ev&&hand){hand=false;brake=1}
  // The handbrake locks the rear axle, even on a front-drive car.
  // The 850 can still pull and turn on the throttle with the lever up.
  const driveLocked=hand&&!this.fwd,cut=brake||driveLocked
  // Extra traction is strongest on packed snow, tapering on the faster
  // access road. Preserve reverse and handbrake lock-up behaviour.
  const bite=reverse?0:(tune.bite+.033*tuned)*(1-.68*clip((V-12)/10))
  const studs=reverse?0:rear.studs*clip(1.25-V/8)*(1-.36*clip((this.spin-1.6)/5))
  this.slip=atan2(v,max(1.6,V))
  // Drums take their time. The pedal lets go at once on all of them.
  this.squeeze=brake?approach(this.squeeze,+brake,tune.pads.rate,dt):0
  const fwd=this.base*.5,latTransfer=clip(this.sway*this.cgHeight/(9.81*this.track),-.19,.19)
  const frontShare=clip(this.share-this.surge*this.cgHeight/(9.81*this.base),.34,.69)
  // Spinning rear wheels with the steering turned count as movement. Otherwise
  // the rolling constraint below holds the car still in the middle of a doughnut.
  const churn=this.fwd||hand||reverse||brake?0:this.spin*abs(this.steer)
  // A knock on a corner turns the car round even when it stops dead. Then the
  // tyres have to scrub the turn away, and nothing helps to keep it straight.
  this.tossed=abs(this.omega)<.4?0:max(0,this.tossed-dt*.45)
  const live=clip((speed+.45*churn+1.7*this.tossed*abs(this.omega)-.65)/2.5),dynamic=live*live*(3-2*live)
  let rearCap=0,frontCap=0,driveCap=0,hold=0,snow=0,driveSnow=0,foot=0,winterGrip=0
  // Integrate the tyre's relaxation over a linear ramp between successive
  // surface samples. Using only the latest value makes a boundary act up
  // to a step early. All four contacts share the rate, never the history.
  const span=(17+1.6*speed)*dt,keepFoot=exp(-span),takeFoot=1-keepFoot
  const previous=span>1e-6?takeFoot/span-keepFoot:span*.5
  const axleX=sn*fwd,axleZ=cs*fwd
  for(const t of this.contacts){
   const patch=surface(x+cs*t.x+(t.front?-axleX:axleX),z-sn*t.x+(t.front?-axleZ:axleZ))
   t.foot+=takeFoot*(patch-t.foot)+previous*((t.patch??patch)-patch)
   t.patch=patch
   t.grip=clip(t.foot);foot+=t.foot*.25
   const weight=(t.front?frontShare:1-frontShare)*.5-t.s*latTransfer*(t.front?tune.carried:1-tune.carried)
   t.weight=weight
   // Distinct peak, breakaway and recovery on each patch, with a small
   // reduction in effective coefficient at high vertical tyre load.
   // Extra bite is largest on polished ice and fades to zero on bare
   // asphalt. Keep the actual surface for snow, audio and wheel spray.
   const load=9.81*weight*(1-.235*(weight-.25))
   const extra=winterBite(this.compound,t.foot)
   t.cap=load*(friction(t.foot)+extra)
   // Limit the slide correction even with long ice studs.
   t.edge=min(1,extra/.225)
   winterGrip+=t.edge*.25
   // The existing low-speed launch floor already helps driven wheels.
   // Below the launch floor cap the stud bonus too. Polished ice
   // must not give more thrust than the rougher ice beside it.
   t.driveCap=!t.driven?t.cap:load*(friction(max(-.02,t.foot))+this.compound.drive*min(extra,this.compound.glaze))*(1+bite*(.68+.32*t.grip)+studs*(1-t.grip)**2)
   if(t.front)frontCap+=t.cap
   else rearCap+=t.cap
   // Hold is the torque threshold for wheelspin. Do not add the launch
   // floor to it or the car can no longer break away on polished ice.
   if(t.driven){
    driveCap+=t.driveCap
    driveSnow+=t.grip*(awd?.25:.5)
    hold+=t.cap*(.218+.335*t.grip)/(.258+.295*t.grip)*(1+bite*(.68+.32*t.grip))
   }
   snow+=t.grip
  }
  this.grip=snow*.25;this.mu=(frontCap+rearCap)/9.81
  // glide: polished ice under the car. firm: so much hold that the wheels don't
  // break loose just because the driver asks for it.
  const glide=clip(-foot/.4)*(1-.68*winterGrip),dry=clip((foot-.92)/.5)
  // Dry ground gives way to a car that is thrown at it: by the handbrake, or by
  // a flick from one side to the other that swings the weight across. After
  // that the throttle can keep the slide alive.
  const lean=this.sway/3.2
  if(lean*this.leaned<0&&abs(lean)>.3){this.swung=max(this.swung,clip(abs(this.leaned)*1.7-.45));this.leaned=lean}
  else this.leaned=lean*this.leaned>=0&&abs(lean)>abs(this.leaned)?lean:this.leaned*exp(-1.3*dt)
  this.swung=max(hand?.85*clip(abs(this.slip)*4.5):0,this.swung-dt*.6)
  const thrownOut=max(this.swung,clip((abs(this.slip)-.33)*6)),firm=dry*(1-.85*thrownOut)
  this.glide=glide;this.dry=dry
  this.shift=max(0,this.shift-dt);this.lockout=max(0,this.lockout-dt)
  // A pedal that goes down in one go empties the flywheel into the axle. The
  // shove is over in a sixth of a second and a slow squeeze never gives one.
  const push=cut||reverse?0:gas
  this.pressed=min(push,approach(this.pressed,push,answer.fade,dt))
  this.jab=push-this.pressed
  // Somebody who has just had the pedal down wants the low gear to be there
  // when it goes down again. The box remembers for a second or two.
  const floored=clip((push-answer.floored[0])/(answer.floored[1]-answer.floored[0]))
  this.eager=max(floored,this.eager-dt/answer.eager)
  const {engine,gears,final,spec}=this
  const ratio=gears[reverse?0:this.gear]*final
  const crank=ratio*30/(PI*this.rolling)
  // Converter multiplication fades out as the turbine catches the pump.
  // Never multiply engine output by the snow tyre's grip bonus.
  const turbine=(V+this.spin)*crank
  const conversion=engine.electric?1:1+(spec.multiplication-1)*clip(1-turbine/spec.stall)**2
  const torque=crankTorque(spec,this.rpm,reverse?0:this.gear,trim,spool)
  // A small pedal movement opens the throttle butterfly quickly just
  // off idle. Its leverage fades as the converter couples.
  // Effective low-speed current cap on the RWD Standard. The full 220 kW
  // motor envelope is available only after it has gathered speed.
  const current=awd?min(spec.launch,engine.kw*30000/(PI*max(1,this.rpm)*max(.01,torque))):
    ev?.66+.34*clip(this.rpm/5000):1
  const opening=ev?gas*current*(1+(sport?.32:awd?.07:0)*(1-gas)):gas*(1+.68*(1-gas)*clip(1-V/7))
  // Accelerating the wheels and rotating driveline takes part of the
  // available torque. Reflect their estimated inertia through the current
  // ratio. Only the road-coupled fraction follows chassis acceleration.
  const roadAccel=(V-(this.lastSpeed??V))/dt
  this.lastSpeed=V
  this.roadAccel=approach(this.roadAccel,clip(roadAccel,-8,8),13,dt)
  const coupling=engine.electric?1:clip(V*crank/spec.stall)*clip(1-this.spin/6)*clip(this.roadAccel/1.6)
  const rotatingKg=(3.1+spec.inertia*ratio*ratio*coupling)/(this.rolling*this.rolling)
  const pull=torque*ratio*spec.efficiency*conversion/(this.rolling*(this.mass+rotatingKg))
  let demand=cut?0:opening*pull*
   (reverse?.61*clip(1-V/8):1)*(1-.5*clip(this.shift/.13))*clip((engine.limit-this.rpm)/240)
  // Excess wheel torque feeds tyre slip, engine speed and snow spray.
  // A tyre already working sideways breaks away earlier under power.
  // This is particularly important for the lower-powered B18 and B20.
  const cornering=clip(abs(this.sway)/4+abs(this.steer)*.8)
  // Dry ground holds until the car has been thrown out of line. After that the
  // tyres run on their own melt water, and the throttle can keep it there.
  const torn=1-.46*dry*gas*thrownOut
  const traction=hold*torn*(1-.205*cornering)
  // Wheel torque and selective braking share the same traction budget.
  // Request corrective yaw only for excess rotation, not ordinary turn-in.
  // The available lateral acceleration limits what a steering input can ask.
  const left=this.contacts[this.fwd?0:1],right=this.contacts[this.fwd?2:3]
  const lf=this.contacts[0],lr=this.contacts[1],rf=this.contacts[2],rr=this.contacts[3]
  const frontDriveCap=lf.driveCap+rf.driveCap,rearDriveCap=lr.driveCap+rr.driveCap
  const splitGrip=awd?(abs(lf.cap-rf.cap)+abs(lr.cap-rr.cap))/max(.01,frontCap+rearCap):
    abs(left.cap-right.cap)/max(.01,left.cap+right.cap)
  if(ev){
   const maxRate=9.81*this.mu/max(V,2)
   const request=clip(u*this.curvature,-maxRate,maxRate)
   const error=sign(this.omega)*max(0,abs(this.omega)-max(0,request*sign(this.omega)))
   const oversteer=this.slip*sign(u)+.30*error
   const apply=clip((abs(oversteer)-(sport?.105:.068))*4.3)*clip((V-1.6)/3)
   this.esc=approach(this.esc,sign(oversteer)*apply,17,dt)
   // Limit torque near the tyre's peak. Allow a short chirp while the
   // controller responds. On mixed surfaces prefer the wheel with grip.
   const corner=clip(abs(this.slip)*3+.6*cornering+abs(this.esc))
   // The front motor can pull the car out of oversteer. Under hard
   // acceleration bias towards the axle with more available traction.
   if(awd){
    const load=clip(demand/traction)
    const preferred=spec.frontBias-.15*(1-load)+.14*abs(this.esc)
    const blend=clip((load-.6)*2+splitGrip)*.88
    const front=preferred+(frontDriveCap/driveCap-preferred)*blend
    this.frontDrive=clip(front,sport?.16:.22,.59)
   }
   const safe=traction*((sport?1.025:.94)-(sport?.20:.27)*corner)*(1-.16*splitGrip)
   const reduce=clip(1-safe/max(.001,demand))
   this.tc=max(.9*(1-driveSnow)*reduce,approach(this.tc,reduce,reduce>this.tc?17:28,dt))
   demand*=1-this.tc
  }
  // An 850 brakes a slipping front wheel below 40 km/h. The 900-series
  // locker couples its half-shafts at 5–40 km/h, including in reverse.
  // Neither acts as yaw control or cuts the engine on an even surface.
  const tracs=this.aid==='tracs',locker=this.aid==='locker'
  if(tracs||locker){
   const inRange=V<40/3.6&&(!locker||V>=5/3.6)
   const excess=clip((.5*demand-min(left.cap,right.cap))/.45)
   const target=inRange&&!hand?clip((splitGrip-.08)*4)*excess:0
   this.crossLock=approach(this.crossLock,target,tracs?13:24,dt)
  }
  const overload=max(0,demand/traction-.88)
  // With one side on ice the shove would only turn the car round, and glassy
  // ice cannot take much of it. A front-drive car on the handbrake gets none.
  const shove=hand||engine.electric?0:answer.jab*this.jab*(.5+.5*driveSnow)*(1-clip(1.4*abs(left.grip-right.grip)))
  // Wheel overspeed in m/s. Unloading the driven axle onto ice lets
  // it run away faster. The gearing and rev limiter bound that flare.
  const freeSpin=reverse?1.8:(10.1+tuned*2.67)*(1+.17*(1-driveSnow))*(.50+.50*gas)
  const converterSlip=converterSlipRPM(spec,reverse?0:this.gear,V,gas)
  const targetSpin=min(max(0,(engine.limit-230-converterSlip)/crank-V),freeSpin*(1-exp(-1.35*overload)))
  this.spin=approach(this.spin,targetSpin,cut?47:targetSpin>this.spin?answer.spin:ev?28:14,dt)
  // Use only driven wheel overspeed for the telltale and rooster tails.
  // Neither sideways speed nor a locked axle can switch them on.
  this.powerSlip=cut?0:clip((this.spin-.72)/(5.3+.095*V))
  const breakaway=clip(this.spin/(7.1+tuned*2))
  // A tyre takes a moment to find clean snow again after a sudden lift.
  // Restoring all cornering force in one simulation tick makes the rear
  // axle snap straight, particularly between two throttle applications.
  this.driveUtil=approach(this.driveUtil,driveLocked?1:breakaway,driveLocked?31:breakaway>this.driveUtil?26:7.6,dt)
  // A stab at the throttle throws the tail out at once, towards the side the
  // car is already turning to. The throw is over in a third of a second and
  // fades as the car comes round, so a long slide is still up to the driver.
  const free=reverse||hand||brake?0:1
  const tailDrive=this.fwd?0:free*(1-this.frontDrive)
  this.settled=approach(this.settled,breakaway,breakaway>this.settled?4.2:9,dt)
  // Hold the wheel straight for a moment and the car goes straight, also with
  // full throttle over patches of ice. A slide takes a movement of the wheel.
  const centred=free*gas*(1-.6*glide)*clip(1-(8+16*glide)*abs(this.steer))*clip(1.7-7*abs(this.slip))
  this.straight=approach(this.straight,centred,centred>this.straight?rear.settle:24,dt)
  const loosened=1-this.straight
  const side=loosened*clip(this.slip*6+(this.steer*(3.2+7*glide)+this.omega*1.3)*clip(1-5*abs(this.slip)),-1,1)
  // With the wheel straight and the tail in line, the tyres keep their hold
  // sideways.
  const asked=loosened*free*(1-.6*firm)*clip(abs(this.steer)*(5+8*glide)+abs(this.slip)*4)
  // Full lock and spinning wheels at walking pace: the tail walks round the nose.
  const ring=tailDrive*clip((this.spin-2)/4)*clip(abs(this.steer)*1.8-.5)*clip(1.5-V/5.5)
  // On glassy ice a small amount of slip pulls harder than spinning
  // freely. Scale the driven ellipse, so spinning doesn't buy lateral
  // grip. Packed snow keeps its launch traction as the tread digs in.
  const ice=reverse?0:clip(1-2*driveSnow)
  const biteOnIce=1+ice*(.145-.19*clip((this.spin-1.6)/(5+.13*V)))
  // On the single-speed EV, lifting at speed feeds braking torque back
  // through the driven tyres. Fade out towards rest and on polished ice.
  const dragScale=engine.electric?3:1+3.2*ice
  const dragPedal=clip(1-gas*dragScale)
  // Closed-throttle pumping loss follows the engaged ratio and crank speed.
  const rpmDrag=clip((this.rpm-engine.idle)/3000)
  // Lift-off torque is limited by the weaker rear contact and is reduced
  // in a slide. A low-speed roll-off lets the car settle without reversing.
  const rearRecovery=min(left.cap,right.cap),frontRecovery=awd?min(lf.cap,rf.cap):0
  const regenShare=awd?clip(frontRecovery/(frontRecovery+rearRecovery),.22,.58):0
  const available=awd?min(frontRecovery/regenShare,rearRecovery/(1-regenShare)):rearRecovery
  const recovery=ev?min(2.05*clip(V/3.5),(.95+.45*driveSnow)*available)*(1-.72*abs(this.esc)):0
  const coasting=ev?recovery:(.09+.39*rpmDrag)*coast[this.model]*(ratio/9)*(1400/this.mass)
  const engineDrag=coasting*dragPedal
  const yaw=this.omega
  let ax=0,ay=0,moment=0,skid=0,regen=0,shaftPower=0
  this.absActive=0
  const absBrakes=tune.brakes==='abs'
  const transfer=ev?.92:max(.21+.58*tune.lock,this.crossLock*(tracs?.85:1))
  const contrast=clip(abs(left.foot-right.foot)*1.5)
  const weak=min(left.driveCap,right.driveCap)
  // Translational drag is handled by the snow model. Apply its yaw moment
  // here at each wheel, with the same straight-line limit as before.
  const bankRate=speed>1.34/.085?1.34/speed:.085
  for(const t of this.contacts){
   // Ackermann geometry, longitudinal and transverse velocity at each hub.
   const du=u+yaw*t.x,dv=v-yaw*t.arm
   const c=t.angle?cos(t.angle):1,s=t.angle?sin(t.angle):0,along=c*du-s*dv,across=s*du+c*dv
   const locked=!t.front&&hand
   const alpha=atan2(across,max(1.4,abs(along)))
   t.alpha=approach(t.alpha,alpha,(17+min(44,5*abs(along))*t.relax)*tune.relax*(1+.18*t.edge),dt)
   const a=abs(t.alpha)
   const peak=(.126+.109*t.grip)*(t.front?tune.bend:tune.tail)*(1-.13*t.edge)
   const norm=clip(a/peak)
   const brush=(1-(1-norm)**3)*(1-(.24-.13*t.grip)*(1-.42*t.edge)*clip((a-peak)*2.5))
   let fx=0
   // A friction ellipse keeps the lateral budget tied to the fraction
   // of longitudinal grip in use, even on mixed surfaces.
   const longitudinal=locked?t.cap:brake?t.cap*tune.brake:t.driven?t.driveCap*biteOnIce:t.cap
   t.brakeSlip=0
   t.driveForce=0
   const axle=awd?(t.front?this.frontDrive:1-this.frontDrive):1
   const recoveryAxle=awd?(t.front?regenShare:1-regenShare):1
   if(locked)fx=-.83*t.cap*clip(along*1.8,-1,1)
   else if(brake){
    // At high pedal pressure an early axle can lock, especially on ice.
    // ABS meters each patch individually and leaves room to steer. No
    // extra steering reserve or electronics are added to the old drums.
    const load=this.squeeze*(t.front?tune.pads.front:.81)
    // The dry front tyre must not lock sooner just because the other
    // side is on ice. Resolve the onset of lock-up at this contact.
    const threshold=.68+.12*t.grip+.15*clip((t.foot-.92)/.5)
    const excess=clip((load-threshold)*5)*clip((abs(along)-.65)/1.8)
    const release=absBrakes?excess*(.05+.19*norm):0
    if(absBrakes)this.absActive=max(this.absActive,excess)
    fx=-load*longitudinal*clip(along*3,-1,1)*(1-release)
    if(!absBrakes)fx*=1-.09*excess
    t.brakeSlip=excess*(absBrakes?.13:1)
   }
   else if(t.driven){
    // Let a spinning front tyre scrub off some forward pull at high
    // slip angles. Keep enough side force to steer out of a skid.
    const scrub=t.front?.15*norm*breakaway:0
    const limit=(.865+.061*breakaway+.015*tuned-scrub+shove+(sport?.09*(1-dry):0))*longitudinal
    // An open axle shares torque. A limited slip or welded one allows the
    // tyre with better grip to take more on a split ice/snow surface.
    const axleCap=awd?(t.front?frontDriveCap:rearDriveCap):driveCap
    const split=axle*(.5+transfer*(t.driveCap/axleCap-.5))
    // An open differential is torque-limited by the unloaded side. Use
    // road friction here so ordinary lateral weight transfer is unaffected.
    const coupling=awd?1:1-contrast*(1-transfer)*(1-weak/t.driveCap)
    fx=(reverse?-1:1)*min(demand*split,limit*coupling)-engineDrag*clip(along,-1,1)*.5*recoveryAxle
    fx=clip(fx,-limit,limit)
    t.driveForce=fx
   }
   // Braking the outside front wheel creates a real counter-moment.
   // Its longitudinal force consumes grip from the same ellipse below.
   if(ev&&t.front&&this.esc*along*t.x>0){
    // Cut positive motor force before selective braking. The friction
    // brake itself never contributes to the recovered electrical power.
    if(t.driveForce*along>0)t.driveForce=0
    fx=-sign(along)*min(longitudinal*.94,(cut?abs(fx):abs(t.driveForce))+.69*abs(this.esc)*t.cap)
   }
   let budget=t.cap*sqrt(max(0,1-(fx/longitudinal)**2))
   if(!absBrakes)budget*=1-.78*t.brakeSlip
   if(t.driven&&asked){
    // A spinning tyre mostly slides backwards, so little of its friction is
    // left across the car until the axle itself moves sideways.
    const lateral=abs(across)+.5
    const spinDrag=(t.front?.23:rear.scrub)*this.spin
    budget*=1-asked*(1-lateral/Math.hypot(lateral,spinDrag))
   }
   // Loose snow thrown backwards pushes the car on. It keeps the speed up in
   // a slide and gives a quicker start. There is nothing to throw on ice.
   if(t.driven&&free&&!awd){
    const dig=9.81*t.weight*rear.dig*breakaway*t.grip*(1-.77*clip((speed-7)/8))
    fx+=min(dig,max(0,demand*.5-fx))
   }
   // Only the longitudinal braking that reaches a driven contact counts.
   // Snow banks, air drag and a sideways skid cannot light the stop lamps.
   if(engine.electric&&t.driven&&!cut&&!reverse&&engineDrag>0)regen-=t.driveForce
   const loose=clip(this.driveUtil-breakaway)
   const fy=-sign(t.alpha)*brush*budget*(locked?.138+.32*clip((t.foot-.92)/.5):t.driven?1-.47*loose:1)
   const F=fx*c+fy*s,B=fy*c-fx*s
   ax+=F;ay+=B;moment+=F*t.x-B*t.arm
   // A broadside impact on the front and rear shoulders turns the car
   // in opposite directions. Hub velocity includes rotation, so even a
   // car pivoting in place sheds yaw energy in deep snow.
   if(t.bank)moment-=t.bank*bankRate*(du*t.x-dv*t.arm)
   t.velocity=locked?0:along*(1-t.brakeSlip)+(t.driven&&!cut?(reverse?-1:1)*this.spin:0)
   if(ev&&t.driven&&!cut)shaftPower+=t.driveForce*t.velocity
   skid=max(skid,a*(t.front?.53:1))
  }
  // fx is in N/kg. Signed wheel power distinguishes propulsion (including
  // reverse) from recovery without lighting up for the friction brakes.
  if(ev){
   const relative=shaftPower*this.mass/(1000*engine.kw)
   this.drivePower=clip(relative)
   this.regenPower=clip(-relative)
  }
  // Model Y lift-off: separate on/off levels in m/s² prevent flicker
  // over patches of ice. These are game tuning, not factory thresholds.
  this.stability=clip(max(this.tc,abs(this.esc),this.absActive,tracs?this.crossLock:0))
  this.regen=clip(regen/2.05)
  this.regenLights=regen>(this.regenLights?.75:1.2)
  // Two wheels that must turn at the same speed push the car straight on in a
  // bend. Power that spins them both, or the handbrake, takes that away.
  if(!hand&&tune.lock){
   const scuff=yaw*this.track*.5/max(V,2.5)
   moment-=tune.lock**2*(this.fwd?frontCap:rearCap)*this.track*.5*clip(6*scuff,-.26,.26)*(1-breakaway)*dynamic
  }
  // Oppose translational motion without reversing a nearly stopped car.
  // Shallow snow hardly slows the car. It takes a real drift to do that.
  // Estimated drag area (m²) and increasing snow resistance. Scale air
  // drag by mass instead of pulling every car towards the same top speed.
  const drag=.123+(.64*this.dragArea/this.mass+.00029*this.grip)*speed*speed+.088*this.grip+plough*(.4+.6*plough)*min(speed*.31,1.8)
  // The throttle that carries the car at the speed it has right now. A slide has
  // no such thing: there the pedal sets the angle, and all of it is needed.
  const needed=(drag+coasting)/(pull*(engine.electric?current:1+.68*clip(1-V/7))+coasting*dragScale)
  this.cruise=approach(this.cruise,reverse?0:clip(needed,0,.55)*clip((V-.4)/2.2)*clip(1.25-3.5*abs(this.slip)),9,dt)
  ax-=clip(u/dt,-drag,drag)
  ay-=clip(v,-5,5)*plough*.25
  // Snow piles up along the tyres of a car that slides sideways. It holds both
  // axles alike, so the car carves round without straightening up by itself.
  if(free)ay-=rear.side*sign(v)*clip((abs(v)-.5)/2.8)*(.25+.75*this.grip)*dynamic
  const slip=this.slip,drift=clip((abs(slip)-.067)*2.7)*dynamic
  const counter=clip(-this.steer*sign(slip)*3)
  // Modest stability assistance for digital controls. Lifting restores
  // rear lateral capacity and countersteer adds yaw damping, not a snap
  // back to the heading. With the handbrake pulled the axle stays loose.
  // Far enough round on something slippery nothing catches the car any more.
  const over=clip((.7-foot)/.7)*clip((abs(slip)-.95)*3.2)*clip(abs(yaw)*1.4)
  const assist=hand?.08:(.64+.36*(1-gas)+.39*counter)*(1-.9*ring)*(1-.45*glide)*(1+.9*firm)*(1-.9*over)
  // As load comes off the rear axle, let a centred rack settle on ice.
  // Leave the driver in control under power or on the handbrake.
  const settle=hand?0:clip(1-abs(this.steer)*4)*clip(1-2.6*gas)*(1-this.grip)
  // Catch the remaining rotation as the rear tyres hook up, including
  // the brief moment the body points straight but still has yaw velocity.
  // Leave the steering rack, handbrake entries and power slides alone.
  const catchRate=hand||reverse?0:winterGrip*dynamic*(1-this.tossed)*
   clip(1.25-1.6*gas)*clip(1-abs(this.steer)*1.6+counter)*clip((abs(yaw)-.18)*3.6)*1.4
  const damping=.21+catchRate+(hand?1.0*dry:1.5*firm)+drift*(1.13+.66*counter)*assist+.47*settle*dynamic
  // A slide on half lock settles by itself around 35 degrees with the throttle
  // open. More lock than that is a request to go all the way round.
  const greedy=clip((this.steer*sign(slip)-.45)*2.5),flick=clip((-this.steer*sign(slip)-.2)*2.5)*drift
  // Once yaw is already bringing the tail back, winding in more
  // counterlock should not keep adding the artificial flick impulse.
  // Leave deliberate transitions under power alone.
  // The tail can lag in a normal corner too. Remember a real slide
  // until the tyres have come back in line, then fade out the catch.
  this.recentSlide=max(clip((abs(slip)-.075)/.14),this.recentSlide-dt)
  const invalid=hand||reverse||this.tossed>=.5||dry>=1
  const roadHold=invalid?0:dynamic*clip(1-2*this.tossed)*(1-dry)
  const returning=this.recentSlide*roadHold*clip(-yaw*clip(slip*35,-1,1)*1.8)
  const closing=returning*clip(1.3-gas*2.6)
  // Half throttle can already spin the rear wheels on ice. Remember
  // a catch through the driver's next squeeze, but only if counterlock
  // was actually applied while the tail was moving back into line.
  // Turning hard into the next slide immediately frees the rotation.
  this.unwinding=invalid?0:max(this.unwinding-dt*1.6,returning*counter*clip((.87-gas)*4.5))
  const unwind=this.unwinding*roadHold*clip(2.2-3*abs(this.steer))
  const swap=rear.swap*flick*(1-.69*max(closing,unwind))
  const keep=hand?0:(rear.hold*clip((abs(slip)-rear.from)*1.7)*(1-ring)*(1-greedy)+swap)*dynamic*sign(slip)
  // Fade the artificial throttle kick as the steering returns to centre.
  const thrown=tailDrive*(1-unwind*clip(1-2*abs(this.steer)))*(1-firm)*rear.kick*max(0,breakaway-this.settled)*clip((V-1)/4)*clip(1.35-2.7*abs(this.slip))*side
  // With the throttle open the angle itself is slow to change, whatever the
  // yaw rate. It gives the driver time to place the car. Lifting lets go.
  const swing=yaw+(ay*u-ax*v)/max(speed*speed,9)
  const calm=hand?0:rear.calm*clip((abs(slip)-.32)*3.4)*gas*(1-flick)*(1-ring)*(1-greedy)*dynamic*swing
  // Locked rear wheels only slide along, and the less they have to slide on the
  // sooner the car comes round. It goes the way it has begun to turn.
  const begun=clip(abs(yaw)*1.5),way=clip(yaw*1.6+(1-begun)*(this.slip*5+this.steer*1.8)*sign(u||1),-1,1),loose=clip((.95-foot)/1.25)
  const round=hand?whirl.turn*loose*clip((speed-1.6)/4)*(way-yaw/(whirl.rate+.8*glide))*min(1,abs(way)*1.6):0
  // The weight that swings back in a flick takes the tail with it.
  const flung=free*dry*this.swung*3.4*clip(speed/7-.5)*clip(1.5-2.4*abs(slip))*clip(this.steer*2.5+slip*2,-1,1)
  // Brake excess rotation over the last fraction of a second of a
  // recovery. A slower surface needs a longer run-out. Damping can
  // only remove angular velocity, never request a heading or steer.
  const excess=max(0,abs(yaw)-.12-abs(slip)/(.36+.2*glide))
  const guard=max(closing*(2.9+1.4*glide),unwind*(7.5+2*glide))
  // Just past straight ahead a little lock left on the stick can turn
  // a catch into a second skid as the driven tyres spin up. Only damp
  // yaw opening the new angle. Fade out over the last 100 ms of the
  // catch and free a deliberate turn above 16% of actual rack travel.
  const rebound=this.unwinding>0&&yaw*slip>0?roadHold*clip(this.unwinding*6)*
   clip(yaw*slip*500)*clip((.16-abs(this.steer))*10)*clip((.18-abs(slip))*8):0
  const cushion=guard*excess*sign(yaw)+8*rebound*yaw
  let omega=yaw+dt*(moment/this.inertia+thrown+round+flung-cushion-damping*yaw*(1-.7*ring)-drift*slip*assist*1.33-keep-calm-this.straight*dynamic*(1-this.tossed)*(rear.line*(yaw-u*this.curvature)+rear.aim*slip))
  // At walking speed blend into the non-slipping rolling constraint.
  const rolling=u*this.curvature
  const correction=(1-dynamic)*(1-exp(-dt*29))
  omega+=correction*(rolling-omega)
  ay+=correction*((-rolling*this.base*this.share-v)/dt-ay)
  const most=2.36+1.2*this.tossed+.8*glide;this.omega=clip(omega,-most,most)
  this.ax=ax;this.ay=ay
  this.slide=clip((skid-.042)*2.91+breakaway*.23)
  this.surge=approach(this.surge,ax,ax>this.surge?1.35*tune.surge:tune.surge,dt)
  this.sway=approach(this.sway,clip(ay,-6,6),tune.sway,dt)
  // The body follows the tyre forces on its own springs and dampers: a soft car
  // leans far and floats, a hard one leans little and is done at once.
  // An engine that lies lengthways twists the body on its springs, so the car
  // rocks to one side when the pedal goes down, before it has begun to move.
  // One that lies across lifts the nose instead.
  const twist=engine.electric?0:this.jab*(.0062+.0021*tuned)
  const critical=2*tune.damp
  this.dRoll+=dt*((this.sway*tune.lean+(this.fwd?0:twist)-this.roll)*tune.roll**2-critical*tune.roll*this.dRoll)
  this.dPitch+=dt*((this.surge*tune.dive+(this.fwd?.6*twist:0)-this.pitch)*tune.pitch**2-critical*tune.pitch*this.dPitch)
  this.roll+=dt*this.dRoll;this.pitch+=dt*this.dPitch
  // Both the tachometer and the audio use the same crank speed. At low
  // speed the usual converter stall floor used to swallow the first part
  // of the flare. Blend between stall and coupled speed as the driven tyres
  // spin up. Do not count spin twice or rev from lateral sliding alone.
  const coupled=(V+this.spin)*crank
  if(engine.electric){
   // The rotor cannot idle, flare or decouple from the rear axle.
   this.rpm=min(engine.limit,.5*abs(left.velocity+right.velocity)*crank)
   this.frontRPM=awd?min(engine.limit,.5*abs(lf.velocity+rf.velocity)*crank):0
   return
  }
  const stall=engine.idle+gas*(spec.stall-engine.idle+130*tuned)
  const rollingRPM=coupled+converterSlip+(spec.manual?260:780)*this.jab
  const flare=cut||reverse?0:clip(this.spin/5)*gas
  const window=flare*1580
  const transition=window>0?clip(1-abs(stall-rollingRPM)/window):0
  const converter=max(stall,rollingRPM)+.25*window*transition*transition
  // Don't skip gears when the driven wheels light up on ice.
  // Kickdown follows a new pedal request. Continuous full throttle after
  // an early upshift on snow must not cause 1–2–1 hunting.
  const open=gas>.90&&!cut&&!reverse
  this.kickTime=open&&!this.wasOpen ? .55 : max(0,this.kickTime-dt)
  this.wasOpen=open
  if(reverse)this.gear=1
  else if(!this.lockout&&!driveLocked){
   let g=this.gear
   // The short M40 first gear would otherwise upshift on wheelspin at
   // suburban speeds. Wait for the road speed to catch up with the crank.
   const wish=max(gas,this.eager),road=V*crank
   const minRoadRPM=spec.manual?2940+940*wish:2550+880*wish+760*this.eager-439*breakaway*clip(1-abs(this.steer)*4)*(1-this.eager)
   // Workshop kickdown speeds describe output shaft speed under load.
   // Use actual gearing to turn them into rpm, including the 1–2 and
   // 2–3 changes on the three-speed BW35. Retain the ice anti-flare guard.
   const up=spec.up?.[g-1]
   const shiftRPM=3000+wish*((up?up/3.6*crank:engine.shift)-3000)
   const outputRPM=(V+.28*this.spin)*crank
   if(g<gears.length-1&&outputRPM>shiftRPM&&road>minRoadRPM&&abs(slip)<.48)g++
   else if(g>1){
    // Kickdown: with the pedal down the lower gear comes at once, as long as
    // the road speed leaves some room for it below the next change up. A fresh
    // stab at the pedal gets it a little higher up than a foot that stays down.
    const lower=road*gears[g-1]/gears[g]
    const kick=floored>.5&&lower<.9*minRoadRPM||open&&this.kickTime>0&&!spec.manual&&lower<.84*engine.shift
    if((road<1090+gas*617||kick)&&lower<engine.limit-400)g--
   }
   // A change down under power is rev-matched and hardly interrupts the pull.
   if(g!==this.gear){this.kickTime=0;this.shift=g<this.gear?.05:spec.shiftTime;this.gear=g;this.lockout=.58}
  }
  // Unloaded revs rise quickly. Catching grip couples the driveline
  // again faster than an ordinary lift, independent of display FPS.
  const response=converter>this.rpm?answer.rev*(.4+.6*gas)+15*flare:9.5+9*this.driveUtil
  this.rpm=approach(this.rpm,clip(driveLocked?stall:converter,engine.idle,engine.limit),response*spec.rpmResponse,dt)
 }
}
