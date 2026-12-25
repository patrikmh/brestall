// The cars on the cards in the garage. art/garage.webp holds two pictures of each
// car: one with black paint, which has everything that shines and all that is
// not painted, and one with only what the paint gives back. The second takes
// the colour that the car has in the game and is laid on top of the first.
// native/cards.mjs takes the pictures.
export const order=[745,244,245,744,144,145,544,940,945,850,855],W=520,H=208
let sheet=null,ready=false
const waiting=new Map
export function paintCard(canvas,model,colour){
 if(!canvas.getContext||typeof Image==='undefined')return
 if(!ready){
  waiting.set(canvas,[model,colour])
  if(!sheet){sheet=new Image;sheet.onload=()=>{ready=true;for(const [c,a] of waiting)paintCard(c,...a);waiting.clear()};sheet.src=new URL('./art/garage.webp',import.meta.url).href}
  return
 }
 const n=order.indexOf(model),key=model+' '+colour;if(n<0||canvas.dataset.shows===key)return
 canvas.dataset.shows=key;canvas.width=W;canvas.height=H
 const pen=canvas.getContext('2d'),coat=document.createElement('canvas'),wet=coat.getContext('2d');coat.width=W;coat.height=H
 // A shadow for it to stand on.
 const s=pen.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,'#02060ed0');s.addColorStop(.62,'#02060e80');s.addColorStop(1,'#02060e00')
 pen.save();pen.translate(W*.5,H*.885);pen.scale(W*.47,H*.085);pen.fillStyle=s;pen.fillRect(-1,-1,2,2);pen.restore()
 pen.drawImage(sheet,0,n*2*H,W,H,0,0,W,H)
 wet.fillStyle='#'+colour.toString(16).padStart(6,'0');wet.fillRect(0,0,W,H)
 wet.globalCompositeOperation='multiply';wet.drawImage(sheet,0,(n*2+1)*H,W,H,0,0,W,H)
 wet.globalCompositeOperation='destination-in';wet.drawImage(sheet,0,(n*2+1)*H,W,H,0,0,W,H)
 pen.globalCompositeOperation='lighter';pen.drawImage(coat,0,0)
}
