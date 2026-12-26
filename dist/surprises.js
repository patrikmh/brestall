import * as T from './three.module.js'
import {puppet} from './wild.js'
import {paint,paints as P} from './yardkit.js'
import {skogen} from './bana.js'
import {mooseSpots,goat,angler,gnome,wreck,hares,site,country} from './site.js'

// Things that are only there for those who look: a moose in the woods, somebody
// behind a spruce, a straw goat that does not like sparks. None of them can be
// hurt, and none of them stands in the way.
const {sin,cos,PI,max,min,abs,hypot,atan2,floor,ceil,exp}=Math
const cl=(v,a=0,b=1)=>max(a,min(b,v)),soft=t=>t*t*(3-2*t),go=(a,b,k,dt)=>a+(b-a)*(1-exp(-k*dt)),bend=a=>atan2(sin(a),cos(a))

// Name, what the plate says when it is found, and a hint in the settings.
export const eggs=[
 {id:'alg',name:'Älgen',found:'Han hörde dig långt innan du såg honom',hint:skogen?'Skyltarna varnar på riktigt':'Skylten vid Runvägen varnar på riktigt'},
 {id:'tomte',name:'Tomten',found:'Han har sett hur du kör',hint:'Någon smyger runt en gran vid gården'},
 {id:'fiskare',name:'Pimplaren',found:'Tyst nu, det nappar snart',hint:skogen?'Det sitter någon ute på isen, vid parkeringen':'Det sitter någon ute på isen'},
 {id:'hare',name:'Skogsharen',found:'Bättre vinterdäck än du',hint:'Något vitt rör sig på fälten'},
 {id:'bock',name:'Julbocken',found:'Det luktar bränd halm i hela '+(skogen?'Ulrika':'Mantorp'),hint:'Halm och ett avgasrör som smäller'},
 {id:'vrak',name:'Bilen som blev kvar',found:'Genvägen genom skogen var ingen genväg',hint:skogen?'En parkering utan p-skiva, mitt i skogen':'En parkering utan p-skiva, långt från butiken'},
 {id:'napp',name:'Abborren',found:'Den som väntar vid hålet får se',hint:skogen?'Ett hål i isen vid parkeringen, och tålamod':'Stå still och ha tålamod vid ett hål i isen'}]
// Keeps count, and holds back the news while something else is going on.
export function createHunt({saved,keep=()=>{}}={}){
 const got=new Set((Array.isArray(saved)?saved:[]).filter(id=>eggs.some(e=>e.id===id))),queue=[];let left=0
 return {got,
  find(id){if(got.has(id)||!eggs.some(e=>e.id===id))return false;got.add(id);keep([...got]);queue.push(id);return true},
  view(dt,busy){
   if(!queue.length||busy&&!left)return null
   const fresh=!left;if(fresh)left=6;else if((left-=dt)<=0){left=0;queue.shift();return null}
   const e=eggs.find(e=>e.id===queue[0]);return {state:'find',fresh,name:e.name,note:e.found,score:got.size+'/'+eggs.length,medal:3}
  }}
}
// A leg in a trot. At 0 it is stretched forwards, at half a turn it leaves the
// ground, and on the way back it is folded.
export function leg(p,front,k=1){const s=max(0,-sin(p)),c=cos(p);return front?[-.10-.44*c*k,-.42*s*k,1.25*s*k,.55*s*k]:[.02-.40*c*k-.12*s*k,.62*s*k,-.95*s*k,.75*s*k]}

