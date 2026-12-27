import {paint,paints as P,lettering} from './yardkit.js'

// Local interpretations of the shop signs. All artwork is drawn once on the
// yard's print sheet. Reuse the same painters for different sizes and faces.
const charcoal=paint(0x232933,.47,.44),bronze=paint(0xb2874e,.34,.64)
function word(c,name,x,y,width,font,ink){
 c.fillStyle=ink;c.font=font;c.textAlign='left';c.textBaseline='alphabetic'
 c.save();c.translate(x,y);c.scale(width/c.measureText(name).width,1);c.fillText(name,0,0);c.restore()
}
export function masters(c,W,H){
 c.scale(W/800,H/134)
 c.fillStyle='#fff9ef';c.fillRect(0,0,800,134)
 // The old brush-stroke m, also seen on the side of the delivery vans.
 c.fillStyle='#b4221e'
 c.fill(new Path2D('M26 25 Q39 34 31 79 C52 31 66 40 77 74 C116 22 119 43 139 71 Q151 95 179 98 C141 108 129 82 114 63 Q110 57 81 92 C66 113 69 44 49 75 L31 102 Q14 113 26 25Z'))
 word(c,'möbelmästarna',195,98,579,'bold 90px Arial, sans-serif','#231f22')
}
export function trend(c,W,H){
 c.scale(W/800,H/134)
 c.fillStyle='#153734';c.fillRect(0,0,800,134)
 c.lineWidth=2;c.strokeStyle='#d5bb84';c.strokeRect(7,7,786,120)
 word(c,'MÖBEL',48,101,318,'bold 89px Georgia, serif','#fff8e6')
 word(c,'TREND',429,101,322,'89px Georgia, serif','#eec88c')
 // Brass pendant with a lit bulb.
 c.fillStyle='#eec88c';c.fillRect(396,8,3,44)
 c.beginPath();c.arc(398,79,9,0,Math.PI*2);c.fill()
 c.beginPath();c.arc(398,76,23,Math.PI,2*Math.PI);c.fill()
}
export function travshop(c,W,H){
 c.scale(W/800,H/124)
 c.fillStyle='#172334';c.fillRect(0,0,800,124)
 c.strokeStyle='#e1bb7e';c.lineWidth=2;c.strokeRect(6,6,788,112)
 // Horse head and bridle in gilt against a dark enamel panel.
 c.fillStyle='#e1bb7e'
 c.fill(new Path2D('M22 104Q41 89 43 60Q48 35 73 32L79 17L85 32L96 21L94 40Q105 52 114 67L109 78L98 78L80 67Q64 72 77 104ZM78 45L90 47L85 51Z M96 66L104 57L107 61L100 69Z M36 104Q58 92 59 52Q63 91 45 104Z M75 60L98 70L96 73Z'),'evenodd')
 word(c,'MANTORPS',137,86,286,'bold 65px Georgia, serif','#f2d297')
 word(c,'TRAVSHOP',440,86,328,'bold 70px Georgia, serif','#fffbeb')
}
export function dealer(c,W,H){
 c.scale(W/1000,H/125)
 c.fillStyle='#f8fcff'
 c.save();c.translate(63,63);c.rotate(-.255)
 c.beginPath();c.arc(0,0,61,0,Math.PI*2);c.clip()
 c.fill(new Path2D('M-62 -62H62V-51H-38V62H-62Z M-5 -30H62V62H-5V18H34V-9H-5Z'))
 c.restore()
 // Wide geometric capitals. Cut by hand so the showroom has the same
 // lettering even on devices without the desktop fonts.
 const strokes={
  F:'M0 52V0H48 M0 22H37',I:'M0 0V52',K:'M0 0V52 M0 33L44 0 M22 17L49 52',
  R:'M0 52V0H37C56 0 56 24 37 24H0 M31 24L50 52',
  A:'M0 52L29 0L58 52 M10 35H48',T:'M0 0H50 M25 0V52',
  S:'M49 7C34 -3 2 -3 2 12C2 31 50 16 50 37C50 54 17 56 0 44',
  O:'M0 26A28 25 0 1 1 56 26A28 25 0 1 1 0 26Z',N:'M0 52V0L50 52V0',
  B:'M0 52V0H36C54 0 54 24 36 24H0H37C58 24 58 52 37 52Z',L:'M0 0V52H47'
 }
 c.strokeStyle=c.fillStyle;c.lineWidth=8.5;c.lineJoin='round';c.lineCap='square'
 const offsets=[158,223,252,322,391,460,525,594,664,748,851,927,948]
 for(const [i,key] of [...'FIKRATSSONBIL'].entries()){
  c.save();c.translate(offsets[i],34);c.stroke(new Path2D(strokes[key]));c.restore()
 }
}

