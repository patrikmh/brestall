import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {furnitureFront,travFront,showroomFront,showroomMetal} from './neighbours.js'
import {halls,limit,lines,heaps,polygon,guards} from './site.js'
import {skogen,folkrace} from './bana.js'
import * as ulrika from './forestplan.js'
import {elk} from './outskirts.js'
import {guardRail,clods,clodTones,gabledHall} from './roadside.js'

// The roads and what lies along them: marker sticks, signs, rails, the bank
// with a barrier where the track ends, and the neighbours' buildings.
const {sin,cos,PI,min,max,abs,hypot,floor,atan2}=Math
// Shared locations and artwork for the two renderers.
export const trailShelter=[7.62,.24,309.55,1.2]
export function trailMap(c,W,H){
 c.fillStyle='#efe7cd';c.fillRect(0,0,W,H)
 c.lineJoin='round';c.lineCap='round'
 const X=z=>W*(.54+z/960),Y=x=>H*(.54-x/460)
 for(const {line,kind,name} of lines){
  c.beginPath()
  for(const [x,z] of line)c.lineTo(X(z),Y(x))
  const loop=name===ulrika.loop
  c.lineWidth=H*(loop?.022:kind==='trail'?.009:.015)
  c.strokeStyle=loop?'#a12d19':'#8c9c6e';c.stroke()
 }
 c.fillStyle='#243b30'
 for(const {name,at:[x,z]} of ulrika.zones){
  const u=X(z),v=Y(x)
  c.beginPath();c.arc(u,v,H*.02,0,2*PI);c.fill()
  c.font='bold '+H*.064+'px Arial';c.textAlign='center'
  c.fillText(name,u,v+H*(x>0?-.045:.08),W*.26)
 }
 c.textAlign='left';c.font='bold '+H*.10+'px Arial'
 c.fillText(ulrika.loop.toUpperCase(),W*.04,H*.15,W*.55)
}
export function bendMarkers(plan){
 if(!skogen)return []
 const way=lines.find(l=>l.name===ulrika.loop).line,markers=[]
 for(const [x,z,turn] of ulrika.chevrons??[[-18,278,1],[-27,257,-1],[-88,230,1],[-85,-356,1],[-80,-360,1],[-75,-362,1],
   [32,-337,1],[36,-334,1],[56,-243,1],[55,-237,1],[6,-73,-1],[9,-69,-1],[48,233,-1]]){
  let best=Infinity,i=0
  for(let j=1;j<way.length-1;j++){
   const d=hypot(way[j][0]-x,way[j][1]-z)
   if(d<best){best=d;i=j}
  }
  const [a,b]=way[i-1],[u,v,w]=way[i],[c,d]=way[i+1],o=turn*(w/2+1.6)/hypot(c-a,d-b)
  const X=u+(d-b)*o,Z=v-(c-a)*o
  if(plan.paved(X,Z)<1.25)continue
  markers.push([X,Z,atan2(a-c,b-d),turn])
 }
 return markers
}

