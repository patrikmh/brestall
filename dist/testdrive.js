// A local measurement at the game's full render scale. The timestamps
// include the wait for the display, workers, main thread and frame submission.
// No extrapolation from simulation time and no sample trimming.
const sv=x=>x.toFixed(1).replace('.',',')
const fpsText=x=>x<30-1e-8&&sv(x)==='30,0'?'<30,0':sv(x)
const storageKey='brestall.fps.last.v1'
function recentResult(){
 try{
  const x=JSON.parse(localStorage.getItem(storageKey))
  if(typeof x?.detail==='string'&&[x.fps,x.p95,x.total,x.count,x.slow,x.p99,x.baseline].every(Number.isFinite))return x
 }catch{}
 return null
}
export function summarize(intervals){
 const times=intervals.slice().sort((a,b)=>a-b)
 const total=times.reduce((a,b)=>a+b,0),fps=times.length*1000/total
 const p95=times[Math.ceil(times.length*.95)-1]
 return {fps,p95,p99:times[Math.ceil(times.length*.99)-1],total,count:times.length,slow:times.filter(x=>x>33.4).length}
}
export function testDrive({canvas,gl,move,start,stop,name}){
 const el=id=>document.getElementById(id)
 let phase='menu',last=null,remaining=0,steps=0,measure=0,priorText='',samples=[],w=0,h=0
 const report=el('testResult'),line=el('testStatus'),recent=el('lastTest')
 let saved=recentResult(),cadence=[],baseline=0,settle=0
 recent.hidden=!saved
 if(saved)recent.textContent='Senaste test · '+fpsText(saved.fps)+' FPS'
 recent.onclick=()=>{
  if(phase!=='menu'||!saved)return
  phase='history';display(saved,true)
 }
 document.body.classList.add('testing')
 el('go').querySelector('span').textContent='Testa 20 s'
 el('tag').textContent='FPS-test · Snöyra med helljus'
 el('help').textContent='Bilen kör själv. Målet är minst 30 FPS vid full upplösningsskala.'
 function begin(){
  report.hidden=true
  start()
  // A local, unthrottled test harness has no browser refresh signal.
  // An actual browser first samples rAF with the 3D scene held still.
  phase=typeof window!=='undefined'&&window.requestAnimationFrame?'cadence':'warm'
  cadence=[];baseline=0;settle=240
  last=null;remaining=3000;steps=0;measure=0;priorText='';samples=[]
  w=canvas.width;h=canvas.height
  line.hidden=false
  line.textContent=phase==='cadence'?'Mäter webbläsarens takt':'Värmer upp'
 }
 function cancel(){
  if(phase==='menu')return
  const history=phase==='history'
  phase='menu';report.hidden=true;line.hidden=true
  if(history)recent.focus({preventScroll:true})
  else stop()
 }
 function end(){
  phase='results';line.hidden=true
  saved={...summarize(samples),baseline,detail:name()+'  ·  '+(gl?'WebGL 2':'CPU')+'  ·  '+w+' × '+h}
  try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
  recent.hidden=false
  recent.textContent='Senaste test · '+fpsText(saved.fps)+' FPS'
  display(saved,false)
 }
 function display({fps,p95,p99,total,count,slow,detail,baseline},history){
  const reached=fps>=30-1e-8
  // Avoid rounding a near miss (for example 29.98) up to a passing 30.0.
  el('avgRate').textContent=fpsText(fps)
  el('steady').textContent=reached&&p95<=33.4?'Målet nått':reached?'Minst 30 i snitt · ojämnt flyt':'Under 30 FPS i snitt'
  el('timeP95').textContent=sv(p95)+' ms'
  el('testDetail').textContent=(history?'Senaste test · ':'')+detail
  el('testPace').textContent='P99 '+sv(p99)+' ms'+(baseline?'  ·  Utan spelrendering '+sv(baseline)+' Hz':'')
  el('runAgain').textContent=history?'Nytt test':'Kör igen'
  el('frameCount').textContent=slow+' av '+count+' bildrutor tog över 33,4 ms under '+sv(total*.001)+' s.'
  report.hidden=false
  el('runAgain').focus({preventScroll:true})
 }
 function update(now){
  if(phase==='menu'||phase==='results'||phase==='history')return
  if(document.hidden||canvas.width!==w||canvas.height!==h){cancel();return}
  if(last===null){last=now;return}
  const dt=now-last
  if(dt<=0)return
  last=now
  if(phase==='cadence'){
   if(settle>0){settle-=dt;return}
   cadence.push(dt)
   measure+=dt
   if(measure>=1500){
    baseline=1000*cadence.length/measure
    phase='warm';line.textContent='Värmer upp';measure=0
   }
   return
  }
  if(phase==='warm'){
   remaining-=dt
   if(remaining>0)return
   phase='measure'
   line.textContent='Mäter · 20 s'
   return
  }
  samples.push(dt);measure+=dt
  const text='Mäter · '+Math.max(0,Math.ceil(20-measure*.001))+' s'
  if(text!==priorText){line.textContent=text;priorText=text}
  if(measure>=20000){end();return}
  // Steer on the same 120 Hz physics ticks at every display refresh rate.
  const goal=Math.floor(measure*.12)
  while(steps<goal)move(steps++)
 }
 el('go').onclick=begin
 el('runAgain').onclick=begin
 el('back').onclick=cancel
 el('returnTest').onclick=cancel
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase!=='results')cancel()})
 return {begin,update,cancel,get idle(){return phase==='cadence'||phase==='history'},get finished(){return phase==='results'}}
}
