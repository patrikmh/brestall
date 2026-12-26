import {track,mileage,lapLength,spot,startAt,grid,detours} from './ammern.js'

// Timed laps on the lake. The clock starts when the car crosses the line by
// Opphem, and which way it takes after that decides which lap it is. The
// check points stand where every way round has to pass, so the roads on land
// count as well. Only numbers in and numbers out, like the challenges.
const {abs,floor,hypot,max,min,round}=Math
const near=(x,z)=>{let best=1e9,s=0;track.forEach(([a,b],i)=>{const d=hypot(a-x,b-z);if(d<best){best=d;s=mileage[i]}});return s}
const line=(x,z)=>{const p=spot(near(x,z));return {x:p.x,z:p.z,u:p.u,v:p.v,half:p.wide/2+5}}
const middle=detours.link.line[Math.floor(detours.link.line.length/2)],after=detours.link.line[Math.floor(detours.link.line.length/2)+1]
const across=(()=>{const u=after[0]-middle[0],v=after[1]-middle[1],l=hypot(u,v);return {x:middle[0],z:middle[1],u:u/l,v:v/l,half:middle[2]/2+5}})()
export const start=(()=>{const p=spot(startAt);return {x:p.x,z:p.z,u:p.u,v:p.v,half:p.wide/2+2.4}})()
// medals: seconds for bronze, silver and gold.
export const trials=[
 {id:'runt',name:'Ämmern runt',short:'Hela sjön',rule:'Kör hela banan, eller ta vägarna i land',medals:[255,215,185],unit:'s',at:grid,signs:[],
  gates:[line(13.4,-84),line(264,133),line(324,250),line(46,-14)]},
 {id:'stora',name:'Stora ön runt',short:'Stora ön',rule:'Ta genvägen och kör runt ön',medals:[66,56,48],unit:'s',at:grid,signs:[],
  gates:[across,line(-299,-243)]}
]
export const checkpoints=trials.flatMap(t=>t.gates)
const decimal=(v,n=1)=>v.toFixed(n).replace('.',',')
export const clock=t=>{t=floor(t*10+1e-6)/10;const m=floor(t/60);return m+'.'+decimal(t-m*60).padStart(4,'0')}
export const shown=(id,score)=>clock(score)
export const medal=(t,score)=>score>0?t.medals.filter(m=>score<=m+1e-9).length:0
const tidy=old=>Object.fromEntries(trials.flatMap(t=>{
 const {score,splits}=old?.[t.id]??{};if(!(score>5&&Number.isFinite(score)))return []
 return [[t.id,{score,medal:medal(t,score),splits:Array.isArray(splits)&&splits.length===t.gates.length&&splits.every(s=>Number.isFinite(s)&&s>0)?splits:null}]]
}))

// saved holds the best laps and keep is called when one of them is beaten.
export function createTrials({saved:old=null,keep=()=>{}}={}){
 const saved=tidy(old)
 let run=null,done=null,last=null,events=[],close=false
 const say=(kind,data={})=>events.push({kind,...data})
 // Which share of the step it took to reach the line, or null.
 function crossed(g,car){
  if(!last)return null
  const a=(last.x-g.x)*g.u+(last.z-g.z)*g.v,b=(car.x-g.x)*g.u+(car.z-g.z)*g.v
  if(!(a<0&&b>=0))return null
  const t=-a/(b-a),x=last.x+(car.x-last.x)*t-g.x,z=last.z+(car.z-last.z)*t-g.z
  return abs(x*g.v-z*g.u)<g.half?t:null
 }
 function begin(time){run={t:null,time,splits:[],still:0};say('start',{id:'runt'})}
 function finish(time){
  const {t,splits}=run,got=medal(t,time),before=saved[t.id],record=!before||time<before.score-1e-6
  if(record){saved[t.id]={score:time,medal:got,splits};keep(saved)}
  const next=t.medals[got],gap=before?time-before.score:0
  done={t,score:time,medal:got,record:record&&!!before,text:clock(time),time:0,
   note:before?record?decimal(-gap)+' s snabbare än förut':decimal(gap)+' s från ditt bästa':next?['Brons','Silver','Guld'][got]+' under '+clock(next):'Snyggt kört'}
  say('end',{id:t.id,medal:got,record})
 }
 function update(dt,car){
  events=[]
  if(done&&(done.time+=dt)>5.2)done=null
  if(run){
   run.time+=dt
   const options=run.t?[run.t]:trials
   for(const t of options){
    const n=run.t?run.splits.length:0,g=t.gates[n],k=g&&crossed(g,car)
    if(k===null||k===undefined)continue
    const time=run.time-dt*(1-k);run.t=t;run.splits.push(time);run.told=0
    const best=saved[t.id]?.splits?.[n];run.note=best?(time<best?'−':'+')+decimal(abs(time-best))+' s mot ditt bästa':'Mellantid '+clock(time)
    say('point',{id:t.id});break
   }
   if(run.told!==undefined&&(run.told+=dt)>3.4)run.note=run.told=undefined
   run.still=car.speed<.6?run.still+dt:0
  }
  const k=crossed(start,car)
  if(k!==null){
   if(run?.t&&run.splits.length===run.t.gates.length)finish(run.time-dt*(1-k))
   begin(dt*(1-k))
  }
  // Whoever stops for a while is doing something else.
  if(run&&(run.still>14||run.time>600))run=null
  const a=(car.x-start.x)*start.u+(car.z-start.z)*start.v,b=(car.x-start.x)*start.v-(car.z-start.z)*start.u
  close=a<0&&a>-26&&abs(b)<start.half
  last={x:car.x,z:car.z}
  return events
 }
 function view(){
  if(done)return {state:'done',...done}
  if(run){
   const t=run.t??trials[0],m=medal(t,run.time),next=['','Brons','Silver','Guld'][m]
   return {state:'run',t:run.t??{...t,name:'Varvtid'},score:clock(run.time),medal:run.t?m:0,note:run.note??(!run.t?'Hela sjön eller genvägen runt ön':next?next+' under '+clock(t.medals[m-1]):'Kör klart varvet'),bar:run.t?run.splits.length/(run.t.gates.length+1):0}
  }
  if(!close)return null
  const best=['runt','stora'].filter(id=>saved[id])
  return {state:'near',t:trials[0],best:saved.runt,also:best.length}
 }
 return {update,view,reset(){run=done=last=null;close=false},saved,get running(){return run?run.t?.id??'runt':null}}
}
export {lapLength}
