import {Cycles} from './cycles.js?v=42'
import {Texture} from './sampler.js?v=42'

// The recorded engine woven into the one that is worked out in engine.js. That
// one knows how loud each car is, how dark its pipes are and what the pedal
// does. The recordings know how uneven a real engine is. So both are divided
// into bands, and in every band the recording gets the strength of the other.
// Its ignitions are laid on top of the calculated ones, or a four would sound
// like an eight.
const {PI,abs,atan2,cos,exp,floor,max,min,round,sin,sqrt,tan}=Math
const tau=2*PI
// Where the bands meet, in hertz, and how much of each side is heard. Low down
// the two keep step and add up. Further up they would only disturb each other.
// Standing still a recorded engine is mostly rattle without a beat of its own,
// so there the beat is left to the other one.
const edges=[150,340,760,1700,3800]
const own=[.62,.36,.32,.32,.34,.36],taped=[.46,.82,.97,.97,.96,.95]
const ownIdle=[1,.92,.84,.78,.70,.64],tapedIdle=[.10,.36,.56,.66,.74,.80]
const every=32
const mix=(a,b,t)=>a+(b-a)*t

// Divides a sound in two at a time: what is below an edge, and what goes on.
class Split{
 constructor(rate){
  this.k=edges.map(hz=>{const g=tan(PI*min(.45,hz/rate)),a=1/(1+g*(g+2));return [a,g*a,g*g*a]})
  this.u=new Float64Array(edges.length);this.v=new Float64Array(edges.length);this.out=new Float64Array(edges.length+1)
 }
 step(x){
  const {u,v,out,k}=this
  for(let i=0;i<k.length;i++){
   const [a,b,c]=k[i],q=x-v[i],band=a*u[i]+b*q,low=v[i]+b*u[i]+c*q
   u[i]=2*band-u[i];v[i]=2*low-v[i];out[i]=low;x-=2*band+low
  }
  out[k.length]=x
 }
}

// Puts the bands together again. Every other one comes out upside down, and what
// is ready has to be delayed as much as the filters above it do.
class Join{
 constructor(rate){this.g=edges.map(hz=>{const g=tan(PI*min(.45,hz/rate));return g/(1+g)});this.z=new Float64Array(edges.length)}
 step(bands){
  const {g,z}=this,n=g.length;let y=bands[0]
  for(let i=1;i<n;i++){const v=(y-z[i])*g[i],low=v+z[i];z[i]=low+v;y=2*low-y+(i&1?-bands[i]:bands[i])}
  return y+(n&1?-bands[n]:bands[n])
 }
}

