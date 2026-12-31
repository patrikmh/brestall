import * as T from './three.module.js'
import {createMarquee} from './marquee.js'
import {free} from './sightline.js'
import {size,page} from './logotype.js'
import {BAR} from './music.js'
import {skogen,atLake} from './bana.js'
import {ring as tarn} from './forestplan.js'
import {stage as onIce} from './ammern.js'

// Everything around the driving: the picture while the game loads, the title
// where the car slides round below its own name, the camera in the menu and
// the way from there to the road. It only moves the camera and tells the game
// where the car is in the title. What the menu says is in menu.js.
const {sin,cos,PI,min,max,abs,atan,atan2,tan,hypot,exp,sqrt}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rad=PI/180
const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)},wrap=a=>atan2(sin(a),cos(a)),toward=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt))

// ── The slide in the title ──
// A circle on the open part of the yard, out on the bog in the woods or on the
// ice, in front of the last light in the west. No driver could repeat it as
// exactly as the cameras need, so the car is
// led: place, heading and spin for any time in seconds.
export const ring={x:-10,z:12,r:11.6,speed:7.9,from:2.15,...skogen?tarn:atLake?{x:onIce[0],z:onIce[1]}:{}}
export function slide(t){
 const turn=ring.speed/ring.r,a=ring.from+turn*t,r=ring.r+.45*sin(t*.71),wide=.66+.10*sin(t*1.25)+.04*sin(t*2.9+1),swing=.125*cos(t*1.25)+.116*cos(t*2.9+1)
 return {x:ring.x+r*cos(a),z:ring.z-r*sin(a),yaw:a+wide,vx:-sin(a)*ring.speed,vz:-cos(a)*ring.speed,omega:turn+swing,
  // The front wheels point where the car is going, the rear ones spin.
  lock:-wide*.86-.05*sin(t*3.7),spin:5.2+1.6*sin(t*2.1),roll:-.030-.012*sin(t*1.9),pitch:.008*sin(t*2.6)}
}
// A place beside the car: metres to its right, up and ahead.
const beside=(c,right,up,ahead)=>[c.x+cos(c.yaw)*right-sin(c.yaw)*ahead,up,c.z-sin(c.yaw)*right-cos(c.yaw)*ahead]
const west=-74.5*rad,view=[sin(west),-cos(west)]
// The cameras of the title. Each tells where it is, what it looks at and how
// long the lens is, for the seconds since it came on. They change on the beat:
// all of them take sixteen bars, which is half of the music. The first one has the
// letters, and on a phone held upright it goes nearly straight ahead, or they
// would leave the picture. sharp is the nearest and the farthest in focus.
export const shots=[
 {long:6*BAR,letters:true,camera(t,c,tall){
  const back=(tall?25:19.6)-2.1*ease(t/16),along=(tall?.2:.9)*sin(t*.12),eye=[ring.x-view[0]*back-view[1]*along,1.12+.012*t,ring.z-view[1]*back+view[0]*along]
  return {eye,aim:[eye[0]+view[0]*10,eye[1]+10*tan((tall?5.4:3.6)*rad),eye[2]+view[1]*10],fov:tall?52:32}
 }},
 // Low at the edge of the circle. The car comes, throws its snow and is gone.
 {long:2*BAR,camera(t,c){const eye=[ring.x+15.7*cos(.17),.5,ring.z-15.7*sin(.17)],d=hypot(c.x-eye[0],c.z-eye[2]);return {eye,aim:[c.x,.62,c.z],fov:clamp(2*atan(3.1/d)/rad,17,48),sharp:[d-4,d+4.5]}}},
 // Inside the bend, right by the front wheel on full opposite lock.
 {long:2*BAR,camera:(t,c)=>({eye:beside(c,-2.75-.10*t,.50+.05*t,3.9-.42*t),aim:beside(c,.1,.66,.1),fov:40-1.2*t,sharp:[1.2,7.5]})},
 // Along with the rear lamps and the exhaust.
 {long:2*BAR,camera:(t,c)=>({eye:beside(c,-1.95+.16*t,.62+.03*t,-4.5+.05*t),aim:beside(c,.35,.72,.4),fov:41,sharp:[1.5,8.5]})},
 // From a mast, with all the tracks in view.
 {long:4*BAR,camera(t,c){const a=.5+.085*t;return {eye:[ring.x+13*sin(a),12.6-.35*t,ring.z+13*cos(a)],aim:[mix(ring.x,c.x,.35),0,mix(ring.z,c.z,.35)],fov:47}}}
]

