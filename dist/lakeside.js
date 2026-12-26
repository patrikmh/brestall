import * as T from './three.module.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {guardRail,clods,clodTones,gabledHall} from './roadside.js'
import {rise,upon} from './site.js'
import {track,lapLength,spot,gate,detours,lines,heaps,halls,fronts,camp,torches,tents,signs,jetties,barriers,guards} from './ammern.js'
import {trials} from './laps.js'

// What stands on Ämmern and along its shores. The grill, the masts, the street
// lamps, the flags and the parked cars are the same as at the depot and are
// put up by props.js and fleet.js, and the boulders, jetties, fences and bales
// by outskirts.js. Here is the course itself, with sticks, spruces, gate and
// boards, and then the villages, the church and the big road.
const {sin,cos,PI,min,max,abs,hypot,floor,atan2}=Math

// Spectators and people who fish have parked out on the ice.
export const lakeFleet=[
 {at:[-227.4,-291.6,.05],model:'estate',name:'FALKA|2.5 T',colour:0x16304c,metallic:.8,number:'JDN 497',dirt:.65,frost:.35,snow:.5,cover:'swept',askew:.03},
 {at:[-224.2,-292.2,-.04],model:'cross',name:'RIMNER|4×4',colour:0x8298a8,metallic:.8,number:'ATJ 07B',dirt:.8,frost:.05,snow:.1,awake:1},
 {at:[-220.8,-291.4,.08],model:'van',name:'KARGA|320',side:'VINTERHJÄLPEN|SNÖRÖJNING · SANDNING · TAKSKOTTNING',colour:0xdfe2e0,number:'KRT 21L',dirt:.95,frost:.3,snow:.5,cover:'swept'},
 {at:[-199.4,-334.2,3.1],model:'rover',name:'SKARV|3.0 D',colour:0x9c8f74,number:'CRT 628',dirt:.9,frost:.8,snow:1,cover:'deep'},
 {at:[-196.6,-334.6,3.2],model:'hatch',name:'TRANA|1.4',colour:0x9a1418,number:'MTP 883',dirt:.55,frost:.95,snow:.9,cover:'deep'},
 {at:[-186.6,-309.4,1.62],model:'saloon',name:'VIKA|1.8 GLi',colour:0x1f3a2c,metallic:.4,number:'BSE 85P',dirt:.75,frost:.5,snow:.6,cover:'swept'},
 {at:[-187,-297.6,1.5],model:'volt',name:'LYS|77',colour:0xdde2e6,metallic:.3,number:'XEL 04K',dirt:.5,frost:.1,snow:.15},
 {at:[187.4,75.6,2.3],model:'estate',name:'FALKA|2.5 T',colour:0x14171b,metallic:.6,number:'BRG 16U',dirt:.6,frost:.9,snow:.9,cover:'deep'},
 {at:[-291.4,-109.4,.7],model:'saloon',name:'VIKA|1.8 GLi',colour:0x561a20,metallic:.5,number:'KDL 516',dirt:.95,frost:.4,snow:.6,cover:'swept'}]

// The flags along the start: the name of the lake and the words that people who
// drive on ice have on everything they own.
export const lakePennants=[['#17467f','#2559a0','#ffd02c','ÄMMERN'],['#d9a528','#efbf3e','#123478','ISBANAN']].map(([a,b,ink,word])=>(c,w,h)=>{
 const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle=ink;c.fillRect(8,0,7,h);c.fillRect(w-15,0,7,h);c.translate(w/2,h/2);c.rotate(-PI/2);c.textAlign='center';c.font='900 92px Arial';c.fillText(word,0,33,h-46)
})

// Lines sprayed on the snow: squares where laps begin and end, and one blue
// line at every check point.
export function lakeLines(line,between){
 const across=(p,a,b,ahead=0)=>between([p.x+p.u*ahead-p.v*a,p.z+p.v*ahead+p.u*a],[p.x+p.u*ahead-p.v*b,p.z+p.v*ahead+p.u*b])
 for(let row=0;row<3;row++)for(let a=-6.4+row%2*.8;a<6.3;a+=1.6)line(across(gate,a,min(6.4,a+.8),row*.8),.78,'red')
 for(const t of trials)for(const g of t.gates)line(across(g,-g.half+5.4,g.half-5.4),.22,'blue')
}

