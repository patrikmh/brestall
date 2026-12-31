// Which place the game builds. Everything about a place is worked out while the
// page loads, so going to another one means loading the page again.
export const tracks=[
 {id:'parkeringen',name:'Parkeringen',place:'Depot Mantorp'},
 {id:'skogen',name:'Trollskogen',place:'Grusvägarna norr om Ulrika'},
 {id:'kisa',name:'Kisa',place:'Kisa • Folkrace på grus'},
 {id:'ammern',name:'Ämmern',place:'Öppen is på sjön, utan bana'}
]
const KEY='brestall-bana',MOVED='brestall-flyttad'
const page=globalThis.location,known=id=>tracks.some(t=>t.id===id)?id:null
const kept=(store,key)=>{try{return globalThis[store]?.getItem(key)??null}catch{return null}}
// The audio thread reads the plan too. It has no address and nothing stored.
const query=typeof URLSearchParams==='undefined'?new Map:new URLSearchParams(page?.search||'')
// ?bana=skogen or ?bana=ammern in the address comes first. The frame rate test
// always drives round the same car park.
export const track=query.get('test')==='30'?'parkeringen':known(query.get('bana'))??known(globalThis.process?.env?.BANA)??known(kept('localStorage',KEY))??'parkeringen'
export const kisa=track==='kisa',skogen=kisa||track==='skogen',atLake=track==='ammern',atDepot=track==='parkeringen'
// Whoever has just changed places has already seen the title.
export const moved=kept('sessionStorage',MOVED)===track
try{globalThis.sessionStorage?.removeItem(MOVED)}catch{}
export function go(id){
 if(!known(id)||id===track)return false
 try{localStorage.setItem(KEY,id);sessionStorage.setItem(MOVED,id)}catch{}
 // The address also says where to go, for a browser that keeps nothing.
 const next=new URLSearchParams(page.search);next.set('bana',id);page.replace(page.pathname+'?'+next);return true
}
