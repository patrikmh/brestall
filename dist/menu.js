import {winterModels} from './winterModels.js'
import {specification,crankTorque,charged,trimsOf,DIESEL} from './specifications.js'
import {classicSpecs} from './classics.js'
import {nineties} from './nineties.js'
import {trials} from './contests.js'

// What the menu says about the car that stands there, the weather and what is
// left to win. The buttons themselves belong to game.js and garage.js.
const {max,min,round,PI}=Math
const drawn=n=>winterModels[n]?.kind??(n%10===5?'Kombi':n===544?'Tvådörrars':'Sedan')
// How it behaves on snow, for the cars that have been driven side by side.
// One line for each tune: Original, Turbo and Busbygge.
export const manners={
 ...Object.fromEntries(Object.entries(winterModels).map(([id,car])=>[id,car.manners])),
 544:['Kort och gungig, svag broms','Svänger in kvickt, skivbroms','Kastar sig när du släpper gasen'],
 144:['Mjuk, lutar mycket i kurvor','Stramare, kvick men lätt','Låg och hård, slår ut på gasen'],
 145:['Mjuk och lugn i kurvor','Stadigare, svarar tidigare','Lugn, även som busbygge'],
 244:['Mjuk fram, lätt att ställa ut','Tjocka hämmare, rapp i ratten','Lättsladdad, kräver motstyrning'],
 245:['Trög in, bra bakgrepp','Mindre lutning, villigare bak','Tung bak, långa breda sladdar'],
 744:['Stram och följsam','Rapp, går ut på ett gaspådrag','Vrider snabbt när du släpper gasen'],
 745:['Stabil, svarar lite senare','Lugn, håller långa sladdar','Styv, vill ha gas för att vrida'],
 940:['Stram, styr när du bromsar','Pigg bak när du släpper gasen','Kvick och hård, var beredd'],
 945:['Tung bak, vill ha lite fart','Lutar lite, lugn i sladden','Stadig tills du släpper gasen'],
 850:['Framhjulsdriven, sladdar på handbroms','Låga däck, skarp i ratten','Hård bak, skarpast i ratten'],
 855:['Lugn, ge bakänden tid','Stadig, skarpare i ratten','Hård bak, handbroms i god tid']
}
export const trims=['Original','Turbo','Busbygge','Diesel']
export const trimLabel=(model,trim)=>specification(model,trim).variant??trims[trim]
const oily={244:'Trög, och ryker svart när du gasar',245:'Tung och trög, ryker svart när du gasar'}
export const manner=(model,trim=0)=>trim===DIESEL&&oily[model]||manners[model][trim]||manners[model][0]
export function about(model,trim=0){
 const spec=specification(model,trim),fwd=!!nineties[model]?.fwd
 return `${drawn(model)} från ${spec.year}, ${spec.awd?'fyrhjulsdrift':fwd?'framhjulsdrift':'bakhjulsdrift'}`
}
// Power, torque and weight. A factory engine has the figures of the factory.
// The home-made ones are read off the same curve that drives the car, at full
// boost and rounded to five.
export function figures(model,trim=0){
 const spec=specification(model,trim),{engine}=spec
 if(!charged(trim,model)||trim===1&&engine.boosted)return {hk:engine.hk,nm:round(engine.peak),kg:spec.mass}
 let nm=0,watts=0
 for(let rpm=engine.idle;rpm<=engine.limit;rpm+=25){const t=crankTorque(spec,rpm,2,trim,1);nm=max(nm,t);watts=max(watts,t*rpm*PI/30)}
 const five=v=>round(v/5)*5
 return {hk:five(watts/735.49875),nm:five(nm),kg:spec.mass}
}
// The ends of the three scales. Every car and every tune fits.
export const scales={hk:[0,660],nm:[0,785],kg:[900,2200]}
export const share=(key,v)=>max(0,min(1,(v-scales[key][0])/(scales[key][1]-scales[key][0])))

// The time, the weather and a likely temperature in words.
export function conditions(hour,mode){
 const k=hour<6.5||hour>=19?3:hour<9.75?0:hour<15.25?1:2
 const cold=[-9,-4,-6,-10][k]+[-5,-1,0,1][mode]
 return {part:['Gryning','Dag','Kväll','Natt'][k],sky:['klart','mulet','snöfall','snöyra'][mode],degrees:cold}
}

export function createMenu({get:$,best=()=>({})}){
 const rows=Object.fromEntries(['hk','nm','kg'].map(k=>[k,document.querySelector(`#figures [data-k=${k}]`)]))
 let last={},timer=0
 const put=(el,text)=>{if(el&&el.textContent!==text)el.textContent=text}
 function needles(values){for(const [k,row] of Object.entries(rows))row?.style.setProperty('--at',share(k,values[k]).toFixed(4))}
 return {
  car(model,trim){
   put($('about'),about(model,trim));put($('manner'),manner(model,trim))
   last=figures(model,trim);clearTimeout(timer);needles(last)
   for(const [k,row] of Object.entries(rows))put(row?.querySelector('strong'),(model===2026&&k!=='kg'?'≈ ':'')+last[k].toLocaleString('sv-SE'))
   const offered=trimsOf(model)
   const options=$('tune')
   options.dataset.electric=String(model===2026)
   options.setAttribute?.('aria-label',model===2026?'Drivlina':'Trimnivå')
   options.title=model===2026?'Byt drivlina (T)':'Byt trimnivå (T)'
   document.querySelectorAll('#tune [data-trim]').forEach(b=>{
    const level=+b.dataset.trim
    b.setAttribute('aria-pressed',level===trim)
    b.hidden=!offered.includes(level)
    if(!b.hidden)put(b.querySelector('span'),trimLabel(model,level))
   })
  },
  // All needles go to the end and back, as when the ignition is switched on.
  sweep(){clearTimeout(timer);needles({hk:1e9,nm:1e9,kg:1e9});timer=setTimeout(()=>needles(last),430)},
  // Narrow screens leave the temperature out.
  weather(hour,mode){const c=conditions(hour,mode),el=$('sky');if(el)el.innerHTML=`${c.part}, ${c.sky}<i>, −${-c.degrees} °C</i>`},
  results(){const saved=best(),el=$('medals');if(el)el.innerHTML=trials.map(t=>`<i data-medal="${saved[t.id]?.medal??0}"></i>`).join('')}
 }
}
