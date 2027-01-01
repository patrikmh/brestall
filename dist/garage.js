import {winterModels,winterOrder} from './winterModels.js'
import {specification,engineLabel,DIESEL} from './specifications.js'
import {chassisLine} from './suspension.js'
import {nineties} from './nineties.js'
import {zones} from './site.js'
import {trials,shown} from './contests.js'
import {icons} from './scoreboard.js'
import {paintCard} from './cards.js'
import {allModels as models,modelName,classicSpecs} from './classics.js'
import {variants as coaches} from './coachwork.js'
import {eggs} from './surprises.js'
// Name, pigment and the share of aluminium flake in the base coat.
const palette=[
 ['Vinröd',0x961124,.3],['Senapsgul',0xd19a22,0],['Isblå',0x83bada,.45],['Silvergrå',0xb3bac0,1],
 ['Polarvit',0xf3eddd,0],['Mörkgrön',0x124b3e,.55],['Midnattsblå',0x142447,.6],['Svart',0x12161a,0],
 ['Signalröd',0xe43224,0],['Koppar',0xbb5421,.9],['Champagne',0xb59b75,.95],['Petrol',0x247988,.8],
 ['Gräddgul',0xf3d65e,0],['Fjällgrön',0x135654,.85],['Grafitgrå',0x555f72,.91],['Rubinröd',0xa31835,.68]]
