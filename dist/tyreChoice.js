// One set of tyres for all the cars at a given venue. The game loads a new
// page when changing tracks, so storage on a different track is untouched.
export const compounds={
 friction:{name:'Friktion',hint:'Mest sladd och längst bromssträcka på is.',bite:0,glaze:0,snow:0,drive:0},
 studded:{name:'Dubbdäck',hint:'Mer fäste i kurvorna. Lättare att fånga sladden.',bite:.126,glaze:.102,snow:.068,drive:.76},
 ice:{name:'Isdäck',hint:'Snabbast styrsvar och kortast bromssträcka på is.',bite:.30,glaze:.235,snow:.155,drive:.86}
}
// Added grip at four points in footing.hold units. Interpolate separately
// on each contact so a short patch of asphalt only frees the tyres on it.
export function winterBite(tyre,foot){
 if(!tyre.bite||foot>=1.2)return 0
 if(foot<=0)return tyre.glaze+(tyre.bite-tyre.glaze)*Math.min(1,-foot/.45)
 if(foot<.65)return tyre.glaze+(tyre.snow-tyre.glaze)*foot/.65
 return tyre.snow*(1.2-foot)/.55
}
export const standardTyre=track=>track==='ammern'||track==='roxen'||track==='skogen'?'ice':'studded'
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
