// The music of the title and the menu. It is 32 bars long and never ends. The
// pictures of the title are cut to it, see stage.js.
export const BAR=4*60/110,LOOP=32*BAR
// The file begins a tenth of a second before the first beat and goes on after
// the last one, so that the silence that a browser may add does no harm.
const LEAD=.1,LEVEL=.63

// report: called when it can be heard, or no longer.
export function createMusic(report=()=>{}){
 const Audio=globalThis.AudioContext??globalThis.webkitAudioContext
 let ctx,gain,source,buffer,loading,wanted=false,from=0,rest=0,told=false
 const heard=()=>wanted&&!!source&&ctx?.state==='running'
 function tell(){const now=heard();if(now!==told){told=now;report(now)}}
 const load=()=>loading??=fetch(new URL('./art/meny.mp3?rock',import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
  .then(b=>new Promise((good,bad)=>ctx.decodeAudioData(b,good,bad)?.then?.(good,bad))).then(b=>{buffer=b;begin()}).catch(()=>{loading=null})
 // Always from the first beat, unless it is still on its way out.
 function begin(){
  if(!wanted||!buffer)return
  if(!source){
   source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.loopStart=LEAD;source.loopEnd=LEAD+LOOP
   source.connect(gain);from=ctx.currentTime+.02;gain.gain.cancelScheduledValues(0);gain.gain.setValueAtTime(LEVEL,ctx.currentTime);source.start(from,LEAD)
  }else{gain.gain.cancelScheduledValues(0);gain.gain.setTargetAtTime(LEVEL,ctx.currentTime,.25)}
  tell()
 }
 // Browsers let a page make noise only after a tap or a key.
 function wake(){
  if(!wanted||!ctx||ctx.state==='running')return
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  ctx.resume()?.catch?.(()=>{})
 }
 return {
  wake,get heard(){return heard()},
  want(on){
   if(on===wanted||!Audio)return
   wanted=on;clearTimeout(rest)
   if(on){
    if(!ctx)try{ctx=new Audio({latencyHint:'playback'});gain=ctx.createGain();gain.connect(ctx.destination);ctx.onstatechange=tell}catch{ctx=null;return}
    wake();load();begin()
   }else if(ctx){
    // Out in a second or so, while the engine starts.
    gain.gain.cancelScheduledValues(0);gain.gain.setTargetAtTime(0,ctx.currentTime,.3)
    rest=setTimeout(()=>{try{source?.stop()}catch{}source?.disconnect();source=null;ctx.suspend().catch(()=>{})},ctx.state==='running'?1500:0)
    tell()
   }
  },
  // Seconds since the first beat, as he hears it now. Nothing while it is quiet.
  time(){if(!heard())return null;const t=ctx.currentTime-from-(ctx.outputLatency||ctx.baseLatency||0);return t<0?0:t%LOOP}
 }
}
