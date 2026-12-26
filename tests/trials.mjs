// The rules of the four challenges, with a car that is moved by hand.
// Run from the checkout with node tests/trials.mjs (Node 24).
import assert from 'node:assert/strict'
import * as S from '../dist/site.js'
import {createTrials,trials,poles,cleared,onBend,shown} from '../dist/trials.js'
import {springPoles} from '../dist/courses.js'

const {PI,abs,sin,cos,hypot,atan2,min,max}=Math,plan=S.survey(),things=S.obstacles(),dt=1/60
const [rutan,stolpen,,vallen]=trials
const gap=(x,z)=>min(...things.map(([a,b,w,h])=>hypot(max(0,abs(x-a)-w),max(0,abs(z-b)-h))))
// Nothing solid stands in a course and the places to start from are free.
for(const t of trials){
 const [x,z]=t.at;assert(gap(x,z)>3.2,t.id+' starts '+gap(x,z)+' m from something solid')
 assert(plan.paved(x,z)<-2,t.id+' does not start on ploughed ground')
 for(const [a,b] of t.signs){assert(gap(a,b)>1.5,t.id+' sign');assert(plan.inside(a,b)>4)}
}
for(const p of poles){
 const d=plan.paved(p.x,p.z)
 if(p.trial==='vallen')assert(d>.3&&d<1.6&&onBend(p.x,p.z).out>0,'marker '+JSON.stringify(p)+' '+d)
 else assert(gap(p.x,p.z)>4.5&&d<-3,'pole '+JSON.stringify(p)+' '+gap(p.x,p.z))
}
for(let a=0;a<6.28;a+=.1)for(const r of [6,10,14])assert(gap(stolpen.post.x+r*sin(a),stolpen.post.z+r*cos(a))>5)
for(const [x,z,r] of cleared)assert(r>4&&plan.paved(x,z)<0)

// Move a car along a path. where(s) gives x and z, slide the angle of the body
// to the direction of travel, positive with the tail out to the right.
function drive(game,where,{speed,slide=()=>0,hand=()=>false,seconds=30,impact=()=>0,heading}){
 let s=0,events=[],views=[];const at=t=>where(t)
 for(let i=0;i<seconds/dt;i++){
  const t=i*dt,v=typeof speed==='function'?speed(t,s):speed,[x,z]=at(s),[a,b]=at(s+.05)
  s+=v*dt
  const way=atan2(-(a-x),-(b-z)),slip=slide(t,s),yaw=heading?heading(t,s,way):way+slip
  events.push(...game.update(dt,{x,z,yaw,vx:-sin(way)*v,vz:-cos(way)*v,speed:v,slip,hand:hand(t,s),impact:impact(t,s)}));views.push(game.view())
 }
 return {events,views,ends:views.filter((w,i)=>w?.state==='done'&&views[i-1]?.state!=='done')}
}
const fresh=(saved={})=>{let kept=null;const game=createTrials({edge:(x,z)=>-plan.paved(x,z),saved,keep:s=>{kept=structuredClone(s)}});return Object.assign(game,{kept:()=>kept})}
const round=(r,dir=1)=>s=>[stolpen.post.x+r*sin(s/r*dir),stolpen.post.z+r*cos(s/r*dir)]

