// Where the audio thread is missing or late, the sound comes from a thread of
// its own. It is the same sound, section by section.
import assert from 'node:assert/strict'
import {Motor} from '../dist/motor.js'
const sent=[]
globalThis.WorkerGlobalScope=class{static [Symbol.hasInstance](v){return v===globalThis}}
globalThis.name='motor';globalThis.postMessage=(data,list)=>{assert.deepEqual(list,[data.l.buffer,data.r.buffer]);sent.push(data)}
await import('../dist/motor.js?i-en-egen-trad')
const here=new Motor(48000),ask=data=>globalThis.onmessage({data})
const state={model:745,trim:0,on:true,rpm:2600,speed:9,load:.7,slip:.4,gas:.8}
ask({rate:48000});ask(state);here.set(state)
const random=Math.random;let sum=0
for(let i=0;i<12;i++){
 const l=new Float32Array(1536),r=new Float32Array(1536)
 let seed=i+1;Math.random=()=>(seed=seed*16807%2147483647)/2147483647;here.write(l,r)
 seed=i+1;ask({section:1536});Math.random=random
 assert.equal(sent.length,i+1);assert.deepEqual(sent[i].l,l);assert.deepEqual(sent[i].r,r)
 for(const v of l)sum+=v*v
}
assert(sum>0&&Number.isFinite(sum))
console.log('ok  sound thread')
