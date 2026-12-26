import * as T from './three.module.js'
import {lampSites} from './site.js'
import {free,above} from './sightline.js'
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
  softness:{value:0},cabin:{value:0},
  // Where the wheels are and how far they turn while the shutter is open.
  viewAll:{value:vp},wheelAt:{value:Array.from({length:4},()=>new T.Vector4())},wheelTurn:{value:Array.from({length:4},()=>new T.Vector4())},turning:{value:0}
 }
 let inside=false,mode=1,framing=1,dolly=0,sweep=0,level=1,valid=false,stretch=0,tilt=0,shoulder=0,bounce=0,kick=0,gone=0,previousSpeed=null,room=1,climb=0,ground=null,hit=0,since=0,lean=0,lift=0,slope=0
 const shafts=lampSites.map(lamp=>({lamp,pos:new T.Vector3(lamp[0],lamp[1]+.1,lamp[2]),score:0}))
 const reset=()=>{valid=false;framing=mode;dolly=sweep=0;stretch=tilt=shoulder=bounce=kick=climb=hit=0;room=1;previousSpeed=null;U.shutter.value=U.softness.value=0}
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
   cam.position.y+=lift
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
            +wide*3.9-near*1.7+sweep*(portrait?4.5:1.3)+11*(1-room)
  if(Math.abs(cam.fov-fov)>.002){cam.fov=fov;cam.updateProjectionMatrix()}
  const r0=follow.rest-.41*panoramic+2.18*wide-.4*near
  const radius=r0+dolly*(follow.back-.35*near-.2*wide)
           +sweep*(portrait?2.45:.61)+kick*follow.pull
  const far=portrait?Math.max(radius,(radius-2.44)*.67/cam.aspect+2.44):radius,side=shoulder*(portrait?.42:.84)
  // With a wall behind the car the camera moves in, climbs and looks ahead
  // over the roof. It feels its way on both sides, so that it has begun to
  // give way before it gets there, and takes its time to go back.
  const feel=w=>free(x,z,x+sa*far+ca*(side+w),z+ca*far-sa*(side+w))
  // Ease past the sides, but never let the centre cross a wall mid-turn.
  const clear=ground?feel(0):1
  const open=ground?Math.min(clear,.45+.55*Math.min(feel(-1.5),feel(1.5))):1
  room=Math.min(clear,smooth(room,open,open<room?15:2.4,dt))
  const r=Math.max(.5,far*room),pan=side*room
  const eyeHeight=(handset?1.56:1.64)+wide*1.24-.24*near
           +dolly*(follow.rise-.25*near-.5*wide)+sweep*.25
  const over=1-step(.34,.88,room),height=eyeHeight+1.12*over+climb+bounce-kick*.016
  if(ground){const need=Math.max(0,above(ground,x,z,x+sa*r+ca*pan,z+ca*r-sa*pan)-height+climb);climb=smooth(climb,need,need>climb?14:2.4,dt)}
  cam.position.set(x+sa*r+ca*pan,height,z+ca*r-sa*pan)
  const bottom=(handset?.637:portrait?.659:.755)-.004*dolly
  const tangent=Math.tan(fov*Math.PI/360)
  // Compensate for acceleration pitch at the bumper so braking into a
  // bank cannot drop the car behind the controls.
  const depression=Math.atan2(height-.06-bounce*.24,r-2.24)-Math.atan((bottom-.5)*2*tangent)
  const pitch=clamp(depression,.06,.34-.13*over)
  const aim=4.2+dolly*3.86
  cam.lookAt(x-sa*aim,height-(r+aim)*Math.tan(pitch),z-ca*aim)
  cam.rotateX(ripple*.0021*Math.sin(gone*5.9))
  cam.rotateZ(tilt+ripple*.0026*Math.sin(gone*4.1+1.3))
  if(hit>0){
   since+=dt;const w=k*hit*Math.exp(-since*6.4)
   cam.position.y+=w*.075*Math.sin(since*37);cam.rotateX(-w*.026*Math.cos(since*31));cam.rotateZ(lean*w*.034*Math.sin(since*29+.6))
   if(since>1.1)hit=0
  }
  // All of this was reckoned from the ground that the car stands on.
  if(slope)cam.rotateX(slope)
  cam.position.y+=lift
 }
 // A crash shakes the camera once. side: which way it was turned, -1 to 1.
 function jolt(force,side=0){const f=Math.min(1,force/13);if(f<hit*Math.exp(-since*6.4))return;hit=f;since=0;lean=side}
 function update(cam,dt,live,x,z,yaw,speed,time,beam,snow){
  U.cabin.value=inside?1:0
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
   corner.set(x+c*j+s*k,(i&4?1.77:-.05)+lift,z-s*j+c*k).applyMatrix4(vp)
   const u=corner.x*.5+.5,v=corner.y*.5+.5
   x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v)
  }
  if(inside)U.subject.value.set(-9,-9,0,0);else U.subject.value.set((x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2)
  for(const light of shafts){
   light.pos.y=light.lamp[1]+.1
   corner.copy(light.pos);corner.y*=.54;corner.applyMatrix4(vp)
   light.score=(light.pos.distanceToSquared(cam.position)+25)*(1+Math.max(0,Math.abs(corner.x)-1)*3)*(corner.z>1?25:1)
  }
  shafts.sort((a,b)=>a.score-b.score)
  for(let i=0;i<4;i++){
   const light=shafts[i],q=light.pos
   U.mastLights.value[i].set(q.x,q.y,q.z,(light.lamp[3]>0?q.y>10?1:.6:0)*(1-step(2900,7800,light.score)))
  }
 }
 function turn(wheels,live){
  let most=0
  wheels.forEach(({pivot,radius,turning=0},i)=>{
   const e=pivot.matrixWorld.elements,angle=live&&level?clamp(turning*.019,-1.15,1.15):0,l=Math.hypot(e[0],e[1],e[2])||1
   U.wheelAt.value[i].set(e[12],e[13],e[14],radius*1.012);U.wheelTurn.value[i].set(e[0]/l,e[1]/l,e[2]/l,angle);most=Math.max(most,Math.abs(angle))
  })
  U.turning.value=most
 }
 return {pose,update,turn,jolt,U,reset,set view(i){mode=i},get view(){return mode},set ground(f){ground=f},set lift(y){lift=y},set slope(a){slope=a},set inside(v){if(v!==inside)valid=false;inside=v},get inside(){return inside},get shake(){return hit>0?level*hit*Math.exp(-since*6.4)*Math.cos(since*31):0},get intensity(){return level},get stretch(){return stretch},set intensity(n){level=n;reset()}}
}
export const opticsGLSL=`
uniform highp sampler2D distZ;
uniform mat4 transport;
uniform vec4 subject;
uniform float shutter,airborne,softness,day,night,storm,cabin;
vec3 movingExposure(vec3 original,float z){
 if(shutter<.001)return original;
 // The driver moves along with the inside of the car, so it stays sharp.
 if(cabin>.5&&metres(z)<2.4)return original;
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
 vec3 sum=vec3(0.);float n=0.;
 for(int i=0;i<samples;i++){
  vec2 at=clamp(vUV+shift*((float(i)+start)/float(samples)-.5),.0001,.9999);
  if(cabin>.5&&metres(textureLod(distZ,at,0.).r)<2.4)continue;
  sum+=textureLod(picture,at,0.).rgb;n+=1.;
 }
 return n>.5?sum/n:original;
}
// Rims, brakes and tread run together when the wheels turn fast. For every
// point of a wheel the picture is read along the arc that it has travelled.
uniform mat4 worldFromScreen,viewAll;uniform vec4 wheelAt[4],wheelTurn[4];uniform float turning;
vec3 spinning(vec3 c,float z){
 if(turning<.03||abs(vUV.x-subject.x)>subject.z||abs(vUV.y-subject.y)>subject.w)return c;
 vec4 w=worldFromScreen*vec4(vUV*2.-1.,z*2.-1.,1.);vec3 P=w.xyz/w.w;
 for(int k=0;k<4;k++){
  vec3 d=P-wheelAt[k].xyz,axle=wheelTurn[k].xyz;float along=dot(d,axle);
  vec3 arm=d-axle*along,side=cross(axle,arm);
  if(abs(wheelTurn[k].w)<.03||abs(along)>.16||dot(arm,arm)>wheelAt[k].w*wheelAt[k].w)continue;
  #ifdef DEPTH_DETAIL
   const int samples=13;
  #else
   const int samples=9;
  #endif
  float start=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),n=1.;vec3 sum=c;
  for(int i=0;i<samples;i++){
   float t=wheelTurn[k].w*((float(i)+start)/float(samples)-.5);
   vec4 q=viewAll*vec4(P-arm+arm*cos(t)+side*sin(t),1.);vec3 at=q.xyz/q.w*.5+.5;
   // Leave out what something else hides.
   if(abs(metres(textureLod(distZ,at.xy,0.).r)-metres(at.z))<.07){sum+=textureLod(picture,at.xy,0.).rgb;n+=1.;}
  }
  return sum/n;
 }
 return c;
}
`
// Light that shows in the air: cones below the masts and the beams of the car.
// Falling snow glitters in both. Needs day, storm and power from snowlight.js.
export const shaftsGLSL=`
uniform mat4 worldFromScreen;uniform vec4 mastLights[4],nose;uniform vec3 eye;
uniform float airborne,elapsed;uniform sampler2D flurry;
// Keeps the part of the view where a+b*t is less than zero.
void cut(inout vec2 part,float a,float b){
 if(abs(b)<.00001){if(a>0.)part.y=-1.;}
 else if(b>0.)part.y=min(part.y,-a/b);
 else part.x=max(part.x,-a/b);
}
// Which way this point of the picture looks, and how far it can see. fine is
// the angle between neighbouring points. It decides how detailed a copy of a
// texture to read, which the card can only work out by itself where all the
// neighbours take the same way through the shader.
float fine;
vec3 lookAlong(float z,out float farZ){
 vec4 unproject=worldFromScreen*vec4(vUV*2.-1.,z*2.-1.,1.);
 vec3 path=unproject.xyz/max(.00001,unproject.w)-eye;farZ=length(path);
 vec3 ray=path/max(.01,farZ);fine=length(fwidth(ray));return ray;
}
vec3 shafts(vec3 ray,float farZ){
 float fog=.47+airborne*.54+storm*.43,flakes=min(1.,airborne*1.5);
 float warmth=0.;
 float horizontal=max(.001,dot(ray.xz,ray.xz));
 // Ray distance to a finite pool of light. It ends at the depth of the scene,
 // so that the glow stays behind cars, canopies and other things in front.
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
    if(flakes>.01&&pool>.004){
     vec2 at=vec2(dot(t*ray.xz-L.xz,vec2(L.z,-L.x))/max(.01,length(L.xz))+elapsed*(.25+2.2*storm)+float(i)*.37,eye.y+ray.y*t+elapsed*(1.15+storm));
     float level=log2(t*fine*113.);
     float snow=textureLod(flurry,at*.44,level).r*.6+textureLod(flurry,at*vec2(.71,.62)+vec2(.37,elapsed*.05),level+.6).r*.6;
     // Close by there are real flakes to look at.
     pool*=mix(1.,.62+1.35*snow,flakes*smoothstep(9.,26.,t)*(1.-smoothstep(36.,80.,t)*.6));
    }
    warmth+=pool*mastLights[i].w*min(1.,t*.123);
   }
 }
 vec3 result=vec3(.37,.215,.098)*warmth*fog*(1.-.95*day);
 // The near beam is thin on dipped headlights. A high beam illuminates
 // an expanding volume, including in an oblique view of the car.
 if(day<.98&&alive.x+alive.y>0.){
   vec3 A=eye-vec3(nose.x,.685,nose.y);vec2 beside=vec2(nose.w,-nose.z);
   // Every side of the beam is a plane. Only what lies between them is looked
   // at, so a few samples are enough from any angle.
   float a0=dot(A.xz,nose.zw)-2.46,a1=dot(ray.xz,nose.zw),s0=dot(A.xz,beside),s1=dot(ray.xz,beside),fall=.078-.061*power,rise=.12+.08*power;
   vec2 part=vec2(0.,farZ);
   cut(part,-a0,-a1);cut(part,a0-34.,a1);
   cut(part,s0-.8-.38*a0,s1-.38*a1);cut(part,-s0-.8-.38*a0,-s1-.38*a1);
   cut(part,A.y-.15+(fall-rise)*a0,ray.y+(fall-rise)*a1);cut(part,-A.y-.15-(fall+rise)*a0,-ray.y-(fall+rise)*a1);
   float path_=part.y-part.x,fogLight=0.;
   if(path_>0.){
    // Four neighbours start at different places. They melt together when the
    // picture is laid over the world.
    vec2 odd=mod(floor(gl_FragCoord.xy),2.);float start=.125+.25*(3.*odd.y+2.*odd.x-4.*odd.x*odd.y);
    for(int i=0;i<BEAM_STEPS;i++){
     vec3 v=A+ray*(part.x+path_*(float(i)+start)/float(BEAM_STEPS));
     float ahead=dot(v.xz,nose.zw)-2.46,off=dot(v.xz,beside),side=abs(off);
     vec2 q=vec2(max(0.,abs(side-.56)-.02*ahead),v.y+ahead*fall)/vec2(.10+ahead*.19,.075+ahead*(.057+.038*power));
     // The light thins out as the beam widens.
     float lit=smoothstep(0.,.2,ahead)*exp(-dot(q,q)*1.5)*(.04+1.7/(.22+ahead*(.62-.22*power)))*(1.-smoothstep(20.,34.,ahead))*mix(off>0.?alive.y:alive.x,.5*(alive.x+alive.y),smoothstep(1.,7.,ahead));
     if(lit>.004){vec3 w=v+vec3(nose.x,0.,nose.y);lit*=.45+1.7*textureLod(flurry,w.xz*.055+vec2(elapsed*(.05+.4*storm),w.y*.13+elapsed*.07),3.5).r;}
     fogLight+=lit;
    }
    result+=vec3(.98,.86,.66)*fogLight*path_*(.062+.052*power)/float(BEAM_STEPS)*(.10+airborne)*(1.-.92*day);
   }
 }
 return result;
}
`