// me: where the car is, how fast it goes, the eye and where that looks, what
// the picture shows, and the flame from the exhaust. spawn lets out vapour and
// say makes a sound: what, where, how loud and how far it carries.
export function surprises({scene,kit,uniforms,coarse,canvas,at,plan,trees,obstacles,models,hunt,random=Math.random}){
 const things=[],V=new T.Vector3,note=id=>hunt.find(id)
 const sees=(me,x,y,z,far,wide=.88)=>{V.set(x,y,z).sub(me.eye);const d=V.length();return d<far&&(me.shows?me.shows(V.set(x,y,z)):V.dot(me.ahead)>wide*d)}
 const ground=(x,z)=>{const inside=x>site.x0&&x<site.x0+site.w&&z>site.z0&&z<site.z0+site.h,h=at(x,z)+(inside?0:country(x,z));return h-min(.26,h*.6)}
 const settle=(m,x,y,z,yaw,roll=0,nod=0)=>{m.root.position.set(x,y,z);m.root.rotation.set(nod,yaw,roll);m.root.updateMatrix();m.root.updateMatrixWorld(true);m.settle()}
 // ── Finding a way between the trees ──
 const cells=new Map,key=(i,j)=>i*4096+j,none=[]
 for(const [x,z,r] of [...trees.filter(t=>t[2]>3&&t[3]!==2&&t[3]!==4).map(t=>[t[0],t[1],.3]),...obstacles.filter(o=>max(o[2],o[3])<3.2).map(([x,z,w,h])=>[x,z,hypot(w,h)])]){const k=key(floor(x/8),floor(z/8));cells.has(k)?cells.get(k).push([x,z,r]):cells.set(k,[[x,z,r]])}
 function way(x,z,want,wide,far=8){
  let best=want,score=1e9
  for(let i=0;i<17;i++){
   const a=want+(i%2?-1:1)*ceil(i/2)*.19,u=sin(a),v=cos(a);let cost=abs(a-want)*1.1
   for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++)for(const [tx,tz,r] of cells.get(key(floor(x/8)+p,floor(z/8)+q))??none){
    const l=(tx-x)*u+(tz-z)*v,gap=abs((tx-x)*v-(tz-z)*u)-r;if(l>-.4&&l<far&&gap<wide)cost+=(1-l/far)*(wide-gap)*5
   }
   if(cost<score){score=cost;best=a}
  }
  return best
 }
 // Out of here: away from the car and towards the nearest edge of the track.
 function outward(x,z,me,k=1){
  const e=2,gx=plan.inside(x-e,z)-plan.inside(x+e,z),gz=plan.inside(x,z-e)-plan.inside(x,z+e),g=max(.01,hypot(gx,gz)),d=max(.1,hypot(x-me.x,z-me.z))
  return atan2((x-me.x)/d+gx/g*k,(z-me.z)/d+gz/g*k)
 }
 // Hoof prints, pressed into the snow. The oldest are used again.
 const prints=(()=>{
  const n=coarse?90:180,map=canvas(64,64,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(const s of [-1,1]){const g=c.createRadialGradient(w/2+s*9,h/2,2,w/2+s*9,h/2,27);g.addColorStop(0,'#5d6b83');g.addColorStop(.45,'#7f8ca2');g.addColorStop(1,'#fff');c.globalCompositeOperation='multiply';c.fillStyle=g;c.beginPath();c.ellipse(w/2+s*9,h/2,11,25,s*.12,0,7);c.fill()}})
  const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),n),M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,S=new T.Vector3
  m.count=0;m.frustumCulled=false;m.userData.noBatch=true;m.matrixAutoUpdate=false;m.layers.set(1);m.renderOrder=1;scene.add(m);let k=0
  return (x,z,a,size=.30)=>{const y=at(x,z),e=.3,nx=(at(x+e,z)-at(x-e,z))/(2*e),nz=(at(x,z+e)-at(x,z-e))/(2*e);m.setMatrixAt(k++%n,M.compose(V.set(x,y+.02,z),Q.setFromEuler(E.set(Math.atan(-nz),a,Math.atan(nx),'XZY')),S.set(size*.62,1,size)));m.count=min(n,k);m.instanceMatrix.needsUpdate=true}
 })()

 // ── The moose ──
 if(models.moose){
  const m=puppet({model:models.moose,scene,uniforms,coarse,streak:70,frosted:.5,bare:1.22,shadow:[1.7,3.2],canvas}),J=n=>m.at(n)
  let spot=-1,x=0,y=0,z=0,yaw=0,v=0,mode='idle',clock=0,phase=0,seen=0,alert=0,rest=0,breath=2,nx=0,away=0
  const put=i=>{
   spot=i;[x,z,yaw]=mooseSpots[i];mode='idle';v=phase=alert=0;y=ground(x,z);m.root.visible=true
   // He walked here from the woods, and has left a trail.
   let u=x,w=z,a=yaw+PI;for(let k=0;k<(coarse?30:58);k++){a=way(u,w,a+.05*sin(k*.4+i),1,6);u+=sin(a)*.62;w+=cos(a)*.62;const s=k%2?-.17:.17;prints(u+cos(a)*s,w-sin(a)*s,a+PI)}
  }
  put(hunt.got.has('alg')?floor(random()*mooseSpots.length)%mooseSpots.length:0)
  things.push({name:'moose',get at(){return [x,y,z]},get mode(){return mode},put,m,
   step(dt,me){
    const dx=me.x-x,dz=me.z-z,d=hypot(dx,dz),closing=max(0,(dx*-me.vx+dz*-me.vz)/max(1,d));clock+=dt
    if(mode==='away'){
     // Gone. After a while he stands somewhere else, but never where you look.
     if((away-=dt)>0)return
     const free=mooseSpots.map((s,i)=>i).filter(i=>i!==spot&&hypot(mooseSpots[i][0]-me.x,mooseSpots[i][1]-me.z)>105);if(free.length)put(free[floor(random()*free.length)%free.length]);return
    }
    const bang=me.flame.energy>.5&&hypot(me.flame.x-x,me.flame.z-z)<46
    if(mode==='idle'&&(d<10+1.35*closing||bang)&&me.playing){mode='run';v=max(v,.8);me.say?.('moose',x,z,.9,22)}
    if(mode==='run'){
     // He never gets hit. If the car comes too close he throws himself aside.
     const want=way(x,z,outward(x,z,me,d<20?.7:1.2),1.1),diff=bend(want-yaw);nx=go(nx,cl(diff*2.6,-2.8,2.8),7,dt);yaw+=nx*dt
     v=go(v,d>46?3.2:9.4*(1-.45*min(1,abs(diff))),d>46?.8:1.7,dt);x+=sin(yaw)*v*dt;z+=cos(yaw)*v*dt
     if(d<4){const k=(4-d)/max(.1,d);x-=dx*k;z-=dz*k}
     const old=phase;phase+=dt*(4.2+v*.92);if(floor(phase/PI)!==floor(old/PI)){const s=floor(phase/PI)%2?.17:-.17,q=.35;me.say?.('hoof',x,z,.34,13);prints(x+cos(yaw)*s+sin(yaw)*q,z-sin(yaw)*s+cos(yaw)*q,yaw,.34);prints(x-cos(yaw)*s-sin(yaw)*.8,z+sin(yaw)*s-cos(yaw)*.8,yaw,.34)}
     if(d>74||d>50&&plan.inside(x,z)<-9&&!sees(me,x,1.6,z,300,.7)||x<site.x0-26||z<site.z0-26||z>site.z0+site.h+26){mode='away';away=16+14*random();m.root.visible=false;return}
    }else nx=go(nx,0,5,dt)
    y=go(y,ground(x,z),mode==='run'?7:20,dt)
    const run=cl(v/5),rel=bend(atan2(dx,dz)-yaw),turn=cl(rel,-1.45,1.45)*(abs(rel)>2.5?.35:1);alert=go(alert,mode==='idle'&&d<54?1:0,2.4,dt)
    // Browsing among the twigs, or looking round while he chews.
    const calm=1-alert,eat=soft(cl((sin(clock*.29+spot*2)-.05)*2.2))*calm*(1-run),gaze=.42*sin(clock*.19+spot)*calm*(1-run),chew=.05*sin(clock*6.1)*eat*soft(cl(sin(clock*.9)+.5))
    J('neck').set(.03+.50*eat-.13*alert+run*(.06+.05*sin(phase*2)),turn*.46*alert+gaze*.6+nx*.10,0);J('head').set(.06+.34*eat-.08*alert+chew+run*(-.14-.04*sin(phase*2)),turn*.46*alert+gaze*.5+nx*.08,.05*sin(clock*.4)*calm)
    // Ears turn on their own, and both point at what he hears.
    for(const [n,s] of [['ear',1],['ear_',-1]]){const flick=max(0,sin(clock*(s>0?1.13:.97)+s)-.93)*9;J(n).set(-.25*run,s*(-.5*alert+.3*sin(clock*.6+s)*calm)+turn*.2*alert,s*(flick*.5-.45*run))}
    for(const [side,p] of [['',0],['_',PI]]){const f=leg(phase+p,true,run),h=leg(phase+p+PI,false,run);['fore1','fore2','fore3','hoofF'].forEach((n,i)=>{J(n+side).x=f[i]*(i?1:run)});['hind1','hind2','hind3','hoofH'].forEach((n,i)=>{J(n+side).x=h[i]*(i?1:run)})}
    if(!run)J('fore3').x=.0;m.lift.set(.012*sin(clock*.5)*(1-run),.004*sin(clock*1.7)+run*.055*abs(sin(phase+.5)),0);J('body').set(run*.025*sin(phase*2),0,-nx*.035)
    m.show(hypot(me.eye.x-x,me.eye.z-z)/me.zoom);settle(m,x,y,z,yaw)
    // Breath in the cold, faster after a run.
    breath-=dt*(1+1.6*run);if(breath<0&&d<70){if(breath<-.55)breath=2.7+random();else{const n=m.where('head',[0,1.62,2.03]),c=m.where('head',[0,1.50,2.5]).sub(n);if(random()<dt*24)me.spawn(n.x,n.y-ground(n.x,n.z)*.3,n.z,c.x*1.7+sin(yaw)*v*.6,-.10+.2*random(),c.z*1.7+cos(yaw)*v*.6,1.0+.6*random(),.34,.55+.3*random())}}
    if(me.playing&&d<52&&sees(me,x,1.8,z,60,.86)){if((seen+=dt)>.7)note('alg')}else seen=0
   }})
 }

 // ── The gnome, who keeps his spruce between himself and the car ──
 const halo=canvas(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);for(let i=0;i<9;i++){const t=i/8,a=(1-t)**3.2;g.addColorStop(t,`rgba(255,255,255,${a})`)}c.fillStyle=g;c.fillRect(0,0,w,h)})
 const glow=(colour,size)=>{const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:colour,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.scale.setScalar(size);s.layers.set(1);s.userData.noBatch=true;s.renderOrder=3;scene.add(s);return s}
 if(models.gnome){
  const m=puppet({model:models.gnome,scene,uniforms,coarse,streak:170,frosted:.25,shadow:[.75,.65],canvas}),[tx,tz]=gnome,R=1.32,light=glow(0xffa04a,.62),blaze=uniforms.bonfire.value
  let a=PI/2,still=0,side=1,clock=0,face=0,pace=0,seen=0,told=false
  things.push({name:'gnome',get at(){return [tx+sin(a)*R,0,tz+cos(a)*R]},m,
   step(dt,me){
    const d=hypot(me.x-tx,me.z-tz);m.root.visible=light.visible=d<130;if(d>130){if(blaze.w<0)blaze.w=0;return}
    clock+=dt;const back=atan2(tx-me.x,tz-me.z)
    // When it has been quiet for a while he cannot help having a look.
    if(me.speed<1&&d<34){still+=dt;if(still>2.6&&!told){told=true;me.say?.('giggle',tx,tz,.42,16)}if(still>7.6){still=0;side=-side;told=false}}else{still=0;told=false}
    const peek=soft(cl((still-2.6)*2))*(1-soft(cl((still-5.6)*3))),diff=bend(back+side*peek*.95-a),w=cl(diff*5,-1.75,1.75);a+=w*dt;pace=go(pace,cl(abs(w)),9,dt)
    const x=tx+sin(a)*R,z=tz+cos(a)*R,y=max(0,at(x,z)-.05),to=atan2(me.x-x,me.z-z),walk=a+Math.sign(w)*PI/2,want=pace>.25?walk:to;face+=bend(want-face)*(1-exp(-8*dt))
    const q=clock*11,rel=cl(bend(to-face),-1.2,1.2);m.lift.set(0,pace*.045*abs(sin(q)),0);m.at('body').set(.10*pace,0,pace*.10*sin(q));m.at('head').set(-.05+.10*pace,rel*(1-pace*.7),.18*side*peek);m.at('cap').set(.06*sin(q*2)*pace,0,-.10*sin(q)*pace);m.at('arm').set(-.25-.12*sin(q)*pace,0,-.14*peek)
    m.own.glowing.value=.25+.75*uniforms.eve.value;m.show(hypot(me.eye.x-x,me.eye.z-z)/me.zoom);settle(m,x,y,z,face)
    // The lantern shines on the snow around him, unless something larger burns.
    const lit=uniforms.eve.value*(.9+.1*sin(clock*9)*sin(clock*5.3)),{x:lx,y:ly,z:lz}=light.position.copy(m.where('arm',[-.212,.235,.165]));light.material.opacity=.6*lit;light.updateMatrix();light.updateMatrixWorld(true);if(blaze.w<=0)blaze.set(lx,ly,lz,-.34*lit)
    if(me.playing&&(abs(bend(a-back))>.40&&d<27&&sees(me,x,.6,z,34,.84)||d<5.4)){if((seen+=dt)>.45)note('tomte')}else seen=0
   }})
 }

 // ── The man on the ice ──
 if(models.angler&&!skogen){
  const m=puppet({model:models.angler,scene,uniforms,coarse,streak:120,frosted:.35,shadow:[1.25,1.5],canvas}),[x,z,yaw]=angler,y=at(x,z)
  // The line, thin as it is, and what may hang on it.
  const loose=build=>{const o=kit.repeat(kit.prototype(build),[[x,y,z,0,1]],{cast:false});o.frustumCulled=false;o.layers.set(1);return o}
  const line=loose(p=>p.cyl(0,-.5,0,.0028,1,paint(0xb8c4cc,.4),{n:4,caps:0})),perch=loose(p=>{
   const body=new T.SphereGeometry(1,14,10).scale(.030,.125,.045);p.mesh(body,paint(0x6f7d3a,.28,.25));for(let i=0;i<5;i++)p.box(0,.075-.036*i,0,.052-.004*abs(i-1.5),.011,.080-.010*abs(i-1.5),paint(0x2b3418,.35))
   p.box(0,-.140,0,.006,.05,.075,paint(0xb5371c,.4));p.box(0,.015,-.046,.005,.10,.035,paint(0x4c5030,.4));for(const s of [-1,1])p.box(s*.026,.03,.030,.004,.03,.03,paint(0xb5371c,.4),{rz:s*.5});p.box(0,-.045,.044,.005,.04,.022,paint(0xb5371c,.4));for(const s of [-1,1])p.mesh(new T.SphereGeometry(.0075,7,5),P.black,{x:s*.022,y:.092,z:.012})})
  const M=new T.Matrix4,S=new T.Vector3,Q=new T.Quaternion,E=new T.Euler,hole=[x+cos(yaw)*-.2+sin(yaw)*.905,z-sin(yaw)*-.2+cos(yaw)*.905]
  let clock=0,quiet=0,wave=0,bite=-9,breath=1,seen=0,twitch=0
  settle(m,x,y,z,yaw)
  things.push({name:'angler',at:[x,y,z],m,bite(){bite=0},
   step(dt,me){
    const dx=me.x-x,dz=me.z-z,d=hypot(dx,dz);clock+=dt;if(d>150)return
    quiet=me.playing&&me.speed<1.6&&d<32?quiet+dt:0
    // He waves to those who stop, and with some patience they see him get one.
    wave=go(wave,quiet>1.2&&quiet<4.4||me.speed>9&&d<15?1:0,6,dt);if(quiet>11&&bite<-1)bite=0;if(bite>=0){if(bite<.9&&bite+dt>=.9)me.say?.('fish',hole[0],hole[1],.55,16);bite+=dt;if(bite>1.6&&sees(me,x,.6,z,40,.84))note('napp');if(bite>8.5)bite=-9}
    const up=bite>=0?soft(cl(bite*.8))*(1-soft(cl((bite-7.4)*1.2))):0,rel=cl(bend(atan2(dx,dz)-yaw),-1.3,1.3)*cl(2-d/22)*(1-up)
    const jig=max(0,sin(clock*2.1))**6*.13*(1-wave)*(1-up)+.02*sin(clock*.8);twitch=bite>=0&&bite<1.1?.16*sin(clock*34):0
    m.at('arm').set(-jig-.85*up-twitch-.9*wave,.1*up,-(1.25+.38*sin(clock*8.4))*wave);m.at('rod').set(-.12*wave,0,0);m.at('head').set(.16*(1-cl(2-d/22))-.05+.10*up,rel*.9,.04*sin(clock*.7));m.at('body').set(.03*sin(clock*1.3)*.3-.05*up,rel*.10,0);m.lift.set(0,0,0)
    m.show(hypot(me.eye.x-x,me.eye.z-z)/me.zoom);m.settle()
    const tip=m.where('rod',[-.2,.855,.9]),depth=up>.02?min(tip.y-y-.02,.30+.9*(1-up)):tip.y-y+.05,hang=wave>.1&&up<.02
    // While he waves the line swings free, otherwise it runs down the hole.
    E.set(hang?.25*sin(clock*5):up>.02?.05*sin(clock*3.1):0,0,hang?.3*sin(clock*4.1):0);if(!hang&&up<.02){V.set(hole[0]-tip.x,y-.05-tip.y,hole[1]-tip.z);const l=V.length();Q.setFromUnitVectors(S.set(0,-1,0),V.divideScalar(l));M.compose(tip,Q,S.set(1,l,1))}else M.compose(tip,Q.setFromEuler(E),S.set(1,hang?.45:depth,1))
    line.setMatrixAt(0,M);line.instanceMatrix.needsUpdate=true;perch.visible=up>.05
    if(perch.visible){const e=V.set(0,-1,0).applyMatrix4(M);perch.setMatrixAt(0,M.compose(S.set(e.x,e.y-.10,e.z),Q.setFromEuler(E.set(.35*sin(clock*19)*(1-cl(bite/7)),clock*1.4,.4*sin(clock*23)*(1-cl(bite/7)))),V.setScalar(1.25)));perch.instanceMatrix.needsUpdate=true}
    breath-=dt;if(breath<0&&d<60){if(breath<-.5)breath=3+random();else if(random()<dt*20){const n=m.where('head',[0,1.17,.16]);me.spawn(n.x,n.y,n.z,sin(yaw+rel)*.5,.05+.1*random(),cos(yaw+rel)*.5,.9+.5*random(),.24,.38+.2*random())}}
    if(me.playing&&d<30&&sees(me,x,.9,z,40,.84)){if((seen+=dt)>.6)note('fiskare')}else seen=0
   }})
 }

 // ── The hare, who has better grip than anybody ──
 if(models.hare){
  const m=puppet({model:models.hare,scene,uniforms,coarse,scale:1.15,streak:240,frosted:0,shadow:[.42,.72],canvas}),homes=hares
  let home=-1,x=0,y=0,z=0,yaw=0,v=0,mode='sit',clock=0,phase=0,away=0,seen=0,zig=0,spin=0
  const put=i=>{home=i;[x,z,yaw]=homes[i];y=ground(x,z)+.04;mode='sit';v=0;m.root.visible=true}
  put(floor(random()*homes.length)%homes.length)
  things.push({name:'hare',get at(){return [x,y,z]},get mode(){return mode},put,m,
   step(dt,me){
    const dx=me.x-x,dz=me.z-z,d=hypot(dx,dz);clock+=dt
    if(mode==='away'){if((away-=dt)>0)return;const free=homes.map((s,i)=>i).filter(i=>i!==home&&hypot(homes[i][0]-me.x,homes[i][1]-me.z)>80);if(free.length)put(free[floor(random()*free.length)%free.length]);return}
    if(mode==='sit'&&me.playing&&d<12+.5*me.speed){mode='run';zig=0}
    if(mode==='run'){
     // Straight away from the car, with a sharp turn now and then.
     zig-=dt;if(zig<0){zig=.5+.7*random();spin=(random()<.5?-1:1)*(.5+.6*random())}
     const want=way(x,z,atan2(-dx,-dz)+spin*cl(1.4-d/40),.6,7),diff=bend(want-yaw);yaw+=cl(diff*7,-6,6)*dt;v=go(v,13.5,3.4,dt);x+=sin(yaw)*v*dt;z+=cos(yaw)*v*dt;if(d<2.4){const k=(2.4-d)/max(.1,d);x-=dx*k;z-=dz*k}
     phase+=dt*17.5;if(d>85||plan.inside(x,z)<-6){mode='away';away=20+20*random();m.root.visible=false;return}
     if(random()<dt*26)me.spawn(x-sin(yaw)*.3,.12,z-cos(yaw)*.3,-sin(yaw)*1.2+.8*(random()-.5),.7+.5*random(),-cos(yaw)*1.2+.8*(random()-.5),.55,.30,.35)
    }
    const run=cl(v/7),s=sin(phase),sit=1-run;y=go(y,ground(x,z)+.05,12,dt)
    // Gathered with the hind feet in front of the ears, then stretched out.
    m.at('body').set(run*.30*cos(phase)-.42*sit,0,0);m.at('fore').set(run*(-.55+1.15*s)+.42*sit,0,0);m.at('hind').set(run*(.45-1.35*s)+.42*sit,0,0);m.at('head').set(-run*.20*cos(phase)+.30*sit+.05*sin(clock*3)*sit,.35*sin(clock*.5)*sit,0);m.at('ears').set(-1.05*run+.08*sin(clock*1.1)*sit,.25*sin(clock*.8)*sit,0);m.lift.set(0,run*.17*max(0,cos(phase+.4))+.03*sit,0)
    m.show(hypot(me.eye.x-x,me.eye.z-z)*1.5/me.zoom);settle(m,x,y,z,yaw)
    if(me.playing&&d<(mode==='run'?46:24)&&sees(me,x,.3,z,52,.86)){if((seen+=dt)>.35)note('hare')}else seen=0
   }})
 }

 // ── The goat of straw ──
 {
  const [gx,gz,turn]=goat,gy=at(gx,gz)*.45,straw=[0xd6b061,0xcda656,0xdab86c,0xc89f50],red=paint(0xe0281f,.55,0,'cloth'),char=paint(0x14110f,.95,0,'wood')
  // A bundle a metre long and a metre across, with a red band round each end.
  const bundle=kit.prototype(p=>{
   const n=coarse?18:30,rows=[];for(const [t,r] of [[-.56,.36],[-.52,.50],[-.36,.455],[-.30,.425],[-.24,.46],[0,.50],[.24,.46],[.30,.425],[.36,.455],[.52,.50],[.56,.36]])rows.push(Array.from({length:n+1},(_,i)=>{const a=(i%n)/n*2*PI,q=r*(1+.055*sin(i%n*2.7+t*3)+.045*sin(i%n*5.3)),e=abs(t)>.5?.05*sin(i%n*7.1+t*9):0;return [q*cos(a),t+e,q*sin(a)]}))
   p.sheet(rows,paint(0xffffff,.82,0,'straw'),{flip:true,along:true});for(const s of [-1,1]){p.cyl(0,s*.30,0,.475,.075,red,{n:coarse?12:20});p.cyl(0,s*.505,0,.455,.03,paint(0x9a7a45,.9,0,'bark'),{n:coarse?12:20})}
  })
  // Each one: from, to, radius. The first ones make up the trunk.
  const list=[...[[0,0],[-.30,-.12],[.30,-.12],[-.20,.24],[.20,.24],[-.18,-.36],[.18,-.36]].map(([u,v])=>[[u,1.92+v,-1.15],[u,1.92+v,1.12],.30]),
   ...[-1,1].flatMap(s=>[[[s*.42,0,.88],[s*.30,1.80,.82],.21],[[s*.42,0,-.95],[s*.30,1.80,-.86],.22]]),[[0,2.0,.92],[0,3.05,1.52],.34],[[0,2.62,.98],[0,3.22,1.30],.22],[[0,3.12,1.30],[0,2.86,2.18],.25],[[0,2.80,1.98],[0,2.10,1.92],.10],[[0,2.05,-1.12],[0,2.52,-1.46],.13],...[-1,1].map(s=>[[s*.10,3.12,1.42],[s*.44,3.02,1.18],.075])]
  const g=kit.at(gx,gy,gz,turn),M=new T.Matrix4,Q=new T.Quaternion,Y=new T.Vector3(0,1,0),A=new T.Vector3,B=new T.Vector3,base=new T.Matrix4().makeRotationY(turn).setPosition(gx,gy,gz)
  const body=kit.repeat(bundle,list.map((_,i)=>[gx,gy+1,gz,0,1]),{tones:straw,cast:true});body.frustumCulled=false
  // Plaited horns that sweep backwards, tied together at the tips.
  const horns=kit.repeat(kit.prototype(p=>{for(const s of [-1,1]){const way_=Array.from({length:9},(_,i)=>{const t=i/8,a=-.35+t*3.5;return [s*(.13+.34*sin(t*PI)*.9),3.22+.72*sin(a+.35)+.42*t*(1-t)*2,1.42-1.20*(1-cos(a*.62+.25))*.86]});for(let k=0;k<3;k++)p.tube(way_.map(([x,y,z],i)=>{const q=i*1.5+k*2.09,r=.052*(1-.55*i/8);return [x+r*cos(q),y+r*sin(q)*.6,z+r*sin(q)]}),.066-.004*k,paint(0xe0bc6e,.8,0,'straw'),{n:6,step:3,along:true});for(const i of [1,4,7])p.mesh(new T.TorusGeometry(.115-.02*i/7,.028,6,12),red,{x:way_[i][0],y:way_[i][1],z:way_[i][2],rx:i*.5})}}),[[gx,gy,gz,turn,1]],{cast:true})
  const snow=kit.repeat(kit.prototype(p=>{p.cap(0,2.375,-.05,.74,2.04,.23,{nx:7,nz:12,over:.10});p.at(0,3.285,1.52,0,.29).cap(0,0,0,.26,.50,.11,{nx:4,nz:5,over:.03})}),[[gx,gy,gz,turn,1]],{cast:false})
  // The frame inside is all that is left on Boxing Day, as every year.
  kit.goat={body,horns,snow,down:false}
  g.pliant({id:'goatframe'},g=>{
  for(const s of [-1,1]){g.bar([s*.42,-.1,.88],[s*.30,2.0,.82],.05,char,6);g.bar([s*.42,-.1,-.95],[s*.30,2.0,-.86],.05,char,6);g.bar([s*.22,1.9,-1.05],[s*.22,1.9,1.05],.045,char,6);g.bar([s*.10,3.0,1.45],[s*.17,3.42,1.40],.024,char,5)}
  for(const z of [-.86,0,.82])g.bar([-.32,1.95,z],[.32,1.95,z],.04,char,6);g.bar([0,1.95,.82],[0,3.1,1.45],.05,char,6);g.bar([0,3.1,1.45],[0,2.9,2.05],.04,char,6)
  })
  kit.at(gx-3.1,at(gx-3.1,gz-2.2)*.5,gz-2.2,PI-.25).loose({kind:'sign',mass:12,hold:1.4,wood:1,boxes:[...[-.5,.5].map(u=>[u,.7,0,.035,.75,.035]),[0,1.12,.04,.65,.36,.02]]},g=>g.bar([-.5,-.1,0],[-.5,1.45,0],.035,P.wood,6).bar([.5,-.1,0],[.5,1.45,0],.035,P.wood,6).box(0,1.12,.03,1.3,.72,.03,P.white).print(0,1.12,.05,1.24,.66,420,(c,W,H)=>{c.fillStyle='#f4efe2';c.fillRect(0,0,W,H);c.strokeStyle='#b01a17';c.lineWidth=12;c.strokeRect(9,9,W-18,H-18);c.fillStyle='#b01a17';c.textAlign='center';c.font='900 56px Arial';c.fillText('ELDNING',W/2,86,W-50);c.fillText('FÖRBJUDEN',W/2,142,W-50);c.fillStyle='#1c1a18';c.font='700 27px Arial';c.fillText('Gäller även avgasrör',W/2,192,W-50)}).cap(0,1.48,.03,1.28,.1,.07,{nx:6,nz:2}))
  let burn=-1,clock=0,seen=0,smoke=0;const tint=body.geometry.attributes.instTint,first=tint.array.slice(),tintH=horns.geometry.attributes.instTint
  function shape(t){
   if(kit.goat.down)return
   // Each bundle has its own hour. It blackens, shrinks and falls apart.
   list.forEach(([a,b,r],i)=>{
    const start=2+(i*.618%1)*7+(i<7?3:0),k=t<0?0:cl((t-start)/9),gone=soft(k);A.set(...a);B.set(...b).sub(A);const l=B.length(),w=r/.47*(1-.96*gone);B.divideScalar(l)
    M.compose(A.addScaledVector(B,l*(.5-.30*gone)),Q.setFromUnitVectors(Y,B),B.set(w,l*(1-.7*gone),w));body.setMatrixAt(i,M.premultiply(base));const d=1-.93*soft(cl(t<0?0:(t-start+2.5)/5));for(let c=0;c<3;c++)tint.array[i*4+c]=first[i*4+c]*d
   })
   body.instanceMatrix.needsUpdate=tint.needsUpdate=true;const h=t<0?0:soft(cl((t-4)/8)),q=t<0?0:cl(t/3);horns.visible=h<.99;tintH.array.fill(255*(1-.94*h),0,3);tintH.needsUpdate=true;snow.visible=q<.98;snow.setMatrixAt(0,M.makeScale(1,1-.0*q,1).premultiply(base));if(q>0)snow.position.y=-.35*q;snow.updateMatrix();snow.updateMatrixWorld(true)
  }
  shape(-1)
  // Flames: three sheets, one behind the other, that always face the eye.
  const heat={value:0},time={value:0},fire=new T.Mesh((()=>{const o=new T.InstancedBufferGeometry,q=new T.PlaneGeometry(1,1);o.index=q.index;o.setAttribute('position',q.attributes.position);o.setAttribute('uv',q.attributes.uv);o.setAttribute('sheet',new T.InstancedBufferAttribute(new Float32Array([-1,0,1]),1));o.instanceCount=3;return o})(),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{heat,time,spot:{value:new T.Vector3(gx,gy,gz)},along:{value:new T.Vector2(sin(turn),cos(turn))}},
   vertexShader:`attribute float sheet;uniform vec3 spot;uniform vec2 along;uniform float heat;varying vec2 q;varying float k,side;
   void main(){vec3 d=cameraPosition-spot;vec2 f=normalize(d.xz),s=vec2(f.y,-f.x);k=sheet;side=dot(s,along);q=vec2(position.x*6.4,(position.y+.5)*8.6-.1);vec3 p=spot+vec3(s.x,0.,s.y)*q.x+vec3(f.x,0.,f.y)*(sheet*.55+.25)+vec3(0.,q.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float heat,time;varying vec2 q;varying float k,side;
   float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n2(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
   float roll(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.27+n2(p*4.3+7.)*.15+n2(p*8.7+1.)*.08;}
   // How far a place is from a part of the goat. Upwards the way is shorter,
   // since that is where the flames go.
   float from(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a,e=p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.);e.y*=e.y>0.?.34-.10*heat:1.7;return length(e)-r;}
   void main(){
    float t=time*1.2+k*17.;vec2 m=q;m.x+=.62*(roll(vec2(q.x*.8+k*3.,q.y*.75-t*1.5))-.5)*min(1.,max(0.,q.y-.6)*.6);m.x-=.10*max(0.,q.y-2.5);
    float d=from(m,vec2(-1.15*side,1.9),vec2(1.10*side,1.9),.40);d=min(d,from(m,vec2(1.0*side,2.2),vec2(1.6*side,2.9),.26));
    for(int i=0;i<2;i++){float u=(i==0?-.92:.86)*side;d=min(d,from(m,vec2(u,.25),vec2(u*.95,1.6),.15));}
    vec2 p=vec2(m.x*1.15+k*5.,m.y*.62-t*2.1);float tongue=roll(p),lick=roll(p*vec2(2.3,1.5)+9.);
    float f=.30-d*(1.55-.75*heat)+(tongue-.50)*2.3-(1.-heat)*.55;f*=smoothstep(-.1,.25,q.y);if(f<=.02)discard;
    vec3 c=mix(vec3(.60,.055,.004),vec3(1.,.33,.035),smoothstep(.08,.55,f));c=mix(c,vec3(1.15,.74,.24),smoothstep(.50,1.15,f+.5*(lick-.5)));
    gl_FragColor=vec4(c*smoothstep(.02,.40,f)*(.45+.95*lick)*heat*.95,1.);
   }`}));fire.frustumCulled=false;fire.userData.noBatch=true;fire.layers.set(1);fire.renderOrder=6;fire.visible=false;scene.add(fire)
  const n=coarse?46:110,spark=new T.Points((()=>{const o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));o.setAttribute('own',new T.BufferAttribute(Float32Array.from({length:n*4},(_,i)=>(i*.7548777+.31*(i%4))%1),4));return o})(),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{heat,time,spot:{value:new T.Vector3(gx,gy,gz)},tall:{value:700}},
   vertexShader:`attribute vec4 own;uniform vec3 spot;uniform float heat,time,tall;varying float a;
   void main(){float t=fract(time*(.24+.22*own.x)+own.y),r=.3+1.2*own.z;vec3 p=spot+vec3((own.w-.5)*2.4,1.2+own.z,(own.x-.5)*2.4)+vec3(sin(t*7.+own.w*40.)*.35*t+t*t*2.6,t*(5.5+5.*own.z),cos(t*6.+own.x*37.)*.35*t);
   a=heat*(1.-t)*smoothstep(0.,.08,t)*(.5+.5*sin(time*30.+own.y*60.));vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(tall*.024*r/max(.5,-q.z),1.,7.);}`,
   fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(5.,1.9,.35)*a*(1.-smoothstep(.1,.5,d)),1.);}'}));spark.frustumCulled=false;spark.userData.noBatch=true;spark.layers.set(1);spark.renderOrder=6;spark.visible=false;scene.add(spark)
  things.push({name:'goat',at:[gx,gy,gz],light(){if(burn<0)burn=0},get burn(){return burn},get heat(){return heat.value},
   step(dt,me){
    const d=hypot(me.x-gx,me.z-gz),f=me.flame;clock+=dt
    if(burn<0){if(f.energy>.3&&hypot(f.x-gx,f.z-gz)<4.4&&me.playing)burn=0;else return}
    if(!burn)me.say?.('whoosh',gx,gz,.85,24)
    burn+=dt;if(burn>64)return
    if(burn<26)shape(burn)
    const flicker=.88+.12*sin(clock*13)*sin(clock*7.3)+.06*sin(clock*29),was=heat.value;heat.value=soft(cl(burn/5))*(1-soft(cl((burn-17)/26)))
    time.value=clock;fire.visible=spark.visible=heat.value>.01;if(was+heat.value>0)uniforms.bonfire.value.set(gx,gy+1.7+.5*heat.value,gz,heat.value*flicker);spark.material.uniforms.tall.value=me.tall
    // A pillar of smoke that leans with the wind, thinner when only embers are left.
    if(d<130)for(smoke+=dt*(coarse?7:12)*min(1,heat.value*3+.25*cl((60-burn)/10));smoke>=1;smoke--)me.spawn(gx+1.2*(random()-.5),gy+2.2+2.4*heat.value*random(),gz+1.2*(random()-.5),.5+.5*random(),1.6+1.4*random(),.3*(random()-.5),2.6+1.4*random(),.75,2.0+1.8*random())
    if(burn>1.4&&d<70&&me.playing&&(seen+=dt)>.4)note('bock')
   }})
 }

 // ── The car that stayed in the woods ──
 {
  let near=0
  things.push({name:'wreck',step(dt,me){
   if(me.playing&&hypot(me.x-wreck[0],me.z-wreck[1])<16&&sees(me,wreck[0],.8,wreck[1],24,.8)){if((near+=dt)>.5)note('vrak')}else near=0
  }})
 }
 return {things,by:Object.fromEntries(things.map(t=>[t.name,t])),step(dt,me){for(const t of things)t.step(min(dt,.1),me)}}
}
