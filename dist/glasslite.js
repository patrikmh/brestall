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


// One small shared map for the 245 when using the software rasterizer.
// The disk rotates with the wheel and replaces 48 separate vent cylinders.
export function glWheelCover(canvas){
 return canvas(256,256,(c,w,h)=>{
  c.translate(w/2,h/2)
  const tone=c.createRadialGradient(-33,-39,8,0,0,130)
  for(const [u,v] of [[0,'#c7c9c7'],[.7,'#959a9e'],[.95,'#b5b7ba'],[1,'#64696e']])tone.addColorStop(u,v)
  c.fillStyle=tone;c.fillRect(-128,-128,256,256)
  for(let j=0;j<20;j++){
   c.rotate(Math.PI/10)
   c.strokeStyle='#20262c';c.lineWidth=20
   c.beginPath();c.arc(0,0,104,-.123,.123);c.stroke()
  }
  for(const [r,col] of [[37,'#585e62'],[88,'#d7dcde'],[118,'#edf2f4']]){
   c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
  }
  c.fillStyle='#363a3c';c.font='bold 17px Georgia, serif';c.textAlign='center'
  c.fillText('VOLVO',0,6,64)
 })
}
