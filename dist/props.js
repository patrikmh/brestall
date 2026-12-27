import * as T from './three.module.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {skogen,atLake} from './bana.js'
import {makeMedallion} from './badges.js'
import {cityGross} from './retail.js'
import {sibylla,meal,freight,trolleySign,pennants} from './delivery.js'
import {lakePennants} from './lakeside.js'
import {masts,streetLamps,shelters,planters,hedges,flagpoles,trucks,halls,upon} from './site.js'

// What stands on the car park: lamps, trolley shelters, planters, flags,
// artics and the grill. at(x,z) gives the height of the snow.
const {sin,cos,PI,max,min,abs,floor}=Math
export function props({kit,rooms,scene,coarse,at,climate,seconds}){
 let k=8123;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 // On the lake a chequered plate takes the place of the parking sign.
 const parking=atLake?(c,w,h)=>{c.fillStyle='#f4f5f3';c.fillRect(0,0,w,h);c.fillStyle='#14171d';const q=w/6;for(let j=0;j<h/q;j++)for(let i=j%2;i<6;i+=2)c.fillRect(i*q,j*q,q,q)}:(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1a63ad');g.addColorStop(1,'#0d3f85');c.fillStyle='#eef2f2';c.fillRect(0,0,w,h);c.fillStyle=g;c.fillRect(9,9,w-18,h-18);c.font='900 268px Arial';c.fillStyle='#fbfdff';c.textAlign='center';c.fillText('P',w/2+3,h/2+96)}
 // ── High masts with four floodlights ──
 if(!skogen)masts.forEach(([x,z],i)=>kit.at(x,0,z).pliant({id:'mast'},m=>{
  const f=m.at(0,0,0).fine()
  m.cyl(0,.24,0,.46,.62,P.concrete,{r2:.4,n:18});m.cyl(0,.585,0,.25,.045,P.zinc,{n:16});m.cyl(0,8.2,0,.135,15.2,P.zinc,{r2:.07,n:12,caps:0})
  for(let b=0;b<8;b++){const a=b*PI/4;f.cyl(.205*sin(a),.63,.205*cos(a),.017,.1,P.zinc,{n:6});f.cyl(.205*sin(a),.62,.205*cos(a),.03,.028,P.zinc,{n:6})}
  f.box(0,1.12,.128,.13,.46,.03,P.zinc);f.cyl(0,1.3,.147,.013,.012,P.black,{rx:PI/2,n:8});f.cyl(.05,.98,.144,.008,.02,P.steel,{rx:PI/2,n:6})
  for(const y of [.72,.85])m.cyl(0,y,0,.155,.075,y<.8?P.black:P.yellow,{n:16,caps:0})
  m.cyl(0,2.05,0,.137,.2,P.reflex,{n:14,caps:0})
  for(const s of [-1,1]){
   m.box(0,3.02,s*.17,.62,.78,.03,P.dull,{r:.012})
   m.print(0,3.02,s*.187,.6,.76,256,parking,{ry:s<0?PI:0,glow:.16})
   m.cap(0,3.4,s*.165,.6,.07,.08,{nz:2,nx:8,over:.02});for(const y of [2.75,3.28])f.box(0,y,s*.09,.34,.035,.16,P.zinc)
  }
  if(!atLake){
   const code='ABC'[Math.floor(i/3)]+(i%3+1)
   const area=lettering(code,'#ffec80','#102e56',{size:.76,rim:.038})
   for(const a of [-1,1]){
    const face=m.at(0,4.24,.146*a,a<0?PI:0)
    face.box(0,0,.03,1.13,.97,.075,P.iron,{r:0})
    face.print(0,0,.075,1.05,.89,128,area,{glow:.6})
    face.quad(0,-.565,.06,.91,.072,P.reflex)
   }
   for(let j=0;j<4;j++)m.cyl(0,.15+.104*j,0,.458-.01*j,.052,j%2?P.black:P.yellow,{n:10,caps:0})
  }
  f.print(0,1.68,.137,.2,.13,128,(c,w,h)=>{c.fillStyle='#ffc93c';c.fillRect(0,0,w,h);c.fillStyle='#14171d';c.font='900 66px Arial';c.textAlign='center';c.fillText('P'+(i+1),w/2,64)})
  m.cyl(0,15.83,0,.1,.24,P.zinc,{n:12})
  for(let j=0;j<4;j++){
   const a=m.at(0,15.86,0,j*PI/2);a.box(0,0,.56,.08,.08,1.05,P.zinc)
   const h=a.at(0,-.02,1.06,0,.24);h.box(0,.03,0,.74,.17,.52,P.iron,{r:.03});for(let c=-3;c<=3;c++)h.box(c*.1,.13,0,.018,.09,.46,P.iron,{r:0})
   h.box(0,-.07,0,.68,.03,.46,P.lamp,{r:0});h.box(0,-.05,.25,.74,.08,.02,P.iron);h.cap(0,.17,0,.72,.5,.13,{cell:.2,over:.02})
  }
 }))
 // ── Street lamps ──
 const post=kit.prototype(p=>{
  p.cyl(0,.35,0,.14,.9,P.concrete,{n:12});p.cyl(0,4.2,0,.075,7.4,P.zinc,{r2:.05,n:10,caps:0});p.box(0,1.15,.07,.09,.32,.03,P.zinc)
  p.tube([[0,7.7,0],[0,8.05,.12],[0,8.16,.55],[0,8.17,1.15]],.034,P.zinc,{n:7})
  p.box(0,8.15,1.42,.27,.13,.66,P.dull,{r:.04});p.box(0,8.075,1.45,.21,.03,.5,P.lamp,{r:0});p.cap(0,8.2,1.42,.26,.62,.09,{nx:4,nz:7,over:.02})
 })
 kit.lampPosts=kit.repeat(post,streetLamps.map(([x,z,u,v])=>[x,upon(at,x,z,.3),z,Math.atan2(u,v)]))
 // Nobody has left a trolley in the woods.
 if(skogen)return {swap:[],post}
 // ── Trolleys ──
 const wire=paint(0xd3d9dd,.3,.55,'steel'),mark=paint(0x154d92,.4),grip=paint(0xffcd21,.42),seat=paint(0x164987,.5,0,'plastic')
 const plate=kit.ink(384,98,cityGross)
 const cart=kit.prototype(p=>{
  const W=t=>.205+.055*t,line=(a,b,r=.0026)=>p.bar(a,b,r,wire,3)
  // t runs from the nose to the handle, y from the floor to the rim.
  const pt=(s,t,h)=>[s*(W(t)+.012*h),.5+h*(.36+.07*t),-.4+t*.8+(1-t)*-.03*h]
  for(const s of [-1,1]){
   for(let i=0;i<=15;i++)line(pt(s,i/15,0),pt(s,i/15,1))
   for(let j=1;j<5;j++)line(pt(s,0,j/5),pt(s,1,j/5),.003)
   p.tube([pt(s,0,1),pt(s,.5,1),pt(s,1,1)],.007,wire,{n:5,step:1});p.tube([pt(s,0,0),pt(s,1,0)],.006,wire,{n:5,step:1})
   // Chassis tube, upright and the swept neck of the handle.
   p.tube([[s*.17,.2,-.43],[s*.21,.17,-.3],[s*.265,.17,.36],[s*.27,.24,.41],[s*.266,.55,.4],[s*.262,.93,.47],[s*.25,1.02,.55]],.0125,wire,{n:6,step:2})
   p.tube([[s*.21,.17,-.3],[s*.2,.3,-.33],[s*.2,.49,-.37]],.01,wire,{n:5,step:1});p.bar([s*.262,.5,.39],[s*.222,.5,-.05],.008,wire,5)
   for(const [z,r] of [[-.33,.06],[.33,.062]]){
    const X=s*(z<0?.205:.262);p.cyl(X,.155,z,.018,.05,P.zinc,{n:8});for(const q of [-.024,.024])p.box(X+q,.09,z+.018,.005,.12,.035,P.zinc,{r:0,rx:-.25})
    p.cyl(X,r,z+.035,r,.03,P.rubber,{rz:PI/2,n:14});p.cyl(X,r,z+.035,r*.55,.034,P.plastic,{rz:PI/2,n:10})
   }
  }
  for(let i=-4;i<=4;i++){const u=i/4.4;line([u*W(0),.5,-.4],[u*W(1),.5,.4]);line([u*W(0),.5,-.4],[u*(W(0)+.012),.86,-.43]);line([u*W(1),.5,.4],[u*(W(1)+.012),.93,.4])}
  for(let i=0;i<=5;i++){const t=i/5;line([-W(t),.5,-.4+t*.8],[W(t),.5,-.4+t*.8],.003)}
  for(let j=0;j<=5;j++){const h=j/5;p.bar(pt(-1,0,h),pt(1,0,h),j===5?.007:.003,wire,j===5?5:3);p.bar(pt(-1,1,h),pt(1,1,h),j===5?.007:.003,wire,j===5?5:3)}
  p.bar([-.2,.2,-.43],[.2,.2,-.43],.011,wire,6);for(let i=0;i<5;i++)p.bar([-.21+i*.105,.185,-.28],[-.25+i*.125,.185,.34],.004,wire,4)
  // Handle, coin lock, advert plate and folded child seat.
  p.cyl(0,1.025,.555,.0165,.5,grip,{rz:PI/2,n:10});for(const s of [-1,1])p.box(s*.252,1.02,.55,.045,.05,.06,P.yellow,{r:.012})
  p.box(.13,1.04,.555,.1,.075,.09,mark,{r:.014});p.box(.13,1.05,.602,.05,.012,.004,P.black,{r:0});for(let i=0;i<6;i++)p.box(.185+.008*i,1.0-.05*sin(i*.55),.55-i*.03,.012,.018,.02,P.zinc,{r:0})
  p.box(0,.83,-.442,.34,.1,.012,mark,{rx:-.06});p.box(0,.7,.36,.36,.3,.014,seat,{rx:.12});p.box(0,.93,.38,.37,.05,.02,mark)
  p.print(0,.83,-.451,.32,.082,384,cityGross,{ink:plate,ry:PI,rx:-.06})
  p.print(0,.71,.410,.29,.074,384,cityGross,{ink:plate,rx:.12})
 })
 // Trolleys that stand inside another one only show their handle and rim.
 const nested=kit.prototype(p=>{
  const W=t=>.205+.055*t,pt=(s,t,h)=>[s*(W(t)+.012*h),.5+h*(.36+.07*t),-.4+t*.8+(1-t)*-.03*h],line=(a,b,r=.0032)=>p.bar(a,b,r,wire,3)
  for(const s of [-1,1]){
   for(let i=0;i<=6;i++)line(pt(s,i/6,0),pt(s,i/6,1));for(const h of [.33,.66])line(pt(s,0,h),pt(s,1,h));p.bar(pt(s,0,1),pt(s,1,1),.007,wire,4);p.bar(pt(s,0,0),pt(s,1,0),.006,wire,4)
   for(const [a,b] of [[[s*.17,.2,-.43],[s*.265,.17,.36]],[[s*.265,.17,.36],[s*.266,.55,.4]],[[s*.266,.55,.4],[s*.25,1.02,.55]],[[s*.2,.17,-.33],[s*.2,.49,-.37]]])p.bar(a,b,.0125,wire,4)
   for(const z of [-.33,.33]){const X=s*(z<0?.205:.262);p.cyl(X,.061,z+.035,.061,.03,P.rubber,{rz:PI/2,n:8});p.box(X,.12,z+.018,.045,.07,.04,P.zinc,{r:0})}
  }
  for(let i=-3;i<=3;i++){const u=i/3.4;line([u*W(1),.5,.4],[u*(W(1)+.012),.93,.4])}p.bar(pt(-1,1,1),pt(1,1,1),.007,wire,4);p.bar(pt(-1,0,1),pt(1,0,1),.007,wire,4)
  p.cyl(0,1.025,.555,.0165,.5,grip,{rz:PI/2,n:7});for(const s of [-1,1])p.box(s*.252,1.02,.55,.045,.05,.06,P.yellow,{r:0});p.box(.13,1.04,.555,.1,.075,.09,mark,{r:0});p.box(0,.7,.36,.36,.3,.014,seat,{rx:.12,r:0});p.box(0,.93,.38,.37,.05,.02,mark,{r:0})
 })
 const far=kit.prototype(p=>{
  for(const s of [-1,1]){p.box(s*.24,.7,0,.012,.34,.78,wire,{r:0});p.box(s*.25,.2,0,.03,.05,.72,wire,{r:0});p.box(s*.262,.6,.42,.025,.84,.03,wire,{r:0});p.box(s*.23,.07,0,.03,.13,.7,P.rubber,{r:0})}
  p.box(0,.68,-.4,.44,.36,.012,wire,{r:0});p.box(0,.51,0,.46,.012,.78,wire,{r:0});p.box(0,1.02,.555,.52,.04,.04,grip,{r:0});p.box(0,.72,.37,.38,.3,.014,seat,{r:0})
 })
 const hats=kit.prototype(p=>{p.cap(0,.52,-.02,.4,.7,.13,{nx:6,nz:9,over:-.01});p.cap(0,1.04,.555,.46,.034,.05,{nx:9,nz:2,over:.012})})
 const pairs=[],loose=[],carts=[]
 const swap=[]
 function rows(x,z,list,snowy){
  const near=[[cart,list.filter(p=>p[7]!==1)],[nested,list.filter(p=>p[7]===1)]].filter(q=>q[1].length).map(([shape,some])=>{
   const mesh=kit.repeat(shape,some,{fine:true});some.forEach((p,i)=>{p.copies=[{mesh,i}]});return mesh
  }),rough=kit.repeat(far,list,{cast:false})
  rough.layers.set(0);list.forEach((p,i)=>{p.copies.push({mesh:rough,i});carts.push(p)})
  swap.push({x,z,near,rough});if(snowy.length)pairs.push(...snowy)
 }
 // ── Shelters for them ──
 const hood=paint(0x3c4651,.45,.3)
 shelters.forEach(([x,z],n)=>{
  // Each one is a kit of parts that comes apart when a car drives through it.
  const g=kit.at(x,0,z),group='shelter'+n,ridge=t=>2.36+.5*(1-t*t),span=(u,up=0,m=1)=>Array.from({length:13},(_,j)=>{const t=j/6-1;return [u,ridge(t)+up,1.54*t*m]})
  g.loose({kind:'roof',group,lamps:true,mass:230,grip:.5,slick:.05,bounce:.05,metal:1,boxes:[[0,2.52,0,2.78,.16,1.5]]},g=>{
   const f=g.at(0,0,0).fine()
   g.sheet([-2.78,-.93,.93,2.78].map(u=>span(u)),hood);g.sheet([-2.78,-.93,.93,2.78].map(u=>span(u,-.035)),paint(0xd8dcdc,.6),{flip:true})
   // Snow follows the vault, thickest just off the ridge on the lee side.
   const us=Array.from({length:coarse?12:22},(_,i)=>-2.84+5.68*i/(coarse?11:21)),bump=(u,t)=>.17+.05*sin(u*2.3+x)+.035*sin(u*5.1+t*4)+.05*t
   g.sheet(us.map((u,i)=>Array.from({length:15},(_,j)=>{const t=(j-1)/6-1,c=max(-1,min(1,t)),rim=j===0||j===14||i===0||i===us.length-1;return [u,ridge(c)+(rim?-.03:bump(u,c)*(1-.35*abs(c)**4)),1.57*c+(j===0?.0:0)]})),P.snow,{flip:false})
   for(const u of [-2.74,-1.37,0,1.37,2.74])g.tube(span(u,-.05),.032,P.zinc,{n:7,step:1})
   for(const s of [-1,1]){g.box(0,2.36,s*1.5,5.5,.12,.09,hood);f.icicles([-2.7,2.3,s*1.58],[2.7,2.3,s*1.58],coarse?9:26,.38,x+s*7)}
   g.box(0,2.6,1.56,4.1,.52,.1,P.iron)
   g.print(0,2.6,1.62,4,.45,1024,trolleySign,{glow:.65})
   // Rear-facing header stays with the vaulted roof when struck.
   const back=g.at(0,2.57,-1.56,PI)
   back.box(0,0,0,4.94,.44,.08,hood,{r:0})
   back.print(0,0,.047,4.79,.38,480,lettering('←  LÄMNA VAGNEN PÅ ANDRA SIDAN  →','#fff','#103971'),{glow:.48})
   for(const s of [-1,1]){
    const corners=g.at(s*2.39,2.58,1.53)
    corners.box(0,0,0,.57,.53,.095,mark,{r:0})
    for(const a of [-1,1])corners.quad(0,a*.095,.055,.29,.098,P.reflex,{rz:s*a*.72})
    g.box(s*2.23,2.294,1.54,.56,.05,.08,P.warm,{r:0})
   }
   g.cap(0,2.86,1.57,4.1,.13,.1,{nz:2,nx:20})
   for(const s of [-1,1]){g.box(s*1.21,2.62,.28,1.45,.06,.17,P.iron);g.box(s*1.21,2.58,.28,1.38,.03,.12,P.tube)}
  })
  for(const s of [-1,1]){
   g.loose({kind:'gable',group,mass:52,metal:1,boxes:[...[-1.42,1.42].map(b=>[s*2.62,1.2,b,.04,1.2,.04]),[s*2.62,1.2,0,.03,.1,1.4]]},g=>{
    const f=g.at(0,0,0).fine()
    for(const b of [-1.42,1.42]){g.box(s*2.62,1.2,b,.08,2.4,.08,P.zinc);g.box(s*2.62,.08,b,.2,.02,.2,P.zinc);f.cap(s*2.62,.1,b,.22,.22,.09,{nx:3,nz:3});g.box(s*2.62,1.0,b,.086,.2,.086,P.reflex)}
    g.box(s*2.62,.3,0,.05,.06,2.8,P.zinc);g.box(s*2.62,1.18,0,.05,.15,2.8,mark);g.box(s*2.62,1.28,0,.052,.035,2.8,P.yellow)
    // The impact brace ends on the frame, leaving the glass free.
    g.bar([s*2.62,.29,-1.39],[s*2.62,1.1,1.39],.034,P.zinc,5)
    const stop=g.at(s*2.62,0,1.48)
    stop.box(0,.44,0,.14,.67,.11,P.rubber,{r:.02})
    for(const y of [.36,.49])stop.quad(0,y,.06,.124,.068,P.yellow,{rz:-.28})
    if(s>0){
     stop.box(0,1.62,0,.39,.61,.143,mark,{r:.024})
     stop.print(0,1.73,.077,.32,.229,96,lettering('10 kr','#153464','#ffda4c'),{glow:.37})
     stop.box(0,1.52,.087,.27,.112,.054,P.zinc,{r:0})
     stop.quad(0,1.52,.12,.17,.029,P.black)
    }
    // A small enamel badge on the side rail, visible on the way out.
    const rail=g.at(s*2.664,1.2,0,s*PI/2)
    rail.box(0,0,0,1.48,.41,.05,mark);rail.print(0,0,.029,1.42,.362,384,cityGross,{ink:plate,glow:.18})
   })
   g.loose({kind:'glass',group,mass:20,boxes:[[s*2.6,1.42,0,.01,1.05,1.36]]},g=>{
    g.pane(s*2.6,1.42,0,2.72,2.1,.62,{ry:s*PI/2})
    for(let i=-5;i<=5;i++)g.quad(s*2.606,1.74,i*.24,.16,.066,P.white,{ry:s*PI/2})
   })
   kit.light(x+s*1.21,2.5,z+.28,.34,1)
  }
  for(let u=-2.1;u<2.2;u+=1.4)g.loose({kind:'glass',group,mass:14,boxes:[[u,1.35,-1.46,.68,.95,.01]]},g=>g.pane(u,1.35,-1.46,1.36,1.9,.7))
  g.loose({kind:'rack',group,mass:44,metal:1,boxes:[[0,.36,-1.4,2.65,.09,.06]]},g=>{
   g.box(0,.3,-1.46,5.3,.06,.05,P.zinc);g.box(0,.42,-1.3,5.2,.05,.06,P.zinc)
   for(let j=0;j<8;j++)g.bar([-2.5+j*.714,.4,-1.32],[-2.5+j*.714,.4,1.2],.016,P.zinc,6)
  })
  const list=[],white=[]
  for(let j=0;j<7;j++){const m=1+floor(rand()*5.6);if(j===4&&n%3===1)continue;for(let c=0;c<m;c++){const p=[x-2.142+j*.714,at(x-2.142+j*.714,z-.8+c*.31)*.7+.012,z-.78+c*.31,.024*(rand()-.5),1,0,0,c<m-1?1:0];p.group=group;list.push(p);if(c===m-1&&rand()<.6)white.push(p)}}
  if(n<3){const p=[x+3.6,at(x+3.6,z+2.2)*.55,z+2.2,-.5-n];list.push(p);white.push(p)}
  rows(x,z,list,white)
 })
 // A few have been left where the shopping ended.
 if(!atLake)for(const [x,z,a] of [[9.6,-70.8,1.2],[33.6,-71,.1],[66.4,-70.9,-1.1],[-12,-70.6,2.2],[71.3,-24.6,.9],[-58.6,13.4,2.6]])loose.push([x,z>-69?at(x,z)*.6:.155,z,a,1,z>-69?.06:0])
 if(loose.length){rows(0,-40,loose,loose.filter((_,i)=>i>2));swap.at(-1).wide=60}
 const snowy=pairs.length?kit.repeat(hats,pairs,{fine:true,cast:false}):null;pairs.forEach((p,i)=>p.copies.push({mesh:snowy,i}))
 // A trolley that is knocked loose leaves its row and gets a whole one of its
 // own, whatever it looked like among the others.
 for(const p of carts)kit.things.push({kind:'cart',x:p[0],y:p[1],z:p[2],yaw:p[3]??0,copies:p.copies,stand:p.group,mass:26,hold:.2,metal:1,grip:.4,round:.42,boxes:[[0,.68,0,.24,.19,.42],[0,.1,0,.26,.1,.36],[0,1.0,.52,.25,.03,.03]],middle:[0,.52,.02]})
 // ── Planters with bare trees ──
 planters.forEach(([x,z,w,d])=>{
  const g=kit.at(x,0,z)
  for(const s of [-1,1]){for(let j=-d;j<d-.1;j+=1)g.box(s*w,.12,j+.5,.2,.34,.985,P.kerb,{r:.03});for(let j=-w+.1;j<w-.2;j+=.85)g.box(j+.42,.12,s*d,.84,.34,.2,P.kerb,{r:.03})}
  g.cap(0,.16,0,w*2-.2,d*2-.2,.44,{cell:.36,over:.02})
  for(const s of [-1,1])for(const q of [-1,1])g.at(s*w,.05,q*d).loose({kind:'stick',mass:1.4,hold:.3,drag:.35,wood:1,boxes:[[0,.7,0,.028,.7,.028]]},g=>g.cyl(0,.7,0,.028,1.4,P.orange,{n:6}).cyl(0,1.25,0,.031,.16,P.reflex,{n:6}))
 })
 // ── Clipped hedge towards Runvägen ──
 const leaf=paint(0x4c5a38,.95,0,'leaf')
 for(const [x,a,b] of hedges){
  const n=Math.round((b-a)/(coarse?1.6:.8)),rowsOf=[],wob=(i,j)=>.07*sin(i*1.7+j*2.1)+.05*sin(i*3.9-j)
  for(let i=0;i<=n;i++){const z=a+(b-a)*i/n,q=i===0||i===n?.55:1;rowsOf.push([[-.62,-.05],[-.66,.4],[-.6,.85],[-.42,1.12],[0,1.18],[.42,1.12],[.6,.85],[.66,.4],[.62,-.05]].map(([u,y],j)=>[x+(u+wob(i,j)*Math.sign(u))*q,y*(.94+wob(i,5)*.6),z]))}
  kit.at(x,0,(a+b)/2).pliant({id:'hedge'},g=>{g.sheet(rowsOf.map(r=>r.map(([u,y,z])=>[u-x,y,z-(a+b)/2])),leaf,{flip:true});g.cap(0,1.02,0,1.16,b-a,.34,{nx:5,nz:n,over:.09})})
 }
 // ── The grill ──
 {
  const [x,z,w,d,h]=halls.kiosk,g=kit.at(x,0,z),f=g.at(0,0,0).fine(),wall=paint(0x8e4829,.65,0,'wood'),trim=paint(0xece7dc,.46,.12)
  const red=paint(0xcc091c,.36,.12),tube=paint(0xf41320,.4,0,'light',{night:2.1})
  // A continuous timber skirt and two red service portals.
  for(const side of [-1,1]){
   const a=g.at(0,0,side*(d+.035),side<0?PI:0)
   a.box(0,3.04,0,2*w+.2,.72,.14,red)
   for(const k of [-1,1])a.box(k*3.13,1.55,0,.84,3.1,.14,red)
   const b=g.at(side*(w+.025),0,0,side*PI/2)
   b.box(0,3.27,0,2*d,.21,.08,red)
   for(let j=0;j<4;j++)b.box(0,.48+j*.091,.012,2*d,.012,.08,P.iron,{r:0})
  }
  for(const side of [-1,1])g.box(-w-.068,1.62,1.6+side*3.54,.18,3.24,.21,red)
  g.box(-w-.068,2.91,1.6,.18,.58,7.17,red)
  g.box(0,h/2,0,w*2,h,d*2,wall,{r:.03});g.box(0,.2,0,w*2+.08,.4,d*2+.08,P.concrete);g.box(0,h+.12,0,w*2+.9,.26,d*2+.9,trim);g.cap(0,h+.25,0,w*2+.8,d*2+.8,.36,{cell:.6})
  f.icicles([-w-.45,h,d+.45],[w+.45,h,d+.45],coarse?10:26,.4,2);f.icicles([-w-.45,h,-d],[-w-.45,h,d],coarse?14:40,.4,5)
  // Windows towards the tables in the south and the car park in the west.
  rooms.pane(x,1.72,z+d+.03,5.4,1.7,0,1,{seed:1,deep:4,level:1.5});rooms.pane(x-w-.03,1.72,z+1.6,6.8,1.7,-PI/2,1,{seed:5,deep:4,level:1.5})
  for(const u of [-2.7,-.9,.9,2.7])g.box(u,1.72,d+.05,.08,1.8,.1,trim);g.box(0,.84,d+.2,5.6,.06,.42,trim);for(let u=-1.8;u<5.1;u+=1.7)g.box(-w-.05,1.72,u,.1,1.8,.08,trim);g.box(-w-.2,.84,1.6,.42,.06,7,trim)
  // Striped awnings sag under the snow.
  for(let i=0;i<10;i++)g.box(-2.7+i*.6,2.78,d+.66,.6,.03,1.2,i%2?P.white:red,{rx:.32,r:0});g.cap(0,2.82,d+.66,5.9,1.15,.15,{rx:.32,cell:.3})
  // Cut-out light boxes on the roof trusses, readable from each approach.
  const logo=kit.ink(592,262,sibylla)
  for(const a of [g.at(0,h+1.55,d-.4),g.at(-w+.4,h+1.55,1.6,-PI/2)]){
   for(const y of [-.42,.36])a.box(0,y,0,4,.064,.13,P.iron)
   for(const k of [-1,1]){
    a.box(k*1.21,-.58,0,.075,1.68,.12,P.iron)
    a.bar([k*1.21,-1.36,-.82],[k*1.21,.36,0],.035,P.iron)
    a.box(k*2.49,-.09,0,1.05,.14,.12,tube)
    a.cap(k*2.49,-.016,0,1.04,.12,.07,{nx:7,nz:2})
    a.print(0,0,k*.088,4.52,2,592,sibylla,{ink:logo,ry:k<0?PI:0,glow:1.55})
   }
  }
  // Lit menu cases flank the serving hatch and the parking-lot approach.
  for(const a of [g.at(-w-.09,1.7,-2.62,-PI/2),g.at(0,1.7,-d-.1,PI)]){
   a.box(0,0,0,1,1.42,.18,P.iron,{r:.034})
   a.print(0,0,.098,.92,1.32,160,meal,{glow:.95})
   a.cap(0,.71,0,1,.2,.08,{nx:6,nz:2})
  }
  g.box(-w-.64,2.68,-2.61,1.14,.08,1.34,red)
  g.cap(-w-.64,2.72,-2.61,1.14,1.34,.14,{cell:.23})
  g.box(-w-.66,2.63,-2.61,.14,.05,1.1,P.warm)
  // Back door and wall sign face the start grid, where the roof hides the trusses.
  const back=g.at(0,0,-d,PI)
  back.print(1.58,1.97,.086,1.92,.85,592,sibylla,{ink:logo,glow:1.28})
  back.box(-1.97,1.09,.053,1.15,2.17,.106,trim)
  back.box(-1.97,1.06,.12,1.01,2.09,.054,P.iron)
  back.box(-1.97,1.57,.156,.72,.74,.025,paint(0x303d49,.19,.3))
  back.box(-1.59,1.02,.185,.16,.03,.075,P.steel)
  back.box(-1.97,2.31,.32,1.48,.085,.67,red)
  back.cap(-1.97,2.35,.32,1.48,.67,.13,{cell:.21})
  back.box(-1.97,2.25,.39,.52,.06,.12,P.warm)
  g.cyl(1.2,h+.9,-2,.22,1.4,P.dull,{n:12});g.cyl(1.2,h+1.68,-2,.34,.1,P.dull,{n:12});g.cap(1.2,h+1.73,-2,.5,.5,.14,{nx:5,nz:5})
  for(let i=0;i<4;i++){
   g.at(-4.6+i*3.1,0,d+4.2+.6*(i%2),.12*i).loose({kind:'table',mass:46,hold:.8,wood:1,boxes:[[0,.76,0,.9,.03,.39],[0,.46,-.72,.9,.03,.14],[0,.46,.72,.9,.03,.14],[-.7,.4,0,.04,.38,.4],[.7,.4,0,.04,.38,.4]]},t=>{t.box(0,.76,0,1.8,.05,.78,P.wood);for(const s of [-1,1]){t.box(0,.46,s*.72,1.8,.045,.28,P.wood);t.box(s*.7,.4,0,.08,.75,.1,P.wood);t.box(s*.7,.4,0,.07,.06,1.5,P.wood);t.cap(0,.485,s*.72,1.76,.27,.13,{cell:.2,over:.02})}t.cap(0,.785,0,1.78,.76,.2,{cell:.2,over:.03})})
  }
  if(!atLake){
   // Coffee service and pickup hatch. Everything sits within the
   // counter footprint, including the lip of the cup tray.
   back.print(0,2.97,.111,5.22,.5,480,lettering('VARM KORV   •   NYBRYGGT KAFFE','#fff0d5','#b70719'),{glow:.92})
   const hatch=g.at(0,0,d+.1)
   hatch.box(0,2.38,.056,1.68,.29,.095,P.iron,{r:0})
   hatch.print(0,2.38,.113,1.56,.225,256,lettering('HÄMTA HÄR','#ffdf77','#561517'),{glow:1.04})
   hatch.box(0,1.85,.06,1.7,.063,.17,P.steel,{r:0})
   hatch.box(.48,1.99,.105,.43,.057,.05,P.iron,{r:0})
   hatch.box(-1.72,.91,.084,.48,.068,.266,red,{r:.017})
   for(const s of [-1,1]){
    const u=-1.72+s*.096
    hatch.cyl(u,1.038,.082,.062,.197,s<0?red:P.yellow,{n:8})
    hatch.cyl(u,1.164,.082,.04,.055,trim,{r2:.009,n:7})
    hatch.cyl(.16*s,.96,.095,.058,.176,trim,{r2:.079,n:8})
    hatch.cyl(.16*s,.96,.095,.071,.087,red,{r2:.077,n:8,caps:0})
    hatch.cyl(.16*s,1.054,.095,.087,.021,P.iron,{n:8})
    hatch.box(s*1.76,2.535,.32,1.3,.09,.26,P.iron,{r:0})
    hatch.box(s*1.76,2.48,.33,1.17,.028,.16,P.warm,{r:0})
   }
   const clock=g.at(-w-.121,1.91,-4.47,-PI/2)
   clock.box(0,0,0,1.72,.77,.17,P.iron,{r:.045})
   clock.print(0,0,.092,1.61,.64,256,lettering('ÖPPET','#ffde79','#751120',{size:.7,rim:.039}),{glow:1.54})
  }
  // Bulbs on a wire between two poles.
  for(const u of [-6.6,6.4])g.cyl(u,1.7,d+6.6,.045,3.4,P.wood,{n:7});g.tube([[-6.6,3.3,d+6.6],[-3,2.85,d+6.6],[0,2.72,d+6.6],[3,2.85,d+6.6],[6.4,3.3,d+6.6]],.008,P.black,{n:4,step:3})
  const bulb=paint(0xffc36b,.3,0,'light',{night:7});for(let i=1;i<18;i++){const u=-6.6+13*i/18,t=(u+.1)/6.5;f.cyl(u,2.66+.56*t*t,d+6.6,.035,.07,bulb,{n:7})}kit.light(x,2.6,z+d+6.5,.5,1)
 }
 // ── Artics ──
 const glass=paint(0x0a0d12,.08,.3,'steel')
 const emblem=kit.ink(128,128,(c,W,H)=>{c.scale(W/416,H/416);makeMedallion(c,416,416)})
 function wheel(g,x,z,r=.5,w=.3){g.cyl(x,r,z,r,w,P.rubber,{rz:PI/2,n:20});g.cyl(x,r,z,r*.58,w+.012,P.dull,{rz:PI/2,n:16});g.cyl(x,r,z,r*.24,w+.06,P.zinc,{rz:PI/2,n:10})}
 // A tractor of the kind that stands on every car park along the E4. Outlines
 // at rising heights are joined into a shell with round corners: height, half
 // width, front, corner radius and back.
 const outline=([y,w,f,r,b=0])=>{
  const side=[[-w,y,b],[-w,y,b+(f+r-b)*.55],[-w,y,f+r]];for(let i=1;i<4;i++){const a=i*PI/8;side.push([-w+r*(1-cos(a)),y,f+r-r*sin(a)])}
  return [...side,...[-1,-.5,0,.5,1].map(u=>[u*(w-r),y,f-.05*(1-u*u)]),...side.map(([x,h,z])=>[-x,h,z]).reverse()]
 }
 function cab(g,hex,i=0){
  const c=paint(hex,.24,.1),f=g.at(0,0,0).fine(),lamp=paint(0xf2f5f5,.1,.5),shade=paint(0x14171c,.3,.2),step=paint(0x24272c,.6,.1)
  const shell=(levels,from,to,m,out=0)=>g.sheet(levels.map(l=>outline([l[0],l[1]+out,l[2]-out,l[3],l[4]]).slice(from,to+1)),m,{flip:true})
  const low=[[.40,1.17,-2.33,.2,-1.66],[.48,1.22,-2.4,.24,-1.66],[.78,1.235,-2.43,.26,-1.66],[.98,1.235,-2.42,.26,-1.66]],body=[[.98,1.235,-2.40,.27],[1.12,1.245,-2.385,.28],[1.55,1.25,-2.37,.28],[1.9,1.245,-2.35,.28]]
  const glassy=[[1.9,1.245,-2.35,.28],[2.4,1.235,-2.24,.28],[2.88,1.22,-2.1,.29]],crown=[[2.88,1.22,-2.1,.29],[3.04,1.215,-2.05,.3],[3.4,1.18,-1.86,.34],[3.66,1.1,-1.55,.36],[3.82,.98,-1.12,.34],[3.88,.84,-.72,.3]]
  shell(low.slice(0,2),0,16,step);shell(low.slice(1),0,16,c);shell(body,0,16,c);shell(crown,0,16,c)
  g.sheet([outline(crown.at(-1)).slice(0,9),outline(crown.at(-1)).slice(8).reverse()],c)
  // Windscreen that runs round the corners, dark pillars and side windows.
  shell(glassy,0,3,c);shell(glassy,13,16,c);shell(glassy,3,13,shade);shell([[1.97,1.243,-2.334,.28],[2.4,1.235,-2.24,.28],[2.83,1.222,-2.116,.29]],4,12,glass,.008)
  for(const s of [-1,1]){
   g.sheet([[[s*1.254,1.93,-.86],[s*1.254,1.93,-1.97]],[[s*1.237,2.74,-.86],[s*1.237,2.74,-1.72]]],glass,{flip:s<0});g.sheet([[[s*1.251,1.87,-.8],[s*1.251,1.87,-2.06]],[[s*1.232,2.8,-.8],[s*1.232,2.8,-1.76]]],shade,{flip:s<0})
   for(const z of [-.74,-2.08])f.box(s*1.246,1.42,z,.012,.86,.014,P.black,{r:0});f.box(s*1.246,1.0,-1.41,.012,.014,1.34,P.black,{r:0});f.box(s*1.262,1.66,-.98,.03,.045,.2,P.black)
   // Steps up to the door and the arch over the wheel.
   g.box(s*1.0,.7,-1.63,.46,.58,.05,step,{r:0});for(const y of [.5,.8])g.box(s*1.2,y,-2.0,.1,.16,.46,P.black,{r:.02}).box(s*1.235,y-.07,-2.0,.06,.025,.42,P.zinc,{r:0})
   const arc=(r,x)=>Array.from({length:9},(_,j)=>{const a=(-.06+1.12*j/8)*PI;return [x,.5+r*sin(a),-1.0-r*cos(a)]});g.sheet([arc(.62,s*1.25),arc(.62,s*.82)],step,{flip:s>0});g.sheet([arc(.7,s*1.252),arc(.62,s*1.252)],step,{flip:s>0})
   // Mirrors on two arms, lamps in the bumper and an air deflector.
   g.box(s*1.47,2.42,-2.14,.16,.52,.2,P.black,{r:.05});g.box(s*1.47,2.02,-2.14,.16,.2,.2,P.black,{r:.05});g.bar([s*1.2,2.72,-2.0],[s*1.46,2.62,-2.13],.022,P.black);g.bar([s*1.24,1.98,-2.1],[s*1.46,2.0,-2.13],.02,P.black)
   g.box(s*.93,.84,-2.4,.44,.17,.1,shade,{ry:s*.2,r:.03});g.box(s*.86,.85,-2.445,.16,.12,.04,lamp,{ry:s*.1,r:.02});g.box(s*1.02,.845,-2.42,.13,.1,.04,lamp,{ry:s*.28,r:.02});f.cyl(s*.98,.6,-2.41,.055,.05,lamp,{rx:PI/2,n:12})
   g.sheet([[[s*1.23,1.1,0],[s*1.23,1.1,.55]],[[s*1.2,3.7,0],[s*1.2,3.55,.55]]],c,{flip:s>0});g.sheet([[[s*1.228,1.1,0],[s*1.228,1.1,.55]],[[s*1.198,3.7,0],[s*1.198,3.55,.55]]],shade,{flip:s<0})
   g.box(s*.98,3.1,-2.07,.12,.05,.05,paint(0xffa21c,.3,0,'light',{night:2}));f.bar([s*.1,1.93,-2.42],[s*.78,2.12,-2.35],.011,P.black,5)
  }
  // Grille with slats, a sun visor and, on some, a bar of extra lamps.
  g.box(0,1.36,-2.415,1.68,.72,.05,shade,{r:.03});for(let j=0;j<6;j++)g.box(0,1.09+j*.108,-2.446,1.58,.034,.03,i%3?P.dull:c,{r:.008});g.box(0,1.79,-2.42,1.5,.1,.04,c,{r:.02});g.bar([-.77,1.68,-2.47],[.77,1.05,-2.47],.024,P.steel,5)
  g.print(0,1.36,-2.498,.28,.28,128,makeMedallion,{ink:emblem,ry:PI})
  g.box(0,.62,-2.46,.54,.12,.012,P.white,{r:0});f.box(0,.62,-2.468,.36,.06,.004,P.black,{r:0});g.box(0,.44,-2.4,1.5,.1,.08,step)
  g.sheet([[-1.06,-.5,0,.5,1.06].map(u=>[u,2.99,-2.1-.04*(1-u*u)]),[-1.04,-.5,0,.5,1.04].map(u=>[u,2.82,-2.37-.05*(1-u*u)])],shade);g.sheet([[-1.06,-.5,0,.5,1.06].map(u=>[u,2.975,-2.1-.04*(1-u*u)]),[-1.04,-.5,0,.5,1.04].map(u=>[u,2.805,-2.37-.05*(1-u*u)])],shade,{flip:true})
  if(i%2===0){g.bar([-.86,3.52,-1.9],[.86,3.52,-1.9],.022,P.steel,7);for(const u of [-.66,-.22,.22,.66]){g.cyl(u,3.64,-1.93,.105,.09,P.black,{rx:PI/2,n:16});g.cyl(u,3.64,-1.978,.09,.012,lamp,{rx:PI/2,n:16})}}
  g.cap(0,3.89,-.42,1.76,.82,.2,{cell:.3});g.cap(0,3.0,-2.2,1.9,.24,.08,{nz:2,nx:12,rx:-.5})
  // Behind the cab: frame, tanks, fifth wheel, axle and mudguards.
  g.box(0,2.1,-.02,2.4,2.4,.05,shade,{r:0});g.box(0,.78,1.55,.86,.26,5.1,P.iron);g.box(0,.98,.5,2.2,.05,.9,P.dull);g.cyl(0,1.08,1.98,.44,.07,P.black,{n:18})
  wheel(g,-1.02,-1.0);wheel(g,1.02,-1.0)
  for(const s of [-1,1]){
   wheel(g,s*.92,2.1,.5,.56);const arc=(r,x)=>Array.from({length:8},(_,j)=>{const a=(.08+.84*j/7)*PI;return [x,.52+r*sin(a),2.1-r*cos(a)]});g.sheet([arc(.6,s*1.23),arc(.6,s*.64)],step,{flip:s>0});g.sheet([arc(.585,s*1.23),arc(.585,s*.64)],step,{flip:s<0});g.cap(s*.93,1.12,2.1,.5,.5,.09,{nx:4,nz:4,over:.01})
   g.box(s*1.0,.66,.72,.46,.52,1.5,s<0?P.steel:P.dull,{r:.12});for(const z of [.3,1.1])f.box(s*1.0,.66,z,.475,.535,.05,P.black,{r:.12});g.box(s*.9,.8,3.92,.4,.13,.06,paint(0x7a0d0a,.2,.1,'light',{night:.12}))
  }
 }
 function trailer(g,l,type,{box:hex,draw,aspect}){
  const px=type==='tank'?352:aspect>=5?704:draw===cityGross?384:576
  const ink=draw===cityGross?plate:kit.ink(px,Math.round(px/aspect),draw)
  const w=1.27,c=type==='tank'?P.steel:paint(hex,.4,.05),y0=1.18,h=type==='tank'?2.4:2.72,m=y0+h/2
  if(type==='tank'){g.cyl(0,2.2,0,1.12,l*2-.4,paint(0xb9bfc4,.2,.9,'steel'),{rx:PI/2,n:26});for(const z of [-l*.6,0,l*.6])g.cyl(0,2.2,z,1.135,.07,P.zinc,{rx:PI/2,n:26,caps:0});g.box(0,3.38,0,.6,.06,l*1.6,P.dull);g.cap(0,3.34,0,1.2,l*1.85,.2,{cell:.6});
   // The dairy mark wraps around the tank. Reuse strips of one atlas tile.
   const [u0,v0,u1,v1]=ink,r=1.126,delta=.15
   for(const s of [-1,1]){
    const a=g.at(0,2.2,l*.33,s*PI/2)
    for(let j=0;j<8;j++){
     const angle=(3.5-j)*delta,top=v0+(v1-v0)*j/8
     a.print(0,r*sin(angle),r*cos(angle),r*delta*8*aspect,2*r*Math.tan(delta/2),px,draw,
       {rx:-angle,ink:[u0,top,u1,top+(v1-v0)/8]})
    }
   }
   g.print(0,2.2,l-.19,1.56,1.56/aspect,px,draw,{ink})
  }
  else{
   g.box(0,m,0,w*2,h,l*2,c,{r:.035});for(const y of [y0+.05,y0+h-.05])for(const s of [-1,1])g.box(s*w,y,0,.05,.13,l*2,P.zinc)
   if(type==='curtain'){
    const tarp=paint(hex,.75,0,'cloth')
    for(let z=-l+.5;z<l-.2;z+=.62)for(const s of [-1,1]){
     g.box(s*(w+.012),m,z,.012,h-.3,.035,tarp,{r:0})
     g.box(s*(w+.018),y0+.23,z,.016,.42,.056,P.rubber,{r:0})
     g.box(s*(w+.032),y0+.27,z,.025,.11,.08,P.zinc,{r:0})
    }
   }
   else for(let z=-l+.62;z<l-.3;z+=1.24)for(const s of [-1,1])g.box(s*(w+.004),m,z,.012,h-.3,.03,c,{r:0})
   const size=min(l*1.51,1.72*aspect)
   for(const s of [-1,1])g.print(s*(w+.032),m+.1,0,size,size/aspect,px,draw,{ry:s*PI/2,ink})
   g.print(0,m+.72,l+.063,2.02,2.02/aspect,px,draw,{ink})
   if(type==='reefer'){g.box(0,m+.5,-l-.22,2,1.5,.44,P.white,{r:.05});for(let q=0;q<6;q++)g.box(0,m+.05+q*.17,-l-.45,1.6,.05,.02,P.iron)}
   for(const s of [-1,1]){g.box(s*.62,m,l+.03,1.16,h-.16,.05,c);for(const q of [.24,.92])g.bar([s*q,y0+.1,l+.08],[s*q,y0+h-.12,l+.08],.018,P.zinc);for(const y of [y0+.8,y0+.95])g.box(s*.5,y,l+.1,.3,.03,.03,P.dull)}
   g.cap(0,y0+h,0,w*2,l*2,.3,{cell:.6,over:.07})
  }
  // Contour tape, marker lamps, axles, side guards and rear lights.
  for(const s of [-1,1]){for(let z=-l+.3;z<l-.2;z+=.5)g.box(s*(w+.028),y0+.16,z,.006,.05,.4,P.reflex,{r:0});for(let z=-l+1;z<l;z+=2.4)g.box(s*(w+.03),y0-.02,z,.03,.05,.1,paint(0xff9a1e,.3,0,'light',{night:.8}))
   g.box(s*w,.72,-l*.18,.04,.34,l*.8,P.dull);g.box(s*.98,.78,l+.02,.42,.16,.06,paint(0x7a0d0a,.2,.1,'light',{night:.12}));for(let y=0;y<4;y++)g.box(s*(w-.04),y0+.5+y*.6,l+.062,.05,.42,.006,P.reflex,{r:0})}
  // Rear markers and the deep side box seen between the wheel sets.
  if(!atLake)for(const s of [-1,1]){
   const door=g.at(s*(w+.04),.73,-l*.18,s*PI/2)
   door.box(0,0,0,1.46,.51,.095,P.iron,{r:0})
   door.quad(0,0,.051,1.38,.44,P.zinc)
   for(const a of [-1,1])door.quad(a*.48,.094,.057,.13,.06,P.black)
   const v=g.at(s*.73,.77,l+.063)
   v.quad(s*.14,0,.002,.088,.12,P.yellow)
   v.quad(-s*.12,0,.002,.104,.12,P.reflex)
   g.quad(s*.74,.55,l+.02,.78,.077,P.reflex)
   for(let i=0;i<3;i++)g.quad(s*1.02,.37+i*.069,l-.23,.29,.034,P.iron)
  }
  g.box(0,.98,0,.9,.22,l*2-.6,P.iron);g.box(0,.55,l-.05,2.3,.14,.12,P.zinc)
  for(const z of l>5?[l-3.4,l-2.1,l-.9]:[l-1.2])for(const s of [-1,1])wheel(g,s*1.02,z,.5,.38)
  for(const s of [-1,1])g.box(s*.7,.5,-l+2.2,.12,1,.12,P.dull)
  for(const s of [-1,1])g.box(s*1.02,.5,l-.25,.4,.56,.012,P.rubber)
 }
 trucks.forEach(([x,z,l,,type],i)=>{
  const g=kit.at(x,upon(at,x,z,.4)-.02,z,.012*(i%3-1)),load=freight[i],hex=load.cab
  if(type==='rigid'){cab(g.at(0,0,-l+2.47),hex,i);trailer(g.at(0,0,1.25),l-1.3,'box',load);return}
  cab(g.at(0,0,-l+2.5),hex,i)
  if(type==='double'){trailer(g.at(0,0,-l+7.2),3.95,'curtain',load);g.box(0,.8,-l+11.8,.16,.12,2,P.iron);trailer(g.at(0,0,l-6.1),6,'curtain',load)}
  else trailer(g.at(0,0,1.25),l-1.25,type,load)
 })
 // ── Flags on their poles ──
 const white=paint(0xe9ebec,.3)
 const pole=kit.prototype(p=>{
  p.cyl(0,.18,0,.26,.5,P.concrete,{n:12});for(const s of [-1,1])p.box(s*.085,.72,0,.018,.62,.17,P.zinc);p.box(0,.44,0,.3,.025,.3,P.zinc);p.cyl(0,.92,0,.014,.24,P.zinc,{rz:PI/2,n:6})
  p.cyl(0,5.55,0,.052,10,white,{r2:.03,n:10,caps:0});p.cyl(0,10.6,0,.05,.09,P.zinc,{n:10});p.cyl(0,10.72,0,.058,.12,paint(0xd9a63c,.18,.9,'steel'),{r2:.03,n:12})
  p.bar([.042,1.3,.03],[.03,10.5,.02],.0045,P.white,4);p.box(.05,1.35,.03,.03,.17,.03,P.zinc);p.bar([0,10.28,0],[1.52,10.28,0],.015,P.zinc,6);p.cyl(0,6.15,0,.075,.05,P.zinc,{n:10})
 })
 kit.flagPosts=kit.repeat(pole,flagpoles.map(([x,z])=>[x,at(x,z)*.2,z,-.5]))
 const sheetArt=(atLake?lakePennants:pennants).map(draw=>kit.ink(192,512,draw))
 const cloth=new T.InstancedBufferGeometry,plane=new T.PlaneGeometry(1.46,3.7,coarse?8:14,coarse?12:26)
 cloth.index=plane.index;cloth.setAttribute('position',plane.attributes.position);cloth.setAttribute('uv',plane.attributes.uv);cloth.instanceCount=flagpoles.length
 cloth.setAttribute('spot',new T.InstancedBufferAttribute(new Float32Array(flagpoles.flatMap(([x,z],i)=>[x,at(x,z)*.2,z,i*1.7])),4))
 // How far each pole leans, along x and z.
 cloth.setAttribute('lean',new T.InstancedBufferAttribute(new Float32Array(flagpoles.length*2),2))
 cloth.setAttribute('art',new T.InstancedBufferAttribute(new Float32Array(flagpoles.flatMap((_,i)=>sheetArt[i%2])),4))
 return {cloth,swap,cart,far,post}
}