// Round the lamp post, in both directions.
for(const dir of [1,-1]){
 const game=fresh(),out=drive(game,round(10,dir),{speed:7,slide:t=>t>1&&t<22?dir*.5:0,seconds:30})
 const [end]=out.ends;assert.equal(out.ends.length,1);assert.equal(end.t.id,'stolpen')
 assert(abs(end.score-20.8*7/(2*PI*10))<.1,'laps '+end.score);assert.equal(end.medal,2);assert.equal(end.note,'Bilen rätade upp sig')
 assert.equal(out.events.filter(e=>e.kind==='point').length,2)
 assert.equal(game.kept().stolpen.medal,2);assert.match(end.text,/^2,\d varv$/)
 // A shorter attempt afterwards doesn't take the better one away.
 const second=drive(game,round(10,dir),{speed:7,slide:t=>t>1&&t<12?dir*.5:0,seconds:16})
 assert.equal(second.ends.length,1);assert(!second.ends[0].record);assert(abs(game.saved.stolpen.score-end.score)<1e-9)
}
{
 // A short moment without slip is forgiven, driving past without a slide is not a try.
 const blip=drive(fresh(),round(9),{speed:6,slide:t=>t%4<.4?0:.45,seconds:26})
 assert.equal(blip.ends.length,0);assert.equal(blip.views.at(-1).state,'run');assert(blip.views.at(-1).score.startsWith('2,'))
 assert(drive(fresh(),round(9),{speed:6,seconds:20}).views.every(v=>v.state==='near'))
 const far=drive(fresh(),s=>s<60?round(10)(s):[10+s*.4,34+s-60],{speed:7,slide:()=>.4,seconds:16})
 assert.equal(far.ends[0]?.note,'Utanför ringen')
}
// The gates from both ends: smooth curves through the middle of each.
const weave=(from,to,miss)=>s=>{const z=from+(to>from?s:-s),k=(z-56)/-23;return [-32-3.4*cos(PI*k)+(miss?miss(z):0),z]}
for(const [from,to] of [[72,-60],[-52,75]]){
 const out=drive(fresh(),weave(from,to),{speed:9,slide:(t,s)=>.35*(Math.floor((s-4)/23)%2?1:-1),seconds:13.5})
 assert.equal(out.ends.length,1,'gates from '+from);const [end]=out.ends
 assert.equal(end.medal,3);assert.equal(end.text,'5 av 5');assert(end.score>5&&end.score<6);assert.match(end.note,/^1\d,\d s$/)
}
{
 const dry=drive(fresh(),weave(72,-60),{speed:9,seconds:13.5});assert.equal(dry.ends[0].medal,0);assert.equal(dry.ends[0].text,'0 av 5')
 // Beside the third gate, and close enough to the fourth to take a pole.
 const miss=drive(fresh(),weave(72,-60,z=>z<21&&z>-1?-6.4*Math.min(1,(21-z)/6,(z+1)/6):0),{speed:9,slide:()=>.35,seconds:13.5})
 assert.equal(miss.ends[0].text,'4 av 5')
 const brush=drive(fresh(),weave(72,-60,z=>z<-2&&z>-24?2.8*Math.min(1,(-2-z)/6,(z+24)/6):0),{speed:9,slide:()=>.2,seconds:13.5})
 assert.equal(brush.ends[0].text,'4 av 5');assert.match(brush.ends[0].note,/en pinne nuddad/)
 // The gate with the pole never rings, although the car went between the poles.
 assert.equal(brush.events.filter(e=>e.kind==='point').length,4)
 // Far beside two gates and back again. They count as missed, and the rest go on.
 const wide=drive(fresh(),weave(72,-60,z=>z<50&&z>-8?22*Math.min(1,(50-z)/10,(z+8)/10):0),{speed:9,slide:()=>.35,seconds:13.5})
 assert.equal(wide.ends.length,1);assert.equal(wide.ends[0].text,'3 av 5')
 assert.deepEqual(wide.views.filter(v=>v?.state==='run').at(-1).marks,['ok','miss','miss','ok','ok'])
 // Faster beats slower with the same number of gates, but never one more gate.
 const slow=drive(fresh(),weave(72,-60),{speed:7,slide:()=>.3,seconds:18}).ends[0],quick=drive(fresh(),weave(72,-60),{speed:10,slide:()=>.3,seconds:13}).ends[0]
 assert(quick.score>slow.score&&slow.score>miss.ends[0].score)
}
// Into the box: straight on, handbrake after the line, half a turn and a stop.
const b=rutan.box,lane=(a,over=0)=>s=>[b.x+sin(b.way)*(34-s)+cos(b.way)*a,b.z+cos(b.way)*(34-s)-sin(b.way)*a]
const stop=(length,v=11)=>(t,s)=>s<17?v:Math.sqrt(max(0,v*v*(1-(s-17)/(length-17))))
const turn=(length,angle)=>(t,s,way)=>way+angle*min(1,max(0,(s-17)/(length-17)))**.8
{
 const run=(length,a,angle,hand=true)=>drive(fresh(),lane(a),{speed:stop(length),hand:(t,s)=>hand&&s>17,heading:turn(length,angle),seconds:9}).ends
 const [perfect]=run(34,0,PI),[okay]=run(34.8,.3,PI-.2),[left]=run(33.6,.2,-PI+.05)
 assert.equal(perfect.medal,3);assert(perfect.score>=92,perfect.score);assert(okay.score<perfect.score&&okay.score>55,okay.score);assert(left.score>72,left.score)
 assert.equal(run(28.5,0,PI)[0].note,'Utanför rutan');assert.match(run(28.5,0,PI)[0].text,/^\d,\d m$/)
 assert.equal(run(34,0,PI,false)[0].note,'Tryck på HAND eller mellanslag på vägen in');assert.equal(run(34,0,1.2)[0].note,'Vänd bilen helt om')
 assert(run(34,1.7,PI)[0].score<70,'a pole that is hit costs points')
}
// Along the bank: the centre line of the bend, moved out towards the bank.
{
 const line=vallen.bend,along=out=>s=>{
  let q=s;for(let i=1;i<line.length;i++){
   const [ax,az]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az)
   if(q<=l||i===line.length-1){const u=(bx-ax)/l,v=(bz-az)/l;return [ax+u*q+v*out,az+v*q-u*out]}
   q-=l
  }
 }
 const close=drive(fresh(),along(1.9),{speed:9,slide:()=>-.5,seconds:9.5})
 assert.equal(close.ends.length,1);assert.equal(close.ends[0].t.id,'vallen');assert(close.ends[0].score>34,close.ends[0].score);assert.equal(close.ends[0].medal,3)
 assert(close.views.some(v=>v?.gap<2))
 // On the inside of the bend, or with the tail pointing the wrong way, nothing counts.
 assert.equal(drive(fresh(),along(-1.5),{speed:9,slide:()=>-.5,seconds:9.5}).ends.length,0)
 const short=drive(fresh(),along(1.9),{speed:9,slide:(t,s)=>s>20&&s<40?-.5:0,seconds:9.5}).ends[0]
 assert(short.score>12&&short.score<24&&short.medal===1,short.score)
}
// The plate shows the right challenge from the place where it starts, and
// nothing out on the open car park.
for(const t of trials){
 const game=fresh({[t.id]:{score:t.medals[0],medal:1}}),[x,z,yaw]=t.at,still={x,z,yaw,vx:0,vz:0,speed:0,slip:0,hand:false,impact:0}
 game.update(dt,still);assert.equal(game.view()?.t.id,t.id);assert.equal(game.view().state,'near');assert.equal(game.view().best.medal,1)
 game.update(dt,{...still,x:20,z:110});assert.equal(game.view(),null)
}
// The result stays for two seconds, also when the next slide has begun.
{
 const out=drive(fresh(),round(10),{speed:7,slide:t=>t>1&&t<9||t>10?.5:0,seconds:16}),done=out.views.filter(v=>v?.state==='done').length*dt
 assert(done>2&&done<3.2,'result shown for '+done+' s');assert.equal(out.views.at(-1).state,'run')
}
// Whatever the browser has kept, only results come back, with today's medals.
for(const junk of [null,7,'x',[],[1],{rutan:5,stolpen:{score:'2'},portar:{score:NaN,medal:3},vallen:null,other:{score:3}}]){
 const game=fresh(junk);assert.deepEqual(game.saved,{});drive(game,round(10),{speed:7,slide:t=>t>1&&t<14?.5:0,seconds:18});assert(game.kept().stolpen.score>1)
}
assert.deepEqual(fresh({rutan:{score:70,medal:3}}).saved,{rutan:{score:70,medal:2}})
// A pole gives way, stays down under a car that stops on it and stands up again.
{
 let sent=0;const lean=poles.map(()=>0),mesh={instanceMatrix:{set needsUpdate(v){sent++}},setMatrixAt(i,M){lean[i]=Math.acos(min(1,M.elements[5]))}}
 const spring=springPoles({mesh,rows:poles.map(p=>[p.x,0,p.z,0])}),p=poles.filter(p=>p.trial==='rutan').sort((a,b)=>b.z-a.z)[0],i=poles.indexOf(p)
 let hits=0,z=p.z+6;const go=(v,seconds)=>{for(let t=0;t<seconds;t+=dt){z-=v*dt;hits+=spring(dt,{x:p.x+.5,z,yaw:0,vx:0,vz:-v,speed:v})}}
 go(3,1.6);assert.equal(hits,1);assert(lean[i]>.6,'knocked over '+lean[i])
 for(let k=0;k<4;k++){go(0,1);assert(lean[i]>.6,'stays down '+lean[i])}
 assert.equal(hits,1);go(4,5);assert(lean[i]<.01,'up again '+lean[i]);const still=sent;go(0,1);assert.equal(sent,still)
 assert(lean.every((a,k)=>k===i||a<.01),'only the pole that was hit')
}
// Leaving is always allowed, and a new session starts without anything left over.
{
 const game=fresh();drive(game,round(10),{speed:7,slide:()=>.5,seconds:5});assert.equal(game.running,'stolpen')
 game.reset();assert.equal(game.running,null);assert.equal(game.view(),null)
}
assert.equal(shown('stolpen',1.99),'1,9 varv');assert.equal(shown('rutan',87.6),'88 poäng');assert.equal(shown('portar',4),'4 av 5');assert.equal(shown('portar',4+(1-12.3/60)*.99),'4 av 5, 12,3 s')
assert(onBend(92,64).out>5&&onBend(82,72).out<-4)
console.log('PASS four challenges: laps, gates, handbrake box and bank,',poles.length,'poles in the clear')
