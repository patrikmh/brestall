import {skogen,atDepot,folkrace} from './bana.js'
import {loop} from './forestplan.js?v=72'
import {lines,masts,zones} from './site.js'

// Four small challenges out on the site. Each one begins by itself when the
// car is driven up to it, and nothing ever stops the driver from leaving.
// Only numbers in and numbers out here, so that the rules can be tested.
// The woods have one instead: a timed lap of the whole way round.
const {abs,atan2,cos,floor,hypot,max,min,PI,sign,sin}=Math
const wrap=a=>atan2(sin(a),cos(a))
export const SLIDE=.19 // About eleven degrees of slip counts as a slide.

// Neither the lamp post nor the bend can be found at the other places.
const post=!atDepot?masts[0]:masts.find(([x,z])=>!x&&z===34)
const box={x:35.2,z:-24,way:.16,wide:3.7,long:6.9,run:27}
const gates=[56,33,10,-13,-36].map((z,i)=>({x:-32+(i%2?3.4:-3.4),z,wide:6.4}))
const bend=!atDepot?[[0,0,8],[1,0,8]]:lines.find(l=>l.kind==='street'&&l.line[0][0]===59&&l.line[0][1]===60).line
// ── The lap in the woods ──
// Eight gates, evenly spread, which all have to be passed in order. That leaves
// it to the driver to cut a corner over a clear-cut, but not to take the track
// across to the other side.
const around_=skogen?lines.find(l=>l.name===loop).line:[[0,0,8],[1,0,8]]
const sum=around_.slice(1).reduce((a,[x,z],i)=>[...a,a.at(-1)+hypot(x-around_[i][0],z-around_[i][1])],[0]),LAP=sum.at(-1)
function along(s){
 s=(s%LAP+LAP)%LAP;const i=max(1,sum.findIndex(v=>v>=s)),[a,b,w]=around_[i-1],[c,d,q]=around_[i],l=sum[i]-sum[i-1],t=(s-sum[i-1])/l
 return {x:a+(c-a)*t,z:b+(d-b)*t,u:(c-a)/l,v:(d-b)/l,wide:w+(q-w)*t}
}
const START=(()=>{const [x,z]=zones[0].at;let best=0,d=1e9;for(let s=0;s<LAP;s+=.5){const p=along(s),k=hypot(p.x-x,p.z-z);if(k<d){d=k;best=s}}return best+24})()
export const GATES=folkrace?16:8,lapGates=skogen?Array.from({length:GATES},(_,i)=>along(START+i*LAP/GATES)):[]
// A lap is worth more the shorter it takes, so the score is what is left of
// ten minutes.
const FULL=600,lap=folkrace?[88,72,61]:[195,165,145]
const besideGate=(g,s,o)=>({x:g.x-g.v*s*(g.wide/2+o),z:g.z+g.u*s*(g.wide/2+o)})
const clock=t=>{const c=Math.round(t*10);return floor(c/600)+':'+String(floor(c/10)%60).padStart(2,'0')+','+c%10}
// medals: what it takes for bronze, silver and gold. at: where the car is put
// when the challenge is picked from the menu or tried again. signs: position
// and heading, where zero faces south.
export const trials=skogen?[
 // The heat is run by rivals.js. Here is only what comes of it: seven less the
 // place at the finish, so that more is better as for the others.
 ...folkrace?[{id:'heat',name:'Heatet',rule:'Tre varv mot fem andra. Stanna på startplattan så släcks lamporna',medals:[4,5,6],unit:'',at:zones[0].at,signs:[]}]:[],
 ...folkrace?[]:[{id:'troll',name:'Trolljakten',short:'Troll',rule:'Kör omkull alla femton trollen längs Ulrikarundan så fort du kan',medals:[FULL-330,FULL-260,FULL-205],unit:'',at:zones[0].at,signs:[]}],
 {id:'rundan',name:loop,short:'Varv',rule:'Kör ett helt varv på tid, åt vilket håll du vill',medals:lap.map(t=>FULL-t),unit:'',laps:lapGates,at:zones[0].at,
  signs:[1,-1].map(s=>{const g=lapGates[0],p=besideGate(g,s,1.9);return [p.x,p.z,atan2(-g.u*s,-g.v*s)+.12]})}
]:[
 {id:'rutan',name:'Rutan',rule:'Bromsa med HAND eller mellanslag och stanna baklänges i rutan',medals:[50,70,88],unit:'poäng',box,at:[43,24,.16],signs:[[45.4,3.2,.1]]},
 {id:'stolpen',name:'Runt stolpen',short:'Stolpen',rule:'Sladda så många varv du kan',medals:[1,2,3],unit:'varv',post:{x:post[0],z:post[1],reach:19},at:[29,24,1.56],signs:[[23.4,43.4,PI/2+.35]]},
 {id:'portar',name:'Portarna',rule:'Sladda genom de fem portarna',medals:[3,4,5],unit:'av 5',gates,at:[-34.6,73,.02],signs:[[-26.4,59,-.15],[-26.4,-39.6,PI+.15]]},
 {id:'vallen',name:'Plogvallen',rule:'Håll bakvagnen intill vallen genom kurvan',medals:[12,22,34],unit:'m',bend,at:[56,59.6,-PI/2],signs:[[72.8,54.2,-PI/2+.15]]}
]
// How far along the bend and how far out from its centre line a point lies.
const legs=bend.slice(1).map(([x,z,w],i)=>{const [a,b,w0]=bend[i],l=hypot(x-a,z-b);return {a,b,u:(x-a)/l,v:(z-b)/l,l,w0,w1:w,from:0}})
let gone=0;for(const l of legs){l.from=gone;gone+=l.l}
export function onBend(x,z){
 let best={off:1e9,s:0,out:0}
 for(const l of legs){
  const t=max(0,min(l.l,(x-l.a)*l.u+(z-l.b)*l.v)),dx=x-l.a-l.u*t,dz=z-l.b-l.v*t,off=hypot(dx,dz)
  if(off<best.off)best={off,s:l.from+t,out:dx*l.v-dz*l.u}
 }
 return best
}
// The other way round. out is counted from the edge of the road.
function besideBend(s,out){
 const l=legs.find(l=>s<=l.from+l.l)??legs.at(-1),t=s-l.from,o=out+(l.w0+(l.w1-l.w0)*t/l.l)/2
 return {x:l.a+l.u*t+l.v*o,z:l.b+l.v*t-l.u*o}
}
// The bank ends where the road to the filling station joins.
export const bank={from:12,to:60}
export const poles=skogen?lapGates.flatMap((g,i)=>[1,-1].map(s=>({...besideGate(g,s,.95),trial:'rundan',gate:i}))):[]
if(!skogen){for(const [i,g] of gates.entries())for(const s of [-1,1])poles.push({x:g.x+s*g.wide/2,z:g.z,trial:'portar',gate:i})
for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
 const c=cos(box.way),s=sin(box.way),a=i*box.wide/2,b=j*box.long/2
 poles.push({x:box.x+a*c+b*s,z:box.z-a*s+b*c,trial:'rutan',gate:-1})
}
// Markers stand in the bank along the part of the bend that counts.
for(let q=15;q<=58;q+=7)poles.push({...besideBend(q,.75),trial:'vallen',gate:-1})}
// The plough has been here just before you, so no drifts lie in the way.
// Circles as x, z, radius and, for the lamp post, an inner radius.
export const cleared=skogen?[]:[[post[0],post[1],22,2.4],[box.x,box.z,9],[37.6,-9,6],[39.6,3,6],...gates.map(g=>[g.x,g.z,8]),...gates.slice(1).map((g,i)=>[-32,(g.z+gates[i].z)/2,7])]

