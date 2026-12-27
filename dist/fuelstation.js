import {paint,paints as P,lettering} from './yardkit.js'
import {station,halls} from './site.js'
import {stationPanels,truckPanels} from './yardlight.js'

// Preem, Hedvägen. Draw the lettering once for all canopy and shop lightboxes.
// Both sizes of the bear also use this outline, independent of installed fonts.
const {sin,cos,PI}=Math
// Face the bend on Hedvägen, so the prices are visible on approach.
export const priceSignYaw=-2.2
const green='#005d3e',orange='#ffa51b'
function wordmark(c){
 c.fillStyle=green
 c.fill(new Path2D('M0 1H6V5C13 -4 32 -1 32 16C32 33 14 37 7 28V44H0Z M7 16C7 30 25 30 25 16C25 2 7 2 7 16Z M36 1H42V6Q46 -1 55 0L54 7C46 6 43 11 43 17V31H36Z M122 1H128V5C132 -2 144 -2 148 5C155 -4 171 -1 171 12V31H164V14C164 2 150 4 150 14V31H143V14C143 2 129 4 129 14V31H122Z'),'evenodd')
 const e=new Path2D('M85 18H62C64 28 75 28 80 22L84 26C76 37 55 33 55 16C55 -5 87 -7 85 18Z M62 13H78C77 3 64 3 62 13Z')
 c.fill(e,'evenodd');c.translate(33,0);c.fill(e,'evenodd')
}
export function preem(c,W,H){
 c.fillStyle='#fffcf3';c.fillRect(0,0,W,H)
 c.translate(W*.085,H*.207);c.scale(W*.83/171,H*.68/44);wordmark(c)
}
export function bear(c,W,H){
 c.scale(W/256,H/256)
 c.fillStyle=orange;c.fillRect(0,0,256,256);c.fillStyle=green
 c.fill(new Path2D('M32 153L55 80C29 66 59 26 81 44Q119 25 169 41C187 25 216 46 195 69L229 158Q231 168 219 163L181 66Q180 61 188 60C199 49 181 40 175 51Q172 54 166 51Q116 34 80 56Q75 59 72 52C64 46 52 65 61 70Q71 70 67 79L45 151Q40 165 32 157Z M126 123C106 119 98 115 102 101C107 72 161 66 164 99C165 110 155 121 139 122L136 136Q149 138 169 129Q178 126 178 134C153 155 86 154 87 126Q88 115 93 122Q101 133 122 136Z M134 96C132 104 150 103 144 96Q139 90 134 96Z'),'evenodd')
 c.beginPath();c.ellipse(110,66,7,10,-.45,0,2*PI);c.fill()
 c.beginPath();c.ellipse(143,63,7,9,-.21,0,2*PI);c.fill()
 c.translate(42,181);wordmark(c)
}

