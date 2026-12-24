import * as T from './three.module.js'
import {lampSites} from './site.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function step(a,b,t){const p=clamp((t-a)/(b-a),0,1);return p*p*(3-2*p)}
const smooth=(a,b,k,dt)=>a+(b-a)*-Math.expm1(-k*dt)
// The follow camera: distance at rest, how far it falls back and climbs at
// speed, how much the lens opens (landscape and portrait) and what a shove in
// the back does to the distance and the lens, per m/s². Jab is what a stab at the
// pedal counts for in the same measure, before the car has had time to move.
const follow={rest:7.25,back:1.1,rise:.54,flat:20,tall:15,pull:.17,open:.9,jab:2.6}

// The moving camera and shutter share a filtered speed. Exposure is a fraction
// of a second, independent of how fast the phone is rendering the scene.
export function chase(){
 const vp=new T.Matrix4(),old=new T.Matrix4(),corner=new T.Vector3(),prevEye=new T.Vector3()
 const U={
  transport:{value:new T.Matrix4()},worldFromScreen:{value:new T.Matrix4()},
  eye:{value:new T.Vector3()},subject:{value:new T.Vector4()},shutter:{value:0},
  mastLights:{value:Array.from({length:4},()=>new T.Vector4())},
  airborne:{value:0},elapsed:{value:0},power:{value:0},nose:{value:new T.Vector4()},
  softness:{value:0}
 }
 let mode=1,framing=1,dolly=0,sweep=0,level=1,valid=false,stretch=0,tilt=0,shoulder=0,bounce=0,kick=0,gone=0,previousSpeed=null
 const shafts=lampSites.map(([x,y,z])=>({pos:new T.Vector3(x,y+.1,z),score:0}))
 const reset=()=>{valid=false;framing=mode;dolly=sweep=0;stretch=tilt=shoulder=bounce=kick=0;previousSpeed=null;U.shutter.value=U.softness.value=0}
 function pose(cam,dt,live,x,z,a,speed,rate,slip,heave,roll,rough,clock,touch,bodyAngle=slip,jab=0){
  const k=live?level:0
  // Slides happen at 30–40 km/h, so most of the travel is used up by then.
  // The last quarter is left for the faster road beyond the forecourt.
  const speedGain=.76*step(.8,10,speed)+.24*step(6,24,speed)
  stretch=live?smooth(stretch,k*speedGain,5.6,dt):0
  // Small lateral weight shift and suspension reaction, never white-noise shake.
  const turn=clamp(rate*.28+slip*.61,-1,1)
  tilt=smooth(tilt,stretch*(turn*.014+roll*.039),5.2,dt)
  shoulder=smooth(shoulder,stretch*turn*.52,5.3,dt)
  const accel=previousSpeed===null||dt<=0?0:clamp((speed-previousSpeed)/dt,-5,5)
  previousSpeed=live?speed:null
  // The car leaves the camera behind the moment the throttle opens, and the
  // camera catches up slowly. That is felt long before the needle has moved.
  const shove=k*(accel*(accel>0?step(-.6,1.2,speed):step(.6,5,speed))+follow.jab*jab)
  kick=smooth(kick,shove,Math.abs(shove)>Math.abs(kick)?jab>.1?17:9.5:3.4,dt)
  bounce=smooth(bounce,k*(heave*.52+rough*.014*Math.sin(clock*20.36)),10,dt)
  // Packed snow is never quite flat. The ripples follow the distance driven,
  // so they come faster with the speed and stop when the car does.
  if(live)gone+=speed*dt
  const ripple=stretch*(.55+.45*Math.sin(gone*.37))
  // Frame the actual bottom of the rear tyres, reserving room for the
  // instrument pod in landscape. Distance, pitch and field of view travel
  // together. The shoulder eases outward under slip, then settles slowly.
  const portrait=cam.aspect<1
  const sa=Math.sin(a),ca=Math.cos(a)
  framing=smooth(framing,mode,6,dt)
  if(!live){
   const fov=portrait?67:49.6
   if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   const radius=portrait?5.56*Math.max(1.3,.864/cam.aspect):5.64
   cam.position.set(x+sa*radius,1.435,z+ca*radius)
   cam.lookAt(x,.777,z)
   return
  }
  const near=Math.max(0,1-framing),wide=Math.max(0,framing-1)
  // Low and close at rest, further back the faster the car goes. The height
  // follows so that the road stays visible over the roof of a tall estate.
  const movement=(.3*step(.5,5.4,speed)+.7*step(.55,12.4,speed))*(.45+.55*Math.min(k,1))
  dolly=smooth(dolly,movement,movement>dolly?4.7:2.1,dt)
  // A camera trailing a turn can see more of the flank than the slip
  // suggests. Measure the broadside relative to the actual camera heading.
  const angleGain=step(.04,.82,Math.abs(Math.sin(bodyAngle)))
  sweep=smooth(sweep,angleGain,angleGain>sweep?7:2.8,dt)
  const handset=touch&&!portrait
  const panoramic=step(1.8,2.4,cam.aspect)
  // The lens opens as the camera falls back. Both make the ground at the
  // edges rush past sooner, and the car gets smaller the faster it goes.
  const fov=(portrait?62:44.6-3.4*panoramic)+stretch*(portrait?follow.tall:follow.flat)+kick*follow.open
            +wide*3.9-near*1.7+sweep*(portrait?4.5:1.3)
  if(Math.abs(cam.fov-fov)>.002){cam.fov=fov;cam.updateProjectionMatrix()}
  const r0=follow.rest-.41*panoramic+2.18*wide-.4*near
  const radius=r0+dolly*(follow.back-.35*near-.2*wide)
           +sweep*(portrait?2.45:.61)+kick*follow.pull
  const r=portrait?Math.max(radius,(radius-2.44)*.67/cam.aspect+2.44):radius
  const eyeHeight=(handset?1.56:1.64)+wide*1.24-.24*near
           +dolly*(follow.rise-.25*near-.5*wide)+sweep*.25
  const height=eyeHeight+bounce-kick*.016
  const pan=shoulder*(portrait?.42:.84)
  cam.position.set(x+sa*r+ca*pan,height,z+ca*r-sa*pan)
  const bottom=(handset?.637:portrait?.659:.755)-.004*dolly
  const tangent=Math.tan(fov*Math.PI/360)
  // Compensate for acceleration pitch at the bumper so braking into a
  // bank cannot drop the car behind the controls.
  const depression=Math.atan2(height-.06-bounce*.24,r-2.24)-Math.atan((bottom-.5)*2*tangent)
  const pitch=clamp(depression,.06,.34)
  const aim=4.2+dolly*3.86
  cam.lookAt(x-sa*aim,height-(r+aim)*Math.tan(pitch),z-ca*aim)
  cam.rotateX(ripple*.0021*Math.sin(gone*5.9))
  cam.rotateZ(tilt+ripple*.0026*Math.sin(gone*4.1+1.3))
 }
 function update(cam,dt,live,x,z,yaw,speed,time,beam,snow){
  cam.updateMatrixWorld()
  vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  U.worldFromScreen.value.copy(vp).invert()
  U.transport.value.multiplyMatrices(old,U.worldFromScreen.value)
  U.shutter.value=(valid&&live&&stretch>.065&&dt>.001&&prevEye.distanceToSquared(cam.position)<15)?
   Math.min(3.5,.024*stretch/dt):0
  U.softness.value=live?stretch:0
  old.copy(vp);prevEye.copy(cam.position);valid=live
  U.eye.value.copy(cam.position);U.elapsed.value=time
  U.airborne.value=snow;U.power.value=beam
  const s=Math.sin(yaw),c=Math.cos(yaw)
  U.nose.value.set(x,z,-s,-c)
  // Project the whole swept silhouette instead of assuming the tailgate is
  // centred. This also protects the car when it is sliding sideways.
  let x0=1,y0=1,x1=0,y1=0
  for(let i=0;i<8;i++){
   const j=i&1?.984:-.984,k=i&2?2.616:-2.616
   corner.set(x+c*j+s*k,i&4?1.77:-.05,z-s*j+c*k).applyMatrix4(vp)
   const u=corner.x*.5+.5,v=corner.y*.5+.5
   x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)
  }
  U.subject.value.set((x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2)
  for(const light of shafts){
   corner.copy(light.pos);corner.y*=.54;corner.applyMatrix4(vp)
   light.score=(light.pos.distanceToSquared(cam.position)+25)*(1+Math.max(0,Math.abs(corner.x)-1)*3)*(corner.z>1?25:1)
  }
  shafts.sort((a,b)=>a.score-b.score)
  for(let i=0;i<4;i++){
   const light=shafts[i],q=light.pos
   U.mastLights.value[i].set(q.x,q.y,q.z,(q.y>10?1:.6)*(1-step(2900,7800,light.score)))
  }
 }
 return {pose,update,U,reset,set view(i){mode=i},get view(){return mode},get intensity(){return level},get stretch(){return stretch},set intensity(n){level=n;reset()}}
}
export const opticsGLSL=`
uniform highp sampler2D distZ;
uniform mat4 transport,worldFromScreen;
uniform vec4 subject,mastLights[4],nose;
uniform vec3 eye;
uniform float shutter,airborne,elapsed,power,softness,day,night,storm;
vec3 movingExposure(vec3 original,float z){
 if(shutter<.001)return original;
 vec2 p=vUV-.5;
 float inFocus=smoothstep(.15,.55,length(p*vec2(1.19,1.04)));
 float around=smoothstep(.003,.084,max(abs(vUV.x-subject.x)-subject.z,abs(vUV.y-subject.y)-subject.w));
 if(around*inFocus<.01)return original;
 vec4 oldClip=transport*vec4(vUV*2.-1.,z*2.-1.,1.);
 vec2 travel=(oldClip.xy/max(.01,oldClip.w)*.5+.5-vUV)*shutter;
 vec2 shift=travel*min(1.,.049/max(.0001,length(travel)))*around*inFocus;
 if(length(shift*vec2(textureSize(picture,0)))<.8)return original;
 // Every pixel starts at its own point along the way. A handful of samples
 // then melt together instead of showing as a row of copies.
 #ifdef DEPTH_DETAIL
  const int samples=11;
 #else
  const int samples=7;
 #endif
 float start=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 sum=vec3(0.);
 for(int i=0;i<samples;i++)sum+=textureLod(picture,clamp(vUV+shift*((float(i)+start)/float(samples)-.5),.0001,.9999),0.).rgb;
 return sum/float(samples);
}
// Ray distance to a finite pool of light. Intersect the actual scene depth
// to keep aerosol glow behind cars, canopies and other foreground objects.
vec3 scattering(float z){
 vec4 unproject=worldFromScreen*vec4(vUV*2.-1.,z*2.-1.,1.);
 vec3 path=unproject.xyz/max(.00001,unproject.w)-eye;
 float farZ=length(path);
 vec3 ray=path/max(.01,farZ);
 float fog=.47+airborne*.54+storm*.43;
 float warmth=0.;
 float horizontal=max(.001,dot(ray.xz,ray.xz));
 for(int i=0;i<4;i++){
   if(mastLights[i].w==0.)continue;
   vec3 L=mastLights[i].xyz-eye;
   float t=dot(L.xz,ray.xz)/horizontal;
   if(t<=0.||t>=99.)continue;
   float height=L.y-t*ray.y;
   float r=length(t*ray.xz-L.xz);
   float cone=.81+clamp(height,0.,20.)*.60;
   float distFog=1.-smoothstep(42.,99.,t);
   if(r<cone*2.7&&height>-.32&&farZ-t> -cone){
    float visible=smoothstep(-cone,cone,farZ-t);
    float h=max(.0,height);
    float beam=exp(-2.41*r*r/(cone*cone))+.13*exp(-r*r/(cone*cone*2.));
    float pool=beam*visible*distFog*(.12+.92*exp(-h*.195))*smoothstep(-.32,.38,height);
    warmth+=pool*mastLights[i].w*min(1.,t*.123);
   }
 }
 vec3 result=vec3(.37,.205,.088)*warmth*fog*(1.-.95*day);
 // The near beam is thin on dipped headlights. A high beam illuminates
 // an expanding volume, including in an oblique view of the car.
 if(airborne>.01){
   vec3 A=eye-vec3(nose.x,.685,nose.y);
   float endZ=min(43.,farZ);
   float fogLight=0.;
   for(int i=0;i<5;i++){
    float s=(float(i)+.51)*.2;
    vec3 v=A+ray*(s*endZ);
    float ahead=dot(v.xz,nose.zw)-2.46;
    if(ahead<=0.)continue;
    float side=abs(dot(v.xz,vec2(nose.w,-nose.z)));
    float w=max(0.,ahead);
    float falloff=v.y+w*(.078-.061*power);
    vec2 spread=vec2(.31+w*.217,.139+w*(.061+.041*power));
    vec2 q=vec2(max(.0,side-.54),falloff)/spread;
    fogLight+=smoothstep(0.,2.,ahead)*exp(-dot(q,q)*1.5-w*.093);
   }
   result+=vec3(.98,.81,.56)*fogLight*endZ*(.0011+.00284*power)*airborne*(1.-.84*day);
 }
 return result;
}
`
