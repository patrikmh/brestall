import {paint,paints as P,lettering} from './yardkit.js'
import {halls,limit,lines,heaps,polygon,follow} from './site.js'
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
    for(const s of [-1,1]){const u=x+nx*s*(aw/2+.75),v=z+nz*s*(aw/2+.75);if(plan.paved(u,v)>.45&&inside(u,v)>-30)sticks.push([u,at(u,v)*.4,v,rand()*6,1,.05*(rand()-.5),.07*(rand()-.5)])}
   }
   gone-=l
  }
 }
 kit.repeat(stick,sticks)
 // ── Signs. Heading 0 faces south. ──
 const metal=shape=>(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#8f979c';c.beginPath();shape(c,W,H);c.fill()}
 const backs={plain:metal((c,W,H)=>c.rect(0,0,W,H)),round:metal((c,W,H)=>c.arc(W/2,H/2,W/2-1,0,7)),yield:metal((c,W,H)=>{c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W/2,H)}),warn:metal((c,W,H)=>{c.moveTo(0,H);c.lineTo(W,H);c.lineTo(W/2,0)})}
 function sign(x,z,ry,plates){
  const g=kit.at(x,at(x,z)*.35,z,ry),f=g.at(0,0,0).fine();g.cyl(0,1.55,0,.032,3.2,P.zinc,{n:8});f.cap(0,3.15,0,.08,.08,.05,{nx:2,nz:2,over:.01})
  for(const {y,w,h,px=256,draw,shape,glow=.1} of plates){
   if(!shape){g.box(0,y,.045,w+.02,h+.02,.02,P.dull,{r:.004});f.cap(0,y+h/2+.01,.045,w,.06,.07,{nz:2,nx:max(3,Math.round(w*5)),over:.015})}
   g.print(0,y,.058,w,h,px,draw,{glow,rough:.3});g.print(0,y,.03,w,h,64,backs[shape??'plain'],{ry:PI})
   for(const s of [-.3,.3])f.box(0,y+h*s,.022,w*.5,.03,.03,P.zinc)
  }
 }
 const street=name=>({y:2.75,w:.32+name.length*.115,h:.24,px:Math.round(130+name.length*46),draw:(c,W,H)=>text(name,'#ffffff','#1c5fae')(c,W,H)})
 const limit30=v=>({y:2.35,w:.62,h:.62,shape:'round',draw:(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.arc(W/2,H/2,W/2-2,0,7);c.fillStyle='#c4211c';c.fill();c.beginPath();c.arc(W/2,H/2,W*.385,0,7);c.fillStyle='#ffd21f';c.fill();c.fillStyle='#14161a';c.font='900 '+H*.46+'px Arial';c.textAlign='center';c.fillText(v,W/2,H*.665)}})
 const yieldTo={y:2.3,w:.86,h:.76,shape:'yield',draw:(c,W,H)=>{c.clearRect(0,0,W,H);const t=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(q*1.73,q);c.lineTo(W-q*1.73,q);c.lineTo(W/2,H-q*2);c.closePath();c.fill()};t(2,'#c4211c');t(W*.085,'#ffd21f')}}
 // Beware of the moose, and for how far.
 const beware={y:2.62,w:.92,h:.80,shape:'warn',px:320,draw:(c,W,H)=>{c.clearRect(0,0,W,H);const t=(q,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(W/2,q*2);c.lineTo(W-q*1.73,H-q);c.lineTo(q*1.73,H-q);c.closePath();c.fill()};t(2,'#c4211c');t(W*.078,'#ffd21f');c.save();c.translate(W*.285,H*.425);c.scale(W*.0044,W*.0044);c.fillStyle='#14161a';elk(c);c.restore()}}
 const stretch=text_=>({y:2.05,w:.72,h:.26,px:220,draw:(c,W,H)=>{c.fillStyle='#14161a';c.fillRect(0,0,W,H);c.fillStyle='#ffd21f';c.fillRect(5,5,W-10,H-10);c.fillStyle='#14161a';c.textAlign='center';c.font='bold '+H*.62+'px Arial';c.fillText(text_,W/2,H*.72,W-26)}})
 const wayTo=(word,arrow)=>({y:2.55,w:2.5,h:.42,px:640,draw:(c,W,H)=>{text('','#ffffff','#1c5fae')(c,W,H);c.fillStyle='#fff';c.font='bold '+H*.6+'px Arial';c.textAlign=arrow<0?'right':'left';c.fillText(word,arrow<0?W-24:24,H*.71,W-H*1.5);c.save();c.translate(arrow<0?H*.62:W-H*.62,H/2);c.rotate(arrow<0?-PI/2:PI/2);c.beginPath();c.moveTo(0,-H*.33);c.lineTo(H*.25,-.02*H);c.lineTo(H*.085,-.02*H);c.lineTo(H*.085,H*.32);c.lineTo(-H*.085,H*.32);c.lineTo(-H*.085,-.02*H);c.lineTo(-H*.25,-.02*H);c.fill();c.restore()}})
 sign(-91.4,133.6,0,[street('Runvägen')]);sign(-80.4,-70,PI/2,[street('Runvägen'),{...limit30('30'),y:2.2}]);sign(90,131.4,0,[street('Hedvägen')]);sign(110.8,108.4,-PI/2,[street('Hedvägen'),{...limit30('50'),y:2.2}]);sign(-40.6,-216.4,-.55,[street('Bygdevägen')]);sign(261.6,31.8,PI,[street('Hedvägen')])
 sign(-81.4,135.4,PI,[yieldTo]);sign(94.4,126,PI,[yieldTo]);sign(-28.8,150.2,0,[yieldTo]);sign(108.2,99.2,PI/2,[yieldTo]);sign(251,44.6,-PI/2,[yieldTo])
 sign(63.6,30.6,-PI/2,[wayTo('Macken 24 h',1)]);sign(88.6,56.8,-2.2,[wayTo('Depot',-1),{...wayTo('Macken',1),y:2.05}]);sign(112.2,129.6,-.2,[wayTo('Depot  P',-1),{...wayTo('Macken',1),y:2.05}]);sign(-70.6,68.8,0,[{y:2.45,w:1.1,h:.8,px:320,draw:(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#1c5fae';c.fillRect(8,8,W-16,H-16);c.fillStyle='#fff';c.font='900 '+H*.52+'px Arial';c.textAlign='center';c.fillText('P',W*.24,H*.68);c.font='bold '+H*.24+'px Arial';c.fillText('LASTBIL',W*.66,H*.6,W*.56)}}])
 sign(-80.9,96.5,0,[beware,stretch('0–1 km')]);sign(-90.3,-29,PI,[beware,stretch('0–1 km')]);sign(-97.6,-185.4,-2.1,[beware]);sign(156.6,31.4,PI*.98,[{...wayTo('Hedsjön',1),w:1.9,px:480,y:2.3}])
 // ── Steel rails where the bend is tight and along the big road ──
 function rail(pts,s){
  const line=follow(pts.map(p=>[...p,0]),2)
  for(let i=1;i<line.length;i++){
   const [ax,az]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az),g=kit.at((ax+bx)/2,at(ax,az)*.3,(az+bz)/2,atan2(bx-ax,bz-az))
   // The W profile: two waves in one strip.
   g.sheet([-l/2-.02,l/2+.02].map(z=>[[.0,.45],[.055,.49],[.055,.555],[0,.6],[0,.65],[.055,.695],[.055,.76],[0,.8]].map(([x,y])=>[x*s,y,z])),P.dull,{flip:s<0});g.sheet([-l/2-.02,l/2+.02].map(z=>[[.0,.45],[.055,.49],[.055,.555],[0,.6],[0,.65],[.055,.695],[.055,.76],[0,.8]].map(([x,y])=>[x*s-.004*s,y,z])),P.dull,{flip:s>0})
   g.box(-.07*s,.38,0,.1,.86,.06,P.dull);g.cap(.02*s,.8,0,.1,l,.07,{nx:2,nz:4,over:.02});if(i%3===1)g.box(.06*s,.625,0,.02,.09,.07,P.reflex)
  }
 }
 rail([[263.4,42],[261,60],[252,79],[234,96.4],[210,106.4]],-1);rail([[263.8,-170],[267.6,-120],[273.4,-52],[274.6,-22]],1);rail([[113,146.8],[150,146.6],[186,146.4]],-1)
 // ── Where the track ends ──
 const stop=paint(0xc32a20,.45),band=(g,w)=>{for(let i=0;i<w/.5;i++)g.box(-w/2+.25+i*.5,1.02,0,.49,.3,.035,i%2?P.reflex:stop,{r:.006});for(const s of [-1,1]){g.box(s*(w/2-.5),.5,0,.06,1.1,.06,P.zinc);g.box(s*(w/2-.5),.05,0,.1,.1,.9,P.rubber);const l=g.at(s*(w/2-.5),1.28,0);l.cyl(0,0,0,.1,.09,paint(0xffa614,.3,0,'light',{night:5}),{rx:PI/2,n:14});l.box(0,-.09,0,.14,.1,.1,P.black)}g.cap(0,1.17,0,w,.05,.06,{nz:2,nx:Math.round(w*3),over:.01})}
 for(const {line,kind} of lines){
  if(kind==='trail'||kind==='lane')continue
  for(let i=1;i<line.length;i++){
   const [ax,az,w]=line[i-1],[bx,bz]=line[i],a=polygon(limit,ax,az),b=polygon(limit,bx,bz)
   if(a>0===b>0)continue
   let lo=0,hi=1;for(let n=0;n<18;n++){const m=(lo+hi)/2;polygon(limit,ax+(bx-ax)*m,az+(bz-az)*m)>0===a>0?lo=m:hi=m}
   const l=hypot(bx-ax,bz-az),s=a>0?1:-1,x=ax+(bx-ax)*lo+(bx-ax)/l*s*.9,z=az+(bz-az)*lo+(bz-az)/l*s*.9,ry=atan2((bx-ax)*s,(bz-az)*s)
   // Two or three trestles across the road, in front of the snow.
   const g=kit.at(x,0,z,ry),n=Math.round(w/3.6);for(let j=0;j<n;j++)band(g.at((j-(n-1)/2)*w/n,0,.25*(j%2)),w/n-.35)
   g.box(0,1.95,-.1,.08,2,.08,P.zinc);g.print(0,2.35,-.04,1.7,.52,512,(c,W,H)=>{c.fillStyle='#ffd21f';c.fillRect(0,0,W,H);c.strokeStyle='#c4211c';c.lineWidth=12;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#14161a';c.font='900 78px Arial';c.textAlign='center';c.fillText('AVSTÄNGT',W/2,106,W-60)},{glow:.35})
  }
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
 for(let i=0;i<limit.length;i++){
  const [ax,az]=limit[i],[bx,bz]=limit[(i+1)%limit.length],l=hypot(bx-ax,bz-az)
  for(let j=0;j<l/(coarse?5:2.4);j++){const t=rand(),x=ax+(bx-ax)*t,z=az+(bz-az)*t,o=.3+1.9*rand(),nx=(bz-az)/l,nz=-(bx-ax)/l,s=polygon(limit,x+nx,z+nz)>0?1:-1;if(plan.paved(x,z)<4||rand()<.2)drop(x+nx*s*o,z+nz*s*o,.1+.5*rand()**2.4)}
 }
 for(let i=0;i<(coarse?160:420);i++){
  const {line,kind}=lines[floor(rand()*lines.length)];if(kind==='trail')continue
  const j=1+floor(rand()*(line.length-1)),[ax,az,w]=line[j-1],[bx,bz]=line[j],t=rand(),l=hypot(bx-ax,bz-az),s=rand()<.5?-1:1,o=w/2+.1+1.1*rand(),x=ax+(bx-ax)*t-(bz-az)/l*s*o,z=az+(bz-az)*t+(bx-ax)/l*s*o
  if(plan.paved(x,z)>-.3&&inside(x,z)>-20)drop(x,z,.06+.26*rand()**2)
 }
 piles.forEach((list,i)=>kit.repeat(shapes[i],list,{tones:[0xf0f3f6,0xe2e6ea,0xf6f8fa,0xe7e8e6],cast:false,fine:true,near:coarse?42:75,most:coarse?70:200}))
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
 for(const [n,b] of [halls.furniture,halls.furnitureSouth].entries()){
  const [x,z,w,d,h]=b,g=gabled(b,render,tile,4.6)
  // Show windows towards Runvägen.
  for(const u of [-6.6,-2.2,2.2,6.6])if(abs(u)<d-1.6){rooms.pane(x+w+.03,1.75,z+u,3.6,2.7,PI/2,4,{seed:u+n*9,deep:9,level:1.3});const q=g.at(w+.04,1.75,u,PI/2);for(const s of [-1.8,0,1.8])q.box(s,0,.03,.1,2.8,.1,dark);for(const s of [-1,1])q.box(0,s*1.38,.03,3.7,.1,.1,dark)}
  g.box(w+.8,3.34,0,1.6,.14,d*1.7,dark);g.cap(w+.8,3.41,0,1.6,d*1.7,.22,{cell:.7});g.box(w+.05,4.9,0,.1,1.5,n?9.4:7,dark);g.print(w+.115,4.9,0,n?8.8:6.2,1.24,768,lettering(n?'SOFFOR & BORD':'MÖBLER','#f6efdd',null,{size:.86}),{ry:PI/2,night:2.6})
  for(const u of [-5,5]){g.box(w+1.4,3.24,u*.7,.3,.04,.5,P.lamp);kit.light(x+w+1.5,3.2,z+u*.7,.5,1)}
  for(const s of [-1,1])for(let u=-24;u<26;u+=6)window_(g,u,3.4,s*d,1.5,1.3,s>0?0:PI,x+u,z+s*(d+.03),3,{seed:u+n,level:(u+n*3)%4?.1:.9})
 }
 // Battens over the joints between the boards, and white boards at the corners.
 function boards(g,[,,w,d,h],rise,gap){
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
 {
  // A farm out in the field. Somebody is at home, and has been out with a
  // shovel this afternoon.
  const [x,z,w,d,h]=halls.cottage,g=gabled(halls.cottage,falu,tile,2.6,.42),f=g.at(0,0,0).fine();boards(g,halls.cottage,2.6,coarse?.5:.24)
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
  g.cyl(-8.6,4.4,6.6,.06,8.8,P.white,{r2:.035,n:8});g.cyl(-8.6,8.85,6.6,.07,.1,P.yellow,{n:8})
  // A pennant that hangs in the cold.
  g.sheet([0,1,2,3,4,5].map(i=>[[-8.56+i*.09,8.45-i*.52,6.62+.05*sin(i*1.7)],[-8.56+i*.10,8.25-i*.45,6.62+.07*sin(i*1.7+1)]]),paint(0x1f57a4,.8,0,'cloth'));g.sheet([0,1,2,3,4,5].map(i=>[[-8.56+i*.10,8.25-i*.45,6.62+.07*sin(i*1.7+1)],[-8.55+i*.105,8.12-i*.40,6.62+.07*sin(i*1.7+1)]]),paint(0xf2c321,.8,0,'cloth'))
 }
 {
  const [x,z,w,d,h]=halls.barn,g=gabled(halls.barn,falu,tile,3.3,.5),f=g.at(0,0,0).fine();boards(g,halls.barn,3.3,coarse?.7:.3)
  // Tall doors with braces, one of them ajar.
  for(const s of [-1,1]){const q=g.at(s*1.02,1.95,d+.08,s>0?-.35:0).at(s>0?-.0:0,0,s>0?.34:0);q.box(0,0,0,2.0,3.6,.07,falu);for(const y of [-1.72,0,1.72])q.box(0,y,.05,2.0,.16,.04,trim,{r:0});for(const y of [-1,1])q.bar([-.92,y*.86-.78,.055],[.92,y*.86+.78,.055],.055,trim,4);for(const e of [-1,1])q.box(e*.94,0,.05,.13,3.6,.04,trim,{r:0})}
  g.box(1.0,1.9,d+.02,1.9,3.5,.05,paint(0x0b0a0a,.9));g.box(0,3.86,d+.1,4.6,.18,.16,trim);for(const u of [-7.6,-5.2,5.2,7.6])window_(g,u,1.9,d,.9,.8,0,x+u,z+d+.03,3,{seed:u,level:.12,deep:4});for(const s of [-1,1]){g.box(s*(w+.05),h+1.0,0,.08,1.5,1.2,falu);for(const q of [-1,1])g.box(s*(w+.1),h+1.0,q*.6,.05,1.6,.1,trim,{r:0});g.box(s*(w+.1),h+1.8,0,.05,.1,1.3,trim,{r:0})}
  g.box(0,4.28,d+.22,.2,.12,.34,P.black);g.box(0,4.2,d+.3,.16,.05,.2,P.lamp);kit.light(x,4.2,z+d+.5,.5,1);f.icicles([-w,h-.42,d+.6],[w,h-.42,d+.6],coarse?16:44,.6,8)
 }
 {
  // Trotting supplies in red-painted wood, with a stable behind.
  const a=gabled(halls.travel,falu,tile,3.2),[x,z,w,d]=halls.travel;for(const u of [-20,-12,-4,4,12,20])window_(a,w,1.9,u,2.2,1.5,PI/2,x+w+.03,z+u,3,{seed:u,level:u>0?1.2:.5});a.box(w+.06,1.15,-24,.1,2.3,1.2,trim)
  a.print(w+.08,4.1,-6,8,1.05,768,(c,W,H)=>{c.fillStyle='#f3ead2';c.fillRect(0,0,W,H);c.fillStyle='#5c1712';c.font='900 '+H*.78+'px Georgia';c.textAlign='center';c.fillText('HÄST & HOVSPORT',W/2,H*.78,W-40)},{ry:PI/2,glow:.4})
  gabled(halls.stable,falu,tile,2.4)
 }
 {
  const [x,z,w,d,h]=halls.cars,g=kit.at(x,0,z)
  for(const s of [-1,1]){g.sheet([0,h/2,h].map(y=>Array.from({length:19},(_,i)=>[-w+2*w*i/18,y,s*d])),grey,{flip:s<0});g.sheet([0,h/2,h].map(y=>Array.from({length:11},(_,i)=>[s*w,y,-d+2*d*i/10])),grey,{flip:s>0})}
  g.box(0,h+.1,0,w*2+.5,.8,d*2+.5,dark);g.cap(0,h+.5,0,w*2+.3,d*2+.3,.36,{cell:2.4})
  for(let u=-d+3;u<d-2;u+=5.6)rooms.pane(x-w-.04,2.1,z+u+1.4,5.4,3.6,-PI/2,2,{seed:u,deep:9,level:1.5});for(let u=-w+3;u<w-30;u+=5.6)rooms.pane(x+u+1.4,2.1,z-d-.04,5.4,3.6,PI,2,{seed:u,deep:9,level:1.5})
  for(let u=-d+1.6;u<d-1;u+=2.8)g.box(-w-.06,2.1,u,.12,3.8,.08,dark);for(const y of [.25,3.95])g.box(-w-.06,y,-.8,.14,.14,d*2-2.6,dark);for(let u=-w+1.6;u<w-27;u+=2.8)g.box(u,2.1,-d-.06,.08,3.8,.12,dark)
  g.box(-w-.12,5.5,-6,.3,1.9,13,P.white);g.print(-w-.28,5.5,-6,12.6,1.6,1024,(c,W,H)=>{c.fillStyle='#f2f4f5';c.fillRect(0,0,W,H);c.fillStyle='#b31d1d';c.font='italic 900 '+H*.84+'px Arial';c.textAlign='center';c.fillText('BEGAGNADE BILAR',W/2,H*.8,W-40)},{ry:-PI/2,glow:1.6});g.print(-8,5.5,-d-.1,12.6,1.6,1024,(c,W,H)=>{c.fillStyle='#f2f4f5';c.fillRect(0,0,W,H);c.fillStyle='#b31d1d';c.font='italic 900 '+H*.84+'px Arial';c.textAlign='center';c.fillText('BILHALL',W/2,H*.8,W-40)},{ry:PI,glow:1.6})
 }
 {const [x,z,w,d,h]=halls.shed,g=kit.at(x,0,z);g.box(0,h/2,0,w*2,h,d*2,grey);g.box(0,h+.06,0,w*2+.3,.16,d*2+.3,dark);g.cap(0,h+.14,0,w*2+.2,d*2+.2,.34,{cell:.7});g.box(-1,1.1,d+.03,2.6,2.2,.06,dark)}
}
