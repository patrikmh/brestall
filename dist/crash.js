import {overlap,bump,slipOff} from './collide.js'

// What happens when the car runs into something: it bounces, it is turned round
// by a knock on a corner, light things fly and parked cars are pushed along.
// Only numbers in and out. How it looks and sounds is up to the game.
const {abs,cos,exp,hypot,max,min,sin,sqrt}=Math
// low and top: how high up it reaches. hard: how much of the crash the car has
// to take itself. made: what it sounds like.
export const firm={
 wall:{low:0,top:3,hard:1,made:'metal'},truck:{low:.35,top:3,hard:1,made:'metal'},machine:{low:0,top:3,hard:.95,made:'metal'},pump:{low:0,top:1.7,hard:.9,made:'metal'},
 mast:{low:0,top:3,hard:1,made:'pole'},post:{low:0,top:3,hard:.95,made:'pole'},pole:{low:0,top:3,hard:1,made:'tree'},tree:{low:0,top:3,hard:.9,made:'tree'},
 rail:{low:.3,top:1,hard:.8,made:'metal'},kerb:{low:0,top:.36,hard:.75,made:'stone'},shelter:{low:0,top:2.4,hard:.7,made:'shed'},
 logs:{low:0,top:2.2,hard:1,made:'wood'},rock:{low:0,top:.9,hard:1,made:'stone'},fence:{low:.1,top:1.1,hard:.55,made:'wood'},jetty:{low:.2,top:.55,hard:.85,made:'wood'},
 guard:{low:.38,top:.84,hard:.66,made:'rail'},bollard:{low:0,top:1.15,hard:.85,made:'pole'},stones:{low:0,top:.9,hard:.9,made:'stone'},
 bale:{low:0,top:1.2,hard:.35,made:'snow'},straw:{low:0,top:2.4,hard:.2,made:'twigs'},angler:{low:0,top:1.2,hard:.1,made:'snow'},
 heap:{low:0,top:1.2,hard:.2,made:'snow'},hedge:{low:0,top:1.1,hard:.14,made:'twigs'},car:{low:.28,top:1.05,hard:.62,made:'metal'}
}
// How much a loose thing says about itself in the car, by its mass.
export const heft=mass=>sqrt(mass/(mass+420))
// Steel springs back from a tap and folds in a crash.
const spring=v=>.07+.25*exp(-v*.42)
// The size of a car as the crashes see it, from its measures. The nose is as
// far in front of the middle of the wheels as nose says.
export function formOf(model,spec,chassis){
 const nose=spec.nose??spec.length/2
 return {w:spec.width/2,l:spec.length/2,mid:spec.length/2-nose,nose,tail:spec.length-nose,mass:chassis.mass,turn:chassis.inertia,offset:chassis.offset,long:model%10===5}
}
// A crushed nose takes up less room, so the car can stand close to the wall
// that did it.
export function crumpled(form,nose,rear){const n=form.nose-nose,t=form.tail-rear,l=(n+t)/2;return {...form,nose:n,tail:t,l,mid:l-n}}
// nearby(x,z): what stands firm near a place, as centre, half size, kind and how
// it is turned.
// loose: see breakables.js. parked: cars that can be pushed, as boxes with a
// mass. ground: how high up the car stands.
// ice: how slippery it is at a place, from 0 on snow to 1 on bare ice.
export function createCrash({nearby=()=>[],loose=null,parked=[],ground=()=>0,ice=()=>0}={}){
 const hits=[],me={},still={x:0,z:0,w:0,l:0,yaw:0}
 for(const p of parked)Object.assign(p,{home:[p.x,p.z,p.yaw],vx:0,vz:0,omega:0,turn:p.turn??1.7,moving:false,struck:0})
 const lay=o=>{still.x=o[0];still.z=o[1];still.w=o[2];still.l=o[3];still.yaw=o[5]??0}
 // The car as a box, and where its weight is.
 function pose(car,form){
  const s=sin(car.yaw),c=cos(car.yaw)
  me.x=car.x+s*form.mid;me.z=car.z+c*form.mid;me.cx=car.x-s*form.offset;me.cz=car.z-c*form.offset
  me.w=form.w;me.l=form.l;me.yaw=car.yaw;me.vx=car.vx;me.vz=car.vz;me.omega=car.omega;me.mass=form.mass;me.turn=form.turn;me.long=form.long
  return me
 }
 const shift=(car,x,z)=>{car.x+=x;car.z+=z;me.x+=x;me.z+=z;me.cx+=x;me.cz+=z}
 // The bounce works on the middle of the weight.
 const bodyOf=()=>({x:me.cx,z:me.cz,vx:me.vx,vz:me.vz,omega:me.omega,mass:me.mass,turn:me.turn})
 function take(car,b){car.vx=me.vx=b.vx;car.vz=me.vz=b.vz;car.omega=me.omega=max(-3.6,min(3.6,b.omega))}
 // Where on the car it was, seen from the car: right, height and back.
 function note(car,h,speed,kind,what,force,o=null){
  const s=sin(car.yaw),c=cos(car.yaw),dx=h.x-car.x,dz=h.z-car.z
  const hit={u:dx*c-dz*s,v:dx*s+dz*c,nu:h.nx*c-h.nz*s,nv:h.nx*s+h.nz*c,x:h.x,z:h.z,wide:h.wide,speed,force,kind,low:what.low,top:what.top,made:what.made,along:abs(me.vx*h.nz-me.vz*h.nx),wx:h.nx,wz:h.nz,o};hits.push(hit);return hit
 }
 function solid(car,h,kind,bounce=null){
  shift(car,h.nx*h.depth,h.nz*h.depth)
  const b=bodyOf(),v=bump(b,null,h,{bounce:bounce??spring(6),grip:kind==='heap'?.5:.3})
  if(v>0)take(car,b)
  return v
 }
 // How fast the car goes into something at the place where they meet.
 const into=h=>-((me.vx+me.omega*(h.z-me.cz))*h.nx+(me.vz-me.omega*(h.x-me.cx))*h.nz)
 // It broke. That costs the car some of its speed, and no more.
 function through(car,h,most){
  const v=into(h),arm=h.nx*(h.z-me.cz)-h.nz*(h.x-me.cx),b=bodyOf(),j=min(most,.6*v/(1/me.mass+arm*arm/(me.mass*me.turn)))
  b.vx+=h.nx*j/me.mass;b.vz+=h.nz*j/me.mass;b.omega+=arm*j/(me.mass*me.turn);take(car,b);return v
 }
 // A mirror can clip a post while the door clears it. Probe the actual
 // housings without adding their width or a second impulse to the car.
 function checkMirrors(car,pods,obstacle,kind){
  const what=firm[kind]??firm.wall
  if(what.made==='snow'||what.made==='twigs')return
  const dx=obstacle.x-car.x,dz=obstacle.z-car.z,reach=obstacle.w+obstacle.l+2
  if(dx*dx+dz*dz>reach*reach)return
  const c=cos(car.yaw),s=sin(car.yaw)
  for(const pod of pods){
   if(pod.part.gone||pod.low>what.top||pod.top<what.low)continue
   pod.x=car.x+pod.u*c+pod.v*s;pod.z=car.z-pod.u*s+pod.v*c;pod.yaw=car.yaw
   const vx=me.vx-(obstacle.vx||0)+me.omega*(pod.z-me.cz)
   const vz=me.vz-(obstacle.vz||0)-me.omega*(pod.x-me.cx)
   if((vx*vx+vz*vz)*what.hard**2<16)continue
   const h=overlap(pod,obstacle,vx,vz)
   if(!h)continue
   const speed=-vx*h.nx-vz*h.nz,force=speed*what.hard
   if(force>=4)note(car,h,speed,kind,what,force).mirror=pod.side
  }
 }
 // One look at everything that stands firm near the car.
 const met=[]
 function firmly(car,round,pods){
  let any=false;if(!round)met.length=0
  for(const o of nearby(me.x,me.z)){
   if(o.off||o.loose)continue
   lay(o)
   if(!round&&pods?.length)checkMirrors(car,pods,still,o[4]??'wall')
   let h=overlap(me,still,me.vx,me.vz);if(h&&o[2]<.9&&o[3]<.9)h=slipOff(me,h);if(!h)continue
   const kind=o[4]??'wall',what=firm[kind]??firm.wall,rough=hypot(me.vx,me.vz)
   // give: how fast it has to be hit to break. take: the push that costs.
   if(o.give&&into(h)>o.give){o.off=true;const v=through(car,h,o.take??0);note(car,h,v,kind,what,v*what.hard*.4,o).broke=true;continue}
   any=true
   // Each thing gets to push back once. After that it only keeps the car out.
   if(met.includes(o)){if(h.depth>.004)shift(car,h.nx*h.depth,h.nz*h.depth);continue}
   met.push(o);const v=solid(car,h,kind,what.hard<.3?.04:spring(rough))
   if(v>.05)note(car,h,v,kind,what,v*what.hard,o)
  }
  return any
 }
 // Call this for every small step of the car. It is moved out of what it hit.
 // In a corner the way out of one thing can lead into the next, so it looks
 // again until it is free of them all.
 function touch(car,form,pods=null){
  hits.length=0;pose(car,form)
  for(let round=0;round<3&&firmly(car,round,pods);round++);
  loose?.meet(me,(h,v,t)=>{
   if(!t.gives){const w=solid(car,h,t.kind,.05);if(w>.05)note(car,h,w,t.kind,firm[t.kind]??firm.kerb,w*.4);return}
   if(!t.take||v<=0)return
   // Pulling it out of the snow takes some of the speed.
   const rx=h.x-me.cx,rz=h.z-me.cz,arm=h.nx*rz-h.nz*rx,all=v/(1/me.mass+arm*arm/(me.mass*me.turn)),j=min(t.take,.6*all),b=bodyOf()
   b.vx+=h.nx*j/me.mass;b.vz+=h.nz*j/me.mass;b.omega+=arm*j/(me.mass*me.turn);take(car,b)
   if(t.kind==='shelter')note(car,h,v,t.kind,firm.shelter,v*firm.shelter.hard)
  })
  for(const p of parked){
   if(abs(p.x-me.x)>6||abs(p.z-me.z)>6)continue
   if(pods?.length)checkMirrors(car,pods,p,'car')
   const h=overlap(me,p,me.vx-p.vx,me.vz-p.vz);if(!h)continue
   const share=.35;shift(car,h.nx*h.depth*share,h.nz*h.depth*share);p.x-=h.nx*h.depth*(1-share);p.z-=h.nz*h.depth*(1-share)
   const b=bodyOf(),v=bump(b,p,h,{bounce:spring(hypot(me.vx-p.vx,me.vz-p.vz)),grip:.35})
   p.moving=true;if(v>0)take(car,b)
   if(v>.05){p.struck=max(p.struck,v);p.hit={x:h.x,z:h.z,nx:-h.nx,nz:-h.nz,wide:h.wide,speed:v};note(car,h,v,'car',firm.car,v*firm.car.hard)}
  }
  return hits
 }
 // Parked cars that have been pushed slide on until the tyres have stopped them.
 function slide(dt){
  let any=false
  for(const p of parked){
   if(!p.moving)continue
   any=true
   // Somebody drives this one, see rivals.js.
   if(p.pilot)p.pilot(p,dt)
   else{
   // Locked wheels. On bare ice there is little to stop them, and a car that
   // still turns while it slides keeps doing so.
   const slick=1-.72*ice(p.x,p.z),v=hypot(p.vx,p.vz),k=v>1e-4?max(0,1-3.1*slick*dt/v):0,w=abs(p.omega),q=w>1e-4?max(0,1-2.4*slick*dt/w):0
   p.vx*=k;p.vz*=k;p.omega*=q;p.x+=p.vx*dt;p.z+=p.vz*dt;p.yaw+=p.omega*dt
   }
   for(const o of nearby(p.x,p.z)){
    // Cars are among the obstacles too, and this one is not in its own way.
    // How they meet each other comes further down.
    if(o.off||o.loose)continue
    lay(o)
    const h=overlap(p,still,p.vx,p.vz);if(!h)continue
    p.x+=h.nx*h.depth;p.z+=h.nz*h.depth;const s=bump(p,null,h);if(s>1){p.struck=max(p.struck,s);p.hit={x:h.x,z:h.z,nx:h.nx,nz:h.nz,wide:h.wide,speed:s}}
   }
   // It takes down what stands loose in its way, like the player's car does.
   if(p.pilot&&loose){p.cx=p.x;p.cz=p.z;loose.meet(p,(h,v,t)=>{
    if(!t.gives){p.x+=h.nx*h.depth;p.z+=h.nz*h.depth;bump(p,null,h);return}
    const j=min(t.take,.6*v*p.mass)/p.mass;p.vx+=h.nx*j;p.vz+=h.nz*j
   })}
   for(const o of parked){
    if(o===p||abs(o.x-p.x)>6||abs(o.z-p.z)>6)continue
    const h=overlap(p,o,p.vx-o.vx,p.vz-o.vz);if(!h)continue
    p.x+=h.nx*h.depth/2;p.z+=h.nz*h.depth/2;o.x-=h.nx*h.depth/2;o.z-=h.nz*h.depth/2;o.moving=true
    const s=bump(p,o,h);if(s>.5){for(const [c,k] of [[p,1],[o,-1]]){c.struck=max(c.struck,s);c.hit={x:h.x,z:h.z,nx:h.nx*k,nz:h.nz*k,wide:h.wide,speed:s}}}
   }
   if(hypot(p.vx,p.vz)<.02&&abs(p.omega)<.02){p.vx=p.vz=p.omega=0;p.moving=false}
  }
  return any
 }
 // Once a picture: what is loose moves on, pushes back and marks the car.
 function settle(dt,car,form,cam){
  slide(dt)
  if(!loose)return none
  pose(car,form);me.low=ground(car.x,car.z);me.jx=me.jz=me.jt=0
  const list=loose.update(dt,me,cam)
  if(me.jx||me.jz||me.jt){
   car.vx+=me.jx/me.mass;car.vz+=me.jz/me.mass
   const s=sin(car.yaw),c=cos(car.yaw),spin=me.jt/(me.mass*me.turn);car.omega=max(-3.6,min(3.6,car.omega+max(-1.2,min(1.2,spin))))
  }
  return list
 }
 const none=[]
 function reset(){for(const p of parked){[p.x,p.z,p.yaw]=p.home;p.vx=p.vz=p.omega=p.struck=0;p.moving=false;p.hit=null}loose?.reset()}
 return {touch,settle,slide,reset,parked,loose}
}

