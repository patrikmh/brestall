// Software fallback. Pre-bake shading onto the curved, UV-mapped
// backlight instead of drawing a solid dark panel over the interior.
export function backlight(canvas,wagon,old){
 return canvas(512,162,(c,w,h)=>{
  let state=347,rand=()=>((state=(1664525*state+1013904223)>>>0)/4294967296)
  const cabin=c.createLinearGradient(0,0,0,h)
  for(const [p,col] of [[0,'#1a232e'],[.24,'#526273'],[.55,'#354658'],[1,'#151c25']])cabin.addColorStop(p,col)
  c.fillStyle=cabin;c.fillRect(0,0,w,h)
  c.fillStyle='#222933';c.fillRect(0,109,w,54)
  for(let s of [-1,1]){
   const x=256+s*130
   c.fillStyle='#17212c';c.fillRect(x-61,78,122,34)
   c.fillRect(x-21,50,5,44);c.fillRect(x+16,50,5,44)
   c.lineWidth=7;c.strokeStyle='#1f2c37';c.strokeRect(x-45,43,90,35)
   c.fillStyle='#27313b'
   for(let j=0;j<3;j++)c.fillRect(x-44,47+10*j,88,7)
   c.strokeStyle='#c48c7645';c.lineWidth=2;c.strokeRect(17,6,w-34,h-12)
  }
  c.fillStyle='#93b2cd18'
  c.beginPath();c.moveTo(0,30);c.lineTo(w,16);c.lineTo(w,76);c.lineTo(0,94);c.fill()
  c.lineWidth=.9
  for(let y=1;y<14;y++){
   c.strokeStyle='#563932ba'
   c.beginPath();c.moveTo(15,9+y*10.4);c.quadraticCurveTo(256,5+y*10.4,497,9+y*10.4);c.stroke()
  }
  for(let n=0;n<9600;n++){
   const x=rand()*w,y=rand()*h
   const gap=Math.min(x,w-x,y,h-y)
   const wipe=wagon&&Math.hypot(x-268,(y-143)*1.24)<197
   if(rand()<(wipe?.87:.5)&&gap>8)continue
   const a=(.081+Math.max(0,24-gap)*.026)*(wipe?.4:1)
   c.fillStyle='rgba(201,221,238,'+a+')'
   c.fillRect(x,y,rand()*3,rand()*3)
  }
  if(wagon){
   c.beginPath();c.arc(268,151,old?176:184,Math.PI,Math.PI*2)
   c.strokeStyle='#bbc8db50';c.lineWidth=2;c.stroke()
  }
 })
}
export function coldSky(image){
 // Low, diffuse light under the winter cloud deck. Leave the opposite
 // end of the panorama cool, with a much dimmer glow.
 for(let y=150;y<256;y++){
  const h=(256-y)/106
  const soft=Math.exp(-Math.abs(h-.146)*4.85)
  for(let x=0;x<1024;x++){
   const at=4*(y*1024+x)
   const s=.11+.89*Math.max(0,Math.cos((x-946)*Math.PI/512))**3
   image[at]=Math.min(255,image[at]*(1.21+h*.31)+soft*(154+142*s))
   image[at+1]=Math.min(255,image[at+1]*(1.17+h*.21)+soft*(63+65*s))
   image[at+2]=Math.min(255,image[at+2]*(1.08+h*.12)+soft*31)
  }
 }
}

