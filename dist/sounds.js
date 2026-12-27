import * as table from './soundbank.js'
import {unpack} from './cycles.js'

// Fetches the recorded sounds and makes them ready for the audio thread. Runs
// in the page. Every browser puts its own bit of silence in front of an MP3,
// so each file begins with a click that tells where it really starts.
const {abs,max,min,round}=Math,{RATE,CLICK,engines}=table
const offline=()=>{
 const Offline=globalThis.OfflineAudioContext??globalThis.webkitOfflineAudioContext
 // The files hold 32000 samples a second. Older browsers want 44100.
 try{return new Offline(1,1,RATE)}catch{return new Offline(1,1,44100)}
}
const decode=bytes=>new Promise((good,bad)=>offline().decodeAudioData(bytes,good,bad)?.then?.(good,bad))

// x: the decoded file as numbers between -1 and 1.
export function bankOf(name,x,rate){
 const scale=rate/RATE;let click=0
 for(let i=1,n=min(x.length,round(.3*rate));i<n;i++)if(abs(x[i])>abs(x[click]))click=i
 if(!(abs(x[click]??0)>.3))throw Error('No click in '+name)
 // Half the memory, and nobody hears the difference.
 const data=new Int16Array(x.length);for(let i=0;i<data.length;i++)data[i]=max(-32767,min(32767,round(x[i]*32767)))
 const shift=click-CLICK*scale,at=([from,length,...more])=>[from*scale+shift,length*scale,...more],bank={name,data,rate,unit:1/32767},all=(o,f)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,f(v)]))
 if(engines[name]){
  const {cylinders,load,coast,start,idle}=engines[name]
  return {...bank,kind:'engine',cylinders,load:load.map(r=>unpack(r,rate,scale,shift)),coast:coast.map(r=>unpack(r,rate,scale,shift)),start:at(start),idle:at(idle)}
 }
 const {loops,shots}=table[name]
 // Each track has a file of its own, and the audio thread needs only one.
 return {...bank,kind:places.includes(name)?'around':name,loops:all(loops,at),shots:all(shots,v=>v.map(at))}
}
const places=['around','skogen','ammern']
const fileOf=name=>(engines[name]??table[name]).file
const kept=new Map
// Begins to fetch a file, and holds on to it until somebody takes it.
export function fetchSound(name){
 if(!kept.has(name))kept.set(name,(async()=>{
  const r=await fetch(new URL('./art/'+fileOf(name),import.meta.url));if(!r.ok)throw Error(r.status)
  const b=await decode(await r.arrayBuffer());return bankOf(name,b.getChannelData(0),b.sampleRate)
 })().catch(()=>{kept.delete(name);return null}))
 return kept.get(name)
}
// The audio thread gets the only copy. The browser still has the file itself
// if it is needed once more.
export const takeSound=async name=>{const b=await fetchSound(name);kept.delete(name);return b}
