// One set of tyres for all the cars at a given venue. The game loads a new
// page when changing tracks, so storage on a different track is untouched.
export const compounds={
 friction:{name:'Friktion',hint:'Som förut. Minst grepp på is.',bite:0},
 studded:{name:'Dubbdäck',hint:'Lättare att fånga sladden på snö och is.',bite:.116},
 ice:{name:'Isdäck',hint:'Mest fäste på is. Lättare att hålla spåret i kurvorna.',bite:.186}
}
export const standardTyre=track=>track==='ammern'||track==='skogen'?'ice':'studded'
export function fitTyres({track,cars,get,buttons,testing=false}){
 const standard=standardTyre(track),key='brestall-tyres-1-'+track
 let saved
 if(!testing)try{saved=localStorage.getItem(key)}catch{}
 function fit(id){
  const tyre=compounds[id]
  for(const car of cars)car.setTyre(id)
  for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.tyre===id)
  get('tyreName').textContent=tyre.name
  get('tyreHint').textContent=tyre.hint+' '+compounds[standard].name+' är standard här.'
 }
 for(const b of buttons)b.onclick=()=>{
  const id=b.dataset.tyre
  if(!Object.hasOwn(compounds,id))return
  fit(id)
  if(!testing)try{localStorage.setItem(key,id)}catch{}
 }
 fit(Object.hasOwn(compounds,saved)?saved:standard)
}
