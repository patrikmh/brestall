import {zones} from './site.js'
import {trials,shown} from './trials.js'
import {models,modelName,classicSpecs} from './classics.js'
import {eggs} from './surprises.js'
// Name, pigment and the share of aluminium flake in the base coat.
const palette=[
 ['Vinröd',0x961124,.3],['Senapsgul',0xd19a22,0],['Isblå',0x83bada,.45],['Silvergrå',0xb3bac0,1],
 ['Polarvit',0xf3eddd,0],['Mörkgrön',0x124b3e,.55],['Midnattsblå',0x142447,.6],['Svart',0x12161a,0],
 ['Signalröd',0xe43224,0],['Koppar',0xbb5421,.9],['Champagne',0xb59b75,.95],['Petrol',0x247988,.8]]
export function openGarage({cars,feedback,setPigment,choice,onSky,onMotion,onCamera,jump,best=()=>({}),finds=null,onPause}){
 if(!document.querySelector)return
 const $=n=>document.getElementById(n),key='brestall-settings-1'
 let config={}
 try{config=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let hour=Number.isFinite(config.hour)?Math.max(0,Math.min(23.5,config.hour)):16.5
 let mode=[0,1,2,3].includes(config.mode)?config.mode:2,size=[0,1,2].includes(config.size)?config.size:0
 const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 let motion=[0,1,2].includes(config.motion)?config.motion:reduce?0:1
 let vibration=[0,1,2,3].includes(config.vibration)?config.vibration:reduce?0:2
 const defaults=[0,1,2,3,8,5,4]
 const colors=cars.map((v,i)=>palette[config.colors?.[i]]?config.colors[i]:defaults[i])
 let tach=config.tach===true
 let camera=[0,1,2].includes(config.camera)?config.camera:1
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({hour,mode,size,colors,motion,tach,camera,vibration}))}catch{}}
 function buttons(id,list,act){
  return list.map((name,i)=>{
   let b=document.createElement('button');b.textContent=name;b.onclick=()=>act(i)
   $(id).appendChild(b);return b
  })
 }
 function select(id,i){Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 const times=[8,12,16.5,23]
 buttons('presets',['Gryning','Dag','Kväll','Natt'],i=>{hour=times[i];change()})
 buttons('weatherModes',['Klart','Mulet','Snöfall','Snöyra'],i=>{mode=i;change()})
 function changeCamera(i){
  camera=i;onCamera(camera);select('chaseModes',camera);save()
 }
 buttons('chaseModes',['Nära','Följ','Överblick'],changeCamera)
 onCamera(camera);select('chaseModes',camera)
 buttons('motion',['Av','Normal','Stark'],i=>{motion=i;onMotion(i);select('motion',i);save()})
 const test=$('tryVibration'),target=$('vibrationTarget')
 function syncFeedback(){
  if(!feedback)return
  const label=feedback.status
  if(target.textContent!==label)target.textContent=label
  const disabled=!feedback.output||!vibration
  if(test.disabled!==disabled)test.disabled=disabled
 }
 function feel(i){
  vibration=i
  feedback?.setLevel(i)
  select('vibration',i)
  syncFeedback()
 }
 buttons('vibration',['Av','Svag','Normal','Stark'],i=>{feel(i);save()})
 test.onclick=()=>{feedback?.test();syncFeedback()}
 feel(vibration)
 function dialView(i){
  tach=!!i
  if(size===2)size=0
  change()
 }
 buttons('dialView',['Hela panelen','Varvräknare'],dialView)
 buttons('scales',['Stor','Liten','Dold'],i=>{size=i;change()})
 buttons('zones',zones.map(z=>z.name),i=>{close();jump(zones[i].at)})
 buttons('trialList',trials.map(t=>t.short??t.name),i=>{close();jump(trials[i].at)}).forEach(b=>b.appendChild(document.createElement('small')))
 function results(){
  const saved=best();Array.from($('trialList').children).forEach((b,i)=>{
   const r=saved[trials[i].id];b.lastChild.textContent=r?shown(trials[i].id,r.score):'–';b.dataset.medal=r?.medal??0
  })
  // Those that are left to find only give a hint.
  $('eggs').hidden=!finds;if(!finds)return
  $('findCount').textContent=finds.size+' av '+eggs.length
  $('finds').replaceChildren(...eggs.map(e=>{const li=document.createElement('li'),on=finds.has(e.id);li.className=on?'ok':'';li.textContent=on?e.name:e.hint;return li}))
 }
 buttons('paintList',palette.map(()=>''),i=>{colors[choice()]=i;sync();save()}).forEach((b,i)=>{
  b.title=palette[i][0];b.setAttribute('aria-label',b.title);b.style.setProperty('--col','#'+palette[i][1].toString(16).padStart(6,'0'))
 })
 function sync(){
  cars.forEach((v,i)=>{
   if(!v)return
   const [,tone,metallic]=palette[colors[i]]
   v.paint.color.setHex(tone);setPigment(v.paint,metallic)
  })
  const model=models[choice()],spec=classicSpecs[model]
  const title=modelName(model)+(spec?' ('+spec.year+', '+spec.engine+')':'')
  $('driftModel').textContent=title+' · '+[
   'Den långa kombin behöver lite tid för att börja rotera. Styr emot tidigt när den väl släpper.',
   'Den kortare hjulbasen gör att bilen svarar snabbt. Prova små rattutslag och korta gaspådrag.',
   'Kombin har mer vikt över bakhjulen än 244. Ge den lite mer gas när du vill få ut bakänden.',
   'Sedanen har relativt lite vikt på bakhjulen. Håll igen på gasen när du kommer ut på blankisen.',
   'Ta med lite fart in i svängen med B20-motorn. Lätta på gasen och ge på igen när bakänden börjar gå ut.',
   'Kombins tyngre bakparti svarar lite senare än sedanens. Börja motstyra medan bilen fortfarande roterar.',
   'PV:n är lätt och smalspårig. Prova små rattutslag och korta gaspådrag för att fånga sladden.'
  ][choice()]
  let i=colors[choice()]
  $('swatch').style.setProperty('--col','#'+palette[i][1].toString(16).padStart(6,'0'))
  $('tone').textContent=palette[i][0];select('paintList',i)
 }
 let appliedHour,appliedMode
 function change(){
  $('timeOfDay').value=hour;$('hour').textContent=String(Math.floor(hour)).padStart(2,'0')+(hour%1?':30':':00')
  $('hud').dataset.size=size
  $('hud').dataset.mode=tach?'rpm':'all'
  select('dialView',+tach)
  select('presets',times.indexOf(hour));select('weatherModes',mode);select('scales',size)
  // Changing the speedometer size must not recapture the cubemap.
  if(hour!==appliedHour||mode!==appliedMode){
   onSky(hour,mode);appliedHour=hour;appliedMode=mode
  }
  save()
 }
 function open(colors){
  onPause(true);syncFeedback();results();$('glass').hidden=false
  $('caption').textContent=colors?'Välj lack':'Körmiljö'
  $('conditions').hidden=colors;$('colours').hidden=!colors
  $('panel').scrollTop=0;$('accept').focus()
 }
 function close(){$('glass').hidden=true;onPause(false);document.activeElement?.blur()}
 $('weather').onclick=()=>open(false);$('finish').onclick=()=>open(true)
 $('timeOfDay').oninput=e=>{hour=+e.target.value;change()}
 $('glass').onclick=e=>{if(e.target===$('glass'))close()}
 $('accept').onclick=close
 onMotion(motion);select('motion',motion);sync();change();return {sync,open,close,syncFeedback,cycleCamera:()=>changeCamera((camera+1)%3),toggleDials:()=>dialView(!tach)}
}