export function createStage(game){
 const {cam,film,scene,coarse,get:$,still=false,quick=false}=game,root=document.body
 const marquee=film&&!quick?createMarquee({scene,uniforms:game.uniforms,textures:game.textures,halo:game.halo,coarse}):null
 const curtain=$('curtain'),flash=$('flash'),title=$('title'),name=$('curtainLogo')
 // act: load, title, menu or drive.
 let act='load',clock=0,shot=0,since=0,frames=0,eager=quick||!marquee,settled=0,glare=0,lamp=0,glow=0,led=-10
 let resized=false,blur=0,aside=0,cover=.4,job=null,leaving=-1,seen=null,travel=1,near=1
 const eye=new T.Vector3,turnTo=new T.Quaternion,tall=()=>innerWidth<innerHeight
 root.dataset.act='load'

 // ── Loading ──
 const progress=(k,seconds)=>globalThis.curtain?.step(k,seconds)
 function raise(){
  curtain.classList.add('gone');curtain.setAttribute('aria-hidden','true');globalThis.curtain?.done()
  if(eager)enter()
  else{act=root.dataset.act='title';title.hidden=false;clock=0;hang();game.shine(true)}
 }
 // The solid letters take over exactly where the flat ones were.
 function hang(){
  if(!marquee)return
  const box=name.getBoundingClientRect(),first=shots[0].camera(0,slide(0),tall())
  put(first);marquee.place(cam,{left:box.left/innerWidth,bottom:1-box.bottom/innerHeight,width:box.width/innerWidth*size[0]/page.width})
 }
 function put({eye:e,aim,fov}){
  cam.position.set(...e);cam.lookAt(...aim);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld()
 }
 // ── From the title to the menu ──
 // The extra lamps are switched on right into the lens. When the glare goes
 // away the car stands ready.
 function begin(){
  if(act==='load'){if(!eager){eager=true;game.park()}return}
  if(act!=='title'||leaving>=0)return
  game.wake?.();leaving=0;title.classList.add('taken')
  const box=name.getBoundingClientRect()
  flash.style.setProperty('--x',(box.left+box.width*page.lampX/page.width)+'px');flash.style.setProperty('--y',(box.top+box.height*.07)+'px')
  flash.hidden=false;flash.classList.remove('fade');void flash.offsetWidth;flash.classList.add('on')
 }
 function enter(){
  leaving=-1;title.hidden=true;marquee?.show(false);game.shine(false);act='menu';game.show(false)
  if(!flash.hidden){flash.classList.add('fade');flash.classList.remove('on');setTimeout(()=>{flash.hidden=true},900)}
 }
 // Called when the game goes between the menu and the road.
 function turn(on){
  const old=act;act=root.dataset.act=on?'drive':'menu'
  if(on){travel=old==='menu'&&film&&!still?0:1;if(travel===1)seen=null}
  else{near=1.09;blur=max(blur,old==='drive'?.8:0);travel=1;seen=null;if(old==='drive'&&!still){root.classList.remove('dip');void root.offsetWidth;root.classList.add('dip')}}
 }
 // Let the camera lose its focus, change what is in front of it, and find it.
 function refocus(change){
  if(!film||still||act!=='menu'){change();return}
  job=change
 }
 // Nobody has to wait for the camera: what it was about to do is done at once.
 function settle(){if(job){const go=job;job=null;go()}}
 // ── The camera ──
 function onTitle(dt,c){
  if(resized){resized=false;hang()}
  // With music on, it tells which picture it is time for.
  const heard=still?null:game.beat?.()??null
  if(heard!==null){
   let t=heard%(16*BAR),k=0;while(k<shots.length-1&&t>=shots[k].long)t-=shots[k++].long
   since=t;if(k!==shot){shot=k;if(!k)hang()}
  }
  const s=shots[still?0:shot],t=since+(s.start??0),p=s.camera(still?0:t,c,tall())
  put(p)
  marquee.show(!!s.letters)
  const [a,b]=p.sharp??[0,0];film.lens.set(a,b,p.sharp?.85:0,blur)
  since+=dt
  if(!still&&since>s.long){since=0;shot=(shot+1)%shots.length;if(shot===0)hang()}
 }
 // The car stands to the side of what is written, never behind it. How long
 // the lens is depends on how far back the camera can go.
 function onMenu(dt,c){
  const wide=cam.aspect>=1,a=c.angle,open=wide?2.02*max(1,1.95/cam.aspect):5.5*max(1,.46/cam.aspect)**.6
  const want=wide?8.4:8.8,reach=want*free(c.x,c.z,c.x+sin(a)*want,c.z+cos(a)*want)
  settled=settled?toward(settled,reach,reach<settled?14:3,dt):reach;near=toward(near,1,2.4,dt)
  const r=max(3.4,settled)*near;let fov=2*atan(open/(max(3.4,settled)*c.zoom))/rad
  // A panel takes one side of the picture. The car moves to the middle of what
  // is left and shrinks if it has to.
  const box=game.panel(),part=box?wide?1-box.left/innerWidth:1-box.top/innerHeight:1,room=part<.66;if(room)cover=part
  aside=toward(aside,room?1:0,5.5,dt)
  const u=wide?mix(clamp(.12+.115*cam.aspect,.2,.35),-cover,aside):.07,v=wide?.02:mix(.13,cover,aside)
  fov=2*atan(tan(fov*rad/2)*mix(1,wide?max(1,.60/(1-cover)):1.08,aside))/rad
  frame(c,a,r,1.06+c.lift,.74+c.lift*.078,fov,u,v)
  seen={angle:a-c.yaw,r,high:1.06+c.lift,aim:.74+c.lift*.078,fov,u,v}
  film?.lens.set(r-2.7,r+3.1,.62,blur)
 }
 // Look at the car from an angle and a distance, with its middle at u and v in
 // the picture, counted from the centre to the edges.
 function frame(c,a,r,high,aim,fov,u,v){
  cam.position.set(c.x+sin(a)*r,high,c.z+cos(a)*r);cam.lookAt(c.x,aim,c.z)
  const t=tan(fov*rad/2);cam.rotateY(atan(u*t*cam.aspect));cam.rotateX(-atan(v*t))
  if(abs(cam.fov-fov)>.002){cam.fov=fov;cam.updateProjectionMatrix()}
 }
 // From the garage to the place behind the car, round its side. The camera of
 // the road is already at work, so the driver can be off before it is there.
 function onRoad(dt,c){
  film?.lens.set(0,0,0,0)
  if(travel>=1||!seen)return
  travel=min(1,travel+dt/1.35);const e=ease(travel)
  eye.copy(cam.position);turnTo.copy(cam.quaternion);const fov=cam.fov
  const dx=eye.x-c.x,dz=eye.z-c.z,to=atan2(dx,dz)-c.yaw,start=seen.angle,a=c.yaw+start+wrap(to-start)*e
  frame(c,a,mix(seen.r,hypot(dx,dz),e),mix(seen.high,eye.y,e)-.22*sin(PI*e),seen.aim,mix(seen.fov,fov,e),seen.u*(1-e),seen.v*(1-e))
  cam.quaternion.slerp(turnTo,ease(max(0,travel*1.25-.25)))
  if(travel<.9){const r=cam.position.distanceTo(eye.set(c.x,.7,c.z));film?.lens.set(r-2.9,r+3.3+40*e,.62*(1-e),0)}
 }
 function camera(dt,c){
  frames++;clock+=dt
  // Focus: away, change, and back again.
  if(job){blur=min(1,blur+dt*8.5);if(blur>=1)settle()}else blur=max(0,blur-dt*(blur>.5?3.4:2.3))
  if(act==='load'){
   if(marquee&&!eager)onTitle(0,c);else onMenu(dt,c)
   const ready=game.ready();progress(ready?1:.72+.26*min(1,frames/14),.3)
   if(ready&&(eager||led>=0))raise()
  }else if(act==='title')onTitle(dt,c)
  if(act==='menu')onMenu(dt,c);else if(act==='drive')onRoad(dt,c)
  // The two lamps: a double blink and then steady.
  if(marquee&&act==='title'){
   const on=still?1:clock<.5?0:clock<.62?1:clock<.76?0:1;if(on&&!lamp)glare=1
   lamp=on;glow=toward(glow,on,on?26:15,dt);glare*=exp(-dt*3.1);marquee.light(glow+(leaving>=0?leaving*4:0),glare*.8+(leaving>=0?leaving*3:0))
  }
 }
 // The times that the car is led to in this picture. Under the curtain it runs
 // a lap in big steps, so that there are tracks on the snow when the title
 // comes on, and the last bit in its own pace to fill the air with snow.
 function steps(dt){
  const out=[]
  // The menu takes over before the camera has looked for the car.
  if(leaving>=0&&(leaving+=dt)>.24){enter();return out}
  if(act==='load'&&led<-.7)for(let i=0;i<45&&led<-.7;i++)out.push(led=min(-.7,led+.07))
  // A slow device must not have to draw every one of these pictures.
  else if(act==='load'){if(game.ready())for(let i=0;i<4&&led<0;i++)out.push(led=min(0,led+.07))}
  else out.push(led+=dt)
  return out.map(slide)
 }
 if(marquee){
  addEventListener('resize',()=>{resized=true})
  addEventListener('keydown',e=>{if(act!=='title'&&act!=='load'||e.metaKey||e.ctrlKey||e.altKey||/^(Shift|Tab|F\d+)/.test(e.key)||e.code==='KeyN'||e.target?.id==='music')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)begin()},true)
  title.onclick=begin;curtain.onclick=begin
 }
 return {
  camera,turn,begin,refocus,settle,steps,
  // The game leads the car while this is true.
  get leads(){return !!marquee&&(act==='title'||act==='load'&&!eager)},
  get loading(){return act==='load'},get act(){return act}
 }
}