// Shared across the two sides of the pylon. The prices are game scenery.
function price(label,value){
 return (c,W,H)=>{
  c.scale(W/480,H/120);c.fillStyle='#221e1a';c.fillRect(0,0,480,120)
  c.fillStyle='#ffe2a6';c.font='bold 62px Arial';c.textAlign='center';c.fillText(label,69,82,106)
  c.fillStyle='#765c40';c.fillRect(136,8,2,104)
  // Seven-segment displays with dim, unlit segments behind the digits.
  const bits=[63,6,91,79,102,109,125,7,127,111]
  const bar=new Path2D('M0 0L6 -6H34L40 0L34 6H6Z')
  for(let i=0;i<4;i++){
   const x=168+i*74+(i>1?17:0)
   ;[[0,15],[41,17,1],[41,62,1],[0,105],[-1,62,1],[-1,17,1],[0,60]].forEach(([u,v,r],j)=>{
    c.save();c.translate(x+u,v);if(r)c.rotate(PI/2)
    c.fillStyle=bits[value[i]]&(1<<j)?'#ffb632':'#463325';c.fill(bar);c.restore()
   })
  }
  c.fillStyle='#ffb632';c.fillRect(305,97,12,12)
 }
}
export const prices=[price('95','1749'),price('D','1829'),price('E85','1479'),price('98','1879')]
export function fuelstation({kit,rooms,coarse,at}){
 const fascia=paint(0xff9f14,.4,.04,'light',{glow:.78}),stripe=paint(0x00623e,.4,0,'light',{glow:.56})
 const enamel=paint(0xffa219,.35,.08),panel=paint(0xe8ecee,.5,.05),grey=paint(0x9aa4aa,.4,.45),amber=paint(0xf39a2a,.45)
 const text=(word,ink,back,size=.8)=>lettering(word,ink,back,{size})
 // White projecting sign cabinets, with an aluminium return and a snow lip.
 function cabinet(g,width){
  const h=width/3.2
  g.box(0,0,.075,width+.08,h+.08,.19,grey,{r:.034})
  g.box(0,0,.16,width+.025,h+.025,.07,panel,{r:.012})
  g.print(0,0,.204,width,h,512,preem,{glow:1.35,rough:.36})
  g.cap(0,h/2+.04,.07,width,.19,.095,{cell:.26,over:.02})
 }
 const display=(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c1f1b');g.addColorStop(1,'#123a30');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#9cf0c8';c.font='bold 74px monospace';c.textAlign='right';c.fillText('0,00',W-86,96);c.fillText('0,00',W-86,190);c.font='bold 30px Arial';c.textAlign='left';c.fillText('kr',W-74,96);c.fillText('liter',W-74,190);c.fillStyle='#5fae93';c.fillRect(18,216,W-36,3);c.font='24px Arial';c.fillText('Sätt in kort',22,252)}
 // Reuse two small safety decals on every island.
 const contact=(c,W,H)=>{
  c.fillStyle='#153837';c.fillRect(0,0,W,H)
  c.strokeStyle='#e7fff3';c.lineWidth=W*.063
  for(let n=0;n<4;n++){
   c.beginPath();c.arc(W*.21,H*.5,W*(.18+n*.139),-.69,.69);c.stroke()
  }
 }
 const warning=(c,w,h)=>{
  c.fillStyle='#fffbec';c.fillRect(0,0,w,h)
  c.strokeStyle='#1f2c32';c.lineWidth=w*.052
  c.beginPath();c.moveTo(.21*w,.61*h);c.lineTo(.77*w,.61*h)
  c.moveTo(.61*w,.5*h);c.bezierCurveTo(.8*w,.44*h,.46*w,.39*h,.64*w,.26*h);c.stroke()
  c.strokeStyle='#cf201b';c.lineWidth=w*.09
  c.beginPath();c.arc(w/2,h/2,.424*w,0,2*PI);c.stroke()
  c.beginPath();c.moveTo(.2*w,.2*h);c.lineTo(.8*w,.8*h);c.stroke()
 }
 // ── Canopy. Local x is the long side, which runs along z on the map. ──
 const s=kit.at(station.x,0,station.z,PI/2),f=s.at(0,0,0).fine()
 const L=21.8,W=11,y0=4.55,H=.86
 s.box(0,y0+.03,0,L-.1,.06,W-.1,panel);s.box(0,y0+H-.05,0,L-.3,.08,W-.3,grey)
 for(let j=0;j<22;j++)f.box(j-10.5,y0-.004,0,.022,.012,W-.3,grey,{r:0})
 for(const k of [-1,1]){
  s.box(0,y0+H/2,k*(W/2-.05),L,H,.1,fascia);s.box(k*(L/2-.05),y0+H/2,0,.1,H,W,fascia)
  s.box(0,y0+.19,k*(W/2+.012),L+.06,.15,.03,stripe);s.box(k*(L/2+.012),y0+.19,0,.03,.15,W+.06,stripe)
  s.box(0,y0+H+.03,k*(W/2-.02),L+.06,.06,.2,grey);s.box(k*(L/2-.02),y0+H+.03,0,.2,.06,W+.06,grey)
  for(let i=-6;i<=6;i++)f.box(i*1.67,y0+H/2,k*(W/2+.004),.012,H-.02,.006,P.black,{r:0})
  cabinet(s.at(k*8.46,y0+.95,k*W/2,k>0?0:PI),4.6)
  cabinet(s.at(k*L/2,y0+.95,-k*3.06,k*PI/2),4.6)
  s.print(-7.3*k,y0+.54,k*(W/2+.025),4.2,.39,512,text('Automat 24 h',green,null,1.04),{ry:k>0?0:PI,glow:.55})
 }
 s.cap(0,y0+H+.04,0,L-.1,W-.1,.42,{cell:.62,over:.1});for(const k of [-1,1]){f.icicles([-L/2,y0-.02,k*(W/2+.03)],[L/2,y0-.02,k*(W/2+.03)],coarse?22:64,.45,k+5);f.icicles([k*(L/2+.03),y0-.02,-W/2],[k*(L/2+.03),y0-.02,W/2],coarse?10:30,.45,k+9)}
 for(const [x,y,z] of [...stationPanels,...truckPanels]){
  kit.box(x,y+.15,z,.56,.07,1.62,grey);kit.box(x,y+.105,z,.46,.025,1.5,P.tube,{r:0});for(let i=-1;i<2;i++)kit.box(x,y+.09,z+i*.5,.46,.012,.02,grey,{r:0});kit.light(x,y,z,.4,2)
 }
 // ── Islands ──
 function hose(g,x,z){f0(g).tube([[x*.52,1.62,z*.2],[x*.6,1.5,z*.34],[x*.66,.9,z*.44],[x*.62,.36,z*.5],[x*.5,.2,z*.52],[x*.38,.34,z*.5],[x*.34,.86,z*.44]],.017,P.rubber,{n:7,step:3})}
 const f0=g=>g.at(0,0,0).fine()
 const pump=(g,no,fuels)=>g.pliant({id:'pump'},g=>{
  const q=f0(g)
  // A slim cabinet with card reader and holsters on both faces.
  g.box(0,.86,0,.98,1.72,.52,enamel,{r:.05});g.box(0,.42,0,1.0,.72,.54,enamel,{r:.04});g.box(0,1.86,0,1.12,.3,.62,fascia,{r:.06});g.box(0,1.735,0,1.14,.035,.64,stripe);g.cap(0,2.01,0,1.08,.58,.14,{cell:.2,over:.02})
  for(const k of [-1,1]){
   const a=g.at(0,0,0,k>0?0:PI),b=a.at(0,0,0).fine()
   a.box(0,1.27,.262,.84,.6,.03,P.black,{r:.012});a.print(-.1,1.32,.284,.56,.4,384,display,{glow:1.5})
   a.box(.31,1.4,.282,.15,.11,.02,amber);b.box(.31,1.4,.295,.11,.012,.004,P.black,{r:0});for(let i=0;i<12;i++)b.box(.262+i%3*.048,1.29-Math.floor(i/3)*.042,.286,.036,.03,.012,i===11?stripe:grey,{r:.004})
   a.print(-.13,1.87,.32,.72,.225,512,preem,{glow:.84})
   a.print(.36,1.87,.32,.23,.23,96,text(String(no+(k>0?0:2)),'#fff',green,1.02),{glow:.86})
   // Card pad, receipt slot and pump status strip.
   a.print(.314,1.535,.285,.106,.106,72,contact,{glow:.4})
   a.box(-.103,1.062,.297,.36,.069,.056,P.iron,{r:0})
   a.quad(-.103,1.066,.329,.28,.016,P.black)
   if(no===5&&k<0)a.box(-.103,1.017,.354,.17,.11,.004,P.white,{rx:-.52,r:0})
   a.box(0,1.656,.27,.68,.039,.037,stripe,{r:0})
   a.quad(-.298,1.658,.294,.056,.025,paint(0x74ff90,.5,0,'light',{glow:1.55}))
   a.box(0,.254,.306,.866,.068,.216,P.iron,{r:0})
   for(let j=0;j<10;j++)b.quad(j*.08-.36,.292,.348,.034,.1,P.zinc,{rx:-PI/2})
   b.box(0,.15,.273,.85,.042,.016,stripe,{r:0})
   fuels.forEach(([label,hex],i)=>{
    const X=(i-(fuels.length-1)/2)*.29,m=paint(hex,.5,0,'plastic')
    a.box(X,.62,.275,.2,.5,.05,P.iron,{r:.02});b.print(X,.91,.314,.2,.16,128,text(label,'#ffffff','#'+hex.toString(16).padStart(6,'0'),.86),{glow:.46})
    // The nozzle: grip, trigger guard, spout and a coloured sleeve.
    b.box(X,.72,.33,.045,.23,.055,m,{r:.018,rx:.2});b.box(X,.84,.35,.05,.05,.13,m,{r:.015});b.cyl(X,.55,.345,.013,.2,P.steel,{n:8,rx:.35});b.tube([[X,.8,.4],[X,.74,.43],[X,.65,.41],[X,.62,.36]],.006,P.black,{n:5})
    // Route the retracting hose round the holster, below the card reader.
    b.tube([[X,.49,.33],[X,.34,.4],[X+.065,.26,.4],[X+.114,.38,.36],[X+.114,.78,.28]],.014,P.rubber,{n:6,step:2})
   })
  }
  for(const k of [-1,1])hose(g,k,k)
 })
 for(const k of [-1,1]){
  const g=s.at(6.6*k,0,0),q=f0(g)
  g.box(0,.09,0,4.64,.22,1.28,P.kerb,{r:.06});g.box(0,.1,0,4.68,.09,1.32,amber,{r:.04});for(let i=0;i<9;i++)q.box(-2.08+i*.52,.1,.665,.26,.092,.004,P.black,{r:0}).box(-2.08+i*.52,.1,-.665,.26,.092,.004,P.black,{r:0})
  g.box(0,2.35,0,.56,4.4,.56,enamel,{r:.05});g.box(0,3.7,0,.6,.1,.6,stripe);g.box(0,.42,0,.6,.42,.6,P.concrete)
  for(const a of [-1,1]){
   const face=g.at(0,0,0,a<0?PI:0)
   const start=(k>0?1:5)+(a>0?0:2)
   face.box(0,3.98,.317,2.21,.66,.112,P.iron,{r:0})
   face.print(0,3.98,.38,2.13,.584,256,text('←  '+(a>0?start:start+1)+'    '+(a>0?start+1:start)+'  →','#fff',green,.86),{glow:1.16})
   for(const u of [-.87,.87])face.box(u,4.42,.317,.053,.26,.055,grey,{r:0})
   face.print(0,2.34,.29,.357,.357,128,warning,{glow:.27})
   const stop=face.at(0,1.928,.31)
   stop.box(0,0,0,.33,.32,.11,P.yellow,{r:.012})
   stop.print(0,.089,.061,.302,.093,128,text('NÖDSTOPP','#fff','#ba1116',.72))
   stop.cyl(0,-.042,.103,.071,.089,P.red,{n:8,rx:PI/2,r2:.046})
   g.print(0,2.95,a*.29,.52,.52,224,bear,{ry:a>0?0:PI,glow:.55})
   pump(g.at(a*1.08,.2,0),(k>0?1:5)+(a>0?1:0),[['D',0x181818],a>0?['E85',0x252599]:['98',0x007763],['95',0x06874a]])
   g.cyl(a*2.12,.62,0,.085,1.1,P.yellow,{n:12});for(const y of [.55,.85])g.cyl(a*2.12,y,0,.088,.13,P.black,{n:12,caps:0});g.cap(a*2.12,1.17,0,.17,.17,.07,{nx:3,nz:3,over:.01})
  }
  // Fire extinguisher, paper towels and a bucket for the windscreen.
  q.box(0,1.12,.3,.3,.62,.04,P.white);q.cyl(0,1.08,.4,.075,.4,P.red,{n:14});q.cyl(0,1.3,.4,.05,.06,P.red,{r2:.02,n:12});q.box(.02,1.36,.4,.1,.02,.03,P.black);q.tube([[.02,1.34,.42],[.09,1.3,.44],[.1,1.1,.45],[.07,.95,.45]],.009,P.rubber,{n:5});q.print(0,1.56,.285,.3,.12,128,text('BRAND','#fff','#b01c14',.8))
  q.cyl(0,.5,-.42,.14,.28,P.black,{r2:.17,n:14});q.cyl(.03,.72,-.42,.012,.5,amber,{rz:-.2,n:6});q.box(.09,.98,-.42,.22,.035,.04,P.rubber,{rz:-.2});q.box(0,1.45,-.36,.28,.3,.16,P.steel,{r:.03});q.cyl(0,1.28,-.36,.055,.24,P.white,{rz:PI/2,n:12})
  g.tube([[.36,4.55,.36],[.36,4.2,.36],[.36,.5,.36],[.36,.3,.52]],.045,grey,{n:8});q.icicles([.33,.3,.55],[.4,.3,.55],4,.16,k+3)
 }
 // ── Diesel for artics ──
 const t=kit.at(station.truck[0],0,station.truck[1],PI/2)
 t.box(0,5.2,0,15,.6,5.4,fascia,{r:.03});t.box(0,5.03,0,15.05,.1,5.45,stripe);t.box(0,4.88,0,14.8,.05,5.2,panel);t.cap(0,5.5,0,14.8,5.2,.36,{cell:.62,over:.08});for(const k of [-1,1])t.at(0,0,0).fine().icicles([-7.4,4.9,k*2.74],[7.4,4.9,k*2.74],coarse?14:40,.4,k)
 for(const k of [-1,1]){
  cabinet(t.at(k*5.68,5.55,k*2.7,k>0?0:PI),3.4)
  t.print(-k*3.4,5.28,k*2.723,4.4,.32,512,text('Diesel · AdBlue',green,null,1.03),{ry:k>0?0:PI,glow:.55})
  const g=t.at(k*3.4,0,0);g.box(0,.09,0,2.7,.22,1.1,P.kerb,{r:.06});g.box(0,2.5,0,.4,4.8,.4,enamel,{r:.04});pump(g.at(.75,.2,0),k>0?9:10,[['D',0x16181c],['AdBlue',0x2a62b8]]);for(const a of [-1.28,1.42]){g.cyl(a,.62,0,.085,1.1,P.yellow,{n:12});g.cyl(a,.8,0,.088,.14,P.black,{n:12,caps:0})}}
 // Tall truck clearance plates and a wheel-height band on each post.
 for(const a of [-1,1]){
  const face=t.at(a*7.51,5.25,0,a*PI/2)
  face.print(0,0,.012,4.58,.42,448,text('LASTBIL   ·   4,7 m','#fff',green,.83),{glow:.78})
  const side=t.at(a*3.4,0,0)
  side.box(0,2.84,0,.44,.74,.44,P.blue,{r:0})
  for(const s of [-1,1]){
   const tag=side.at(0,0,0,s<0?PI:0)
   tag.print(0,2.84,.225,.412,.67,96,text('D','#fff','#1b4495',.72),{glow:.59})
   for(const y of [.66,.97])tag.quad(0,y,.211,.385,.14,P.reflex)
  }
 }
 // ── Shop ──
 {
  const [x,z,w,d,h]=halls.service,g=kit.at(x,0,z),q=f0(g)
  g.box(0,h/2,0,w*2,h,d*2,panel,{r:.03});g.box(0,.2,0,w*2+.06,.4,d*2+.06,P.concrete);g.box(0,h-.12,0,w*2+.7,.62,d*2+.7,fascia,{r:.03});g.box(0,h-.4,0,w*2+.74,.06,d*2+.74,stripe);g.cap(0,h+.19,0,w*2+.6,d*2+.6,.36,{cell:.6})
  rooms.pane(x-w-.02,1.75,z+1.6,8.6,2.5,-PI/2,0,{seed:21,deep:8,level:1.5});rooms.pane(x,1.75,z-d-.02,6.6,2.5,PI,0,{seed:33,deep:14,level:1.4})
  for(let i=0;i<=6;i++)g.box(-w-.05,1.75,1.6-4.3+i*8.6/6,.1,2.6,.07,P.iron);for(const y of [.47,3.02])g.box(-w-.05,y,1.6,.1,.08,8.7,P.iron);for(let i=0;i<=4;i++)g.box(-3.3+i*1.65,1.75,-d-.05,.07,2.6,.1,P.iron);for(const y of [.47,3.02])g.box(0,y,-d-.05,6.7,.08,.1,P.iron)
  cabinet(g.at(-w-.35,h+.15,1.6,-PI/2),3.85)
  cabinet(g.at(0,h+.15,-d-.35,PI),3.85)
  q.icicles([-w-.36,h-.44,-d],[-w-.36,h-.44,d],coarse?12:36,.36,3)
  // Door and visibility bands on the glass. Keep the two panes behind intact.
  for(const [front,len] of [[g.at(-w-.11,0,1.6,-PI/2),8.6],[g.at(0,0,-d-.11,PI),6.6]]){
   front.box(0,1.1,0,len,.12,.014,enamel,{r:0})
   front.box(0,1.04,.002,len,.036,.016,stripe,{r:0})
  }
  const door=g.at(-w-.13,0,5.18,-PI/2)
  door.box(0,.24,.01,1.39,.48,.055,P.zinc)
  for(const a of [-1,1])door.box(.67*a,1.21,.015,.07,2.42,.09,grey)
  door.box(0,2.4,.015,1.4,.1,.09,grey)
  door.print(0,1.7,.044,.46,.46,224,bear,{glow:.55})
  door.box(.53,1.12,.1,.036,.45,.05,P.steel)
  for(const y of [.91,1.33])door.box(.53,y,.034,.036,.036,.1,P.steel)
  g.box(-w-1,h-.52,4.9,.2,.06,.9,P.tube);kit.light(x-w-1,2.9,z+4.6,.5,2);kit.light(x,2.9,z-d-1,.5,2)
  for(const [u,v] of [[-w-.5,-5.4],[-w-.5,7]])g.at(u,0,v).loose({kind:'bin',mass:14,hold:.8,metal:1,round:.32,boxes:[[0,.42,0,.22,.4,.22]]},g=>{g.cyl(0,.42,0,.22,.8,P.iron,{n:14});g.cap(0,.82,0,.4,.4,.1,{nx:4,nz:4})})
  // A row of cups under the lit bakery panel.
  const bakery=g.at(0,0,-d-.13,PI)
  bakery.box(0,2.61,0,5.74,.61,.094,P.iron,{r:0})
  bakery.print(0,2.61,.056,5.62,.535,512,text('KAFFE   •   NYBAKAT','#fff4d5',green,.82),{glow:.86})
  bakery.box(0,.67,.013,6.17,.071,.32,P.steel,{r:0})
  for(let i=0;i<5;i++){
   const u=(i-2)*.24
   bakery.cyl(u,.806,.059,.059,.21,stripe,{n:8,r2:.086})
   bakery.cyl(u,.92,.059,.094,.026,P.white,{n:8})
  }
  door.box(0,2.75,.48,1.78,.09,1.07,grey,{rx:.07,r:0})
  door.box(.94,1.26,.014,.194,.31,.16,P.iron,{r:0})
  door.quad(.94,1.2,.106,.085,.097,P.warm)
  const goods=g.at(-w-.055,0,0,-PI/2)
  for(const [u,label] of [[-6.46,'BJÖRKVED'],[-3.61,'SPOLARVÄTSKA']]){
   goods.box(u,1.37,.017,1.96,.52,.057,P.iron,{r:0})
   goods.print(u,1.37,.052,1.9,.45,224,text(label,green,'#ffd072',.67),{glow:.43})
  }
  // Firewood sacks, gas bottles in a cage and washer fluid in a pyramid.
  for(let i=0;i<8;i++)g.at(-w-.42,.16+Math.floor(i/4)*.3,-6.9+(i%4)*.42).loose({kind:'sack',mass:13,hold:.4,grip:.6,bounce:.05,boxes:[[0,0,0,.25,.13,.18]]},g=>g.box(0,0,0,.52,.28,.38,paint(0x9a7a4a,.9,0,'cloth'),{r:.09}));for(let i=0;i<9;i++){const r=i<5?0:i<8?1:2,k=[0,5,8][r];g.at(-w-.38,.17+r*.3,-3.9+(i-k)*.26+r*.13).loose({kind:'bottle',mass:4,hold:.3,grip:.25,boxes:[[0,0,0,.09,.14,.09]]},g=>g.cyl(0,0,0,.1,.28,paint(0x2d6fd0,.3),{n:10}))}
  const cage=g.at(-w-.964,0,8.6,-PI/2)
  cage.box(0,.83,0,1.33,.092,.057,P.zinc,{r:0})
  cage.print(0,1.24,.037,1.18,.32,192,text('GASOL','#fff','#b11f17',.82),{glow:.46})
  cage.box(0,.83,.052,.086,.14,.083,P.yellow)
  cage.print(0,.458,.024,.4,.4,128,warning)
  g.box(-w-.5,.8,8.6+.0,.8,1.5,1.3,paint(0x5a6268,.5,.5,'zinc'));for(let i=0;i<6;i++)q.box(-w-.92,.8,8.1+i*.2,.02,1.4,.02,P.zinc,{r:0});g.cap(-w-.5,1.55,8.6,.8,1.3,.16,{cell:.25})
 }
 // ── Price sign and service pillar ──
 {
  const [x,z]=station.totem;kit.at(x,0,z,priceSignYaw).pliant({id:'totem'},g=>{g.box(0,.15,0,2.6,.3,1,P.kerb,{r:.05});g.box(0,3.1,0,2.1,5.9,.5,fascia,{r:.05});g.cap(0,6.05,0,2.06,.48,.18,{cell:.3})
  for(const k of [-1,1]){
   g.box(k*1.055,3.2,0,.03,5.56,.36,grey,{r:.012})
   const a=g.at(0,0,0,k>0?0:PI)
   a.print(0,5.02,.263,1.96,1.96,448,bear,{glow:.78})
   a.print(0,3.89,.267,1.76,.25,320,text('Automat 24 h',green,null,.99),{glow:.53})
   for(const [i,draw] of prices.entries()){
    const y=3.36-i*.596
    a.box(0,y,.263,1.85,.49,.044,P.iron,{r:.014})
    a.print(0,y,.296,1.8,.45,416,draw,{glow:1.9,rough:.36})
   }
   a.box(0,1.1,.252,2,.07,.022,stripe)
   a.print(0,.74,.27,1.6,.3,320,text('preem.se',green,null,.95),{glow:.42})
  }
  })
  kit.light(x,2.4,z,.12,2)
  kit.at(212,at(212,73)*.3,73,-PI/2).loose({kind:'pillar',mass:90,hold:3,metal:1,boxes:[[0,1,0,.47,1,.27]]},p=>{const q=f0(p);p.box(0,.95,0,.9,1.9,.5,panel,{r:.05});p.box(0,1.86,0,.98,.2,.58,fascia,{r:.04});p.cap(0,1.96,0,.9,.5,.16,{cell:.2});p.print(0,1.52,.256,.8,.3,384,text('Luft & vatten','#ffffff',green,.68),{glow:.9});p.print(0,1.13,.256,.36,.2,192,text('2,4 bar','#9cf0c8','#0a1f1a',.62),{glow:1.3})
  for(const s of [-1,1]){
   p.cyl(s*.288,1.13,.274,.073,.047,P.iron,{rx:PI/2,n:9})
   p.quad(s*.288,1.13,.304,.091,.014,P.reflex)
   if(s>0)p.quad(s*.288,1.13,.305,.014,.091,P.reflex)
   p.box(s*.36,.16,.253,.083,.176,.03,P.reflex,{r:0})
  }
  p.box(0,1.315,.338,.72,.045,.214,grey,{rx:.16,r:0})
  p.print(0,.45,.27,.39,.39,224,bear,{glow:.4})
  for(const k of [-1,1])q.tube(Array.from({length:19},(_,i)=>[k*.3+.13*sin(i*.7),.78+.13*cos(i*.7),.29+i*.006]),.014,k>0?paint(0x1c5fb4,.6,0,'plastic'):P.rubber,{n:6,step:1})
  })
  kit.light(211,2,73,.3,2)
 }
}
