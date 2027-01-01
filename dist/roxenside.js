import {paint,paints as P,lettering} from './yardkit.js'
import {gabledHall} from './roadside.js'
import {rise} from './site.js'
import {halls,locks,castle,city,by} from './roxen.js'

// What one knows Roxen by. Stjärnorp on its terrace above the north shore, where
// the main house has stood without a roof since the fire of 1789 between the two
// wings that were built up again. The flight of seven locks at Berg, where the
// canal climbs from the lake. The canal again at Norsholm in the east. And in
// the south, beyond the reeds, Linköping with the spire of the cathedral.
const {sin,cos,PI,abs,round,max,min}=Math
export function roxenside({kit,coarse,at}){
 let k=7717;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 const rubble=paint(0x8f8375,.93,0,'stone'),plaster=paint(0xa39583,.92,0,'render'),ochre=paint(0xd8bd82,.86,0,'render'),trim=paint(0xe9e6dc,.6),tile=paint(0x8c3b26,.8,0,'tiles'),slate=paint(0x30343a,.7,0,'tiles')
 const stone=paint(0x8b8780,.92,0,'stone'),lime=paint(0xb9b2a4,.9,0,'concrete'),wood=paint(0x3b2f26,.85,0,'wood'),plank=paint(0x8b7355,.82,0,'wood'),dark=paint(0x0c0d10,.9),copper=paint(0x5f8f7c,.6,.2,'steel'),gold=paint(0xd9a63c,.18,.9,'steel')
 // A pane with bars, lit from behind after dark.
 const pane=(c,W,H)=>{c.fillStyle='#efe9da';c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c78c46');g.addColorStop(.5,'#ffdc98');g.addColorStop(1,'#d99a50');c.fillStyle=g;for(let i=0;i<2;i++)for(let j=0;j<3;j++)c.fillRect(W*(.1+.42*i),H*(.06+.31*j),W*.37,H*.27)}

 // ── Stjärnorp ──
 {
  const [x,z,w,d,h]=halls.castle,y=rise(x,z),g=kit.at(x,y,z),floors=4,tall=h/floors
  // One wall of the ruin: piers, and the bits between the windows. Nothing is
  // left of the frames, and the sky shows through.
  const wall=(q,long,axes,door=-1)=>{
   const bay=long/axes,open=min(1.35,bay*.42)
   for(let i=0;i<=axes;i++){
    const end=i===0||i===axes,wide=end?(bay-open)/2:bay-open,u=-long/2+i*bay+(i===0?wide/2:i===axes?-wide/2:0),top=h-(end?0:1.5*rand()**2)
    q.box(u,top/2,0,wide,top,.95,i%3===1?plaster:rubble,{r:0});q.cap(u,top,0,wide,.95,.24,{nx:4,nz:3,over:.03})
   }
   for(let i=0;i<axes;i++)for(let f=0;f<floors;f++){
    const u=-long/2+(i+.5)*bay,sill=f*tall+(f?1:i===door?-.4:1.1),head=f*tall+3.05,next=f<floors-1?(f+1)*tall+1:h-.25-1.7*rand()
    if(sill>f*tall)q.box(u,(f?f*tall+.95:.5)-(f?0:0),0,open+.02,f?.1:1.1,.8,rubble,{r:0})
    if(next>head){q.box(u,(head+next)/2,0,open+.04,next-head,.9,(i+f)%2?rubble:plaster,{r:0});if(f===floors-1)q.cap(u,next,0,open,.9,.2,{nx:3,nz:3,over:.02})}
    if(f)q.cap(u,f*tall+1.02,0,open,.7,.12,{nx:3,nz:2})
   }
  }
  wall(g.at(0,0,d),w*2,7,3);wall(g.at(0,0,-d),w*2,7);for(const s of [-1,1])wall(g.at(s*w,0,0,PI/2),d*2-.9,3)
  // An inner wall, chimney breasts and the stair tower towards the park.
  wall(g.at(0,0,-.6),w*2-1.4,5);for(const s of [-1,1]){g.box(s*5.2,h*.5+.9,-.6,1.7,h+1.8,1.5,rubble,{r:0});g.cap(s*5.2,h+1.8,-.6,1.7,1.5,.3,{nx:4,nz:4})}
  g.cyl(-4.6,h*.52,-d-1.9,2.5,h*1.04,rubble,{n:coarse?12:20});g.cap(-4.6,h*1.04,-d-1.9,4.2,4.2,.5,{nx:7,nz:7});for(let f=0;f<4;f++)g.quad(-4.6,2+f*tall,-d-4.42,.6,1.3,dark,{ry:PI})
  // Snow has drifted in through where the roof was.
  g.cap(0,.1,0,w*2-1.6,d*2-1.6,.7,{nx:12,nz:8})
  // The wings, plastered in yellow under tiles. The eastern one is the chapel.
  for(const [name,e] of [['wingW',-1],['wingE',1]]){
   const [a,b,c,m,t]=halls[name],q=gabledHall(kit,coarse,[a,b,m,c,t],{wall:ochre,roof:tile,trim,rise:3.4,over:.45,y,ry:PI/2})
   for(const s of [-1,1])for(const u of [-1,1])q.box(s*(m+.01),t/2,u*(c+.01),.5,t,.5,trim,{r:0})
   for(const s of [-1,1])for(let i=0;i<5;i++)for(let f=0;f<2;f++){const u=-m+1.9+i*(2*m-3.8)/4,v=1.75+f*3;q.print(u,v,s*(c+.035),1.02,1.62,96,pane,{ry:s>0?0:PI,night:(i*3+f+e+s)%5<2?1.2:.06,tone:(i*3+f+e+s)%5<2?0xffffff:0x7d8a98});q.box(u,v-.88,s*(c+.08),1.2,.1,.18,trim,{r:0})}
   // Both gables have three windows on each floor and a round one in the attic.
   for(const s of [-1,1]){const end=q.at(s*m,0,0,s*PI/2),lit=i=>(i+e+s+7)%3===0
    for(const f of [0,1])for(const i of [-1,0,1]){
     const u=i*c*.56,v=1.75+f*3
     if(!f&&!i){end.box(0,1.15,.05,1.7,2.7,.12,trim,{r:0});end.box(0,1.1,.09,1.3,2.3,.1,wood,{r:0});end.print(0,2.02,.15,1.1,.42,64,pane,{night:1.2});for(let k=0;k<3;k++)end.box(0,-.1-.16*k,.55+.34*k,2.6+.5*k,.18,.5,lime,{r:0});end.cap(0,2.55,.18,1.9,.5,.12,{nx:4,nz:3});continue}
     end.box(u,v,.03,1.30,1.92,.09,trim,{r:0});end.print(u,v,.085,1.02,1.62,96,pane,{night:lit(i+2*f)?1.2:.06,tone:lit(i+2*f)?0xffffff:0x7d8a98});end.box(u,v-.93,.12,1.36,.1,.22,trim,{r:0});end.cap(u,v-.88,.12,1.3,.2,.07,{nx:4,nz:2,over:.02})
    }
    end.cyl(0,7.45,.05,.62,.12,trim,{rx:PI/2,n:16});end.cyl(0,7.45,.09,.48,.10,dark,{rx:PI/2,n:16});end.box(0,7.45,.16,.05,.96,.03,trim,{r:0});end.box(0,7.45,.16,.96,.05,.03,trim,{r:0})
    // A band between the floors and a moulding under the gable.
    end.box(0,3.12,.05,2*c+.1,.16,.10,trim,{r:0});end.box(0,t-.05,.09,2*c+.5,.24,.20,trim,{r:0});end.cap(0,t+.07,.14,2*c+.4,.26,.09,{nx:9,nz:2,over:.02})
   }
   for(const s of [-1,1]){q.box(0,.22,s*(c+.03),2*m+.2,.62,.12,stone,{r:0});q.box(s*(m+.03),.22,0,.12,.62,2*c+.2,stone,{r:0});q.box(0,3.12,s*(c+.03),2*m+.1,.16,.08,trim,{r:0})}
   if(e>0){q.box(-1,t+4.4,0,1.5,2.2,1.5,trim,{r:.02});for(const s of [0,1,2,3])q.at(-1,0,0,s*PI/2).quad(0,t+4.5,.76,.7,1.3,dark);q.cyl(-1,t+6.6,0,1.25,2.4,copper,{r2:.05,n:8});q.cyl(-1,t+8.3,0,.03,1.2,gold,{n:6});q.box(-1,t+8.6,0,.5,.05,.05,gold,{r:0})}
   kit.light(a-e*(c+1.4),y+2.4,b,.5,1)
  }
  // The terrace towards the lake, with steps down in the middle.
  const edge=d+27;for(const s of [-1,1]){g.box(s*15.5,.1,edge,23,1.5,.7,stone,{r:0});g.cap(s*15.5,.85,edge,23,.7,.22,{nx:16,nz:3});g.box(s*4.2,.55,edge,.9,2.4,.9,lime,{r:0});g.cap(s*4.2,1.75,edge,.9,.9,.3,{nx:4,nz:4})}
  for(let i=0;i<8;i++)g.box(0,-.05-.16*i,edge+.2+.34*i,7.4,.18,.42,lime,{r:0})
  // Floodlights at the foot of the front, and lanterns by the steps.
  for(const u of [-9,-3.2,3.2,9]){g.box(u,.35,d+5.2,.5,.34,.32,P.iron,{r:.02,rx:-.5});g.box(u,.45,d+5.02,.40,.05,.24,P.lamp,{r:0,rx:-.5});kit.light(x+u,y+1.6,z+d+3.4,1.5,0)}
  for(const s of [-1,1]){g.cyl(s*4.2,2.9,edge,.05,2.3,P.iron,{n:8});g.box(s*4.2,4.25,edge,.34,.46,.34,P.lamp,{r:.03});g.box(s*4.2,4.55,edge,.46,.10,.46,P.iron,{r:.02});g.cap(s*4.2,4.60,edge,.44,.44,.14,{nx:4,nz:4});kit.light(x+s*4.2,y+4.2,z+edge+.4,1.1,0)}
  g.at(6.6,0,edge+.3).loose({kind:'sign',mass:16,hold:1.6,wood:.6,boxes:[[0,.8,0,.06,.8,.06],[0,1.5,.05,.95,.3,.03]]},q=>{q.box(0,.8,0,.1,1.6,.1,plank);q.print(0,1.5,.08,1.9,.56,320,lettering('STJÄRNORPS SLOTTSRUIN','#f6f1df','#5b2f22',{size:.5}),{glow:.12})})
 }

 // ── A lock gate: two leaves of tarred timber with white beams on top ──
 const gate=(q,wide,drop,sill)=>{
  for(const s of [-1,1]){
   const leaf=q.at(0,sill,s*wide/4,0);leaf.box(0,(drop+1.7)/2,0,.34,drop+1.7,wide/2+.1,wood,{r:0});leaf.cap(0,drop+1.7,0,.34,wide/2,.1,{nx:2,nz:6,over:.02})
   for(const y of [.25,.62])for(const e of [-1,1])leaf.box(e*.2,(drop+1.7)*y,0,.08,.2,wide/2,P.iron,{r:0})
   leaf.box(0,drop+1.92,s*wide*.32,.36,.36,wide*1.02,trim,{r:0});leaf.cap(0,drop+2.08,s*wide*.32,.36,wide,.14,{nx:2,nz:9,over:.02})
  }
  q.box(0,sill+drop+.95,0,.7,.07,wide,plank,{r:0});for(const s of [-1,1])for(const e of [-1,1])q.bar([s*.34,sill+drop+.95,e*wide/2],[s*.34,sill+drop+1.95,e*wide/2],.025,P.white,4);for(const s of [-1,1])q.bar([s*.34,sill+drop+1.95,-wide/2],[s*.34,sill+drop+1.95,wide/2],.025,P.white,4)
  // Water that seeps through has frozen into curtains.
  q.at(0,0,0,PI/2).icicles([-wide/2+.3,sill+drop+.4,.26],[wide/2-.3,sill+drop+.4,.26],coarse?16:40,min(1.9,drop+.6),7);for(let i=0;i<5;i++)q.cyl(.3,sill+drop*.35,-wide*.36+i*wide*.18,.16+.12*rand(),drop*.7+.3,P.ice,{r2:.07,n:6})
 }
 const sluice=(x,z,turn,steps,long,climb,wide=7.2)=>{
  const g=kit.at(x,0,z,turn)
  for(let i=0;i<=steps;i++){
   const low=i?.1+climb*i:0
   if(i<steps){
    const top=.1+climb*(i+1)
    for(const s of [-1,1]){g.box(-(i+.5)*long,top/2-1.2,s*(wide/2+.85),long,top+4,1.7,i%2?stone:lime,{r:0});g.box(-(i+.5)*long,top+.86,s*(wide/2+.8),long+.04,.2,1.9,lime,{r:0});g.cap(-(i+.5)*long,top+.95,s*(wide/2+.8),long,1.8,.26,{nx:10,nz:4});for(const u of [.2,.8])g.cyl(-(i+u)*long,top+1.2,s*(wide/2+.5),.13,.55,P.iron,{n:7})}
    g.box(-(i+.5)*long,top-.9,0,long-.4,.3,wide,P.ice,{r:0});g.cap(-(i+.5)*long,top-.76,0,long-.8,wide-.3,.16,{nx:9,nz:6})
   }
   gate(g.at(-i*long,0,0),wide,i?climb*.7:climb,i?low-.2:-.3)
  }
 }
 {
  const {at:[x,z],steps,long,rise:climb}=locks;sluice(x,z,0,steps,long,climb)
  // The lock keeper's house beside the flight, and a lamp by each second gate.
  const u=x-long*2.6,v=z+17,y=rise(u,v),q=gabledHall(kit,coarse,[u,v,5.2,3.6,3],{wall:ochre,roof:tile,trim,rise:2.6,over:.4,y,ry:0})
  for(const s of [-1,1])for(const a of [-3.2,0,3.2])q.print(a,1.65,s*3.635,.95,1.25,96,pane,{ry:s>0?0:PI,night:a?1.1:.2});q.box(2,6.1,0,.6,1.4,.6,paint(0x8d3f2c,.85,0,'brick'),{r:.01})
  for(let i=0;i<steps;i+=2){const p=kit.at(x-i*long-1.4,.1+climb*(i+1),z-5.1);p.cyl(0,1.9,0,.05,2.2,P.iron,{n:6});p.cyl(0,3.1,0,.17,.32,P.warm,{r2:.12,n:6});p.cyl(0,3.34,0,.2,.12,P.iron,{r2:.03,n:6});kit.light(x-i*long-1.4,climb*(i+1)+3.1,z-5.1,.5,1)}
 }
 {
  // Norsholm, where the canal leaves the lake.
  const [x,z]=by(2907,-473,3);sluice(x+13,z,PI,1,13,1.1);const p=kit.at(x+2,rise(x,z),z-9);p.cyl(0,2.4,0,1.15,4.8,trim,{r2:.8,n:12});p.cyl(0,5.2,0,.9,.9,P.red,{n:12});p.cyl(0,5.95,0,1,.6,P.red,{r2:.1,n:12});p.cyl(0,5.15,0,.93,.42,P.warm,{n:12});kit.light(x+2,5.4,z-9,.9,1)
 }
 // ── The tower for those who watch birds, where Svartån runs out ──
 {
  const [x,z]=by(-2140,1250,5),g=kit.at(x,rise(x,z),z,.3),h=5.2
  for(const a of [-1,1])for(const b of [-1,1]){g.bar([a*1.9,0,b*1.9],[a*1.5,h+3,b*1.5],.1,wood,6);g.bar([a*1.85,.4,b*1.85],[-a*1.65,h-.6,b*1.6],.05,wood,4)}
  g.box(0,h,0,3.5,.14,3.5,plank,{r:0});g.cap(0,h+.07,0,3.4,3.4,.14,{nx:6,nz:6});for(const s of [-1,1])for(let j=0;j<4;j++){g.box(0,h+.3+j*.26,s*1.62,3.3,.16,.05,plank,{r:0});g.box(s*1.62,h+.3+j*.26,0,.05,.16,3.3,plank,{r:0})}
  g.box(0,h+3.05,0,4.2,.12,4.2,slate,{r:0});g.cap(0,h+3.1,0,4.2,4.2,.4,{nx:8,nz:8});for(let j=0;j<13;j++)g.box(2.1+j*.24,h-.2-j*.4,0,.3,.05,1,plank,{r:0})
 }

 // ── Linköping, on the plain beyond the bay ──
 {
  const rows=(lit,wall)=>(c,W,H)=>{c.fillStyle=wall;c.fillRect(0,0,W,H);let q=lit*97+3;for(let j=0;j<9;j++)for(let i=0;i<14;i++){q=(q*73+41)%997;c.fillStyle=q%10<4?(q%3?'#ffd48a':'#fff1cf'):'#39424e';c.fillRect(W*(.02+i*.0705),H*(.05+j*.106),W*.045,H*.062)}}
  const fronts=[rows(1,'#b9a88e'),rows(2,'#a4685a'),rows(3,'#c9c7bf'),rows(4,'#8d949c')],ground=rise(city.x,1360)-.5
  const [a,b]=city.church
  for(let i=0;i<(coarse?44:70);i++){
   const t=i*2.399963,r=70+470*Math.sqrt(rand()),x=a+1.55*r*cos(t),z=b+110+.8*r*sin(t);if(abs(x-a)<62&&z<b+70)continue
   const h=9+22*rand()**2.2*(r<330?1:.6),w=20+34*rand(),d=11+7*rand(),turn=(i%4)*PI/2+.12*(rand()-.5),g=kit.at(x,ground,z,turn),f=fronts[i%4]
   g.box(0,h/2,0,w,h,d,paint([0xb9a88e,0xa4685a,0xc9c7bf,0x8d949c][i%4],.85,0,'render'),{r:0});g.box(0,h+.25,0,w+.6,.5,d+.6,P.snow,{r:0})
   for(const s of [-1,1])g.print(0,h/2,s*(d/2+.06),w,h,256,f,{ry:s>0?0:PI,night:1.1})
  }
  // The cathedral, a hundred metres to the top of its spire.
  const g=kit.at(a,ground,b),wall=paint(0xa79f90,.9,0,'concrete'),glow=(c,W,H)=>{const r=W/2;c.clearRect(0,0,W,H);c.beginPath();c.moveTo(0,H);c.lineTo(0,r);c.arc(r,r,r,PI,0);c.lineTo(W,H);c.closePath();c.fillStyle='#ffcf86';c.fill();c.fillStyle='#4a3b26';for(const q of [.34,.62])c.fillRect(W*q,0,W*.05,H)}
  g.box(20,10,0,78,20,26,wall,{r:0});g.sheet([[[-19,20,-14],[59,20,-14]],[[-19,35,0],[59,35,0]],[[-19,20,14],[59,20,14]]],copper,{flat:true,flip:true});for(const s of [-1,1])g.sheet([[[s>0?59:-19,20,-13],[s>0?59:-19,20,0],[s>0?59:-19,20,13]],[[s>0?59:-19,20.1,-13],[s>0?59:-19,34.6,0],[s>0?59:-19,20.1,13]]],wall,{flat:true,flip:s>0})
  for(const s of [-1,1])for(let i=0;i<9;i++){g.print(-14+i*8.4,10.5,s*13.1,3,10,96,glow,{ry:s>0?0:PI,night:1.3});g.box(-18+i*8.4,9,s*13.6,1.5,18,1.4,wall,{r:0})}
  g.box(-28,28,0,17,56,17,wall,{r:0});for(let i=0;i<4;i++){const q=g.at(-28,0,0,i*PI/2);for(const s of [-1,1]){q.print(s*3.4,45,8.56,2.6,8,96,glow,{night:1.6});q.box(s*8,29,8.2,1.6,58,1.6,wall,{r:0})}q.box(0,37,8.6,17.6,.8,.7,lime,{r:0})}
  const ring=(r,y)=>Array.from({length:9},(_,i)=>{const t=(i+.5)/8*2*PI;return [-28+r*sin(t),y,r*cos(t)]});g.sheet([ring(11.4,56),ring(7.6,61),ring(4.2,76),ring(.25,103)],copper,{flat:true});g.cyl(-28,104.5,0,.18,4,gold,{n:6});for(const [q,w] of [[-28,18],[20,79]])g.cap(q,q<0?56:19.9,0,w,18,.3,{nx:4,nz:4})
  // The water tower and two chimneys further out.
  const w=kit.at(a+560,ground,b+150);w.cyl(0,17,0,3.6,34,lime,{n:14});w.cyl(0,37,0,9.5,8,lime,{r2:13,n:18});w.cyl(0,41.4,0,13,1,P.snow,{n:18});for(const s of [0,1]){const q=kit.at(a-610-s*26,ground,b+190);q.cyl(0,34,0,2.3,68,paint(0xb4b0aa,.8,0,'concrete'),{r2:1.6,n:10});q.cyl(0,60,0,1.95,6,P.red,{n:10});q.cyl(0,68.4,0,.6,.7,paint(0xff3020,.4,0,'light',{night:9}),{n:6})}
 }
}