// A folded case with a shadow gap against the wall, raised lip and snow cap.
function lightbox(face,y,w,h,draw,frame,glow){
 const s=face.at(0,y,0),fine=s.at(0,0,0).fine()
 s.box(0,0,.085,w-.26,h-.22,.17,P.black)
 s.box(0,0,.21,w+.12,h+.12,.19,frame,{r:.032})
 s.print(0,0,.314,w,h,896,draw,{glow,rough:.36})
 s.cap(0,h/2+.06,.21,w+.12,.22,.11,{cell:.54,nz:2,over:.02})
 for(const i of [-1,1])fine.box(0,i*(h/2+.028),.32,w+.08,.042,.044,frame)
}
export function furnitureFront(g,w,d,south){
 const face=g.at(w,0,0,Math.PI/2),span=d*1.7
 const frame=south?bronze:charcoal,art=south?trend:masters,glow=south?1.65:1.04
 lightbox(face,5.25,south?10.8:12.6,south?1.8:2.1,art,frame,glow)
 // A smaller return sign above the side windows, seen down Runvägen.
 lightbox(g.at(w-9,0,south?d:-d,south?0:Math.PI),5.36,9.6,1.6,art,frame,glow)
 face.box(0,3.34,.8,span,.14,1.6,charcoal)
 face.cap(0,3.41,.8,span,1.6,.22,{cell:.7})
 face.box(0,3.32,1.6,span,.14,.05,frame)
 const f=face.at(0,0,0).fine()
 for(const x of [-8.8,-4.4,0,4.4,8.8]){
  f.box(x,1.85,.055,.17,2.85,.13,frame)
  f.bar([x,2.61,.12],[x,3.28,1.45],.04,frame)
 }
 // Stagger the pendant lamps in the two shop windows.
 const display=face.at(south?-6.6:6.6,0,.26)
 for(let j=-1;j<=1;j++){
  const u=j*.82,h=1.94+(j+1)*.28
  display.box(u,(h+3.26)/2,0,.024,3.26-h,.024,charcoal,{r:0})
  display.cyl(u,h,0,.31,.327,south?bronze:P.red,{r2:.086,n:9})
  display.cyl(u,h-.165,0,.28,.036,P.warm,{n:9})
 }
 const banner=face.at(south?6.6:-6.6,0,.175)
 banner.print(0,1.97,0,3.52,1.26,320,lettering(south?'BELYSNING':'VINTERREA','#fff3cd',south?'#17342d':'#ab171b',{size:.62,rim:.029}),{glow:.55})
 for(const a of [-1,1])banner.box(a*1.52,2.95,0,.02,.69,.02,P.dull,{r:0})
 // The inner bay has a pair of glazed doors instead of a display sill.
 const entrance=south?2.2:-2.2
 const door=face.at(entrance,0,.1)
 door.box(0,.27,.03,2.62,.49,.11,frame)
 door.box(0,2.54,.06,2.74,.19,.16,frame)
 door.box(0,3.24,.76,1.64,.04,.16,P.lamp)
 for(const side of [-1,1]){
  door.box(side*1.28,1.27,.05,.1,2.54,.12,frame)
  const handle=door.at(side*.155,1.26,.12).fine()
  handle.cyl(0,0,.09,.024,.67,P.steel)
  for(const s of [-1,1])handle.box(0,s*.27,.04,.04,.04,.14,P.steel)
 }
 for(const x of [-6.6,-2.2,2.2,6.6]){
  if(x===entrance)continue
  f.box(x,.31,.11,3.8,.08,.23,P.zinc)
  f.cap(x,.35,.11,3.82,.22,.07,{nz:2,nx:7,over:.02})
 }
}
export function travFront(g,w,d){
 // The sign on the end wall is visible from the turn into Stålarpsvägen.
 lightbox(g.at(w,0,-6,Math.PI/2),4.21,11.1,1.72,travshop,bronze,1.35)
 lightbox(g.at(0,0,-d,Math.PI),3.12,9.25,1.433,travshop,bronze,1.35)
 const door=g.at(w,0,-24,Math.PI/2)
 door.box(0,1.21,.05,1.48,2.42,.12,P.white)
 door.box(0,1.13,.13,1.23,2.26,.08,charcoal)
 door.box(0,1.55,.18,.96,1.05,.03,paint(0xffda86,.32,.1,'light',{night:1.2}))
 door.box(0,2.55,.67,2.64,.18,1.4,charcoal)
 door.cap(0,2.64,.67,2.68,1.44,.2,{cell:.36})
 door.box(0,2.45,.99,.75,.035,.16,P.lamp)
 const entry=g.at(w,0,-18,Math.PI/2)
 entry.print(0,2.93,.117,6.32,.81,384,lettering('STALL  •  SPORT  •  FRITID','#e5c082','#142435'),{glow:.43})
 const shoe=door.at(0,3.36,.174)
 shoe.tube(Array.from({length:11},(_,i)=>{const a=(i-5)*.424;return [.46*Math.sin(a),-.46*Math.cos(a),0]}),.082,bronze,{step:1,n:6})
 for(const s of [-1,1])shoe.box(s*.392,.281,0,.24,.093,.173,bronze,{r:.017})
 const f=door.at(0,0,0).fine()
 for(const x of [-.9,.9])f.bar([x,1.84,.045],[x,2.51,1.06],.043,P.white)
 f.box(0,1.55,.204,.044,1.07,.04,charcoal)
 f.box(0,1.55,.204,.96,.04,.04,charcoal)
 f.box(.4,.96,.21,.23,.036,.08,bronze)
}
export const showroomMetal=paint(0x24272f,.42,.49,'cladding')
export function showroomFront(face,direction){
 // Both wings have seven bays. Only the far end of each run of glass
 // disappears under a sloping section of the dark rainscreen.
 face.box(0,5.58,.075,19.5,2.94,.15,showroomMetal)
 face.print(.04,5.53,.16,17.6,2.2,1024,dealer,{tone:0x202630})
 face.print(0,5.57,.246,17.6,2.2,1024,dealer,{glow:2.06,rough:.32})
 for(const y of [.23,3.98])face.box(0,y,.09,39.3,.14,.18,charcoal)
 for(let i=-7;i<=7;i++)face.box(i*2.8,2.1,.08,.09,3.79,.15,charcoal)
 const end=19.6*direction
 face.sheet([[[end,.15,.19],[end-3.1*direction,.15,.19]],[[end,4.08,.19],[end-.02*direction,4.08,.19]]],showroomMetal,{flip:direction>0})
 face.bar([end-3.1*direction,.15,.2],[end,4.08,.2],.062,P.steel)
 // Winter wheels with five-spoke rims in the display stand.
 const rack=face.at(-direction*9.68,0,.382)
 rack.box(0,.39,0,2.56,.155,.38,charcoal,{r:0})
 for(const u of [-.78,0,.78]){
  rack.cyl(u,.812,0,.361,.235,P.rubber,{rx:Math.PI/2,n:16})
  rack.cyl(u,.812,.126,.241,.021,P.steel,{rx:Math.PI/2,n:14})
  rack.cyl(u,.812,.142,.206,.014,P.iron,{rx:Math.PI/2,n:12})
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4
   rack.quad(u-.095*Math.sin(a),.812+.095*Math.cos(a),.158,.065,.247,P.zinc,{rz:a})
  }
 }
 rack.print(0,1.58,-.16,2.59,.48,256,lettering('VINTERHJUL','#fff','#174368'),{glow:.57})
 face.print(direction*6.86,2.82,.21,2.51,.64,256,lettering('PROVKÖR','#212732','#ffcb2b'),{glow:.53})
 // Paired showroom doors, brush seals and brushed steel pulls.
 const door=face.at(0,0,.14)
 for(const i of [-1,1]){
  door.box(i*1.35,1.39,.02,.09,2.35,.14,charcoal)
  const f=door.at(i*.18,1.21,.1).fine()
  f.cyl(0,0,.09,.024,1.07,P.steel)
  for(const s of [-1,1])f.box(0,s*.4,.04,.04,.037,.14,P.steel)
 }
 door.box(0,2.64,.32,3.3,.13,.69,charcoal)
 door.box(0,2.57,.49,2.14,.028,.08,P.tube)
 door.cap(0,2.71,.32,3.34,.7,.13,{cell:.42})
}
