import {limit,isles} from './ammern.js'
import {places,place,atLake,travel} from './place.js'

// Where to drive, chosen in the menu. Each place shows its outline.
const outline=(points,box)=>'M'+points.map(([x,z])=>((x-box[0])/box[2]*32).toFixed(1)+' '+((z-box[1])/box[2]*32).toFixed(1)).join('L')+'z'
const thin=(points,gap)=>{let last=[1e9,0];return points.filter(p=>{const far=Math.hypot(p[0]-last[0],p[1]-last[1])>gap;if(far)last=p;return far})}
// The edge of the depot, and the roads across it.
const yard=[[-116,-41],[-111,-130],[-98,-190],[-68,-230],[0,-266],[46,-291],[115,-259],[250,-191],[287,-111],[298,-81],[268,20],[248,93],[197,140],[166,198],[109,233],[0,223],[-100,193],[-121,175],[-112,125]]
const sea=[-478,-388,936]
const icons={
 depot:`<path fill-rule="evenodd" d="${outline(yard,[-268,-300,720])}M10 15.4h9.4v6.8H10z"/>`,
 ammern:`<path fill-rule="evenodd" d="${outline(thin(limit,16),sea)}${outline(thin(isles[0],16),sea)}"/>`
}
// luggage: what should come along to the other place.
export function venues({get,luggage=()=>({}),body=globalThis.document?.body}){
 const here=places.find(p=>p.id===place),el=get('venues')
 body?.classList?.toggle?.('lake',atLake)
 if(atLake&&globalThis.document)document.title='Bre’ställ · '+here.name
 if(!el?.appendChild)return
 for(const p of places){
  const b=document.createElement('button');b.innerHTML=`<span><svg viewBox="0 0 32 25" aria-hidden="true">${icons[p.id]}</svg><b>${p.name}</b></span>`
  b.title=p.about;b.setAttribute('aria-pressed',String(p.id===place))
  b.onclick=()=>{
   b.blur?.();if(p.id===place||el.dataset.going)return
   // Everything has to be built anew, which takes as long as at the start.
   el.dataset.going=p.id;const name=b.querySelector?.('b');if(name)name.textContent='Kör dit …'
   setTimeout(()=>travel(p.id,luggage()),60)
  }
  el.appendChild(b)
 }
}
