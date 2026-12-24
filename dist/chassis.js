// Volvo 1987 MY press kit, chassis, AT ratios, weights and dimensions:
// volvoclub.org.uk/press/pdf/presskits/1987MY-PressKit.pdf
// Mid-range kerb mass (kg), front static share, yaw radius of gyration (m).
// The 700 baseline uses the GLE. Inertia, CG height, tyre curves and converter
// are game estimates, not measured vehicle data. All forces below are per kg.
const chassis={
 144:[1265,.53,1.203],145:[1350,.50,1.267],544:[1060,.54,1.106],
 244:[1347,.53,1.235],245:[1391,.51,1.308],
 744:[1339,.56,1.285],745:[1397,.53,1.366]
}
// Gameplay tuning, separate from the dimensional data above. Bite is the
// extra longitudinal capacity of the driven tyres on packed snow. Turn
// controls the initial steering response, tail scales the rear slip angle
// at peak cornering force. Larger values let the tail move out earlier.
const setup={
 544:{bite:.139,turn:1.16,tail:1.015,spring:1.29,coast:1.54,brake:.91},
 144:{bite:.039,turn:1.02,tail:1.13,spring:1.15,coast:1.31,brake:.96},
 145:{bite:.045,turn:.79,tail:.91,spring:1.33,coast:1.07,brake:.935},
 244:{bite:.156,turn:1.10,tail:1.19,spring:1.03,coast:1.12,brake:1.03},
 245:{bite:.058,turn:.94,tail:.90,spring:1.11,coast:.92,brake:.995},
 744:{bite:.268,turn:1.14,tail:.98,spring:.81,coast:.98,brake:1.13},
 745:{bite:.131,turn:.89,tail:1.05,spring:.94,coast:.77,brake:1.065}
}
const {sin,cos,abs,min,max,sign,atan,atan2,tan,sqrt,exp,PI}=Math
const clip=(v,l=0,h=1)=>max(l,min(h,v))
// Speeds are selected automatically on every car, including the PV's
// M40. Index zero is reverse. The 140 uses a three-speed Borg-Warner.
// B18A and M40: solhem9.se/Broschyrbank_ovrigt_2013/Volvo_PV_544.pdf
// B20A and BW35: Volvo MY71 handbook and 240.se/litteratur/tp11470.pdf
const aw=[2.22,2.45,1.45,1,.69],bw35=[2.09,2.39,1.45,1],m40=[3.25,3.13,1.99,1.36,1]
const b230={peak:184,at:3030,fall:2940,idle:840,stall:2220,shift:5000}
const b20={peak:157,at:2300,fall:2170,idle:735,stall:2200,shift:4700}
const b18={peak:137,at:3000,fall:1650,idle:770,stall:1840,shift:4650}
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
export const travel=PI*3.5
function approach(v,target,k,dt){return v+(target-v)*(1-exp(-k*dt))}
export class Chassis{
 constructor(model,spec){
  this.model=model
  const [kg,share,radius]=chassis[model],old=model<500
  const {base,frontTrack,rearTrack,rolling}=spec
  this.mass=kg;this.share=share;this.inertia=radius*radius
  this.base=base;this.offset=(share-.5)*base;this.rolling=rolling
  const pv=model===544,series140=model===144||model===145
  this.engine=pv?b18:series140?b20:b230
  this.gears=pv?m40:series140?bw35:aw
  this.cgHeight=pv?.55:series140?.526:old?.518:.506
  this.track=pv||series140?(frontTrack+rearTrack)/2:1.43
  this.tune=setup[model]
  this.steeringRatio=pv?16.5:series140?18.4:old?17.3:16.9
  const turnRadius=pv?4.9:series140?4.625:old?4.9:4.95
  this.lock=atan(base/(sqrt((turnRadius-.0925)**2-base**2)-frontTrack/2))
  this.final=pv||series140?4.1:old?3.73:3.91
  this.contacts=[]
  for(const s of [-1,1])for(const front of [true,false]){
   this.contacts.push({front,s,x:s*(front?frontTrack:rearTrack)*.5,
    arm:(front?1:-1)*base*.5-this.offset,angle:0,velocity:0,grip:.5,weight:.25,bank:0,alpha:0})
  }
  this.reset()
 }
 reset(){
  this.powerSlip=this.driveUtil=this.settled=this.straight=this.jab=this.eager=this.pressed=this.cruise=0;this.steer=this.omega=this.ax=this.ay=this.surge=this.sway=this.spin=0
  this.roll=this.pitch=this.dRoll=this.dPitch=this.shift=this.lockout=0
  this.gear=1;this.rpm=this.engine===b230?850:this.engine.idle
  this.grip=.5;this.slide=0;this.slip=0;this.mu=.4
  for(const t of this.contacts){t.alpha=t.velocity=t.angle=t.bank=0;t.grip=.5;t.weight=.25}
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
   target*=1+(feel-1)*(1-abs(input))
   // Digital input is already filtered more slowly than a thumbstick.
   // Preserve the driver's ability to cross to the other lock in time.
   const response=swipe?feel:max(.90,feel)
   rate*=response
   slew*=response
   // Unwind quickly when the stick springs back or crosses centre.
   // The steering target remains the player's own request.
   if(input*this.steer<0){
    rate=swipe?34:14.5
    slew=(swipe?9.5:6.3)+1.8*counter
   }else if(abs(target)<abs(this.steer)){
    rate=swipe?33:16
    slew=(swipe?7.8:5.2)+1.6*speed
   }else if(counter>0){
    rate+=(swipe?6:1)*counter
    slew+=(swipe?1.8:.34)*counter
   }
  }
  const step=dt*slew
  this.steer+=clip((target-this.steer)*(1-exp(-rate*dt)),-step,step)
  if(abs(this.steer)<.0008&&!input)this.steer=0
  // Match ratio at centre and kerb-to-kerb turning circle at the stops.
  const near=travel/this.steeringRatio
  const angle=this.steer*(near+(this.lock-near)*this.steer**2)
  this.curvature=tan(angle)/this.base
  for(const t of this.contacts)if(t.front)t.angle=atan2(this.base*this.curvature,1+t.x*this.curvature)
 }
 // Position origin is the axle midpoint. u and v are forward and right
 // velocities at the CG. Positive steer and yaw rate turn to the left.
 step(dt,u,v,x,z,sn,cs,surface,gas,mult,trim,brake,hand,reverse,plough){
  const V=abs(u),speed=Math.hypot(u,v),tune=this.tune
  // Extra traction is strongest on packed snow, tapering on the faster
  // access road. Preserve reverse and handbrake lock-up behaviour.
  const bite=reverse?0:(tune.bite+.033*trim)*(1-.68*clip((V-12)/10))
  const studs=reverse?0:rear.studs*clip(1.25-V/8)*(1-.36*clip((this.spin-1.6)/5))
  this.slip=atan2(v,max(1.6,V))
  const fwd=this.base*.5,latTransfer=clip(this.sway*this.cgHeight/(9.81*this.track),-.19,.19)
  const frontShare=clip(this.share-this.surge*this.cgHeight/(9.81*this.base),.34,.69)
  // Spinning rear wheels with the steering turned count as movement. Otherwise
  // the rolling constraint below holds the car still in the middle of a doughnut.
  const churn=hand||reverse||brake?0:this.spin*abs(this.steer)
  const live=clip((speed+.45*churn-.65)/2.5),dynamic=live*live*(3-2*live)
  let rearCap=0,frontCap=0,driveCap=0,hold=0,snow=0
  for(const t of this.contacts){
   const zOff=t.front?-fwd:fwd
   let patch=surface(x+cs*t.x+sn*zOff,z-sn*t.x+cs*zOff)
   t.grip=approach(t.grip,patch,17+1.6*speed,dt)
   const weight=(t.front?frontShare:1-frontShare)*.5-t.s*latTransfer*(t.front?.56:.44)
   t.weight=weight
   // Distinct peak, breakaway and recovery on each patch, with a small
   // reduction in effective coefficient at high vertical tyre load.
   t.cap=9.81*weight*(.258+.295*t.grip)*(1-.235*(weight-.25))
   // Studs find something to hold on to even on glassy ice, best at low
   // speed and with a light foot.
   t.driveCap=t.front?t.cap:t.cap*(1+bite*(.68+.32*t.grip)+studs*(1-t.grip)**2)
   if(t.front)frontCap+=t.cap
   // Studs and a sharper edge help the car along, but the wheels break loose
   // as easily as they would on ordinary winter tyres.
   else{rearCap+=t.cap;driveCap+=t.driveCap;hold+=t.cap*(.218+.335*t.grip)/(.258+.295*t.grip)*(1+bite*(.68+.32*t.grip))}
   snow+=t.grip
  }
  this.grip=snow*.25;this.mu=(frontCap+rearCap)/9.81
  this.shift=max(0,this.shift-dt);this.lockout=max(0,this.lockout-dt)
  // A pedal that goes down in one go empties the flywheel into the axle. The
  // shove is over in a sixth of a second and a slow squeeze never gives one.
  const push=brake||hand||reverse?0:gas
  this.pressed=min(push,approach(this.pressed,push,answer.fade,dt))
  this.jab=push-this.pressed
  // Somebody who has just had the pedal down wants the low gear to be there
  // when it goes down again. The box remembers for a second or two.
  const floored=clip((push-answer.floored[0])/(answer.floored[1]-answer.floored[0]))
  this.eager=max(floored,this.eager-dt/answer.eager)
  const {engine,gears}=this
  const final=trim?3.73:this.final
  const ratio=gears[reverse?0:this.gear]*final
  const crank=ratio*30/(PI*this.rolling)
  // The older pushrod fours lose torque sooner at high revs. Keep
  // a broader high end for the two modified builds of each engine.
  const span=this.rpm<engine.at?2940:engine.fall+trim*(2940-engine.fall)*.36
  const torque=engine.peak*(1-.18*min(engine===b230?1.28:3.1,((this.rpm-engine.at)/span)**2))
  // A little more torque at the wheels up to second gear, without
  // raising the limiter, changing the dial or speeding up the clock.
  const conversion=(gears===m40?1:1+.32*clip(1-V/6))*(1+bite*.8)
  const pull=mult*torque*ratio*.89*conversion/(this.rolling*this.mass)
  const demand=brake||hand?0:gas*pull*
   (reverse?.61*clip(1-V/8):1)*(1-.5*clip(this.shift/.13))*clip((6320-this.rpm)/380)
  // Excess wheel torque feeds rear tyre slip, engine speed and snow spray.
  const overload=max(0,demand/hold-.88)
  // Wheel overspeed in m/s. Unloading the driven axle onto ice lets
  // it run away faster. The gearing and rev limiter bound that flare.
  const rearSnow=(this.contacts[1].grip+this.contacts[3].grip)*.5
  // With one side on ice the shove would only turn the car round.
  const shove=answer.jab*this.jab*(1-clip(1.4*abs(this.contacts[1].grip-this.contacts[3].grip)))
  const freeSpin=reverse?1.8:(10.1+trim*2.67)*(1+.17*(1-rearSnow))
  const targetSpin=min(max(0,6140/crank-V),freeSpin*(1-exp(-1.35*overload)))
  this.spin=approach(this.spin,targetSpin,hand||brake?47:targetSpin>this.spin?answer.spin:14,dt)
  // Use only driven wheel overspeed for the telltale and rooster tails.
  // Neither sideways speed nor a locked axle can switch them on.
  this.powerSlip=hand||brake?0:clip((this.spin-.72)/(5.3+.095*V))
  const breakaway=clip(this.spin/(7.1+trim*2))
  // A tyre takes a moment to find clean snow again after a sudden lift.
  // Restoring all cornering force in one simulation tick makes the rear
  // axle snap straight, particularly between two throttle applications.
  this.driveUtil=approach(this.driveUtil,hand?1:breakaway,hand?31:breakaway>this.driveUtil?26:7.6,dt)
  // A stab at the throttle throws the tail out at once, towards the side the
  // car is already turning to. The throw is over in a third of a second and
  // fades as the car comes round, so a long slide is still up to the driver.
  const free=reverse||hand||brake?0:1
  this.settled=approach(this.settled,breakaway,breakaway>this.settled?4.2:9,dt)
  // Hold the wheel straight for a moment and the car goes straight, also with
  // full throttle over patches of ice. A slide takes a movement of the wheel.
  const centred=free*gas*clip(1-8*abs(this.steer))*clip(1.7-7*abs(this.slip))
  this.straight=approach(this.straight,centred,centred>this.straight?rear.settle:24,dt)
  const loosened=1-this.straight
  const side=loosened*clip(this.slip*6+(this.steer*3.2+this.omega*1.3)*clip(1-5*abs(this.slip)),-1,1)
  const thrown=free*rear.kick*max(0,breakaway-this.settled)*clip((V-1)/4)*clip(1.35-2.7*abs(this.slip))*side
  // With the wheel straight and the tail in line, the tyres keep their hold
  // sideways.
  const asked=loosened*free*clip(abs(this.steer)*5+abs(this.slip)*4)
  // Full lock and spinning wheels at walking pace: the tail walks round the nose.
  const ring=free*clip((this.spin-2)/4)*clip(abs(this.steer)*1.8-.5)*clip(1.5-V/5.5)
  // On glassy ice a small amount of slip pulls harder than spinning
  // freely. Scale the driven ellipse, so spinning doesn't buy lateral
  // grip. Packed snow keeps its launch traction as the tread digs in.
  const ice=reverse?0:clip(1-2*rearSnow)
  const biteOnIce=1+ice*(.145-.19*clip((this.spin-1.6)/(5+.13*V)))
  const dragPedal=clip(1-gas*(1+3.2*ice))
  const yaw=this.omega,engineDrag=(.08+.39*clip(V/9))*dragPedal*tune.coast
  let ax=0,ay=0,moment=0,skid=0
  for(const t of this.contacts){
   // Ackermann geometry, longitudinal and transverse velocity at each hub.
   const du=u+yaw*t.x,dv=v-yaw*t.arm
   const c=cos(t.angle),s=sin(t.angle),along=c*du-s*dv,across=s*du+c*dv
   const locked=!t.front&&hand
   const alpha=atan2(across,max(1.4,abs(along)))
   t.alpha=approach(t.alpha,alpha,17+min(44,5*abs(along)),dt)
   const a=abs(t.alpha)
   const peak=(.126+.109*t.grip)*(t.front?1:tune.tail)
   const norm=clip(a/peak)
   const brush=(1-(1-norm)**3)*(1-(.24-.13*t.grip)*clip((a-peak)*2.5))
   let fx=0
   // A friction ellipse keeps the lateral budget tied to the fraction
   // of longitudinal grip in use, even on mixed surfaces.
   const longitudinal=locked?t.cap:brake?t.cap*tune.brake:t.front?t.cap:t.driveCap*biteOnIce
   if(locked)fx=-.83*t.cap*clip(along*1.8,-1,1)
   else if(brake)fx=-(t.front?.94:.81)*longitudinal*clip(along*3,-1,1)*brake
   else if(!t.front){
    const limit=(.865+.061*breakaway+.015*trim+shove)*longitudinal
    // An open axle shares torque. Added preload on the tuned cars allows
    // the tyre with better grip to take more on a split ice/snow surface.
    const split=.5+(.21+.29*trim)*(t.driveCap/driveCap-.5)
    fx=(reverse?-1:1)*min(demand*split,limit)-engineDrag*clip(along,-1,1)*.5
    fx=clip(fx,-limit,limit)
   }
   let budget=t.cap*sqrt(max(0,1-(fx/longitudinal)**2))
   if(!t.front&&asked){
    // A spinning tyre mostly slides backwards, so little of its friction is
    // left across the car until the axle itself moves sideways.
    const lateral=abs(across)+.5
    budget*=1-asked*(1-lateral/Math.hypot(lateral,rear.scrub*this.spin))
   }
   // Loose snow thrown backwards pushes the car on. It keeps the speed up in
   // a slide and gives a quicker start. There is nothing to throw on ice.
   if(!t.front&&free)fx+=9.81*t.weight*rear.dig*breakaway*t.grip*(1-.65*clip((speed-7)/9))
   const loose=clip(this.driveUtil-breakaway)
   const fy=-sign(t.alpha)*brush*budget*(locked?.138:t.front?1:1-.47*loose)
   const F=fx*c+fy*s,B=fy*c-fx*s
   const bank=t.bank*min(1.34,.085*speed)
   ax+=F;ay+=B;moment+=F*t.x-B*t.arm-bank*t.x*sign(u)
   t.velocity=locked?0:along+(t.front?0:(reverse?-1:1)*this.spin)
   skid=max(skid,a*(t.front?.53:1))
  }
  // Oppose translational motion without reversing a nearly stopped car.
  // Shallow snow hardly slows the car. It takes a real drift to do that.
  const drag=.123+.00186*speed*speed+.088*this.grip+plough*(.4+.6*plough)*min(speed*.31,1.8)
  // The throttle that carries the car at the speed it has right now. A slide has
  // no such thing: there the pedal sets the angle, and all of it is needed.
  const coasting=(.08+.39*clip(V/9))*tune.coast
  this.cruise=approach(this.cruise,reverse?0:clip((drag+coasting)/(pull+coasting*(1+3.2*ice)),0,.55)*clip((V-.4)/2.2)*clip(1.25-3.5*abs(this.slip)),9,dt)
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
  const assist=hand?.08:(.64+.36*(1-gas)+.39*counter)*(1-.9*ring)
  // As load comes off the rear axle, let a centred rack settle on ice.
  // Leave the driver in control under power or on the handbrake.
  const settle=hand?0:clip(1-abs(this.steer)*4)*clip(1-2.6*gas)*(1-this.grip)
  const damping=.21+drift*(1.13+.66*counter)*assist+.47*settle*dynamic
  // A slide on half lock settles by itself around 35 degrees with the throttle
  // open. More lock than that is a request to go all the way round.
  const greedy=clip((this.steer*sign(slip)-.45)*2.5),flick=clip((-this.steer*sign(slip)-.2)*2.5)*drift
  const keep=hand?0:(rear.hold*clip((abs(slip)-rear.from)*1.7)*(1-ring)*(1-greedy)+rear.swap*flick)*dynamic*sign(slip)
  // With the throttle open the angle itself is slow to change, whatever the
  // yaw rate. It gives the driver time to place the car. Lifting lets go.
  const swing=yaw+(ay*u-ax*v)/max(speed*speed,9)
  const calm=hand?0:rear.calm*clip((abs(slip)-.32)*3.4)*gas*(1-flick)*(1-ring)*(1-greedy)*dynamic*swing
  let omega=yaw+dt*(moment/this.inertia+thrown-damping*yaw*(1-.7*ring)-drift*slip*assist*1.33-keep-calm-this.straight*dynamic*(rear.line*(yaw-u*this.curvature)+rear.aim*slip))
  // At walking speed blend into the non-slipping rolling constraint.
  const rolling=u*this.curvature
  const correction=(1-dynamic)*(1-exp(-dt*29))
  omega+=correction*(rolling-omega)
  ay+=correction*((-rolling*this.base*this.share-v)/dt-ay)
  this.omega=clip(omega,-2.36,2.36)
  this.ax=ax;this.ay=ay
  this.slide=clip((skid-.042)*2.91+breakaway*.23)
  this.surge=approach(this.surge,ax,ax>this.surge?19:13,dt)
  this.sway=approach(this.sway,clip(ay,-6,6),10,dt)
  // Body movement follows actual tyre forces. Tuned cars settle
  // sooner, even when accelerating harder than their stock counterpart.
  const compliance=tune.spring*(1-.073*trim)
  // An engine that lies lengthways twists the body on its springs, so the car
  // rocks to one side when the pedal goes down, before it has begun to move.
  const twist=this.jab*(.0062+.0021*trim)
  this.dRoll+=dt*((this.sway*.0138*compliance+twist-this.roll)*105-12.4*this.dRoll)/compliance
  this.dPitch+=dt*((this.surge*.0137*compliance-this.pitch)*124-14*this.dPitch)/compliance
  this.roll+=dt*this.dRoll;this.pitch+=dt*this.dPitch
  // Both the tachometer and the audio use the same crank speed. At low
  // speed the usual converter stall floor used to swallow the first part
  // of the flare. Blend between stall and coupled speed as the rear tyres
  // spin up. Do not count spin twice or rev from lateral sliding alone.
  const coupled=(V+this.spin)*crank
  const stall=engine.idle+gas*(engine.stall-engine.idle+130*trim)
  const rollingRPM=coupled+(gears===m40?260*this.jab:gas*max(115,410-13*V)+780*this.jab)
  const flare=hand||brake||reverse?0:clip(this.spin/5)*gas
  const window=flare*1580
  const transition=window>0?clip(1-abs(stall-rollingRPM)/window):0
  const converter=max(stall,rollingRPM)+.25*window*transition*transition
  // Don't skip gears when the back wheels light up on ice.
  if(reverse)this.gear=1
  else if(!this.lockout&&!hand){
   let g=this.gear
   // The short M40 first gear would otherwise upshift on wheelspin at
   // suburban speeds. Wait for the road speed to catch up with the crank.
   const wish=max(gas,this.eager),road=V*crank
   const minRoadRPM=gears===m40?2940+940*wish:2550+880*wish+760*this.eager-439*breakaway*clip(1-abs(this.steer)*4)*(1-this.eager)
   const shiftRPM=3140+wish*((trim?5000:engine.shift)-3140)
   if(g<gears.length-1&&coupled>shiftRPM&&road>minRoadRPM&&abs(slip)<.48)g++
   // Kickdown: with the pedal down the lower gear comes at once, as long as the
   // road speed leaves some room for it below the next change up.
   else if(g>1&&(road<1090+gas*617||floored>.5&&road*gears[g-1]/gears[g]<.9*minRoadRPM))g--
   // A change down under power is rev-matched and hardly interrupts the pull.
   if(g!==this.gear){this.shift=g<this.gear?.05:gears===m40?.15:.11;this.gear=g;this.lockout=.58}
  }
  // Unloaded revs rise quickly. Catching grip couples the driveline
  // again faster than an ordinary lift, independent of display FPS.
  const response=converter>this.rpm?answer.rev*(.4+.6*gas)+15*flare:9.5+9*this.driveUtil
  this.rpm=approach(this.rpm,clip(hand?stall:converter,engine.idle-30,6200),response,dt)
 }
}
