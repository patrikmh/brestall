import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {furnitureFront,travFront,showroomFront,showroomMetal} from './neighbours.js'
import {halls,limit,lines,heaps,polygon,guards} from './site.js'
import {skogen} from './bana.js'
import * as ulrika from './ulrika.js'
import {elk} from './outskirts.js'

// The roads and what lies along them: marker sticks, signs, rails, the bank
// with a barrier where the track ends, and the neighbours' buildings.
const {sin,cos,PI,min,max,abs,hypot,floor,atan2,sqrt}=Math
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
  const way=lines.find(l=>l.name==='Ulrikarundan').line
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
 guards.forEach(([x,z,half,yaw,s],n)=>{
  const l=half*2,i=n+1;kit.at(x,at(x,z)*.3,z,yaw).pliant({id:'guard'+n,soft:.62},g=>{
   // The W profile: two waves in one strip. It can be bent, so it has points
   // along the way.
   const wave=(lift,flip)=>g.sheet([-l/2-.02,-l/6,l/6,l/2+.02].map(z=>[[.0,.45],[.055,.49],[.055,.555],[0,.6],[0,.65],[.055,.695],[.055,.76],[0,.8]].map(([x,y])=>[x*s-lift*s,y,z])),P.dull,{flip})
   wave(0,s<0);wave(.004,s>0)
   g.box(-.07*s,.38,0,.1,.86,.06,P.dull);g.cap(.02*s,.8,0,.1,l,.07,{nx:2,nz:4,over:.02});if(i%3===1)g.box(.06*s,.625,0,.02,.09,.07,P.reflex)
  })
 })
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
 // Lumps of packed snow with a few flat faces and blunt edges.
 const clod=v=>kit.prototype(p=>{
  let k=v*977+31;const die=()=>(k=(k*9301+49297)%233280)/233280-.5,m=coarse?5:7,n=coarse?11:13
  const cuts=Array.from({length:10},(_,i)=>{const y=1-2*(i+.5)/10,s=sqrt(1-y*y),a=i*2.4+v,q=[cos(a)*s+.5*die(),y+.4*die(),sin(a)*s+.5*die()],l=hypot(...q);return [...q.map(c=>c/l),.36+.16*die()]})
  const far=(x,y,z)=>{let sum=Math.exp(-.60*20);for(const [a,b,c,d] of cuts){const f=a*x+b*y+c*z;if(f>.1)sum+=Math.exp(-20*min(3,d/f))}return -Math.log(sum)/20}
  p.sheet(Array.from({length:m+1},(_,j)=>{const t=j/m*PI;return Array.from({length:n+1},(_,i)=>{const a=(i%n)/n*2*PI,d=[cos(a)*sin(t),cos(t),sin(a)*sin(t)],r=far(...d)*(1+.05*sin(a*4+t*5+v));return [d[0]*r*1.2,d[1]*r*.92,d[2]*r]})}),P.lump)
 }),shapes=[clod(0),clod(1),clod(3)],piles=[[],[],[]]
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
 kit.clods=piles.map((list,i)=>kit.repeat(shapes[i],list,{tones:[0xf0f3f6,0xe2e6ea,0xf6f8fa,0xe7e8e6],cast:false,fine:true,near:coarse?42:75,most:coarse?70:200}))
 // ── Neighbours ──
 const render=paint(0xdcd3bd,.85,0,'render'),tile=paint(0x8c3b26,.8,0,'tiles'),trim=paint(0xe9e6dc,.6),grey=paint(0x9aa2a6,.5,.3,'cladding'),dark=paint(0x3a4249,.45,.3),falu=paint(0x7c1f18,.85,0,'wood')
 // A gabled hall. The ridge runs along x.
 function gabled([x,z,w,d,h],wall,roof,rise,over=.7){
  const g=kit.at(x,0,z)
  g.box(0,.25,0,w*2+.06,.5,d*2+.06,P.concrete,{r:.02});const seg=Math.round(w/3)
  for(const s of [-1,1]){
   g.sheet([0,h/2,h].map(y=>Array.from({length:seg+1},(_,i)=>[-w+2*w*i/seg,y,s*d])),wall,{flip:s<0})
   g.sheet([[[s*w,0,-d],[s*w,0,0],[s*w,0,d]],[[s*w,h,-d],[s*w,h,0],[s*w,h,d]],[[s*w,h,-d],[s*w,h+rise,0],[s*w,h,d]]],wall,{flat:true,flip:s>0})
   // Tiles show at the verge, the rest lies under snow with a hollow by the ridge.
   g.sheet([[-w-over,w+over].map(a=>[a,h-over*rise/d,s*(d+over)]),[-w-over,w+over].map(a=>[a,h+rise+.06,0])],roof,{flip:s<0});g.sheet([[-w-over,w+over].map(a=>[a,h-over*rise/d-.14,s*(d+over)]),[-w-over,w+over].map(a=>[a,h+rise-.08,0])],trim,{flip:s>0})
   const a=atan2(rise,d),l=hypot(rise,d+over);g.cap(0,h+rise/2-over*rise/d/2+.1,s*(d+over)/2,w*2+over*1.7,l*.97,.34,{rx:s*a,cell:1.5});g.box(0,h-over*rise/d-.06,s*(d+over+.05),w*2+over*2,.14,.14,P.dull)
   g.at(0,0,0).icicles([-w-over,h-over*rise/d-.13,s*(d+over+.08)],[w+over,h-over*rise/d-.13,s*(d+over+.08)],Math.round(w*(coarse?.8:2)),.55,x+s);for(const q of [-1,1])g.cyl(q*(w-.3),h/2,s*(d+.07),.05,h,P.dull,{n:8})
  }
  g.box(0,h+rise+.14,0,w*2+over*1.9,.1,.3,roof);return g
 }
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
 if(skogen){village();return}
 cottage(halls.cottage,falu);barn(halls.barn)
 // The hamlets along the way round, and the church in Ulrika.
 function village(){
  const coat={falu,vit:paint(0xdedcd0,.8,0,'wood'),gul:paint(0xc99a3e,.82,0,'wood')},white=paint(0xe2dfd4,.85,0,'render'),slate=paint(0x2a2d31,.7,.1)
  for(const [name,hall] of Object.entries(halls)){
   if(name==='church'||name==='tower')continue
   if(/barn|hay|mill$/.test(name))barn(hall);else cottage(hall,coat[ulrika.coats[name]],name==='cottage'||name==='yellow')
  }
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
