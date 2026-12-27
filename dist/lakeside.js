import * as T from './three.module.js'
import {paint,paints as P,lettering} from './yardkit.js'
import {guardRail,clods,clodTones,gabledHall} from './roadside.js'
import {rise,upon} from './site.js'
import {track,lapLength,spot,startAt,gate,angler,detours,lines,heaps,halls,fronts,camp,torches,tents,signs,jetties,barriers,guards} from './ammern.js'
import {trials} from './laps.js'

// What stands on Ämmern and along its shores. The grill, the masts, the street
// lamps, the flags and the parked cars are the same as at the depot and are
// put up by props.js and fleet.js, and the boulders, jetties, fences and bales
// by outskirts.js. Here is the course itself, with sticks, spruces, gate and
// boards, and then the villages, the church and the big road.
const {sin,cos,PI,min,abs,hypot,floor,atan2}=Math

// Keep the ochre houses and the shuttered cottages on the same shoreline
// in the software renderer. Values are wall colour and indoor light level.
export const lakeCottages={farm:[0x7c1f18,1.1],rectory:[0xb98a3c,1.1]}
for(const [i,level] of [1,.9,0,1,1,.08,1,.9,1,.1,1].entries()){
 lakeCottages['cabin'+'ABCDEFGHIJK'[i]]=[i%5===3?0xcfd2c9:i%5===1?0xb98a3c:0x7c1f18,level]
}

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
 // The flags have a pair of ice crystals and a sewn edge.
 for(const y of [55,h-55]){
  c.save();c.translate(w/2,y);c.strokeStyle=ink;c.lineWidth=5
  c.beginPath()
  for(let i=0;i<6;i++){
   c.rotate(PI/3);c.moveTo(0,0);c.lineTo(0,37)
   for(const a of [-1,1]){c.moveTo(0,18);c.lineTo(a*12,29)}
  }
  c.stroke();c.restore()
 }
 for(let y=5;y<h;y+=12)for(const x of [20,w-22]){c.fillStyle=ink;c.fillRect(x,y,2,6)}
 c.fillStyle=ink;c.fillRect(8,0,7,h);c.fillRect(w-15,0,7,h);c.translate(w/2,h/2);c.rotate(-PI/2);c.textAlign='center';c.font='900 92px Arial';c.fillText(word,0,33,h-210)
})

// Spray the start and the checkpoints on the snow in the flags' colours.
export function lakeLines(line,between){
 const across=(p,a,b,ahead=0)=>between([p.x+p.u*ahead-p.v*a,p.z+p.v*ahead+p.u*a],[p.x+p.u*ahead-p.v*b,p.z+p.v*ahead+p.u*b])
 for(let row=0;row<3;row++)for(let a=-6.4+row%2*.8;a<6.3;a+=1.6)line(across(gate,a,min(6.4,a+.8),row*.8),.78,'red')
 // The short blue lines bracket the start position. Paired arrows just
 // inside the plough line lead towards the clock, even in a whiteout.
 const on=(d,r)=>{const p=spot(startAt+d);return [p.x-p.v*r,p.z+p.u*r]}
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const d=-17+end*3
   line(between(on(d,side*1.65),on(d,side*.65)),.16,'blue')
   line(between(on(d,side*1.65),on(d-end*1.3,side*1.65)),.16,'blue')
  }
  for(const d of [-11,-7,-3,6,10,14])for(const offset of [-.8,.8])
   line(between(on(d-1.6,side*4.8+offset),on(d,side*4.8)),.23,'blue')
 }
 for(const [i,t] of trials.entries())for(const g of t.gates)line(across(g,-g.half+5.4,g.half-5.4),.22,i?'orange':'blue')
}

// Keep the gate graphics and the course directions identical in both renderers.
export const lakeBanner=(c,W,H)=>{
 const blue=c.createLinearGradient(0,0,0,H)
 blue.addColorStop(0,'#1c5eaa');blue.addColorStop(.60,'#0e3972');blue.addColorStop(1,'#0a1c39')
 c.fillStyle=blue;c.fillRect(0,0,W,H)
 // Blue spruce silhouettes below the lettering, with the far bank above
 // the near one. The two sides of the actual cloth share this atlas patch.
 for(let pass=0;pass<2;pass++){
  c.fillStyle=pass?'#0c2850':'#204c84'
  c.beginPath();c.moveTo(0,H)
  for(let i=0;i<130;i++){
   const x=W*i/129,y=H*(.59+.14*pass+.09*sin(i*.158+pass)+.08*cos(i*.29))
   const h=H*(.055+.16*abs(sin(i*7.26+pass)))
   c.lineTo(x-H*.064,y);c.lineTo(x,y-h);c.lineTo(x+H*.064,y)
  }
  c.lineTo(W,H);c.fill()
 }
 c.fillStyle='#ffcb2e';c.fillRect(0,0,W,H*.055);c.fillRect(0,H*.945,W,H*.055)
 for(const side of [-1,1]){
  c.save();c.translate(side<0?W:0,0);c.scale(side,1)
  c.fillStyle='#f9fbff'
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)%2){
   const u=H*.22;c.fillRect(i*u,H*.06+j*u,u,u)
  }
  for(let j=0;j<3;j++){
   c.fillStyle=['#4275a6','#699bc6','#ffce32'][j];c.beginPath()
   for(const [x,y] of [[0,.1],[.22,.1],[.53,.5],[.22,.9],[0,.9],[.31,.5]])c.lineTo((1.57+j*.36+x)*H,y*H)
   c.fill()
  }
  c.restore()
 }
 c.textAlign='center';c.font='italic 900 '+H*.64+'px Arial'
 c.fillStyle='#061d43';c.fillText('ÄMMERN RUNT',W/2+3,H*.71,W*.54)
 c.fillStyle='#f9fcff';c.fillText('ÄMMERN RUNT',W/2,H*.68,W*.54)
 c.fillStyle='#ffcb2e';c.font='900 '+H*.20+'px Arial';c.fillText('START  /  MÅL',W/2,H*.895)
 for(const s of [-1,1])c.fillRect(W/2+s*H*1.66-H*.68,H*.81,H*1.36,H*.032)
 // Light and dark folds radiate from the top ties. Stitch the hem and
 // shade the metal edges of the eyelets once, when the atlas is made.
 const folds=c.createLinearGradient(0,0,W,H*.86)
 for(let i=0;i<=36;i++)folds.addColorStop(i/36,i%2?'rgba(0,12,43,.12)':'rgba(197,235,255,.07)')
 c.fillStyle=folds;c.fillRect(0,0,W,H)
 const ties=18
 for(const edge of [H*.03,H*.97]){
  for(let i=0;i<=ties;i++){
   const x=H*.07+i*(W-H*.14)/ties
   for(const [r,tone] of [[.031,'#97731d'],[.026,'#f3f5ef'],[.016,'#111f35']]){
    c.beginPath();c.arc(x,edge,r*H,0,2*PI);c.fillStyle=tone;c.fill()
   }
  }
 }
}

export const lakeSleeve=(c,W,H)=>{
 c.fillStyle='#102947';c.fillRect(0,0,W,H)
 for(let j=0;j<3;j++){
  c.fillStyle=j===1?'#fff':'#ffce38';c.beginPath()
  for(const [a,b] of [[0,0],[.5,.1],[1,0],[1,.17],[.5,.27],[0,.17]])c.lineTo(a*W,(.075+j*.29+b)*H)
  c.fill()
 }
}

