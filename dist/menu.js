import {specification,crankTorque,charged,trimsOf,DIESEL} from './specifications.js'
import {classicSpecs} from './classics.js'
import {nineties} from './nineties.js'
import {trials} from './trials.js'

// What the menu says about the car that stands there, the weather and what is
// left to win. The buttons themselves belong to game.js and garage.js.
const {max,min,round,PI}=Math
const drawn=n=>n%10===5?'Kombi':n===544?'Tvådörrars':'Sedan'
// How it behaves on snow, for the cars that have been driven side by side.
export const manners={
 544:'Kvick, med stark motorbroms',144:'Mjuk, livlig när du släpper gasen',145:'Mjuk och lugn i kurvor',
 244:'Direkt och lätt att ställa ut',245:'Stadig, med bra bakgrepp',
 744:'Fast och rapp på gasen',745:'Stabil, håller långa sladdar',
 940:'Vill ha ett kort gaspådrag',945:'Tung bak, vill ha lite fart',
 850:'Sladdar på handbromsen',855:'Ge bakänden tid att gå ut'
}
export const trims=['Original','Turbo','Busbygge','Diesel']
const oily={244:'Trög, och ryker svart när du gasar',245:'Tung och trög, ryker svart när du gasar'}
export const manner=(model,trim=0)=>trim===DIESEL&&oily[model]||manners[model]
export function about(model,trim=0){
 const spec=specification(model,trim),fwd=!!nineties[model]?.fwd
 return `${drawn(model)} från ${spec.year}, ${fwd?'framhjulsdrift':'bakhjulsdrift'}`
}
// Power, torque and weight. A factory engine has the figures of the factory.
// The home-made ones are read off the same curve that drives the car, at full
// boost and rounded to five.
export function figures(model,trim=0){
 const spec=specification(model,trim),{engine}=spec
 if(!charged(trim)||trim===1&&engine.boosted)return {hk:engine.hk,nm:round(engine.peak),kg:spec.mass}
 let nm=0,watts=0
 for(let rpm=engine.idle;rpm<=engine.limit;rpm+=25){const t=crankTorque(spec,rpm,2,trim,1);nm=max(nm,t);watts=max(watts,t*rpm*PI/30)}
 const five=v=>round(v/5)*5
 return {hk:five(watts/735.49875),nm:five(nm),kg:spec.mass}
}
// The ends of the three scales. Every car and every tune fits.
export const scales={hk:[0,350],nm:[0,450],kg:[900,1600]}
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
   for(const [k,row] of Object.entries(rows))put(row?.querySelector('strong'),last[k].toLocaleString('sv-SE'))
   const offered=trimsOf(model)
   document.querySelectorAll('#tune [data-trim]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.trim===trim);b.hidden=!offered.includes(+b.dataset.trim)})
  },
  // All needles go to the end and back, as when the ignition is switched on.
  sweep(){clearTimeout(timer);needles({hk:1e9,nm:1e9,kg:1e9});timer=setTimeout(()=>needles(last),430)},
  // Narrow screens leave the temperature out.
  weather(hour,mode){const c=conditions(hour,mode),el=$('sky');if(el)el.innerHTML=`${c.part}, ${c.sky}<i>, −${-c.degrees} °C</i>`},
  results(){const saved=best(),el=$('medals');if(el)el.innerHTML=trials.map(t=>`<i data-medal="${saved[t.id]?.medal??0}"></i>`).join('')}
 }
}