export function surroundings({kit,rooms,coarse,at,plan}){
 let k=20611;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 const inside=(x,z)=>plan.inside(x,z),text=(word,ink,bg,rim)=>(c,W,H)=>{c.fillStyle=rim??ink;c.fillRect(0,0,W,H);c.fillStyle=bg;const q=H*.055;c.fillRect(q,q,W-q*2,H-q*2);if(rim===undefined){}c.fillStyle=ink;c.textAlign='center';c.font='bold '+H*.66+'px Arial';c.fillText(word,W/2,H*.74,W-H*.4)}
 // ── Marker sticks every twenty metres, for the plough driver ──
 const stick=kit.prototype(p=>{p.cyl(0,.75,0,.017,1.7,paint(0xe0521a,.5),{n:6});p.cyl(0,1.42,0,.019,.13,P.reflex,{n:6});p.cyl(0,1.2,0,.019,.05,P.reflex,{n:6})}),sticks=[]
 for(const {line,kind} of lines){
  if(kind==='trail'||kind==='lane')continue
  let gone=6
  for(let i=1;i<line.length;i++){
   const [ax,az,aw]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az)
   for(;gone<l;gone+=kind==='main'?26:20){
    const t=gone/l,x=ax+(bx-ax)*t,z=az+(bz-az)*t,nx=-(bz-az)/l,nz=(bx-ax)/l
    for(const s of [-1,1]){const u=x+nx*s*(aw/2+.75),v=z+nz*s*(aw/2+.75);if(plan.paved(u,v)>.45&&inside(u,v)>-30&&!(skogen&&hypot(u-ulrika.zones[0].at[0],v-ulrika.zones[0].at[1])<13))sticks.push([u,at(u,v)*.4,v,rand()*6,1,.05*(rand()-.5),.07*(rand()-.5)])}
   }
   gone-=l
  }
 }
 kit.scatter(stick,sticks,{kind:'stick',mass:1.1,boxes:[[0,.75,0,.017,.85,.017]],hold:.3,drag:.35,wood:1})
 // ── Signs. Heading 0 faces south. ──
 const metal=shape=>(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#8f979c';c.beginPath();shape(c,W,H);c.fill()}
 const backs={plain:metal((c,W,H)=>c.rect(0,0,W,H)),round:metal((c,W,H)=>c.arc(W/2,H/2,W/2-1,0,7)),yield:metal((c,W,H)=>{c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W/2,H)}),warn:metal((c,W,H)=>{c.moveTo(0,H);c.lineTo(W,H);c.lineTo(W/2,0)})}
 function sign(x,z,ry,plates){
  kit.at(x,at(x,z)*.35,z,ry).loose({kind:'sign',mass:16,hold:2.4,metal:1,boxes:[[0,1.5,0,.032,1.62,.032],...plates.map(({y,w,h})=>[0,y,.045,w/2,h/2,.012])]},g=>{
  const f=g.at(0,0,0).fine();g.cyl(0,1.55,0,.032,3.2,P.zinc,{n:8});f.cap(0,3.15,0,.08,.08,.05,{nx:2,nz:2,over:.01})
  for(const {y,w,h,px=256,draw,shape,glow=.1} of plates){
   if(!shape){g.box(0,y,.045,w+.02,h+.02,.02,P.dull,{r:.004});f.cap(0,y+h/2+.01,.045,w,.06,.07,{nz:2,nx:max(3,Math.round(w*5)),over:.015})}
   g.print(0,y,.058,w,h,px,draw,{glow,rough:.3});g.print(0,y,.03,w,h,64,backs[shape??'plain'],{ry:PI})
   for(const s of [-.3,.3])f.box(0,y+h*s,.022,w*.5,.03,.03,P.zinc)
  }
  })
 }
 const street=name=>({y:2.75,w:.32+name.length*.115,h:.24,px:Math.round(130+name.length*46),draw:(c,W,H)=>text(name,'#ffffff','#1c5fae')(c,W,H)})
 const limit30=v=>({y:2.35,w:.62,h:.62,shape:'round',draw:(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.arc(W/2,H/2,W/2-2,0,7);c.fillStyle='#c4211c';c.fill();c.beginPath();c.arc(W/2,H/2,W*.385,0,7);c.fillStyle='#ffd21f';c.fill();c.fillStyle='#14161a';c.font='900 '+H*.46+'px Arial';c.textAlign='center';c.fillText(v,W/2,H*.665)}})
 const yieldTo={y:2.3,w:.86,h:.76,shape:'yield',draw:(c,W,H)=>{c.clearRect(0,0,W,H);const t=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(q*1.73,q);c.lineTo(W-q*1.73,q);c.lineTo(W/2,H-q*2);c.closePath();c.fill()};t(2,'#c4211c');t(W*.085,'#ffd21f')}}
 // Beware of the moose, and for how far.
 const beware={y:2.62,w:.92,h:.80,shape:'warn',px:320,draw:(c,W,H)=>{c.clearRect(0,0,W,H);const t=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(W/2,q*2);c.lineTo(W-q*1.73,H-q);c.lineTo(q*1.73,H-q);c.closePath();c.fill()};t(2,'#c4211c');t(W*.078,'#ffd21f');c.save();c.translate(W*.285,H*.425);c.scale(W*.0044,W*.0044);c.fillStyle='#14161a';elk(c);c.restore()}}
 const stretch=text_=>({y:2.05,w:.72,h:.26,px:220,draw:(c,W,H)=>{c.fillStyle='#14161a';c.fillRect(0,0,W,H);c.fillStyle='#ffd21f';c.fillRect(5,5,W-10,H-10);c.fillStyle='#14161a';c.textAlign='center';c.font='bold '+H*.62+'px Arial';c.fillText(text_,W/2,H*.72,W-26)}})
 const wayTo=(word,arrow,mark=arrow>0?'pump':'P')=>({y:2.55,w:2.5,h:.42,px:512,draw:(c,W,H)=>{
  text('','#fff','#175196')(c,W,H)
  c.scale(W/600,H/100);c.fillStyle='#fff'
  const right=arrow>0
  c.textAlign='center';c.font='bold 59px Arial';c.fillText(word,300,71,390)
  c.save();c.translate(right?545:55,50);c.scale(arrow,1)
  c.fill(new Path2D('M-34 -8H-4V-29L30 0L-4 29V8H-34Z'));c.restore()
  c.translate(right?55:545,50)
  if(mark==='pump'){
   c.fill(new Path2D('M-19 25V-25H10V25ZM-13 -19V-3H4V-19ZM-23 25H14V30H-23Z'),'evenodd')
   c.lineWidth=5;c.strokeStyle='#fff'
   c.stroke(new Path2D('M6 -3H16V15Q16 25 24 20V-9L14 -19'))
  }else{
   c.font='bold 68px Arial';c.fillText(mark,0,24)
  }
 }})
 const depot=wayTo('Depot Mantorp',-1),preem=wayTo('Preem 24 h',1)
 if(skogen)woodSigns();else{
 sign(-91.4,133.6,0,[street('Runvägen')]);sign(-80.4,-70,PI/2,[street('Runvägen'),{...limit30('30'),y:2.2}]);sign(90,131.4,0,[street('Hedvägen')]);sign(110.8,108.4,-PI/2,[street('Hedvägen'),{...limit30('50'),y:2.2}]);sign(-40.6,-216.4,-.55,[street('Bygdevägen')]);sign(261.6,31.8,PI,[street('Hedvägen')])
 sign(-81.4,135.4,PI,[yieldTo]);sign(94.4,126,PI,[yieldTo]);sign(-28.8,150.2,0,[yieldTo]);sign(108.2,99.2,PI/2,[yieldTo]);sign(251,44.6,-PI/2,[yieldTo])
 sign(63.6,30.6,-PI/2,[preem]);sign(88.6,56.8,-2.2,[depot,{...preem,y:2.05}]);sign(112.2,129.6,-.2,[depot,{...preem,y:2.05}])
 sign(-70.6,68.8,0,[{y:2.45,w:1.1,h:.8,px:320,draw:(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#1c5fae';c.fillRect(8,8,W-16,H-16);c.fillStyle='#fff';c.font='900 '+H*.52+'px Arial';c.textAlign='center';c.fillText('P',W*.24,H*.68);c.font='bold '+H*.24+'px Arial';c.fillText('LASTBIL',W*.66,H*.6,W*.56)}}])
 sign(-80.9,96.5,0,[beware,stretch('0–1 km')]);sign(-90.3,-29,PI,[beware,stretch('0–1 km')]);sign(-97.6,-185.4,-2.1,[beware]);sign(156.6,31.4,PI*.98,[{...wayTo('Hedsjön',1,''),y:2.3}])
 }
 // Along the way round by Ulrika. A sign stands to the right of those who are
 // meant to read it.
 function woodSigns(){
  const way=lines.find(l=>l.name===ulrika.loop).line
  const named=name=>({y:2.35,w:.55+name.length*.155,h:.44,px:Math.round(220+name.length*62),draw:text(name,'#ffffff','#1c5fae'),glow:.13})
  const trolls={y:2.62,w:.92,h:.80,shape:'warn',px:320,draw:(c,W,H)=>{c.clearRect(0,0,W,H);const t=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(W/2,q*2);c.lineTo(W-q*1.73,H-q);c.lineTo(q*1.73,H-q);c.closePath();c.fill()};t(2,'#c4211c');t(W*.078,'#ffd21f')
   // A stooping fellow with a large nose, a tail and hair like a spruce.
   c.save();c.translate(W/2,H*.40);c.scale(W/100,W/100);c.fillStyle=c.strokeStyle='#14161a';c.lineCap='round';c.beginPath();c.moveTo(-9,38);c.quadraticCurveTo(-13,22,-7,13);c.quadraticCurveTo(-10,4,-4,1);for(const [a,b] of [[-7,-7],[-2,-3],[0,-10],[3,-3],[8,-8],[7,0]])c.lineTo(a,b);c.quadraticCurveTo(12,3,11,6);c.quadraticCurveTo(20,8,18,12);c.quadraticCurveTo(13,14,10,13);c.quadraticCurveTo(15,22,11,38);c.lineTo(5,38);c.lineTo(3,30);c.lineTo(-1,30);c.lineTo(-3,38);c.fill();c.lineWidth=2.4;c.beginPath();c.moveTo(9,18);c.quadraticCurveTo(17,24,16,33);c.stroke();c.lineWidth=1.7;c.beginPath();c.moveTo(-10,30);c.quadraticCurveTo(-19,34,-18,25);c.stroke();c.beginPath();c.arc(-18,23.5,2.2,0,7);c.fill();c.fillStyle='#ffd21f';c.beginPath();c.arc(6.5,5,1.2,0,7);c.fill();c.restore()}}
  const reserve=name=>({y:1.75,w:1.9,h:.62,px:420,draw:(c,W,H)=>{c.fillStyle='#f4f4ee';c.fillRect(0,0,W,H);c.fillStyle='#2b6a45';c.fillRect(H*.05,H*.05,W-H*.1,H*.9);c.fillStyle='#f4f4ee';c.textAlign='center';c.font='bold '+H*.30+'px Arial';const [a,...b]=name.split(' ');c.fillText(a,W/2,H*.44,W-H*.4);c.font=H*.24+'px Arial';c.fillText(b.join(' '),W/2,H*.76,W-H*.4)}})
  for(const [kind,px,py,to,word,turn,also,turn2] of ulrika.signs){
   const [x,z]=ulrika.at(px,py);let best=[1e9]
   for(let i=1;i<way.length;i++){const [a,b,w]=way[i-1],[c,d]=way[i],l=hypot(c-a,d-b),t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/(l*l))),q=hypot(a+(c-a)*t-x,b+(d-b)*t-z);if(q<best[0])best=[q,a+(c-a)*t,b+(d-b)*t,(c-a)/l*to,(d-b)/l*to,w]}
   const [,a,b,u,v,w]=best,o=w/2+1.35
   sign(a-v*o,b+u*o,atan2(-u,-v),{ort:()=>[named(word)],troll:()=>[trolls,stretch(word)],alg:()=>[beware,stretch(word)],fart:()=>[limit30(word)],vag:()=>[wayTo(word,turn,''),{...wayTo(also,turn2,''),y:2.05}],park:()=>[reserve(word)]}[kind]())
  }
 }
 // ── Steel rails where the bend is tight and along the big road ──
 guards.forEach(guardRail(kit,at))
 // ── Where the track ends ──
 const stop=paint(0xc32a20,.45),band=(g,w)=>{for(let i=0;i<w/.5;i++)g.box(-w/2+.25+i*.5,1.02,0,.49,.3,.035,i%2?P.reflex:stop,{r:.006});for(const s of [-1,1]){g.box(s*(w/2-.5),.5,0,.06,1.1,.06,P.zinc);g.box(s*(w/2-.5),.05,0,.1,.1,.9,P.rubber);const l=g.at(s*(w/2-.5),1.28,0);l.cyl(0,0,0,.1,.09,paint(0xffa614,.3,0,'light',{night:5}),{rx:PI/2,n:14});l.box(0,-.09,0,.14,.1,.1,P.black)}g.cap(0,1.17,0,w,.05,.06,{nz:2,nx:Math.round(w*3),over:.01})}
 if(!skogen)for(const {line,kind} of lines){
  if(kind==='trail'||kind==='lane')continue
  for(let i=1;i<line.length;i++){
   const [ax,az,w]=line[i-1],[bx,bz]=line[i],a=polygon(limit,ax,az),b=polygon(limit,bx,bz)
   if(a>0===b>0)continue
   let lo=0,hi=1;for(let n=0;n<18;n++){const m=(lo+hi)/2;polygon(limit,ax+(bx-ax)*m,az+(bz-az)*m)>0===a>0?lo=m:hi=m}
   const l=hypot(bx-ax,bz-az),s=a>0?1:-1
   closed(ax+(bx-ax)*lo+(bx-ax)/l*s*.9,az+(bz-az)*lo+(bz-az)/l*s*.9,w,atan2((bx-ax)*s,(bz-az)*s))
  }
 }
 for(const [x,z,u,v,w] of skogen?ulrika.stops:[])closed(x-u*1.3,z-v*1.3,w,atan2(-u,-v))
 // Two or three trestles across the road, in front of the snow.
 function closed(x,z,w,ry){
   const g=kit.at(x,0,z,ry),n=Math.round(w/3.6);for(let j=0;j<n;j++){const q=w/n-.35;g.at((j-(n-1)/2)*w/n,0,.25*(j%2)).loose({kind:'barrier',mass:24,hold:.6,metal:.5,boxes:[[0,1.02,0,q/2,.15,.02],...[-1,1].flatMap(s=>[[s*(q/2-.5),.5,0,.03,.52,.03],[s*(q/2-.5),.05,0,.05,.05,.45]])]},g=>band(g,q))}
   g.loose({kind:'sign',mass:14,hold:1.6,metal:1,boxes:[[0,1.2,-.1,.04,1.75,.04],[0,2.35,-.04,.85,.26,.012]]},g=>{g.box(0,1.2,-.1,.08,3.5,.08,P.zinc);g.print(0,2.35,-.04,1.7,.52,512,(c,W,H)=>{c.fillStyle='#ffd21f';c.fillRect(0,0,W,H);c.strokeStyle='#c4211c';c.lineWidth=12;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#14161a';c.font='900 78px Arial';c.textAlign='center';c.fillText('AVSTÄNGT',W/2,106,W-60)},{glow:.35})})
 }
 // ── Clods along everything the plough has touched ──
 const shapes=clods(kit,coarse),piles=[[],[],[]]
 const drop=(x,z,s)=>piles[floor(rand()*3)].push([x,at(x,z)+s*.16,z,rand()*7,s,.9*(rand()-.5),.9*(rand()-.5)])
 for(const [x,z,w,h] of heaps)for(let i=0;i<(coarse?16:34);i++){const a=rand()*2*PI,r=.98+.3*rand();drop(x+cos(a)*w*r,z+sin(a)*h*r,.10+.52*rand()**2.6)}
 // In the woods the bank runs along both sides of the road.
 if(skogen)for(const {line,verge,kind} of lines)for(let i=1;i<line.length;i++){
  const [ax,az,w]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az)
  for(let j=0;j<l/(coarse?3.4:1.7);j++){const t=rand(),s=rand()<.5?-1:1,o=s*(w/2+verge+.2+1.7*rand()),x=ax+(bx-ax)*t-(bz-az)/l*o,z=az+(bz-az)*t+(bx-ax)/l*o,e=inside(x,z);if(e<.3&&e>-3)drop(x,z,.1+(kind==='trail'?.25:.48)*rand()**2.4)}
 }
 if(!skogen)for(let i=0;i<limit.length;i++){
  const [ax,az]=limit[i],[bx,bz]=limit[(i+1)%limit.length],l=hypot(bx-ax,bz-az)
  for(let j=0;j<l/(coarse?5:2.4);j++){const t=rand(),x=ax+(bx-ax)*t,z=az+(bz-az)*t,o=.3+1.9*rand(),nx=(bz-az)/l,nz=-(bx-ax)/l,s=polygon(limit,x+nx,z+nz)>0?1:-1;if(plan.paved(x,z)<4||rand()<.2)drop(x+nx*s*o,z+nz*s*o,.1+.5*rand()**2.4)}
 }
 for(let i=0;i<(coarse?160:420);i++){
  const {line,kind}=lines[floor(rand()*lines.length)];if(kind==='trail')continue
  const j=1+floor(rand()*(line.length-1)),[ax,az,w]=line[j-1],[bx,bz]=line[j],t=rand(),l=hypot(bx-ax,bz-az),s=rand()<.5?-1:1,o=w/2+.1+1.1*rand(),x=ax+(bx-ax)*t-(bz-az)/l*s*o,z=az+(bz-az)*t+(bx-ax)/l*s*o
  if(plan.paved(x,z)>-.3&&inside(x,z)>-20)drop(x,z,.06+.26*rand()**2)
 }
 kit.clods=piles.map((list,i)=>kit.repeat(shapes[i],list,{tones:clodTones,cast:false,fine:true,near:coarse?42:75,most:coarse?70:200}))
 // ── Neighbours ──
 const render=paint(0xdcd3bd,.85,0,'render'),tile=paint(0x8c3b26,.8,0,'tiles'),trim=paint(0xe9e6dc,.6),grey=paint(0x9aa2a6,.5,.3,'cladding'),dark=paint(0x3a4249,.45,.3),falu=paint(0x7c1f18,.85,0,'wood')
 const gabled=(hall,wall,roof,rise,over)=>gabledHall(kit,coarse,hall,{wall,roof,trim,rise,over})
 const window_=(g,x,y,z,w,h,ry,wx,wz,kind=3,o={})=>{rooms.pane(wx,y,wz,w,h,ry,kind,{deep:6,level:.85,...o});const q=g.at(x,y,z,ry);for(const s of [-1,1]){q.box(s*w/2,0,.03,.1,h+.12,.08,trim);q.box(0,s*h/2,.03,w+.1,.1,.08,trim)}if(w>1.6)q.box(0,0,.03,.06,h,.06,trim);q.box(0,-h/2-.08,.1,w+.2,.05,.22,trim);q.cap(0,-h/2-.055,.1,w+.16,.2,.07,{nz:2,nx:6,over:.02})}
 if(!skogen)for(const [n,b] of [halls.furniture,halls.furnitureSouth].entries()){
  const [x,z,w,d,h]=b,g=gabled(b,render,tile,4.6)
  // Show windows towards Runvägen.
  for(const u of [-6.6,-2.2,2.2,6.6])if(abs(u)<d-1.6){rooms.pane(x+w+.03,1.75,z+u,3.6,2.7,PI/2,4,{seed:u+n*9,deep:9,level:1.3});const q=g.at(w+.04,1.75,u,PI/2);for(const s of [-1.8,0,1.8])q.box(s,0,.03,.1,2.8,.1,dark);for(const s of [-1,1])q.box(0,s*1.38,.03,3.7,.1,.1,dark)}
  furnitureFront(g,w,d,n===1)
  for(const u of [-5,5]){g.box(w+1.4,3.24,u*.7,.3,.04,.5,P.lamp);kit.light(x+w+1.5,3.2,z+u*.7,.5,1)}
  for(const s of [-1,1])for(let u=-24;u<26;u+=6)window_(g,u,3.4,s*d,1.5,1.3,s>0?0:PI,x+u,z+s*(d+.03),3,{seed:u+n,level:(u+n*3)%4?.1:.9})
 }
 // Battens over the joints between the boards, and white boards at the corners.
 function boards(g,[,,w,d,h],rise,gap,falu){
  const f=g.at(0,0,0).fine(),n=Math.round(w*2/gap),m=Math.round(d*2/gap)
  for(const s of [-1,1]){
   for(let i=1;i<n;i++)f.box(-w+2*w*i/n,h/2+.24,s*(d+.012),.05,h-.5,.026,falu,{r:0})
   for(let i=1;i<m;i++){const u=-d+2*d*i/m,top=h+rise*(1-abs(u)/d);f.box(s*(w+.012),(top+.48)/2,u,.026,top-.52,.05,falu,{r:0})}
   for(const q of [-1,1]){g.box(s*(w+.02),h/2+.24,q*(d-.07),.05,h-.46,.18,trim,{r:0});g.box(s*(w-.07),h/2+.24,q*(d+.02),.18,h-.46,.05,trim,{r:0});g.bar([s*(w+.44),h-.42*rise/d-.03,q*(d+.42)],[s*(w+.44),h+rise,0],.07,trim,4)}
  }
 }
 // Seven electric candles in an arch, as in every other window this month.
 const candles=(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#7a4a22';c.fillRect(W*.06,H*.90,W*.88,H*.08);c.strokeStyle='#7a4a22';c.lineWidth=H*.045;c.beginPath();c.moveTo(W*.12,H*.9);c.quadraticCurveTo(W*.5,H*-.02,W*.88,H*.9);c.stroke();for(let i=0;i<7;i++){const x=W*(.11+.13*i),y=H*(.52-.36*(1-abs(i-3)/3));c.fillStyle='#e8e2d2';c.fillRect(x-W*.012,y,W*.024,H*.9-y);c.fillStyle='#fff1c4';c.beginPath();c.ellipse(x,y-H*.05,W*.026,H*.085,0,0,7);c.fill()}}
 const star=(c,W,H)=>{c.clearRect(0,0,W,H);c.translate(W/2,H/2);for(let i=0;i<9;i++){c.save();c.rotate(i*2*PI/9);c.fillStyle=i%2?'#ff8a2e':'#ff6a1c';c.beginPath();c.moveTo(0,-H*.49);c.lineTo(W*.105,-H*.13);c.lineTo(0,0);c.lineTo(-W*.105,-H*.13);c.fill();c.fillStyle='#ffe9b0';for(const [y,r] of [[-.35,.013],[-.27,.02],[-.18,.024]]){c.beginPath();c.arc(0,H*y,W*r,0,7);c.fill()}c.restore()}}
 // A cottage. Somebody is at home, and has been out with a shovel this
 // afternoon.
 function cottage(hall,falu,flag=true){
  const [x,z,w,d,h]=hall,g=gabled(hall,falu,tile,2.6,.42),f=g.at(0,0,0).fine();boards(g,hall,2.6,coarse?.5:.24,falu)
  for(const [u,s,lit] of [[-3.1,1,1],[3.1,1,1],[-3.1,-1,.5],[.2,-1,1],[3.1,-1,1]]){window_(g,u,1.62,s*d,1.15,1.2,s>0?0:PI,x+u,z+s*(d+.03),4,{seed:u*2+s,deep:4,level:1.5*lit});if(lit===1)g.print(u,1.27,s*(d+.055),.78,.42,256,candles,{ry:s>0?0:PI,night:9,glow:.4})}
  for(const s of [-1,1]){window_(g,s*w,1.62,-1.5,1.1,1.2,s*PI/2,x+s*(w+.03),z-1.5,4,{seed:s+7,deep:4,level:1.4});window_(g,s*w,h+1.0,0,.8,.95,s*PI/2,x+s*(w+.03),z,4,{seed:s+3,deep:3,level:1.1});g.print(s*(w+.06),h+1.05,0,.66,.66,256,star,{ry:s*PI/2,night:7,glow:.5})}
  // Porch with two posts and a lamp over the door.
  g.box(0,1.18,d+.04,1.0,2.1,.08,paint(0x27463a,.5));g.box(0,1.75,d+.09,.5,.55,.02,paint(0xffdf9e,.3,0,'light',{night:3}));for(const s of [-1,1]){g.box(s*.58,1.2,d+.05,.12,2.25,.1,trim);g.box(s*1.0,1.2,d+1.25,.11,2.4,.11,trim);f.bar([s*1.0,2.0,d+1.25],[s*.62,2.4,d+1.25],.035,trim,4)}
  g.box(0,.16,d+.8,2.4,.3,1.5,P.concrete);g.box(0,.06,d+1.75,1.5,.14,.5,P.concrete);for(const s of [-1,1]){g.box(s*.60,2.62,d+.72,1.36,.07,1.7,tile,{rz:s*-.42});g.cap(s*.62,2.66,d+.72,1.34,1.66,.24,{rz:s*-.42,cell:.4})}
  g.box(.72,2.05,d+.12,.13,.2,.13,P.black);g.box(.72,2.03,d+.13,.09,.14,.12,P.lamp);kit.light(x+.7,2.1,z+d+.5,.42,1);kit.light(x-3.1,1.6,z+d+.8,.2,1);kit.light(x+3.1,1.6,z+d+.8,.2,1)
  const chimney=paint(0x8a4030,.85,0,'brick');g.box(1.7,h+2.65,-.2,.75,1.9,.62,chimney);g.box(1.7,h+3.62,-.2,.9,.12,.76,P.concrete);g.cap(1.7,h+3.68,-.2,.86,.72,.1,{nx:4,nz:4})
  // Firewood under the eaves, a snow shovel by the steps.
  for(let j=0;j<6;j++)for(let i=0;i<(coarse?9:17);i++){const q=coarse?.24:.125;f.cyl(-w-.33,.12+j*(coarse?.2:.118),-3+q*(i+.5*(j%2)),q*.47,.42,paint(i%3?0xb58a58:0x9a7346,.85,0,'wood'),{rz:PI/2,n:6})}g.cap(-w-.33,.92,-2,.5,2.4,.2,{cell:.3});g.box(-w-.33,.88,-2,.6,.04,2.4,P.dull)
  f.bar([1.55,.05,d+1.5],[1.42,1.35,d+1.15],.017,P.wood,5);f.box(1.56,.18,d+1.54,.42,.34,.03,paint(0xc23a2a,.5),{rx:.25})
  if(!flag)return
  g.cyl(-8.6,4.4,6.6,.06,8.8,P.white,{r2:.035,n:8});g.cyl(-8.6,8.85,6.6,.07,.1,P.yellow,{n:8})
  // A pennant that hangs in the cold.
  g.sheet([0,1,2,3,4,5].map(i=>[[-8.56+i*.09,8.45-i*.52,6.62+.05*sin(i*1.7)],[-8.56+i*.10,8.25-i*.45,6.62+.07*sin(i*1.7+1)]]),paint(0x1f57a4,.8,0,'cloth'));g.sheet([0,1,2,3,4,5].map(i=>[[-8.56+i*.10,8.25-i*.45,6.62+.07*sin(i*1.7+1)],[-8.55+i*.105,8.12-i*.40,6.62+.07*sin(i*1.7+1)]]),paint(0xf2c321,.8,0,'cloth'))
 }
 function barn(hall){
  const [x,z,w,d,h]=hall,g=gabled(hall,falu,tile,3.3,.5),f=g.at(0,0,0).fine();boards(g,hall,3.3,coarse?.7:.3,falu)
  // Tall doors with braces, one of them ajar.
  for(const s of [-1,1]){const q=g.at(s*1.02,1.95,d+.08,s>0?-.35:0).at(s>0?-.0:0,0,s>0?.34:0);q.box(0,0,0,2.0,3.6,.07,falu);for(const y of [-1.72,0,1.72])q.box(0,y,.05,2.0,.16,.04,trim,{r:0});for(const y of [-1,1])q.bar([-.92,y*.86-.78,.055],[.92,y*.86+.78,.055],.055,trim,4);for(const e of [-1,1])q.box(e*.94,0,.05,.13,3.6,.04,trim,{r:0})}
  g.box(1.0,1.9,d+.02,1.9,3.5,.05,paint(0x0b0a0a,.9));g.box(0,3.86,d+.1,4.6,.18,.16,trim);for(const u of [-7.6,-5.2,5.2,7.6])if(abs(u)<w-1)window_(g,u,1.9,d,.9,.8,0,x+u,z+d+.03,3,{seed:u,level:.12,deep:4});for(const s of [-1,1]){g.box(s*(w+.05),h+1.0,0,.08,1.5,1.2,falu);for(const q of [-1,1])g.box(s*(w+.1),h+1.0,q*.6,.05,1.6,.1,trim,{r:0});g.box(s*(w+.1),h+1.8,0,.05,.1,1.3,trim,{r:0})}
  g.box(0,4.28,d+.22,.2,.12,.34,P.black);g.box(0,4.2,d+.3,.16,.05,.2,P.lamp);kit.light(x,4.2,z+d+.5,.5,1);f.icicles([-w,h-.42,d+.6],[w,h-.42,d+.6],coarse?16:44,.6,8)
 }
 // A trail shelter at the start in Ulrika. Its back is sunk into the bank
 // between two spruces. Use the actual loop on the information board.
 // What belongs to the race in Kisa: the gate over the start line, the lights
 // beside it, the names on the houses and the loudspeakers.
 function raceway(){
  const [x,z,wide]=ulrika.gantry,steel=paint(0x8f979c,.42,.5,'steel'),deep=paint(0x14253f,.5,0,'plastic'),bulb=paint(0xff3a20,.4,0,'light',{night:2.6,glow:1.2}),off=paint(0x1c1512,.5,0,'plastic')
  const g=kit.at(x,0,z,PI/2)
  for(const s of [-1,1]){
   const q=g.at(s*wide,0,0);for(const a of [-.17,.17])for(const b of [-.17,.17])q.bar([a,0,b],[a,5.6,b],.032,steel,5)
   for(let i=0;i<9;i++){const y=.3+i*.6;q.bar([-.17,y,-.17],[.17,y+.55,-.17],.016,steel,4).bar([.17,y,.17],[-.17,y+.55,.17],.016,steel,4).bar([-.17,y,.17],[-.17,y+.55,-.17],.016,steel,4)}
   for(let i=0;i<4;i++)q.at(0,.18+.24*i,0,i).cyl(0,0,0,.42,.21,i%2?P.reflex:P.rubber,{n:coarse?10:16})
   q.cap(0,.98,0,.7,.7,.14,{nx:5,nz:5});kit.light(x,4.6,z+s*wide*.7,.34,1)
  }
  for(const y of [4.45,5.45])g.box(0,y,0,wide*2+.5,.09,.42,steel,{r:0})
  g.box(0,4.95,0,wide*2-.5,.92,.16,deep,{r:0});g.cap(0,5.5,0,wide*2+.4,.44,.2,{nx:20,nz:3})
  for(const s of [-1,1])g.at(0,0,0,s>0?0:PI).print(0,4.95,.09,wide*2-.7,.84,900,(c,W,H)=>{
   c.fillStyle='#14253f';c.fillRect(0,0,W,H);for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2){c.fillStyle='#f3f1ea';c.fillRect(i*H/4,j*H/4,H/4,H/4);c.fillRect(W-H+i*H/4,j*H/4,H/4,H/4)}
   c.fillStyle='#ffd21f';c.font='bold '+H*.72+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('KISA FOLKRACE',W/2,H*.54,W-H*2.5)},{glow:.22,night:.7})
  const l=g.at(wide-1.5,3.9,.1);l.box(0,0,0,1.3,.5,.2,P.black,{r:.03});for(let i=0;i<3;i++)for(const s of [-1,1])l.cyl(-.4+i*.4,0,s*.11,.14,.03,i?off:bulb,{rx:PI/2,n:12})
  // The line itself has been sprayed on the snow.
  const [a,b,,d]=halls.cottage,p=kit.at(a,0,b-d,PI);p.box(0,2.72,.11,4.5,.56,.1,dark,{r:0});p.print(0,2.72,.17,4.4,.5,420,text('KAFFE · KORV · VÅFFLOR','#fff5dc','#7a1f18'),{glow:.2,night:.6});kit.light(a,2.6,b-d-.8,.7,1)
  const [e,f,,h]=halls.school,s=kit.at(e,0,f-h,PI);s.box(0,2.66,.11,3.5,.5,.1,dark,{r:0});s.print(0,2.66,.17,3.4,.44,340,text('SEKRETARIAT','#14253f','#ffd21f'),{glow:.16})
  const [m,n,,o]=halls.barn,v=kit.at(m,0,n-o,PI);v.box(0,1.75,.06,4.4,3.5,.1,paint(0x552018,.78,0,'wood'),{r:0});v.box(0,3.6,.1,4.8,.16,.2,trim,{r:0});v.print(0,4.1,.1,4.2,.52,380,text('BESIKTNING','#fff5dc','#204637'),{glow:.14});kit.light(m,3.4,n-o-.8,.6,1)
 }
 function trailhead(){
  const [x,y,z]=trailShelter,g=kit.at(...trailShelter),f=g.at(0,0,0).fine()
  const pine=paint(0x24493a,.78,0,'wood'),sawn=paint(0xbf8951,.82,0,'wood')
  g.box(0,.01,0,2.52,.88,1.24,P.concrete,{r:0})
  g.box(-.25,.04,.77,1.42,.45,.32,P.concrete,{r:0})
  f.cap(-.25,.27,.77,1.4,.32,.045,{nx:4,nz:2})
  g.box(0,1.45,-.57,2.56,2.05,.11,falu,{r:0})
  for(const s of [-1,1]){
   g.box(s*1.22,1.02,-.18,.1,1.23,.86,falu,{r:0})
   g.box(s*1.22,1.45,.47,.14,2.06,.14,trim,{r:0})
   g.box(s*1.22,1.65,-.01,.12,.1,1.06,trim,{r:0})
   g.bar([s*1.22,1.68,.46],[s*.76,2.29,.46],.064,trim,4)
   f.box(s*1.22,.92,.55,.09,.19,.018,P.reflex,{r:0})
   f.box(s*.84,.65,-.16,.11,.44,.43,P.wood,{r:0})
  }
  for(let i=0;i<4;i++)g.box(0,.9,-.35+i*.13,2.25,.075,.117,sawn,{r:0})
  for(let i=-6;i<=6;i++)f.box(i*.185,1.44,-.50,.035,1.98,.034,falu,{r:0})
  g.box(0,2.48,0,3.04,.16,1.8,pine,{rx:-.12,r:0})
  g.cap(0,2.56,0,3.03,1.79,.27,{rx:-.12,nx:8,nz:4})
  f.icicles([-1.38,2.58,.91],[1.38,2.58,.91],coarse?9:19,.32,19)
  g.box(0,2.37,.48,2.62,.35,.15,pine,{r:0})
  g.print(0,2.37,.56,2.38,.29,384,text('TROLLSKOGEN','#fff4d8','#204637'),{glow:.17})
  g.box(0,2.28,.04,.84,.05,.18,P.warm,{r:0})
  kit.light(x+.32,y+2.18,z+.1,.72,1)
  g.box(0,1.65,-.44,1.81,1.03,.095,P.wood,{r:0})
  g.print(0,1.65,-.385,1.72,.94,384,trailMap,{night:.6})
 }
 // The loading bay with a painted fascia on the west end of the sawmill.
 function farmDetails(){
  const [x,z,w]=halls.mill,g=kit.at(x-w,0,z,-PI/2),f=g.at(0,0,0).fine()
  const shutter=paint(0x506969,.56,.27,'cladding'),enamel=paint(0x163f3f,.42,.3)
  g.box(0,2.02,.08,4.55,4.04,.1,shutter,{r:0})
  for(let i=1;i<=13;i++)f.box(0,i*.29,.14,4.47,.026,.026,dark,{r:0})
  for(const s of [-1,1]){
   g.box(s*2.35,2.05,.17,.19,4.1,.24,trim,{r:0})
   g.box(s*2.36,.74,.36,.19,1.45,.19,P.yellow,{r:0})
   for(let i=0;i<3;i++)f.box(s*2.36,.46+.34*i,.36,.2,.17,.2,P.black,{r:0})
   f.box(s*1.05,2.71,.16,1.56,.42,.04,dark,{r:0})
   f.quad(s*1.05,2.71,.185,1.46,.32,P.warm)
   g.box(s*1.77,4.08,.44,.35,.08,.28,P.lamp,{r:0})
  }
  g.box(0,4.23,.42,5.56,.19,.94,dark,{r:0})
  g.cap(0,4.34,.42,5.55,.93,.21,{nx:9,nz:3})
  g.box(0,5.14,.18,6.42,.97,.18,enamel,{r:0})
  g.print(0,5.14,.28,6.38,.92,512,text('INGVASTEBO SÅG','#ffedc5','#17433d'),{glow:.12})
  kit.light(x-w-.84,3.94,z,.75,1)
  // Braced rear doors on the two red barns, facing the fields.
  for(const [x,z,,d] of [halls.hay,halls.barn]){
   const q=kit.at(x,0,z-d,PI)
   q.box(0,1.77,.08,3.58,3.54,.1,paint(0x552018,.78,0,'wood'),{r:0})
   for(const s of [-1,1]){
    q.box(s*1.79,1.78,.16,.13,3.56,.1,trim,{r:0})
    q.bar([s*1.68,.25,.16],[s*.05,3.37,.16],.067,trim,4)
   }
   q.box(0,1.78,.16,.11,3.56,.1,trim,{r:0})
   q.box(0,3.57,.18,4.1,.18,.22,trim,{r:0})
   q.cap(0,3.66,.18,4.1,.22,.11,{nx:6,nz:2})
  }
  const [a,b,,d]=halls.school,q=kit.at(a,0,b-d,PI)
  q.box(0,2.74,.11,3.66,.5,.12,dark,{r:0})
  q.print(0,2.74,.18,3.6,.46,384,text('ULRIKA SKOLA','#fff5dc','#183b52'),{glow:.13})
  for(const s of [-1,1])window_(kit.at(a,0,b),s*5.45,1.62,-d,1.1,1.2,PI,a+s*5.45,b-d-.03,4,{seed:7+s,level:1.2})
 }
 // The tight bends have reflective chevrons. Each marker stands on the
 // outside verge and points the other way for drivers doing the lap in reverse.
 function bends(){
  const ink=paint(0xffcc20,.38,0,'reflex',{glow:.14})
  for(const [X,Z,ry,turn] of bendMarkers(plan)){
   kit.at(X,at(X,Z)*.4,Z,ry).loose({kind:'sign',metal:1,mass:12,hold:2,boxes:[[0,.81,0,.03,.87,.03],[0,1.53,0,.47,.35,.035]]},g=>{
    g.cyl(0,.63,0,.037,1.34,P.zinc,{n:6})
    g.box(0,1.53,0,.94,.7,.07,P.blue,{r:0})
    for(const s of [-1,1]){
     const face=g.at(0,1.53,.036*s,s>0?0:PI)
     for(const a of [-.2,.2])for(const b of [-1,1])face.quad(a,b*.12,0,.37,.135,ink,{rz:-s*turn*b*.82})
    }
    g.at(0,0,0).fine().cap(0,1.88,0,.94,.08,.08,{nx:4,nz:2,over:.02})
   })
  }
 }
 // Seed heads poke through the banks in little drifts. One instanced
 // mesh, drawn only within a few car lengths and never reflected.
 function vergeGrass(){
  const straw=paint(0xa78a59,.84),tips=paint(0xdcc69b,.94)
  const tuft=kit.prototype(g=>{
   // Each straw bends over under its own seed head, which is a loose brush of
   // thin husks and not a leaf.
   const blade=(P,D,w,m)=>{const g=new T.BufferGeometry,v=[],n=P.length-1,side=[-D[1],0,D[0]]
    for(let i=0;i<=n;i++){const q=w*(1-i/n)*.5;for(const k of [-1,1])v.push(P[i][0]+side[0]*q*k,P[i][1],P[i][2]+side[2]*q*k)}
    // The last piece ends in a point, so it is a single triangle.
    const f=[];for(let i=0;i<n;i++){const a=i*2;f.push(a,a+1,a+2,a+2,a+1,a);if(i<n-1)f.push(a+1,a+3,a+2,a+2,a+3,a+1)}
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals()
    const o=g.attributes.normal;for(let i=0;i<o.count;i++)o.setXYZ(i,D[0]*.45,.8,D[1]*.45)
    blades.push([g,m])}
   const blades=[]
   for(let i=0;i<9;i++){
    const a=2.4*i,c=Math.cos(a),q=sin(a),h=.34+.26*(.5+.5*sin(i*8)),out=.05+.022*i,x=.10*c,z=.10*q
    const on=t=>[x+c*out*t*(1+1.7*t),h*(t-.17*t*t*t),z+q*out*t*(1+1.7*t)]
    blade([0,.35,.7,1].map(on),[c,q],.011,straw)
    if(i%4===3)continue
    for(let k=0;k<(coarse?4:7);k++){const t=.74+(coarse?.08:.045)*k,p=on(t),b=a+(k%2?1:-1)*(.8+.3*sin(k*5+i)),l=.055*(1.25-(coarse?.16:.09)*k);blade([p,[p[0]+Math.cos(b)*l*.5+c*l*.3,p[1]+l*.62,p[2]+sin(b)*l*.5+q*l*.3]],[c,q],.013,tips)}
   }
   for(const [o,m] of blades)g.mesh(o,m)
  }),rows=[]
  for(const {line,verge} of lines)for(let i=1;i<line.length;i++){
   const [a,b,w]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b)
   if(rand()>.36)continue
   const o=(rand()<.5?-1:1)*(w/2+verge+.65*rand())/l
   for(let j=0;j<4;j++){
    const x=a-(d-b)*o+1.2*(rand()-.5),z=b+(c-a)*o+1.2*(rand()-.5)
    if(plan.paved(x,z)>1&&inside(x,z)<.7)rows.push([x,at(x,z)-.06,z,rand()*6.28,.6+rand()*.95])
   }
  }
  kit.repeat(tuft,rows,{fine:true,cast:false,near:coarse?30:52,most:coarse?64:160})
 }
 if(folkrace){village();bends();vergeGrass();raceway();return}
 if(skogen){village();trailhead();farmDetails();bends();vergeGrass();forestDetails(kit,at,coarse,text,trim,falu);return}
 cottage(halls.cottage,falu);barn(halls.barn)
 // The hamlets along the way round, and the church in Ulrika.
 function village(){
  const coat={falu,vit:paint(0xdedcd0,.8,0,'wood'),gul:paint(0xc99a3e,.82,0,'wood')},white=paint(0xe2dfd4,.85,0,'render'),slate=paint(0x2a2d31,.7,.1)
  for(const [name,hall] of Object.entries(halls)){
   if(name==='church'||name==='tower')continue
   if(/barn|hay|mill$/.test(name))barn(hall);else cottage(hall,coat[ulrika.coats[name]],name==='cottage'||name==='yellow')
  }
  if(!halls.church)return
  {
   const [x,z,w,d,h]=halls.church,g=gabled(halls.church,white,slate,4.8,.4)
   // Tall windows with light in them, and the door in the long side.
   for(const s of [-1,1])for(const u of [-6.6,-2.2,2.2,...s<0?[6.6]:[]])window_(g,u,3.2,s*d,1.25,3.3,s>0?0:PI,x+u,z+s*(d+.03),4,{seed:u+s,level:1.5,deep:7})
   g.box(6.8,1.35,d+.05,1.7,2.7,.1,paint(0x3a2a1e,.6,0,'wood'));for(const s of [-1,1])g.box(6.8+s*.98,1.45,d+.06,.24,2.9,.16,P.concrete);g.box(6.8,2.98,d+.06,2.2,.24,.18,P.concrete);g.box(6.8,.12,d+.8,2.6,.24,1.5,P.concrete);g.box(6.8,3.35,d+.16,.18,.26,.2,P.lamp);kit.light(x+6.8,3.2,z+d+.6,.6,1)
  }
  {
   const [x,z,w,d,h]=halls.tower,g=kit.at(x,0,z)
   g.box(0,h/2,0,w*2,h,d*2,white,{r:.03});g.box(0,.3,0,w*2+.14,.6,d*2+.14,P.concrete)
   for(const y of [6.4,h-.12])g.box(0,y,0,w*2+.3,.22,d*2+.3,white,{r:.02})
   for(const [a,b,t] of [[0,1,0],[0,-1,PI],[1,0,PI/2],[-1,0,-PI/2]]){const q=g.at(a*w,0,b*d,t);for(const s of [-.7,.7]){q.box(s,9.6,.03,.95,2.5,.1,slate);for(let i=0;i<9;i++)q.box(s,8.55+i*.26,.09,.85,.05,.08,P.iron,{r:0})}
    q.print(0,7.5,.05,1.35,1.35,160,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#14161a';c.beginPath();c.arc(W/2,H/2,W*.49,0,7);c.fill();c.strokeStyle='#e0b64c';c.lineCap='round';c.translate(W/2,H/2);for(let i=0;i<12;i++){c.lineWidth=i%3?4:7;const a=i*PI/6;c.beginPath();c.moveTo(sin(a)*W*.38,cos(a)*W*.38);c.lineTo(sin(a)*W*.44,cos(a)*W*.44);c.stroke()}c.lineWidth=8;c.beginPath();c.moveTo(0,0);c.lineTo(-W*.17,W*.17);c.moveTo(0,0);c.lineTo(0,-W*.35);c.stroke()},{glow:.12})}
   // A lantern with a spire on top, and the cock that turns with the wind.
   g.cyl(0,h+1.7,0,w*1.40,3.2,slate,{r2:1.15,n:8});g.cyl(0,h+4.1,0,1.0,1.7,white,{n:8});for(let i=0;i<8;i++){const a=i*PI/4+PI/8;g.box(sin(a)*.95,h+4.1,cos(a)*.95,.42,1.2,.08,slate,{ry:a,r:0})}g.cyl(0,h+7.6,0,1.25,5.4,slate,{r2:.05,n:8});g.cyl(0,h+10.8,0,.03,1.3,P.zinc,{n:6});g.mesh(new T.SphereGeometry(.16,10,8),P.yellow,{y:h+10.5});g.box(.12,h+11.45,0,.62,.3,.03,P.yellow,{r:0})
   for(let i=0;i<8;i++){const a=i*PI/4;g.cap(sin(a)*2.5,h+.95,cos(a)*2.5,1.5,1.2,.16,{ry:a,rx:.75,nx:5,nz:4})}
   for(const [a,b] of [[0,d+1.2],[-w-1.2,0]])kit.light(x+a,3,z+b,.3,1)
  }
 }
 {
  // Trotting supplies in red-painted wood, with a stable behind.
  const a=gabled(halls.travel,falu,tile,3.2),[x,z,w,d]=halls.travel;for(const u of [-20,-12,-4,4,12,20])window_(a,w,1.9,u,2.2,1.5,PI/2,x+w+.03,z+u,3,{seed:u,level:u>0?1.2:.5})
  travFront(a,w,d);kit.light(x+w+1,2.4,z-24,.42,1)
  gabled(halls.stable,falu,tile,2.4)
 }
 {
  // The showroom looks west onto the access lane and north to the main road.
  const [x,z,w,d,h]=halls.cars,g=kit.at(x,0,z)
  for(const side of [-1,1]){
   g.sheet([0,h/2,h].map(y=>Array.from({length:19},(_,i)=>[-w+2*w*i/18,y,side*d])),showroomMetal,{flip:side<0})
   g.sheet([0,h/2,h].map(y=>Array.from({length:11},(_,i)=>[side*w,y,-d+2*d*i/10])),showroomMetal,{flip:side>0})
  }
  g.box(0,h+.1,0,w*2+.5,.8,d*2+.5,dark);g.cap(0,h+.5,0,w*2+.3,d*2+.3,.36,{cell:2.4})
  const north=-w+d
  for(let i=-3;i<=3;i++){
   const u=i*5.6
   rooms.pane(x-w-.045,2.1,z+u,5.58,3.7,-PI/2,2,{seed:u,deep:9,level:1.5})
   rooms.pane(x+north-u,2.1,z-d-.045,5.58,3.7,PI,2,{seed:u+21,deep:9,level:1.5})
  }
  showroomFront(g.at(-w,0,0,-PI/2),1)
  showroomFront(g.at(north,0,-d,PI),-1)
  kit.light(x-w-.65,2.56,z,.28,2);kit.light(x+north,2.56,z-d-.65,.28,2)
 }
 {const [x,z,w,d,h]=halls.shed,g=kit.at(x,0,z);g.box(0,h/2,0,w*2,h,d*2,grey);g.box(0,h+.06,0,w*2+.3,.16,d*2+.3,dark);g.cap(0,h+.14,0,w*2+.2,d*2+.2,.34,{cell:.7});g.box(-1,1.1,d+.03,2.6,2.2,.06,dark)}
}

// In the snowbank on the outside of the driveable map. The last number
// points the front of the prop towards the road, in both directions of travel.
export const forestStops={
 bus:[12.54,322.66,2.12],carving:[1.17,284.17,-.62],ski:[-64.49,234.85,-.18],
 milk:[-122.8,141.87,-1.2],drain:[-127.44,102.04,-1.83],hay:[-109.44,-35.35,1.29],
 gate:[-98.22,-99.56,1.42],snag:[-80.59,-155.37,-1.62],berries:[-79.34,-226.96,1.73],
 stone:[-79.16,-325.64,-1.63],timber:[-37.69,-343.18,2.84],store:[40.61,-304.24,1.47],
 feeder:[44.07,-205.93,-1.85],honey:[10.84,-131.83,1.35],hive:[11.09,-74.24,-1.25],
 birds:[35.25,63.24,1.62],buck:[58.86,102.23,-1.46],birch:[70.35,171.68,-1.5],
 bog:[51.6,243.18,-1.61],wind:[58.42,290.64,-1.58],station:[58.91,331.61,-1.46]
}

function forestDetails(kit,at,coarse,text,trim,falu){
 // All timberwork is baked into the existing tile batches. Small fittings
 // use their near layer, even on mobile. No extra textures or materials.
 const green=paint(0x184438,.67,0,'wood'),sawn=paint(0xc89359,.81,0,'wood')
 const bark=paint(0x513729,.92,0,'bark'),brass=paint(0xca902c,.34,.57)
 const straw=paint(0xc69b59,.91,0,'straw'),reed=paint(0x87663c,.88)
 const gold=paint(0xffbf22,.32,0,'reflex',{glow:.12}),rust=paint(0x973b1f,.77,.31)
 const linen=paint(0xb22a1e,.8,0,'cloth'),flame=paint(0xffa430,.33,0,'light',{night:4.7})
 const place=name=>{
  const [x,z,r]=forestStops[name]
  return kit.at(x,.68*at(x,z),z,r)
 }
 const detail=g=>g.at(0,0,0).fine()
 const box=(g,x,y,z,w,h,d,p,rz=0)=>g.box(x,y,z,w,h,d,p,{r:0,rz})
 const post=(g,x,z,h,p=P.wood,w=.12)=>box(g,x,h/2-.2,z,w,h+.4,w,p)
 const disk=(g,x,y,z,r,p,n=8)=>g.cyl(x,y,z,r,.038,p,{rx:PI/2,n})
 const label=(g,x,y,z,w,h,t,bg='#1e4438',ink='#fff2d5')=>g.print(x,y,z,w,h,Math.min(384,80+t.length*22),text(t,ink,bg),{glow:.12})
 const cover=(g,x,y,z,w,d,h=.11)=>g.cap(x,y,z,w,d,h,{nx:w>1.9?5:3,nz:2})
 // Ulrika. A lunch left on the bench, and the skis against the wall.
 function skiers(){
  const g=kit.at(...trailShelter),f=detail(g)
  for(const s of [-1,1]){
   const ski=g.at(-.94+.078*s,.43,.305,0,-.18,-.035*s)
   box(ski,0,.81,0,.13,1.68,.041,s===1?P.red:P.blue)
   ski.bar([0,1.63,0],[0,1.78,.086],.062,trim,5)
   box(ski,0,.68,.054,.106,.27,.078,P.iron)
   box(ski,0,1.28,.023,.13,.09,.015,trim)
   const pole=f.at(-.69+.044*s,.45,.28,0,-.23,-.025*s)
   pole.cyl(0,.66,0,.014,1.34,P.zinc,{n:5})
   pole.cyl(0,1.33,0,.03,.18,P.black,{n:6})
   pole.cyl(0,.135,0,.074,.025,P.iron,{n:7})
  }
  box(g,.16,.963,-.11,.61,.06,.47,linen)
  for(let i=-1;i<=1;i++){
   box(f,.16+i*.18,.995,-.11,.034,.004,.47,trim)
   box(f,.16,.996,-.11+i*.15,.61,.004,.019,trim)
  }
  const flask=f.at(.89,.94,-.13)
  flask.cyl(0,.17,0,.071,.34,green,{n:9})
  flask.cyl(0,.36,0,.073,.08,P.steel,{n:9})
  flask.cyl(-.2,.051,.035,.059,.11,P.red,{n:8})
  flask.cyl(-.2,.109,.035,.053,.008,bark,{n:8})
  box(flask,-.27,.057,.035,.053,.045,.02,P.red)
  // First aid box and a lantern with a carrying bail.
  box(g,1.004,1.45,.162,.463,.085,.075,P.wood)
  box(g,.91,1.45,.25,.4,.35,.12,green)
  box(g,.91,1.45,.32,.22,.07,.017,trim)
  box(g,.91,1.45,.32,.07,.22,.017,trim)
  const l=g.at(.83,1.95,.49)
  for(const s of [-1,1]){
   l.bar([s*.09,.03,0],[0,.25,0],.014,P.black,4)
   l.cyl(0,.075*s,0,.099,.034,P.iron,{n:7})
  }
  l.cyl(0,0,0,.073,.14,flame,{n:7})
 }
 function busStop(){
  const g=place('bus'),f=detail(g)
  post(g,0,0,3.05,P.zinc,.085)
  const panel=g.at(0,2.47,0,1.02)
  box(panel,0,0,0,.85,1.09,.088,P.blue)
  const bus=(c,W,H)=>{
   c.scale(W/168,H/154)
   c.fillStyle='#175289';c.fillRect(0,0,168,154)
   c.fillStyle='#faf8f1';c.fillRect(9,8,150,138)
   c.fillStyle='#182331';c.fillRect(40,26,88,96)
   for(const x of [44,107])c.fillRect(x,116,17,14)
   c.fillStyle='#faf8f1';c.fillRect(49,45,70,43);c.fillRect(62,31,44,7)
   c.fillStyle='#ffbc23';for(const x of [56,112]){c.beginPath();c.arc(x,106,7,0,7);c.fill()}
  }
  for(const s of [-1,1]){
   const q=panel.at(0,0,s*.046,s===1?0:PI)
   q.print(0,.14,0,.82,.75,168,bus,{glow:.14})
   label(q,0,-.37,0,.83,.26,'ULRIKA','#16518c')
  }
  cover(panel,0,.55,0,.86,.1,.07)
  box(g,0,1.37,.086,.51,.76,.105,green)
  g.print(0,1.37,.142,.456,.7,132,(c,W,H)=>{
   c.fillStyle='#fff9ed';c.fillRect(0,0,W,H)
   for(let i=0;i<8;i++){
    c.fillStyle=i?'#758589':'#c9441c'
    c.fillRect(7,8+i*23,W-14,i?3:12)
    if(i)for(const x of [9,40,72,103])c.fillRect(x,15+i*23,18,8)
   }
  })
  // Stop request, then the domed bin next to it.
  box(f,0,.86,.09,.14,.18,.1,P.yellow);disk(f,0,.87,.15,.046,P.red)
  const bin=g.at(.77,0,0)
  bin.cyl(0,.44,0,.278,.9,green,{n:9})
  bin.cyl(0,.93,0,.31,.16,green,{n:9,r2:.16})
  box(bin,0,.74,.266,.29,.12,.02,P.black)
  cover(bin,0,1,0,.33,.32,.07)
 }
 function folkArt(){
  const g=place('carving'),f=detail(g)
  // Carved out of the stump. Seen immediately after the timing gate.
  g.cyl(0,.76,0,.47,2.03,bark,{r2:.36,n:9})
  g.cyl(0,1.71,0,.45,.78,sawn,{r2:.4,n:9})
  g.cyl(0,2.49,0,.57,.99,linen,{r2:.044,n:9,rz:-.19})
  g.cyl(-.082,2.05,0,.554,.14,P.snow,{n:9,r2:.51})
  g.cyl(0,1.61,.46,.135,.38,sawn,{n:8,rx:1.75,r2:.09})
  for(const s of [-1,1]){
   disk(g,.173*s,1.795,.392,.089,P.black)
   disk(g,.166*s,1.79,.415,.04,flame)
   box(f,.2*s,1.91,.427,.25,.066,.059,bark,s*.17)
   g.bar([s*.32,.75,.19],[s*.46,1.18,.23],.113,P.wood,6)
  }
  g.cyl(0,1.1,.38,.04,.58,trim,{r2:.33,n:7})
  g.bar([.51,-.22,.28],[.48,1.89,.2],.04,P.wood,6)
  // Crossed skis and the sign of the winter trail.
  const k=place('ski')
  post(k,0,0,2.53,falu)
  for(const s of [-1,1])box(k,0,1.94,.11+.04*s,.12,1.83,.065,gold,.67*s)
  box(k,0,1.07,.116,1.55,.34,.091,green)
  label(k,0,1.07,.166,1.49,.32,'SKIDSPÅR')
  cover(k,0,1.24,.11,1.55,.11,.08)
 }
 function dairy(){
  const g=place('milk'),f=detail(g)
  for(const x of [-1.23,1.23]){
   post(g,x,-.32,1.82);post(g,x,.17,.89)
   g.bar([x,.07,.17],[-x,.87,.17],.063,sawn,4)
  }
  box(g,0,.93,-.14,2.82,.15,.85,P.wood)
  box(g,0,1.61,-.3,2.65,.32,.082,green)
  label(g,0,1.61,-.25,2.32,.29,'KÄVARPS MEJERI')
  cover(g,0,1.78,-.29,2.63,.19,.085)
  // Churns, each with a neck, a lid and carrying handles.
  for(const x of [-.89,-.42]){
   g.cyl(x,1.26,.004,.178,.55,P.dull,{n:9,r2:.16})
   g.cyl(x,1.57,.004,.16,.096,P.zinc,{n:9,r2:.109})
   g.cyl(x,1.64,.004,.136,.045,P.steel,{n:9})
   for(const s of [-1,1])box(f,x+s*.176,1.43,.004,.067,.095,.044,P.zinc)
  }
  cover(g,.7,1.006,-.1,1.28,.66,.107)
  // A retired cart wheel rests against the loading bench.
  const wheel=g.at(.61,.53,.305,0,-.13)
  wheel.mesh(new T.TorusGeometry(.49,.042,5,14),rust)
  for(let i=0;i<5;i++)box(wheel,0,0,0,.044,.98,.061,P.wood,i*PI/5)
  disk(wheel,0,0,.047,.122,P.iron)
  const h=place('hay')
  for(const x of [-2.5,0,2.5])post(h,x,-.125,2.09,bark)
  for(let i=0;i<3;i++){
   box(h,0,.48+.51*i,-.12,5.24,.445,.61,straw,i%2?-.028:.025)
   h.bar([-2.81,.59+.51*i,.196],[2.81,.48+.51*i,.196],.051,P.wood,5)
  }
  cover(h,0,1.749,-.115,5.28,.57,.15)
  const gate=place('gate')
  for(const s of [-1,1]){
   post(gate,s*1.48,-.4,1.55,falu,.21)
   cover(gate,s*1.48,1.56,-.4,.225,.225,.11)
   box(gate,0,1.17+s*.3,-.4,3.01,.106,.09,trim)
   gate.bar([s*1.46,.29,-.397],[0,1.13,-.39],.062,trim,4)
  }
  box(gate,0,1.41,-.315,1.65,.44,.12,falu)
  label(gate,0,1.41,-.246,1.61,.418,'KÄVARP','#832414')
 }
 // Dead timber, living undergrowth and the birds of the reserve.
 function woodland(){
  const g=place('snag')
  g.cyl(0,1.52,0,.32,3.8,bark,{n:7,r2:.22})
  g.bar([-.03,2,0],[-.83,3.92,.1],.13,bark,6)
  g.bar([0,2.4,0],[.75,2.8,-.25],.087,bark,6)
  for(let i=0;i<4;i++){
   const x=(i%2?.18:-.14)
   g.cyl(x,.73+i*.21,.245,.21,.122,rust,{n:7,r2:.17})
   g.cyl(x,.81+i*.21,.245,.186,.06,P.snow,{n:7})
  }
  // Black woodpecker, red crown and a cavity higher up.
  disk(g,0,3.02,.253,.099,P.black)
  g.cyl(.16,2.26,.354,.08,.51,P.iron,{n:7,r2:.141,rz:-.28})
  disk(g,.24,2.55,.39,.118,P.black)
  box(g,.233,2.65,.381,.148,.056,.075,P.red,.27)
  g.bar([.15,2.54,.38],[.036,2.49,.22],.025,brass,4)
  // Berries on arching stems. Three-dimensional, including the snow
  // on the forks and clusters at different depths.
  const bush=place('berries')
  for(let i=0;i<6;i++){
   const x=1.16*sin(i*2.35),y=1.31+.46*cos(i*2.5),z=.27*cos(i)
   bush.bar([x*.38,-.16,0],[x,y,z],.036,bark,4)
   bush.bar([x,y,z],[x+.33,y+.14,z],.024,bark,4)
   bush.bar([x,y+.027,z],[x+.28,y+.16,z],.021,P.snow,4)
   for(let j=0;j<3;j++)bush.mesh(new T.IcosahedronGeometry(.063),P.red,{x:x+.18+.085*j,y:y+.036-.067*(j%2),z})
  }
  const b=place('birch')
  for(const s of [-1,1]){
   const stem=b.at(.22*s,0,0,0,0,-s*.13)
   stem.cyl(0,2.38,0,.169,5.48,trim,{r2:.058,n:6})
   for(let i=0;i<7;i++)box(stem,.04*s*sin(i*5),.5+i*.54,.144-i*.012,.15,.062,.027,P.iron,.23*cos(i*5))
   stem.bar([0,3.1,0],[s*.86,4.48,-.41],.041,trim,5)
   stem.bar([s*.86,4.48,-.41],[s*1.07,3.89,-.39],.017,bark,4)
  }
  box(b,0,1.96,.21,.38,.54,.27,P.wood)
  box(b,0,2.26,.21,.46,.085,.38,green)
  cover(b,0,2.31,.21,.43,.34,.076)
  disk(b,0,2.036,.35,.069,P.black)
  b.bar([0,1.89,.32],[0,1.89,.49],.018,sawn,5)
  const stone=place('stone')
  box(stone,0,.29,0,1.24,.76,.61,P.concrete)
  stone.cyl(0,1.18,0,.555,1.23,P.kerb,{n:4,ry:PI/4,r2:.412})
  disk(stone,0,1.78,0,.3,P.kerb,10)
  box(stone,0,1.23,.335,.662,.86,.074,P.iron)
  label(stone,0,1.23,.374,.649,.8,'¼','#292f35','#f4bd40')
  cover(stone,0,1.81,0,.57,.53,.17)
  const food=place('feeder')
  for(const s of [-1,1]){
   post(food,s*.89,0,2.04,bark)
   box(food,0,2.14,s*.29,2.41,.106,.75,P.wood)
  }
  box(food,0,.891,0,1.91,.54,.51,straw)
  for(let i=-4;i<=4;i++)box(food,i*.215,.91,.291,.06,.79,.07,sawn,.05*sin(i))
  box(food,0,.498,.28,2,.095,.15,P.wood)
  cover(food,0,2.2,0,2.42,1.31,.22)
  post(food,-1.47,0,1.23,P.wood)
  box(food,-1.47,1.34,0,.269,.23,.269,trim)
 }
 function forestry(){
  const g=place('timber'),f=detail(g)
  // A stack of freshly sawn boards on spacers, cinched down with straps.
  for(const x of [-1.27,1.27])box(g,x,.24,-.36,.3,.49,1.06,bark)
  for(let i=0;i<5;i++)box(g,.058*sin(i*3),.56+i*.149,-.34,3.72,.123,.932,sawn)
  for(const x of [-1.26,1.26]){
   box(g,x,.838,-.34,.075,.82,.955,green)
   box(f,x,.82,.14,.123,.117,.035,P.zinc)
  }
  cover(g,-.748,1.22,-.34,2.2,.912,.125)
  // Chainsaw lying across one end. Top handle, guide bar and chain.
  box(g,1.32,1.385,-.08,.46,.296,.26,P.orange)
  box(g,1.29,1.59,-.079,.36,.119,.149,P.iron)
  box(g,.74,1.338,-.06,.782,.124,.048,P.iron)
  box(g,.75,1.338,-.058,.749,.089,.056,P.zinc)
  for(const x of [1.124,1.161])box(f,x,1.456,.056,.026,.29,.032,P.black)
  box(g,1.74,1.438,-.119,.221,.442,.222,P.red)
  box(f,1.79,1.688,-.119,.089,.064,.1,P.black)
  const q=place('store')
  // Reel with a centre spindle and a loose end of cable.
  for(const s of [-1,1])disk(q,-.57,.82,s*.365,.78,P.wood,14)
  q.cyl(-.57,.82,0,.58,.72,P.iron,{n:10,rx:PI/2})
  disk(q,-.57,.82,.393,.245,P.zinc)
  disk(q,-.57,.82,.415,.088,P.black)
  for(let i=0;i<6;i++)disk(detail(q),-.57+.43*cos(i*PI/3),.82+.43*sin(i*PI/3),.385,.029,P.iron,5)
  q.bar([-.05,1,.04],[.49,.15,.1],.033,P.iron,5)
  post(q,.76,0,2.06,green)
  box(q,.76,1.76,0,.61,.077,.133,P.wood)
  box(q,.76,1.382,.08,.53,.756,.103,P.orange)
  for(const i of [1.17,1.356])box(q,.76,i,.136,.517,.078,.016,P.reflex)
  q.cyl(.76,2.07,0,.18,.16,P.yellow,{r2:.092,n:9})
  box(q,.76,2.021,.17,.33,.041,.19,P.yellow)
  const h=place('buck')
  for(const x of [-.78,.78])for(const s of [-1,1])h.bar([x+s*.065,-.14,-.27-s*.42],[x+s*.065,1.4,-.27+s*.34],.069,P.wood,4)
  h.cyl(0,1.05,-.27,.194,2.817,bark,{n:8,rz:PI/2})
  h.cyl(1.416,1.05,-.27,.158,.019,sawn,{n:8,rz:PI/2})
  cover(h,-.48,1.236,-.27,1.6,.24,.084)
  // An axe left in the next round.
  h.cyl(1.91,.33,-.32,.314,.901,bark,{n:8})
  h.cyl(1.91,.784,-.32,.29,.034,sawn,{n:8})
  box(h,1.92,.861,-.32,.286,.22,.11,P.iron,.145)
  h.bar([1.94,.91,-.32],[2.43,1.47,-.32],.042,sawn,6)
 }
 function natureTrail(){
  const g=place('honey'),f=detail(g)
  for(const s of [-1,1])post(g,s*.72,-.15,2.12,green)
  box(g,0,1.059,-.11,1.92,.102,.626,sawn)
  box(g,0,1.931,-.13,1.82,.452,.156,P.yellow)
  label(g,0,1.931,-.042,1.77,.426,'HONUNG','#efbf41','#36211c')
  cover(g,0,2.16,-.13,1.835,.21)
  for(let i=0;i<5;i++){
   const x=-.508+i*.186
   g.cyl(x,1.25,0,.079,.26,brass,{n:7})
   g.cyl(x,1.379,0,.087,.044,green,{n:7})
   box(f,x,1.242,.077,.119,.084,.013,trim)
  }
  box(g,.529,1.27,0,.279,.32,.249,P.red)
  box(g,.529,1.347,.13,.186,.036,.012,P.black)
  const hive=place('hive')
  for(let i=0;i<4;i++){
   box(hive,0,.23+.313*i,0,1,.305,.691,i%2?P.yellow:sawn)
   box(hive,0,.28+.313*i,.358,.448,.041,.044,bark)
  }
  box(hive,0,.57,.423,.617,.056,.256,P.wood)
  box(hive,0,1.375,0,1.16,.104,.847,P.zinc)
  cover(hive,0,1.431,0,1.144,.83,.197)
  const b=place('birds')
  for(const s of [-1,1])post(b,s*.844,0,2.42,green)
  box(b,0,1.64,.01,1.76,1.411,.162,P.wood)
  box(b,0,2.39,.03,2.073,.115,.61,green)
  cover(b,0,2.45,.03,2.08,.61,.167)
  label(b,0,2.117,.106,1.591,.279,'PACKARP')
  b.print(0,1.492,.106,1.589,.909,320,(c,W,H)=>{
   c.fillStyle='#efeada';c.fillRect(0,0,W,H)
   c.save();c.translate(W*.044,H*.194);c.scale(W*.005,H*.009);c.fillStyle='#442d22';elk(c);c.restore()
   c.fillStyle='#2e4833';c.textAlign='left';c.font='bold '+H*.153+'px Arial'
   c.fillText('ÄLG',W*.532,H*.295)
   c.font=H*.092+'px Arial'
   for(const [i,t] of ['Går i gryningen','och skymningen.','Håll avstånd.'].entries())c.fillText(t,W*.532,H*(.5+.154*i),W*.446)
  })
  // Sighting scope through a gap in the spruces.
  post(b,1.34,.03,1.386,P.dull,.097)
  b.cyl(1.34,1.479,.025,.113,.671,green,{n:8,rx:1.425,r2:.064})
  disk(b,1.34,1.526,.36,.056,P.black)
 }
 function marsh(){
  const g=place('drain')
  box(g,0,.39,-.07,1.612,1.1,.551,P.kerb)
  disk(g,0,.441,.214,.493,P.dull,14)
  disk(g,0,.441,.243,.407,P.black,14)
  for(const x of [-.235,0,.235])box(g,x,.45,.27,.037,.942,.041,P.zinc)
  g.icicles([-.38,.77,.29],[.38,.77,.29],7,.35,18)
  cover(g,0,.954,-.061,1.613,.559,.179)
  // A boardwalk over the deep ditch on the edge of Trollmossen. The
  // road remains on its original bed. Keep the deck behind the bank.
  const b=place('bog').at(-.63,0,-.498)
  for(const s of [-1,1]){
   box(b,0,.465,s*.364,3.737,.17,.146,bark)
   for(const x of [-1.77,0,1.77]){
    post(b,x,s*.364,s===1?1.54:.561)
    if(s===1)box(b,x,1.449,.364,.134,.113,.132,P.reflex)
   }
  }
  for(let i=0;i<14;i++)box(b,-1.75+i*.269,.606,0,.257,.122,.97,i%3?sawn:P.wood)
  for(const s of [-1,1]){
   b.bar([0,1.372,.364],[.87*s,1.197,.364],.028,reed,5)
   b.bar([.87*s,1.197,.364],[1.77*s,1.372,.364],.028,reed,5)
  }
  cover(b,-.531,.669,-.213,2.38,.427,.084)
  // Reed heads and bent stalks in two clusters below the planks.
  for(let i=0;i<(coarse?10:13);i++){
   const h=.829+.325*cos(i*2.7),x=(i%2?1:-1)*(.541+.094*i),z=.547+.087*sin(i)
   const head=b.at(x,0,z,0,0,.214*sin(i*3.47))
   head.cyl(0,h*.5,0,.016,h,reed,{n:4,caps:0})
   head.cyl(0,h+.111,0,.047,.259,rust,{n:5})
   head.bar([0,.31,0],[.14,.745,-.047],.022,reed,4)
  }
  box(b,-1.49,1.16,.145,.194,2.851,.087,trim)
  for(let i=0;i<8;i++)box(b,-1.49,.927+i*.2,.2,i%2?.089:.184,.087,.015,P.red)
  const w=place('wind')
  post(w,0,0,4.27,P.dull,.068)
  w.cyl(0,4.29,0,.081,.12,gold,{n:8})
  for(let i=0;i<5;i++){
   const r=.281-.037*i
   w.cyl(.17+i*.339,3.91-.052*i-.021*i*i,0,r,.379,i%2?trim:linen,{n:8,rz:PI/2-.15-.12*i,r2:r-.037,caps:0})
  }
  const station=place('station')
  post(station,0,0,2.074,P.iron)
  box(station,0,2.151,0,1.78,.575,.185,green)
  label(station,0,2.151,.103,1.729,.541,'ULRIKA','#16528c')
  cover(station,0,2.442,0,1.78,.206)
  // Public thermometer with a visible column below freezing.
  box(station,0,1.161,.099,.311,1.191,.125,trim)
  box(station,0,.762,.174,.039,.327,.019,P.red)
  for(let i=0;i<9;i++)box(station,.064,.672+i*.117,.177,.084,.016,.018,P.iron)
 }
 function sawmill(){
  const [x,z,w,d,h]=halls.mill,g=kit.at(x-w,0,z,-PI/2)
  // Cyclone, outlet and collection hopper beside the loading door.
  const fan=g.at(-3.943,0,.461)
  fan.cyl(0,4.336,0,.607,1.084,P.zinc,{n:10})
  fan.cyl(0,3.098,0,.099,1.414,P.dull,{n:10,r2:.608})
  fan.cyl(0,2.146,0,.107,.52,P.iron,{n:8})
  fan.cyl(0,4.996,0,.608,.268,P.dull,{n:10,r2:.214})
  fan.cyl(0,5.63,0,.206,1.057,P.zinc,{n:9})
  fan.cyl(0,6.148,0,.367,.125,P.iron,{n:9,r2:.159})
  fan.bar([0,4.454,0],[1.361,4.454,0],.192,P.dull,8)
  fan.bar([1.361,4.454,0],[1.569,4.454,-.552],.193,P.dull,8)
  box(fan,0,1.004,0,1.349,1.677,.897,green)
  for(const y of [.44,1.521])box(fan,0,y,0,1.38,.097,.94,P.dull)
  label(fan,0,1,.459,.97,.416,'SPÅN')
  // Emergency stop and wall-mounted circular saw emblem.
  box(g,2.879,1.367,.184,.262,.44,.144,P.yellow)
  disk(g,2.879,1.409,.281,.092,P.red)
  const blade=g.at(3.88,3.313,.192)
  disk(blade,0,0,0,.703,P.zinc,16)
  for(let i=0;i<14;i++){
   const a=i*PI/7
   box(blade,.641*sin(a),.641*cos(a),0,.237,.225,.025,P.zinc,.62-a)
  }
  disk(blade,0,0,.035,.212,falu)
  disk(blade,0,0,.057,.091,brass)
  const q=kit.at(x,0,z-d,PI)
  box(q,0,h-.832,.252,15.662,.279,.35,P.iron)
  for(const y of [h-.681,h-.976])box(q,0,y,.252,15.76,.074,.542,P.yellow)
  const lift=q.at(2,0,.478)
  box(lift,0,3.886,0,1.041,.371,.4,P.orange)
  for(const s of [-1,1]){
   disk(lift,s*.349,4.093,.104,.134,P.iron)
   lift.bar([s*.18,3.827,0],[s*.058,2.33,0],.023,P.iron,5)
  }
  disk(lift,0,2.359,0,.189,P.yellow)
  lift.tube([[0,2.238,0],[0,2.038,0],[.173,1.846,0],[.306,2.006,0]],.045,rust,{n:5})
  box(q,-4,1.447,.101,1.22,2.838,.114,green)
  box(q,-4,2.108,.17,.89,.73,.027,P.warm)
  box(q,-4.417,1.266,.212,.118,.049,.097,brass)
  label(q,-4,3.374,.101,2.476,.5,'VIRKESINTAG')
 }
 function hamlets(){
  const [x,z,w]=halls.school,g=kit.at(x+w,0,z,PI/2)
  // Schoolyard hoop, square target, cord net and a small wall bell.
  const board=g.at(-1.85,3.061,.144)
  box(board,0,0,0,1.875,1.141,.135,trim)
  board.quad(0,-.133,.075,.673,.479,P.red)
  board.quad(0,-.133,.078,.602,.414,trim)
  board.mesh(new T.TorusGeometry(.242,.021,5,14),P.orange,{rx:PI/2,z:.357,y:-.367})
  box(board,0,-.368,.116,.14,.054,.116,P.orange)
  for(let i=0;i<9;i++){
   const a=i*2*PI/9
   board.bar([.242*sin(a),-.367,.357+.242*cos(a)],[.15*sin(a+.33),-.722,.357+.15*cos(a+.33)],.009,trim,4)
  }
  const bell=g.at(1.81,3.55,.254)
  box(bell,0,.391,-.064,.133,.119,.586,P.iron)
  bell.cyl(0,.122,.09,.313,.439,brass,{n:9,r2:.113})
  bell.cyl(0,-.125,.09,.341,.087,brass,{n:9})
  bell.cyl(0,-.197,.09,.053,.17,P.iron,{n:6})
  bell.bar([.02,-.181,.09],[.377,-2.116,.068],.018,reed,4)
  // The school noticeboard and a pair of parked kick scooters.
  box(g,-1.918,1.524,.131,1.84,.93,.112,green)
  label(g,-1.918,1.737,.196,1.558,.318,'SPORTLOV')
  for(let i=-1;i<=1;i++)box(g,-1.918+i*.451,1.334,.2,.29,.315,.019,i?trim:P.yellow,.12*i)
  for(const s of [-1,1]){
   const q=g.at(.253,.25,.408+.214*s)
   for(const a of [-1,1])disk(q,a*.416,.017,0,.116,P.rubber)
   box(q,0,.014,0,.796,.064,.112,s===1?P.red:P.blue)
   q.bar([.434,.027,0],[.311,1.044,0],.035,P.zinc,6)
   box(q,.308,1.048,0,.066,.066,.356,P.iron)
  }
  const [a,b,c]=halls.tower,t=kit.at(a-c,0,b,-PI/2)
  // West portal, round stained glass, wooden leaves and iron straps.
  disk(t,0,2.452,.092,1.207,P.concrete,18)
  box(t,0,1.283,.111,2.407,2.529,.161,P.concrete)
  disk(t,0,2.414,.236,.973,green,18)
  for(const s of [-1,1]){
   box(t,s*.481,1.25,.236,.947,2.427,.053,green)
   for(const y of [.456,2.21])box(t,s*.691,y,.273,.584,.093,.027,P.iron)
   disk(t,s*.173,1.32,.293,.074,brass)
   box(t,s*1.72,2.348,.203,.326,.54,.317,P.iron)
   box(t,s*1.72,2.348,.322,.269,.405,.159,flame)
   t.cyl(s*1.72,2.72,.221,.324,.255,P.iron,{n:5,r2:.039})
  }
  kit.light(a-c-.86,2.74,b,.53,1)
  disk(t,0,5.033,.092,1.012,P.concrete,16)
  disk(t,0,5.033,.129,.892,P.iron,16)
  for(let i=0;i<8;i++){
   const r=i*PI/4
   disk(t,.575*cos(r),5.033+.575*sin(r),.17,.196,i%2?P.warm:paint(0x6799ad,.4,0,'light',{night:1.55}))
  }
  disk(t,0,5.033,.17,.293,flame)
  box(t,0,2.866,.271,.031,.751,.027,brass)
  box(t,0,2.941,.271,.513,.067,.027,brass)
  // Hayloft ladder on one barn, a pitchfork and horseshoe on the other.
  const [u,v,width]=halls.hay,l=kit.at(u+width,0,v,PI/2)
  for(const s of [-1,1])l.bar([s*.368,.06,1.046],[s*.368,5.357,.123],.055,sawn,4)
  for(let i=0;i<13;i++)box(l,0,.382+.392*i,.989-.068*i,.759,.078,.057,P.wood)
  const [m,n,p]=halls.barn,r=kit.at(m+p,0,n,PI/2)
  r.bar([1.416,.49,.247],[1.66,2.32,.121],.042,P.wood,6)
  box(r,1.416,.616,.247,.518,.077,.068,P.iron)
  for(let i=-2;i<=2;i++)box(r,1.416+i*.123,.421,.247,.031,.35,.041,P.iron)
  r.mesh(new T.TorusGeometry(.637,.084,6,16,PI*1.42),P.iron,{y:3.481,z:.172,rz:PI*.794})
 }
 skiers();busStop();folkArt();dairy();woodland();forestry();natureTrail();marsh();sawmill();hamlets()
}
