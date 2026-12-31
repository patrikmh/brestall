// The other five in a heat of folkrace. They are parked cars with somebody at
// the wheel: crash.js pushes them about like any other, and in between they
// steer for a line round the track, brake for the corners, slide a little and
// go round whoever is in the way. Only numbers in and numbers out here.
const {abs,atan2,cos,floor,hypot,max,min,PI,sign,sin,sqrt}=Math
const wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a,b)=>max(a,min(b,v))
export const LAPS=3
// How much of the grip each of them dares to use, how well they pull away and
// which side of the line they like to keep.
const drivers=[{nerve:1.035,pull:4.5,side:.5},{nerve:1.005,pull:4.9,side:-1.1},{nerve:.985,pull:4.1,side:1.3},{nerve:.955,pull:4.4,side:-.4},{nerve:.925,pull:4.0,side:0}]

// The way round, one point to the metre, with how fast each may be taken.
export function racingLine(line){
 const pts=[];for(let i=1;i<line.length;i++){const [a,b,w]=line[i-1],[c,d,q]=line[i],l=hypot(c-a,d-b),n=max(1,Math.round(l));for(let k=0;k<n;k++)pts.push([a+(c-a)*k/n,b+(d-b)*k/n,w+(q-w)*k/n])}
 const n=pts.length,at=i=>pts[((i%n)+n)%n]
 // Cut the corners as far as the width lets them: pull the line tight.
 let own=pts.map(p=>[p[0],p[1]])
 for(let turn=0;turn<240;turn++)own=own.map(([x,z],i)=>{
  const a=own[(i+n-3)%n],b=own[(i+3)%n],p=pts[i];let u=x+((a[0]+b[0])/2-x)*.5-p[0],v=z+((a[1]+b[1])/2-z)*.5-p[1];const d=hypot(u,v),most=p[2]/2-2.3
  if(d>most){u*=most/d;v*=most/d}return [p[0]+u,p[1]+v]})
 const step=own.map((p,i)=>hypot(own[(i+1)%n][0]-p[0],own[(i+1)%n][1]-p[1])),length=step.reduce((a,b)=>a+b,0),mile=[0];for(const s of step)mile.push(mile.at(-1)+s)
 const bend=own.map((p,i)=>{const a=own[(i+n-6)%n],b=own[(i+6)%n],h=wrap(atan2(b[0]-p[0],b[1]-p[1])-atan2(p[0]-a[0],p[1]-a[1]));return h/((hypot(b[0]-p[0],b[1]-p[1])+hypot(p[0]-a[0],p[1]-a[1]))/2)})
 return {n,own,step,mile,length,bend,wide:pts.map(p=>p[2]),at,
  // The nearest point, sought for close to the last one.
  near(x,z,from=null){let best=1e9,k=0;const go=i=>{i=((i%n)+n)%n;const d=hypot(own[i][0]-x,own[i][1]-z);if(d<best){best=d;k=i}};if(from===null)for(let i=0;i<n;i+=2)go(i);else for(let i=-14;i<=22;i++)go(from+i);return {k,off:best}},
  pace(grip,top,brake){
   const v=bend.map(b=>min(top,sqrt(grip/max(.004,abs(b)))));for(let turn=0;turn<2;turn++)for(let i=n-1;i>=0;i--)v[i]=min(v[i],sqrt(v[(i+1)%n]**2+2*brake*step[i]));return v}}
}

