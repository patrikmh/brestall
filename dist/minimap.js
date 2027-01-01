import {limit,isles,detours,cell,site} from './ammern.js'

// The lake from above in a corner of the picture, with the shore striped in
// red and white like on the map it was traced from. The still parts are drawn
// once, so that every new position only costs one copy and an arrow.
const view=cell>1?{x:site.x0+110,z:site.z0+40,w:site.w-220,h:site.h-80}:{x:-478,z:-398,w:956,h:812}
export function lakeMap({get}){
 const el=get('lakeMap'),c=el?.getContext?.('2d')
 if(!c||!el.style||!globalThis.document?.createElement)return null
 let sheet=null,W=0,H=0,scale=1,last=-1,measured=0
 const at=(x,z)=>[(x-view.x)*scale,(z-view.z)*scale]
 const path=(p,pts,close)=>{pts.forEach(([x,z],i)=>{const [u,v]=at(x,z);i?p.lineTo(u,v):p.moveTo(u,v)});if(close)p.closePath()}
 function lay(now){
  // Asking for the size is slow, and it hardly ever changes.
  if(W&&now-measured<900&&now>=measured)return true
  measured=now;const box=el.getBoundingClientRect(),dots=Math.min(3,globalThis.devicePixelRatio||1);if(!box.width)return false
  const w=Math.round(box.width*dots),h=Math.round(box.width*view.h/view.w*dots)
  if(w===W&&h===H)return true
  W=el.width=w;H=el.height=h;el.style.height='auto';scale=W/view.w
  sheet=document.createElement('canvas');sheet.width=W;sheet.height=H
  const p=sheet.getContext('2d'),k=W/200;p.lineJoin=p.lineCap='round'
  const shore=()=>{p.beginPath();path(p,limit,true);for(const i of isles)path(p,i,true)}
  shore();p.fillStyle='#0c1c33b0';p.fill('evenodd')
  p.strokeStyle='#ffffffe0';p.lineWidth=1.5*k;p.stroke();p.setLineDash([2.6*k,3.6*k]);p.strokeStyle='#e0392f';p.stroke();p.setLineDash([])
  for(const d of Object.values(detours)){p.beginPath();path(p,d.line);p.strokeStyle='#ffbe50c8';p.lineWidth=1.9*k;p.stroke()}
  return true
 }
 globalThis.addEventListener?.('resize',()=>{W=0;last=-1})
 function draw(now,x,z,yaw){
  if(el.hidden){el.hidden=false;W=0}
  if(now-last<66&&now>=last)return
  if(!lay(now))return
  last=now
  c.clearRect(0,0,W,H);c.drawImage(sheet,0,0)
  const [u,v]=at(x,z),k=W/200
  c.save();c.translate(u,v);c.rotate(-yaw);c.beginPath();c.moveTo(0,-6.6*k);c.lineTo(4.4*k,5*k);c.lineTo(0,2.7*k);c.lineTo(-4.4*k,5*k);c.closePath()
  c.lineWidth=2.4*k;c.strokeStyle='#0a1424';c.stroke();c.fillStyle='#ffbe50';c.fill();c.restore()
 }
 return {draw}
}