export const lakeArrows=way=>(c,W,H)=>{
 const gold=c.createLinearGradient(0,0,0,H),blue=c.createLinearGradient(0,0,0,H)
 gold.addColorStop(0,'#fff291');gold.addColorStop(.32,'#ffcb32');gold.addColorStop(1,'#ef981e')
 blue.addColorStop(0,'#325078');blue.addColorStop(.2,'#192a43');blue.addColorStop(1,'#0b1528')
 c.fillStyle=gold;c.fillRect(0,0,W,H)
 c.fillStyle=blue;c.fillRect(4,4,W-8,H-8)
 for(let i=0;i<3;i++){
  const x=W*(.19+.31*i),q=way*H
  c.fillStyle=gold;c.beginPath()
  for(const [u,v] of [[-.35,.10],[.02,.10],[.35,.50],[.02,.90],[-.35,.90],[-.02,.50]])c.lineTo(x+u*q,v*H)
  c.fill()
 }
 c.fillStyle='#bcc4c9'
 for(const x of [10,W-10])for(const y of [10,H-10]){c.beginPath();c.arc(x,y,2,0,PI*2);c.fill()}
}

// Direction and wording must match even when only the CPU is drawing.
export const lakeBranch=(word,way)=>(c,W,H)=>{
 c.fillStyle='#15181c';c.fillRect(0,0,W,H)
 c.fillStyle='#ffc23c';const q=H*.05;c.fillRect(q,q,W-q*2,H-q*2);c.fillStyle='#15181c'
 c.font='italic 900 '+H*.62+'px Arial';c.textAlign=way<0?'right':way>0?'left':'center'
 const m=H*.95;c.fillText(word,way<0?W-H*.24:way>0?H*.24:W/2,H*.72,W-(way?m+H*.3:H*.4))
 if(way){
  c.save();c.translate(way<0?H*.6:W-H*.6,H/2);c.scale(way*H/100,H/100)
  c.beginPath();for(const [x,y] of [[-34,-10],[2,-10],[2,-30],[36,0],[2,30],[2,10],[-34,10]])c.lineTo(x,y)
  c.closePath();c.fill();c.restore()
 }
}

export function lakeBends(plan){
 const rows=[]
 for(let s=0;s<lapLength;s+=6.5){
  const a=spot(s-5),p=spot(s),b=spot(s+5),turn=a.u*b.v-a.v*b.u
  if(abs(turn)<.28)continue
  // Put the board on the outside of the bend, facing the approach.
  const way=turn>0?1:-1,o=-way*(p.wide/2+2.5),x=p.x-p.v*o,z=p.z+p.u*o
  if(plan.paved(x,z)<1.6||plan.ice(x,z)<.6)continue
  // Aim down the actual approach. A tangent at the apex would present
  // the board almost edge-on to a driver entering a hairpin.
  const approach=spot(s-20)
  rows.push([x,z,atan2(approach.x-x,approach.z-z),way])
 }
 return rows
}

