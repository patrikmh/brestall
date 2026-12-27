import {cityGross,hours,pharmacy,sportia,recycling,postbox,offers} from './retail.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {halls,doorways,shopRails} from './site.js'
import {canopyBars,dockLamps,wallLamps} from './yardlight.js'

// The shopping centre itself: a glazed front between two orange portals, sheet
// metal round the sides and loading bays at the back.
const front=-75,back=-195,left=-17,right=75,top=8
const sheet=paint(0xa9b2b8,.48,.35,'cladding'),slate=paint(0x4b545d,.5,.3,'cladding'),frame=paint(0x23282f,.4,.55),rust=paint(0xc8501b,.42,.12),deep=paint(0x8a2f12,.5,.1)
const cream=paint(0xe9e4d6,.55),alloy=P.steel,tiles=paint(0x77787a,.7,0,'concrete'),stone=paint(0x8b8a86,.88,0,'concrete'),brick=paint(0x7d3524,.86,0,'brick'),roofing=paint(0x4a4d52,.85,.1)

export function storefront({kit,rooms,coarse}){
 const fine=kit.at(0,0,0).fine()
 // Walls are divided so that every lamp leaves its own pool of light on them.
 function wall(x0,x1,y0,y1,z,mat,{step=1.6,flip=false,side=null}={}){
  const n=Math.max(1,Math.round((x1-x0)/step)),m=Math.max(1,Math.round((y1-y0)/1.4)),rows=[]
  for(let j=0;j<=m;j++)rows.push(Array.from({length:n+1},(_,i)=>{const a=x0+(x1-x0)*i/n,y=y0+(y1-y0)*j/m;return side==null?[a,y,z]:[side,y,a]}))
  kit.sheet(rows,mat,{flip})
 }
 // ── Shell ──
 wall(5,54,3.95,top,front+.02,sheet);wall(left,-6.5,0,top,front,sheet);wall(65.4,right,3.95,top,front+.02,sheet)
 wall(back,front,0,top,0,sheet,{side:right,step:3,flip:true});wall(back,front,0,top,0,sheet,{side:left,step:3})
 wall(left,right,0,top,back,slate,{step:3,flip:true})
 // The roof is one large field of snow with parapets, ridges and rooflights.
 kit.box(29,top-.05,-135,92.3,.3,120.4,roofing,{r:.02})
 kit.cap(29,top+.1,-135,91,119,.34,{cell:3.2,nx:coarse?18:30,nz:coarse?22:38})
 for(const [z,h] of [[front+.02,.62],[back-.02,.5]]){
  kit.box(29,top+.2,z,92.6,h,.34,frame);kit.cap(29,top+.2+h/2,z,92.6,.36,.17,{nx:coarse?20:46,nz:2,over:.05})
 }
 for(const x of [left,right]){kit.box(x,top+.2,-135,.34,.5,120.4,frame);kit.cap(x,top+.45,-135,.36,120,.15,{nx:2,nz:20,over:.05})}
 for(const z of [-93.5,-115.5,-162,-186])kit.box(29,top+.5,z,90,.5,1.1,slate).cap(29,top+.75,z,90,1.3,.2,{nx:24,nz:2})
 for(const x of [2.8,20.6,38.4,56])for(const z of [-83,-105,-128,-150,-176]){
  kit.box(x,top+.55,z,2.1,.7,2.1,cream);kit.cap(x,top+.9,z,2,2,.24,{nx:4,nz:4})
 }
 fine.icicles([5.2,top-.02,front+.2],[53.8,top-.02,front+.2],coarse?70:150,.55,3)
 // Braces behind the raised lettering in game.js. Hang lights below
 // the baseline so that the letters stay legible in silhouette.
 const rail=kit.at(29,0,front+.16)
 rail.box(0,8.98,0,34,.13,.14,frame,{r:0})
 for(let i=-3;i<=3;i++){
  const u=i*5.45
  rail.box(u,8.8,0,.13,1.58,.15,frame,{r:0})
  rail.bar([u,9.43,0],[u,8.2,-2.36],.076,alloy,5)
  const sag=x=>8.94-1.6*x*(1-x)
  if(i===3)continue
  for(let j=0;j<8;j++){
   const t=j/8,v=(j+1)/8
   rail.bar([u+t*5.45,sag(t),.1],[u+v*5.45,sag(v),.1],.017,frame,4)
   rail.cyl(u+t*5.45,sag(t)-.084,.1,.058,.17,P.warm,{n:5})
  }
 }
 // ── Plinth, columns and glass ──
 for(const [a,b] of [[left,-6.5],[4.8,54.2],[65.4,right]])kit.box((a+b)/2,.22,front+.12,b-a,.44,.34,stone)
 for(const [x0,x1,kind] of [[5,54,0],[65.6,right-.2,0]]){
  for(let x=x0;x<x1-.1;x+=x1-x0>20?4.9:4.6)rooms.pane(x+(x1-x0>20?2.45:2.3),2.19,front+.06,x1-x0>20?4.9:4.6,3.5,0,x>=44&&x<54?5:kind,{seed:3,deep:15,level:x<33?1.25:.82})
  for(let x=x0,i=0;x<=x1+.01;x+=1.4,i++){
   kit.box(x,2.2,front+.13,i%7===0?.16:.055,3.56,.14,frame)
   if(i%7===0){kit.box(x,4,front+.36,.2,8,.24,P.zinc);for(const y of [.55,1.9,3.3,4.6,6.2,7.5])fine.box(x,y,front+.36,.26,.1,.3,P.dull)}
  }
  for(const y of [.47,1.32,2.74,3.93])kit.box((x0+x1)/2,y,front+.14,x1-x0,y>3?.14:.06,.13,frame)
 }
 // Wind bracing across the open bay to the right of the food shop.
 for(const k of [-1,1])kit.bar([39.3-4.9*k,.7,front+.42],[39.3+4.9*k,7.6,front+.42],.032,P.zinc)
 fine.cyl(39.3,4.15,front+.42,.15,.03,P.zinc,{rx:Math.PI/2,n:10})
 // Lamps under the eaves wash the sheet metal.
 for(let x=8;x<74;x+=6)if(Math.abs(x-60)>6){
  kit.box(x,7.66,front+.62,.62,.09,.34,frame);kit.box(x,7.6,front+.66,.5,.035,.2,P.lamp)
  fine.bar([x,7.72,front+.1],[x,7.72,front+.56],.024,frame)
  kit.light(x,7.55,front+.72,.42,1);kit.light(x,7.4,front+.95,.3,1)
 }
 // Downpipes with frozen shoes.
 for(const x of [-6.8,4.6,33.2,54.5,65.2,74.7]){
  kit.cyl(x,4.2,front+.24,.055,7.6,P.dull,{n:8});fine.tube([[x,.5,front+.24],[x,.3,front+.3],[x,.22,front+.55]],.055,P.dull)
  for(const y of [1.4,3.4,5.6,7.3])fine.cyl(x,y,front+.24,.072,.05,frame)
  fine.icicles([x-.05,.2,front+.56],[x+.05,.2,front+.6],5,.2,x+9)
 }
 // ── Canopy in front of the food shop ──
 const c0=5.2,c1=33.2,cm=(c0+c1)/2,cw=c1-c0
 kit.box(cm,3.98,front+1.2,cw,.22,2.36,frame);kit.box(cm,3.86,front+1.18,cw-.12,.03,2.2,cream)
 kit.cap(cm,4.09,front+1.24,cw,2.36,.26,{cell:.6,nz:6,nx:coarse?24:52})
 fine.icicles([c0,3.88,front+2.36],[c1,3.88,front+2.36],coarse?34:88,.5,11)
 for(const [x,y,z] of canopyBars){
  kit.box(x,y+.17,z,2.42,.07,.2,frame);kit.box(x,y+.125,z,2.34,.025,.14,P.warm);kit.light(x,y,z,.36,1)
  for(const s of [-1,1])fine.box(x+s*1.22,y+.16,z,.03,.09,.22,P.zinc)
 }
 for(let x=c0+.4;x<c1;x+=5.44){
  kit.cyl(x,1.99,front+2.18,.075,3.76,frame,{n:10});kit.cyl(x,.5,front+2.18,.1,.9,deep,{n:10})
  fine.cyl(x,.08,front+2.18,.17,.03,P.zinc);for(let k=0;k<4;k++)fine.cyl(x+.12*Math.sin(k*1.57+.78),.11,front+2.18+.12*Math.cos(k*1.57+.78),.012,.05,P.zinc,{n:6})
  fine.bar([x,3.35,front+2.18],[x,3.86,front+1.5],.028,frame)
 }
 // ── Signs ──
 // Lightboxes are spaced off their mounting rails. The end returns and rolled
 // aluminium lips stay visible when the car slides past at a shallow angle.
 function cabinet(x,y,w,h,draw,px,glow,depth=.68){
  const g=kit.at(x,y,front+depth),detail=g.at(0,0,0).fine()
  g.box(0,0,-.17,w+.16,h+.16,.32,frame)
  g.print(0,0,0,w,h,px,draw,{glow,rough:.36})
  for(const s of [-1,1]){
   g.box(0,s*(h/2+.033),.004,w+.12,.057,.046,alloy)
   g.box(s*(w/2+.032),0,.002,.058,h,.046,alloy)
   g.box(0,s*h*.36,-depth*.52-.11,w-.36,.1,depth-.3,frame)
   for(let j=0;j<=4;j++)detail.cyl((j-2)*w*.239,s*(h/2+.033),.033,.013,.012,frame,{rx:Math.PI/2,n:6})
  }
  g.cap(0,h/2+.08,-.14,w+.16,.36,.15,{nz:2,nx:coarse?10:21,over:.04})
  detail.icicles([-w*.49,h/2+.06,.029],[w*.49,h/2+.06,.029],coarse?6:14,.19,x+20)
 }
 cabinet(12.2,5.86,13.2,2.92,cityGross,1152,1.02)
 cabinet(25.9,5.86,13.6,2.92,hours,1024,1.12)
 // The pharmacy on the left has a projecting roof, warm vertical battens and
 // a second sign facing the access road. The recycling bay is tucked below.
 const oak=paint(0x9f542d,.65,.03,'wood'),brickRed=paint(0xba0b1c,.43,.05,'cladding')
 kit.box(-12,5.56,front+.16,9.54,4.52,.23,deep)
 for(let j=0;j<39;j++)kit.box(-16.56+j*.24,5.56,front+.33,.211,4.46,.12,oak)
 cabinet(-12,5.83,8.34,1.93,pharmacy,896,.87,.8)
 const roof=kit.at(-12,3.54,front+.97)
 roof.box(0,0,0,9.7,.16,2,frame);roof.cap(0,.08,0,9.72,2,.19,{cell:.6})
 for(const u of [-2.7,0,2.7]){
  roof.box(u,-.093,.62,1.55,.026,.13,P.warm)
  kit.light(u-12,3.4,front+1.68,.37,1)
 }
 const end=kit.at(left-.02,5.7,-82,-Math.PI/2)
 end.box(0,0,.13,8.5,2.1,.26,frame)
 end.print(0,0,.273,8.34,1.93,896,pharmacy,{glow:.87})
 end.cap(0,1.05,.14,8.52,.32,.16,{nz:2})
 // A double-sided pharmacy cross over the pedestrian approach.
 const cross=kit.at(-15.94,4.52,front+1.83,-Math.PI/2)
 cross.box(-.76,0,0,1.46,.13,.15,frame,{r:0})
 for(const [w,h] of [[1.48,.5],[.5,1.48]]){
  cross.box(.2,0,0,w,h,.26,frame,{r:0})
  for(const s of [-1,1])cross.quad(.2,0,s*(w>h?.135:.14),w-.07,h-.07,paint(0x49ff86,.4,0,'light',{glow:1.55}),{ry:s<0?Math.PI:0})
 }
 // A deep red return around the sports shop and a row of skis in the window.
 // Its two glazing bays begin at the same structural joint as the display.
 const sport=kit.at(49.1,0,front+.6)
 sport.box(0,5.98,0,9.64,3.86,.18,brickRed)
 for(const s of [-1,1]){
  sport.box(4.59*s,2.13,0,.46,3.86,.19,brickRed)
  sport.box(4.32*s,2.13,.02,.032,3.79,.16,P.steel)
 }
 cabinet(49.1,5.98,6.32,3.16,sportia,768,1.14,1.04)
 sport.box(0,3.91,.37,9.7,.18,1.3,frame);sport.cap(0,4,.37,9.7,1.3,.14,{cell:.57})
 sport.box(0,3.79,.81,8.62,.043,.09,P.tube)
 for(const s of [-1,1]){
  const rack=sport.at(3.12*s,.52,-.29),detail=rack.at(0,0,0).fine()
  rack.box(0,.09,0,1.64,.18,.27,frame)
  for(let i=0;i<6;i++){
   const h=1.69+.14*(i%3),a=.09*s,u=(i-2.5)*.212
   const ski=detail.at(u,h/2+.1,0)
   const enamel=[P.yellow,brickRed,P.white][Math.floor(i/2)]
   ski.box(0,0,0,.114,h,.055,enamel,{rz:a,r:.018})
   ski.box(-.33*h*a,h*.33,.033,.115,.15,.02,frame,{rz:a})
   ski.box(0,0,.058,.094,.32,.08,P.iron,{rz:a})
  }
 }
 // Condensation along the bottoms of the winter display windows.
 const frost=(c,W,H)=>{
  const wash=c.createLinearGradient(0,0,0,H)
  wash.addColorStop(0,'#defaff00');wash.addColorStop(1,'#e5f6ffff')
  c.fillStyle=wash;c.fillRect(0,0,W,H)
  c.strokeStyle='#e2f6ff';c.lineWidth=2
  for(let i=0;i<11;i++){
   c.save();c.translate((i+.5)*W/11,H*(.58+.31*Math.sin(i*9)))
   for(let j=0;j<6;j++){
    c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-12);c.moveTo(-4,-10);c.lineTo(0,-6);c.lineTo(4,-10);c.stroke()
   }
   c.restore()
  }
 }
 for(const s of [-1,1])sport.print(s*1.94,.81,-.19,3.8,.57,512,frost)
 // ── Portals ──
 for(const [i,x] of doorways.entries()){
  const z=front+1.5,w=i?10.4:11,h=i?10.6:11.4,open=6.4,high=4.7
  for(const s of [-1,1])kit.box(x+s*(open+w)/4,h/2,front-1.4,(w-open)/2,h,5.6,rust,{r:.02})
  kit.box(x,(high+h)/2,front-1.4,open+.02,h-high,5.6,rust,{r:0});kit.cap(x,h,front-1.2,w,5.8,.36,{cell:.9})
  kit.box(x,h+.04,z-.05,w+.1,.16,.2,frame)
  // Cassettes of folded sheet with open joints.
  const cols=5,rows=Math.round((h-high-.5)/1.45)
  for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){
   const W=w/cols,H=(h-high-.5)/rows;kit.box(x-w/2+W*(a+.5),high+.5+H*(b+.5),z-.06,W-.035,H-.035,.12,rust,{r:.02})
  }
  for(const s of [-1,1])for(let b=0;b<4;b++)kit.box(x+s*(open/2+(w-open)/4),.12+(high+.38)/4*(b+.5),z-.06,(w-open)/2-.035,(high+.38)/4-.035,.12,rust,{r:.02})
  for(let k=0;k<3;k++){
   const X=x+(k-1)*w*.3,Y=h-1.5
   kit.box(X,Y,z+.3,.54,.13,.44,frame);kit.box(X,Y-.075,z+.32,.42,.03,.3,P.lamp);fine.bar([X,Y,z],[X,Y,z+.1],.03,frame)
   kit.light(X,Y-.1,z+.55,.62,1)
  }
  // A dark reveal, glass porch and lit ceiling.
  kit.box(x,high+.24,z-.02,open+.5,.5,.3,frame)
  // The word stands on the edge of the roof over the doors.
  const word=i?'UTGÅNG':'ENTRÉ',long=i?4.9:4.1
  kit.print(x,high+1.42,z+2.02,long,1.02,768,lettering(word,'#fff6df',null,{size:.98}),{glow:3.2});kit.print(x,high+1.42,z+1.99,long,1.02,768,lettering(word,'#3a3f45',null,{size:.98}))
  for(const y of [.98,1.72])kit.box(x,high+y,z+1.95,long+.3,.045,.04,frame);for(let k=-2;k<3;k++)fine.box(x+k*long/4,high+1.2,z+1.93,.035,1.1,.035,frame)
  for(const s of [-1,1])kit.box(x+s*(open/2+.12),high/2,z-1.1,.24,high,2.3,frame)
  kit.box(x,high-.06,z-1.2,open,.1,2.3,cream)
  for(const k of [-1.6,1.6]){kit.box(x+k,high-.13,z-1.1,1.3,.04,.3,P.tube);kit.light(x+k,high-.2,z-1.1,.7,1)}
  rooms.pane(x,high/2,front-.55,open,high,0,0,{seed:9+i,deep:18,level:1.5})
  for(const k of [-3.12,-1.6,0,1.6,3.12])kit.box(x+k,high/2,front-.48,.07,high,.1,alloy)
  for(const y of [.1,2.32,high-.05])kit.box(x,y,front-.48,open,y===2.32?.2:.1,.12,alloy)
  // The doors have just let somebody in.
  for(const s of [-1,1]){
   kit.pane(x+s*1.42,1.2,front-.4,1.34,2.14,.12);for(const k of [-.68,.68])kit.box(x+s*1.42+k,1.2,front-.4,.05,2.2,.05,alloy)
   fine.print(x+s*1.42,1.5,front-.385,.62,.2,256,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#fff';c.font='bold 52px Arial';c.textAlign='center';c.fillText('7 – 21',W/2,58)},{glow:.5})
  }
  kit.box(x,.045,z-.9,open-.3,.05,2.6,P.rubber);for(let k=0;k<11;k++)fine.box(x,.075,z-2.05+k*.23,open-.4,.012,.05,P.dull)
  kit.box(x,high+.62,z+1.05,open+1.6,.13,2.2,frame);kit.cap(x,high+.69,z+1.05,open+1.6,2.2,.24,{cell:.5});fine.icicles([x-open/2-.7,high+.55,z+2.12],[x+open/2+.7,high+.55,z+2.12],coarse?16:34,.5,x)
  for(const s of [-1,1])kit.bar([x+s*3.4,high+.68,z+2],[x+s*3.4,high+2.4,z+.05],.026,P.zinc)
  for(const s of [-1,1])for(const k of [2.7,3.7]){
   kit.cyl(x+s*k,.5,z+2.9,.085,1,P.steel,{n:14});kit.cyl(x+s*k,.82,z+2.9,.088,.09,P.reflex,{n:14});fine.cap(x+s*k,1,z+2.9,.17,.17,.07,{nx:3,nz:3,over:.01})
  }
  // Sliding door sensor, kick-plates and warning diamonds.
  const gate=kit.at(x,0,front-.32)
  gate.box(0,2.4,.03,.49,.13,.19,P.iron,{rx:.23,r:.02})
  gate.quad(0,2.39,.14,.12,.028,P.lamp)
  for(const s of [-1,1]){
   gate.box(s*1.42,.26,0,1.34,.26,.026,alloy,{r:0})
   for(let j=-2;j<=2;j++)gate.quad(s*1.42+j*.23,1.14,0,.114,.114,P.reflex,{rz:Math.PI/4})
  }
  const board=kit.at(x+(i?-1:1)*4.2,2.26,z)
  board.box(0,0,.074,1.38,1.96,.14,frame,{r:.034})
  board.print(0,.61,.151,1.24,.53,224,lettering(i?'TACK!':'VÄLKOMMEN','#112e56','#ffce21'),{glow:.55})
  board.print(0,-.04,.151,1.19,.4,224,lettering(i?'KÖR FÖRSIKTIGT':'ALLA DAGAR','#fffbe2','#194574'),{glow:.6})
  board.print(0,-.6,.151,1.19,.52,192,lettering(i?'P  →':'7 – 21','#fffbe2','#194574'),{glow:.6})
  // Waste bin, sand for the steps and a notice board.
  kit.at(x+(i?-1:1)*4.7,0,z+.75).loose({kind:'bin',mass:16,hold:.8,metal:1,round:.34,boxes:[[0,.5,0,.24,.47,.24]]},g=>{
   g.cyl(0,.46,0,.24,.86,P.iron,{n:16});g.cyl(0,.93,0,.26,.08,alloy,{n:16});g.cap(0,.96,0,.42,.42,.09,{nx:5,nz:5,over:.01})
  })
  kit.at(x+(i?1:-1)*4.9,0,z+.8).loose({kind:'sandbox',mass:85,hold:1.2,boxes:[[0,.42,0,.55,.4,.37]],middle:[0,.3,0]},s=>{
  s.box(0,.4,0,1.1,.7,.72,P.yellow,{r:.05});s.box(0,.79,.02,1.16,.1,.8,P.yellow,{r:.04,rx:.12});s.cap(0,.84,.02,1.08,.72,.14,{cell:.2});s.print(0,.44,.37,.7,.24,256,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#1c1c1c';c.font='900 76px Arial';c.textAlign='center';c.fillText('SAND',W/2,72,240)})
  })
 }
 // ── Pavement ──
 kit.box(29,.05,front+2.35,92.6,.2,4.7,tiles,{r:.02})
 for(let x=left+.6;x<right;x+=1.2)fine.box(x,.152,front+2.3,.012,.006,4.5,stone,{r:0})
 for(let x=left;x<right;x+=2)kit.box(x+1,.06,front+4.72,1.985,.24,.16,P.kerb,{r:.025})
 // Posters, benches and trolleys' rail along the glass.
 for(const [i,x] of [12.6,14,15.4,24,25.4,27].entries()){
  kit.box(x,2,front+.3,1.06,1.56,.05,frame)
  kit.print(x,2,front+.338,.99,1.49,320,offers[i%4],{glow:.41,rough:.32})
  fine.box(x,2.77,front+.348,1.09,.04,.06,alloy)
 }
 for(const x of [9.2,29.6,43.4]){
  kit.at(x,.15,front+1.7).loose({kind:'bench',mass:38,hold:.8,wood:1,boxes:[[0,.45,0,.9,.03,.2],[0,.74,-.24,.9,.16,.03],[-.78,.22,0,.03,.22,.2],[.78,.22,0,.03,.22,.2]]},b=>{
  for(const s of [-1,1]){b.box(s*.78,.22,0,.06,.44,.42,P.iron);b.box(s*.78,.62,-.2,.06,.42,.05,P.iron,{rx:-.16})}
  for(let k=0;k<4;k++)b.box(0,.45,-.17+k*.115,1.8,.035,.095,P.wood);for(let k=0;k<3;k++)b.box(0,.6+k*.13,-.22-k*.02,1.8,.1,.03,P.wood,{rx:-.16})
  b.cap(0,.47,0,1.74,.42,.1,{cell:.16,over:.02})
  })
 }
 for(const [a,b] of shopRails){
  const n=Math.round((b-a)/.55),part=i=>a+(b-a)*i/n
  for(let i=0;i<n;i++)kit.at(0,0,0).at(part(i+.5),0,front+4.1).pliant({id:'rail',soft:.4},g=>{const l=(b-a)/n/2;for(const y of [.5,1])g.bar([-l,y,0],[l,y,0],y>.8?.028:.02,P.zinc,8)})
  for(let x=a;x<=b+.01;x+=(b-a)/Math.round((b-a)/1.7))kit.at(x,0,front+4.1).pliant({id:'rail',soft:.4},g=>{g.cyl(0,.56,0,.026,.96,P.zinc,{n:8});g.fine().cyl(0,.17,0,.07,.02,P.zinc).cap(0,1.02,0,.09,.09,.05,{nx:2,nz:2,over:.01})})
 }
 // Spruces for sale, wrapped in nets and leaning on a rack.
 {
  const s=kit.at(49.5,.15,front+1.5);let k=5;const rand=()=>((k=(k*9301+49297)%233280)/233280)
  s.box(0,1.05,-.4,3.4,.07,.07,P.wood);for(const x of [-1.6,1.6])s.box(x,.55,-.4,.08,1.1,.08,P.wood)
  // The ones in nets lean on the rack. The rest are real trees, see scenery.js.
  const net=paint(0x1f3a26,.95,0,'cloth')
  for(let i=0;i<5;i++){const x=.35+i*.27,h=1.5+rand()*.5;s.cyl(x,h/2+.1,-.12+rand()*.08,.13+rand()*.03,h,net,{r2:.02,n:9,rx:-.2-rand()*.05,rz:.05*(rand()-.5)});s.cyl(x,.1,.05,.028,.2,P.wood,{n:6});s.cap(x,.98+.3*rand(),-.1,.16,.12,.05,{nx:3,nz:3,over:0})}
  s.print(0,1.45,-.33,1.5,.46,384,(c,w,h)=>{c.fillStyle='#1c4a2c';c.fillRect(0,0,w,h);c.strokeStyle='#e9dfc2';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#f6eed6';c.font='900 62px Arial';c.textAlign='center';c.fillText('JULGRANAR',w/2,78,w-40)},{glow:.3})
 }
 // Return station to the left and collection point to the right.
 for(const [x,pant,w] of [[-12.2,true,7.4],[70.5,false,5]]){
  const g=kit.at(x,.15,front+.62)
  g.box(0,1.4,0,w,2.8,1.1,frame);g.cap(0,2.8,0,w,1.2,.24)
  if(pant){
   g.print(0,2.34,.565,w-.12,.81,768,recycling,{glow:.8})
   for(let i=0;i<6;i++){
    const X=-3+i*1.2
    g.box(X,1.02,.57,1.12,1.73,.06,i%2?P.white:P.blue)
    g.cyl(X,1.35,.61,.215,.06,alloy,{rx:Math.PI/2,n:16})
    g.cyl(X,1.35,.647,.17,.025,P.black,{rx:Math.PI/2,n:16})
    g.box(X,.75,.61,.5,.3,.03,P.black)
    g.box(X,.81,.65,.38,.04,.05,P.zinc,{r:0})
    if(i===3)g.box(X,.74,.7,.16,.17,.008,P.white,{rx:-.52,r:0})
    g.quad(X+.32,1.37,.62,.094,.094,P.yellow)
    g.box(X+.32,1.62,.61,.18,.12,.02,paint(0x9fe8c0,.3,0,'light',{glow:1.1}))
   }
  }else{
   g.print(0,2.38,.565,w-.2,.69,512,lettering('PAKETBOX','#fefefe','#007fae'),{glow:.76})
   g.print(0,1.08,.57,4.82,1.76,768,postbox,{glow:.26})
   const scan=g.at(0,1.28,.6)
   scan.box(0,0,.045,.51,.84,.12,P.iron,{r:.032})
   scan.print(0,.155,.112,.44,.28,160,lettering('HÄMTA','#fff','#00578b'),{glow:1})
   scan.box(0,-.145,.15,.41,.13,.12,P.black,{rx:-.2,r:.014})
   scan.quad(0,-.143,.224,.28,.014,paint(0xf33724,.4,0,'light',{glow:2}))
   for(let i=0;i<5;i++)g.box(1.205*(i-2),1.08,.58,.035,1.76,.04,alloy)
  }
  fine.icicles([x-w/2,2.92,front+1.2],[x+w/2,2.92,front+1.2],coarse?10:22,.34,x+40);kit.light(x,2.6,front+1.9,.35,1)
 }
 // ── Sides ──
 for(const [x,y,z] of wallLamps.slice(0,7)){
  const s=x>0?1:-1,X=x-s*.42;kit.box(X-s*.32,y+.1,z,.3,.3,.42,frame);kit.box(X-s*.26,y-.07,z,.26,.03,.34,P.lamp);kit.light(x+s*.5,y,z,.8,1,true)
 }
 for(const z of [-88,-112,-141,-170]){
  const g=kit.at(right+.02,0,z,Math.PI/2);g.box(0,1.12,.05,1.1,2.24,.1,deep);g.box(.38,1.05,.13,.05,.16,.05,alloy);g.box(0,2.34,.3,1.5,.07,.62,frame);g.cap(0,2.38,.3,1.5,.62,.13,{cell:.3})
  g.box(0,.09,.5,1.6,.18,.95,stone);g.print(0,1.62,.106,.5,.22,192,(c,W,H)=>{c.fillStyle='#1a7d46';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='900 44px Arial';c.textAlign='center';c.fillText('UTRYMNING',W/2,58,W-24)})
 }
 for(let z=-190;z<-78;z+=14)for(const x of [left-.12,right+.12]){kit.cyl(x,4.1,z,.055,7.8,P.dull,{n:8});if(x>0)fine.icicles([x,7.8,z-.4],[x,7.8,z+.4],4,.4,z)}
 // East service wall. The numbers increase towards the loading area.
 const east=kit.at(right,0,-135,Math.PI/2)
 east.box(0,4,.09,118,.12,.15,frame,{r:0})
 for(const s of [-1,1]){
  const face=east.at(s*29,0,0)
  face.box(0,5.75,.13,14,1.54,.21,frame,{r:0})
  face.print(0,5.75,.245,13.8,1.39,640,lettering(s>0?'VARUMOTTAGNING  →':'←  KUNDENTRÉ','#fff6df','#173557'),{glow:.41})
  for(let i=-2;i<=2;i++){
   face.box(i*2.7,3.05,.06,2.33,1.06,.12,P.iron,{r:0})
   for(let j=0;j<4;j++)face.quad(i*2.7,2.72+j*.22,.14,2.32,.11,P.dull,{rx:.39})
  }
 }
 // ── Loading bays at the back ──
 for(const [i,x] of [8,20,32,44,56].entries()){
  const g=kit.at(x,0,back-.02,Math.PI)
  g.box(0,2.55,.02,3.6,4.1,.1,P.black);g.box(0,.55,.12,4.4,1.1,.3,stone)
  for(let k=0;k<8;k++)g.box(0,1.42+k*.36,.1,2.9,.34,.05,i%2?cream:P.white,{r:.012})
  for(const s of [-1,1]){g.box(s*1.72,2.72,.34,.56,3.5,.66,P.rubber,{r:.08});g.box(s*1.5,.72,.42,.24,.5,.2,P.rubber)
   g.at(s*2.5,0,1.5).pliant({id:'bollard'},g=>g.cyl(0,.55,0,.1,1.1,P.yellow,{n:12}).cyl(0,.8,0,.103,.12,P.black,{n:12}).cap(0,1.1,0,.2,.2,.07,{nx:3,nz:3,over:.01}))}
  g.box(0,4.62,.34,4,.62,.66,P.rubber,{r:.08});g.cap(0,4.93,.36,4,.7,.2,{cell:.4})
  g.box(0,1.16,.5,2.2,.1,.9,P.dull)
  g.print(0,5.5,.06,.95,.72,192,(c,W,H)=>{c.fillStyle='#f6c22c';c.fillRect(0,0,W,H);c.fillStyle='#16181c';c.font='900 118px Arial';c.textAlign='center';c.fillText(String(i+1),W/2,116)},{glow:.35})
  // Raised dock shelters have white centring lines and a recessed
  // inspection window. Keep the impact stops outside the door aperture.
  for(const s of [-1,1]){
   g.quad(s*1.71,2.65,.676,.093,2.48,P.reflex)
   g.quad(s*.77,2.86,.132,1.03,.32,frame)
   g.quad(s*.77,2.86,.136,.91,.235,i===1||i===4?P.warm:P.iron)
   g.quad(s*.77,2.86,.14,.043,.25,alloy)
  }
  g.box(0,.88,.29,2.17,.42,.09,frame,{r:0})
  for(let k=-4;k<=4;k++)g.quad(k*.224,.88,.34,.11,.44,P.yellow,{rz:-.4})
  g.box(-2.31,1.46,.085,.38,.61,.16,P.zinc,{r:0})
  g.quad(-2.31,1.55,.17,.29,.21,P.iron)
  g.cyl(-2.31,1.34,.185,.054,.047,P.red,{rx:Math.PI/2,n:7})
  // Traffic light for the drivers: green on two of the bays.
  const go=i===1||i===4;g.box(2.2,3.5,.12,.2,.46,.14,P.black);g.cyl(2.2,3.61,.2,.062,.03,paint(go?0x3a0a08:0xff2a18,.3,0,'light',{glow:go?0:4}),{rx:Math.PI/2,n:12});g.cyl(2.2,3.41,.2,.062,.03,paint(go?0x34ff74:0x0a2a14,.3,0,'light',{glow:go?3.4:0}),{rx:Math.PI/2,n:12})
 }
 for(const [x,y,z] of dockLamps){kit.box(x,y+.16,z+.7,.7,.12,.5,frame);kit.box(x,y+.09,z+.7,.6,.03,.36,P.lamp);kit.bar([x,y+.4,z+1.08],[x,y+.2,z+.8],.03,frame);kit.light(x,y,z,1.2,1,true)}
 fine.icicles([left,7.95,back-.2],[right,7.95,back-.2],coarse?40:110,.7,8)
 // The stair tower in brick and the plant that sorts waste.
 const T_=kit.at(-15.2,0,-197.1);T_.box(0,4.9,0,12.6,9.8,8,brick,{r:.02});T_.box(0,9.9,0,12.9,.3,8.3,frame);T_.cap(0,10.05,0,12.7,8.1,.4,{cell:.8});T_.box(2,1.15,-4.04,1.2,2.3,.1,deep)
 rooms.pane(-19.6,6.4,-201.16,2.2,1.3,Math.PI,3,{seed:4,deep:4,level:.8});rooms.pane(-13.6,6.4,-201.16,2.2,1.3,Math.PI,3,{seed:7,deep:4,level:.3})
 const crush=kit.at(-4.6,0,-198.6);crush.box(0,1.35,0,2.5,2.3,5.4,paint(0x1f6a4a,.5,.2));crush.box(0,2.2,1.6,2.2,1.5,1.8,P.iron);crush.cap(0,2.5,-.9,2.4,3.4,.3,{cell:.4});for(const s of [-1,1])for(const z of [-2,-.7,.7,2])crush.box(s*1.27,1.35,z,.08,2.3,.12,paint(0x174d37,.5,.2))
 for(const [x,z,n] of [[64.5,-197.2,7],[66.2,-197.4,4],[1.5,-197.3,9]]){
  const s=kit.at(x,0,z,.1)
  for(let i=0;i<n;i++)s.at(0,.15*i,0).loose({kind:'pallet',mass:18,hold:.5,wood:1,boxes:[[0,.07,0,.59,.06,.39]]},s=>{
   for(const k of [-.36,0,.36])s.box(0,.105,k,1.18,.022,.13,P.wood,{r:.004});for(const k of [-.5,0,.5])s.box(k,.055,0,.1,.075,.78,P.wood,{r:.004})
   if(i===n-1)s.cap(0,.17,0,1.16,.78,.13,{cell:.25})
  })
 }
 for(let i=0;i<5;i++)kit.at(60.2+i*.78-3*(i>3),0,-197.1+.12*(i%2),.03*i).loose({kind:'cage',mass:34,hold:.4,metal:1,grip:.2,boxes:[[0,.92,0,.35,.8,.39]],middle:[0,.6,0]},s=>{for(const a of [-.33,.33])for(const b of [-.37,.37])s.cyl(a,.92,b,.014,1.6,P.zinc,{n:6});for(let k=0;k<8;k++)for(const b of [-.37,.37])s.at(0,0,0).fine().box(0,.24+k*.2,b,.66,.012,.012,P.zinc,{r:0});s.box(0,.17,0,.7,.04,.78,P.zinc)})
 const dock=kit.at(32,6.99,back-.08,Math.PI)
 dock.box(0,0,.085,18.3,1.35,.17,frame,{r:0})
 dock.print(0,0,.18,18,1.17,768,lettering('VARUMOTTAGNING  ·  1 – 5','#ffe58c','#18263c',{wide:true}),{glow:.67})
 const waste=crush.at(0,1.4,-2.72,Math.PI)
 waste.print(0,.26,.02,1.96,.58,288,lettering('WELLPAPP','#fff','#13523c',{rim:.04}),{glow:.16})
 waste.box(0,-.24,.08,2.4,.12,.14,P.zinc,{r:0})
 for(const a of [-1,1])waste.box(a*.89,-.27,.14,.12,.51,.12,P.yellow,{r:0})
 const ladder=T_.at(-3.74,0,-4.06,Math.PI)
 for(const x of [-.39,.39])ladder.box(x,5.47,.3,.073,10.36,.06,P.zinc,{r:0})
 for(let i=0;i<31;i++)ladder.box(0,.54+i*.32,.3,.79,.055,.05,P.dull,{r:0})
 for(let i=0;i<4;i++)for(const a of [-1,1])ladder.box(a*.39,.84+i*2.92,.13,.065,.09,.34,alloy,{r:0})
 // ── The garden hall along the left side ──
 for(const [x,z,w,d,h] of [halls.annex,halls.annexFront]){
  const garden=kit.at(x-w-.05,h-.82,z,-Math.PI/2)
  garden.box(0,0,.086,10,1.075,.17,frame,{r:0})
  garden.print(0,0,.18,9.87,.95,512,lettering('TRÄDGÅRD','#f6efd5','#124a36',{wide:true,rim:.038}),{glow:.44})
  const pale=paint(0xd5d8d6,.5,.25,'cladding')
  wall(z-d,z+d,0,h,0,pale,{side:x-w,step:3});wall(x-w,x+w,0,h,z+d,pale);wall(x-w,x+w,0,h,z-d,pale,{flip:true})
  kit.box(x,h+.04,z,w*2+.4,.22,d*2+.4,cream);kit.cap(x,h+.15,z,w*2+.2,d*2+.2,.34,{cell:1.4});fine.icicles([x-w-.2,h-.06,z-d],[x-w-.2,h-.06,z+d],Math.round(d*(coarse?.9:2)),.5,z)
  for(let k=z-d+3;k<z+d-2;k+=5.2){rooms.pane(x-w-.02,1.9,k,3,2.1,-Math.PI/2,3,{seed:k,deep:7,level:k%3>1?.9:.25});kit.box(x-w-.05,2.98,k,.09,.08,3.1,frame);kit.box(x-w-.05,.84,k,.12,.06,3.1,frame);for(const s of [-1.5,0,1.5])kit.box(x-w-.05,1.9,k+s,.07,2.1,.06,frame);kit.cap(x-w-.12,.87,k,.16,3,.06,{nx:2,nz:8,over:.02})}
 }
}
