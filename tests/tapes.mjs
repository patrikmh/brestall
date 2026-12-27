// Sounds for the tests. Not a test of its own.
import * as table from '../dist/soundbank.js'
import {bankOf} from '../dist/sounds.js'
import {able,recordings,unpack,shared,elsewhere} from '../native/sound/unpack.mjs'

// The table says where everything is in the sound files. Without a browser there
// is nothing here that can unpack an MP3, so the tests make sounds of their own
// and lay them out in the same way: a short burst at each ignition, noise for
// what goes on, and noise that dies away for a blow. The files also get some
// extra silence at the start, as every browser gives them.
export const late=1105,names=Object.keys(table.engines)
export const lengthOf=n=>{const t=table.engines[n]??table[n];return Math.ceil(Math.max(...(t.start?[t.start,t.idle]:[...Object.values(t.loops),...Object.values(t.shots).flat()]).map(([a,l])=>a+l)))+2400}
export function madeUp(name){
 let seed=9;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648}
 const x=new Float32Array(lengthOf(name)+late),t=table.engines[name]??table[name],put=(i,v)=>{x[(i|0)+late]+=v}
 put(table.CLICK,.9)
 const noise=([at,n],gain,fade=0)=>{for(let i=0;i<n;i++)put(at+i,gain*rand()*Math.exp(-fade*i/n))}
 if(t.start){
  for(const row of [...t.load,...t.coast]){let at=row[0]*16;const text=atob(row[2]);for(let k=0;k<=text.length/2;k++){for(let i=0;i<160;i++)put(Math.ceil(at/16)+i,.5*Math.cos(i*.16)*Math.exp(-i/40)+.03*rand());if(k<text.length/2)at+=text.charCodeAt(2*k)|text.charCodeAt(2*k+1)<<8}}
  noise(t.start,.25);noise(t.idle,.29)
 }else{for(const l of Object.values(t.loops))noise(l,.29);for(const l of Object.values(t.shots).flat())noise(l,.6,6)}
 return x
}
const made=n=>bankOf(n,madeUp(n),table.RATE)
export const samples=[...names,...shared].map(made)
// The real files, where there is something that can unpack them.
export const real=able()?recordings():[]
// And those of the other tracks, which are never in the mixer at the same time.
export const away={made:()=>elsewhere.map(made),real:()=>able()?elsewhere.map(unpack):[]}
