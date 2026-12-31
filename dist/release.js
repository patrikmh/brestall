// Phones have little memory, and a place takes several hundred megabytes while
// it is built. Most of that is needed only until the graphics chip has its own
// copy. Everything here lets go of the other one.
const later=(o,name,then)=>{const old=o[name];o[name]=function(...a){old?.apply(this,a);o[name]=old??null;then()}}
// The pixels of a texture that nobody will draw on again.
export function letGo(texture){
 if(texture)later(texture,'onUpdate',()=>{
  const i=texture.image;if(!i)return
  if(i.getContext){i.width=i.height=0}
  else if(i.data&&!i.shared)i.data=null
 })
 return texture
}
// The corners of a mesh that never changes and that nothing asks about.
export function handOver(geometry){
 geometry.computeBoundingSphere();geometry.computeBoundingBox()
 for(const a of [...Object.values(geometry.attributes),geometry.index])a?.onUpload(function(){this.array=new this.array.constructor(0)})
 return geometry
}
// Before the page is loaded again for another place. Some browsers keep the
// old one until they find time to clean up, and two of them do not fit.
export const parting={gone:false}
export function leave(R){
 parting.gone=true;calm()
 try{
  R.getContext?.()?.getExtension('WEBGL_lose_context')?.loseContext()
  const c=R.domElement;c.width=c.height=1
  for(const o of document.querySelectorAll('canvas'))if(o!==c)o.width=o.height=1
 }catch{}
}
// A page that runs out of memory is taken away without a word. So a note is
// left while the game is on the screen and removed when it is put away. If it
// is still there at the next start, the picture is made of fewer points from
// then on, on this phone only.
const NOTE='brestall-igang',LEAN='brestall-snal'
const store=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);value===null?localStorage.removeItem(key):localStorage.setItem(key,value)}catch{}return null}
const calm=()=>store(NOTE,null)
export function watchOver(){
 if(!globalThis.document?.addEventListener||!globalThis.localStorage)return 0
 const left=+store(NOTE)||0,age=Date.now()-left;let lean=+store(LEAN)||0
 if(left&&age>0&&age<20*60e3)store(LEAN,String(lean=Math.min(2,lean+1)))
 const note=()=>{if(!parting.gone)store(NOTE,String(Date.now()))}
 note();setInterval(()=>{if(!document.hidden)note()},20000)
 document.addEventListener('visibilitychange',()=>document.hidden?calm():note());addEventListener('pagehide',calm)
 return lean
}
// The chip has thrown everything away. Start over by itself, but only once.
export function lost(tell){
 if(parting.gone)return
 let again=false;try{again=Date.now()-(+sessionStorage.getItem('brestall-omstart')||0)<120e3;sessionStorage.setItem('brestall-omstart',String(Date.now()))}catch{again=true}
 store(LEAN,String(Math.min(2,(+store(LEAN)||0)+1)))
 if(again)return tell('Telefonens grafikminne tog slut')
 parting.gone=true;calm();location.reload()
}
