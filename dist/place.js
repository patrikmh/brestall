// Where the game is played. Everything that stands still is built for one
// place when the page loads, so going somewhere else means loading it again.
// The choice is kept in the browser and can also be made in the address, with
// ?bana=ammern. The threads of the processor renderer get it that way too.
export const places=[
 {id:'depot',name:'Depot Mantorp',about:'Parkering och vägar'},
 {id:'ammern',name:'Ämmern',about:'Utstakad bana på isen'}
]
const KEY='brestall-bana-1',LUGGAGE='brestall-resa-1'
const known=id=>places.some(p=>p.id===id)?id:null
const asked=new URLSearchParams(globalThis.location?.search||'')
function kept(){try{return globalThis.localStorage?.getItem(KEY)}catch{return null}}
// The speed test always drives on the car park, so that results can be compared.
export const place=asked.get('test')==='30'?'depot':known(asked.get('bana'))??known(globalThis.process?.env?.BANA)??known(kept())??'depot'
export const atLake=place==='ammern'
// Load the page again at another place. luggage: what should come along.
export function travel(id,luggage){
 if(!known(id)||id===place)return
 let stored=false
 try{localStorage.setItem(KEY,id);stored=localStorage.getItem(KEY)===id;sessionStorage.setItem(LUGGAGE,JSON.stringify(luggage))}catch{}
 if(stored&&!asked.has('bana')){location.reload();return}
 const to=new URL(location.href);to.searchParams.set('bana',id);location.replace(to)
}
// What came along from the other place, once.
export function unpack(){
 try{const packed=sessionStorage.getItem(LUGGAGE);sessionStorage.removeItem(LUGGAGE);return JSON.parse(packed)??{}}catch{return {}}
}