export function lakeside({kit,rooms,coarse,at,plan}){
 let k=31873;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 const low=(x,z,share=.35)=>upon(at,x,z,share),pick=list=>list[floor(rand()*list.length)]
 const springy=[],ball=r=>new T.SphereGeometry(r,coarse?7:11,coarse?5:8)
 const wood=paint(0x6d5138,.8,0,'wood'),plank=paint(0x8b7355,.82,0,'wood'),falu=paint(0x7c1f18,.85,0,'wood'),trim=paint(0xe9e6dc,.6),grey=paint(0x9aa2a6,.5,.3,'cladding')
 const tile=paint(0x8c3b26,.8,0,'tiles'),slate=paint(0x30343a,.7,0,'tiles'),lime=paint(0xe6e2d6,.86,0,'render'),stone=paint(0x6f6e6c,.92,0,'concrete'),dark=paint(0x3a4249,.45,.3)

 // ── The staked course ──
 // Orange sticks with bands that shine in the headlamps, every third place a
 // small spruce, the way winter roads across a lake have always been marked.
 const n=coarse?5:7,orange=paint(0xeb4611,.5,0,'paint',{night:.18})
 const stick=kit.prototype(p=>{
  p.cyl(0,.77,0,.039,1.76,orange,{n,caps:1,r2:.033})
  p.cyl(0,1.47,0,.038,.23,P.reflex,{n,caps:0})
  p.cyl(0,1.16,0,.038,.09,P.reflex,{n,caps:0})
 })
 // Tiers of boughs droop at the tips. Leave a small collar around the
 // trunk instead of collapsing a whole ring of triangles into one point.
 const needle=paint(0x294331,.95,0,'leaf'),frost=paint(0x647b71,.98,0,'leaf')
 const twig=kit.prototype(p=>{
  p.cyl(0,.6,0,.014,1.3,paint(0x4a3524,.9,0,'bark'),{n:4,caps:0})
  const m=coarse?8:10
  for(let j=0;j<4;j++){
   const y=.26+j*.26,r=.41-.084*j
   p.sheet([0,1].map(edge=>Array.from({length:m+1},(_,i)=>{
    const k=i%m,a=k/m*2*PI+j*2.39
    const q=edge?r*(k%2?1:.61)*(.96+.12*sin(2*a)):.012
    return [cos(a)*q,y+(edge?.034*cos(3*a)-.087*(k%2):.34),sin(a)*q]
   })),j%2?frost:needle,{flat:true})
  }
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
 const bends=lakeBends(plan)
 for(const way of [-1,1]){
  const draw=lakeArrows(way),rows=bends.filter(row=>row[3]===way).map(([x,z,ry])=>[x,low(x,z,.5),z,ry])
  const shape=kit.prototype(p=>{
   for(const s of [-1,1]){
    p.box(s*.59,.52,-.05,.05,1.32,.04,P.zinc,{r:0})
    p.quad(s*.59,.55,-.028,.051,.14,P.reflex)
    p.box(0,1+s*.19,-.077,1.47,.043,.023,P.iron,{r:0})
   }
   p.box(0,1,0,1.72,.66,.05,P.dull,{r:.008})
   p.print(0,1,.028,1.70,.64,320,draw,{glow:.14,night:.54})
   p.cap(0,1.33,0,1.65,.084,.085,{nx:coarse?4:8,nz:2,over:.022})
  })
  if(rows.length)springy.push({mesh:kit.repeat(shape,rows,{cast:false}),rows})
 }
 // Distance boards count down along the main ice course, regardless of
 // which timed route the player eventually takes. Keep them off the detours.
 for(const metres of [1750,1500,1250,1000,750,500,250,100,50]){
  const station=startAt+lapLength-metres,p=spot(station),from=spot(station-22)
  for(const side of [1,-1]){
   const off=side*(p.wide/2+2.7),x=p.x-p.v*off,z=p.z+p.u*off
   if(plan.paved(x,z)<2||plan.ice(x,z)<2||bends.some(([a,b])=>hypot(a-x,b-z)<3.2))continue
   const g=kit.at(x,low(x,z),z,atan2(from.x-x,from.z-z))
   const bg=metres<=250?'#913519':'#103367'
   g.loose({kind:'sign',remaining:metres,mass:9,hold:1.6,metal:.45,boxes:[[0,.83,0,.04,.96,.04],[0,1.66,0,.84,.48,.04]]},b=>{
    b.cyl(0,.86,0,.038,2,P.zinc,{n:6})
    b.box(0,1.66,0,1.68,.96,.065,P.iron,{r:0})
    b.print(0,1.49,.037,1.65,.58,192,lettering(metres+' m','#fff',bg,{size:.68}),{night:.58})
    b.print(0,1.95,.037,1.65,.34,192,lettering('HELA SJÖN · KVAR','#102d54','#ffd047',{size:.58}),{night:.46})
    b.print(0,1.66,-.037,1.65,.94,128,lettering('','#fff','#878f97'),{ry:PI})
    for(const dy of [.4,.8])b.cyl(0,dy,0,.043,.15,P.reflex,{n:6,caps:0})
   })
   break
  }
 }
 // Names at every place where a way leaves the course.
 for(const [x,z,ry,word,way] of signs){
  const w=.62+word.length*.235
  const branch=Object.values(detours).find(t=>t.name.toUpperCase()===word)
  kit.at(x,low(x,z),z,ry).loose({kind:'sign',mass:20,hold:2.2,metal:1,boxes:[...[-1,1].map(s=>[s*(w/2-.24),1.05,-.03,.032,1.15,.032]),[0,1.86,0,w/2,.33,.02]]},g=>{
  for(const s of [-1,1])g.cyl(s*(w/2-.24),1.05,-.03,.032,2.3,P.zinc,{n:7})
  g.box(0,1.86,0,w+.04,.66,.035,P.black,{r:.01});g.cap(0,2.19,0,w,.08,.09,{nz:2,nx:Math.round(w*4),over:.015})
  if(branch){
   const length=branch.line.reduce((n,[x,z],i,a)=>n+(i?hypot(x-a[i-1][0],z-a[i-1][1]):0),0)
   const label=({course:'IS',lane:'VÄG',street:'VÄG',trail:'SKOG'})[branch.kind]+'  ·  '+Math.round(length/10)*10+' m'
   g.box(0,1.26,0,w,.39,.036,dark,{r:0})
   g.print(0,1.26,.022,w-.04,.36,224,lettering(label,'#fff',branch.kind==='course'?'#ad3c15':'#143f68',{size:.65}),{night:.46})
  }
  for(const s of [-1,1]){
   g.cyl(s*(w/2-.24),.71,-.03,.04,.24,P.reflex,{n:6,caps:0})
   g.box(0,1.86+s*.21,-.073,w-.23,.055,.05,P.dull,{r:0})
  }
  g.print(0,1.86,.02,w,.62,Math.round(110+word.length*44),lakeBranch(word,way),{glow:.1,night:.34})
  })
 }
 // Check points: a tall flag on each side with its number.
 const feather=(word,col,title)=>(c,W,H)=>{
  c.clearRect(0,0,W,H);c.beginPath();c.moveTo(2,H);c.lineTo(2,H*.10)
  c.quadraticCurveTo(W*.25,-H*.03,W*.8,H*.10);c.quadraticCurveTo(W*1.02,H*.22,W*.98,H*.42)
  c.lineTo(W*.8,H*.98);c.closePath();c.fillStyle=col;c.fill();c.clip()
  c.fillStyle='#ffcb2e';c.fillRect(6,0,5,H)
  c.font='900 '+W*.21+'px Arial';c.textAlign='center';c.fillText(title,W*.46,H*.245,W*.71)
  c.fillStyle='#fff';c.font='italic 900 '+W*.85+'px Arial';c.fillText(word,W*.47,H*.48)
  c.fillRect(W*.14,H*.54,W*.62,H*.018);c.font='900 '+W*.2+'px Arial';c.fillText('KONTROLL',W*.46,H*.65,W*.66)
  c.save();c.translate(0,H*.82);c.rotate(-.29)
  for(let row=0;row<3;row++)for(let col=row%2;col<9;col+=2)c.fillRect(col*W/8,row*W/8,W/8,W/8)
  c.restore()
 }
 for(const [i,t] of trials.entries())for(const [j,g] of t.gates.entries()){
  const draw=feather(i?'AB'[j]:String(j+1),i?'#c4501a':'#1c4f9e',t.short.toUpperCase()),ry=atan2(-g.u,-g.v)
  for(const s of [-1,1]){
   const r=g.half-5+1.9,x=g.x-g.v*s*r,z=g.z+g.u*s*r;if(plan.paved(x,z)<.4)continue
   kit.at(x,low(x,z),z,ry).loose({kind:'stick',mass:5,hold:.6,drag:.5,boxes:[[-.42,1.75,0,.02,1.75,.02],[0,2.05,0,.4,1.3,.01],[-.42,.06,0,.2,.07,.2]]},f=>{f.cyl(-.42,1.75,0,.016,3.5,P.white,{r2:.008,n:6});for(const q of [0,PI])f.print(0,2.05,q?-.006:.006,.86,2.7,150,draw,{ry:q,rough:.8,glow:.06,night:.12});f.cyl(-.42,.05,0,.2,.14,P.iron,{n:12})
    f.cyl(-.42,.42,0,.05,.59,P.yellow,{n:6,r2:.032})
    f.cyl(-.42,3.54,0,.042,.1,P.warm,{n:7})
    f.bar([-.42,.13,.166],[-.42,.41,0],.012,P.zinc,4)})
  }
 }
 // The gate over the start. Two towers of pipe with a cloth between them.
 {
  const ry=atan2(-gate.u,-gate.v),g=kit.at(gate.x,0,gate.z,ry),w=gate.wide/2+2.4,f=g.at(0,0,0).fine(),pipe=paint(0xb9c0c6,.35,.8,'steel')
  const amber=paint(0xffad31,.29,0,'light',{glow:.55,night:3.2})
  for(const s of [-1,1]){
   const t=g.at(s*w,0,0)
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])t.cyl(a*.24,2.75,b*.24,.03,5.6,pipe,{n:7})
   for(let j=0;j<7;j++)for(const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])t.bar([a*.24,.25+j*.75,b*.24],[c*.24,1+j*.75,d*.24],.013,pipe,4)
   t.box(0,.12,0,1.3,.26,1.3,P.concrete,{r:.05});t.cap(0,.25,0,1.3,1.3,.2,{nx:7,nz:7});t.box(0,1.05,0,.66,1.1,.66,s<0?P.red:P.blue,{r:.06})
   // Race control equipment is anchored above the tower pads.
   const pa=t.at(0,5.75,.05,-s*.55,.16)
   t.cyl(0,5.55,0,.07,.45,P.iron,{n:7})
   pa.cyl(0,0,.08,.105,.48,pipe,{n:10,r2:.32,rx:PI/2})
   pa.cyl(0,0,.326,.298,.012,dark,{n:10,rx:PI/2})
   pa.cyl(0,0,.34,.085,.09,P.dull,{n:7,rx:PI/2})
   t.box(-s*.36,3.32,.08,.45,.065,.36,P.steel,{r:0})
   const lens=t.at(-s*.5,3.49,.18,-s*.52,.14)
   lens.box(0,0,0,.28,.24,.43,trim,{r:.02})
   lens.cyl(0,0,.24,.086,.092,P.black,{n:8,rx:PI/2})
   lens.cyl(0,0,.29,.059,.014,paint(0x204255,.09,.6),{n:8,rx:PI/2})
   lens.box(0,.137,.04,.32,.034,.57,P.dull,{r:0})
   const station=t.at(s*.32,1.03,0,s*PI/2)
   station.box(0,0,.07,.41,.47,.16,dark,{r:0})
   station.print(0,.075,.155,.37,.13,112,lettering('230 V','#111','#ffc343',{size:.65}))
   for(const a of [-.10,.10])station.cyl(a,-.08,.16,.053,.08,P.blue,{rx:PI/2,n:7})
   if(s===1){
    // Wind over the ice from the same quarter as the drifts.
    t.cyl(0,6.63,0,.032,2.4,pipe,{n:7})
    const sock=t.at(0,7.8,0,-.274-ry,0,-.23)
    for(const y of [-.29,.29])sock.bar([0,0,0],[.41,y,0],.012,P.iron,4)
    for(let i=0;i<5;i++)sock.cyl(.595+i*.37,0,0,.29-.04*i,.37,i%2?P.white:P.orange,{n:9,caps:0,r2:.25-.04*i,rz:-PI/2})
   }else{
    t.cyl(0,6.5,0,.035,2.2,pipe,{n:7})
    for(const a of [-.4,.4])t.bar([a,6.38,0],[a,7.32,0],.023,P.iron,5).bar([0,6.85,0],[a,6.85,0],.019,pipe,5)
    t.cyl(0,7.61,0,.065,.12,amber,{n:8})
   }
   // The photo cells face one another. Keep the wiring tight to the
   // tower and the lamps above eye level, outside the driveable width.
   const d=t.at(0,0,0).fine()
   for(const y of [.68,1.44])t.box(0,y,0,.67,.085,.67,P.reflex,{r:.06})
   t.box(-s*.36,1.04,0,.15,.2,.26,P.black,{r:.01})
   d.cyl(-s*.45,1.04,0,.062,.07,pipe,{rz:PI/2,n:8}).cyl(-s*.49,1.04,0,.047,.02,dark,{rz:PI/2,n:8})
   d.tube([[-s*.36,1.04,-.11],[-s*.42,1.27,-.28],[-s*.33,1.66,-.32],[-s*.24,1.9,-.26],[-s*.24,3.3,-.26]],.013,P.rubber,{n:4})
   t.box(0,2.38,0,.59,1.26,.57,dark,{r:0})
   for(const b of [-1,1]){
    t.print(0,2.38,b*.29,.58,1.24,128,lakeSleeve,{ry:b<0?PI:0,glow:.09,night:.32})
    t.box(0,3.12,b*.26,.58,.17,.14,P.iron,{r:0})
    for(const u of [-.18,0,.18])t.box(u,3.12,b*.34,.13,.09,.03,amber,{r:0})
    d.box(0,3.21,b*.29,.61,.025,.27,pipe,{r:0})
   }
  }
  for(const y of [4.86,5.42])for(const b of [-.24,.24])g.bar([-w,y,b],[w,y,b],.028,pipe,7)
  for(let u=-w+.4;u<w-.3;u+=.8)for(const b of [-.24,.24])g.bar([u,4.86,b],[u+.4,5.42,b],.013,pipe,4).bar([u+.4,5.42,b],[u+.8,4.86,b],.013,pipe,4)
  for(const q of [0,PI]){
   const cloth=g.at(0,4.12,q?-.27:.27,q),half=w-.35
   cloth.print(0,0,0,2*half,1.42,1536,lakeBanner,{rough:.8,glow:.08,night:.55})
   // A narrow lower edge and tie-offs connect the banner to each tower.
   cloth.bar([-w,-.71,-.03],[w,-.71,-.03],.019,pipe,5)
   for(const s of [-1,1])for(const y of [-.66,0,.66]){
    cloth.bar([s*(half-.094),y,.008],[s*(w-.24),y*1.08,-.03],.014,P.white,4)
   }
  }
  g.cap(0,5.44,0,w*2,.5,.13,{nz:3,nx:coarse?20:40});f.icicles([-w+.4,4.84,.25],[w-.4,4.84,.25],coarse?20:60,.3,4)
  for(let u=-w+1.2;u<w;u+=(2*w-2.4)/5)for(const b of [-1,1]){g.box(u,4.8,b*.42,.34,.16,.24,P.iron,{r:.02});g.box(u,4.71,b*.42,.28,.02,.18,P.lamp,{r:0})}
  // Sagging string of bulbs above the cloth. No extra light sources.
  const span=w-.24
  for(let i=0;i<22;i++){
   const point=k=>{const x=k/11-1;return [x*span,4.99+.4*x*x,.32]}
   const a=point(i),b=point(i+1)
   g.bar(a,b,.012,P.rubber,4)
   if(i)g.cyl(a[0],a[1]-.042,a[2],.044,.084,i%3?P.warm:amber,{n:5})
  }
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
  const c=cos(ry),s=sin(ry),out=.03,loft=ly>2.5
  rooms.pane(x+(lx+out*sin(turn))*c+(lz+out*cos(turn))*s,y+ly,z-(lx+out*sin(turn))*s+(lz+out*cos(turn))*c,w,h,ry+turn,loft?7:6,{deep:loft?3.4:5,level:.95,...o})
  const q=house.at(lx,ly,lz,turn);for(const e of [-1,1]){q.box(e*w/2,0,.03,.1,h+.14,.08,trim);q.box(0,e*h/2,.03,w+.12,.1,.08,trim)}q.box(0,0,.03,.05,h,.05,trim);q.box(0,h*.12,.03,w,.045,.05,trim);q.cap(0,-h/2-.04,.09,w+.1,.16,.07,{nz:2,nx:5,over:.02})
 }
 // The same little six-pane light is fitted to every porch door. Reuse
 // its atlas patch with a different night level for the empty cottages.
 const doorLight=(c,W,H)=>{
  c.fillStyle='#efe4cc';c.fillRect(0,0,W,H)
  const glass=c.createLinearGradient(0,0,0,H)
  glass.addColorStop(0,'#bf8755');glass.addColorStop(.55,'#ffe5ac');glass.addColorStop(1,'#dd9c55')
  c.fillStyle=glass
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(W*(.05+.31*i),H*(.07+.45*j),.28*W,.40*H)
 }
 // Red wood with white corners, tiles under the snow and a light by the door.
 function cottage(name,{wall=falu,roof=tile,level=1}={}){
  const [x,z,w,d,h]=halls[name],[u,v]=fronts[name],y=rise(x,z),wide=u?d:w,deep=u?w:d,ry=atan2(u,v),rises=.62*deep+.7
  const g=gabledHall(kit,coarse,[x,z,wide,deep,h],{wall,roof,trim,rise:rises,over:.42,y,ry}),f=g.at(0,0,0).fine(),seat=[x,y,z,ry]
  for(const a of [-1,1])for(const b of [-1,1])g.box(a*(wide+.01),h/2,b*(deep+.01),.16,h,.16,trim,{r:0})
  // White bargeboards follow the pitch of each gable. Narrow battens on
  // the exposed ends stop the red timber reading as a solid flat wall.
  const over=deep+.42,fall=over*rises/deep
  const batten={...wall,c:wall.c.map((u,i)=>i===3?u:Math.round(u*.78))}
  for(const s of [-1,1]){
   const end=g.at(s*wide,0,0,s*PI/2)
   for(const side of [-1,1])end.box(side*over/2,h+rises-fall/2-.023,.42,hypot(over,fall)+.04,.22,.07,trim,{rz:-side*atan2(fall,over),r:0})
   const face=end.fine(),spacing=deep/Math.round(deep/.26)
   for(let i=1;i*spacing<deep-.14;i++)for(const side of [-1,1]){
    const offset=i*spacing,top=h+rises*(1-offset/deep)-.06
    face.quad(side*offset,.5+(top-.5)*.5,.012,.032,top-.5,batten)
   }
  }
  // Door with a small roof, in the middle of the side that faces the lake.
  const o=wide>5?-.6:.2;g.box(o,1.02,deep+.04,.98,2.04,.08,paint(0x2f4a3c,.6,0,'wood'));for(const s of [-1,1])g.box(o+s*.55,1.06,deep+.05,.12,2.14,.1,trim,{r:0});g.box(o,2.13,deep+.05,1.22,.12,.1,trim,{r:0})
  g.box(o,.12,deep+.62,1.9,.24,1.2,plank);g.cap(o,.24,deep+.62,1.86,1.16,.12,{nx:6,nz:4});g.box(o,2.46,deep+.6,1.9,.08,1.3,roof,{rx:.16});g.cap(o,2.5,deep+.6,1.86,1.24,.2,{nx:7,nz:5,rx:.16});for(const s of [-1,1])g.box(o+s*.82,1.3,deep+1.1,.09,2.3,.09,trim,{r:0})
  g.box(1.5,2.3,deep+.09,.12,.24,.14,P.iron);g.cyl(1.5,2.2,deep+.16,.055,.13,P.lamp,{n:8})
  g.print(o,1.56,deep+.086,.73,.60,128,doorLight,{night:level*.84,tone:level>.5?0xffffff:0x516374})
  const porch=f.at(o,0,deep)
  porch.box(.37,1.04,.10,.045,.18,.024,grey,{r:0}).box(.32,1.06,.14,.13,.025,.04,P.steel,{r:0})
  porch.box(0,2.29,1.19,1.9,.13,.09,trim,{r:0})
  for(const s of [-1,1])porch.bar([s*.82,1.89,1.1],[s*.46,2.29,1.1],.046,trim,4)
  porch.icicles([-.91,2.28,1.24],[.91,2.28,1.24],coarse?4:9,.19,x)
  // Two skis resting against a porch post, with bindings and bent tips.
  if(level>.5&&!coarse)for(const s of [-1,1]){
   const ski=porch.at(-.84+s*.064,.29,1.44,0,-.14,.05+s*.018)
   const top=wall===falu?P.blue:P.red
   ski.box(0,.82,0,.085,1.64,.025,top,{r:0}).box(0,1.71,.031,.085,.16,.025,top,{rx:.43,r:0})
   ski.box(0,.89,.043,.068,.12,.064,P.iron,{r:0}).box(0,1.54,.014,.086,.07,.004,P.reflex,{r:0})
  }
  const seed=x*.31+z*.17;for(const s of wide>5?[-3.9,2.6,4.7]:[-2.6,2.4])if(abs(s)<wide-.7)glazed(g,seat,s,1.62,deep,1.12,1.22,0,{seed:seed+s,level:level*((s*7+seed|0)%4?1:.12)})
  for(const s of [-1,1]){glazed(g,seat,s*wide,1.62,-deep*.2,1,1.2,s*PI/2,{seed:seed+s*3,level:level*.9});if(rises>2.4)glazed(g,seat,s*wide,h+rises*.32,0,.8,.95,s*PI/2,{seed:seed+s*5,level:level*(s>0?.9:.15)})}
  glazed(g,seat,-.4,1.62,-deep,1.1,1.2,PI,{seed:seed+9,level:level*.6})
  const cx=wide*.38;g.box(cx,h+rises+.35,-.2,.62,1.5,.62,paint(0x8d3f2c,.85,0,'brick'),{r:.01});g.box(cx,h+rises+1.12,-.2,.74,.1,.74,dark);g.cap(cx,h+rises+1.16,-.2,.7,.7,.2,{nx:5,nz:5})
  if(level>.5){
   g.cyl(cx,h+rises+1.31,-.2,.154,.33,dark,{n:8,caps:0})
   g.cyl(cx,h+rises+1.47,-.2,.18,.049,P.iron,{n:8,caps:0})
   smoke.push([x+cx*cos(ry)-.2*sin(ry),h+rises+1.48,z-cx*sin(ry)-.2*cos(ry),.8])
  }
  // A path has been shovelled and the firewood is stacked by the wall.
  const pile=g.at(-wide-.55,0,-deep*.1,PI/2);pile.box(0,1.45,.1,3.2,.06,1,roof,{rx:-.12});pile.cap(0,1.48,.1,3.16,.96,.2,{nx:8,nz:4,rx:-.12});if(!coarse)for(let a=0;a<13;a++)for(let b=0;b<6;b++)pile.fine().cyl(-1.4+a*.235,.14+b*.2,.1+.04*((a*3+b)%3),.095,.62,paint((a+b*2)%3?0x9a7a50:0xb8935f,.85,0,'wood'),{rx:PI/2,n:6});else pile.box(0,.68,.1,3,1.3,.6,paint(0x9a7a50,.85,0,'wood'))
  kit.light(x+u*(deep+.7)+v*1.5,y+2.3,z+v*(deep+.7)+u*-1.5,.5,1)
  return g
 }
 for(const [name,[tone,level]] of Object.entries(lakeCottages)){
  const roof=name.startsWith('cabin')&&(name.charCodeAt(5)-65)%3===0?slate:tile
  cottage(name,{wall:tone===0x7c1f18?falu:paint(tone,.85,0,'wood'),roof,level})
 }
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
  // The gable catches the headlights up the hill from the bay.
  const entrance=g.at(w,0,0,PI/2)
  const rosette=(c,W,H)=>{
   c.clearRect(0,0,W,H);c.translate(W/2,H/2)
   const circle=(r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,r*W,0,PI*2);c.fill()}
   circle(.49,'#ada28e');circle(.459,'#ebe2d4');circle(.407,'#392c29')
   for(let j=0;j<12;j++){
    c.rotate(PI/6);c.fillStyle=j%2?'#e98431':'#6696c2'
    c.beginPath();c.moveTo(0,-W*.09)
    c.quadraticCurveTo(-W*.14,-W*.30,0,-W*.38)
    c.quadraticCurveTo(W*.14,-W*.30,0,-W*.09);c.fill()
   }
   circle(.095,'#ffd989')
  }
  entrance.print(0,7.63,.036,2.38,2.38,240,rosette,{night:1.55})
  entrance.box(0,4.36,1.843,.105,1.03,.095,P.iron,{r:0})
  entrance.box(0,4.50,1.843,.69,.095,.095,P.iron,{r:0})
  entrance.box(0,3.35,1.852,2.58,.32,.084,stone,{r:0})
  entrance.print(0,3.35,1.899,2.46,.27,240,lettering('TJÄRSTAD','#e6dec6','#4c4a48',{size:.71}),{night:.28})
  for(const s of [-1,1]){
   entrance.bar([s*.128,1.10,1.90],[s*.128,1.47,1.90],.026,P.steel,6)
   entrance.box(s*.977,1.5,1.84,.171,3.0,.13,trim,{r:0})
   entrance.cyl(s*1.35,2.85,1.93,.222,.155,P.iron,{r2:.065,n:6})
   for(let i=0;i<3;i++){
    const u=-w+6.46+i*6.1
    g.box(u,3.61,s*(d+.15),.62,7.22,.31,lime,{r:0})
    g.box(u,.56,s*(d+.23),.83,1.12,.54,stone,{r:0})
    g.box(u,7.24,s*(d+.17),.82,.15,.47,slate,{rx:s*.22,r:0})
   }
  }
  for(let j=0;j<3;j++)entrance.box(0,.067+.134*j,2.26-j*.155,3.06-j*.22,.134,1.05-.31*j,stone,{r:0})
  const [tx,tz,tw,td,th]=halls.tower,t=kit.at(tx,y,tz)
  t.box(0,th/2,0,tw*2,th,td*2,lime,{r:.03});for(const q of [6.6,11.6])t.box(0,q,0,tw*2+.3,.24,td*2+.3,trim);t.box(0,th+.05,0,tw*2+.7,.34,td*2+.7,trim)
  const shut=(c,W,H)=>{const r=W/2;c.clearRect(0,0,W,H);c.beginPath();c.moveTo(0,H);c.lineTo(0,r);c.arc(r,r,r,PI,0);c.lineTo(W,H);c.fillStyle='#2f2a26';c.fill();c.strokeStyle='#5b5249';c.lineWidth=5;for(let q=r;q<H;q+=15){c.beginPath();c.moveTo(4,q);c.lineTo(W-4,q);c.stroke()}}
  const dial=(c,W,H)=>{c.clearRect(0,0,W,H);c.beginPath();c.arc(W/2,H/2,W/2-1,0,7);c.fillStyle='#1c2126';c.fill();c.strokeStyle='#d8b45a';c.lineWidth=7;c.beginPath();c.arc(W/2,H/2,W*.44,0,7);c.stroke();c.save();c.translate(W/2,H/2);c.fillStyle='#e3c36c';for(let i=0;i<12;i++){c.rotate(PI/6);c.fillRect(-3,-W*.41,6,i%3===2?26:15)}c.restore();c.save();c.translate(W/2,H/2);c.rotate(2.25);c.fillRect(-5,-W*.25,10,W*.29);c.rotate(-2.4);c.fillRect(-3.5,-W*.36,7,W*.42);c.restore()}
  for(let i=0;i<4;i++){const q=t.at(0,0,0,i*PI/2);q.print(0,13.4,td+.04,1.5,2.5,128,shut);q.print(0,9.4,td+.04,1.9,1.9,192,dial,{glow:.1,night:.5});if(i!==1)q.print(0,3.6,td+.04,.9,2.2,96,shut)}
  const copper=paint(0x977342,.42,.64,'steel')
  const bezel=new T.TorusGeometry(.969,.043,4,coarse?18:28)
  for(let j=0;j<4;j++){
   const face=t.at(0,0,0,j*PI/2)
   face.mesh(bezel,copper,{y:9.4,z:td+.08})
   face.box(0,12.12,td+.13,1.96,.14,.29,stone,{r:0})
   face.cap(0,12.19,td+.15,1.89,.25,.18,{nx:4,nz:2})
   face.box(tw-.13,8.05,td+.075,.34,16.1,.19,trim,{r:0})
  }
  // A steep roof in two steps under snow, with a gilded weathercock on top.
  const ring=(r,h)=>[[-r,h,-r],[r,h,-r],[r,h,r],[-r,h,r],[-r,h,-r]];t.sheet([ring(tw+.5,th+.2),ring(tw*.62,th+3),ring(tw*.5,th+3.5)],slate,{flat:true});t.sheet([ring(tw*.5,th+3.5),ring(.05,th+11.6)],slate,{flat:true});t.sheet([ring(tw*.72,th+2.75),ring(tw*.52,th+3.62),ring(tw*.28,th+7.4)],P.snow,{flat:true})
  t.cyl(0,th+12.2,0,.035,1.6,paint(0xd9a63c,.18,.9,'steel'),{n:8});t.mesh(ball(.2),paint(0xd9a63c,.18,.9,'steel'),{y:th+11.9});t.box(0,th+12.75,0,.62,.05,.05,paint(0xd9a63c,.18,.9,'steel'))
  const vane=t.at(0,th+12.75,0,.7),gold=paint(0xe4b658,.28,.8,'steel')
  vane.bar([-.87,0,0],[.87,0,0],.034,gold,5)
  for(const s of [-1,1]){
   vane.bar([.42,s*.22,0],[.87,0,0],.039,gold,4)
   vane.box(-.65,.105*s,0,.44,.17,.025,gold,{rz:-s*.24,r:0})
  }
  // Graves, and the small lights that people leave.
  const light=paint(0xff9a3a,.4,0,'light',{night:7}),grave=[]
  for(let i=0;i<20;i++){const u=-424+(i%10)*3+rand(),v=-28.6+floor(i/10)*2.8+rand()*.6;if(plan.paved(u,v)<1.8)continue;grave.push([u,rise(u,v),v,.1*(rand()-.5),.8+.4*rand()]);if(rand()<.6){const q=kit.at(u+.3,rise(u+.3,v+.5),v+.5);q.cyl(0,.12,0,.05,.16,P.zinc,{n:7});q.cyl(0,.22,0,.035,.09,light,{n:6})}}
  kit.repeat(kit.prototype(p=>{p.box(0,.5,0,.72,1,.16,stone,{r:.05});p.cap(0,.98,0,.72,.2,.16,{nx:5,nz:2,over:.03});p.cap(0,.1,.7,1,1.3,.16,{nx:4,nz:4})}),grave)
 }

 // ── Boathouses, one at the shore end of every jetty ──
 const ring=new T.TorusGeometry(.263,.068,coarse?4:6,coarse?12:18)
 const rescue=paint(0xef4820,.6,0,'plastic'),shutter=paint(0x5e1712,.85,0,'wood')
 const iceEdge=paint(0x86b6c8,.19,0,'ice'),reed=paint(0xb58d55,.94,0,'straw')
 for(const [i,name] of ['boatA','boatB','boatC','boatD','boatE'].entries()){
  const [x,z,w,d,h]=halls[name],ry=jetties[i][3]+PI,y=rise(x,z)*.6,across=abs(sin(ry))>.5,wide=across?d:w,deep=across?w:d
  gabledHall(kit,coarse,[x,z,deep,wide,h],{wall:falu,roof:i>2?slate:tile,trim,rise:1.6,over:.32,y,ry:ry+PI/2})
  const front=kit.at(x,y,z,ry).at(0,0,deep),f=front.at(0,0,0).fine()
  for(const s of [-1,1]){
   front.box(s*.62,1.05,.04,1.2,2.1,.07,shutter,{r:0})
   front.box(s*(wide-.02),h/2,.02,.14,h,.12,trim,{r:0})
   front.box(s*1.29,1.06,.063,.12,2.14,.072,trim,{r:0})
   front.bar([0,h+1.57,.32],[s*(wide+.32),h-.23,.32],.08,trim,4)
   front.bar([s*1.14,.21,.091],[s*.08,1.9,.091],.042,plank,4)
   for(const a of [.28,1.84])f.box(s*1.05,a,.115,.48,.06,.025,P.iron,{r:0})
   f.box(s*.11,1.08,.12,.036,.22,.07,P.black,{r:0})
  }
  front.box(0,2.18,.06,2.7,.12,.08,trim,{r:0})
  front.print(0,h+.5,.016,.85,.58,128,doorLight,{night:i%2?.15:1.2})
  f.box(0,h+.19,.078,.94,.06,.17,trim,{r:0}).cap(0,h+.22,.08,.91,.16,.08,{nx:4,nz:2})
  const xRing=(i%2?1:-1)*1.84
  f.box(xRing,1.8,.08,.08,.10,.20,P.iron,{r:0})
  front.mesh(ring,rescue,{x:xRing,y:1.49,z:.12})
  for(let j=0;j<4;j++){
   const a=(j+.5)*PI/2
   f.box(xRing+.263*cos(a),1.49+.263*sin(a),.12,.135,.09,.137,P.reflex,{rz:a,r:0})
  }

  // One pair of oars to a house. The blades hang clear of the snow.
  const rack=front.at(-xRing,0,.19)
  for(const s of [-1,1]){
   const oar=rack.at(s*.15,1.35,0,0,0,s*.081)
   oar.cyl(0,.16,0,.032,1.87,plank,{n:6})
   oar.box(0,-.791,0,.16,.51,.047,wood,{r:0})
   oar.quad(0,-.93,.026,.153,.064,trim)
  }
  rack.box(0,1.62,.061,.59,.085,.085,trim,{r:0})
  const pier=kit.at(jetties[i][0],0,jetties[i][1],ry)
  const post=pier.at(i%2?-.62:.62,0,jetties[i][2]-.5)
  post.cyl(0,1.06,0,.045,.58,P.dull,{n:7})
  post.cyl(0,1.27,0,.086,.20,P.warm,{n:7})
  post.cyl(0,1.435,0,.153,.13,P.iron,{r2:.036,n:7})
  const mooring=pier.at(-.62,.84,.5).fine()
  mooring.bar([-.11,0,0],[.14,0,0],.026,P.steel,5)
  mooring.tube([[.07,.01,0],[.16,-.18,.73],[.04,-.04,1.62],[0,0,(jetties[i][2]-1)/3]],.021,wood,{n:4,step:2})
  // Ice plates tilted against the posts of the jetty.
  // Keep the walk and the ploughed roads clear. The pattern is independent
  // of the random sequence that places snow on the rest of the course.
  const [jx,jz,length]=jetties[i]
  for(const side of [-1,1])for(let j=0;j<(coarse?6:11);j++){
   const phase=2.41*j+i*1.78+side,u=side*(1.55+.48*sin(phase))
   const v=.65+(length-1)*((j*7)%11)/10
   const a=jx+u*cos(ry)+v*sin(ry),b=jz+v*cos(ry)-u*sin(ry)
   if(plan.paved(a,b)<1.5||plan.ice(a,b)<.15)continue
   const q=kit.at(a,low(a,b,.8),b,phase,.16*sin(phase),.14*cos(phase)).fine()
   const r=.26+.12*cos(phase*3)
   q.cyl(0,-.02,0,r,.12,iceEdge,{n:5,r2:r*.94,caps:0})
   q.cyl(0,.045,0,r*.95,.023,j%3?P.snow:P.ice,{n:5,caps:1,r2:r*.91})
   if(v<3.7&&!coarse)for(let k=0;k<4;k++){
    const lean=phase+1.61*k
    q.bar([k*.044,0,0],[.19*cos(lean),.53+.22*sin(lean),.19*sin(lean)],.011,reed,3)
   }
  }
 }
 // The angler keeps a tip-up over a second hole and a skimmer in reach.
 const signal=paint(0xef4825,.75,0,'cloth',{night:.38})
 {
  const [x,z,a]=angler,q=kit.at(x,at(x,z),z,a)
  const tip=q.at(1.50,0,2.1,-.38)
  tip.box(0,.05,.04,.5,.055,.12,P.blue,{r:0})
  tip.bar([-.16,.07,.04],[-.16,.41,.04],.019,wood)
  tip.cyl(-.16,.31,.11,.08,.062,P.orange,{rx:PI/2,n:9})
  tip.bar([-.11,.28,.14],[0,.02,0],.004,grey,3)
  tip.bar([.19,.07,.04],[.03,.82,.04],.008,P.steel,4)
  tip.quad(.18,.74,.04,.29,.16,signal)
  const tools=q.at(-.58,.04,.50,.52).fine()
  tools.cyl(0,.03,0,.089,.045,P.zinc,{n:9})
  tools.box(0,.04,-.24,.043,.043,.36,wood,{r:0})
  for(const s of [-1,0,1])tools.quad(s*.039,.054,0,.012,.02,dark,{rx:-PI/2})
  const chest=q.at(-1.3,.24,-.62,.34)
  chest.box(0,0,0,.37,.31,.29,P.yellow,{r:.02})
  chest.box(0,.17,0,.39,.042,.31,P.black,{r:0})
  chest.box(0,.2,0,.14,.055,.036,P.zinc,{r:0})
  chest.print(0,.015,.151,.22,.11,112,lettering('PIRK','#102648','#f2dcad',{size:.62}))
 }
 // ── Those who fish: a tent, a sledge and a hole ──
 for(const [x,z,turn,i] of tents){
  const g=kit.at(x,0,z,turn),shade=[0xd8641c,0x2a5c9c,0xb3261e][i],warm=paint(shade,.8,0,'light',{night:.42,glow:.05}),cold=paint(shade,.8,0,'cloth'),m=8
  const skin=(a,b)=>Array.from({length:6},(_,j)=>{const t=j/5*PI/2;return Array.from({length:b-a+1},(_,q)=>{const o=(q+a)/m*2*PI,r=1.18*cos(t)**.7*(1-.05*cos(o*m/2));return [sin(o)*r,1.62*sin(t),cos(o)*r]})})
  g.loose({kind:'tent',mass:11,hold:.8,drag:.6,grip:.4,boxes:[[0,.5,0,1,.5,1],[0,1.25,0,.55,.35,.55]]},g=>{for(let q=0;q<m;q++)g.sheet(skin(q,q+1),q%2?warm:cold,{flat:true});g.cap(0,1.5,0,.9,.9,.13,{nx:5,nz:5,over:.05})
   // Attach every seam and fitting to the breakable fabric.
   for(let j=0;j<m;j+=2){
    const seam=skin(j,j).map(([v])=>v)
    for(let k=1;k<seam.length;k++)g.bar(seam[k-1],seam[k],.017,trim,3)
   }
   const door=g.at(0,0,0,PI/8)
   door.sheet([[[-.29,.13,1.115],[.29,.13,1.115]],[[-.29,.51,1.079],[.29,.51,1.079]],[[-.27,.94,.99],[.27,.94,.99]],[[-.14,1.24,.83],[.14,1.24,.83]]],dark,{flat:true})
   door.bar([0,.17,1.138],[0,.90,1.036],.014,P.reflex,4)
   door.bar([-.28,.33,1.094],[-.21,1.04,.92],.032,P.yellow,4)
   door.cyl(0,1.24,.838,.057,.52,plank,{rz:PI/2,n:6})
   for(const side of [-1,1]){
    const window=g.at(0,0,0,PI/8+side*PI/2).at(0,.91,.976,0,-.4)
    window.quad(0,0,0,.48,.4,P.black)
    for(const a of [-1,1])window.quad(a*.107,0,.006,.197,.32,P.warm)
   }
   g.cyl(0,1.63,0,.21,.24,dark,{n:8}).cyl(0,1.79,0,.32,.13,cold,{r2:.065,n:8})
  });for(let q=0;q<m;q++){const o=q/m*2*PI;g.at(0,0,0,o).cap(0,.02,1.16,1,.4,.2,{nx:4,nz:3})}
  kit.light(x,.8,z,.35,1)
  const hole=g.at(2.6,.03,1.1);hole.cyl(0,0,0,.13,.02,P.black,{n:12});hole.fine().cap(0,.0,0,.62,.62,.07,{nx:6,nz:6});hole.cyl(0,.045,0,.12,.03,paint(0x05080c,.05,0,'ice'),{n:12})
  const sled=g.at(2.2,.1,2.5,.5);sled.box(0,.06,0,.62,.05,1.4,P.red,{r:.02});for(const s of [-1,1])sled.box(s*.32,.16,0,.05,.2,1.36,P.red,{r:.02});sled.box(0,.26,.2,.42,.3,.42,paint(0xe9e4d6,.6,0,'plastic'));sled.cyl(.05,.2,-.36,.14,.3,P.blue,{n:12});sled.cap(0,.41,.2,.4,.4,.07,{nx:4,nz:4})
  const load=sled.at(0,0,0).fine()
  for(const s of [-1,1]){
   load.bar([s*.21,-.032,-.6],[s*.21,-.032,.57],.026,P.iron,4)
   load.bar([s*.21,-.032,.57],[s*.21,.13,.71],.026,P.iron,4)
  }
  load.tube([[-.31,.14,.66],[-.19,.01,1.04],[.11,-.02,1.19],[.31,.14,.66]],.012,wood,{n:4,step:1})
  load.box(0,.26,.417,.08,.29,.01,P.blue,{r:0})
  load.box(.105,.32,.425,.061,.042,.018,P.iron,{r:0})
  load.tube([[-.09,.31,-.36],[.05,.47,-.36],[.19,.31,-.36]],.01,P.zinc,{n:4,step:1})
  const rod=g.at(2.6,.02,1.1).fine()
  rod.bar([.51,.39,-.44],[.36,.41,-.30],.033,wood,5)
  rod.bar([.36,.41,-.30],[0,.57,0],.011,P.black,4)
  rod.cyl(.34,.38,-.29,.06,.053,P.orange,{rx:PI/2,n:7})
  rod.bar([0,.57,0],[0,.07,0],.003,grey,3)
  rod.cyl(0,.11,0,.019,.084,signal,{n:5})
  const stool=g.at(3.3,0,.5,.8);for(const s of [-1,1])stool.bar([s*.2,0,-.16],[-s*.2,.42,.16],.014,P.zinc,5).bar([s*.2,0,.16],[-s*.2,.42,-.16],.014,P.zinc,5);stool.box(0,.43,0,.44,.02,.36,P.blue)
 }
 // ── The camp on the big island ──
 {
  const [x,z]=camp,y=rise(x,z),g=kit.at(x,y,z),back=g.at(0,0,4.2,PI)
  // A soot-blackened coffee pot on a tripod over the embers.
  const metal=paint(0x25231f,.68,.4),coal=paint(0xbd4414,.65,0,'light',{night:3.6})
  g.cyl(0,.045,0,.52,.064,dark,{n:11})
  for(let i=0;i<8;i++){
   const a=i*2.39
   g.cyl(.32*cos(a),.093,.32*sin(a),.074+.014*(i%3),.06,coal,{n:5,ry:a})
  }
  for(const a of [0,2.09,4.19])g.bar([.73*sin(a),0,.73*cos(a)],[0,1.54,0],.022,P.iron,5)
  g.bar([0,1.54,0],[0,1.12,0],.009,P.steel,4)
  const pot=g.at(0,.84,0,.45)
  pot.cyl(0,0,0,.157,.21,metal,{r2:.128,n:10})
  pot.cyl(0,.117,0,.147,.033,P.dull,{n:10})
  pot.cyl(0,.15,0,.032,.056,wood,{n:7})
  pot.bar([.106,-.01,0],[.23,.108,0],.04,metal,6)
  pot.tube([[-.14,.06,0],[-.102,.22,0],[0,.28,0],[.102,.22,0],[.14,.06,0]],.011,P.iron,{n:4,step:1})
  // A lean-to of logs, open towards the fire and the trail.
  const log=(q,a,b,r=.09)=>q.bar(a,b,r,wood,8)
  for(const s of [-1,1]){log(back,[s*2,0,1.3],[s*2,2.3,1.3]);log(back,[s*2,0,-1.2],[s*2,1.1,-1.2]);log(back,[s*2,2.36,1.75],[s*2,.95,-1.5],.075);for(let j=0;j<6;j++)log(back,[s*2,.12+j*.18,1.2],[s*2,.12+j*.18,-1.3],.085)}
  for(let j=0;j<6;j++)log(back,[-2.1,.12+j*.18,-1.25],[2.1,.12+j*.18,-1.25],.085);log(back,[-2.4,2.3,1.35],[2.4,2.3,1.35])
  back.at(0,1.72,.1,0,-.41).box(0,0,0,4.9,.08,3.7,plank);back.at(0,1.76,.1,0,-.41).cap(0,0,0,4.8,3.6,.34,{cell:.45});back.at(0,0,0).fine().icicles([-2.4,2.38,1.86],[2.4,2.38,1.86],coarse?8:22,.35,3);back.box(0,.42,-.1,3.8,.1,1.6,plank)
  back.box(0,2.04,1.385,1.97,.31,.073,wood,{r:0})
  back.print(0,2.04,1.428,1.91,.27,240,lettering('STORA ÖN','#f6deb3','#55321e',{size:.74}),{night:.44})
  const lamp=back.at(1.55,1.73,1.38)
  lamp.bar([0,.57,0],[0,.13,0],.007,P.iron,4)
  lamp.cyl(0,0,0,.087,.22,P.lamp,{n:7}).cyl(0,.15,0,.15,.09,P.red,{n:7,r2:.052}).cyl(0,-.14,0,.107,.076,P.red,{n:7})
  kit.light(x-1.55,y+1.73,z+2.82,.33,1)
  const bag=back.at(-.87,.48,-.04,-.18)
  bag.box(0,.24,0,.46,.49,.32,paint(0x516337,.92,0,'cloth'),{r:.07})
  bag.box(0,.16,.19,.32,.21,.11,wood,{r:.04})
  bag.cyl(0,.575,0,.128,.7,P.orange,{rz:PI/2,n:9})
  for(const s of [-1,1])bag.cyl(s*.19,.575,0,.13,.05,P.black,{rz:PI/2,n:9,caps:0})
  const flask=back.at(.72,.48,.46)
  flask.cyl(0,.17,0,.055,.34,P.steel,{n:8}).cyl(0,.375,0,.054,.084,P.black,{n:8})
  flask.cyl(.22,.05,0,.053,.1,trim,{n:7}).cyl(.22,.103,0,.047,.007,wood,{n:7})
  const stump=g.at(-1.68,0,.88,.31)
  stump.cyl(0,.23,0,.22,.46,wood,{n:9}).cyl(0,.465,0,.208,.016,plank,{n:9})
  stump.box(.04,.504,0,.185,.126,.055,P.iron,{rz:.19,r:0})
  stump.bar([.083,.49,0],[.38,1.01,0],.023,P.red,6)
  for(let j=0;j<5;j++)back.cyl(1.64,.55+.165*floor(j/3),-.61+.175*(j%3),.084,.70,wood,{n:6,rz:PI/2})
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
