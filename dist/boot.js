// The curtain in front of the game while it loads. This runs before any module,
// so that the tracks in the snow start to grow at once. First they follow the
// files that arrive, then what the game says is left to do.
(()=>{
 const el=id=>document.getElementById(id)
 let shown=0,over=false
 function step(k,seconds=.6){
  const c=el('curtain');if(!c||over||k<=shown)return
  shown=k;clearTimeout(limit);limit=setTimeout(trouble,45000);c.style.setProperty('--done',k.toFixed(3));c.style.setProperty('--pace',seconds+'s');c.setAttribute('aria-valuenow',Math.round(k*100))
 }
 // Nobody knows how many files there will be, so every file is worth a little
 // less than the one before.
 const timer=setInterval(()=>step(.62*(1-Math.exp(-performance.getEntriesByType('resource').length/42)),.5),120)
 // Something has gone wrong when nothing happens for a long time.
 const trouble=()=>{const p=el('stuck');if(!over&&p)p.hidden=false}
 let limit=setTimeout(trouble,45000)
 addEventListener('error',e=>{if(e.message)setTimeout(trouble,1500)})
 addEventListener('unhandledrejection',()=>setTimeout(trouble,1500))
 addEventListener('click',e=>{if(e.target.closest?.('#stuck button'))location.reload()},true)
 globalThis.curtain={
  step,
  // The game builds everything in one go and nothing else can run meanwhile.
  // Set the tracks in motion first and give the page the time to begin.
  building(){step(.7,3.2);clearInterval(timer);return new Promise(go=>setTimeout(go,40))},
  fail(why){const c=el('curtain'),p=el('stuck');if(!p)return;over=false;c?.classList.remove('gone');p.hidden=false;if(why&&!p.querySelector('small')){const q=document.createElement('small');q.textContent=why;q.style.cssText='display:block;margin-top:10px;opacity:.75';p.append(q)}},
  done(){step(1,.2);over=true;clearInterval(timer);clearTimeout(limit)}
 }
})()
