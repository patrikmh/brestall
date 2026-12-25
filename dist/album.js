import {feats,groups,featNamed} from './feats.js'
import {sticker} from './stickers.js'

// The badges on the screen: a line for what the driver is in the middle of, a
// note when a badge is won, and the page with all of them.
export function openAlbum({get:$,game,onOpen=()=>{}}){
 if(!document.querySelector)return {draw(){},won(){},open(){},close(){},refresh(){},clear(){},get shown(){return false}}
 const el=Object.fromEntries(['feat','featArt','featName','featNote','featBar','album','albumList','albumCount','albumClose','badges','badgeCount','albumLink'].map(n=>[n,$(n)])),queue=[]
 const all=feats.length,count=()=>game.saved.won.length+' av '+all
 let toast=0,step=null,since=0,art='',rows=null
 const put=(node,text)=>{if(node.textContent!==text)node.textContent=text}
 function picture(id){if(art!==id){art=id;el.featArt.innerHTML=sticker(id)}}
 // The page is built the first time it is opened.
 function build(){
  rows=new Map
  groups.forEach((name,g)=>{
   const h=document.createElement('h3');h.textContent=name;el.albumList.appendChild(h)
   for(const f of feats.filter(f=>f.group===g)){
    const li=document.createElement('div');li.className='badge';li.setAttribute('role','listitem')
    li.innerHTML=`<i class="art">${sticker(f.id)}</i><span><strong></strong><em></em><b class="bar" hidden><i></i></b></span>`
    el.albumList.appendChild(li);rows.set(f.id,li)
   }
  })
 }
 function refresh(){
  put(el.badgeCount,count());put(el.albumCount,count());put(el.albumLink,'Visa märkena · '+count())
  if(!rows||el.album.hidden)return
  for(const f of feats){
   const li=rows.get(f.id),won=game.got(f.id),hidden=f.secret&&!won,n=game.counted(f.id),[name,how]=li.querySelectorAll('strong,em'),bar=li.querySelector('.bar')
   li.dataset.won=won;li.dataset.secret=!!hidden
   put(name,hidden?'Hemligt märke':f.name);put(how,hidden?f.secret:f.how)
   bar.hidden=!n;if(n){bar.firstChild.style.width=100*n[0]/n[1]+'%';bar.title=n[0]+' av '+n[1]}
  }
 }
 function open(){if(!rows)build();el.album.hidden=false;refresh();el.albumList.scrollTop=0;el.albumClose.focus({preventScroll:true});onOpen(true)}
 function close(){if(el.album.hidden)return;el.album.hidden=true;document.activeElement?.blur();onOpen(false)}
 el.badges.querySelector('i').innerHTML=sticker('attan')
 el.badges.onclick=open;el.albumClose.onclick=close
 el.album.onclick=e=>{if(e.target===el.album)close()}
 // Let go of the focus, or the handbrake on the space bar would press again.
 el.feat.onclick=()=>{el.feat.blur();if(el.feat.dataset.state==='won'){toast=0;el.feat.hidden=true;open()}}
 function show(state){el.feat.dataset.state=state;if(el.feat.hidden)el.feat.hidden=false}
 // busy: one of the four challenges needs the driver's eyes.
 function draw(dt,view,busy){
  if(toast>0){
   toast-=dt
   if(toast>0)return
   el.feat.hidden=true;step=null
  }
  if(queue.length){
   const id=queue.shift(),f=featNamed(id);toast=queue.length?1.9:4.2
   picture(id);put(el.featName,f.name);put(el.featNote,'Nytt märke · '+count());el.featBar.style.transform='scaleX(0)'
   // Start the entrance over when one note follows straight on another.
   el.feat.hidden=true;void el.feat.offsetWidth;show('won');refresh();return
  }
  // What is under way: wait for the third part, and let it stay for a while.
  since+=dt
  if(view&&!busy){step=view;since=0}
  else if(!step||busy||since>.8){step=null;if(!el.feat.hidden)el.feat.hidden=true;return}
  picture(step.id);put(el.featName,featNamed(step.id).name);put(el.featNote,step.text);el.featNote.hidden=!step.text
  el.featBar.style.transform='scaleX('+Math.min(1,step.f).toFixed(3)+')';show('step')
 }
 refresh()
 return {draw,open,close,refresh,won(id){queue.push(id);toast=Math.min(toast,1.5);el.featNote.hidden=false},clear(){step=null;if(toast<=0)el.feat.hidden=true},get shown(){return !el.album.hidden}}
}
