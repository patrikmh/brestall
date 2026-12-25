import {paint,paints as P,lettering} from './yardkit.js'
import {station,halls} from './site.js'
import {stationPanels,truckPanels} from './yardlight.js'

// The filling station at Hedvägen: a canopy over two islands, a second one for
// artics, the shop, the price sign and the pillar with air and water.
const {sin,cos,PI}=Math
export function fuelstation({kit,rooms,coarse,at}){
 const navy=paint(0x0b2f42,.38,.3),mint=paint(0x2fd0bd,.4,0,'light',{glow:1.9}),mintLit=paint(0x2fd0bd,.42,0),panel=paint(0xe8ecee,.5,.05),grey=paint(0x9aa4aa,.4,.45),amber=paint(0xf39a2a,.45)
 const logo=(c,W,H)=>{
  const k=H/220;c.fillStyle='#06283a';c.fillRect(0,0,W,H);c.save();c.scale(k,k);const w=W/k;c.translate(w/2-256,0);c.transform(1,0,-.093,1,7,0);c.fillStyle='#ffae35';for(let n=0;n<3;n++)c.fillRect(38+n*24,47,18,123)
  c.fillStyle='#fcfffa';c.font='900 134px Arial';c.fillText('NORD',121,158,270);c.fillStyle='#56efd6';c.fillText('24',398,158,108);c.restore()
 }
 const text=(word,ink,back,size=.8)=>lettering(word,ink,back,{size})
 const display=(c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c1f1b');g.addColorStop(1,'#123a30');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#9cf0c8';c.font='bold 74px monospace';c.textAlign='right';c.fillText('0,00',W-86,96);c.fillText('0,00',W-86,190);c.font='bold 30px Arial';c.textAlign='left';c.fillText('kr',W-74,96);c.fillText('liter',W-74,190);c.fillStyle='#5fae93';c.fillRect(18,216,W-36,3);c.font='24px Arial';c.fillText('Sätt in kort',22,252)}
 // ── Canopy. Local x is the long side, which runs along z on the map. ──
 const s=kit.at(station.x,0,station.z,PI/2),f=s.at(0,0,0).fine()
 const L=21.8,W=11,y0=4.55,H=.86
 s.box(0,y0+.03,0,L-.1,.06,W-.1,panel);s.box(0,y0+H-.05,0,L-.3,.08,W-.3,grey)
 for(let j=0;j<22;j++)f.box(j-10.5,y0-.004,0,.022,.012,W-.3,grey,{r:0})
 for(const k of [-1,1]){
  s.box(0,y0+H/2,k*(W/2-.05),L,H,.1,navy);s.box(k*(L/2-.05),y0+H/2,0,.1,H,W,navy)
  s.box(0,y0+.035,k*(W/2+.012),L+.06,.075,.03,mint);s.box(k*(L/2+.012),y0+.035,0,.03,.075,W+.06,mint)
  s.box(0,y0+H+.03,k*(W/2-.02),L+.06,.06,.2,grey);s.box(k*(L/2-.02),y0+H+.03,0,.2,.06,W+.06,grey)
  for(let i=-6;i<=6;i++)f.box(i*1.67,y0+H/2,k*(W/2+.004),.012,H-.02,.006,P.black,{r:0})
  s.print(5.8*k,y0+H/2+.03,k*(W/2+.012),4.4,.68,768,logo,{ry:k>0?0:PI,glow:1.5});s.print(-6*k,y0+H/2+.03,k*(W/2+.012),4.3,.32,512,text('AUTOMATSTATION','#a9ecf2',null,.92),{ry:k>0?0:PI,glow:1.4})
  s.print(k*(L/2+.012),y0+H/2+.03,0,4.3,.68,768,logo,{ry:k*PI/2,glow:1.5})
 }
 s.cap(0,y0+H+.04,0,L-.1,W-.1,.42,{cell:.62,over:.1});for(const k of [-1,1]){f.icicles([-L/2,y0-.02,k*(W/2+.03)],[L/2,y0-.02,k*(W/2+.03)],coarse?22:64,.45,k+5);f.icicles([k*(L/2+.03),y0-.02,-W/2],[k*(L/2+.03),y0-.02,W/2],coarse?10:30,.45,k+9)}
 for(const [x,y,z] of [...stationPanels,...truckPanels]){
  kit.box(x,y+.15,z,.56,.07,1.62,grey);kit.box(x,y+.105,z,.46,.025,1.5,P.tube,{r:0});for(let i=-1;i<2;i++)kit.box(x,y+.09,z+i*.5,.46,.012,.02,grey,{r:0});kit.light(x,y,z,.4,2)
 }
 // ── Islands ──
 function hose(g,x,z,s1){f0(g).tube([[x*.52,1.62,z*.2],[x*.6,1.5,z*.34],[x*.66,.9,z*.44],[x*.62,.36,z*.5],[x*.5,.2,z*.52],[x*.38,.34,z*.5],[x*.34,.86,z*.44]],.017,P.rubber,{n:7,step:3})}
 const f0=g=>g.at(0,0,0).fine()
 function pump(g,no,fuels){
  const q=f0(g)
  // A slim cabinet, a dark screen that leans back and holsters on both faces.
  g.box(0,.86,0,.98,1.72,.52,navy,{r:.05});g.box(0,.42,0,1.0,.72,.54,grey,{r:.04});g.box(0,1.86,0,1.12,.3,.62,navy,{r:.06});g.box(0,1.735,0,1.14,.035,.64,mint);g.cap(0,2.01,0,1.08,.58,.14,{cell:.2,over:.02})
  for(const k of [-1,1]){
   const a=g.at(0,0,0,k>0?0:PI),b=a.at(0,0,0).fine()
   a.box(0,1.27,.262,.84,.6,.03,P.black,{r:.012});a.print(-.1,1.32,.284,.56,.4,384,display,{glow:1.5})
   a.box(.31,1.4,.282,.15,.11,.02,amber);b.box(.31,1.4,.295,.11,.012,.004,P.black,{r:0});for(let i=0;i<12;i++)b.box(.262+i%3*.048,1.29-Math.floor(i/3)*.042,.286,.036,.03,.012,i===11?mintLit:grey,{r:.004})
   a.print(0,1.87,.313,.24,.22,96,text(String(no+(k>0?0:2)),'#ffffff',null,1.05),{glow:1.2})
   fuels.forEach(([label,hex],i)=>{
    const X=(i-(fuels.length-1)/2)*.29,m=paint(hex,.5,0,'plastic')
    a.box(X,.62,.275,.2,.5,.05,P.iron,{r:.02});b.print(X,.95,.272,.2,.1,128,text(label,'#ffffff','#0a2c3b',.8),{glow:.4})
    // The nozzle: grip, trigger guard, spout and a coloured sleeve.
    b.box(X,.72,.33,.045,.23,.055,m,{r:.018,rx:.2});b.box(X,.84,.35,.05,.05,.13,m,{r:.015});b.cyl(X,.55,.345,.013,.2,P.steel,{n:8,rx:.35});b.tube([[X,.8,.4],[X,.74,.43],[X,.65,.41],[X,.62,.36]],.006,P.black,{n:5})
    b.tube([[X,.88,.36],[X+.05,1.1,.42],[X+.075,1.3,.42],[X+.06,1.62,.36]],.012,P.rubber,{n:6,step:3})
   })
  }
  for(const k of [-1,1])hose(g,k,k,1)
 }
 for(const k of [-1,1]){
  const g=s.at(6.6*k,0,0),q=f0(g)
  g.box(0,.09,0,4.64,.22,1.28,P.kerb,{r:.06});g.box(0,.1,0,4.68,.09,1.32,amber,{r:.04});for(let i=0;i<9;i++)q.box(-2.08+i*.52,.1,.665,.26,.092,.004,P.black,{r:0}).box(-2.08+i*.52,.1,-.665,.26,.092,.004,P.black,{r:0})
  g.box(0,2.35,0,.56,4.4,.56,navy,{r:.05});g.box(0,3.7,0,.6,.1,.6,mint);g.box(0,.42,0,.6,.42,.6,P.concrete)
  for(const a of [-1,1]){
   pump(g.at(a*1.08,.2,0),(k>0?1:5)+(a>0?1:0),[['95','0x06874a'],['98','0xc9a41c'],['D','0x16181c']].map(([t,h])=>[t,+h]))
   g.cyl(a*2.12,.62,0,.085,1.1,P.yellow,{n:12});for(const y of [.55,.85])g.cyl(a*2.12,y,0,.088,.13,P.black,{n:12,caps:0});g.cap(a*2.12,1.17,0,.17,.17,.07,{nx:3,nz:3,over:.01})
  }
  // Fire extinguisher, paper towels and a bucket for the windscreen.
  q.box(0,1.12,.3,.3,.62,.04,P.white);q.cyl(0,1.08,.4,.075,.4,P.red,{n:14});q.cyl(0,1.3,.4,.05,.06,P.red,{r2:.02,n:12});q.box(.02,1.36,.4,.1,.02,.03,P.black);q.tube([[.02,1.34,.42],[.09,1.3,.44],[.1,1.1,.45],[.07,.95,.45]],.009,P.rubber,{n:5});q.print(0,1.56,.285,.3,.12,128,text('BRAND','#fff','#b01c14',.8))
  q.cyl(0,.5,-.42,.14,.28,P.black,{r2:.17,n:14});q.cyl(.03,.72,-.42,.012,.5,amber,{rz:-.2,n:6});q.box(.09,.98,-.42,.22,.035,.04,P.rubber,{rz:-.2});q.box(0,1.45,-.36,.28,.3,.16,P.steel,{r:.03});q.cyl(0,1.28,-.36,.055,.24,P.white,{rz:PI/2,n:12})
  g.tube([[.36,4.55,.36],[.36,4.2,.36],[.36,.5,.36],[.36,.3,.52]],.045,grey,{n:8});q.icicles([.33,.3,.55],[.4,.3,.55],4,.16,k+3)
 }
 // ── Diesel for artics ──
 const t=kit.at(station.truck[0],0,station.truck[1],PI/2)
 t.box(0,5.2,0,15,.6,5.4,navy,{r:.03});t.box(0,4.94,0,15.05,.07,5.45,mint);t.box(0,4.88,0,14.8,.05,5.2,panel);t.cap(0,5.5,0,14.8,5.2,.36,{cell:.62,over:.08});for(const k of [-1,1])t.at(0,0,0).fine().icicles([-7.4,4.9,k*2.74],[7.4,4.9,k*2.74],coarse?14:40,.4,k)
 for(const k of [-1,1]){t.print(k*3.2,5.2,k*2.712,2.7,.44,512,logo,{ry:k>0?0:PI,glow:1.4});t.print(-k*3.4,5.2,k*2.712,3,.36,512,text('LASTBIL · DIESEL','#a9ecf2',null,.86),{ry:k>0?0:PI,glow:1.4})
  const g=t.at(k*3.4,0,0);g.box(0,.09,0,2.7,.22,1.1,P.kerb,{r:.06});g.box(0,2.5,0,.4,4.8,.4,navy,{r:.04});pump(g.at(.75,.2,0),k>0?9:10,[['D',0x16181c],['AdB',0x2a62b8]]);for(const a of [-1.28,1.42]){g.cyl(a,.62,0,.085,1.1,P.yellow,{n:12});g.cyl(a,.8,0,.088,.14,P.black,{n:12,caps:0})}}
 // ── Shop ──
 {
  const [x,z,w,d,h]=halls.service,g=kit.at(x,0,z),q=f0(g)
  g.box(0,h/2,0,w*2,h,d*2,panel,{r:.03});g.box(0,.2,0,w*2+.06,.4,d*2+.06,P.concrete);g.box(0,h-.12,0,w*2+.7,.62,d*2+.7,navy,{r:.03});g.box(0,h-.4,0,w*2+.74,.06,d*2+.74,mint);g.cap(0,h+.19,0,w*2+.6,d*2+.6,.36,{cell:.6})
  rooms.pane(x-w-.02,1.75,z+1.6,8.6,2.5,-PI/2,0,{seed:21,deep:8,level:1.5});rooms.pane(x,1.75,z-d-.02,6.6,2.5,PI,0,{seed:33,deep:14,level:1.4})
  for(let i=0;i<=6;i++)g.box(-w-.05,1.75,1.6-4.3+i*8.6/6,.1,2.6,.07,P.iron);for(const y of [.47,3.02])g.box(-w-.05,y,1.6,.1,.08,8.7,P.iron);for(let i=0;i<=4;i++)g.box(-3.3+i*1.65,1.75,-d-.05,.07,2.6,.1,P.iron);for(const y of [.47,3.02])g.box(0,y,-d-.05,6.7,.08,.1,P.iron)
  g.print(-w-.37,h-.1,1.6,3.6,.46,768,logo,{ry:-PI/2,glow:1.5});g.print(0,h-.1,-d-.37,3.6,.46,768,logo,{ry:PI,glow:1.5});q.icicles([-w-.36,h-.44,-d],[-w-.36,h-.44,d],coarse?12:36,.36,3)
  g.box(-w-1,h-.52,4.9,.2,.06,.9,P.tube);kit.light(x-w-1,2.9,z+4.6,.5,2);kit.light(x,2.9,z-d-1,.5,2)
  for(const [u,v] of [[-w-.5,-5.4],[-w-.5,7]])g.at(u,0,v).loose({kind:'bin',mass:14,hold:.8,metal:1,round:.32,boxes:[[0,.42,0,.22,.4,.22]]},g=>{g.cyl(0,.42,0,.22,.8,P.iron,{n:14});g.cap(0,.82,0,.4,.4,.1,{nx:4,nz:4})})
  // Firewood sacks, gas bottles in a cage and washer fluid in a pyramid.
  for(let i=0;i<8;i++)g.at(-w-.42,.16+Math.floor(i/4)*.3,-6.9+(i%4)*.42).loose({kind:'sack',mass:13,hold:.4,grip:.6,bounce:.05,boxes:[[0,0,0,.25,.13,.18]]},g=>g.box(0,0,0,.52,.28,.38,paint(0x9a7a4a,.9,0,'cloth'),{r:.09}));for(let i=0;i<9;i++){const r=i<5?0:i<8?1:2,k=[0,5,8][r];g.at(-w-.38,.17+r*.3,-3.9+(i-k)*.26+r*.13).loose({kind:'bottle',mass:4,hold:.3,grip:.25,boxes:[[0,0,0,.09,.14,.09]]},g=>g.cyl(0,0,0,.1,.28,paint(0x2d6fd0,.3),{n:10}))}
  g.box(-w-.5,.8,8.6+.0,.8,1.5,1.3,paint(0x5a6268,.5,.5,'zinc'));for(let i=0;i<6;i++)q.box(-w-.92,.8,8.1+i*.2,.02,1.4,.02,P.zinc,{r:0});g.cap(-w-.5,1.55,8.6,.8,1.3,.16,{cell:.25})
 }
 // ── Price sign and service pillar ──
 {
  const [x,z]=station.totem,g=kit.at(x,0,z,-.62);g.box(0,.15,0,2.6,.3,1,P.kerb,{r:.05});g.box(0,3.1,0,2.1,5.9,.5,navy,{r:.05});g.cap(0,6.05,0,2.06,.48,.18,{cell:.3})
  for(const k of [-1,1]){
   for(const e of [-1,1])g.box(k*1.055,3.4,e*.225,.03,5.1,.045,mint);g.box(k*1.056,3.4,0,.02,5.1,.3,grey);const a=g.at(0,0,0,k>0?0:PI)
   a.print(0,5.48,.262,1.94,.8,768,logo,{glow:1.6})
   for(const [i,name,price] of [[0,'95','17,49'],[1,'D','18,29'],[2,'E85','14,79'],[3,'EL','4,95']])a.print(0,4.6-i*.72,.262,1.84,.62,512,(c,W,H)=>{c.fillStyle='#0a161d';c.fillRect(0,0,W,H);c.fillStyle=i?'#eef4f4':'#a2f0a4';c.font='bold 62px Arial';c.fillText(name,16,112,104);c.fillStyle='#ffb642';c.font='bold 124px monospace';c.textAlign='right';c.fillText(price,W-14,130,340)},{glow:2.2})
   a.print(0,1.55,.262,1.6,.3,384,text('ÖPPET 24 h','#f4f6da',null,.95),{glow:1.3})
  }
  kit.light(x,2.4,z,.12,2)
  kit.at(212,at(212,73)*.3,73,-PI/2).loose({kind:'pillar',mass:90,hold:3,metal:1,boxes:[[0,1,0,.47,1,.27]]},p=>{const q=f0(p);p.box(0,.95,0,.9,1.9,.5,panel,{r:.05});p.box(0,1.86,0,.98,.2,.58,navy,{r:.04});p.cap(0,1.96,0,.9,.5,.16,{cell:.2});p.print(0,1.52,.256,.8,.3,384,text('LUFT & VATTEN','#ffffff','#0b3a52',.62),{glow:.9});p.print(0,1.13,.256,.36,.2,192,text('2,4 bar','#9cf0c8','#0a1f1a',.62),{glow:1.3})
  for(const k of [-1,1])q.tube(Array.from({length:19},(_,i)=>[k*.3+.13*sin(i*.7),.78+.13*cos(i*.7),.29+i*.006]),.014,k>0?paint(0x1c5fb4,.6,0,'plastic'):P.rubber,{n:6,step:1})
  })
  kit.light(211,2,73,.3,2)
 }
}