export class Weave{
 constructor(rate){
  this.rate=rate;this.dt=1/rate
  this.mine=new Split(rate);this.tape=new Split(rate);this.join=new Join(rate)
  const n=edges.length+1;this.p=new Float64Array(n);this.q=new Float64Array(n);this.gain=new Float64Array(n);this.want=new Float64Array(n);this.keep=new Float64Array(n);this.both=new Float64Array(n)
  // The strength is taken over some hundredths of a second, so that it follows
  // the pedal but not every single stroke.
  const lag=t=>1-exp(-1/(rate*t))
  this.lag=lag(.030/4);this.glide=lag(.005/4);this.slow=lag(.024/4);this.toneLag=lag(.048);this.gateLag=lag(.0024)
  this.turnLag=1-exp(-every/(rate*.12))
  this.heardLag=lag(.045);this.makeLag=lag(.035)
  this.use(null)
 }
 use(bank){
  this.bank=bank;this.arrived=0;this.tone=0;this.gate=1;this.count=this.skip=0
  this.c=this.s=this.d=this.e=this.lean=0
  this.make=1;this.due=this.got=0
  this.p.fill(0);this.q.fill(0);this.gain.fill(0);this.want.fill(0)
  this.load=bank?new Cycles(bank,bank.load,1789):null;this.coast=bank?new Cycles(bank,bank.coast,4021):null
  this.idle=bank?new Texture({...bank,loops:{idle:bank.idle}},'idle',this.rate):null
  // Seconds from one ignition to the next where the idle was recorded.
  this.beat=bank?120/(bank.idle[2]*bank.cylinders):0
 }
 // x: the engine as it is worked out. turn: ignitions since the start, with the
 // part of a turn that has gone since the last one. hz: ignitions in a second.
 // gas: the pedal. burn: how well the last one burned. up: how far it has come
 // from standing still, from 0 to 1.
 step(x,turn,hz,gas,burn,up){
  if(!this.bank)return x
  if(this.arrived<1)this.arrived=min(1,this.arrived+this.dt*3)
  this.tone+=this.toneLag*(gas-this.tone);this.gate+=this.gateLag*(min(1,.25+.75*burn)-this.gate)
  const at=turn-this.lean,open=sqrt(this.tone),shut=sqrt(1-this.tone);let y=0
  if(up>.002){
   if(open>.04)y+=this.load.step(at,hz,this.dt)*open
   if(shut>.04)y+=this.coast.step(at,hz,this.dt)*shut
   y*=up
  }
  if(up<.998)y+=this.idle.step(hz*this.beat)*(1-up)
  const {mine,tape,p,q,gain,keep,both,gate}=this,m=mine.out,t=tape.out,n=m.length
  mine.step(x);tape.step(y)
  // The rest of the reckoning is not needed for every sample.
  if(--this.skip<=0){
   this.skip=4
   // Where in the turn the note has its top, on either side.
   const a=tau*(turn-floor(turn)),u=cos(a),v=sin(a),{want,lag,glide,slow}=this
   this.c+=slow*(m[0]*u-this.c);this.s+=slow*(m[0]*v-this.s);this.d+=slow*(t[0]*u-this.d);this.e+=slow*(t[0]*v-this.e)
   for(let i=0;i<n;i++){p[i]+=lag*(m[i]*m[i]-p[i]);q[i]+=lag*(t[i]*t[i]-q[i]);gain[i]+=glide*(want[i]-gain[i])}
   if(--this.count<=0)this.steer(up)
  }
  for(let i=0;i<n;i++)both[i]=m[i]*keep[i]+t[i]*gain[i]*gate
  return x+this.arrived*(this.join.step(both)-x)
 }
 // The inlet and the branches of the exhaust are worked out in step with the
 // calculated strokes, and add to them. They meet the recorded ones by chance,
 // and a V6 at full throttle came out three decibels too weak. What is lost
 // that way is made up for, so that the car is as loud as it was meant to be.
 // plain: without the recording. woven: with it. rest: what is added to both.
 match(plain,woven,rest){
  if(!this.bank)return woven+rest
  const a=plain+rest,b=woven*this.make+rest
  this.due+=this.heardLag*(a*a-this.due);this.got+=this.heardLag*(b*b-this.got)
  this.make=max(.7,min(1.8,this.make*(1+this.makeLag*(this.due-this.got)/(this.due+this.got+1e-7))))
  return b
 }
 // What it aims for, some hundred times a second.
 steer(up){
  const {want,keep,p,q}=this;this.count=every/4
  for(let i=0;i<want.length;i++){want[i]=min(16,sqrt(p[i]/(q[i]+1e-9)))*mix(tapedIdle[i],taped[i],up);keep[i]=mix(ownIdle[i],own[i],up)}
  // The recording is moved until its tops are where the others are, a little
  // at a time and the shortest way. Quicker while hardly any of it is heard.
  if(p[0]>1e-8){const miss=(atan2(this.s,this.c)-atan2(this.e,this.d))/tau;this.lean+=(this.arrived<.1?1:this.turnLag*(up<.3?4:1))*(miss-round(miss))}
 }
}

// What is heard when the key is turned: the starter works, the engine catches,
// and the recording gives way to the engine that runs.
const rise=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export class Start{
 constructor(rate){this.rate=rate;this.dt=1/rate;this.past=-1;this.hurry=0}
 begin(){this.past=0;this.hurry=0}
 stop(){this.past=-1}
 get on(){return this.past>=0}
 // Whoever steps on it at once gets there sooner.
 step(motor,bank,gas){
  const t=this.past;this.past+=this.dt
  if(gas>.2)this.hurry=min(1,this.hurry+4*this.dt)
  if(t>3||this.hurry>=1)this.past=-1
  if(!bank)return motor*max(rise(.3,.9,t),this.hurry)
  const [from,length,caught]=bank.start,q=t*bank.rate,d=bank.data
  motor*=max(rise(caught+.45,caught+1.3,t),this.hurry)
  if(q<length-2){const i=from+q,j=i|0;motor+=(d[j]+(d[j+1]-d[j])*(i-j))*bank.unit*.8*(1-rise(caught+.7,caught+1.6,t))*(1-this.hurry)}
  return motor
 }
}