// Keep one source of truth for the first build, repainting and saved slots.
const defaults=models.map((id,i)=>winterModels[id]?.paint??nineties[id]?.paint??[0,1,2,3,8,5,4][i])
export const factoryPaint=defaults.map(index=>palette[index][1])
// Group the two body styles together without moving a saved garage slot.
const displayOrder=[...winterOrder,940,945,850,855,744,745,244,245,144,145,544]
export function openGarage({cars,feedback,pick,setPigment,choice,trimFor=()=>0,onSky,onMotion,onPedalFeel,onSteerFeel,onCamera,onRate=()=>{},jump,best=()=>({}),finds=null,onPause,onResults=()=>{},seats=true}){
 if(!document.querySelector)return
 const $=n=>document.getElementById(n),key='brestall-settings-1'
 let config={}
 try{config=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let hour=Number.isFinite(config.hour)?Math.max(0,Math.min(23.5,config.hour)):16.5
 let mode=[0,1,2,3].includes(config.mode)?config.mode:2,size=[0,1,2].includes(config.size)?config.size:0
 const reduce=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 let motion=[0,1,2].includes(config.motion)?config.motion:reduce?0:1
 let vibration=[0,1,2,3].includes(config.vibration)?config.vibration:reduce?0:2
 const colors=cars.map((v,i)=>palette[config.colors?.[i]]?config.colors[i]:defaults[i])
 let pedalFeel=[0,1,2].includes(config.pedalFeel)?config.pedalFeel:0
 let steerFeel=[0,1,2].includes(config.steerFeel)?config.steerFeel:1
 let tach=config.tach===true,rate=config.rate===true
 let camera=[0,1,2,3,4].includes(config.camera)&&(seats||config.camera<3)?config.camera:1
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({hour,mode,size,colors,motion,tach,rate,camera,vibration,pedalFeel,steerFeel}))}catch{}}
 function buttons(id,list,act){
  return list.map((name,i)=>{
   let b=document.createElement('button');b.textContent=name;b.onclick=()=>act(i)
   $(id).appendChild(b);return b
  })
 }
 function select(id,i){Array.from($(id).children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 const choices=buttons('carList',displayOrder.map(modelName),i=>{
  const slot=models.indexOf(displayOrder[i])
  if(slot!==choice())pick(slot)
  close()
 })
 const pictures=[]
 const ratings=choices.map((b,i)=>{
  const id=displayOrder[i],detail=document.createElement('span'),picture=document.createElement('canvas')
  const type=winterModels[id]?.kind??(id===544?'Tvådörrars':id%10===5?'Kombi':'Sedan')
  b.appendChild(picture);pictures.push(picture)
  detail.className='kind'
  detail.textContent=type+(nineties[id]?.fwd?', framhjulsdrift':'')
  b.appendChild(detail)
  const rating=document.createElement('span')
  b.appendChild(rating)
  return rating
 })
 const times=[8,12,16.5,23]
 buttons('presets',['Gryning','Dag','Kväll','Natt'],i=>{hour=times[i];change()})
 buttons('weatherModes',['Klart','Mulet','Snöfall','Snöyra'],i=>{mode=i;change()})
 function changeCamera(i){
  camera=i;onCamera(camera);select('chaseModes',camera);save()
 }
 buttons('chaseModes',['Nära','Följ','Överblick',...seats?['Förarplats','Vid rutan']:[]],changeCamera)
 onCamera(camera);select('chaseModes',camera)
 buttons('motion',['Av','Normal','Stark'],i=>{motion=i;onMotion(i);select('motion',i);save()})
 const showRate=()=>{onRate(rate);select('rateView',+rate)}
 buttons('rateView',['Dold','Visa'],i=>{rate=i===1;showRate();save()})
 showRate()
 function setSteerFeel(i){
  steerFeel=i
  onSteerFeel?.(i)
  select('steerFeel',i)
  $('steerHint').textContent=[
   'Lång tumrörelse med mjuk styrning för små korrigeringar.',
   'Medellång tumrörelse med fin kontroll nära mitten.',
   'Kort tumrörelse med jämn respons hela vägen till fullt utslag.'
  ][i]
 }
 buttons('steerFeel',['Precision','Normal','Direkt'],i=>{setSteerFeel(i);save()})
 setSteerFeel(steerFeel)
 function setPedalFeel(i){
  pedalFeel=i
  onPedalFeel?.(i)
  select('pedalFeel',i)
  $('pedalHint').textContent=[
   'Längre rörelse med extra precision vid lätt gas och broms.',
   'Medellång rörelse och lite mjukare respons nära mitten.',
   'Kort rörelse med jämn respons hela vägen.'
  ][i]
 }
 buttons('pedalFeel',['Mjuk','Normal','Direkt'],i=>{setPedalFeel(i);save()})
 setPedalFeel(pedalFeel)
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
 // The same four as cards, for the button in the menu.
 const contests=trials.map((t,i)=>{
  const b=document.createElement('button');b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[t.id]}</svg><strong>${t.name}</strong><span></span><em>${t.rule}</em>`
  b.onclick=()=>{close();jump(trials[i].at)};$('trialCards').appendChild(b);return b
 })
 function results(){
  onResults()
  contests.forEach((b,i)=>{const r=best()[trials[i].id],label=b.querySelector?.('span');b.dataset.medal=r?.medal??0;if(label)label.textContent=r?shown(trials[i].id,r.score):''})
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
  const model=models[choice()],spec=winterModels[model]||classicSpecs[model]||nineties[model]
  select('carList',displayOrder.indexOf(model))
  $('rwdTip').hidden=!!spec?.fwd||model===2026
  const handLabel=model===2026?'Nödbroms på alla fyra hjul':'Handbroms'
  $('brakeKey').textContent=model===2026?'Nödbroms':'Handbroms'
  $('hand').title=handLabel+' (Mellanslag)'
  $('hand').setAttribute('aria-label',handLabel)
  choices.forEach((b,i)=>{
   const id=displayOrder[i],tr=trimFor(models.indexOf(id)),car=specification(id,tr)
   const {engine}=car
   const info=car.variant?car.variant+' · ≈ '+engine.hk+' hk':tr===2?'Busbygge':tr===1&&!engine.boosted?'Turbobygge':(engine.electric?'≈ ':engine.diesel?'Diesel · ':'')+engine.hk+' hk · '+Math.round(engine.peak)+' Nm'
   ratings[i].textContent=info
   b.title=engineLabel(id,tr)+' · '+car.box+' · '+car.mass+' kg med förare'
  })
  const tr=trimFor(choice()),car=specification(model,tr)
  const title=modelName(model)+(car.variant?' '+car.variant:'')+' ('+car.year+') · '+engineLabel(model,tr)+' · '+car.box+' · '+car.mass+' kg med förare'
  const evTip=car.awd?(tr===2?'Performance har fastare fjädring och mer kraft på bakhjulen i kurvan. Börja med små gaspådrag. ':'Frammotorn hjälper till att dra bilen ur kurvan. Lätta på gasen före instyrningen och öka när du rätar upp. '):''
  $('driftModel').textContent=title+' · '+evTip+(tr===DIESEL?'Dieseln drar redan från tomgång och tar slut tidigt. Ställ ut bakänden innan den varvar ur och håll sedan full gas genom sladden.':spec?.tip??[
   'Den långa kombin behöver lite tid för att börja rotera. Styr emot tidigt när den väl släpper.',
   'Den kortare hjulbasen gör att bilen svarar snabbt. Prova små rattutslag och korta gaspådrag.',
   'Kombin har mer vikt över bakhjulen än 244. Ge den lite mer gas när du vill få ut bakänden.',
   'Sedanen har relativt lite vikt på bakhjulen. Håll igen på gasen när du kommer ut på blankisen.',
   'Ta med lite fart in i svängen med B20-motorn. Lätta på gasen och ge på igen när bakänden börjar gå ut.',
   'Kombins tyngre bakparti svarar lite senare än sedanens. Börja motstyra medan bilen fortfarande roterar.',
   'PV:n är lätt och smalspårig. Prova små rattutslag och korta gaspådrag för att fånga sladden.'
  ][choice()])
  $('chassisData').textContent=chassisLine(model,tr,(spec??coaches[model]).base)
  let i=colors[choice()]
  $('swatch').style.setProperty('--col','#'+palette[i][1].toString(16).padStart(6,'0'))
  $('tone').textContent=$('paintName').textContent=palette[i][0];select('paintList',i)
  if(!$('carList').hidden)portraits()
 }
 // The car on each card wears its own colour.
 function portraits(){pictures.forEach((c,i)=>{const id=displayOrder[i],n=models.indexOf(id);paintCard(c,id,palette[colors[n]??defaults[n]][1])})}
 let appliedHour,appliedMode
 function change(){
  $('timeOfDay').value=hour;
  // Whoever picks a clear night is told what there is to see.
  $('hour').textContent=(!mode&&(hour<=5.5||hour>=18.5)?'Svagt norrsken · ':'')+String(Math.floor(hour)).padStart(2,'0')+(hour%1?':30':':00')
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
 function openCars(){
  open(false,true);portraits()
 }
 function openTrials(){if(trials.length)open(false,false,true)}
 function open(colors,choosing=false,trying=false){
  onPause(true);syncFeedback();results();$('glass').hidden=false
  $('carList').hidden=!choosing
  $('caption').textContent=choosing?'Välj bil':colors?'Välj lack':trying?'Utmaningar':'Körmiljö'
  $('conditions').hidden=colors||choosing||trying;$('colours').hidden=!colors;$('trialCards').hidden=!trying
  $('panel').classList?.toggle('wide',choosing)
  $('panel').scrollTop=0;$('accept').focus()
  $('menu').inert=$('hud').inert=true
 }
 function close(){
  $('menu').inert=$('hud').inert=false
  $('glass').hidden=true;onPause(false);document.activeElement?.blur()
 }
 $('carName').onclick=openCars
 $('weather').onclick=()=>open(false);$('finish').onclick=()=>open(true)
 $('timeOfDay').oninput=e=>{hour=+e.target.value;change()}
 $('glass').onclick=e=>{if(e.target===$('glass'))close()}
 $('accept').onclick=close
 onMotion(motion);select('motion',motion);sync();change();return {sync,open,openCars,openTrials,results,close,syncFeedback,cycleCamera:()=>changeCamera((camera+1)%(seats?5:3)),toggleDials:()=>dialView(!tach)}
}