const decimal=(v,n)=>v.toFixed(n).replace('.',',')
export const shown=(id,score)=>id==='troll'?clock(FULL-score):id==='heat'?'Plats '+(7-score):id==='rundan'?clock(FULL-score):id==='stolpen'?decimal(floor(score*10+1e-6)/10,1)+' varv':id==='portar'?floor(score)+' av 5'+(score%1?', '+decimal(60*(1-score%1/.99),1)+' s':''):id==='vallen'?floor(score)+' m':Math.round(score)+' poäng'
export const medal=(t,score)=>t.medals.filter(m=>score>=m-1e-9).length
// What an earlier visit has left behind. Anything else than a result is thrown
// away, and the medals follow the limits as they are now.
const tidy=old=>Object.fromEntries(trials.flatMap(t=>{const score=old?.[t.id]?.score;return score>0&&Number.isFinite(score)?[[t.id,{score,medal:medal(t,score)}]]:[]}))

// edge(x,z): metres from the ploughed edge, positive on the road. saved holds
// the best results and keep is called when one of them is beaten.
export function createTrials({edge,saved:old=null,keep=()=>{}}){
 const saved=tidy(old)
 let run=null,near=null,after=null,rest=0,last=null,events=[]
 const slips=[]
 const say=(kind,data={})=>events.push({kind,...data})
 function begin(t,data){run={t,time:0,loose:0,score:0,best:0,...data};after=null;say('start',{id:t.id})}
 function finish(score,note,text=shown(run.t.id,score)){
  const {t}=run,got=medal(t,score),before=saved[t.id],record=score>0&&(!before||score>before.score+1e-6)
  if(record){saved[t.id]={score,medal:got};keep(saved)}
  // The result stays for a while before the next attempt can begin, also when
  // the car goes on sliding.
  after={t,score,medal:got,record:record&&!!before,note,text,time:0};run=null;rest=2.2
  say('end',{id:t.id,medal:got,record})
 }
 const drop=()=>{run=null;rest=.5}
 // Corners of the car in the world, a little inside the bumpers.
 function touches(car,p){
  const c=cos(car.yaw),s=sin(car.yaw),dx=p.x-car.x,dz=p.z-car.z,a=dx*c-dz*s,b=dx*s+dz*c
  return abs(a)<.9&&abs(b)<2.3
 }
 const rules={
  troll:{distance:()=>1e3,ready(){},step(){},live:()=>''},
  heat:{distance:()=>1e3,ready(){},step(){},live:()=>''},
  rundan:{
   distance:(t,car)=>max(0,hypot(car.x-t.laps[0].x,car.z-t.laps[0].z)-32),
   ready(t,car){const way=through(t.laps[0],car);if(way&&car.speed>2)begin(t,{next:1,step:way})},
   step(t,car){
    // Whoever has been put somewhere else has not driven there.
    if(last&&hypot(car.x-last.x,car.z-last.z)>12)return drop()
    const gate=k=>t.laps[((run.step*k)%GATES+GATES)%GATES],way=through(gate(run.next),car)
    if(way===run.step){
     if(run.next++<GATES)return say('point',{id:t.id})
     // The next lap starts where this one ends, while the time is still shown.
     const {step,time}=run;finish(FULL-time,time<lap[2]?folkrace?'Rekordfart i Kisa':'Rekordfart genom skogen':step>0?'Norrut först':'Söderut först');if(FULL-time<=0)return
     run={t,time:0,loose:0,score:0,best:0,next:1,step,flying:true};return
    }
    // Over the line again before the lap is done: it starts anew, whichever way
    // the car is going now. A result that is still shown stays.
    const again=through(t.laps[0],car);if(again&&(again!==run.step||run.next<GATES)){const old=after;begin(t,{next:1,step:again,flying:!!old});after=old;return}
    if(run.next<GATES&&through(gate(run.next+1),car)===run.step)return finish(0,'Du missade en kontroll','Ogiltigt')
    if(run.time>FULL-10)return drop()
    run.score=FULL-run.time
   },
   live:()=>clock(run.time),
   note(t){const m=medal(t,FULL-run.time),k=GATES-run.next+1;return `${k>1?k+' kontroller kvar':'Mot mål'}${m?`, ${['','brons','silver','guld'][m]} till ${clock(FULL-t.medals[m-1]).slice(0,-2)}`:''}`}
  },
  stolpen:{
   distance:(t,car)=>max(0,hypot(car.x-t.post.x,car.z-t.post.z)-t.post.reach-4),
   ready(t,car,dt){
    const d=hypot(car.x-t.post.x,car.z-t.post.z),turn=around(t,car)
    this.held=d<t.post.reach&&car.speed>3.2&&abs(car.slip)>SLIDE&&abs(turn)>.14?(this.held||0)+dt:0
    if(this.held>.22){this.held=0;begin(t,{turned:0,way:sign(turn),laps:0})}
   },
   step(t,car,dt){
    const d=hypot(car.x-t.post.x,car.z-t.post.z),sliding=abs(car.slip)>SLIDE*.8&&car.speed>1.7
    run.turned+=around(t,car)*dt*run.way
    run.loose=sliding?max(0,run.loose-dt*3):run.loose+dt
    if(sliding)run.score=max(run.score,run.turned/(2*PI))
    if(floor(run.score)>run.laps){run.laps=floor(run.score);say('point',{id:t.id})}
    const why=d>t.post.reach+1.5?'Utanför ringen':run.loose>.85?'Bilen rätade upp sig':car.impact>1.2&&d<5?'Du körde på stolpen':run.turned<run.score*2*PI-1?'Du vände':''
    if(why)run.score<.35?drop():finish(run.score,why)
   },
   live:()=>shown('stolpen',run.score),bar:()=>1-run.loose/.85
  },
  portar:{
   distance:(t,car)=>max(0,min(...[t.gates[0],t.gates.at(-1)].map(g=>hypot(car.x-g.x,car.z-g.z)))-12),
   ready(t,car){
    for(const [i,k] of [[0,1],[t.gates.length-1,-1]]){
     const g=t.gates[i],c=crossing(g,car)
     if(c&&c.inside&&sign(t.gates[i+k].z-g.z)===c.way){begin(t,{next:i,step:k,marks:[],hit:new Set});this.pass(t,car,c);return}
    }
   },
   pass(t,car,c){
    const slid=max(...slips.map(s=>s[1]),abs(car.slip))>SLIDE,mark=!c.inside?'miss':!slid?'dry':run.spoilt===run.marks.length?'hit':'ok'
    run.marks.push(mark);run.spoilt=undefined
    if(mark==='ok'){run.score++;say('point',{id:t.id})}else say('miss',{id:t.id})
    run.next+=run.step
   },
   step(t,car,dt){
    // A pole that is hit takes the gate with it, also just after passing.
    for(const p of poles)if(p.trial==='portar'&&!run.hit.has(p)&&touches(car,p)){
     run.hit.add(p);const k=run.step>0?p.gate:t.gates.length-1-p.gate
     if(run.marks[k]==='ok'){run.marks[k]='hit';run.score--;say('miss',{id:t.id})}else if(run.marks[k]===undefined)run.spoilt=k
    }
    const g=t.gates[run.next]
    if(g){
     const c=crossing(g,car)
     if(c&&c.way===run.step*sign(t.gates[1].z-t.gates[0].z))this.pass(t,car,c)
     if(run.time>45||hypot(car.x-g.x,car.z-g.z)>46)return run.marks.length>1?finish(run.score,'Avbruten'):drop()
     run.end=run.time
    }else if(run.time>run.end+.5){
     const time=run.end,touched=run.marks.filter(m=>m==='hit').length,dry=run.marks.filter(m=>m==='dry').length
     // A whole gate always beats a faster time. The time settles a draw and is
     // kept as the decimals of the result.
     finish(run.score+(run.score>0?max(0,1-time/60)*.99:0),decimal(time,1)+' s'+(touched?touched>1?`, ${touched} pinnar nuddade`:', en pinne nuddad':dry?dry>1?`, ${dry} portar utan sladd`:', en port utan sladd':''),shown('portar',run.score))
    }
   },
   live:()=>shown('portar',run.score),marks:()=>[0,1,2,3,4].map(i=>run.marks[i]??'')
  },
  rutan:{
   distance(t,car){const [a,b]=inBox(t.box,car);return abs(a)>11?1e3:max(0,abs(b)-t.box.run-14)},
   ready(t,car){
    const [a,b]=inBox(t.box,car),[,q]=inBox(t.box,last??car),r=t.box.run
    if(abs(a)<9)for(const s of [1,-1])if(s*q>r&&s*b<=r&&car.speed>4.4)begin(t,{side:s,turned:0,hand:false,still:0,hit:new Set})
   },
   step(t,car,dt){
    const [a,b]=inBox(t.box,car)
    run.turned+=wrap(car.yaw-(last??car).yaw)
    if(car.hand&&car.speed>3)run.hand=true
    for(const p of poles)if(p.trial==='rutan'&&!run.hit.has(p)&&touches(car,p)){run.hit.add(p);say('miss',{id:t.id})}
    run.still=car.speed<.45?run.still+dt:0
    if(run.time>16||hypot(a,b)>t.box.run+8||run.side*b< -t.box.run*.8)return run.hand?finish(0,'Du körde förbi rutan','0 poäng'):drop()
    if(run.still<.22)return
    if(!run.hand&&hypot(a,b)>7)return drop()
    // Ends the other way round from how it came in, along the box.
    const skew=abs(wrap(car.yaw-t.box.way-(run.side>0?PI:0)))*180/PI,off=hypot(a*1.25,b*.8)
    const out=max(0,hypot(max(0,abs(a)-t.box.wide/2),max(0,abs(b)-t.box.long/2)))
    if(out>.35)return finish(0,'Utanför rutan',decimal(max(.1,out),1)+' m')
    if(!run.hand)return finish(0,'Tryck på HAND eller mellanslag på vägen in','0 poäng')
    if(abs(run.turned)<1.9)return finish(0,'Vänd bilen helt om','0 poäng')
    const points=max(5,min(100,Math.round(102-13*off-.95*skew-8*run.hit.size)))
    finish(points,`${decimal(hypot(a,b),1)} m fel, ${Math.round(skew)}° snett`)
   },
   live(){const [a,b]=inBox(trials[0].box,last);return decimal(max(0,hypot(a,b)),0)+' m'}
  },
  vallen:{
   distance(t,car){const p=onBend(car.x,car.z);return p.off>9?1e3:max(0,8-p.s,p.s-bank.to+4)},
   ready(t,car,dt){
    const g=tail(car);this.held=g.ok?(this.held||0)+dt:0
    if(this.held>.2){this.held=0;begin(t,{gap:g.gap})}
   },
   step(t,car,dt){
    const g=tail(car);run.gap=g.gap
    run.loose=g.ok?max(0,run.loose-dt*3):run.loose+dt
    if(g.ok){run.score+=car.speed*dt;if(floor(run.score/10)>floor(run.best/10))say('point',{id:t.id});run.best=run.score}
    const why=g.off>8||g.s<bank.from-3||g.s>bank.to+1?'Kurvan är slut':run.loose>.8?(abs(car.slip)<SLIDE*.8?'Bilen rätade upp sig':car.speed<1.5?'Bilen stannade':'För långt från vallen'):''
    if(why)run.score<4?drop():finish(run.score,why)
   },
   live:()=>shown('vallen',run.score),bar:()=>1-run.loose/.8,gap:()=>run.gap
  }
 }
 // Radians per second round the lamp post, positive the same way as the yaw.
 function around(t,car){
  const dx=car.x-t.post.x,dz=car.z-t.post.z,d2=max(1,dx*dx+dz*dz)
  return (dz*car.vx-dx*car.vz)/d2
 }
 // The line between two poles, crossed since the last step. All of them lie
 // straight across the course, along x. Far beside the poles is a miss too.
 function crossing(g,car){
  if(!last||(last.z-g.z)*(car.z-g.z)>0||last.z===car.z)return null
  const x=last.x+(car.x-last.x)*(g.z-last.z)/(car.z-last.z)
  return {inside:abs(x-g.x)<g.wide/2,way:sign(car.z-last.z)}
 }
 // Which way the car has just gone through a gate on the lap, if it has.
 function through(g,car){
  if(!last)return 0
  const a=(last.x-g.x)*g.u+(last.z-g.z)*g.v,b=(car.x-g.x)*g.u+(car.z-g.z)*g.v
  return (!folkrace||a!==0)&&a*b<=0&&a!==b&&hypot(car.x-g.x,car.z-g.z)<g.wide/2+9?sign(b-a):0
 }
 // Across and along the box, seen from its middle.
 function inBox(b,car){const c=cos(b.way),s=sin(b.way),dx=car.x-b.x,dz=car.z-b.z;return [dx*c-dz*s,dx*s+dz*c]}
 // The rear corner that is nearest the outer bank.
 function tail(car){
  const c=cos(car.yaw),s=sin(car.yaw),p=onBend(car.x,car.z);let gap=9
  for(const k of [-.86,.86]){const x=car.x+s*2.25+c*k,z=car.z+c*2.25-s*k;if(onBend(x,z).out>0)gap=min(gap,max(0,edge(x,z)))}
  return {...p,gap,ok:p.off<8&&p.s>bank.from&&p.s<bank.to&&gap<2.5&&abs(car.slip)>SLIDE*.85&&car.speed>3}
 }
 function update(dt,car){
  events=[]
  slips.push([dt,abs(car.slip)]);let sum=0;for(let i=slips.length-1;i>=0;i--){sum+=slips[i][0];if(sum>.32){slips.splice(0,i);break}}
  if(after&&(after.time+=dt)>6)after=null
  rest=max(0,rest-dt)
  if(run){run.time+=dt;rules[run.t.id].step(run.t,car,dt);near=run?.t??near}
  else{
   let best=1e9;near=null
   for(const t of trials){const d=rules[t.id].distance(t,car);if(d<9&&d<best){best=d;near=t}}
   if(near&&!rest)rules[near.id].ready(near,car,dt)
  }
  last={x:car.x,z:car.z,yaw:car.yaw}
  return events
 }
 // What the driver should see just now.
 function view(){
  if(run&&!(run.flying&&after)){const r=rules[run.t.id];return {state:'run',t:run.t,score:r.live(),note:r.note?.(run.t),bar:r.bar?.(),marks:r.marks?.(),gap:r.gap?.(),medal:medal(run.t,run.score)}}
  if(after)return {state:'done',...after}
  return near?{state:'near',t:near,best:saved[near.id]}:null
 }
 // A result that has been worked out somewhere else, like the place in a heat.
 const award=(id,score,note,text)=>{const t=trials.find(t=>t.id===id);if(!t)return null;run={t,time:0,score};finish(score,note,text);return after}
 return {update,view,award,reset(){run=after=near=last=null;rest=.3;slips.length=0},saved,get running(){return run?.t.id??null}}
}