export function lakeside({kit,rooms,coarse,at,plan}){
 let k=31873;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 const low=(x,z,share=.35)=>upon(at,x,z,share),pick=list=>list[floor(rand()*list.length)]
 const springy=[],ball=r=>new T.SphereGeometry(r,coarse?7:11,coarse?5:8)
 const wood=paint(0x6d5138,.8,0,'wood'),plank=paint(0x8b7355,.82,0,'wood'),falu=paint(0x7c1f18,.85,0,'wood'),trim=paint(0xe9e6dc,.6),grey=paint(0x9aa2a6,.5,.3,'cladding')
 const tile=paint(0x8c3b26,.8,0,'tiles'),slate=paint(0x30343a,.7,0,'tiles'),lime=paint(0xe6e2d6,.86,0,'render'),stone=paint(0x6f6e6c,.92,0,'concrete'),dark=paint(0x3a4249,.45,.3)
 const board=(draw,bg='#ffc23c')=>(c,W,H)=>{c.fillStyle='#15181c';c.fillRect(0,0,W,H);c.fillStyle=bg;const q=H*.05;c.fillRect(q,q,W-q*2,H-q*2);c.fillStyle='#15181c';draw(c,W,H)}

 // ── The staked course ──
 // Orange sticks with bands that shine in the headlamps, every third place a
 // small spruce, the way winter roads across a lake have always been marked.
 const n=coarse?5:7
 const stick=kit.prototype(p=>{p.cyl(0,.72,0,.020,1.66,paint(0xe0521a,.5),{n,caps:0});p.cyl(0,1.42,0,.023,.15,P.reflex,{n,caps:0});p.cyl(0,1.14,0,.023,.06,P.reflex,{n,caps:0})})
 const needle=paint(0x33452c,.95,0,'leaf'),twig=kit.prototype(p=>{
  p.cyl(0,.6,0,.014,1.3,paint(0x4a3524,.9,0,'bark'),{n:4,caps:0})
  for(let j=0;j<4;j++){const y=.24+j*.26,r=.36-.075*j,m=coarse?7:9;p.sheet([[0,.34],[1,0]].map(([o,up])=>Array.from({length:m+1},(_,i)=>{const a=(i%m)/m*2*PI+j,q=o*r*(i%2?1:.72);return [cos(a)*q,y+up-(i%2?.05:0)*o,sin(a)*q]})),needle,{flip:true,flat:true})}
 })
 const sticks=[],twigs=[]
 function stake(line,closed,every,skip=0){
  let gone=every/2,count=0
  const pts=closed?[...line,line[0]]:line
  for(let i=1;i<pts.length;i++){
   const [ax,az,aw]=pts[i-1],[bx,bz]=pts[i],l=hypot(bx-ax,bz-az);if(!l)continue
   for(;gone<l;gone+=every){
    const t=gone/l,x=ax+(bx-ax)*t,z=az+(bz-az)*t,nx=-(bz-az)/l,nz=(bx-ax)/l;count++
    for(const s of [-1,1]){
     const u=x+nx*s*(aw/2+1.05),v=z+nz*s*(aw/2+1.05),row=[u,low(u,v,.4),v,rand()*6]
     if(plan.paved(u,v)<.55||hypot(u-gate.x,v-gate.z)<9)continue
     ;(count%3===skip&&plan.ice(u,v)>1?twigs:sticks).push(row)
    }
   }
   gone-=l
  }
 }
 stake(track,true,10.5);for(const [name,d] of Object.entries(detours))stake(d.line,false,name==='link'?9:12,1)
 springy.push({mesh:kit.repeat(stick,sticks,{cast:false}),rows:sticks},{mesh:kit.repeat(twig,twigs,{cast:false}),rows:twigs})
 // Boards with arrows stand on the outside of every bend that is tight.
 const arrows=way=>(c,W,H)=>{c.fillStyle='#15181c';c.fillRect(0,0,W,H);c.fillStyle='#ffc23c';for(let i=0;i<3;i++){const x=W*(.2+.3*i),q=way*H*.3;c.beginPath();c.moveTo(x-q*.7,H*.1);c.lineTo(x+q*.15,H*.1);c.lineTo(x+q*.75,H*.5);c.lineTo(x+q*.15,H*.9);c.lineTo(x-q*.7,H*.9);c.lineTo(x-q*.1,H*.5);c.fill()}}
 for(const way of [-1,1]){
  const rows=[],draw=arrows(way)
  for(let s=0;s<lapLength;s+=6.5){
   const a=spot(s-5),p=spot(s),b=spot(s+5),turn=a.u*b.v-a.v*b.u
   if(abs(turn)<.34||(turn>0?1:-1)!==way)continue
   // Out of the turn, so to the left when it goes right.
   const o=-way*(p.wide/2+2.5),x=p.x-p.v*o,z=p.z+p.u*o;if(plan.paved(x,z)<1.6||plan.ice(x,z)<.6)continue
   rows.push([x,low(x,z,.5),z,atan2(-p.u+way*p.v*.35,-p.v-way*p.u*.35)])
  }
  const shape=kit.prototype(p=>{for(const s of [-1,1])p.box(s*.46,.5,-.02,.05,1.2,.04,P.zinc,{r:0});p.box(0,.95,0,1.24,.5,.03,P.black,{r:.008});p.print(0,.95,.018,1.2,.46,256,draw,{glow:.12,night:.35})})
  if(rows.length)springy.push({mesh:kit.repeat(shape,rows,{cast:false}),rows})
 }
 // Names at every place where a way leaves the course.
 for(const [x,z,ry,word,way] of signs){
  const w=.62+word.length*.235
  kit.at(x,low(x,z),z,ry).loose({kind:'sign',mass:20,hold:2.2,metal:1,boxes:[...[-1,1].map(s=>[s*(w/2-.24),1.05,-.03,.032,1.15,.032]),[0,1.86,0,w/2,.33,.02]]},g=>{
  for(const s of [-1,1])g.cyl(s*(w/2-.24),1.05,-.03,.032,2.3,P.zinc,{n:7})
  g.box(0,1.86,0,w+.04,.66,.035,P.black,{r:.01});g.cap(0,2.19,0,w,.08,.09,{nz:2,nx:Math.round(w*4),over:.015})
  g.print(0,1.86,.02,w,.62,Math.round(110+word.length*44),board((c,W,H)=>{
   c.font='italic 900 '+H*.62+'px Arial';c.textAlign=way<0?'right':way>0?'left':'center'
   const m=H*.95;c.fillText(word,way<0?W-H*.24:way>0?H*.24:W/2,H*.72,W-(way?m+H*.3:H*.4))
   if(way){c.save();c.translate(way<0?H*.6:W-H*.6,H/2);c.scale(way*H/100,H/100);c.beginPath();c.moveTo(-34,-10);c.lineTo(2,-10);c.lineTo(2,-30);c.lineTo(36,0);c.lineTo(2,30);c.lineTo(2,10);c.lineTo(-34,10);c.fill();c.restore()}
  }),{glow:.1,night:.34})
  })
 }
 // Check points: a tall flag on each side with its number.
 const feather=(word,col)=>(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.moveTo(2,H);c.lineTo(2,H*.10);c.quadraticCurveTo(W*.25,-H*.03,W*.8,H*.10);c.quadraticCurveTo(W*1.02,H*.22,W*.98,H*.42);c.lineTo(W*.8,H*.98);c.closePath();c.fillStyle=col;c.fill();c.fillStyle='#fff';c.font='italic 900 '+W*.78+'px Arial';c.textAlign='center';c.fillText(word,W*.47,H*.46);c.fillRect(W*.14,H*.56,W*.62,H*.022);c.font='900 '+W*.2+'px Arial';c.fillText('KONTROLL',W*.46,H*.66,W*.66)}
 for(const [i,t] of trials.entries())for(const [j,g] of t.gates.entries()){
  const draw=feather(i?'AB'[j]:String(j+1),i?'#c4501a':'#1c4f9e'),ry=atan2(-g.u,-g.v)
  for(const s of [-1,1]){
   const r=g.half-5+1.9,x=g.x-g.v*s*r,z=g.z+g.u*s*r;if(plan.paved(x,z)<.4)continue
   kit.at(x,low(x,z),z,ry).loose({kind:'stick',mass:5,hold:.6,drag:.5,boxes:[[-.42,1.75,0,.02,1.75,.02],[0,2.05,0,.4,1.3,.01],[-.42,.06,0,.2,.07,.2]]},f=>{f.cyl(-.42,1.75,0,.016,3.5,P.white,{r2:.008,n:6});for(const q of [0,PI])f.print(0,2.05,q?-.006:.006,.86,2.7,150,draw,{ry:q,rough:.8,glow:.06,night:.12});f.cyl(-.42,.05,0,.2,.14,P.iron,{n:12})})
  }
 }
 // The gate over the start. Two towers of pipe with a cloth between them.
 {
  const ry=atan2(-gate.u,-gate.v),g=kit.at(gate.x,0,gate.z,ry),w=gate.wide/2+2.4,f=g.at(0,0,0).fine(),pipe=paint(0xb9c0c6,.35,.8,'steel')
  for(const s of [-1,1]){
   const t=g.at(s*w,0,0)
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])t.cyl(a*.24,2.75,b*.24,.03,5.6,pipe,{n:7})
   for(let j=0;j<7;j++)for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])t.bar([a*.24,.25+j*.75,b*.24],[c*.24,1+j*.75,d*.24],.013,pipe,4)
   t.box(0,.12,0,1.3,.26,1.3,P.concrete,{r:.05});t.cap(0,.25,0,1.3,1.3,.2,{nx:7,nz:7});t.box(0,1.05,0,.66,1.1,.66,s<0?P.red:P.blue,{r:.06})
  }
  for(const y of [4.86,5.42])for(const b of [-.24,.24])g.bar([-w,y,b],[w,y,b],.028,pipe,7)
  for(let u=-w+.4;u<w-.3;u+=.8)for(const b of [-.24,.24])g.bar([u,4.86,b],[u+.4,5.42,b],.013,pipe,4).bar([u+.4,5.42,b],[u+.8,4.86,b],.013,pipe,4)
  const cloth=(c,W,H)=>{
   c.fillStyle='#123f7d';c.fillRect(0,0,W,H);c.fillStyle='#ffcb2e';c.fillRect(0,0,W,H*.07);c.fillRect(0,H*.93,W,H*.07)
   for(let i=0;i<4;i++)for(let j=0;j<6;j++)if((i+j)%2){const q=H*.86/6;c.fillStyle='#fff';c.fillRect(i*q,H*.07+j*q,q,q);c.fillRect(W-(i+1)*q,H*.07+j*q,q,q)}
   c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 '+H*.60+'px Arial';c.fillText('ÄMMERN RUNT',W/2,H*.66,W*.62);c.fillStyle='#ffcb2e';c.font='900 '+H*.15+'px Arial';c.fillText('START  ·  MÅL',W/2,H*.86)
  }
  for(const q of [0,PI])g.print(0,4.12,q?-.27:.27,w*2-.7,1.42,1024,cloth,{ry:q,rough:.8,glow:.05,night:.55})
  g.cap(0,5.44,0,w*2,.5,.13,{nz:3,nx:coarse?20:40});f.icicles([-w+.4,4.84,.25],[w-.4,4.84,.25],coarse?20:60,.3,4)
  for(let u=-w+1.2;u<w;u+=(2*w-2.4)/5)for(const b of [-1,1]){g.box(u,4.8,b*.42,.34,.16,.24,P.iron,{r:.02});g.box(u,4.71,b*.42,.28,.02,.18,P.lamp,{r:0})}
  kit.light(gate.x,4.7,gate.z,.8,1)
 }
 // Torches in tins beside the flags.
 const fire=(c,W,H)=>{c.clearRect(0,0,W,H);for(const [r,col] of [[1,'#ff7a1a'],[.68,'#ffb53a'],[.38,'#fff0b0']]){c.fillStyle=col;c.beginPath();c.moveTo(W/2,H*(1-.96*r));c.bezierCurveTo(W*(.5+.26*r),H*(1-.62*r),W*(.5+.48*r),H*(1-.40*r),W*(.5+.30*r),H*.97);c.lineTo(W*(.5-.30*r),H*.97);c.bezierCurveTo(W*(.5-.50*r),H*(1-.34*r),W*(.5-.16*r),H*(1-.62*r),W/2,H*(1-.96*r));c.fill()}}
 const flames=(g,y,size)=>{for(let i=0;i<3;i++)g.print(0,y+size*.62,0,size,size*1.3,96,fire,{ry:i*PI/3,night:6,glow:3})}
 for(const [x,z] of torches){kit.at(x,low(x,z,.5),z).loose({kind:'bin',mass:3,hold:.3,round:.2,boxes:[[0,.1,0,.1,.1,.1]]},g=>{g.cyl(0,.1,0,.085,.2,P.zinc,{r2:.1,n:10});flames(g.fine(),.19,.2)});kit.light(x,.7,z,.3,1)}

 // ── Lumps along everything that the plough has touched ──
 {
  const shapes=clods(kit,coarse),piles=[[],[],[]],drop=(x,z,s)=>pick(piles).push([x,at(x,z)+s*.16,z,rand()*7,s,.9*(rand()-.5),.9*(rand()-.5)])
  for(const [x,z,w,h] of heaps)for(let i=0;i<(coarse?12:26);i++){const a=rand()*2*PI,r=.98+.3*rand();drop(x+cos(a)*w*r,z+sin(a)*h*r,.10+.42*rand()**2.6)}
  for(const {line} of lines){
   for(let i=1;i<line.length;i++){
    const [ax,az,w]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az)
    for(let j=0;j<l/(coarse?5.2:2.6);j++){const t=rand(),s=rand()<.5?-1:1,o=w/2+.5+1.5*rand(),x=ax+(bx-ax)*t-(bz-az)/l*s*o,z=az+(bz-az)*t+(bx-ax)/l*s*o;if(plan.paved(x,z)>.2)drop(x,z,.05+.30*rand()**2.2)}
   }
  }
  kit.clods=piles.map((list,i)=>kit.repeat(shapes[i],list,{tones:clodTones,cast:false,fine:true,near:coarse?42:75,most:coarse?70:200}))
 }

 // ── Houses ──
 const smoke=[]
 const glazed=(house,[x,y,z,ry],lx,ly,lz,w,h,turn,o={})=>{
  const c=cos(ry),s=sin(ry),out=.03;rooms.pane(x+(lx+out*sin(turn))*c+(lz+out*cos(turn))*s,y+ly,z-(lx+out*sin(turn))*s+(lz+out*cos(turn))*c,w,h,ry+turn,3,{deep:5,level:.95,...o})
  const q=house.at(lx,ly,lz,turn);for(const e of [-1,1]){q.box(e*w/2,0,.03,.1,h+.14,.08,trim);q.box(0,e*h/2,.03,w+.12,.1,.08,trim)}q.box(0,0,.03,.05,h,.05,trim);q.box(0,h*.12,.03,w,.045,.05,trim);q.cap(0,-h/2-.04,.09,w+.1,.16,.07,{nz:2,nx:5,over:.02})
 }
 // Red wood with white corners, tiles under the snow and a light by the door.
 function cottage(name,{wall=falu,roof=tile,level=1}={}){
  const [x,z,w,d,h]=halls[name],[u,v]=fronts[name],y=rise(x,z),wide=u?d:w,deep=u?w:d,ry=atan2(u,v),rises=.62*deep+.7
  const g=gabledHall(kit,coarse,[x,z,wide,deep,h],{wall,roof,trim,rise:rises,over:.42,y,ry}),f=g.at(0,0,0).fine(),seat=[x,y,z,ry]
  for(const a of [-1,1])for(const b of [-1,1])g.box(a*(wide+.01),h/2,b*(deep+.01),.16,h,.16,trim,{r:0})
  // Door with a small roof, in the middle of the side that faces the lake.
  const o=wide>5?-.6:.2;g.box(o,1.02,deep+.04,.98,2.04,.08,paint(0x2f4a3c,.6,0,'wood'));for(const s of [-1,1])g.box(o+s*.55,1.06,deep+.05,.12,2.14,.1,trim,{r:0});g.box(o,2.13,deep+.05,1.22,.12,.1,trim,{r:0})
  g.box(o,.12,deep+.62,1.9,.24,1.2,plank);g.cap(o,.24,deep+.62,1.86,1.16,.12,{nx:6,nz:4});g.box(o,2.46,deep+.6,1.9,.08,1.3,roof,{rx:.16});g.cap(o,2.5,deep+.6,1.86,1.24,.2,{nx:7,nz:5,rx:.16});for(const s of [-1,1])g.box(o+s*.82,1.3,deep+1.1,.09,2.3,.09,trim,{r:0})
  g.box(1.5,2.3,deep+.09,.12,.24,.14,P.iron);g.cyl(1.5,2.2,deep+.16,.055,.13,P.lamp,{n:8})
  const seed=x*.31+z*.17;for(const s of wide>5?[-3.9,2.6,4.7]:[-2.6,2.4])if(abs(s)<wide-.7)glazed(g,seat,s,1.62,deep,1.12,1.22,0,{seed:seed+s,level:level*((s*7+seed|0)%4?1:.12)})
  for(const s of [-1,1]){glazed(g,seat,s*wide,1.62,-deep*.2,1,1.2,s*PI/2,{seed:seed+s*3,level:level*.9});if(rises>2.4)glazed(g,seat,s*wide,h+rises*.32,0,.8,.95,s*PI/2,{seed:seed+s*5,level:level*(s>0?.9:.15)})}
  glazed(g,seat,-.4,1.62,-deep,1.1,1.2,PI,{seed:seed+9,level:level*.6})
  const cx=wide*.38;g.box(cx,h+rises+.35,-.2,.62,1.5,.62,paint(0x8d3f2c,.85,0,'brick'),{r:.01});g.box(cx,h+rises+1.12,-.2,.74,.1,.74,dark);g.cap(cx,h+rises+1.16,-.2,.7,.7,.2,{nx:5,nz:5})
  if(level>.5)smoke.push([x+cx*cos(ry)-.2*sin(ry),h+rises+1.4,z-cx*sin(ry)-.2*cos(ry),.8])
  // A path has been shovelled and the firewood is stacked by the wall.
  const pile=g.at(-wide-.55,0,-deep*.1,PI/2);pile.box(0,1.45,.1,3.2,.06,1,roof,{rx:-.12});pile.cap(0,1.48,.1,3.16,.96,.2,{nx:8,nz:4,rx:-.12});if(!coarse)for(let a=0;a<13;a++)for(let b=0;b<6;b++)pile.fine().cyl(-1.4+a*.235,.14+b*.2,.1+.04*((a*3+b)%3),.095,.62,paint((a+b*2)%3?0x9a7a50:0xb8935f,.85,0,'wood'),{rx:PI/2,n:6});else pile.box(0,.68,.1,3,1.3,.6,paint(0x9a7a50,.85,0,'wood'))
  kit.light(x+u*(deep+.7)+v*1.5,y+2.3,z+v*(deep+.7)+u*-1.5,.5,1)
  return g
 }
 const ochre=paint(0xb98a3c,.85,0,'wood'),pale=paint(0xcfd2c9,.85,0,'wood')
 cottage('farm',{level:1.1});cottage('rectory',{wall:ochre,level:1.1})
 for(const [i,name] of ['cabinA','cabinB','cabinC','cabinD','cabinE','cabinF','cabinG','cabinH','cabinI','cabinJ','cabinK'].entries())cottage(name,{wall:i%5===3?pale:i%5===1?ochre:falu,roof:i%3?tile:slate,level:[1,.9,0,1,1,.08,1,.9,1,.1,1][i]})
 {
  // The barn, with its big doors.
  const [x,z,w,d,h]=halls.barn,y=rise(x,z),g=gabledHall(kit,coarse,halls.barn,{wall:falu,roof:slate,trim,rise:4.4,over:.5,y})
  for(const s of [-1,1]){g.box(s*1.35,1.75,d+.05,2.6,3.5,.1,falu);for(const b of [-1.25,0,1.25])g.box(s*1.35+b,1.75,d+.11,.12,3.5,.05,trim,{r:0});g.bar([s*1.35-1.2,.2,d+.13],[s*1.35+1.2,3.3,d+.13],.05,trim,4)}
  g.box(0,3.62,d+.09,5.6,.16,.12,trim);for(const a of [-1,1])for(const b of [-1,1])g.box(a*w,h/2,b*d,.2,h,.2,trim,{r:0});g.box(3.9,3.4,d+.08,.2,.3,.16,P.iron);g.cyl(3.9,3.25,d+.18,.08,.16,P.lamp,{n:8})
 }
 // ── The church at Tjärstad: white walls, tall windows and a tower ──
 {
  const [x,z,w,d,h]=halls.church,y=rise(x,z),g=gabledHall(kit,coarse,halls.church,{wall:lime,roof:slate,trim:lime,rise:6.2,over:.35,y})
  const pane=(c,W,H)=>{
   const r=W/2;c.clearRect(0,0,W,H);c.beginPath();c.moveTo(0,H);c.lineTo(0,r);c.arc(r,r,r,PI,0);c.lineTo(W,H);c.closePath();c.fillStyle='#d9d4c6';c.fill();c.save();c.clip()
   c.beginPath();c.moveTo(W*.09,H*.975);c.lineTo(W*.09,r);c.arc(r,r,r*.82,PI,0);c.lineTo(W*.91,H*.975);c.closePath();c.clip();const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#c98328');s.addColorStop(.5,'#ffc76a');s.addColorStop(1,'#e09a3c');c.fillStyle=s;c.fillRect(0,0,W,H)
   c.fillStyle='#3c3222';for(const q of [.36,.64])c.fillRect(W*q-3,0,6,H);for(let j=1;j<7;j++)c.fillRect(0,H*j/7-2,W,4);c.restore()
  }
  for(let i=0;i<4;i++)for(const s of [-1,1]){const u=-w+3.4+i*6.1;g.print(u,h*.54,s*(d+.03),1.7,4.5,200,pane,{ry:s>0?0:PI,glow:.12,night:1.5});g.box(u,h*.54-2.32,s*(d+.1),2,.12,.26,trim);g.cap(u,h*.54-2.26,s*(d+.12),1.9,.22,.09,{nz:2,nx:6,over:.02})}
  // The porch faces the bay in the east.
  g.box(w+.9,1.9,0,1.8,3.8,3.4,lime,{r:.02});g.sheet([[[w-.1,3.8,-1.9],[w+2,3.8,-1.9]],[[w-.1,5.3,0],[w+2,5.3,0]],[[w-.1,3.8,1.9],[w+2,3.8,1.9]]],slate,{flat:true,flip:true});g.sheet([[[w+1.8,3.7,-1.7],[w+1.8,3.7,0],[w+1.8,3.7,1.7]],[[w+1.8,3.72,-1.7],[w+1.8,5.2,0],[w+1.8,3.72,1.7]]],lime,{flat:true});for(const s of [-1,1])g.cap(w+.95,4.62,s*.96,2.1,2.3,.24,{rx:s*.67,nx:6,nz:6})
  g.print(w+1.82,1.5,0,1.7,2.9,160,(c,W,H)=>{const r=W/2;c.clearRect(0,0,W,H);c.beginPath();c.moveTo(0,H);c.lineTo(0,r);c.arc(r,r,r,PI,0);c.lineTo(W,H);c.fillStyle='#4a2c18';c.fill();c.fillStyle='#2c1a0e';c.fillRect(W/2-2,0,4,H);c.fillStyle='#8d8a84';for(const q of [.3,.7])c.fillRect(0,H*q,W,8)},{ry:PI/2})
  for(const s of [-1,1]){g.box(w+1.86,2.7,s*1.35,.14,.34,.2,P.iron);g.box(w+1.95,2.62,s*1.35,.1,.22,.12,P.lamp);kit.light(x+w+2.4,y+2.7,z+s*3,.4,1)}
  const [tx,tz,tw,td,th]=halls.tower,t=kit.at(tx,y,tz)
  t.box(0,th/2,0,tw*2,th,td*2,lime,{r:.03});for(const q of [6.6,11.6])t.box(0,q,0,tw*2+.3,.24,td*2+.3,trim);t.box(0,th+.05,0,tw*2+.7,.34,td*2+.7,trim)
  const shut=(c,W,H)=>{const r=W/2;c.clearRect(0,0,W,H);c.beginPath();c.moveTo(0,H);c.lineTo(0,r);c.arc(r,r,r,PI,0);c.lineTo(W,H);c.fillStyle='#2f2a26';c.fill();c.strokeStyle='#5b5249';c.lineWidth=5;for(let q=r;q<H;q+=15){c.beginPath();c.moveTo(4,q);c.lineTo(W-4,q);c.stroke()}}
  const dial=(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.arc(W/2,H/2,W/2-1,0,7);c.fillStyle='#1c2126';c.fill();c.strokeStyle='#d8b45a';c.lineWidth=7;c.beginPath();c.arc(W/2,H/2,W*.44,0,7);c.stroke();c.save();c.translate(W/2,H/2);c.fillStyle='#e3c36c';for(let i=0;i<12;i++){c.rotate(PI/6);c.fillRect(-3,-W*.41,6,i%3===2?26:15)}c.restore();c.save();c.translate(W/2,H/2);c.rotate(2.25);c.fillRect(-5,-W*.25,10,W*.29);c.rotate(-2.4);c.fillRect(-3.5,-W*.36,7,W*.42);c.restore()}
  for(let i=0;i<4;i++){const q=t.at(0,0,0,i*PI/2);q.print(0,13.4,td+.04,1.5,2.5,128,shut);q.print(0,9.4,td+.04,1.9,1.9,192,dial,{glow:.1,night:.5});if(i!==1)q.print(0,3.6,td+.04,.9,2.2,96,shut)}
  // A steep roof in two steps under snow, with a gilded weathercock on top.
  const ring=(r,h)=>[[-r,h,-r],[r,h,-r],[r,h,r],[-r,h,r],[-r,h,-r]];t.sheet([ring(tw+.5,th+.2),ring(tw*.62,th+3),ring(tw*.5,th+3.5)],slate,{flat:true});t.sheet([ring(tw*.5,th+3.5),ring(.05,th+11.6)],slate,{flat:true});t.sheet([ring(tw*.72,th+2.75),ring(tw*.52,th+3.62),ring(tw*.28,th+7.4)],P.snow,{flat:true})
  t.cyl(0,th+12.2,0,.035,1.6,paint(0xd9a63c,.18,.9,'steel'),{n:8});t.mesh(ball(.2),paint(0xd9a63c,.18,.9,'steel'),{y:th+11.9});t.box(0,th+12.75,0,.62,.05,.05,paint(0xd9a63c,.18,.9,'steel'))
  // Graves, and the small lights that people leave.
  const light=paint(0xff9a3a,.4,0,'light',{night:7}),grave=[]
  for(let i=0;i<20;i++){const u=-424+(i%10)*3+rand(),v=-28.6+floor(i/10)*2.8+rand()*.6;if(plan.paved(u,v)<1.8)continue;grave.push([u,rise(u,v),v,.1*(rand()-.5),.8+.4*rand()]);if(rand()<.6){const q=kit.at(u+.3,rise(u+.3,v+.5),v+.5);q.cyl(0,.12,0,.05,.16,P.zinc,{n:7});q.cyl(0,.22,0,.035,.09,light,{n:6})}}
  kit.repeat(kit.prototype(p=>{p.box(0,.5,0,.72,1,.16,stone,{r:.05});p.cap(0,.98,0,.72,.2,.16,{nx:5,nz:2,over:.03});p.cap(0,.1,.7,1,1.3,.16,{nx:4,nz:4})}),grave)
 }

 // ── Boathouses, one at the shore end of every jetty ──
 for(const [i,name] of ['boatA','boatB','boatC','boatD','boatE'].entries()){
  const [x,z,w,d,h]=halls[name],ry=jetties[i][3]+PI,y=rise(x,z)*.6,across=abs(sin(ry))>.5,wide=across?d:w,deep=across?w:d
  gabledHall(kit,coarse,[x,z,deep,wide,h],{wall:falu,roof:i>2?slate:tile,trim,rise:1.6,over:.32,y,ry:ry+PI/2})
  const front=kit.at(x,y,z,ry);for(const s of [-1,1]){front.box(s*.62,1.05,deep+.04,1.2,2.1,.07,paint(0x5e1712,.85,0,'wood'));front.box(s*(wide-.02),h/2,deep+.02,.14,h,.12,trim,{r:0})}front.box(0,2.18,deep+.06,2.7,.12,.08,trim,{r:0})
 }
 // ── Those who fish: a tent, a sledge and a hole ──
 for(const [x,z,turn,i] of tents){
  const g=kit.at(x,0,z,turn),shade=[0xd8641c,0x2a5c9c,0xb3261e][i],warm=paint(shade,.8,0,'light',{night:.42,glow:.05}),cold=paint(shade,.8,0,'cloth'),m=8
  const skin=(a,b)=>Array.from({length:6},(_,j)=>{const t=j/5*PI/2;return Array.from({length:b-a+1},(_,q)=>{const o=(q+a)/m*2*PI,r=1.18*cos(t)**.7*(1-.05*cos(o*m/2));return [sin(o)*r,1.62*sin(t),cos(o)*r]})})
  g.loose({kind:'tent',mass:11,hold:.8,drag:.6,grip:.4,boxes:[[0,.5,0,1,.5,1],[0,1.25,0,.55,.35,.55]]},g=>{for(let q=0;q<m;q++)g.sheet(skin(q,q+1),q%2?warm:cold,{flat:true});g.cap(0,1.5,0,.9,.9,.13,{nx:5,nz:5,over:.05})});for(let q=0;q<m;q++){const o=q/m*2*PI;g.at(0,0,0,o).cap(0,.02,1.16,1,.4,.2,{nx:4,nz:3})}
  kit.light(x,.8,z,.35,1)
  const hole=g.at(2.6,.03,1.1);hole.cyl(0,0,0,.13,.02,P.black,{n:12});hole.fine().cap(0,.0,0,.62,.62,.07,{nx:6,nz:6});hole.cyl(0,.045,0,.12,.03,paint(0x05080c,.05,0,'ice'),{n:12})
  const sled=g.at(2.2,.1,2.5,.5);sled.box(0,.06,0,.62,.05,1.4,P.red,{r:.02});for(const s of [-1,1])sled.box(s*.32,.16,0,.05,.2,1.36,P.red,{r:.02});sled.box(0,.26,.2,.42,.3,.42,paint(0xe9e4d6,.6,0,'plastic'));sled.cyl(.05,.2,-.36,.14,.3,P.blue,{n:12});sled.cap(0,.41,.2,.4,.4,.07,{nx:4,nz:4})
  const stool=g.at(3.3,0,.5,.8);for(const s of [-1,1])stool.bar([s*.2,0,-.16],[-s*.2,.42,.16],.014,P.zinc,5).bar([s*.2,0,.16],[-s*.2,.42,-.16],.014,P.zinc,5);stool.box(0,.43,0,.44,.02,.36,P.blue)
 }
 // ── The camp on the big island ──
 {
  const [x,z]=camp,y=rise(x,z),g=kit.at(x,y,z),back=g.at(0,0,4.2,PI)
  // A lean-to of logs, open towards the fire and the trail.
  const log=(q,a,b,r=.09)=>q.bar(a,b,r,wood,8)
  for(const s of [-1,1]){log(back,[s*2,0,1.3],[s*2,2.3,1.3]);log(back,[s*2,0,-1.2],[s*2,1.1,-1.2]);log(back,[s*2,2.36,1.75],[s*2,.95,-1.5],.075);for(let j=0;j<6;j++)log(back,[s*2,.12+j*.18,1.2],[s*2,.12+j*.18,-1.3],.085)}
  for(let j=0;j<6;j++)log(back,[-2.1,.12+j*.18,-1.25],[2.1,.12+j*.18,-1.25],.085);log(back,[-2.4,2.3,1.35],[2.4,2.3,1.35])
  back.at(0,1.72,.1,0,-.41).box(0,0,0,4.9,.08,3.7,plank);back.at(0,1.76,.1,0,-.41).cap(0,0,0,4.8,3.6,.34,{cell:.45});back.at(0,0,0).fine().icicles([-2.4,2.38,1.86],[2.4,2.38,1.86],coarse?8:22,.35,3);back.box(0,.42,-.1,3.8,.1,1.6,plank)
  for(let i=0;i<9;i++){const a=i/9*2*PI;g.mesh(ball(.19+.05*(i%3)),stone,{x:cos(a)*.66,y:.08,z:sin(a)*.66})}
  for(let i=0;i<5;i++){const a=i*1.26;g.bar([cos(a)*.5,.08,sin(a)*.5],[-cos(a)*.05,.42,-sin(a)*.05],.06,paint(0x1c1512,.95,0,'bark'),6)}
  flames(g,.14,.62);flames(g.at(.18,0,.1,.5),.1,.42);kit.light(x,y+1,z,1.1,1);smoke.push([x,.9,z,2.2])
  for(const [a,b,t] of [[-1.9,-.4,1.5],[1.8,-.8,-1.4]]){const q=g.at(a,.2,b,t);q.cyl(0,.03,0,.19,1.7,paint(0x5a4632,.9,0,'bark'),{rz:PI/2,n:9});q.cap(0,.19,0,1.6,.3,.11,{nx:8,nz:3})}
 }
 // ── Road 134 and the ends of the roads ──
 guards.forEach(guardRail(kit,at))
 {
  const number=(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#1c5fae';c.fillRect(H*.06,H*.06,W-H*.12,H*.88);c.fillStyle='#fff';c.font='bold '+H*.74+'px Arial';c.textAlign='center';c.fillText('134',W/2,H*.77)}
  for(const [x,z,ry] of [[405.4,319.6,PI/2+.05],[350.8,340.6,2.2],[455.6,325.4,-1.25]])kit.at(x,low(x,z),z,ry).loose({kind:'sign',mass:15,hold:2.4,metal:1,boxes:[[0,1.5,0,.034,1.55,.034],[0,2.6,.03,.49,.28,.014]]},g=>{g.cyl(0,1.5,0,.034,3.1,P.zinc,{n:8});g.box(0,2.6,.03,.98,.56,.02,P.dull);g.print(0,2.6,.045,.96,.54,200,number,{glow:.1});g.print(0,2.6,.015,.96,.54,32,lettering('','#888','#8f979c'),{ry:PI});g.cap(0,2.88,.03,.94,.07,.07,{nz:2,nx:6,over:.015})})
  const stop=paint(0xc32a20,.45),blink=paint(0xffa614,.3,0,'light',{night:5})
  for(const [x,z,w,turn] of barriers){
   const g=kit.at(x,low(x,z,.2),z,turn),m=Math.round(w/2.9)
   for(let j=0;j<m;j++){const l=w/m-.3;g.at((j-(m-1)/2)*w/m,0,.2*(j%2)).loose({kind:'barrier',mass:24,hold:.6,metal:.5,boxes:[[0,1.02,0,l/2,.15,.02],...[-1,1].flatMap(s=>[[s*(l/2-.4),.5,0,.03,.52,.03],[s*(l/2-.4),.05,0,.05,.05,.45]])]},q=>{for(let i=0;i<l/.5-.2;i++)q.box(-l/2+.25+i*.5,1.02,0,.49,.3,.035,i%2?P.reflex:stop,{r:.006});for(const s of [-1,1]){q.box(s*(l/2-.4),.5,0,.06,1.1,.06,P.zinc);q.box(s*(l/2-.4),.05,0,.1,.1,.9,P.rubber);const e=q.at(s*(l/2-.4),1.28,0);e.cyl(0,0,0,.1,.09,blink,{rx:PI/2,n:14});e.box(0,-.09,0,.14,.1,.1,P.black)}q.cap(0,1.17,0,l,.05,.06,{nz:2,nx:Math.round(l*3),over:.01})})}
  }
 }
 // Letter boxes where people live.
 for(const [x,z,ry] of [[-186.4,-373.2,PI],[-404,-9,0]])kit.at(x,low(x,z),z,ry).loose({kind:'sign',mass:38,hold:2.2,wood:.6,boxes:[...[-1,1].map(s=>[s*.8,.5,0,.045,.55,.045]),[0,1.24,0,.86,.24,.13]]},g=>{g.box(0,1.02,0,1.9,.07,.3,wood);for(const s of [-.8,.8])g.box(s,.5,0,.09,1.1,.09,wood);[P.yellow,P.dull,P.black,P.red].forEach((c,i)=>{g.box(-.66+i*.44,1.26,.02,.34,.42,.24,c,{r:.02});g.cap(-.66+i*.44,1.48,.02,.34,.26,.12,{nx:4,nz:3})})})

 // Smoke from chimneys and from the fire drifts away when the car is near.
 const owed=smoke.map(()=>0)
 function breathe(dt,x,z,random,puff){
  smoke.forEach(([a,h,b,size],i)=>{
   if(hypot(a-x,b-z)>(coarse?80:120))return
   for(owed[i]+=dt*(coarse?1.5:2.6);owed[i]>=1;owed[i]--)puff(a+.2*(random()-.5),h,b+.2*(random()-.5),.55+.5*random(),.5+.5*random(),.1+.3*random(),3.6+2.4*random(),.30+.16*random(),size*(1+.6*random()))
  })
 }
 return {course:springy,breathe}
}
