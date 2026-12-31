import {shown} from './contests.js'

// The plate at the top of the picture. It names the challenge the car stands
// in front of, follows an attempt and shows how it went.
const metals=['','Brons','Silver','Guld']
export const icons={
 troll:'<path d="M12 8.2c3.6 0 5.6 2.6 5.6 6.2S15.6 21 12 21s-5.6-3-5.6-6.6S8.400 8.2 12 8.2z"/><path d="M12 13.200c1.300.2 1.900 1.700 1.500 3.200h-3c-.4-1.500.2-3 1.500-3.200z" fill="currentColor"/><path d="M9.400 12.500h.1m5 0h.1" stroke-width="2.6"/><path d="M7 9.500 4.400 4.200l4 2.200L9.600 2.600 12 6l2.400-3.400 1.200 3.800 4-2.200L17 9.500"/>',
 heat:'<path d="M4 21V3M4 4h16v10H4"/><path d="M4 4h4v3.3H4zM12 4h4v3.3h-4zM8 7.3h4v3.4H8zM16 7.3h4v3.4h-4zM4 10.7h4V14H4zM12 10.7h4V14h-4z" fill="currentColor" stroke="none"/>',
 rundan:'<path d="M5 21V4M5 4.6h11l-2.4 3.2L16 11H5"/><path d="M10 20.4c5 1.2 9.6-1.6 9.8-6.4"/><path d="M22 15.6l-2.2-2.8-2.8 2.2"/>',
 stolpen:'<circle cx="12" cy="12" r="1.9" fill="currentColor"/><path d="M19.6 8.4A8.4 8.4 0 1 0 20 14.6M20.2 3.6v5h-5"/>',
 portar:'<path d="M3.6 6h.1m8 0h.1M12 13h.1m8 0h.1M3.6 20h.1m8 0h.1" stroke-width="3.4"/><path d="M8 22c-1-6 9-5 8-10S6 8 8 2"/>',
 rutan:'<path d="M4 3h10v13H4z" stroke-dasharray="2.6 2.6"/><path d="M9 21c8 1.6 11-3 10.6-9M16.6 14.6l3-3 2.8 3.2"/>',
 fynd:'<path d="M12 21v-6.5M12 14.5c-1.6-1.8-2-3.6-1.7-5.2M12 14.5c1.6-1.8 2-3.6 1.7-5.2M10.3 9.3C6 10.4 2.8 8 2.6 3.4M13.7 9.3c4.3 1.1 7.5-1.3 7.7-5.9M5 8V3.6M8 9.2V4M19 8V3.6M16 9.2V4"/>',
 runt:'<path d="M3.4 8.6c1-4.8 7.2-6 10.4-3.4 3.4 2.8 7 5.4 6.8 9.8-.2 4-4.6 5.6-7.2 3.2C9.8 15 2.4 14 3.4 8.6z"/><path d="M3 5.4v5.2" stroke-width="3.2"/>',
 stora:'<ellipse cx="12" cy="12" rx="4" ry="2.4" fill="currentColor"/><path d="M20.4 9.4C19 5.6 15.8 4 12 4c-5 0-9 3.4-9 8s4 8 9 8c4.2 0 7.4-2 8.6-5.4M20.8 4.6v5h-5"/>',
 vallen:'<path d="M3 5c9 0 15.6 6 16 16" stroke-width="3.2" stroke-dasharray="3.4 3.6"/><path d="M3 11c5.6.4 9 3.4 9.8 9M9.6 17.6l3.2 3 2.6-3.4"/>'
}
export function scoreboard({get,again}){
 const el=Object.fromEntries(['trial','trialIcon','trialName','trialNote','trialScore','trialMarks','trialBar'].map(n=>[n,get(n)])),old={}
 const set=(name,key,value)=>{const k=name+key;if(old[k]===value)return;old[k]=value;if(key==='text')el[name].textContent=value;else if(key==='html')el[name].innerHTML=value;else if(key==='hidden')el[name].hidden=value;else if(key==='bar')el[name].style.transform='scaleX('+value+')';else if(key==='live')el[name].setAttribute('aria-live',value);else el[name].dataset[key]=value}
 let shownTrial=null
 // In portrait the plate hangs under the instruments, whatever their size, and
 // so does the one for the badges beside it. Without instruments they hang
 // under the round buttons.
 const dial=get('dial'),hud=(el.trial.parentElement??el.trial).style,place=()=>{const r=dial.getBoundingClientRect?.();r?.height?hud.setProperty('--under',r.bottom+'px'):hud.removeProperty('--under')}
 globalThis.addEventListener?.('resize',()=>setTimeout(place,60))
 if(globalThis.ResizeObserver)new ResizeObserver(place).observe(dial)
 // Let go of the focus, or the handbrake on the space bar would press again.
 el.trial.onclick=()=>{el.trial.blur();if(el.trial.dataset.state==='done')again(shownTrial)}
 function draw(v){
  if(v&&el.trial.hidden)place()
  set('trial','hidden',!v)
  if(!v)return
  // What is read aloud: the task and the result, not every metre on the way.
  const {t,state}=v;shownTrial=t;set('trialNote','live',state==='run'?'off':'polite')
  if(state==='find'){
   set('trial','state',state);set('trial','medal',v.medal);set('trialIcon','html',icons.fynd);set('trialName','text',v.name);set('trialNote','text',v.note);set('trialScore','text',v.score)
   set('trialMarks','hidden',true);set('trialNote','hidden',false);set('trialBar','bar',0);return
  }
  set('trial','state',state);set('trialIcon','html',icons[t.id])
  if(state==='near'){
   set('trialName','text',t.name);set('trialNote','text',t.rule);set('trial','medal',v.best?.medal??0)
   set('trialScore','text',v.best?'Bäst '+shown(t.id,v.best.score):'')
  }else if(state==='run'){
   const next=t.medals[v.medal]
   set('trialName','text',t.name);set('trial','medal',v.medal);set('trialScore','text',v.score)
   set('trialNote','text',v.note??(t.id==='rutan'?'Handbroms och halvt varv':v.gap!==undefined&&v.gap<9?v.gap<.15?'Bakvagnen i vallen':'Bakvagnen '+v.gap.toFixed(1).replace('.',',')+' m från vallen':next?metals[v.medal+1]+' vid '+next+' '+t.unit:'Guld, fortsätt'))
  }else{
   set('trialName','text',v.medal?metals[v.medal]+(v.record?', nytt rekord':''):v.record?'Nytt rekord':t.name)
   set('trial','medal',v.medal);set('trialScore','text',v.text);set('trialNote','text',v.note)
  }
  set('trialMarks','hidden',!(state==='run'&&v.marks));set('trialNote','hidden',!!(state==='run'&&v.marks))
  if(v.marks)set('trialMarks','html',v.marks.map(m=>'<i class="'+m+'"></i>').join(''))
  set('trialBar','bar',state==='run'&&v.bar!==undefined?Math.max(0,Math.min(1,v.bar)).toFixed(2):0)
 }
 return {draw}
}