// cars: those that somebody drives, as crash.js has them. line: the way round.
// start: where the player waits. finish: a point on the line that every lap
// counts from. plan: how far out the track goes.
export function createHeat({cars,line,start,finish=start,plan,random=Math.random}){
 const path=racingLine(line),{n,own}=path,base=path.near(...finish).k,crew=cars.map((p,i)=>({p,...drivers[i%drivers.length],v:null}))
 for(const c of crew){c.v=path.pace(4.3*c.nerve,21*c.nerve,3.6)}
 const us={k:0,s:0,lap:0,done:0,last:null,best:0},order=[];let state='idle',time=0,ready=0,events=[],early=false,place=0
 // Metres driven since the line, counted on for every lap.
 const metres=k=>{let s=path.mile[k]-path.mile[base];return s<0?s+path.length:s}
 function settle(c,x,z){c.k=path.near(x,z).k;const s=metres(c.k);c.s=s>path.length*.6?s-path.length:s;c.done=0}
 function follow(c,x,z){
  let q=path.near(x,z,c.k);if(q.off>16)q=path.near(x,z)
  const was=metres(c.k),now=metres(q.k);let d=now-was;if(d>path.length/2)d-=path.length;if(d<-path.length/2)d+=path.length
  c.k=q.k;c.off=q.off;c.s+=d;return d
 }
 function reset(x,z){
  state='idle';time=ready=0;early=false;place=0;order.length=0
  for(const c of crew){c.p.pilot=null;c.p.live={roll:0,steer:0,lean:0,nod:0,brake:0};c.was=c.sway=c.dip=0;c.stuck=c.back=c.wrong=0;c.hurt=0;c.out=false;c.lane=c.side;settle(c,c.p.x,c.p.z)}
  settle(us,x,z);us.last=[x,z];us.near=false;us.lap=us.gates=0;us.off=0;us.warned=-9
 }
 const grid=[start[0],start[1]]
 // One of them, for a short moment. This takes the place of the locked wheels
 // that a parked car has in crash.js.
 function drive(c,dt){
  const {p}=c;let u=p.vx*sin(p.yaw)+p.vz*cos(p.yaw),l=p.vx*cos(p.yaw)-p.vz*sin(p.yaw)
  if(c.out||state==='idle'||state==='count'){
   const stop=c.out?1.7:6;u-=sign(u)*min(abs(u),stop*dt);l*=Math.exp(-3*dt);p.omega*=Math.exp(-3*dt)
  }else{
   const v=hypot(p.vx,p.vz),look=5.5+.62*v;let k=c.k,left=look;while(left>0){left-=path.step[k];k=(k+1)%n}
   // Somebody slower in front: go past on the side where there is room.
   let aim=c.side,held=1
   for(const o of c.others){const dx=o.x-p.x,dz=o.z-p.z,far=dx*sin(p.yaw)+dz*cos(p.yaw),wide=dx*cos(p.yaw)-dz*sin(p.yaw);if(far>1&&far<13&&abs(wide)<2.7){aim=wide>0?-3.1:3.1;if(far<6.2&&abs(wide)<1.7&&hypot(o.vx,o.vz)<v)held=.72}}
   c.lane+=clamp(aim-c.lane,-2.6*dt,2.6*dt)
   const [ax,az]=own[k],[bx,bz]=own[(k+2)%n],h=atan2(bx-ax,bz-az),room=max(0,path.wide[k]/2-1.9),cx=ax-path.at(k)[0],cz=az-path.at(k)[1],now=cx*cos(h)-cz*sin(h),lane=clamp(now+c.lane,-room,room)-now
   const tx=ax+lane*cos(h),tz=az-lane*sin(h),bearing=atan2(tx-p.x,tz-p.z),bend=path.bend[c.k]
   // They hang the tail out in the corners, more the faster it goes.
   const tail=clamp(bend*v*1.15,-.5,.5),err=wrap(bearing+tail-p.yaw)
   if(c.back>0){
    // Stuck against something: back out with the wheels the other way.
    c.back-=dt;u+=clamp(-4.2-u,-5*dt,5*dt);p.omega+=(clamp(-err*1.3,-1,1)-p.omega)*min(1,5*dt)
   }else{
    const lead=clamp((us.s-c.s)/150,-.09,.11),want=c.v[c.k]*(1+lead)*held*(abs(err)>.8?.5:1)*(c.off>9?.6:1)*(1-.28*min(1,c.hurt/34))
    u+=u<want?min(want-u,c.pull*(1-.62*max(0,u)/24)*dt):-min(u-want,4.6*dt)
    const turn=clamp(err*(2.1+.05*v),-2.1,2.1)*min(1,(abs(u)+.6)/3.4);p.omega+=(turn-p.omega)*min(1,6.5*dt)
    c.stuck=v<1.1?c.stuck+dt:max(0,c.stuck-2*dt);if(c.stuck>1.5){c.stuck=0;c.back=1.1+.5*random()}
   }
   // Gravel under snow: the car goes on sideways for a while before it bites.
   const hold=Math.exp(-(2.5+2/(1+v*.2))*dt);u+=abs(l)*(1-hold)*.35*sign(u||1);l*=hold
  }
  p.vx=u*sin(p.yaw)+l*cos(p.yaw);p.vz=u*cos(p.yaw)-l*sin(p.yaw)
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.yaw+=p.omega*dt
  // What shows of it: the wheels roll, steer into the slide and lock up, and the
  // body leans out of the corner, dips and comes back a little late.
  const e_=c.p.live,fast=hypot(p.vx,p.vz),push=(u-c.was)/max(dt,.004);c.was=u
  e_.roll=(e_.roll+u*dt/.31)%(2*PI);e_.steer+=(clamp(atan2(l,abs(u)+1.5)+p.omega*2.4/max(4,abs(u)),-.62,.62)*min(1,fast/2)-e_.steer)*min(1,9*dt)
  const lean=clamp(u*p.omega*.0062,-.075,.075)+.006*sin(c.s*1.7+c.nerve*90)*min(1,fast/9),nod=clamp(-push*.0045,-.028,.028)+.005*sin(c.s*2.3+c.nerve*40)*min(1,fast/9)
  c.sway+=((lean-e_.lean)*70-c.sway*9)*dt;e_.lean+=c.sway*dt;c.dip+=((nod-e_.nod)*90-c.dip*11)*dt;e_.nod+=c.dip*dt
  e_.brake+=((state==='race'?push<-1.4&&u>2:true)-e_.brake)*min(1,14*dt)
  // The bank beside the track.
  const e=plan.inside(p.x,p.z)-1.3
  if(e<0){const dx=plan.inside(p.x+.5,p.z)-plan.inside(p.x-.5,p.z),dz=plan.inside(p.x,p.z+.5)-plan.inside(p.x,p.z-.5),d=hypot(dx,dz);if(d>.001){const nx=dx/d,nz=dz/d,v=p.vx*nx+p.vz*nz;p.x-=nx*e;p.z-=nz*e;if(v<0){p.vx-=nx*v*1.15;p.vz-=nz*v*1.15;p.vx*=.97;p.vz*=.97}}}
  follow(c,p.x,p.z)
 }
 const launch=()=>{state='race';time=0;for(const c of crew)c.stuck=0;events.push({kind:'go'})}
 // Once a picture, before crash.js moves everything.
 function step(dt,me){
  const {x,z}=me;if(us.last&&hypot(x-us.last[0],z-us.last[1])>12)settle(us,x,z);else follow(us,x,z);us.last=[x,z]
  const home=hypot(x-grid[0],z-grid[1])
  if(state==='idle'){
   ready=home<4&&me.speed<.7?ready+dt:0
   if(ready>.7){state='count';time=0;events.push({kind:'ready'})}
   // Whoever drives off before the lamps are lit gets the others along at once.
   else if(us.near&&home>1.6&&home<14&&me.speed>.7)launch()
   us.near=home<4||us.near&&home<14
  }
  else if(state==='count'){
   const was=floor(time);time+=dt;if(floor(time)>was&&time<3)events.push({kind:'tick'})
   if(home>40){state='idle';ready=0}else if(home>1.6){early=true;launch()}else if(time>=3)launch()
  }else{time+=dt}
  const field=[me,...crew.map(c=>c.p)]
  for(const c of crew){
   c.others=field.filter(o=>o!==c.p)
   if(!c.p.pilot)c.p.pilot=(p,t)=>{const m=max(1,Math.ceil(t/.017));for(let i=0;i<m;i++)drive(c,t/m)}
   c.p.moving=state==='race'||hypot(c.p.vx,c.p.vz)>.05||c.p.moving&&state!=='idle'
   if(state==='race'&&!c.done&&c.s>=path.length*LAPS){c.done=time;order.push(c)}
  }
  if(state==='race'&&!us.done){
   // Nobody gets a lap for a way across the field. At seven places round it one
   // has to be on the track.
   const part=((us.s%path.length)+path.length)%path.length/path.length;for(let i=0;i<7;i++)if(abs(part-.125*(i+1))<.03&&us.off<path.wide[us.k]/2+2.5)us.gates|=1<<i
   if(us.s>=path.length*(us.lap+1)&&us.gates!==127){us.s-=path.length;us.gates=0;us.warned=time;events.push({kind:'cut'})}
   const lap=floor(max(0,us.s)/path.length)
   if(lap>us.lap){us.lap=lap;us.gates=0;if(lap<LAPS)events.push({kind:'lap',lap})}else if(us.s<0){us.lap=0;us.gates=0}
   place=1+crew.filter(c=>c.done||!c.out&&c.s>us.s).length
   if(us.s>=path.length*LAPS){us.done=time;order.push(us);if(early&&place<6)place++;events.push({kind:'end',place,time,early})}
  }
  const out=events;events=[];return out
 }
 // A hard knock slows them down, and enough of them end the race for that car.
 function hit(p,force){const c=crew.find(c=>c.p===p);if(!c||c.out||force<3.4)return;c.hurt+=force;if(c.hurt>64){c.out=true;events.push({kind:'out',car:p})}}
 // The plate at the top: where one lies and how far it is to go.
 const nth=k=>k+(k<3?':a':':e')
 function view(){
  if(state==='count')return {state:'run',score:String(3-floor(min(2.99,time))),note:'Klara på startplattan',bar:time/3,medal:0}
  if(state!=='race'||us.done)return null
  if(time<1.4)return {state:'run',score:'KÖR!',note:early?'Tjuvstart, en placering ner':'Tre varv',medal:0,bar:1}
  if(time-us.warned<3)return {state:'run',score:nth(place)+' av '+(crew.length+1),note:'Du genade, varvet räknas inte',bar:clamp(us.s/(path.length*LAPS),0,1),medal:0}
  const ahead=crew.filter(c=>!c.out&&!c.done&&c.s>us.s).sort((a,b)=>a.s-b.s)[0]
  return {state:'run',score:nth(place)+' av '+(crew.length+1),note:'Varv '+min(LAPS,us.lap+1)+' av '+LAPS+(ahead?' · '+Math.round(ahead.s-us.s)+' m till nästa':place===1?' · du leder':''),bar:clamp(us.s/(path.length*LAPS),0,1),medal:place<4?4-place:0}
 }
 reset(...grid)
 return {step,hit,view,reset,path,crew,us,nth,get state(){return state},get busy(){return state==='count'||state==='race'&&!us.done},get time(){return time}}
}