// Resolve the soft outer bank with the current car's footprint. Each end
// of the capsule follows its bumper, including any permanent crush. A
// glancing blow can shed tangential speed but cannot add kinetic energy.
export function bankContact(me,form,plan){
 const fx=-sin(me.yaw),fz=-cos(me.yaw),rx=-fz,rz=fx
 const radius=form.w,front=form.nose-radius,rear=radius-form.tail
 let impact=0
 for(let j=0;j<3;j++){
  const along=j===0?form.offset:j===1?rear:front
  const x=me.x+along*fx,z=me.z+along*fz,depth=radius-plan.inside(x,z)
  if(depth<=0)continue
  const dx=plan.inside(x+.5,z)-plan.inside(x-.5,z),dz=plan.inside(x,z+.5)-plan.inside(x,z-.5)
  const length=hypot(dx,dz)
  if(length<.00001)continue
  const nx=dx/length,nz=dz/length,arm=-(along-form.offset)*(rx*nx+rz*nz)
  me.x+=nx*depth;me.z+=nz*depth
  const hit=-(nx*me.vx+nz*me.vz+arm*me.omega)
  if(hit<=0)continue
  impact=max(impact,hit)
  const bounce=.14*(1-exp(-hit*.52))
  const impulse=hit*(1+bounce)/(1+arm*arm/form.turn)
  me.vx+=impulse*nx;me.vz+=impulse*nz
  me.omega+=arm*impulse/form.turn
  // Tangential impulse at the same point, bounded by the normal impulse.
  const lever=(along-form.offset)*(rx*nz-rz*nx)+radius
  const slide=me.vz*nx-me.vx*nz+lever*me.omega
  const scuff=limitFriction(slide/(1+lever*lever/form.turn),.18*impulse)
  me.vx+=nz*scuff;me.vz-=nx*scuff
  me.omega=max(-2.36,min(2.36,me.omega-lever*scuff/form.turn))
 }
 return impact
}
const limitFriction=(v,limit)=>max(-limit,min(limit,v))

// Fractional time is retained across frames, not rounded up at each vsync.
// The renderer limits the duration of a stall before feeding this clock.
export function drivingClock(){
 let ticks=0
 return {
  reset(){ticks=0},
  advance(dt,step){
   ticks+=dt*120
   const count=Math.floor(ticks+1e-8)
   ticks-=count
   for(let j=0;j<count;j++)step(1/120)
   return count/120
  }
 }
}
