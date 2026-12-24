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
   const wipe=wagon&&Math.hypot(x-(old?261:256),(y-(old?166:150))*1.12)<(old?211:187)
   if(rand()<(wipe?.87:.5)&&gap>8)continue
   const a=(.081+Math.max(0,24-gap)*.026)*(wipe?.4:1)
   c.fillStyle='rgba(201,221,238,'+a+')'
   c.fillRect(x,y,rand()*3,rand()*3)
  }
  if(wagon){
   c.beginPath();c.ellipse(old?261:256,old?166:150,old?211:187,old?188:167,0,Math.PI,Math.PI*2)
   c.strokeStyle='#bbc8db27';c.lineWidth=1.6;c.stroke()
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


// Side glass on the software path is opaque. Bake the shallow interior,
// far windows and reflection into the pane instead of showing a flat wall.
export function sideGlass(canvas,wagon,old,p80=false){
 return canvas(512,128,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,9,h)
  for(const [u,color] of [[0,'#1c2936'],[.47,'#3e5164'],[.86,'#344655'],[1,'#253443']])sky.addColorStop(u,color)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  c.fillStyle='#192737'
  for(const k of wagon?[.255,.546]:[.30,.688]){
   c.save();c.translate(w*k,0)
   c.fillRect(-21,68,46,74);c.fillRect(-13,51,4,22);c.fillRect(12,51,4,22)
   c.fillRect(-22,30,44,28);c.fillStyle='#2d4050'
   if(!p80)for(let j=0;j<3;j++)c.fillRect(-17,34+j*8,34,4)
   c.restore()
  }
  // A hint of the opposite posts through the glass. The actual
  // near-side B/C posts and 700 quarter divider are solid geometry.
  if(wagon){
   c.fillStyle='#1724324d'
   for(const [top,base] of old?[[134,176],[288,311]]:[[124,175],[296,314]]){
    c.beginPath();c.moveTo(top,0);c.lineTo(top+11,0)
    c.lineTo(base+13,h);c.lineTo(base,h);c.closePath();c.fill()
   }
  }else{
   c.fillStyle='#19273782';c.fillRect(w*.462,0,17,h)
  }
  c.fillStyle='#a1c7d41b'
  c.beginPath();c.moveTo(0,31);c.lineTo(w,8);c.lineTo(w,47);c.lineTo(0,79);c.fill()
  c.fillStyle='#ccdceb1c'
  for(let i=0;i<3200;i++){
   const x=(i*41.52421)%w,y=(i*13.1729)%1
   const off=y**5*(old?32:27)
   c.fillRect(x,(i%3?h-off:off),1.25,1.14)
  }
 })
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

// Front, side and heated rear glass have different views of the cabin.
// The software renderer uses a depth buffer without translucent blending.
export function ninetiesScreens(canvas,model){
 const estate=model%10===5,p80=model<900
 function screen(front){
  return canvas(512,184,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,9,h)
   for(const [u,col] of [[0,'#1c2736'],[.33,'#465b6f'],[.74,'#2c3948'],[1,'#111923']])sky.addColorStop(u,col)
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   const pad=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   for(const s of [-1,1]){
    const x=256+s*(front?110:121),y=front?64:estate?91:87
    pad(x-65,y+36,130,91,20,'#152130')
    for(const k of [-1,1])pad(x+22*k-2,y+22,4,22,1,'#222c38')
    pad(x-41,y,82,36,p80?13:7,'#182431')
    for(let i=0;i<3;i++)pad(x-33,y+6+9*i,66,p80?2:5,1,p80?'#222e39':'#354352')
   }
   if(front){
    pad(0,135,w,55,14,'#1b2431')
    pad(302,119,124,44,21,'#141e2b')
    c.strokeStyle='#101a27';c.lineWidth=7;c.beginPath();c.arc(365,131,39,Math.PI,2*Math.PI);c.stroke()
    pad(250,0,12,43,3,'#151e28');pad(221,32,70,21,6,'#16212e')
   }else{
    pad(0,estate?145:133,w,59,12,'#19212b')
    c.lineWidth=1.12;c.strokeStyle='#553829a8'
    for(let j=1;j<=13;j++){
     const y=13+j*11.1
     c.beginPath();c.moveTo(19,y);c.quadraticCurveTo(256,y-5,w-19,y);c.stroke()
    }
    for(const x of [26,482]){c.fillStyle='#37282177';c.fillRect(x,21,3,155)}
    if(!p80)pad(215,138,82,32,5,'#1a1f26')
   }
   c.fillStyle='#bfd7ef16'
   c.beginPath();c.moveTo(0,26);c.lineTo(w,8);c.lineTo(w,55);c.lineTo(0,89);c.fill()
   if(estate&&!front){
    c.strokeStyle='#cadffa27';c.lineWidth=2;c.beginPath()
    c.ellipse(255,173,192,159,0,Math.PI,2*Math.PI);c.stroke()
   }
   c.fillStyle='#cbd8e329'
   for(let i=0;i<3600;i++){
    const x=w*((i*.73205081)%1),y=29*((i*.23731)%1)**5
    c.fillRect(x,i%2?y:h-y,1.3,1.4)
   }
  })
 }
 return {front:screen(true),rear:screen(false)}
}
